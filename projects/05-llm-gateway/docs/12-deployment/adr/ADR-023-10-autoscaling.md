# ADR-023-10: Horizontal Scaling and Autoscaling

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-10` from the Step 23 deployment decision list.

## 3. Context

LLM workloads are often I/O-bound and stream-heavy. CPU alone is an unreliable scaling signal.

## 4. Decision

Scale stateless gateway replicas horizontally using multiple signals:

1. CPU and memory.
2. Requests per second.
3. In-flight requests.
4. Active streaming connections.
5. Request queue depth.
6. Provider rate-limit pressure.
7. Runtime and database pool saturation.

Shared state stays in PostgreSQL, Redis, configuration snapshots, outbox, and secrets management.

## 5. Consequences

### Positive

1. Better response to real concurrency.
2. Improved resilience to replica failure.
3. Clear statelessness boundary.
4. More accurate capacity behavior.

### Negative

1. Requires more metrics and tuning.
2. Autoscaler behavior can oscillate if configured poorly.
3. Provider limits may cap effective scaling.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| CPU-only autoscaling | Poor fit for I/O-bound streams |
| Vertical scaling only | Limited resilience and availability |
| Sticky in-memory state | Breaks horizontal scaling |
| Fixed replica count | Poor traffic adaptation |

## 7. Related Documents

- `docs/12-deployment/horizontal-scaling.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/12-deployment/kubernetes-architecture.md`
