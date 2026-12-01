# Deployment Strategies

## 1. Purpose

Define release strategies according to risk and operational maturity.

## 2. Rolling Deployment

Gradually replace old replicas with new replicas.

Benefits:

1. Low infrastructure overhead.
2. Gradual replacement.
3. Straightforward Kubernetes support.

Risks:

1. Old and new versions coexist.
2. Requires database compatibility.
3. Streaming requests need graceful draining.

## 3. Blue-Green Deployment

Run two production environments:

```text
Blue: current production
Green: candidate release
```

Validate Green, then switch traffic.

Benefits:

1. Fast traffic switching.
2. Strong version isolation.
3. Straightforward application rollback.

Risks:

1. Higher cost.
2. Shared database compatibility remains necessary.
3. Workers need duplicate-execution protection.

## 4. Canary Deployment

Send controlled traffic to the new version:

```text
95% -> stable
 5% -> canary
```

Monitor:

1. Error rate.
2. p95/p99 latency.
3. Provider failure rate.
4. Streaming interruption rate.
5. CPU and memory.
6. Request success rate.

Increase traffic only when thresholds are met.

## 5. LLM-Specific Considerations

1. Canary by tenant, API key, or request percentage.
2. Preserve tenant routing consistency.
3. Preserve usage accounting.
4. Watch provider credit consumption.
5. Watch streaming behavior under drain.

## 6. Strategy Selection

| Situation | Strategy |
|---|---|
| Routine compatible release | Rolling |
| High-risk migration | Blue-green |
| Behavioral rollout | Canary |
| Emergency fix | Rolling or blue-green with approval |
| Database contract change | Staged expand/contract first |

## 7. Related Documents

- `kubernetes-architecture.md`
- `database-migration-strategy.md`
- `graceful-shutdown-and-stream-draining.md`
