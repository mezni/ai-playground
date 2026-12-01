# Rust and Tokio Performance Architecture

## 1. Purpose

Define how `llm-gateway` uses Rust and Tokio to keep request latency predictable under concurrent load.

The runtime executes gateway work only. Waiting inside a provider adapter is provider execution latency and is measured separately from gateway processing latency, as required by `latency-budgets.md`.

## 2. Runtime Model

| Work type | Execution location | Control |
|---|---|---|
| Provider HTTP and streaming | Tokio async tasks | Deadline, adapter semaphore, stream permit |
| PostgreSQL and Redis I/O | Tokio async tasks | Bounded pool and acquire timeout |
| Request orchestration | Tokio async tasks | Gateway and tenant admission permits |
| CPU-heavy serialization or tokenization | Blocking pool via `spawn_blocking` | Bounded blocking concurrency |
| Legacy blocking libraries | Blocking pool via `spawn_blocking` | Bounded blocking concurrency |
| Background maintenance | Named task with independent budget | Explicit owner and shutdown policy |

The runtime is created once at process startup and reused for the process lifetime. Per-request runtimes are prohibited.

## 3. Dependency Features

```toml
[dependencies]
tokio = { version = "1", features = ["rt-multi-thread", "time", "sync", "macros"] }
```

The dependency line is illustrative; workspace policy owns exact versions and feature review.

## 4. Async I/O and Non-Blocking Work

1. Provider calls, database queries, Redis operations, and internal service calls use async clients.
2. No synchronous mutex guard, file operation, DNS call, or CPU loop is held across an `.await` point.
3. Per-request clients and per-request connection setup are prohibited; see `http-connection-pooling.md`.
4. Configuration reads use an immutable snapshot from `../09-configuration-management/configuration-snapshots.md`.
5. Blocking work is isolated before it becomes measurable in gateway p99 latency.
6. Async I/O allows worker threads to progress other requests while a dependency is idle.

| Prohibited on worker threads | Replacement |
|---|---|
| Synchronous database calls | Async pool acquisition and query |
| Synchronous provider HTTP calls | Shared async client |
| File system scans in request path | Preloaded or blocking-pool work |
| Large tokenization on the request path | Bounded `spawn_blocking` work |
| `std::sync::Mutex` held across `.await` | Tokio synchronization or narrow critical section |

## 5. CPU-Bound Work and `spawn_blocking`

Use `spawn_blocking` only for genuinely CPU-bound or blocking library work that cannot be made async. It is not a general-purpose queue for ordinary async tasks.

```rust
let permit = blocking_semaphore.acquire().await?;
let usage = tokio::task::spawn_blocking(move || {
    let _guard = permit;
    finalize_usage_blocking(record)
})
.await??;
```

1. Blocking concurrency has its own semaphore, acquire timeout, and metric.
2. Blocking tasks cannot be aborted once running; design them to finish quickly.
3. Results are converted to gateway-owned domain types before returning to async code.
4. CPU-heavy work is benchmarked in `benchmarking-strategy.md` before isolation is changed.

## 6. Bounded Task Lifecycle

```mermaid
flowchart LR
  A[Admission permit] --> B[Spawn request task]
  B --> C{Await dependencies}
  C --> D[JoinSet cleanup]
  C --> E[Cancel on deadline or disconnect]
  E --> D
```

```rust
let permit = gateway_semaphore.acquire().await?;
let mut tasks = tokio::task::JoinSet::new();
tasks.spawn(async move {
    let _guard = permit;
    handle_request(ctx).await
});
while let Some(result) = tasks.join_next().await {
    result??;
}
```

1. Every spawned request task holds a permit for its full lifetime.
2. No task is spawned without an owner, deadline, and terminal path.
3. Client disconnect and total deadline cancel provider work through `../13-reliability/cancellation-propagation.md`.
4. Permits are released on success, failure, timeout, shutdown, and disconnect.
5. Background tasks have independent budgets and are drained during shutdown.

## 7. Runtime Tuning Before Worker Changes

Worker counts are not changed from CPU graphs alone. Measure first, then tune.

| Signal | Interpretation |
|---|---|
| Worker busy ratio | Sustained saturation suggests runtime or CPU pressure |
| Scheduler queue depth | Growth suggests tasks waiting for workers |
| Task poll and busy duration | Identifies long CPU work on worker threads |
| Blocking-pool depth | Identifies misclassified or genuine blocking work |
| Database pool wait | Identifies dependency capacity, not runtime capacity |
| Provider execution duration | Identifies provider latency, not gateway runtime latency |
| p99 gateway overhead | Confirms user-visible impact before tuning |
| Context switching and steal time | Detects host-level contention |

1. Establish a baseline under representative load.
2. Confirm whether time is in gateway code, blocking work, or dependency wait.
3. Change one runtime setting in a controlled benchmark.
4. Re-run load, stress, and soak tests.
5. Adopt the change only if gateway p99 improves without pool or memory regression.

## 8. Observability

Publish bounded runtime signals through `performance-observability.md`: worker utilization, scheduler queue depth, active tasks, blocking-pool depth, spawn count, cancellation count, and stage latency. Label values are bounded enums only; no request identifiers or payload excerpts.

## 9. Validation Requirements

| Check | Requirement |
|---|---|
| Criterion | Runtime setup, serialization, tokenization, and scheduling-sensitive paths |
| k6 | Async request behavior under peak and burst load |
| Stress | Scheduler knee point before saturation |
| Soak | No task, permit, or blocking-pool accumulation |
| Profile | Tokio task and CPU evidence before worker-count changes |

## 10. Related Documents

- `README.md`
- `performance-requirements.md`
- `latency-budgets.md`
- `async-io-and-task-scheduling.md`
- `http-connection-pooling.md`
- `memory-management.md`
- `benchmarking-strategy.md`
- `profiling-and-diagnostics.md`
- `../09-configuration-management/configuration-snapshots.md`
- `../10-observability/performance-and-reliability.md`
- `../12-deployment/README.md`
- `../13-reliability/cancellation-propagation.md`
- `../18-operations/runbook.md`
