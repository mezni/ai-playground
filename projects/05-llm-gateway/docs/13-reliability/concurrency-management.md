# Concurrency Management

## 1. Purpose

Define concurrency boundaries, semaphore ownership, and permit lifetime rules for `llm-gateway`.

Concurrency limits protect throughput and shared dependencies without changing authentication, authorization, tenant isolation, quota, or budget decisions.

## 2. Concurrence Domains

| Domain | Boundary | Purpose |
|---|---|---|
| Global | Per instance | Protect runtime resources from total in-flight work |
| Tenant | Tenant or organization | Prevent one tenant from consuming all capacity |
| Provider | Provider adapter | Respect provider capacity and isolate provider failures |
| Streaming | Active streams per instance or scope | Bound long-lived connections and output buffers |
| Database | SQLx pool and transaction slots | Protect PostgreSQL from connection and lock pressure |
| Redis | Connection pool and command concurrency | Bound Redis work and fallback behavior |
| Background worker | Per queue and worker class | Isolate outbox, usage, telemetry, and maintenance work |

All domains use bounded semaphores or bounded channels with deadline-bound waits.

## 3. Acquisition Order

```mermaid
flowchart TD
    Request[Request with deadline] --> Global[Global permit]
    Global --> Tenant[Tenant permit]
    Tenant --> Provider{Provider operation?}
    Provider -- Yes --> ProviderPermit[Provider permit]
    Provider -- No --> Work[Execution]
    ProviderPermit --> Stream{Streaming?}
    Stream -- Yes --> StreamPermit[Stream permit]
    Stream -- No --> Work
    StreamPermit --> Work
    Work --> Dependencies[Database and Redis bounded pools]
```

Permits are acquired in a fixed order and released by ownership guards when the operation ends. No path acquires a lower-order permit while waiting indefinitely for a higher-order permit.

## 4. Permit Ownership

```rust
use std::sync::Arc;
use std::time::Instant;
use tokio::sync::{OwnedSemaphorePermit, Semaphore};
use tokio::time::timeout;

#[derive(Debug)]
pub enum ConcurrencyError {
    DeadlineExceeded,
    Closed,
}

pub struct RequestPermits {
    global: OwnedSemaphorePermit,
    tenant: OwnedSemaphorePermit,
    provider: OwnedSemaphorePermit,
}

async fn acquire(
    gate: &Arc<Semaphore>,
    deadline: Instant,
) -> Result<OwnedSemaphorePermit, ConcurrencyError> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    timeout(remaining, gate.clone().acquire_owned())
        .await
        .map_err(|_| ConcurrencyError::DeadlineExceeded)?
        .map_err(|_| ConcurrencyError::Closed)
}

pub async fn acquire_request_permits(
    global: &Arc<Semaphore>,
    tenant: &Arc<Semaphore>,
    provider: &Arc<Semaphore>,
    deadline: Instant,
) -> Result<RequestPermits, ConcurrencyError> {
    let global = acquire(global, deadline).await?;
    let tenant = acquire(tenant, deadline).await?;
    let provider = acquire(provider, deadline).await?;

    Ok(RequestPermits {
        global,
        tenant,
        provider,
    })
}
```

`RequestPermits` must be kept alive for the operation and dropped on success, failure, cancellation, timeout, or shutdown.

## 5. Domain Rules

### 5.1 Global and Tenant

1. Global capacity is an instance-level safety limit.
2. Tenant limits enforce fairness and published contracts.
3. A tenant's exhaustion must not exhaust other tenants.
4. Administrative and health paths use dedicated bounded capacity where required.
5. Distributed tenant limits use atomic leases or counters and do not remove local limits.

### 5.2 Provider

1. Provider permits are scoped to a provider adapter instance.
2. Fallback selection occurs before partial output is emitted.
3. Provider signals such as throttling reduce effective capacity; they do not create unbounded queues.
4. A provider outage must not hold permits in retry loops.

### 5.3 Streaming

1. A stream permit is acquired before response headers are sent.
2. The permit is held until a terminal outcome is recorded.
3. Client disconnect, idle timeout, total timeout, provider failure, and shutdown release the permit.
4. Per-stream buffers are bounded and separate from global request buffers.
5. Stream workers never acquire additional permits after the stream has reached a terminal outcome.

### 5.4 Database and Redis

1. Database concurrency is governed by pool limits, not by inference permits alone.
2. Redis concurrency is governed by its own connection pool and command budget.
3. Database transactions and Redis locks are not held while waiting for provider work.
4. Critical operations fail closed when their required dependency gate cannot be acquired.
5. Cache and telemetry work use separate bounded capacity from safety-critical controls.

### 5.5 Background Workers

1. Each worker queue has a fixed channel capacity and worker permit count.
2. Outbox, usage, telemetry, and maintenance work use separate pools where contention matters.
3. Durable work is retried according to its own policy; in-memory queues are never unbounded.
4. Background saturation reduces admission or enqueue rate instead of spawning unbounded tasks.

## 6. Timeout and Deadline Integration

Concurrency waits use the remaining request deadline from `timeout-and-deadline-management.md`. A waiter must not reset or extend a request deadline internally.

When a permit cannot be acquired in time, the request follows `load-shedding.md` and `backpressure.md`. Cancellation never causes a blind retry.

## 7. Observability

| Metric | Purpose |
|---|---|
| `gateway_permits_active` | Active permits by bounded domain |
| `gateway_permits_available` | Available capacity by bounded domain |
| `gateway_permit_wait_seconds` | Time spent waiting for a permit |
| `gateway_permit_wait_timeouts_total` | Permit waits ended by deadline |
| `gateway_stream_permits_active` | Active stream lifetime occupancy |

Use bounded labels such as domain and operation class. Do not use tenant identifiers, request identifiers, or request content as high-cardinality metric labels.

## 8. Testing and Acceptance

| Level | Requirement |
|---|---|
| Unit | Fixed acquisition order and guard release |
| Unit | Deadline-bound permit acquisition |
| Integration | Permit release on all termination paths |
| Integration | Tenant fairness under sustained load |
| Integration | Stream permit lifetime through completion and cancellation |
| Failure | Provider outage does not retain permits |
| Failure | Database and Redis saturation does not block unrelated pools |
| Load | No queue, pool, or worker count grows without bound |

Concurrency management is accepted when every operation has a bounded ownership path from admission to terminal outcome.

## 9. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `backpressure.md`
- `streaming-resilience.md`
