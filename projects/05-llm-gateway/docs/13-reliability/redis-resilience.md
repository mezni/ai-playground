# Redis Resilience

## 1. Purpose

Define Redis failure handling for `llm-gateway` by data role.

Redis is not a single homogeneous dependency. A cache miss, a lost rate counter, a lost lock, and missing idempotency state have different safety consequences and must not share one generic recovery policy.

## 2. Role Classification

| Role | Examples | Failure posture | Recovery source |
|---|---|---|---|
| Cache | Configuration metadata, model catalog, provider metadata | Fail open as a bounded miss | PostgreSQL or published configuration |
| Rate counters | Request counters, token counters, soft limits | Explicit bounded local fallback where permitted; fail closed for hard limits | Authoritative usage records where available |
| Locks | Leader election, maintenance or coordination locks | Fail closed; do not execute unprotected critical work | Lease expiry, fencing, and owner verification |
| Temporary idempotency state | Active-key coordination and short-lived duplicates | Durable fallback or fail closed | Durable idempotency records |
| Coordination | Configuration notifications, breaker hints, advisory signals | Fail open for advisory notifications; fail closed for safety coordination | Reconciliation from configuration or database |

A Redis role is declared in versioned configuration under `docs/09-configuration-management/`. Unknown roles fail closed.

```rust
pub enum RedisRole {
    Cache,
    RateCounter,
    Lock,
    TemporaryIdempotency,
    Coordination,
}

pub enum RedisFailurePolicy {
    FailOpenMiss,
    BoundedLocalFallback,
    DurableFallback,
    FailClosed,
}

pub fn policy_for(role: RedisRole, hard_limit: bool) -> RedisFailurePolicy {
    match role {
        RedisRole::Cache => RedisFailurePolicy::FailOpenMiss,
        RedisRole::RateCounter if hard_limit => RedisFailurePolicy::FailClosed,
        RedisRole::RateCounter => RedisFailurePolicy::BoundedLocalFallback,
        RedisRole::Lock => RedisFailurePolicy::FailClosed,
        RedisRole::TemporaryIdempotency => RedisFailurePolicy::DurableFallback,
        RedisRole::Coordination => RedisFailurePolicy::DurableFallback,
    }
}
```

## 3. Failure Modes

| Failure | Expected behavior |
|---|---|
| Connection refused | Apply each role's failure policy without retry storms |
| Command timeout | Bound retries and consume the request deadline |
| Cluster failover | Treat writes as uncertain until ownership is confirmed |
| Eviction or memory pressure | Treat missing keys as data loss by role, not as a normal miss for locks or idempotency |
| Script or pipeline error | Fail closed for counters or locks; sanitize diagnostics |
| Clock skew | Do not rely on local time for lock expiration; use Redis expiry and fencing |
| Key namespace collision | Treat as a defect; deny unsafe reuse and alert |
| Missed notification | Reconcile from authoritative state |

## 4. Decision Flow

```mermaid
flowchart TD
    Command[Redis command fails] --> Role{Classify role}
    Role -- Cache --> Miss[Fail open as bounded miss]
    Role -- Rate counter --> Hard{Hard limit?}
    Hard -- Yes --> Closed[Fail closed]
    Hard -- No --> Local[Bounded local fallback]
    Role -- Lock --> Closed
    Role -- Idempotency --> Durable{Durable fallback available?}
    Durable -- Yes --> Fallback[Use durable state]
    Durable -- No --> Closed
    Role -- Coordination --> Safety{Safety coordination?}
    Safety -- Yes --> Closed
    Safety -- No --> Reconcile[Fail open and reconcile]
```

## 5. Command and Pool Limits

1. Bound Redis connection pools separately from database and provider pools.
2. Bound command concurrency; do not spawn a task per failed command.
3. Use short command timeouts derived from the remaining request deadline.
4. Retry only idempotent Redis commands, with configured attempts and jitter.
5. Do not scan keyspace on a request path.
6. Keep local fallback state bounded and request-scoped where possible.
7. Namespace keys by tenant, operation, environment, and role.
8. Do not log credentials, raw values, or request content with Redis diagnostics.

## 6. Recovery Procedure

```mermaid
flowchart LR
    Detect[Failure detected] --> Classify[Classify affected roles]
    Classify --> Health[Verify Redis health]
    Health --> Cache[Rebuild cache with bounded load]
    Cache --> Counters[Reconcile counters]
    Counters --> Locks[Verify locks and fencing]
    Locks --> Idem[Reconcile idempotency state]
    Idem --> Notify[Replay reconciliation]
    Notify --> Restore[Restore admission gradually]
```

Required recovery steps:

1. Verify Redis connectivity, cluster state, memory state, and configuration without exposing credentials.
2. Identify affected roles and the time window of possible data loss.
3. Rebuild caches from PostgreSQL or valid configuration snapshots with bounded load.
4. Reconcile rate counters from authoritative usage where available; do not silently reset hard limits.
5. Verify lock ownership and fencing tokens; do not break unknown locks without explicit operator intent.
6. Reconstruct temporary idempotency state from durable records and reconcile active leaders.
7. Trigger configuration reconciliation for missed notifications.
8. Restore traffic gradually and watch role-specific error rates.
9. Record all operator actions in the operational trail.

Never globally flush Redis as generic recovery. Do not use `FLUSHALL` or `FLUSHDB`. If deletion is required, use an explicitly scoped, audited, dry-run key-prefix operation for the affected role and environment.

## 7. Observability

| Metric | Purpose |
|---|---|
| `gateway_redis_failures_total` | Failures by bounded role and reason |
| `gateway_redis_fallback_total` | Fail-open, local, and durable fallback usage |
| `gateway_redis_command_seconds` | Command latency |
| `gateway_redis_evictions_total` | Eviction pressure by namespace class |
| `gateway_redis_reconciled_total` | Recovered role-specific state |

Alert on sustained failures and fallback usage. A cache miss spike is not the same alert as a lock or idempotency failure.

## 8. Testing and Acceptance

| Level | Requirement |
|---|---|
| Failure | Redis cache outage becomes a bounded miss |
| Failure | Hard quota and budget controls fail closed |
| Failure | Lock failure prevents unprotected critical work |
| Failure | Temporary idempotency loss uses durable state or fails closed |
| Failure | Coordination outage does not stop inference indefinitely |
| Recovery | Cache, counters, locks, idempotency, and notifications recover by role |
| Security | No cross-tenant key reuse or credential leakage |
| Operations | Recovery avoids global flush and records scoped actions |

Redis resilience is accepted when every key has a declared role, every role has an explicit failure posture, and recovery never depends on a global flush.

## 9. Related Documents

- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/failure-recovery.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `graceful-degradation.md`
- `idempotency-and-deduplication.md`
