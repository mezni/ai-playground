# Database Performance

## 1. Purpose

Define query patterns, freshness contracts, pool sizing, and transaction boundaries for PostgreSQL in `llm-gateway`.

The inference path must not depend on slow or unbounded database access. Required data is read from bounded queries or immutable snapshots, and no database transaction remains open while a provider call is in flight.

## 2. Inference-Path Queries

| Operation | When | Shape | Freshness need |
|---|---|---|---|
| Resolve tenant and credentials | Admission | Single indexed point read | High for revocation and authorization |
| Load policy and limits | Admission | Snapshot read by version | Snapshot-consistent |
| Check quota or budget | Admission | Atomic read or reservation | Authoritative before execution |
| Claim idempotency key | Admission | Insert with unique constraint | Authoritative |
| Resolve model and provider route | Routing | Snapshot or cached catalog lookup | Snapshot-consistent |
| Record usage | Completion or batched settle | Small insert or batch upsert | Durable, not latency-critical |
| Reconcile outbox | Background worker | Keyset batch | Eventual, bounded lag |

Every inference-path query has acquisition, statement, and total budgets derived from the remaining request deadline. See `docs/13-reliability/database-resilience.md` for failure handling.

## 3. Immutable Configuration Snapshots

1. Build one immutable versioned snapshot for a request from `docs/09-configuration-management/configuration-snapshots.md`.
2. Pass the snapshot through routing, policy, and provider selection; never re-query per stream chunk.
3. Reuse local snapshots across requests until a version invalidation is observed.
4. Treat schema and catalog reads as snapshot reads, not as per-request joins across many tables.
5. Publish configuration through `docs/09-configuration-management/configuration-publication.md` rather than polling on the hot path.

```rust
pub struct RuntimeSnapshot {
    pub version: u64,
    pub routing: Arc<RoutingConfig>,
    pub limits: Arc<LimitConfig>,
    pub catalog: Arc<ModelCatalog>,
}
```

## 4. Freshness Contracts

| Data type | Allowed staleness | Enforcement |
|---|---|---|
| Credential revocation | None beyond a bounded fresh read or explicit revocation check | Fail closed when unknown |
| Authorization grants | Bounded by documented TTL with revocation override | Re-read on security events |
| Financial and quota state | Authoritative at admission and settlement | Atomic reservation with durable reconciliation |
| Routing and model catalog | Snapshot version from configuration publication | Version pins per request |
| Usage reporting | Eventual with bounded batch delay | Outbox and reconciliation |

A cache, local snapshot, or Redis counter is never used as the sole authority for revocation, authorization, or accounting unless an explicit consistency model and reconciliation path are documented. Financial checks must not approve spend from a stale cached balance.

## 5. Pool Sizing

```text
peak_db_concurrency = peak_rps × mean_query_seconds
pool_per_instance   = ceil(peak_db_concurrency / healthy_instances / target_utilization)
instance_budget     = healthy_instances × pool_per_instance
total_budget        = instance_budget + worker_pools + admin_reserve + migration_reserve
require total_budget <= 0.8 × database_max_connections
```

| Budget item | Rule |
|---|---|
| Interactive pool | Sized from inference-path concurrency, not from total HTTP concurrency |
| Worker pool | Separate from interactive pool for usage, outbox, and telemetry |
| Admin and health | Small reserved capacity so saturation does not hide health state |
| Migration reserve | Accounted for during deploy and backfill windows |
| Instance count | Recalculate pools on scaling changes from `docs/12-deployment/capacity-planning.md` |

```toml
[database]
max_connections_per_instance = 20
acquire_timeout_ms = 50
statement_timeout_ms = 200
transaction_timeout_ms = 500
```

Acquisition, query, and transaction timeouts are distinct. Pool saturation is rejected with a bounded overload error rather than waited on indefinitely.

## 6. Indexes and Query Shapes

