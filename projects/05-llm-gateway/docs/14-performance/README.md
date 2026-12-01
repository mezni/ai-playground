# Gateway Performance Engineering and Capacity Planning

## 1. Purpose

This directory defines how `llm-gateway` achieves predictable latency, throughput, concurrency, memory efficiency, and cost-effective resource utilization under normal and peak workloads.

The central principle is to optimize gateway overhead without confusing gateway latency with LLM provider generation latency. Provider execution time is measured separately from internal processing time.

## 2. Scope

1. Workload models for short, long, streaming, embeddings, tool-calling, and admin traffic.
2. Gateway performance requirements and measurable SLOs.
3. Latency budgets across the inference lifecycle.
4. Rust and Tokio execution architecture.
5. HTTP connection pooling and provider transport reuse.
6. Asynchronous I/O, task scheduling, and CPU-bound work isolation.
7. Memory protection and bounded streaming buffers.
8. PostgreSQL, Redis, and provider concurrency optimization.
9. Backpressure and bounded queues.
10. Criterion benchmarks, k6 load tests, stress, spike, and soak tests.
11. CPU and memory profiling.
12. Performance observability and regression detection.
13. Capacity modeling and autoscaling.
14. Cost-performance trade-offs.

## 3. Documentation Map

| Document | Covers |
|---|---|
| `performance-requirements.md` | Performance quality attributes and SLOs |
| `workload-modeling.md` | Traffic dimensions and workload categories |
| `latency-budgets.md` | Request-stage latency allocation and measurement |
| `rust-tokio-performance.md` | Async runtime, scheduling, and CPU-bound work |
| `http-connection-pooling.md` | Shared provider HTTP clients and keep-alive |
| `async-io-and-task-scheduling.md` | Async operations and dependency concurrency |
| `memory-management.md` | Allocation, payload, buffer, and cache limits |
| `streaming-performance.md` | TTFT, inter-token latency, and stream buffering |
| `database-performance.md` | Query patterns and connection-pool sizing |
| `redis-performance.md` | Redis use cases, caching, and bounded staleness |
| `provider-concurrency.md` | Provider-scoped concurrency and rate limits |
| `backpressure-and-queues.md` | Bounded queues and overload behavior |
| `benchmarking-strategy.md` | Criterion component benchmarks |
| `load-testing-strategy.md` | k6 workload simulation |
| `stress-and-soak-testing.md` | Saturation, spikes, endurance, and leak detection |
| `profiling-and-diagnostics.md` | CPU, heap, runtime, and allocation profiling |
| `performance-observability.md` | Dashboards and bounded performance metrics |
| `capacity-planning.md` | Little’s Law, stream concurrency, and instance sizing |
| `autoscaling-strategy.md` | Multi-signal scaling and stream-safe scale-in |
| `cost-performance-optimization.md` | Infrastructure, support, and provider cost trade-offs |
| `regression-testing.md` | Baselines and CI performance regression checks |
| `adr/` | Step 25 governance decisions ADR-025-001 through ADR-025-010 |

## 4. Relationship to Existing Documentation

| Area | Role |
|---|---|
| `docs/04-api/` | Public API contract, streaming, and error responses |
| `docs/06-architecture/` | Provider ports, routing, and async boundaries |
| `docs/09-configuration-management/` | Immutable runtime snapshots |
| `docs/10-observability/` | Telemetry standards and metrics architecture |
| `docs/12-deployment/` | Production topology, scaling, and probes |
| `docs/13-reliability/` | Timeouts, backpressure, failover, and resilience |
| `docs/14-performance/` | Authoritative performance and capacity architecture |
| `docs/15-testing/` | Load, performance regression, and quality-gate verification |
| `docs/16-infrastructure/` | Persistence implementation and migration testing |
| `docs/18-operations/` | Runbooks and operational dashboards |

This directory extends the reliability, deployment, and observability architecture already defined elsewhere.

## 5. Performance Principles

1. Measure gateway processing latency separately from provider latency.
2. Model workloads by RPS, concurrency, duration, streaming ratio, and payload size.
3. Reuse provider HTTP clients and connection pools.
4. Keep concurrency bounded at gateway, tenant, and provider levels.
5. Keep stream buffers and queues bounded.
6. Avoid blocking work on Tokio worker threads.
7. Use local immutable snapshots for safe configuration reads.
8. Prefer profiling evidence over premature optimization.
9. Validate capacity with load, stress, spike, and soak tests.
10. Track infrastructure and provider costs separately.

