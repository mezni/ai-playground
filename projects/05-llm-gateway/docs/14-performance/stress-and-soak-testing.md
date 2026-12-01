# Stress and Soak Testing

## 1. Purpose

Define how `llm-gateway` is driven beyond normal load to find saturation points, unstable behavior, leaks, and unsafe overload responses before production traffic does.

Stress and soak tests answer different questions: stress tests find the failure boundary, while soak tests verify that the gateway remains stable at a sustained, realistic load.

## 2. Scope

1. Load, stress, spike, scalability, soak, and endurance test definitions.
2. Workload parameters derived from `workload-modeling.md` and `load-testing-strategy.md`.
3. Example targets and stop conditions.
4. Leak detection for memory, tasks, connections, and descriptors.
5. Safe experiment controls for shared or provider-backed environments.
6. Evidence requirements for capacity models and autoscaling decisions.

## 3. Test Types

| Type | Question | Shape | Primary evidence |
|---|---|---|---|
| Load | Does the gateway meet SLOs at expected peak? | Step to target RPS and stream rate, hold | Latency, errors, resource use |
| Stress | Where does the gateway break? | Increase load past SLO until saturation or shedding | Knee point, overload behavior |
| Spike | Can the gateway absorb sudden bursts? | Rapid jump from low to high load, short hold | Queue depth, rejection rate, recovery |
| Scalability | Does capacity scale with instances? | Repeat load at 1, 2, 4 replicas | Throughput curve, per-replica efficiency |
| Soak | Do resources grow over long steady-state operation? | Realistic load for hours or days | RSS, heap, fd, task, and pool trends |
| Endurance | Do time-dependent controls remain correct? | Long mixed cycles with retries, failovers, TTLs | Circuit state, budgets, cache staleness |

Soak testing emphasizes leak detection. Endurance testing emphasizes time-dependent behavior such as retry-budget refill, circuit breaker half-open transitions, token-bucket recovery, cache expiry, and scheduled maintenance.

## 4. Workload Parameters

| Dimension | Examples | Why it matters |
|---|---|---|
| Arrival rate | Requests per second, streams per second | Drives request concurrency via Little's Law |
| Duration | Short chat, long generation, long-lived stream | Determines occupancy and active stream count |
| Streaming ratio | Non-streaming, SSE-style streaming | Streams hold tasks, sockets, and buffers longer |
| Payload size | Small messages, long prompts, large completions | Drives allocation, serialization, and memory |
| Provider mix | Healthy, slow, rate-limited, failing | Exercises pool waits, retries, and failover |
| Tenant mix | Synthetic small, medium, large tenants | Exercises fairness and tenant concurrency limits |
| Dependency state | Warm and cold cache, DB pressure, Redis loss | Reveals hidden critical-path waits |

All test identities, prompts, and completions must be synthetic. Provider calls should use a sandbox or a controlled stub unless a funded experiment is explicitly approved.

## 5. Example Targets

These targets are starting hypotheses, not measured facts. Replace them with values derived from `performance-requirements.md` and validated benchmarks.

| Scenario | Shape | Example target |
|---|---|---|
| Expected peak load | Ramp to agreed peak RPS and stream rate, hold 30 min | Gateway overhead p99 within latency budget; error rate within SLO |
| Stress discovery | Increase load in steps until sustained rejection or latency breach | Knee point documented; overload remains bounded and explicit |
| Spike | 5x baseline for 2 min, then return to baseline | No unbounded queue growth; recovery within agreed window |
| Scalability | Repeat peak load at increasing replica counts | Near-linear throughput until a shared dependency saturates |
| Soak | 70-80% of expected peak for 8-24 h | Flat memory and connection trends after warm-up |
| Endurance | Mixed realistic cycles for 24-72 h | No retry-budget, circuit, or cache-state drift |

Gateway latency must be reported separately from provider latency. A slow provider is a workload condition; slow gateway processing at the same provider latency is a performance defect.

## 6. Leak Detection

Track these signals over equal-width time windows after warm-up:

1. Process RSS and heap bytes.
2. Allocation rate and live allocation count.
3. Tokio task count and runtime queue depth.
4. Active requests and active streams.
5. Open file descriptors and HTTP connections.
6. Database and Redis pool in-use and wait counts.
7. Outbox or background queue depth.
8. Per-stage latency and cancellation counts.

```text
growth_rate = (value_at_end - value_after_warmup) / soak_duration
```

A leak is suspected when a resource grows monotonically with repeated request cycles and does not return to its prior baseline after load is removed. Confirm with `profiling-and-diagnostics.md` tools before changing code.

## 7. Safe Experiment Controls

| Control | Requirement |
|---|---|
| Environment | Prefer isolated staging with production-like topology and hardware |
| Data | Synthetic tenants, synthetic payloads, no production prompts or completions |
| Provider protection | Sandbox credentials, stub adapters, quota caps, budget ceilings |
| Admission safety | Keep auth, authorization, tenant isolation, and budgets enabled |
| Blast radius | Limit tenant count, model set, regions, and provider accounts |
| Stop conditions | Define latency, error-rate, memory, and cost abort thresholds before start |
| Kill switch | One action to stop generation and drain active streams safely |
| Change control | Named owner, schedule, rollback plan, and observer |
| Reporting | Record configuration version, build SHA, workload, results, and decisions |

Never use real credentials, customer data, or unlimited provider spend to discover a saturation point.

## 8. Execution Flow

```mermaid
flowchart LR
  A[Define hypothesis] --> B[Instrument and warm up]
  B --> C[Run scenario]
  C --> D[Check stop conditions]
  D -->|Abort| E[Stop generation and drain]
  D -->|Continue| F[Analyze trends]
  F --> G[Confirm bottleneck]
  G --> H[Fix and retest]
```

## 9. Exit Criteria

1. Saturation knee, safe capacity, and overload behavior are documented.
2. Soak and endurance runs show no unexplained monotonic growth.
3. Backpressure and load shedding remain bounded and observable.
4. Provider quota and cost ceilings were never exceeded.
5. Findings update `capacity-planning.md`, `autoscaling-strategy.md`, and `regression-testing.md`.

## 10. Related Documents

- `README.md`
- `load-testing-strategy.md`
- `profiling-and-diagnostics.md`
- `performance-observability.md`
- `capacity-planning.md`
- `autoscaling-strategy.md`
- `regression-testing.md`
- `../10-observability/metrics-strategy.md`
- `../12-deployment/graceful-shutdown-and-stream-draining.md`
- `../13-reliability/chaos-engineering.md`
- `../18-operations/runbook.md`
