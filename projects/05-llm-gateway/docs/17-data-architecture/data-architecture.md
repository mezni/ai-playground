# Gateway Data Architecture

## 1. Purpose

Define where `llm-gateway` data lives, which store owns it, and how tenant scope travels from identity to persistence.

This document is architecture level. Table-level definitions are in [`database-schema.md`](database-schema.md).

## 2. Objective

Support one modular monolith with clear data ownership and no ambiguous source of truth:

1. Durable business state is written once to PostgreSQL.
2. Operational state in Redis can be rebuilt or lost without corrupting business state.
3. Tenant scope is explicit in records, queries, and indexes.
4. Usage and cost remain auditable long after a request completes.
5. Administrative changes are published from committed, immutable versions.

## 3. Data Categories

| Category | Examples | Durable store | Notes |
|---|---|---|---|
| Identity and access | Organizations, tenants, users, applications, key metadata | PostgreSQL | Tenant identity is derived from authenticated context |
| Provider catalog | Providers, provider models, capabilities | PostgreSQL | Model records reference providers, never secret values |
| Routing and policy | Model aliases, routing policies, targets, permissions | PostgreSQL | Tenant overrides are scoped by `tenant_id` |
| Governance | Rate limits, quotas, budgets | PostgreSQL | Redis may hold enforcement counters only |
| Usage and cost | Usage records, cost records, pricing versions | PostgreSQL | Append-only; pricing becomes immutable after use |
| Configuration | Configurations, versions, publications, instance state | PostgreSQL | Versions are immutable; publication is committed with outbox |
| Audit and integration | Audit events, security events, outbox, inbox | PostgreSQL | Append-only records with deduplication |
| Operational request state | Logical requests, provider attempts, idempotency records | PostgreSQL | `LogicalRequest` aggregate mapping |
| Telemetry | Logs, metrics, traces | External telemetry stores | Correlated by identifiers, never authoritative for billing |

## 4. Principles

1. PostgreSQL is the durable source of truth; Redis is operational and ephemeral.
2. A PostgreSQL schema is a namespace, not a security boundary.
3. Tenant-owned rows carry `tenant_id`; platform rows use `NULL` tenant only where explicitly allowed.
4. Authentication establishes tenant context; authorization decides access within that context.
5. Raw API keys, raw provider responses, prompts, and completions are not persisted by default.
6. `security.api_keys` stores `key_prefix` and a keyed HMAC-SHA-256 `verifier`; the HMAC key stays outside the database.
7. `security.provider_credentials.secret_ref` points to an external secret manager, never to plaintext secret material.
8. Prices are per 1K tokens; monetary values use `NUMERIC`.
9. Usage and cost records are durable, immutable after accounting, and traceable to a logical request.
10. Configuration identity, immutable version, publication, and outbox event commit in one transaction.

Documentation examples use `<synthetic-key>` placeholders only. No real credential material appears in this directory.

## 5. Storage Strategy

| Store | Role | Durable source of truth | Examples |
|---|---|---|---|
| PostgreSQL | Business state and transactional messaging | Yes | Identity, security metadata, routing, governance, billing, configuration, audit, integration, operations |
| Redis | Operational cache, counters, coordination hints | No | Rate counters, key revocation cache, configuration version hints, short-lived locks |
| Object storage | Exports and artifacts | No for business state | Billing exports, audit archives, generated reports |

Redis keys are short-lived or reconstructible from PostgreSQL. A Redis outage may degrade enforcement speed or freshness, but it must not change billing, authorization truth, or request history. Object storage may retain artifacts for retrieval; it does not replace queryable PostgreSQL records.

## 6. Bounded-Context Ownership

| Schema | Bounded context | Owning component | Representative tables |
|---|---|---|---|
| `identity` | Identity and organization management | Identity & Access | `organizations`, `tenants`, `users`, `organization_members`, `applications` |
| `provider` | Provider and model catalog | Provider Management | `providers`, `provider_models` |
| `security` | Credentials and secrets metadata | Platform Security | `api_keys`, `provider_credentials` |
| `routing` | Model aliases and routing policy | Routing | `model_aliases`, `routing_policies`, `routing_targets`, `tenant_model_permissions` |
| `governance` | Limits, quotas, and budgets | Governance | `rate_limit_policies`, `quota_policies`, `budgets` |
| `operations` | Request lifecycle and idempotency | Inference Operations | `logical_requests`, `provider_attempts`, `idempotency_records` |
| `billing` | Usage and cost accounting | Usage & Billing | `pricing_versions`, `usage_records`, `usage_costs` |
| `configuration` | Configuration versioning and publication | Configuration Management | `configurations`, `configuration_versions`, `configuration_publications`, `configuration_instance_states` |
| `audit` | Accountability records | Audit & Compliance | `audit_events`, `security_events` |
| `integration` | Reliable messaging | Integration Reliability | `outbox_events`, `inbox_events` |

