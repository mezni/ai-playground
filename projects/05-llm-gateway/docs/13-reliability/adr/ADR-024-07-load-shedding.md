# ADR-024-07: Load Shedding

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-07` from the Step 24 reliability decision list.

## 3. Context

When arrival rate exceeds service capacity, waiting indefinitely increases latency, consumes memory, and creates client retries that worsen overload. The gateway must reject excess work deliberately and early, while preserving critical control-plane functions, tenant fairness, and all security and budget checks.

## 4. Decision

1. Admission control monitors queue delay, active concurrency, CPU, memory, provider saturation, stream slots, and retry-budget pressure.
2. Shedding is graduated: suppress optional work and retries first, then background jobs and low-priority traffic, then excess user traffic according to tenant fairness rules.
3. Health and required administrative endpoints are protected by dedicated bulkheads and are not shed with ordinary generation traffic.
4. Excess requests are rejected before expensive provider work with standardized `429` or `503` responses and a safe `Retry-After` derived from local recovery signals.
5. Requests already admitted are not silently dropped. They either finish under their deadline or fail with a typed cancellation or overload error.
6. Authentication, authorization, tenant isolation, residency, and budget enforcement are never skipped as a shedding measure.
7. Hysteresis and short cooldowns prevent rapid oscillation between normal and shedding states.
8. Local shedding decisions are authoritative; centralized health signals may lower admission limits but must not require a network call on the request path.
9. Shed count, tier, trigger, tenant bucket, and retry suppression are exported with bounded label cardinality.

## 5. Consequences

### Positive

1. Latency remains bounded during overload.
2. Retry storms are reduced at the earliest safe point.
3. Critical operations remain available.
4. Clients receive explicit, actionable rejection responses.

### Negative

1. Some valid requests are rejected during peak load.
2. Tier thresholds require ongoing tuning.
3. Fairness rules can be complex across multiple pools.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Infinite queues | Converts overload into latency and possible memory exhaustion |
| Drop connections without a response | Creates ambiguous client behavior and rapid retries |
| Shed by disabling security checks | Violates security and tenant-isolation guarantees |
| Fully centralized admission control | Adds a request-path dependency and correlated failure mode |

## 7. Related Documents

- [`../load-shedding.md`](../load-shedding.md)
- [`../backpressure.md`](../backpressure.md)
- [`../graceful-degradation.md`](../graceful-degradation.md)
- [`ADR-024-03: Retry Budget`](ADR-024-03-retry-budget.md)
- [`ADR-024-06: Bulkhead Isolation`](ADR-024-06-bulkhead-isolation.md)
- `docs/18-operations/slo-sli-error-budget.md`
