# ADR-025-005: Immutable Runtime Snapshots and Multi-Signal Capacity Planning

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-025-005` and `ADR-025-009` from the Step 25 performance decision list.

## 3. Context

Async tasks on every worker read concurrency limits, pool sizes, timeouts, buffer capacities, and routing settings on the hot path. Mutable shared configuration would either require locks that create contention or permit mid-request changes that make behavior irreproducible. Configuration reload must be safe while traffic continues.

Capacity planning is equally sensitive to hidden assumptions. Long-lived streams hold in-flight slots and buffers for much longer than short requests, provider throughput and rate limits are independent of gateway CPU, and database or Redis pool saturation can constrain a instance that still looks idle on CPU alone. Scaling on CPU alone would therefore mis-size the gateway and mishandle stream-safe scale-in.

## 4. Decision

1. Runtime configuration is compiled into an immutable snapshot at process startup and published atomically to all workers. Every request selects one snapshot at admission and uses it for its entire lifetime.
2. Snapshot contents include gateway, tenant, and provider concurrency limits from [`ADR-025-003`](ADR-025-003-bounded-concurrency.md), connection pool limits from [`ADR-025-002`](ADR-025-002-connection-pooling.md), timeouts, and stream buffer capacities from [`ADR-025-004`](ADR-025-004-streaming-backpressure.md).
3. A reload is validated before publication and affects new requests only. Clients and pools affected by a reload are rebuilt and drained gracefully; in-flight requests retain their original snapshot. No task takes a configuration lock on the request path.
4. Snapshot version is included in telemetry for attribution. Secrets are never embedded in snapshots or documentation; they are resolved through the approved secret management path and are referenced only by identifier.
5. Capacity models use the workload dimensions in [`../workload-modeling.md`](../workload-modeling.md), including requests per second, concurrency, request duration, streaming ratio, and payload size. Little's Law estimates in-flight work, with active streams and their generation duration modeled separately from short requests.
6. Gateway capacity accounts for CPU, memory, stream buffer memory, pool utilization, and queue depth. Provider capacity is computed independently from provider throughput, rate limits, and provider latency, consistent with the separate latency decision in [`ADR-025-001`](ADR-025-001-async-io.md). Infrastructure cost and provider cost are reported separately.
7. Multi-signal autoscaling uses CPU, memory, in-flight requests, queue depth, active stream count, dependency pool saturation, provider throttle rate, and tail latency. Scale-out requires sustained signals; scale-in drains active streams with a grace period, respects tenant fairness, and does not sever in-flight work.
8. Capacity headroom is reserved for failover and traffic spikes. Limits are not raised reactively without updating the model and the associated performance baselines.
9. The model is validated with k6 normal, peak, overload, spike, and soak scenarios from [`ADR-025-004`](ADR-025-004-streaming-backpressure.md), stress results from [`../stress-and-soak-testing.md`](../stress-and-soak-testing.md), Criterion baselines from [`ADR-025-002`](ADR-025-002-connection-pooling.md), and the regression checks in [`ADR-025-003`](ADR-025-003-bounded-concurrency.md). Inputs are recalibrated when workload assumptions change.

## 5. Consequences

### Positive

1. Hot-path configuration reads are lock-free and deterministic for each request.
2. Reloads cannot change limits halfway through a request.
3. Capacity sizing includes streams, dependencies, and provider constraints rather than CPU alone.
4. Multi-signal scaling reacts to saturation that CPU metrics would miss.

### Negative

1. Snapshot publication and drain logic increase runtime lifecycle complexity.
2. Capacity models require regular recalibration as traffic mix changes.
3. More scaling signals require more dashboards, alert tuning, and operational care.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Mutable shared configuration with locks | Adds contention and allows inconsistent mid-request behavior |
| Per-request configuration lookups | Increases latency and makes load-test results hard to reproduce |
| CPU-only autoscaling | Misses stream, buffer, pool, and provider saturation |
| Provider-agnostic capacity sizing | Ignores independent provider limits and cost |
| Fixed fleet with no scaling model | Wastes resources off-peak and fails under surges |

## 7. Related Documents

- [`../capacity-planning.md`](../capacity-planning.md)
- [`../autoscaling-strategy.md`](../autoscaling-strategy.md)
- [`../cost-performance-optimization.md`](../cost-performance-optimization.md)
- [`../workload-modeling.md`](../workload-modeling.md)
- [`../performance-requirements.md`](../performance-requirements.md)
- [`../../09-configuration-management/README.md`](../../09-configuration-management/README.md)
- [`ADR-025-001: Asynchronous I/O for Network-Bound Operations`](ADR-025-001-async-io.md)
- [`ADR-025-002: Shared HTTP Clients and Connection Pools`](ADR-025-002-connection-pooling.md)
- [`ADR-025-003: Bounded Gateway, Tenant, and Provider Concurrency`](ADR-025-003-bounded-concurrency.md)
- [`ADR-025-004: Bounded Buffers and Streaming Backpressure`](ADR-025-004-streaming-backpressure.md)
