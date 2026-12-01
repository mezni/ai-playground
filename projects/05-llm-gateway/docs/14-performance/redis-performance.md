# Redis Performance

## 1. Purpose

Define Redis data roles, consistency models, cache flows, and hot-path limits for `llm-gateway`.

Redis is a low-latency coordination and cache layer. It is not a homogeneous store: rate counters, idempotency coordination, short-lived authorization data, configuration distribution, and caches have different consistency and failure requirements.

## 2. Use Cases

| Role | Use | Hot path | Failure posture |
|---|---|---|---|
| Rate limits | Atomic request and token counters per tenant | Yes | Hard limits fail closed |
| Quotas | Short-window reservations and spend hints | Yes | Reconcile against durable usage |
| Idempotency coordination | Active-key claims and duplicate suppression | Yes | Fall back to durable idempotency record |
| Short-lived auth data | Session and grant hints with TTL | Yes | Fail closed for revocation-sensitive checks |
| Config distribution | Version notification and snapshot pointer | No | Re-read published snapshot |
| Caches | Model catalog, provider metadata, resolved routes | Yes | Bounded miss to authoritative source |
| Coordination locks | Leader election and maintenance leases | No | Fail closed with fencing |

Roles and their policies are declared in versioned configuration; unknown roles fail closed. See `docs/13-reliability/redis-resilience.md` for failure semantics.

## 3. Consistency by Data Type

| Data | Consistency model | Mechanism |
|---|---|---|
| Rate counters | Atomic per-key updates with bounded window TTL | Single Lua script or transactional pipeline |
| Quota reservations | Atomic consume, eventual durable reconciliation | Reservation record plus usage ledger |
| Idempotency claims | Short-lived `SET NX` with fencing token | Durable record remains authoritative |
| Auth hints | TTL-bound, revocation checked explicitly | Version or revocation marker |
| Configuration | Versioned snapshot; notification is advisory | Publish version, load immutable snapshot |
| Catalog cache | Bounded staleness with version invalidation | TTL plus version key |
| Locks | Lease expiry with fencing token | Owner verification on every use |

Never treat a Redis cache hit as proof of current authorization or current spend. Security and accounting decisions require an explicit authoritative model with reconciliation.

## 4. Local Snapshots

1. Serve routing, limits, and catalog reads from local immutable snapshots described in `docs/09-configuration-management/configuration-snapshots.md`.
2. Use Redis pub/sub or stream notifications only to invalidate or refresh a snapshot version.
3. Keep per-instance mirrors bounded by key count and byte budget.
4. Apply `singleflight` per cache key so a miss storm becomes one authoritative load.
5. Treat a missed notification as a reconciliation event, not as a reason to poll on every request.

```toml
[redis]
max_connections_per_instance = 10
command_timeout_ms = 20
max_pipeline_commands = 32
local_snapshot_ttl_ms = 1000
max_local_cache_bytes = 33554432
```

## 5. Cache Miss Flow

```mermaid
flowchart TD
    Read[Read key] --> Local{Valid local snapshot?}
    Local -- Yes --> Return[Return snapshot]
    Local -- No --> Cache{Redis hit?}
    Cache -- Hit --> Refresh[Refresh local snapshot]
    Cache -- Miss --> Source[Load authoritative source]
    Source --> Store[Store cache with TTL and version]
    Store --> Refresh
    Refresh --> Return
```

| Miss type | Behavior |
|---|---|
| Expected cache miss | Load from authoritative source once and populate with bounded TTL |
| Negative result | Cache briefly with a separate short TTL |
| Version mismatch | Reload snapshot and discard stale local data |
| Redis unavailable | Apply role policy; bounded miss for caches, fail closed for hard limits |
| Source unavailable | Fail the request or serve only within the documented snapshot contract |

## 6. Command and Key Design

1. Namespace keys by environment, tenant, operation, role, and version.
2. Use atomic scripts for read-modify-write counters; never do separate read and write commands on the hot path.
3. Set TTL on every transient key, including locks and idempotency claims.
4. Pipeline only related commands with a fixed maximum size.
5. Avoid keyspace scans, large collections, and unbounded sets on request paths.
6. Bound command concurrency with the Redis pool and remaining request deadline.
7. Use Redis expiry for lock lifetime; do not rely on unsynchronized local clocks.
8. Never log raw values, credentials, or request content with Redis diagnostics.

```rust
pub struct RedisBudget {
    pub command_timeout: Duration,
    pub max_pipeline: usize,
    pub max_retries: usize,
}
```

## 7. Performance Boundaries

| Boundary | Rule |
|---|---|
| Pool | Separate from database and provider pools; configured per instance |
| Command | Short timeout derived from the remaining request deadline |
| Retry | Idempotent commands only, with jitter and a small attempt count |
| Local cache | Bounded bytes and entries with eviction |
| Fallback | Bounded work per role; no unbounded local queue |
| Accounting | Durable ledger is authoritative; Redis counters are hints or reservations |

## 8. Metrics and Acceptance

| Metric | Purpose |
|---|---|
| `gateway_redis_command_seconds` | Observe command latency by operation |
| `gateway_redis_hit_ratio` | Observe cache effectiveness by role |
| `gateway_redis_local_snapshot_age_seconds` | Track snapshot staleness |
| `gateway_redis_rejected_total` | Count role-policy failures |
| `gateway_redis_fallback_total` | Count bounded local fallback use |
| `gateway_redis_singleflight_waits` | Observe miss consolidation |

Accepted Redis performance requires atomic counters, bounded TTLs, local snapshots on hot paths, role-specific miss handling, and no security or billing decision based solely on cache state.

## 9. Related Documents

- `docs/09-configuration-management/configuration-synchronization.md`
- `docs/09-configuration-management/cache-invalidation.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/13-reliability/redis-resilience.md`
- `docs/13-reliability/idempotency-and-deduplication.md`
- `database-performance.md`
- `provider-concurrency.md`
