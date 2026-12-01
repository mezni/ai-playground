# Async I/O and Task Scheduling

## 1. Purpose

Define async operation ordering, safe dependency concurrency, database pool capacity, and combined failure semantics for `llm-gateway`.

Async I/O keeps gateway processing latency low while provider execution latency is measured separately. Concurrency is bounded at gateway, tenant, provider, and dependency levels.

## 2. Dependency Model

```mermaid
flowchart LR
  A[Authenticate] --> B[Load tenant context]
  B --> C[Rate limit]
  C --> D[Route selection]
  D --> E[Provider call]
  E --> F[Usage finalization]
  B --> G[Read immutable snapshot]
  G --> D
```

The graph is a dependency contract, not permission to run every node in parallel. Security and policy stages establish context before later stages execute.

## 3. Ordering Dependencies

1. Authentication precedes tenant lookup, provider dispatch, and usage recording.
2. Tenant context precedes rate-limit evaluation and route selection.
3. Rate-limit and admission decisions precede outbound provider work.
4. Tool-call rounds follow their declared order and inherit the parent deadline.
5. Usage finalization follows the terminal outcome, not individual stream chunks.
6. Client disconnect cancels provider work and releases all held permits exactly once.
7. Configuration is read from one immutable snapshot for the whole request.

## 4. Independent Operations With `try_join!`

Use `try_join!` only when operations are truly independent, read-only, safe to cancel, and have compatible error semantics. Never use it to skip an ordering dependency.

```rust
let (tenant, snapshot) = tokio::try_join!(
    tenant_repository.find(auth.tenant_id()),
    config_snapshot(),
)?;
let decision = rate_limiter.check(&tenant, &snapshot).await?;
```

| Condition | Requirement |
|---|---|
| Independence | Neither future depends on the other's output |
| Side effects | No quota consumption, state mutation, or outbound call before policy checks |
| Cancellation | Dropping the losing future must be safe |
| Deadline | Both operations share the same remaining budget |
| Error handling | First error must be reportable without hiding the other stage's outcome |

If operations need all results even when one fails, use `join!` and handle each `Result` explicitly.

## 5. Database Pool Capacity

```rust
let pool = PgPoolOptions::new()
    .max_connections(settings.max_connections)
    .acquire_timeout(settings.acquire_timeout)
    .connect(&settings.url)
    .await?;
```

1. Pool capacity is bounded across all replicas, with headroom for admin traffic, migrations, and incident work.
2. Pool acquisition is async and uses the remaining request deadline.
3. Pool wait is gateway processing latency, not provider execution latency.
4. Pool saturation is visible through `performance-observability.md` before it becomes a p99 incident.
5. Do not replace async pool calls with blocking calls under load.
6. Size pools from `capacity-planning.md`, not from transient saturation.

See `database-performance.md` and `../16-infrastructure/database-migrations-and-testing.md`.

## 6. Task Scheduling and Fairness

| Scope | Control | Purpose |
|---|---|---|
| Gateway | Global admission semaphore | Protect process resources |
| Tenant | Tenant semaphore or token bucket | Fair allocation |
| Provider | Provider adapter semaphore | Respect contract and quota |
| Admin | Separate bulkhead | Keep control-plane bursts isolated |
| Blocking pool | Dedicated semaphore | Protect Tokio workers |
| Telemetry | Bounded queue | Isolate telemetry failure |

All spawned tasks have an owner, deadline, and terminal path. Unbounded fan-out and detached requests are prohibited.

## 7. Combined Failure Semantics

| Combinator | Behavior | Appropriate use |
|---|---|---|
| `try_join!` | Returns first error and drops pending futures | Independent, cancellation-safe reads |
| `join!` | Waits for all futures and returns all results | Independent operations needing complete outcomes |
| `select!` | Returns first completed branch and cancels others | Deadline, disconnect, and competing signals |
| `spawn` | Detaches execution into a task | Owned work with explicit cleanup and budget |
| `spawn_blocking` | Moves blocking work to the blocking pool | Genuine CPU-bound or blocking library work |

1. First-error semantics must not leave quota consumed without an outcome.
2. Cancellation must release permits, close streams, and finalize terminal state once.
3. Fallback after partial output is prohibited by `../13-reliability/provider-fallback-policy.md`.
4. Retry and fallback costs are attributed to the attempt that consumed them.
5. Degraded modes never bypass authentication, authorization, or budget enforcement.

## 8. Cancellation and Deadlines

1. Parent deadline is propagated into database waits, provider calls, and stream reads.
2. Client disconnect cancels forwarding and signals the adapter to close the provider stream.
3. Background finalization uses its own bounded budget and does not retain request payloads.
4. Late provider events after terminal outcome are discarded.
5. Cancellation counts are bounded enum metrics, not per-request logs.

## 9. Validation Requirements

| Check | Requirement |
|---|---|
| Dependency tests | Prove ordering constraints cannot be reordered |
| Failure injection | Verify first-error and cancellation behavior |
| Pool tests | Verify acquire timeout and saturation metrics |
| k6 | Verify concurrency bounds under peak and burst |
| Soak | Verify no task, permit, or connection accumulation |

## 10. Related Documents

- `README.md`
- `rust-tokio-performance.md`
- `latency-budgets.md`
- `http-connection-pooling.md`
- `memory-management.md`
- `database-performance.md`
- `redis-performance.md`
- `backpressure-and-queues.md`
- `../06-architecture/event-driven-communication.md`
- `../09-configuration-management/configuration-snapshots.md`
- `../10-observability/performance-and-reliability.md`
- `../13-reliability/cancellation-propagation.md`
- `../16-infrastructure/database-migrations-and-testing.md`
