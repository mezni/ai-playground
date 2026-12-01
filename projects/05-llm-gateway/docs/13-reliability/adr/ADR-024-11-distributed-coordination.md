# ADR-024-11: Distributed Coordination

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-11` from the Step 24 reliability decision list.

## 3. Context

Multiple gateway instances must react to provider failures, tenant load, configuration changes, and shared features such as idempotency. Requiring synchronous agreement for every request would add latency and a new dependency. Local decisions must remain safe when coordination services are slow or unavailable, while centralized health signals still improve fleet-wide awareness.

## 4. Decision

1. Request-path controls are local-first: breakers, bulkheads, retry budgets, admission control, and streaming cancellation are evaluated per instance within the request deadline.
2. Centralized health signals from Redis, configuration, or control-plane services are advisory. They may tighten local limits or mark candidates ineligible, but they cannot relax security or capacity policy.
3. There is no distributed lock on the normal request path. Exclusive background work uses time-bounded leases with fencing tokens where a shared store is available.
4. Configuration is distributed as immutable, versioned snapshots. An instance continues with the last valid snapshot when the configuration source is unavailable and rejects unknown or invalid versions.
5. Shared idempotency state is used when reachable. During Redis degradation, instances use bounded local state with documented duplicate risk and fail closed when a cluster-wide unique decision is required.
6. Centralized breaker or provider-health signals are eventually consistent. Conflicting signals resolve to the most conservative local decision; no instance waits for convergence before rejecting unsafe work.
7. Split-brain conditions never allow two instances to claim the same exclusive background role. Fencing prevents a stale owner from completing work after lease loss.
8. Recovery reconciles local counters and health observations with shared signals using bounded TTLs and version numbers.
9. Metrics expose signal age, mode, version skew, lease outcome, and reconciliation status without exposing keys or customer content.

## 5. Consequences

### Positive

1. Request handling remains available during coordination outages.
2. Local decisions preserve low latency and deadline compliance.
3. Fleet health signals improve detection without creating a hard dependency.
4. Exclusive background work is protected against split brain.

### Negative

1. Instances can temporarily hold different views of health and state.
2. Local-first deduplication has bounded duplicate risk.
3. Version and lease management add operational complexity.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Synchronous global consensus per request | Adds unacceptable latency and correlated failure risk |
| Fully independent instances with no shared signals | Slows fleet-wide detection and recovery |
| Global breaker state as sole authority | Makes every instance dependent on a coordination service |
| Permanent leader for all reliability decisions | Creates a single failure domain and stale-owner risk |

## 7. Related Documents

- [`../distributed-coordination.md`](../distributed-coordination.md)
- [`../configuration-recovery.md`](../configuration-recovery.md)
- [`../redis-resilience.md`](../redis-resilience.md)
- [`ADR-024-04: Circuit Breaker`](ADR-024-04-circuit-breaker.md)
- [`ADR-024-10: Redis Degraded Mode`](ADR-024-10-redis-degraded-mode.md)
- `docs/16-infrastructure/database-migrations-and-testing.md`
