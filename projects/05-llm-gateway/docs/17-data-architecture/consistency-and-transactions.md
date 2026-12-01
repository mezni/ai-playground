# Consistency and Transactions

## 1. Purpose

Define transaction boundaries, consistency guarantees, and reconciliation rules for gateway data.

PostgreSQL is the durable source of truth. Redis is operational and ephemeral only. A successful provider response with failed usage persistence must be tracked and reconciled; it is never silently dropped.

## 2. Consistency Baseline

| Rule | Guarantee |
|---|---|
| Single-database transaction | Strong consistency within the committed row set |
| Cross-instance change | Eventually consistent through committed outbox and inbox rows |
| Pricing versions | Immutable and pinned by the request that uses them |
| Usage records | Durable billing inputs; never derived from sampled telemetry |
| Cost calculation | `NUMERIC` arithmetic with tokens divided by 1000 using `input_price_per_1k`, `output_price_per_1k`, and `cached_input_price_per_1k` |
| Configuration publication | Version, publication, and outbox rows commit atomically |
| Audit events | Append-only security record; outbox is not a substitute |
| Provider credentials | `security.provider_credentials.secret_ref` is a reference; secret values stay in the secret manager |
| Redis | Cache, counter, and coordination aid only; never authoritative |
| Recovery objectives | RPO/RTO values are policy inputs; this document assigns no numbers |

## 3. Consistency Matrix

| Operation | Durable source of truth | Transaction boundary | Redis role | Failure behavior | Reconciliation |
|---|---|---|---|---|---|
| Tenant creation | `identity.organizations` and `identity.tenants` | One transaction creates tenant, default policies, audit, and outbox rows | None | Any failure rolls back the tenant and its defaults | Outbox replay completes downstream provisioning |
| API key issuance | `security.api_keys` row with `key_prefix` and HMAC-SHA-256 `verifier` | One transaction inserts key metadata, audit, and outbox rows | Cache invalidated after commit | If one-time delivery fails, revoke and issue a replacement | Compare audit events with key rows; never reconstruct a lost secret |
| API key revocation | `security.api_keys.status` and `revoked_at` | One transaction updates status, audit, and outbox rows | Cache invalidated after commit; cache miss falls back to PostgreSQL | Revocation remains effective at the durable source even if cache invalidation fails | Verify cache propagation against the configured policy bound |
| Configuration publication | `configuration.configuration_versions` and `configuration.configuration_publications` | One transaction commits version, publication, and outbox rows | Notification cache updated after commit | Failed commit leaves no new active version | Dispatcher retries pending publications; instances converge to active version |
| Configuration application | Committed publication plus per-instance applied version | No database transaction for in-memory swap | May hold a runtime snapshot | Instance keeps the last valid snapshot on load failure | Instance state is compared with the active durable version |
| Rate-limit increment | `governance.rate_limit_policies` for rules; Redis counters for ephemeral state | No per-token database transaction on the hot path | Fast-path counter and decision cache | Redis unavailability follows the explicit per-policy behavior below | Aggregate decisions are reviewed against durable usage, not used as billing facts |
| Quota and budget check | `governance.quota_policies` and `billing.budgets` | Policy rows changed in reviewed transactions | Cached policy decision only | Unknown policy state fails or degrades under the configured policy | Durable counters and usage reports correct drift |
| Usage recording | `billing.usage_records` | Transaction inserts usage and linked attempt outcome where possible | None | Failed usage write is recorded as pending and reconciled | Reconciler retries until a durable usage record exists |
| Cost calculation | `billing.pricing_versions` and `billing.usage_records` | Cost rows inserted with usage or by deterministic recomputation | None | Missing pinned price leaves cost pending, never guessed | Recompute from the immutable pricing version; never rewrite history |
| Audit events | `audit.audit_events` | Same transaction as the business change for security-sensitive actions | None | Audit failure blocks the action or creates a pending audit record | Pending records are reviewed and completed with immutable context |
| Outbox events | `integration.outbox_events` | Same transaction as the business state change | None | Dispatch retries the committed row | Scan for pending or stale rows and replay by event identity |
| Inbox dedupe | `integration.inbox_events` with consumer and event uniqueness | One transaction marks consumed and applies the effect | Optional decision cache | Duplicate delivery is acknowledged without reapplying | Consumer progress is compared with outbox delivery state |
| Idempotency | `operations.idempotency_records` scoped by tenant and operation | One transaction claims the key and creates or resolves the request | Optional lookup cache | Cache miss reads PostgreSQL; conflicting claim returns prior outcome | Expired and unresolved claims follow the documented policy |

