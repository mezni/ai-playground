# Persistence Strategy

## 1. Purpose

Define the PostgreSQL persistence strategy for `llm-gateway`: schema organization, table boundaries, constraints, indexes, and domain-to-record mapping.

The schema is a persistence design. It does not need to mirror the domain class diagram one-to-one.

Repository contracts and adapter responsibilities are documented in `docs/06-architecture/repository-pattern.md`.

## 2. Technology Decision

PostgreSQL is the initial persistence technology for:

- Business state.
- Transactional outbox.
- Consumer inbox.
- Idempotency records.
- Query models where a separate store is not justified.

SQLx is the proposed database access library. Redis, dedicated brokers, and separate analytical stores are deferred until a concrete requirement exists.

## 3. Schema Organization by Bounded Context

```text
PostgreSQL
├── identity
│   ├── organizations
│   ├── tenants
│   ├── users
│   ├── organization_members
│   └── applications
├── security
│   ├── api_keys
│   └── provider_credentials
├── provider
│   ├── providers
│   └── provider_models
├── routing
│   ├── model_aliases
│   ├── routing_policies
│   ├── routing_targets
│   └── tenant_model_permissions
├── governance
│   ├── rate_limit_policies
│   ├── quota_policies
│   └── budgets
├── billing
│   ├── usage_records
│   ├── usage_costs
│   └── pricing_versions
├── configuration
│   ├── configurations
│   ├── configuration_versions
│   ├── configuration_publications
│   └── configuration_instance_states
├── audit
│   ├── audit_events
│   └── security_events
├── integration
│   ├── outbox_events
│   └── inbox_events
└── operations
    ├── logical_requests
    ├── provider_attempts
    └── idempotency_records
```

The canonical physical schema and table names are in `docs/17-data-architecture/database-schema.md`; this document follows that map. Bounded-context ownership is recorded in `docs/17-data-architecture/adr/ADR-028-002-bounded-context-schemas.md`.

A single PostgreSQL database with explicit schemas is sufficient for the initial modular monolith. Schema ownership does not require a separate database per bounded context.

## 4. Inference Table

The generic `Inference` concept corresponds to the `LogicalRequest` aggregate in this repository.

```sql
CREATE SCHEMA IF NOT EXISTS operations;

CREATE TABLE operations.logical_requests (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    model_id UUID NOT NULL,

    status VARCHAR(30) NOT NULL,

    idempotency_key VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,

    version BIGINT NOT NULL DEFAULT 1,

    CONSTRAINT chk_inference_status
        CHECK (
            status IN (
                'pending',
                'processing',
                'completed',
                'failed'
            )
        )
);

CREATE UNIQUE INDEX uq_logical_request_idempotency
    ON operations.logical_requests (
        organization_id,
        idempotency_key
    )
    WHERE idempotency_key IS NOT NULL;

CREATE INDEX idx_inference_organization_created
    ON operations.logical_requests (
        organization_id,
        created_at DESC
    );
```

Design considerations:

- UUIDs provide stable identifiers.
- `organization_id` supports tenant isolation and querying.
- `version` supports optimistic concurrency.
- The idempotency key prevents duplicate submissions within the organization scope.
- Status constraints prevent invalid database values.
- Indexes support actual access patterns, not speculative queries.

A database constraint does not replace domain validation. Both protect different layers of correctness.

## 5. Inference Attempts Table

A single inference may produce multiple provider attempts through retries and fallback.

```sql
CREATE TABLE operations.provider_attempts (
    id UUID PRIMARY KEY,
    logical_request_id UUID NOT NULL
        REFERENCES operations.logical_requests(id),

    provider_id UUID NOT NULL,
    model_id UUID NOT NULL,

    attempt_number INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL,

    error_code VARCHAR(100),

    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,

    CONSTRAINT uq_inference_attempt_number
        UNIQUE (logical_request_id, attempt_number)
);
```

This table must not store API keys, provider secrets, or sensitive prompt content by default.

Whether this table is managed by `InferenceRepository` or `ProviderAttemptRepository` depends on the aggregate ownership decision DEC-012-12.

## 6. Usage Records

