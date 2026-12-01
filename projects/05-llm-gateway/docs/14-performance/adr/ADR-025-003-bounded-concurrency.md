# ADR-025-003: Bounded Gateway, Tenant, and Provider Concurrency

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-025-003` and `ADR-025-010` from the Step 25 performance decision list.

## 3. Context

Without admission limits, a traffic surge or a slow provider allows in-flight requests, queues, buffers, and connection pools to grow without bound. Memory pressure rises, tail latency collapses, and one tenant can consume capacity needed by others. Provider-side rate limits add another failure domain: exceeding them converts a gateway overload problem into provider throttling and failed requests for every tenant.

Concurrency limits must be applied at several levels because no single limit protects all resources. They must also be verified over time: a limit that looked safe in one release can regress after a routing, serialization, or transport change. The async execution model in [`ADR-025-001`](ADR-025-001-async-io.md) and the shared pools in [`ADR-025-002`](ADR-025-002-connection-pooling.md) depend on these limits to remain effective.

## 4. Decision

1. A global gateway admission limit caps the number of in-flight requests per instance. Admission occurs after authentication, authorization, and quota checks but before work that consumes provider or dependency capacity.
2. Per-tenant in-flight and rate limits prevent one tenant from monopolizing gateway workers, queues, or provider budget. Fair scheduling ensures small tenants are not starved by large tenants.
3. Per-provider, per-endpoint-family, and where required per-model in-flight limits reflect contracted throughput and rate limits. Provider limits are independent of gateway limits and are not derived solely from CPU utilization.
4. Queues are bounded and follow the admission and backpressure rules in [`ADR-025-004`](ADR-025-004-streaming-backpressure.md). When a limit is reached, the gateway rejects immediately with a typed, explainable error and, where appropriate, a retry-after signal rather than accepting a request it cannot serve.
5. Long-lived streams occupy an in-flight slot for their full lifetime. Capacity accounting distinguishes active streams from short requests so stream-heavy workloads cannot be underestimated.
6. The blocking pool and CPU-bound isolation pool from [`ADR-025-001`](ADR-025-001-async-io.md) have their own bounded concurrency and are charged against the request budget so they cannot become an unbounded side channel.
7. All limits come from the immutable runtime snapshot in [`ADR-025-005`](ADR-025-005-capacity-planning.md). A request keeps the limits from the snapshot admitted at its start; reloads affect new requests only.
8. Telemetry reports in-flight counts, admission rejections, queue wait, saturation by scope, and limit utilization with bounded label cardinality. Gateway overhead is reported separately from provider latency as required by [`ADR-025-001`](ADR-025-001-async-io.md).
9. Performance regression checks are mandatory for changes affecting admission, scheduling, pools, or serialization. Criterion baselines from [`ADR-025-002`](ADR-025-002-connection-pooling.md) and k6 scenarios from [`ADR-025-004`](ADR-025-004-streaming-backpressure.md) run in CI on representative hardware.
10. Regression gates compare P95 and P99 gateway overhead, throughput at defined load levels, peak memory, queue wait, and pool saturation against committed baselines. Stress, spike, and soak results must show no unbounded growth or stability degradation. A failing gate blocks release until the change is fixed or the baseline is explicitly re-approved with evidence.

## 5. Consequences

### Positive

1. Resource exhaustion is prevented before it affects all tenants.
2. Tenant and provider isolation make overload behavior explainable and fair.
3. Provider contract limits are respected under gateway spikes.
4. Committed performance gates detect gradual regressions that functional tests miss.

### Negative

1. Limit values require ongoing calibration against workload models and capacity plans.
2. Rejections under overload must be handled correctly by clients.
3. CI performance checks require stable hardware or normalized comparison methods.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Unbounded concurrency | Leads to memory exhaustion and tail-latency collapse under surge |
| Gateway-only limit | Does not protect tenants or provider contracts |
| Dynamic auto-tuning without guardrails | Can oscillate and hide the need for capacity changes |
| Static oversized caps | Provides no protection until resources are already exhausted |
| Functional tests only | Cannot detect latency, memory, or saturation regressions |

## 7. Related Documents

- [`../provider-concurrency.md`](../provider-concurrency.md)
- [`../backpressure-and-queues.md`](../backpressure-and-queues.md)
- [`../performance-requirements.md`](../performance-requirements.md)
- [`../benchmarking-strategy.md`](../benchmarking-strategy.md)
- [`../load-testing-strategy.md`](../load-testing-strategy.md)
- [`../stress-and-soak-testing.md`](../stress-and-soak-testing.md)
- [`../regression-testing.md`](../regression-testing.md)
- [`ADR-025-001: Asynchronous I/O for Network-Bound Operations`](ADR-025-001-async-io.md)
- [`ADR-025-002: Shared HTTP Clients and Connection Pools`](ADR-025-002-connection-pooling.md)
- [`ADR-025-004: Bounded Buffers and Streaming Backpressure`](ADR-025-004-streaming-backpressure.md)
- [`ADR-025-005: Immutable Runtime Snapshots and Multi-Signal Capacity Planning`](ADR-025-005-capacity-planning.md)
