# Horizontal Scaling

## 1. Purpose

Define stateless scaling and shared state boundaries for the gateway.

## 2. Stateless Process Principle

Gateway processes should be stateless wherever practical.

Shared state belongs in:

1. PostgreSQL.
2. Redis.
3. Versioned configuration snapshots.
4. Durable outbox.
5. Secrets manager references.

## 3. Scaling View

```mermaid
flowchart LR
    LB[Load Balancer] -> R1[Gateway replica 1]
    LB -> R2[Gateway replica 2]
    LB -> R3[Gateway replica 3]
    R1 --> Shared[PostgreSQL / Redis / Secrets / Config]
    R2 --> Shared
    R3 --> Shared
```

## 4. Autoscaling Signals

Do not scale only on CPU. LLM workloads are often I/O-bound.

Use:

1. CPU and memory.
2. Requests per second.
3. In-flight requests.
4. Active streaming connections.
5. Request queue depth.
6. Provider request concurrency.
7. Tokio runtime saturation.
8. Database pool pressure.
9. Provider rate-limit pressure.

## 5. Scaling Actions

1. Increase replicas on sustained concurrency growth.
2. Increase replicas on active stream growth.
3. Avoid rapid scale-down during short traffic dips.
4. Respect provider concurrency limits.
5. Maintain PodDisruptionBudgets.

## 6. Stateful Components

1. PostgreSQL scales according to managed-service plan.
2. Redis scales according to replication and coordination needs.
3. Outbox workers scale with backlog.
4. Admin API scales independently.

## 7. Related Documents

- `capacity-planning.md`
- `kubernetes-architecture.md`
- `high-availability.md`