| Index | Supports |
|---|---|
| `(tenant_id, id)` | Idempotency and point lookups |
| `(tenant_id, created_at DESC, id DESC)` | Keyset pagination and usage windows |
| `(provider_id, model_id, status)` | Route and capability lookup |
| `(status, next_attempt_at)` | Outbox worker claims |
| `(tenant_id, subject_id)` | Authorization and credential resolution |

```sql
CREATE INDEX CONCURRENTLY idx_usage_events_tenant_time
    ON usage_events (tenant_id, created_at DESC, id DESC);
```

1. Keep tenant or scope columns as the leading key where queries are tenant-scoped.
2. Avoid functions on indexed columns in predicates.
3. Verify plans with `EXPLAIN` against representative data volume.
4. Keep result sets small and projection-limited.
5. Review index cost against write amplification for usage tables.

## 7. Pagination and N+1 Avoidance

```sql
SELECT id, created_at, amount
FROM usage_events
WHERE tenant_id = $1 AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT $4;
```

1. Prefer keyset pagination over large `OFFSET` values for admin and usage lists.
2. Fetch related rows in bounded batches rather than one query per entity.
3. Load all routing data needed for a request in a fixed number of queries.
4. Never iterate tenants or models with a query inside the loop on the inference path.
5. Cap page size and total result count in the API contract.

## 8. Short Transactions and the Provider Boundary

```rust
let mut tx = pool.begin().await?;
let snapshot = load_config_snapshot(&mut tx, tenant_id).await?;
tx.commit().await?;

let response = provider.complete(&snapshot, request).await?;

let mut tx = pool.begin().await?;
stage_usage(&mut tx, response.usage()).await?;
tx.commit().await?;
```

1. Read required state in a short transaction, then commit or close it.
2. Perform the provider call with no database transaction or row lock held.
3. Write usage or state transitions in a separate short transaction after the provider call.
4. Never wait on Redis, client input, or background work inside a transaction.
5. Retry serialization failures only in a fresh transaction with a bounded attempt count.

Transaction patterns are defined in `docs/06-architecture/transaction-management.md`.

## 9. Usage Batching and Partitioning

1. Stage usage through a bounded channel to a background writer; never spawn one untracked task per chunk.
2. Batch inserts by size and time window; flush on shutdown with a bounded drain deadline.
3. Partition usage tables by time and, where volume requires it, tenant hash.
4. Use durable outbox state so accounting survives writer failure and restart.
5. Deduplicate by logical request key so retries and partial streams are not double-counted.
6. Reconcile aggregated counters against durable records on a scheduled job.

## 10. Read Replicas

| Workload | Replica use |
|---|---|
| Catalog and admin reads | Preferred when lag is within the snapshot contract |
| Usage dashboards and exports | Preferred; delay is acceptable and disclosed |
| Authorization and revocation | Only when replication lag is bounded within the freshness contract |
| Quota or financial approval | Use the primary unless an explicit safe model is documented |
| Writes and idempotency claims | Primary only |

Monitor replica lag as a first-class performance signal. Route away from lagging replicas using `docs/12-deployment/high-availability.md` and `docs/18-operations/runbook.md`.

## 11. Metrics and Acceptance

| Metric | Purpose |
|---|---|
| `gateway_db_query_seconds` | Observe query latency by operation |
| `gateway_db_pool_wait_seconds` | Observe acquisition delay |
| `gateway_db_pool_active` | Observe pool occupancy |
| `gateway_db_transaction_seconds` | Detect long transactions |
| `gateway_db_usage_batch_size` | Observe batching effectiveness |
| `gateway_db_replica_lag_seconds` | Guard freshness-sensitive routing |

Accepted database performance requires bounded pool waits, no N+1 inference paths, keyset pagination, short transactions, no transaction open across a provider call, and documented freshness for revocation, authorization, and financial checks.

## 12. Related Documents

- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/09-configuration-management/configuration-snapshots.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/13-reliability/database-resilience.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `redis-performance.md`
- `benchmarking-strategy.md`
