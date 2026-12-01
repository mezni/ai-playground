# ADR-025-001: Asynchronous I/O for Network-Bound Operations

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-025-001` and `ADR-025-006` from the Step 25 performance decision list.

## 3. Context

Provider requests are long-lived and network-bound. Database queries, Redis operations, and internal service calls are also dominated by waiting on a dependency. If these waits occupy Tokio worker threads, unrelated requests stall and gateway overhead grows even when no CPU bottleneck exists. At the same time, provider generation time can dominate end-to-end latency; reporting it as gateway latency hides where optimization is actually needed and makes workload models and SLOs unreliable.

The runtime has a fixed number of worker threads. Blocking work, per-request runtime construction, and per-request client setup reduce the effective concurrency of the whole process. The design must therefore keep the request path non-blocking, isolate unavoidable blocking work, and measure gateway processing separately from provider execution while respecting the bounded concurrency set in [`ADR-025-003`](ADR-025-003-bounded-concurrency.md).

## 4. Decision

1. All network-bound operations on the request path use asynchronous I/O: provider HTTP and streaming calls, PostgreSQL and Redis access, and internal service calls.
2. Blocking system calls and legacy synchronous libraries are never invoked directly on Tokio worker threads. They are dispatched to a dedicated blocking pool with its own bounded concurrency, acquisition timeout, and cancellation behavior.
3. CPU-bound work such as large payload serialization, tokenization, and cryptographic processing is isolated from the async worker pool so it cannot delay unrelated requests.
4. Independent dependencies are awaited concurrently only when the request contract, deadline, and tenant, provider, and global limits allow it. Dependency concurrency remains bounded rather than created without limit.
5. Tokio runtimes are created once at process startup and reused. Per-request runtimes and per-request transport clients are prohibited.
6. Deadlines, cancellation, and client disconnects propagate through the async task graph. Detached background work is prohibited unless it has an independent budget and an explicit operational owner.
7. The request lifecycle is instrumented at explicit stage boundaries. Gateway processing stages include authentication, routing, configuration snapshot selection, pool acquisition, request construction, queue admission, and response processing. Provider stages include connection establishment, time to first token, stream duration, and completion.
8. Gateway overhead and provider latency are recorded as separate metrics and reported with separate P50, P95, and P99 distributions. Provider generation time is not included in gateway SLO compliance, although both appear in end-to-end reporting.
9. Async tasks read a single immutable configuration snapshot for the lifetime of a request, as decided in [`ADR-025-005`](ADR-025-005-capacity-planning.md), so hot-path tasks do not contend on configuration locks.
10. Transport reuse and bounded stream buffers follow [`ADR-025-002`](ADR-025-002-connection-pooling.md) and [`ADR-025-004`](ADR-025-004-streaming-backpressure.md) respectively.

## 5. Consequences

### Positive

1. Worker threads remain available to make progress on other requests while dependencies are idle.
2. Gateway overhead is attributable to gateway stages, so optimization efforts do not target provider generation time by mistake.
3. Cancellation and deadlines behave consistently across the request path.
4. CPU-bound and blocking work cannot starve network-bound requests.

### Negative

1. Async task graphs and cancellation semantics require careful design and testing.
2. Separate latency dimensions increase instrumentation and dashboard complexity.
3. Blocking and CPU-bound isolation add a second scheduling domain with its own limits to tune.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Synchronous request handling on a thread per request | Thread growth under load and poor resource predictability |
| Blocking dependency calls on Tokio workers | One slow dependency stalls unrelated requests on the same runtime |
| Per-request runtime or HTTP client | Adds setup latency, connection churn, and resource exhaustion risk |
| Single end-to-end latency metric only | Provider generation latency would be mistaken for gateway overhead |
| Unbounded dependency fan-out | Converts fast failures into process-wide saturation |

## 7. Related Documents

- [`../rust-tokio-performance.md`](../rust-tokio-performance.md)
- [`../async-io-and-task-scheduling.md`](../async-io-and-task-scheduling.md)
- [`../latency-budgets.md`](../latency-budgets.md)
- [`../performance-observability.md`](../performance-observability.md)
- [`../memory-management.md`](../memory-management.md)
- [`ADR-025-002: Shared HTTP Clients and Connection Pools`](ADR-025-002-connection-pooling.md)
- [`ADR-025-003: Bounded Gateway, Tenant, and Provider Concurrency`](ADR-025-003-bounded-concurrency.md)
- [`ADR-025-004: Bounded Buffers and Streaming Backpressure`](ADR-025-004-streaming-backpressure.md)
- [`ADR-025-005: Immutable Runtime Snapshots and Multi-Signal Capacity Planning`](ADR-025-005-capacity-planning.md)