## 4. Redis Unavailability

Behavior must be explicit for each policy type. No numeric defaults are assumed; bounds and modes are policy inputs.

| Policy type | Redis use | Required behavior when Redis is unavailable | Durable authority |
|---|---|---|---|
| Fixed-window rate limits | Window counter | Apply the configured allow, deny, or degraded-limiter mode and record the mode in telemetry | Rate-limit policy row |
| Token-bucket rate limits | Bucket state | Apply the configured allow, deny, or degraded-limiter mode; do not infer bucket state from usage records | Rate-limit policy row |
| Quotas | Fast admission check | Read the durable policy and durable counter path, then continue under the configured mode | Quota policy and usage records |
| Budgets | Fast spend check | Read durable budget state; deny only under the configured enforcement mode | Budget row and usage costs |
| Idempotency caches | Recent key lookup | Fall back to PostgreSQL `operations.idempotency_records` | Idempotency record |
| API key verification caches | Recent verifier metadata | Verify against PostgreSQL when required by policy | `security.api_keys` |
| Revocation propagation | Fast invalidation signal | Continue from durable status; never extend revocation beyond the policy bound | `security.api_keys.status` |
| Configuration distribution | Snapshot and notification cache | Load from the committed version or keep the last valid snapshot under policy | Configuration version and publication |

## 5. API Key Issuance

```mermaid
sequenceDiagram
    participant Admin
    participant AdminApi
    participant KeyService
    participant Kms
    participant Postgres
    participant Cache

    Admin->>AdminApi: Create key request
    AdminApi->>KeyService: Validate actor and tenant
    KeyService->>Kms: Request HMAC signing key handle
    Kms->>KeyService: Return key handle
    Note over KeyService,Postgres: Store verifier only; never store the raw key
    KeyService->>Postgres: Begin transaction
    KeyService->>Postgres: Insert security.api_keys with key_prefix and verifier
    KeyService->>Postgres: Insert audit_events and outbox_events
    Postgres->>KeyService: Commit
    KeyService->>Cache: Invalidate key cache
    KeyService->>AdminApi: Return metadata and one-time secret
    AdminApi->>Admin: Show secret once
```

The `gw_live_` value is a public prefix. The raw secret is shown once and is not written to PostgreSQL, Redis, audit events, or outbox payloads.

## 6. Configuration Publication

```mermaid
sequenceDiagram
    participant Admin
    participant ConfigApi
    participant ConfigService
    participant Postgres
    participant Dispatcher
    participant Cache
    participant Instance

    Admin->>ConfigApi: Publish version request
    ConfigApi->>ConfigService: Validate snapshot and expected version
    ConfigService->>Postgres: Begin transaction
    ConfigService->>Postgres: Lock configuration scope
    ConfigService->>Postgres: Insert configuration_versions
    ConfigService->>Postgres: Insert configuration_publications
    ConfigService->>Postgres: Insert outbox_events
    Postgres->>ConfigService: Commit version publication and outbox
    Dispatcher->>Postgres: Claim pending outbox_events
    Dispatcher->>Cache: Publish version notification
    Instance->>Cache: Load snapshot
    Instance->>ConfigService: Report applied version
    ConfigService->>Postgres: Record instance application state
```

