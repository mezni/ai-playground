# ADR-024-10: Redis Degraded Mode

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-10` from the Step 24 reliability decision list.

## 3. Context

Redis may back shared idempotency records, rate counters, caches, health signals, and coordination hints. Treating every Redis failure as a generic cache miss can silently weaken deduplication or fairness, while making every Redis failure fatal can unnecessarily stop all traffic. Degraded behavior must be explicit, capability-specific, and safe.

## 4. Decision

1. Redis health is determined from command timeouts, connection failures, and command rejection under the request deadline. Slow checks are bounded and never block a request beyond its deadline.
2. The gateway defines explicit Redis modes: normal, degraded-local, and unavailable-for-shared-truth. Mode changes are logged, metricized, and visible to operations.
3. In degraded-local mode, bounded in-process state may replace non-authoritative caches and advisory health signals using short time-to-live values.
4. Shared idempotency replay is local-first in degraded mode with documented duplicate risk. Features that require a cluster-wide unique decision fail closed when that guarantee cannot be met.
5. Rate and quota enforcement uses conservative local limits when shared counters are unavailable. Missing counters never become unlimited access.
6. Distributed locks and exclusive claims are suspended in degraded mode. Background work uses leases with fencing only where shared state is available.
7. Centralized breaker health becomes advisory during degradation; local breaker state remains authoritative and local limits can only be tightened.
8. Recovery uses jittered probes, bounded reconciliation of local records, and expiry of stale entries. Rejected writes during the outage are not blindly replayed.
9. Degraded operation never bypasses authentication, authorization, tenant isolation, budget enforcement, or data-residency policy.
10. Metrics report mode, failure class, fallback source, suppressed features, reconciliation result, and duration without exposing keys or customer content.

## 5. Consequences

### Positive

1. Degradation is deliberate and auditable.
2. Useful traffic can continue without pretending shared state is reliable.
3. Security and fairness controls remain enforced.
4. Recovery is bounded and observable.

### Negative

1. Some cluster-wide guarantees are reduced during outages.
2. Local state can diverge across instances.
3. Reconciliation rules require careful design and testing.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Treat Redis failure as a cache miss everywhere | Silently weakens deduplication and quotas |
| Fail all traffic on any Redis error | Converts a dependency outage into a full gateway outage |
| Unbounded local caches | Causes stale decisions and memory growth |
| Synchronous Redis health check per request | Adds latency and another correlated failure mode |

## 7. Related Documents

- [`../redis-resilience.md`](../redis-resilience.md)
- [`../graceful-degradation.md`](../graceful-degradation.md)
- [`../distributed-coordination.md`](../distributed-coordination.md)
- [`ADR-024-09: Idempotency`](ADR-024-09-idempotency.md)
- [`ADR-024-11: Distributed Coordination`](ADR-024-11-distributed-coordination.md)
- `docs/18-operations/runbook.md`
