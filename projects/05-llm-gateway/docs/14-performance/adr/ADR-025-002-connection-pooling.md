# ADR-025-002: Shared HTTP Clients and Connection Pools

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-025-002` and `ADR-025-007` from the Step 25 performance decision list.

## 3. Context

Creating a new HTTP client or connection for each provider request repeats DNS resolution, TLS negotiation, and handshake cost, increases file descriptor usage, and prevents keep-alive reuse. Connection churn also makes provider latency measurements noisy and can trigger provider-side throttling independently of the gateway's own limits. PostgreSQL and Redis access have analogous pool-sizing concerns.

Connection efficiency must be improved without hiding regressions inside provider generation time. Component-level measurements are needed to distinguish pool acquisition cost, connection establishment, and request construction from provider response time, as required by the separate latency decision in [`ADR-025-001`](ADR-025-001-async-io.md).

## 4. Decision

1. Provider HTTP clients are shared process-wide and scoped by provider endpoint family, protocol settings, and credential scope. Clients are constructed once from an immutable configuration snapshot and are not built per request.
2. Keep-alive and, where supported by the provider, HTTP/2 multiplexing are enabled with explicit maximum connection counts, idle connection limits, idle timeouts, connect timeouts, and pool acquisition timeouts.
3. Pool capacity is bounded and aligned with the gateway, tenant, and provider concurrency limits in [`ADR-025-003`](ADR-025-003-bounded-concurrency.md). A request waits for a connection only within its remaining deadline; otherwise it fails with a typed overload or timeout error.
4. PostgreSQL and Redis connection pools are separately bounded by dependency, with acquisition timeouts and saturation metrics. Pool sizes are derived from the capacity model in [`ADR-025-005`](ADR-025-005-capacity-planning.md) rather than raised reactively.
5. Credential scopes and tenant data are never mixed in a shared client in a way that could route a request to the wrong provider identity or residency domain. Pool reuse does not bypass authentication, authorization, quotas, or data-residency checks.
6. A validated configuration reload publishes a new immutable snapshot and rebuilds affected clients and pools. Existing connections are drained gracefully; in-flight requests continue under the snapshot they admitted under.
7. Pool metrics are bounded in cardinality and cover active connections, idle connections, acquisition wait time, acquisition failures, connection errors, and idle evictions. Provider latency remains reported separately from gateway pool wait and request construction time.
8. Criterion benchmarks cover critical component paths: client construction versus reuse, pool acquisition under contention, request construction, header and body processing, serialization, and connection release. Benchmarks run on representative hardware with fixed inputs and no dependency on live provider availability.
9. Benchmark baselines are committed and enforced by the performance regression checks in [`ADR-025-003`](ADR-025-003-bounded-concurrency.md). k6 load tests and soak tests from [`ADR-025-004`](ADR-025-004-streaming-backpressure.md) validate that pooled behavior remains stable under realistic and sustained traffic.

## 5. Consequences

### Positive

1. TLS and connection setup cost is amortized across requests.
2. File descriptor and socket usage become predictable under load.
3. Pool saturation is visible before it becomes a request-latency incident.
4. Criterion baselines make small but important transport regressions detectable.

### Negative

1. Pool limits require tuning per provider and per dependency.
2. Stale idle connections need health handling and eviction logic.
3. Shared clients introduce a rebuild and drain path for configuration reloads.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Per-request HTTP client | Repeated handshakes, high descriptor churn, and noisy latency data |
| One unbounded global pool | Saturation would spread across providers and tenants without isolation |
| Provider-specific clients with no shared transport layer | Duplicated timeout, telemetry, and lifecycle logic |
| End-to-end load tests only | Cannot localize regressions in acquisition or serialization paths |
| Reactively increasing pool sizes | Hides saturation and destabilizes capacity planning |

## 7. Related Documents

- [`../http-connection-pooling.md`](../http-connection-pooling.md)
- [`../database-performance.md`](../database-performance.md)
- [`../redis-performance.md`](../redis-performance.md)
- [`../benchmarking-strategy.md`](../benchmarking-strategy.md)
- [`../regression-testing.md`](../regression-testing.md)
- [`ADR-025-001: Asynchronous I/O for Network-Bound Operations`](ADR-025-001-async-io.md)
- [`ADR-025-003: Bounded Gateway, Tenant, and Provider Concurrency`](ADR-025-003-bounded-concurrency.md)
- [`ADR-025-004: Bounded Buffers and Streaming Backpressure`](ADR-025-004-streaming-backpressure.md)
- [`ADR-025-005: Immutable Runtime Snapshots and Multi-Signal Capacity Planning`](ADR-025-005-capacity-planning.md)
