# Redis Testing

## 1. Purpose

Define Redis integration tests for atomic scripts, counters, TTLs, idempotency coordination, cache invalidation, configuration notifications, reconnection, and unavailability.

Tests use a real Redis instance started through Testcontainers. Role-specific behavior is summarized here; failure policy belongs to `../13-reliability/`.

## 2. Harness

| Element | Requirement |
|---|---|
| Instance | Pinned Redis image started per test run |
| Keys | Namespaced by run, tenant, role, and version |
| Data | Unique tenant identifiers and no shared mutable fixtures |
| Commands | Bounded command timeout and connection pool |
| Lifecycle | Explicit readiness wait and teardown on success or failure |
| Scripts | Exercise the production script through the production adapter |

## 3. Concurrency-Aware Atomicity

Sequential tests can confirm a single increment, but they miss lost updates and duplicate claims. Every hot-path coordination test must run contending operations concurrently.

```rust
#[tokio::test]
async fn concurrent_rate_limit_admits_exactly_limit() {
    let redis = start_test_redis().await;
    let limiter = RedisRateLimiter::new(redis.client(), "test:{tenant}:ratelimit");
    let limit = ConcurrencyLimit::new(5).unwrap();

    let mut tasks = tokio::task::JoinSet::new();
    for _ in 0..20 {
        let limiter = limiter.clone();
        tasks.spawn(async move { limiter.try_admit(&limit).await.unwrap() });
    }

    let mut admitted = 0;
    while let Some(result) = tasks.join_next().await {
        if result.unwrap() {
            admitted += 1;
        }
    }

    assert_eq!(admitted, 5);
}
```

The same pattern applies to idempotency claims: many contenders, one winner, and a durable record that remains authoritative.

## 4. Scenario Matrix

| Area | Scenario | Required assertion |
|---|---|---|
| Rate-limit scripts | Concurrent admissions at the limit | Exactly the configured number admitted; no read-modify-write race |
| Atomic counters | Parallel increments in one window | Final counter equals successful admissions |
| TTL | Window expiry and idle key expiry | Key disappears at the configured TTL; no permanent counter |
| Idempotency coordination | Concurrent `SET NX` claims | One leader; losers replay or wait within their deadline |
| Fencing | Stale owner attempts a side effect | Fenced token rejected; durable record unchanged |
| Cache invalidation | Version key changes | Old cached value discarded; counter keyspaces are not flushed |
| Config notifications | Missed, duplicate, and stale notifications | Authoritative version wins; duplicates are harmless |
| Reconnection | Redis restart mid-test | Bounded reconnect; leases and claims are not reused blindly |
| Unavailability | Redis container stopped | Hard limits fail closed; caches use documented bounded fallback |

## 5. Sequential versus Concurrent Coverage

| Test style | Detects | Misses |
|---|---|---|
| Sequential command | Key shape, TTL, single decision | Lost updates, duplicate winners, expiry races |
| Concurrent script | Atomicity under contention | Long-running outage and restart behavior |
| Concurrent plus restart | Lease and claim recovery | Cross-service consistency; covered by `../13-reliability/` |

A suite containing only sequential Redis tests is incomplete for rate limits and idempotency.

## 6. Failure Simulation

| Fault | Injection | Assertion |
|---|---|---|
| Latency | Delay Redis commands | Remaining request deadline is honored |
| Connection reset | Drop connections during a claim | No claim is treated as won without confirmation |
| Container stop | Stop Redis during requests | Role policy applied; no security or budget bypass |
| Eviction | Remove a cached version key | Authoritative source reloaded with bounded misses |
| Stale notification | Publish an older version last | Snapshot version does not move backwards |

Cache and snapshot rules are defined in `../09-configuration-management/`.

## 7. CI Gates

| Gate | Requirement |
|---|---|
| Pull request | Atomicity, TTL, and notification tests with a pinned image |
| Merge check | Concurrent rate-limit and idempotency tests pass |
| Nightly | Reconnection and unavailability tests pass |
| Scheduled staging | Redis fault experiments follow `../13-reliability/fault-injection-testing.md` |

## 8. Related Documents

- `../03-domain-modeling/`
- `../05-application/`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/`
- `../13-reliability/`
- `../17-data-architecture/data-architecture.md`
- `../17-data-architecture/adr/ADR-028-005-redis-vs-postgresql.md`
- `../16-infrastructure/`
