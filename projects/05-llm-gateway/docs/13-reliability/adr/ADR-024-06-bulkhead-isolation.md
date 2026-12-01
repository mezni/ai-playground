# ADR-024-06: Bulkhead Isolation

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-06` from the Step 24 reliability decision list.

## 3. Context

Providers, tenants, administrative endpoints, background jobs, and long-lived streams do not consume capacity in the same way. A saturated provider or a noisy tenant can otherwise consume every worker, connection, or queue slot and block unrelated work, including health and control-plane operations. Isolation must be bounded and compatible with request deadlines and load shedding.

## 4. Decision

1. Separate resource pools are defined for ingress, provider calls, administrative and health operations, background work, and streaming responses.
2. Provider pools have independent concurrency limits and connection bounds. Tenant pools enforce fair limits so one tenant cannot monopolize shared capacity.
3. Pool queues are bounded. Time spent waiting for a permit counts against the request deadline, and rejected admission returns a typed overload error.
4. Nested limits are permitted, but every layer is bounded. No path may bypass provider, tenant, and global limits simultaneously.
5. Streaming requests hold a stream permit for the full stream lifetime. Client disconnect, deadline expiry, or provider failure releases the permit and associated provider call.
6. Background jobs and non-critical work yield capacity to user-facing traffic under load-shedding policy.
7. Pool sizes and queue limits are versioned configuration per deployment shape, not caller-controlled values.
8. Metrics expose permit usage, queue depth, wait time, rejection reason, and pool identity with bounded cardinality.

## 5. Consequences

### Positive

1. A provider-specific slowdown cannot consume all gateway capacity.
2. Tenants receive more predictable performance.
3. Administrative and health paths remain responsive during overload.
4. Streaming resources are released deterministically.

### Negative

1. More pools mean more configuration and tuning.
2. Reserved capacity can be idle during normal operation.
3. Nested limits can cause confusing rejection causes without clear telemetry.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| One global semaphore | No isolation between providers, tenants, or work classes |
| Unbounded queues | Converts overload into latency and memory exhaustion |
| Separate service instances per tenant | High cost and poor utilization |
| Caller-selected pool priority | Allows tenants to escape fairness policy |

## 7. Related Documents

- [`../bulkhead-pattern.md`](../bulkhead-pattern.md)
- [`../concurrency-management.md`](../concurrency-management.md)
- [`../backpressure.md`](../backpressure.md)
- [`ADR-024-07: Load Shedding`](ADR-024-07-load-shedding.md)
- [`ADR-024-08: Streaming Resilience`](ADR-024-08-streaming-resilience.md)
- `docs/18-operations/observability-architecture.md`
