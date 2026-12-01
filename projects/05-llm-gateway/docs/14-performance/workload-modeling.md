# Workload Modeling

## 1. Purpose

Define the dimensions and operation classes used to model demand on `llm-gateway`.

Workload models drive concurrency limits, latency budgets, connection pools, stream admission, capacity plans, and load tests. Gateway processing latency stays separate from provider execution latency in every model.

## 2. Core Dimensions

| Dimension | Unit | Why it matters |
|---|---|---|
| Arrival rate | Requests per second | Drives admission rate and provider attempt rate |
| Concurrency | In-flight requests or active streams | Drives tasks, permits, sockets, and memory |
| Residence time | Seconds | Connects arrival rate to concurrency |
| Stream duration | Seconds | Determines long-lived occupancy separate from stream start rate |
| Payload size | Input and output bytes or tokens | Drives parsing, limits, provider cost, and buffers |
| Streaming ratio | Fraction of requests streaming | Changes latency and memory profile |
| Provider mix | Provider and route family | Determines failure domain and quota pressure |
| Tenant distribution | Bounded tenant class | Drives fairness and isolation checks |
| Outcome mix | Success, timeout, cancel, rejection | Drives retry budgets and telemetry load |
| Burstiness | Peak-to-mean ratio | Determines queue and shedding behavior |

RPS is not concurrency. With stable arrivals, `concurrency ≈ arrival_rate × mean_residence_time`. Active streams follow `active_streams ≈ stream_start_rate × mean_stream_duration`; a low stream rate can still produce high concurrency when duration is long.

## 3. Operation Classes

The values below are illustrative hypotheses to validate with load tests and production trends. They are not guarantees or capacity commitments.

| Class | RPS hypothesis | Concurrency hypothesis | Duration hypothesis | Notes |
|---|---:|---:|---:|---|
| Short completion | 100 | 50 | 0.5 s | Small input and output; overhead-sensitive |
| Long completion | 20 | 600 | 30 s | Large output; deadline- and occupancy-sensitive |
| Streaming | 20 starts/s | 2400 active streams | 120 s mean stream duration | TTFT and inter-token matter more than RPS alone |
| Embeddings | 60 | 60 | 1 s | Payload- and batch-sensitive; no token stream |
| Tool calling | 15 | 150 | 10 s | Multiple provider attempts per client request |
| Admin operations | 2 peak 20 | 20 | 0.2 s | Database-heavy, bursty, and isolated from inference |

## 4. Counting Boundaries

```mermaid
flowchart LR
  C[Client request] --> A[Gateway admission]
  A --> R[Route selection]
  R --> P1[Provider attempt one]
  P1 --> P2[Additional attempt if required]
  P2 --> U[Usage finalization]
  U --> T[Terminal response]
```

1. Client RPS counts accepted and rejected admissions at the gateway edge.
2. Provider attempt rate counts each outbound provider call; tool calling can multiply attempts per client request.
3. Gateway processing latency excludes provider execution latency.
4. Provider execution latency is measured per attempt from dispatch to terminal provider outcome.
5. Stream duration is measured from admission to terminal outcome, with TTFT and inter-token latency recorded separately.
6. End-to-end duration includes queue wait, gateway processing, provider execution, and usage finalization.

## 5. Completion Workloads

| Attribute | Short completion | Long completion |
|---|---|---|
| Primary risk | Gateway overhead dominates | Occupancy and deadline exhaustion dominate |
| Input size hypothesis | Small bounded payload | Large bounded payload |
| Output size hypothesis | Small bounded output | Large bounded output |
| Admission control | Normal request permit | Request permit plus tighter deadline |
| Provider latency view | Separate distribution by route | Separate distribution by route |
| Capacity driver | Requests per second | Concurrent requests and output duration |

Targets come from `performance-requirements.md`; stage attribution is defined in `latency-budgets.md`.

## 6. Streaming Workload

| Measure | Definition | Capacity use |
|---|---|---|
| Stream start rate | New streams admitted per second | Admission and dial rate |
| Active streams | Streams open at an instant | Task, buffer, permit, and connection occupancy |
| Stream duration | Admission to terminal outcome | Little's Law and memory budget |
| TTFT | Admission to first public chunk | User-perceived start latency |
| Inter-token latency | Gap between forwarded chunks | Pacing and forwarding jitter |
| Cancel rate | Streams ended by client or deadline | Cleanup and permit-release verification |

Long-tail duration matters more than the mean. Model p50, p95, and p99 stream duration, and include maximum duration limits from `streaming-performance.md`.

## 7. Embeddings and Tool Calling

1. Embeddings are modeled by input bytes, token count, batch shape, and provider response size.
2. Embedding traffic has no TTFT or inter-token latency; provider execution duration is still measured separately.
3. Tool calling is modeled as a client request plus an ordered sequence of provider attempts.
4. Attempt count distribution must be bounded to prevent orchestration loops from creating unbounded work.
5. Each tool round inherits the parent deadline and releases permits before the next round.
6. Provider attempt RPS is reported alongside client RPS so tool-call amplification is visible.

## 8. Admin Workloads

1. Admin operations are bursty and database-heavy rather than provider-heavy.
2. They use a separate bulkhead so admin bursts cannot starve inference admission.
3. Provider execution latency is not applicable; gateway processing and database wait are reported separately.
4. Bulk imports, exports, and configuration publication use their own concurrency and payload limits.
5. Admin traffic is included in soak tests because background maintenance can grow queues and storage.

See `../08-admin-control-plane/README.md` for control-plane semantics and `../06-architecture/rate-limiting-and-concurrency.md` for bulkhead policy.

## 9. Mapping to Test Scenarios

| Scenario | Modeled condition | Validation document |
|---|---|---|
| Normal | Median RPS and stream ratio | `load-testing-strategy.md` |
| Peak | Highest sustained RPS and active streams | `load-testing-strategy.md` |
| Spike | Short burst above peak | `stress-and-soak-testing.md` |
| Soak | Steady load over endurance window | `stress-and-soak-testing.md` |
| Provider slow | Provider execution inflated, gateway held constant | `provider-concurrency.md` |
| Dependency slow | Database or Redis latency inflated | `database-performance.md` |

## 10. Assumptions Review

Update the model when peak RPS, active streams, stream duration, payload size, provider mix, or outcome mix changes materially. Numeric values are hypotheses until confirmed by benchmarks and production telemetry.

## 11. Related Documents

- `README.md`
- `performance-requirements.md`
- `latency-budgets.md`
- `capacity-planning.md`
- `load-testing-strategy.md`
- `stress-and-soak-testing.md`
- `streaming-performance.md`
- `provider-concurrency.md`
- `../04-api/api-architecture.md`
- `../04-api/streaming-and-sse.md`
- `../06-architecture/rate-limiting-and-concurrency.md`
- `../09-configuration-management/configuration-snapshots.md`
- `../10-observability/performance-and-reliability.md`
- `../16-infrastructure/database-migrations-and-testing.md`
- `../18-operations/metrics-catalog.md`