Version, publication, and outbox rows are committed atomically. Runtime application remains eventually consistent and never depends on Redis as the authoritative version store.

## 7. Inference Usage Lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Postgres
    participant Redis
    participant Provider
    participant Reconciler

    Client->>Gateway: Inference request
    Gateway->>Postgres: Claim idempotency_records and insert logical_requests
    Gateway->>Redis: Evaluate rate and quota policies
    Redis->>Gateway: Decision
    Gateway->>Provider: Start model call
    Provider->>Gateway: Stream response chunks
    Provider->>Gateway: Final usage report
    Gateway->>Postgres: Insert provider_attempts outcome
    alt usage persistence succeeds
        Gateway->>Postgres: Insert usage_records and usage_costs
        Postgres->>Gateway: Commit
    else usage persistence fails
        Gateway->>Reconciler: Record pending usage for reconciliation
        Reconciler->>Postgres: Replay durable usage after recovery
    end
    Reconciler->>Postgres: Check streaming finalization gaps
    Gateway->>Client: Complete response
```

Provider success and usage persistence success are distinct outcomes. Streaming usage finalization and reconciliation are required; a missing final usage event creates a pending reconciliation task and is never replaced with invented authoritative token counts.

## 8. Failure and Reconciliation Rules

1. A successful provider response with failed usage persistence must be tracked and reconciled, never silently dropped.
2. Streaming usage finalization and reconciliation are required for every streamed response.
3. A failed cost calculation leaves the usage record intact and marks cost as pending.
4. Pricing versions are immutable, and the version used by a request is retained with its cost rows.
5. Outbox dispatch retries committed rows; Redis is never used as the durable queue.
6. Inbox consumers deduplicate by `(consumer_id, outbox_event_id)` before applying effects.
7. Idempotency claims are resolved in PostgreSQL; Redis misses are not treated as absence.
8. Audit and outbox rows are written in the same transaction as the state change whenever the tables share a database.
9. When a shared transaction is impossible, a pending record is created and reconciled rather than skipped.

## 9. Recovery Objectives

| Objective | Source | Rule |
|---|---|---|
| RPO | Approved reliability policy | Value is a policy input; durability is provided by PostgreSQL |
| RTO | Approved reliability policy | Value is a policy input; restore paths are documented elsewhere |
| Usage reconciliation window | Billing and reliability policy | Must cover the maximum provider and stream finalization gap |
| Revocation propagation bound | Security policy | Verified against cache invalidation and durable status reads |
| Configuration convergence bound | Configuration policy | Measured from committed publication to applied instance version |

No concrete recovery or propagation numbers are assumed in this document.

## 10. Testing

| Level | Requirement |
|---|---|
| Transaction | Publication failure leaves no orphan version or outbox row |
| Concurrency | Conflicting idempotency claims cannot both create a logical request |
| Failure injection | Provider success with usage-write failure produces a pending reconciliation task |
| Streaming | Missing final usage event is reconciled without invented authoritative counts |
| Cache outage | Each Redis policy type follows its documented unavailable behavior |
| Dedupe | Duplicate inbox delivery applies the business effect once |
| Security | No raw API key or provider secret appears in persisted rows or events |

## 11. Related Documents

- [Entity Relationship Diagram](./entity-relationship-diagram.md)
- [Indexing and Partitioning](./indexing-and-partitioning.md)
- [Transaction Management](../06-architecture/transaction-management.md)
- [Event Delivery and Outbox](../03-domain-modeling/event-delivery-and-outbox.md)
- [Configuration Schema](../09-configuration-management/configuration-schema.md)
- [Token and Cost Tracking](../10-observability/token-and-cost-tracking.md)
- [Idempotency and Deduplication](../13-reliability/idempotency-and-deduplication.md)
- [Redis Resilience](../13-reliability/redis-resilience.md)
- [Database Resilience](../13-reliability/database-resilience.md)
