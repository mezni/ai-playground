# Autoscaling Strategy

## 1. Purpose

Define how `llm-gateway` replica count adapts to demand without breaking long-lived streams, exhausting shared dependencies, or amplifying provider quota and cost problems.

## 2. Scope

1. Multi-signal scale-out and scale-in inputs.
2. Scaling decision rules, cooldowns, and floors.
3. Stream-safe scale-in with bounded drain.
4. Provider quota and concurrency independence.
5. Validation, safety controls, and operational visibility.

## 3. Multi-Signal Inputs

CPU alone is a poor proxy for gateway load: the gateway is often network-bound, and long streams can consume sockets and buffers while CPU remains low.

| Signal | Scale out when | Scale in when | Why |
|---|---|---|---|
| CPU utilization | Sustained above target | Sustained below target | CPU-bound stages and crypto |
| Memory utilization | Near limit or rising with load | Comfortably below limit | Buffers, payloads, caches |
| Active requests | Near admission limit | Well below limit | Occupancy from Little's Law |
| Active streams | Near stream limit or rising | Below limit only with drain policy | Long-lived occupancy |
| Queue depth and wait | Depth or wait time rises | Both near zero | Earliest overload signal |
| Tokio saturation | Worker utilization or queue stalls high | Low with low latency | Runtime scheduling pressure |
| DB pool wait | Wait time above budget | Wait near zero | Shared dependency bottleneck |
| Provider concurrency | Permit waits or rate-limit errors rise | Permits mostly idle | Quota and provider protection |
| Network | Egress bytes or connections near limit | Low with low errors | Socket and NIC constraints |

## 4. Decision Rules

1. Scale out if **any** critical signal breaches its target for its confirmation window.
2. Use the largest recommended replica delta across signals.
3. Scale in only when **all** critical signals are below their targets for the full stabilization window.
4. Never scale in below the configured minimum or below the replicas needed for the admission floor.
5. Never scale in while active streams exist unless the bounded drain policy in Section 5 is enabled and healthy.
6. Respect maximum replicas so provider concurrency, database connections, and cost remain bounded.
7. Treat provider rate-limit errors as a reason to reduce concurrency or admission, not blindly add replicas.

Example policy shape:

```yaml
signals:
  cpu_utilization_target: 60
  memory_utilization_target: 75
  active_requests_per_replica: 300
  active_streams_per_replica: 600
  queue_wait_seconds_target: 0.5
  db_pool_wait_seconds_target: 0.01
scale_up:
  stabilization_window_seconds: 0
  percent_step: 50
  period_seconds: 30
scale_down:
  stabilization_window_seconds: 600
  replica_step: 1
  period_seconds: 120
limits:
  min_replicas: 3
  max_replicas: 20
  drain_enabled: true
```

Values are examples; derive them from `capacity-planning.md` and controlled load evidence.

## 5. Stream-Safe Scale-In

Avoid scale-in during active streams unless a bounded drain policy exists. Terminating a replica with live streams can drop client connections, orphan provider work, and count tokens without a usable response.

```mermaid
flowchart LR
  A[Scale-in candidate] --> B{Active streams?}
  B -->|None| C[Remove from admission]
  B -->|Yes| D[Mark draining and stop new work]
  D --> E[Wait within drain deadline]
  E --> F{Streams finished?}
  F -->|Yes| C
  F -->|No| G[Cancel with standard error]
  G --> C
  C --> H[Terminate replica]
```

Drain rules:

1. Remove the replica from service discovery before draining.
2. Stop admitting new requests and streams.
3. Let existing streams finish within a maximum drain deadline.
4. On deadline expiry, cancel streams through the normal cancellation path from `../13-reliability/cancellation-propagation.md`.
5. Release provider permits, pool permits, and buffers on cancellation.
6. Emit bounded drain, completion, and cancellation metrics.
7. Follow graceful shutdown behavior in `../12-deployment/graceful-shutdown-and-stream-draining.md`.

## 6. Provider Capacity Independence

Autoscaling does not increase provider quota. Adding replicas can increase concurrent provider calls, token spend, and rate-limit errors.

| Control | Purpose |
|---|---|
| Provider-scoped semaphores | Keep total concurrency within quota |
| Tenant concurrency limits | Preserve fairness during scale-out |
| Retry budgets | Prevent scale-out from amplifying retries |
| Cost ceilings | Stop runaway token spend |
| Model and provider routing policy | Stay within approved model mix |
| Circuit breakers | Isolate degraded providers |

Provider capacity must be planned separately in `provider-concurrency.md` and `capacity-planning.md`.

## 7. Safety Controls

1. Keep minimum replicas for baseline availability and rolling updates.
2. Keep maximum replicas aligned with database, Redis, provider, and budget limits.
3. Use stabilization windows to avoid flapping.
4. Scale out faster than scale in.
5. Add jitter or stagger decisions to avoid synchronized scaling.
6. Keep health checks and readiness gating tied to drain state.
7. Alert on repeated scaling-limit hits and on scale events during stream spikes.
8. Dry-run policy changes under controlled load before production rollout.

## 8. Validation

| Test | Expected result |
|---|---|
| CPU-bound load | Replicas rise within confirmation window |
| Slow provider with low CPU | Active-request or queue signal triggers scale-out |
| Long streams with low CPU | Stream signal prevents unsafe scale-in |
| Scale-in with active streams | Drain policy completes or cancels within deadline |
| Provider rate limiting | Provider semaphore and retry budgets cap amplification |
| Dependency saturation | Max replicas or admission floor protects dependencies |

Record results in `performance-observability.md` dashboards and update baselines through `regression-testing.md`.

## 9. Related Documents

- `README.md`
- `capacity-planning.md`
- `provider-concurrency.md`
- `backpressure-and-queues.md`
- `streaming-performance.md`
- `performance-observability.md`
- `stress-and-soak-testing.md`
- `cost-performance-optimization.md`
- `../10-observability/metrics-strategy.md`
- `../12-deployment/horizontal-scaling.md`
- `../12-deployment/graceful-shutdown-and-stream-draining.md`
- `../13-reliability/load-shedding.md`
- `../18-operations/runbook.md`
