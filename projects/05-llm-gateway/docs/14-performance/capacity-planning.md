# Capacity Planning

## 1. Purpose

Define how `llm-gateway` converts workload measurements into replica counts, concurrency limits, and redundancy headroom, while keeping gateway capacity separate from provider capacity.

## 2. Scope

1. Little's Law concurrency estimation.
2. Separation of request rate from active streams.
3. Example stream concurrency and memory sizing.
4. Instance capacity calculation and redundancy headroom.
5. Capacity dimensions beyond CPU.
6. Validation and review cadence.

## 3. Little's Law

```text
L = lambda * W
```

| Symbol | Meaning | Source |
|---|---|---|
| `L` | Average concurrent work in the system | Calculated |
| `lambda` | Average arrival rate | Load test or production trend |
| `W` | Average residence time | Load test or production trend |

Example:

```text
lambda = 40 non-streaming requests/second
W = 5 seconds
L = 40 * 5 = 200 concurrent requests
```

`L` is average concurrency, not a replica count. Use peak arrival rate and peak-duration behavior for provisioning, not averages alone.

## 4. RPS Is Not Active Streams

RPS measures admissions per second; active streams measure occupancy. A stream that lasts minutes occupies a task, connection, buffer, provider permit, and often database or Redis state for its entire duration.

| Workload | RPS | Mean duration | Approximate concurrency |
|---|---:|---:|---:|
| Short non-streaming | 100 | 0.5 s | 50 |
| Long non-streaming | 20 | 30 s | 600 |
| Streaming | 20 streams/s | 120 s | 2400 active streams |

Example stream sizing:

```text
lambda_streams = 20 streams/second
W_stream = 120 seconds
L_streams = 20 * 120 = 2400 active streams

bytes_per_stream_budget = 32768
stream_buffer_budget = 2400 * 32768 = 78643200 bytes
```

The buffer budget is a floor for capacity discussion, not a prediction of actual RSS. Add connection state, task state, serialization buffers, provider client buffers, and fragmentation. Validate with `stress-and-soak-testing.md`.

## 5. Instance Capacity

1. Determine the safe concurrency per instance under the agreed SLO from controlled benchmarks.
2. Use the knee point from stress tests, not the absolute crash point.
3. Apply the smallest safe concurrency across CPU, memory, sockets, pools, and provider-facing limits.
4. Calculate base replicas from peak concurrent work.
5. Add operational headroom and redundancy.

```text
base_replicas = ceil(peak_concurrency / safe_concurrency_per_replica)
planned_replicas = ceil(base_replicas * (1 + headroom)) + failure_domain_spare
```

Example:

```text
peak_concurrency = 1200
safe_concurrency_per_replica = 300
base_replicas = ceil(1200 / 300) = 4
headroom = 0.30
planned_replicas = ceil(4 * 1.30) + 1 = 7
```

The spare covers a node or zone failure and rolling deployment capacity. If replicas cannot absorb a zone loss, reduce load admission or add zones; do not assume provider failover has unlimited quota.

## 6. Capacity Dimensions Beyond CPU

| Dimension | Limiting question | Common control |
|---|---|---|
| Memory | RSS and per-stream buffers remain bounded | Payload limits, stream buffer limits, leak tests |
| Tokio runtime | Workers are not saturated by blocking work | `spawn_blocking`, bounded queues, runtime metrics |
| File descriptors and sockets | Active connections fit OS limits | Connection reuse, fd limits, drain policy |
| Ephemeral ports and egress NAT | Outbound provider connections are not exhausted | Keep-alive pools, bounded dial rate |
| Network bandwidth | Token and payload throughput fits NIC and egress budget | Compression where appropriate, payload limits |
| Database pool | Wait time stays within latency budget | Pool sizing, query optimization, read paths |
| Redis | Cache and coordination traffic stays bounded | Bounded staleness, degraded mode |
| Provider concurrency | Gateway does not exceed quota or agreed rate | Provider semaphores, tenant fairness, retry budgets |
| Token throughput | Output tokens per second fit provider contract | Model mix, stream admission, quota planning |
| Storage and outbox | Persistence keeps up with event rate | Batch size, retention, disk capacity |
| Crypto | Signing and TLS CPU do not dominate | Client reuse, isolated CPU work |

Scaling gateway replicas increases gateway CPU, memory, and socket capacity. It does **not** increase provider quota or provider concurrency limits.

## 7. Validation Loop

```mermaid
flowchart LR
  A[Workload model] --> B[Little's Law estimate]
  B --> C[Benchmark safe concurrency]
  C --> D[Load and stress validation]
  D --> E[Soak validation]
  E --> F[Dashboard headroom review]
  F --> G[Update limits and capacity model]
```

Use `performance-observability.md` capacity panels to compare the model with production trends. Use `regression-testing.md` to detect when a release changes capacity per instance.

## 8. Review Triggers

1. Peak RPS or active streams change by a material amount.
2. Stream duration or payload size distribution shifts.
3. Provider latency, quota, or model mix changes.
4. New dependency is added to the request critical path.
5. Autoscaling limits are hit repeatedly.
6. Soak tests show resource growth.
7. Cost or token throughput exceeds plan.

## 9. Related Documents

- `README.md`
- `workload-modeling.md`
- `latency-budgets.md`
- `provider-concurrency.md`
- `streaming-performance.md`
- `stress-and-soak-testing.md`
- `performance-observability.md`
- `autoscaling-strategy.md`
- `cost-performance-optimization.md`
- `regression-testing.md`
- `../12-deployment/capacity-planning.md`
- `../12-deployment/horizontal-scaling.md`
- `../13-reliability/bulkhead-pattern.md`
- `../16-infrastructure/database-migrations-and-testing.md`
- `../18-operations/slo-sli-error-budget.md`