```sql
CREATE SCHEMA IF NOT EXISTS billing;

CREATE TABLE billing.usage_records (
    id UUID PRIMARY KEY,
    logical_request_id UUID NOT NULL UNIQUE,

    organization_id UUID NOT NULL,
    provider_id UUID NOT NULL,
    model_id UUID NOT NULL,

    input_tokens BIGINT NOT NULL,
    output_tokens BIGINT NOT NULL,
    total_tokens BIGINT NOT NULL,

    recorded_at TIMESTAMPTZ NOT NULL,

    CONSTRAINT chk_usage_tokens
        CHECK (
            input_tokens >= 0
            AND output_tokens >= 0
            AND total_tokens >= 0
        )
);
```

The unique `logical_request_id` is valid only if the business rule is one usage record per inference. If multiple billable usage entries per inference become possible, revise the key and idempotency model.

## 7. Messaging Tables

The `integration` schema contains:

- `outbox_events` for committed integration events.
- `inbox_events` for consumer deduplication.

Definitions and retry behavior are documented in `docs/03-domain-modeling/event-delivery-and-outbox.md`. Do not duplicate those definitions here.

## 8. Table Ownership and Repositories

| Table or group | Owner | Access path |
|---|---|---|
| `operations.logical_requests` | Inference | `InferenceRepository` |
| `operations.provider_attempts` | Inference | Aggregate repository or `ProviderAttemptRepository` |
| `identity.organizations` | Organization Management | `OrganizationRepository` |
| `security.api_keys` | Security & Credentials | `ApiKeyRepository` |
| `provider.providers` | Provider Management | `ProviderRepository` |
| `provider.provider_models` | Provider Management | `ProviderModelRepository` |
| `routing.routing_policies` | Routing | `RoutingPolicyRepository` |
| `billing.usage_records` | Usage & Billing | `UsageRepository` |
| `integration.outbox_events` | Event delivery | `OutboxWriter` |
| `integration.inbox_events` | Event delivery | Inbox repository |

Do not create a repository simply because a table exists. Internal persistence tables do not automatically become aggregate roots.

Provider credentials should be represented by references and resolved through a secret-management port, not stored as raw secrets in provider tables.

## 9. Mapping Rules

1. Persistence records are mapped to domain objects at the infrastructure boundary.
2. Domain objects are never annotated with SQLx derives.
3. API DTOs are never used as persistence records.
4. Integration event payloads are separate contracts.
5. Invalid persisted states produce explicit errors, not partially valid aggregates.
6. `reconstitute` restores state without replaying creation-time side effects.

Mapping examples are in `docs/06-architecture/repository-pattern.md`.

## 10. Data Safety

- Never store raw API keys or provider credentials in domain tables.
- Avoid storing prompts and completion contents in outbox payloads.
- Store sanitized error codes rather than raw provider error bodies by default.
- Apply tenant scoping in queries and indexes where appropriate.
- Define retention policies for usage records, attempts, outbox records, and inbox records.
- Treat migrations that touch sensitive data as reviewed security changes.

## 11. Security-Related Persistence

The `security.api_keys` table stores metadata and a keyed HMAC-SHA-256 verifier, never a plaintext client key.

| Field | Purpose |
|---|---|
| `id` | Internal API key identifier |
| `organization_id` | Owning organization |
| `key_prefix` | Public lookup prefix |
| `verifier` | Keyed HMAC-SHA-256 verifier |
| `status` | Active, revoked, or expired |
| `expires_at` | Optional expiration |
| `last_used_at` | Last successful use |

The recommended verifier is HMAC-SHA-256 with the HMAC key held outside the database. See `docs/11-security/foundations/api-key-management.md`.

Tenant isolation must be explicit in persistence:

- Organization-owned tables include `organization_id`.
- Repository methods accept organization context from the authenticated principal.
- Indexes support tenant-scoped access patterns.
- PostgreSQL Row-Level Security may add defense in depth.

See `docs/11-security/foundations/authorization-and-tenant-isolation.md` for tenant-scoped contracts and RLS requirements.

Provider credentials are stored outside ordinary provider configuration and resolved through a secret store. See `docs/11-security/foundations/secrets-management.md`.

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-014-02 | PostgreSQL is the initial persistence technology | Proposed |
| DEC-014-04 | One repository per aggregate root | Proposed |
| DEC-014-05 | Persistence mapping is explicit | Proposed |
| DEC-014-10 | Domain has no SQLx or SQL dependencies | Proposed |

## 13. Related Documents

- `docs/17-data-architecture/data-architecture.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/17-data-architecture/consistency-and-transactions.md`
- `docs/06-architecture/repository-pattern.md`
- `docs/06-architecture/transaction-management.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/02-domain-discovery/context-map.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/secrets-management.md`
