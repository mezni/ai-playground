# Backpressure

## 1. Purpose

Define how `llm-gateway` limits the rate at which work enters queues, providers, streams, and shared dependencies.

Backpressure keeps work bounded while a request is still within its deadline. When a bound or deadline is reached, admission is rejected using the behavior in `load-shedding.md`.

## 2. Backpressure vs Load Shedding

| Control | Primary action | Outcome when exhausted |
|---|---|---|
| Backpressure | Wait within a bounded deadline or slow admission | Try bounded wait, then shed |
| Load shedding | Reject work that cannot be admitted | Standardized 503 or 429 error |
| Rate limiting | Enforce a client contract | Standardized 429 error |
| Quota and budget | Enforce usage and spend limits | Standardized 429 error |

Backpressure never converts a quota or budget decision into an overload decision.

## 3. Admission Chain

```mermaid
flowchart LR
    Client[Client request] --> Global[Global gate]
    Global --> Tenant[Tenant gate]
    Tenant --> Provider[Provider gate]
    Provider --> Stream{Streaming?}
    Stream -- Yes --> StreamGate[Stream slot]
    Stream -- No --> WorkQueue[Bounded work queue]
    StreamGate --> Deps[Database and Redis gates]
    WorkQueue --> Deps
    Deps --> Execute[Execute]
```

Each gate uses a bounded semaphore or bounded channel. Each wait is bounded by the remaining request deadline from `timeout-and-deadline-management.md`.

## 4. Limit Inventory

| Scope | Bound | Rejection behavior |
|---|---|---|
| Global | Instance-wide permits and ingress queue depth | 503 `service_overloaded` when overload bound is reached |
| Tenant | Per-tenant permits and queue depth | Explicit contract 429; overload above contract 503 |
| Provider | Per-provider permits and bounded queue | 503 or policy-approved fallback before output begins |
| Streaming | Active stream slots and per-stream output buffer | Reject before headers; release on terminal outcome |
| Database | Pool connections and bounded acquisition wait | 503 when required data access cannot be admitted |
| Redis | Connection pool, command timeout, local fallback budget | Apply the role policy in `redis-resilience.md` |
| Background worker | Per-queue channel capacity and worker permits | Reject enqueue or use durable retry; never unbounded spawn |

All limits are configurable through `docs/09-configuration-management/` and sized with `docs/12-deployment/capacity-planning.md`.

## 5. Bounded Queue Pattern

```rust
use std::time::Instant;
use tokio::sync::mpsc;
use tokio::time::timeout;

#[derive(Debug)]
pub enum BackpressureError {
    DeadlineExceeded,
    QueueClosed,
    Overload,
}

pub async fn enqueue_with_deadline<T>(
    tx: &mpsc::Sender<T>,
    job: T,
    deadline: Instant,
) -> Result<(), BackpressureError> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    timeout(remaining, tx.send(job))
        .await
        .map_err(|_| BackpressureError::DeadlineExceeded)?
        .map_err(|_| BackpressureError::QueueClosed)
}
```

Channels are created with a fixed capacity. Producers must not create an unbounded replacement channel when the configured channel is full.

## 6. Scope Rules

1. Acquire gates in a fixed order and release them in reverse order.
2. Use the remaining deadline for every wait; never reset the deadline at a lower layer.
3. Hold a streaming permit for the full stream lifetime, not only until the first token.
4. Keep database and Redis pools separate from request permits.
5. Do not hold a database transaction open while waiting for a Redis lock or an external provider.
6. Give background workers their own bounded queues and permits.
7. Do not retry a queue send that was rejected because the deadline expired.

## 7. Slow Consumers

| Consumer | Policy |
|---|---|
| API client | Bound outbound buffers; terminate or drain according to stream policy |
| Provider | Apply connection, first-byte, idle, and total timeouts |
| Database | Bound pool acquisition, statement, and transaction time |
| Redis | Bound command time and local fallback work |
| Worker | Bound channel depth and concurrency; preserve durable work state |

A slow consumer must not cause unbounded memory growth in the gateway.

## 8. Observability

| Metric | Purpose |
|---|---|
| `gateway_backpressure_wait_seconds` | Observe time spent waiting at gates |
| `gateway_queue_depth` | Observe bounded queue occupancy |
| `gateway_queue_rejected_total` | Count full-channel rejections |
| `gateway_limit_permits_active` | Observe active permits by bounded scope |
| `gateway_deadline_exceeded_total` | Count waits terminated by deadline |

Record rejections with bounded reason, scope, and operation labels. Do not record request content.

## 9. Testing and Acceptance

| Level | Requirement |
|---|---|
| Unit | Channel capacity and deadline calculation |
| Integration | Full queue returns a bounded error without retries |
| Integration | Permit release on all completion and cancellation paths |
| Integration | One tenant cannot exhaust global fairness reserve |
| Failure | Database and Redis waits respect remaining deadlines |
| Failure | Background backlog does not starve interactive traffic |
| Load | Memory and queue depth remain bounded under overload |

Backpressure is accepted when every queue has a fixed bound, every wait has a deadline, and every rejection follows the documented standardized error path.

## 10. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/configuration-schema.md`
- `docs/10-observability/performance-and-reliability.md`
- `docs/11-security/rate-limiting-and-abuse-prevention.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/18-operations/metrics-catalog.md`
- `load-shedding.md`