Schemas group tables for ownership and migration clarity. They do not grant or deny access; application policy and database privileges provide enforcement.

## 7. Logical Architecture

```mermaid
flowchart LR
    Client["/v1 and /admin/v1"] --> App["Application services"]
    App --> Repo["Tenant-scoped repositories"]
    Repo --> PG["PostgreSQL durable source of truth"]
    Repo --> Redis["Redis operational state"]
    App --> Objects["Object storage exports"]
    PG --> Outbox["integration.outbox_events"]
    Outbox --> Publisher["Outbox publisher"]
    Publisher --> Inbox["integration.inbox_events"]
```

1. Requests enter through `/v1` or `/admin/v1` and resolve tenant context before repository access.
2. Application services call repositories that require an authenticated tenant scope.
3. Repositories write durable rows to PostgreSQL and, when needed, append an outbox event in the same transaction.
4. Redis accelerates enforcement and freshness checks; PostgreSQL remains authoritative.

## 8. Tenant and Organization Model

```text
Organization
└── Tenant
    ├── User
    └── Application
```

1. An organization owns one or more tenants.
2. A tenant owns users, applications, API keys, budgets, logical requests, and usage records.
3. `identity.organization_members` binds a user to an organization and tenant scope with a role.
4. `identity.applications` represents machine principals that may own API keys.
5. Platform-wide rows use a nullable `tenant_id`; tenant-owned rows require `tenant_id`.
6. `/v1` derives tenant context from the authenticated API key. `/admin/v1` derives it from an administrative session with explicit scope.
7. A user or application never selects another tenant by supplying a request field.

## 9. Repository and Query Isolation Rules

1. Repository methods accept tenant context from the authenticated principal.
2. Every tenant-scoped query includes `tenant_id` in its predicate.
3. Tenant-leading indexes support the actual query shapes.
4. Point lookups include tenant and identifier, not identifier alone.
5. Keyset pagination orders by `(tenant_id, created_at, id)` where chronological access exists.
6. Cross-tenant joins are denied in application code before execution.
7. PostgreSQL row-level security may add defense in depth but is not the only control.
8. Background workers carry explicit tenant scope or operate only on platform rows.
9. Audit, outbox, and inbox payloads exclude prompts, completions, credentials, and authorization headers.

## 10. Consistency Overview

| Concern | Mechanism | Durable | Recovery |
|---|---|---|---|
| Business state | Single PostgreSQL transaction | Yes | Transaction rollback |
| Configuration publication | Version, publication, and outbox in one commit | Yes | Reconcile by version |
| Event delivery | Outbox plus inbox deduplication | Yes | Retry and deduplicate by event id |
| Idempotency | `operations.idempotency_records` unique claim | Yes | Replay or reject by stored state |
| Usage and cost | Append-only rows in `billing` | Yes | Reconcile against provider exports |
| Rate counters | Redis atomic operations and short windows | No | Rebuild from policy and time window |
| Key revocation cache | Redis TTL with PostgreSQL authority | No | Reload from `security.api_keys` |
| Instance configuration state | `configuration.configuration_instance_states` | Yes | Mark stale and reconcile |

Strong consistency applies inside PostgreSQL transactions. Cross-instance configuration and event delivery are eventually consistent but backed by durable records.

## 11. Cross-Links

- [`README.md`](README.md)
- [`database-schema.md`](database-schema.md)
- [`entity-relationship-diagram.md`](entity-relationship-diagram.md)
- [`consistency-and-transactions.md`](consistency-and-transactions.md)
- [`indexing-and-partitioning.md`](indexing-and-partitioning.md)
- [`data-retention.md`](data-retention.md)
- [`backup-and-recovery.md`](backup-and-recovery.md)
- [`../04-api/api-architecture.md`](../04-api/api-architecture.md)
- [`../06-architecture/persistence-strategy.md`](../06-architecture/persistence-strategy.md)
- [`../09-configuration-management/configuration-schema.md`](../09-configuration-management/configuration-schema.md)
- [`../10-observability/token-and-cost-tracking.md`](../10-observability/token-and-cost-tracking.md)
- [`../11-security/README.md`](../11-security/README.md)
- [`../15-testing/postgres-testing.md`](../15-testing/postgres-testing.md)
- [`../15-testing/redis-testing.md`](../15-testing/redis-testing.md)
- [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
- [`../18-operations/runbook.md`](../18-operations/runbook.md)
