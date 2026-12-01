# Bulkhead Pattern

## 1. Purpose

Define resource pools that isolate gateway capacity so a failure or load surge in one area cannot exhaust all others.

Bulkheads bound concurrent work and queued waiting. They complement rate limits and quotas in `docs/06-architecture/rate-limiting-and-concurrency.md` but are not a substitute for authentication, authorization, budget, or tenant policy from `docs/11-security/`.

## 2. Pool Inventory

| Pool | Limit key | Isolated failure | Overflow behavior |
|---|---|---|---|
| API ingress | Global request concurrency | Edge overload | Bounded wait then standardized rejection |
| Tenant | Tenant ID | One tenant consuming all capacity | Wait within tenant queue, then reject |
| Provider | Provider + credential | Provider latency or outage | Reject attempt, trigger retry/failover policy |
| Model family | Model family | One model family saturation | Reject or eligible fallback |
| Admin control plane | Operation class | Admin queries starving inference | Reject with admin-scoped error |
| Background jobs | Job class | Jobs starving live traffic | Queue bound or cancel |
| Database | Connection pool | DB saturation | Timeout and documented degraded mode |
| Telemetry export | Export queue | Telemetry backlog | Bounded drop with counter |

Each attempt, not each logical request, acquires a provider permit. Streaming requests hold the permit for the stream lifetime.

## 3. Isolation Model

```mermaid
flowchart TD
    A[Authenticated request] --> B[Ingress pool]
    B --> C[Tenant pool]
    C --> D{Work class}
    D -->|inference| E[Provider pool]
    D -->|admin| F[Admin pool]
    D -->|job| G[Background pool]
    E --> H[Provider endpoint]
    D --> I[Database pool]
    D --> J[Telemetry export pool]
```

Pools are independent. Exhaustion of one does not consume permits from another.

## 4. Concurrency Primitive

```rust
pub struct Bulkheads {
    ingress: Arc<tokio::sync::Semaphore>,
    admin: Arc<tokio::sync::Semaphore>,
    background: Arc<tokio::sync::Semaphore>,
    database: Arc<tokio::sync::Semaphore>,
    telemetry: Arc<tokio::sync::Semaphore>,
}

impl Bulkheads {
    pub async fn acquire(
        permit: &tokio::sync::Semaphore,
        deadline: RequestDeadline,
    ) -> Option<tokio::sync::OwnedSemaphorePermit> {
        let wait = deadline.usable(Duration::from_millis(100))?;
        tokio::time::timeout(wait, Arc::clone(permit).acquire_owned())
            .await
            .ok()?
            .ok()
    }
}
```

The provider and tenant pools are keyed maps of `Arc<Semaphore>` built from the isolation keys in `failure-domain-analysis.md`. Permits are released on success, error, cancellation, and stream end.

## 5. Queue Policy

| Setting | Rule |
|---|---|
| Queue depth | Bounded per pool; no unbounded channel buffering |
| Wait budget | Clamped to request deadline minus reserve |
| Priority | Interactive inference before background work |
| Fairness | Tenant caps prevent one tenant from occupying all ingress permits |
| Timeout | Standardized error from `docs/04-api/error-responses.md` |
| Backpressure | Signal admission before queues reach their limit |

Load shedding behavior and rejection ordering are specified in `fmea.md` and `docs/06-architecture/rate-limiting-and-concurrency.md`.

## 6. Configuration

```yaml
bulkheads:
  ingress: 512
  tenant: 16
  provider: 64
  model_family: 32
  admin: 32
  background: 16
  database: 32
  telemetry: 8
  queue:
    max_wait: 250ms
    bounded_depth: 256
```

Values are illustrative and require versioned configuration through `docs/09-configuration-management/`. Limits should be set from capacity tests and provider contracts.

## 7. Interaction With Resilience Controls

| Control | Bulkhead rule |
|---|---|
| Deadline | Wait is clamped; no permit wait extends the deadline |
| Retry | Each attempt re-acquires a provider permit |
| Retry budget | Budget approval does not reserve a permit |
| Circuit breaker | Open domain is not admitted to its provider pool |
| Failover | Alternative provider requires its own permit |
| Fallback | Fallback model requires its own permit |
| Shutdown | Drain window bounds wait for active permits per `docs/12-deployment/graceful-shutdown-and-stream-draining.md` |

## 8. Streaming and Cancellation

1. Hold the provider and tenant permit until the stream completes, errors, or is cancelled.
2. Apply stream idle and total deadlines from `timeout-and-deadline-management.md`.
3. Release permits on client disconnect through the cancellation token in `docs/06-architecture/provider-port-contracts.md`.
4. Do not reuse a permit across a provider switch after the first chunk.
5. Monitor long-held permits as a saturation signal.

## 9. Observability

Track permit usage, acquire wait time, timeout rejections, queue depth, and cancellation releases with bounded labels. Use `docs/10-observability/`, `docs/18-operations/metrics-catalog.md`, and `docs/18-operations/alerting-strategy.md`. Never label with credentials, prompts, completions, or raw provider error bodies.

## 10. Verification

| Level | What to verify |
|---|---|
| Unit | Permit acquisition and timeout behavior |
| Integration | Provider saturation does not exhaust admin or background pools |
| Integration | Tenant fairness under load |
| Streaming | Permits released on completion, error, and disconnect |
| Load | Bounded queues and predictable rejection |
| Security | Bulkhead rejection does not bypass policy checks |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-06 | Bulkheads isolate provider, tenant, admin, and background capacity | Proposed |
| ADR-024-07 | Bounded queues and explicit rejection handle overload | Proposed |
| ADR-024-08 | Stream permits are held for stream lifetime and released on cancellation | Proposed |

## 12. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/18-operations/runbook.md`
- `failure-domain-analysis.md`
