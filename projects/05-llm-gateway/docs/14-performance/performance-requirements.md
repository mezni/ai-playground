# Performance Requirements and SLOs

## 1. Purpose

Define measurable performance requirements for `llm-gateway` and the evidence needed to accept them.

Gateway processing latency is the time consumed by gateway-owned stages. Provider execution latency is measured separately in provider adapters and is never charged to gateway overhead SLOs. Both contribute to end-to-end duration, which is the user-visible metric.

## 2. Performance Model

```mermaid
flowchart LR
  A[Arrival] --> B[Admission and auth]
  B --> C[Rate limit and routing]
  C --> D[Queue wait and dispatch]
  D --> E[Provider execution]
  E --> F[Usage finalization]
  F --> G[Terminal response]
```

| Metric | Boundary | Owner | Primary use |
|---|---|---|---|
| `gateway.processing.duration` | Auth through dispatch and response normalization, excluding provider execution | Gateway | Gateway SLO and regression detection |
| `provider.execution.duration` | Provider connection, queue, generation, and stream transfer | Provider adapter | Provider performance and route selection |
| `request.end_to_end.duration` | Admission to terminal response, including provider execution | Gateway | User-visible latency reporting |
| `gateway.queue_wait.duration` | Admission permit wait before dispatch | Gateway | Overload lead indicator |
| `stream.ttft` | Admission to first public stream chunk | Gateway plus provider | Streaming start latency |
| `stream.inter_token` | Gap between consecutive forwarded chunks | Gateway plus provider | Streaming pacing |

The split is mandatory: a slow provider is a workload condition, while slow gateway processing at the same provider latency is a gateway defect.

## 3. Illustrative Targets

All numbers in this table are hypotheses to validate with `benchmarking-strategy.md`, `load-testing-strategy.md`, and production telemetry. They are not guarantees and must not be presented as provider commitments.

| SLI | P50 hypothesis | P95 hypothesis | P99 hypothesis | Boundary |
|---|---:|---:|---:|---|
| Authenticate | 0.5 ms | 1 ms | 2 ms | Gateway |
| Rate limit | 1 ms | 2 ms | 5 ms | Gateway |
| Route selection | 0.5 ms | 1 ms | 3 ms | Gateway |
| Dispatch construction | 1 ms | 2 ms | 5 ms | Gateway |
| Queue wait | 0 ms | 2 ms | 10 ms | Gateway |
| Gateway processing | 3 ms | 8 ms | 20 ms | Gateway, excluding provider |
| Usage finalization | 1 ms | 3 ms | 8 ms | Gateway |
| Stream TTFT gateway portion | 3 ms | 8 ms | 20 ms | Gateway, excluding provider first event |
| Stream inter-token gateway portion | 0.2 ms | 1 ms | 3 ms | Gateway forwarding only |
| Provider execution | Route-specific observation | Route-specific observation | Route-specific observation | Measured separately, no guarantee |

Targets are reported by operation class, provider family, and streaming flag using bounded labels from `../10-observability/metrics-strategy.md`.

## 4. SLO Policy

1. Gateway SLOs use `gateway.processing.duration` and exclude provider execution time.
2. End-to-end SLOs use `request.end_to_end.duration` and include provider execution time.
3. Provider SLOs use `provider.execution.duration`, TTFT, and inter-token latency reported by route class.
4. Queue wait has its own budget because admission delay appears before provider execution.
5. Streaming SLOs separate TTFT, inter-token latency, and total stream duration.
6. Error budgets follow `../18-operations/slo-sli-error-budget.md`; overload rejection is measured but not hidden as success.
7. Load shedding and timeouts follow `../13-reliability/README.md` and never bypass authentication or quota policy.

## 5. Requirements by Operation

| Operation | Performance concern | Required treatment |
|---|---|---|
| Short completion | Gateway overhead dominates when provider response is fast | Keep auth, routing, and dispatch budgets small |
| Long completion | Occupancy and output limits dominate | Bound concurrency, output tokens, and deadlines |
| Streaming | TTFT, pacing, and active stream count dominate | Measure provider and gateway portions separately |
| Embeddings | Payload size and batching dominate | Limit input bytes and tokens before provider dispatch |
| Tool calling | Multiple provider attempts per client request | Count attempts separately from request RPS |
| Admin operations | Database and coordination latency dominate | Isolate from inference admission and provider pools |

Detailed workload dimensions are defined in `workload-modeling.md`.

## 6. Concurrency Requirements

1. RPS measures client admissions per second; concurrency measures in-flight work and is derived from arrival rate and residence time.
2. Active streams are a separate capacity dimension because each stream occupies a task, permit, buffer, connection, and provider slot for its full duration.
3. Gateway, tenant, and provider concurrency remain bounded by admission control described in `../06-architecture/rate-limiting-and-concurrency.md`.
4. Database and Redis pools have bounded acquisition time and capacity from `database-performance.md` and `redis-performance.md`.
5. Scaling gateway replicas increases gateway capacity only; provider quota and provider execution capacity are independent.

## 7. Validation Requirements

| Evidence | Requirement |
|---|---|
| Criterion | Component baselines for auth, routing, serialization, header injection, and pool acquisition |
| k6 | Normal, peak, spike, and soak scenarios for all six operation classes |
| Stress tests | Safe concurrency knee point before saturation or resource failure |
| Soak tests | Stable RSS, channel depth, connection count, and stream permits |
| Profiles | CPU, allocation, and Tokio runtime evidence before optimization |
| Regression checks | Release-time comparison against accepted component baselines |

Illustrative hypotheses become requirements only after validation under representative load and hardware.

## 8. Governance Alignment

| Decision | Requirement in this document |
|---|---|
| `ADR-025-001` | Async I/O and separate gateway/provider latency |
| `ADR-025-002` | Shared provider clients and bounded connection pools |
| `ADR-025-003` | Bounded gateway, tenant, and provider concurrency |
| `ADR-025-004` | Bounded buffers and stream backpressure |
| `ADR-025-005` | Immutable snapshots and multi-signal capacity planning |

Decision records are indexed in `README.md` and `adr/`.

## 9. Related Documents

- `README.md`
- `workload-modeling.md`
- `latency-budgets.md`
- `rust-tokio-performance.md`
- `http-connection-pooling.md`
- `async-io-and-task-scheduling.md`
- `memory-management.md`
- `../04-api/api-architecture.md`
- `../06-architecture/provider-integration-architecture.md`
- `../09-configuration-management/configuration-snapshots.md`
- `../10-observability/performance-and-reliability.md`
- `../12-deployment/README.md`
- `../13-reliability/README.md`
- `../16-infrastructure/database-migrations-and-testing.md`
- `../18-operations/slo-sli-error-budget.md`