## 6. Governance Decision Index

The brief lists ten governance decision IDs and five requested ADR files. The five requested filenames are preserved. Each file states the canonical governance IDs it records.

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-025-001 | Asynchronous I/O for network-bound operations | [`ADR-025-001-async-io.md`](adr/ADR-025-001-async-io.md) | Proposed |
| ADR-025-002 | Shared HTTP clients and connection pools | [`ADR-025-002-connection-pooling.md`](adr/ADR-025-002-connection-pooling.md) | Proposed |
| ADR-025-003 | Bounded gateway, tenant, and provider concurrency | [`ADR-025-003-bounded-concurrency.md`](adr/ADR-025-003-bounded-concurrency.md) | Proposed |
| ADR-025-004 | Bounded buffers and streaming backpressure | [`ADR-025-004-streaming-backpressure.md`](adr/ADR-025-004-streaming-backpressure.md) | Proposed |
| ADR-025-005 | Immutable runtime configuration snapshots | [`ADR-025-005-capacity-planning.md`](adr/ADR-025-005-capacity-planning.md) | Proposed |
| ADR-025-006 | Separate gateway and provider latency | [`ADR-025-001-async-io.md`](adr/ADR-025-001-async-io.md) | Proposed |
| ADR-025-007 | Criterion benchmarks for critical components | [`ADR-025-002-connection-pooling.md`](adr/ADR-025-002-connection-pooling.md) | Proposed |
| ADR-025-008 | k6 load tests for realistic workloads | [`ADR-025-004-streaming-backpressure.md`](adr/ADR-025-004-streaming-backpressure.md) | Proposed |
| ADR-025-009 | Multi-signal capacity planning | [`ADR-025-005-capacity-planning.md`](adr/ADR-025-005-capacity-planning.md) | Proposed |
| ADR-025-010 | Performance regression checks | [`ADR-025-003-bounded-concurrency.md`](adr/ADR-025-003-bounded-concurrency.md) | Proposed |

## 7. Implementation Roadmap

| Step | Implementation | Expected result |
|---:|---|---|
| 1 | Define workload assumptions | Baseline workload |
| 2 | Define latency SLOs | Measurable targets |
| 3 | Instrument request lifecycle | Stage-level latency |
| 4 | Reuse HTTP clients | Connection efficiency |
| 5 | Configure DB and Redis pools | Controlled dependency access |
| 6 | Introduce bounded gateway concurrency | Resource protection |
| 7 | Introduce provider concurrency limits | Provider protection |
| 8 | Implement streaming backpressure | Bounded memory |
| 9 | Add request and response size limits | Payload protection |
| 10 | Add Tokio runtime diagnostics | Runtime visibility |
| 11 | Create Criterion benchmarks | Component baselines |
| 12 | Create k6 load scenarios | Workload validation |
| 13 | Run stress and soak tests | Saturation and stability data |
| 14 | Profile CPU and memory | Bottleneck identification |
| 15 | Build capacity model | Instance sizing |
| 16 | Configure autoscaling | Dynamic capacity |
| 17 | Add regression checks | Performance stability |

## 8. Acceptance Criteria

- [x] Gateway and provider latency are measured separately.
- [x] P50, P95, and P99 latency targets are documented.
- [x] Workload assumptions include RPS and concurrency.
- [x] Streaming and non-streaming workloads are modeled separately.
- [x] Shared HTTP clients are used.
- [x] Database and Redis connection pools are bounded.
- [x] Gateway, tenant, and provider concurrency limits are defined.
- [x] Request sizes and streaming buffers are bounded.
- [x] Backpressure behavior is documented.
- [x] Provider connection and response timeouts are configured.
- [x] Criterion benchmarks cover critical components.
- [x] k6 scenarios cover normal, peak, and overload traffic.
- [x] Stress and soak tests are defined.
- [x] CPU and memory profiling procedures are documented.
- [x] Capacity calculations account for active streams.
- [x] Autoscaling considers more than CPU utilization.
- [x] Provider capacity is considered independently of gateway capacity.
- [x] Performance regression criteria are documented.

## 9. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/12-deployment/README.md`
- `docs/13-reliability/README.md`
- `docs/18-operations/runbook.md`
