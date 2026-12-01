# Load Shedding

## 1. Purpose

Define how `llm-gateway` rejects excess work when admission, queue, or dependency capacity is exhausted.

Load shedding is a self-protection control. It must preserve authentication, authorization, tenant isolation, budget enforcement, and stable public error semantics.

## 2. Control Semantics

Use the standardized error envelope from `docs/04-api/error-responses.md`. Do not expose raw provider responses or internal queue details.

| Condition | HTTP | Error code | Meaning |
|---:|---|---|---|
| Gateway overload | 503 | `service_overloaded` | Gateway cannot admit work within its deadline |
| Quota exhausted | 429 | `quota_exceeded` | Organization or tenant allowance is exhausted |
| Client rate limit | 429 | `rate_limit_exceeded` | Documented request-rate contract exceeded |
| Explicit concurrency contract | 429 | `concurrency_limit_exceeded` | Tenant or key concurrency allowance exceeded |
| Provider unavailable | 503 | `provider_unavailable` | Admitted request has no healthy provider |

`service_overloaded` belongs in the gateway-owned public taxonomy before implementation. It must not be replaced with a provider-specific or misleading code.

## 3. Admission Position

Load shedding happens after identity and policy checks and before work is queued or sent to a provider.

```mermaid
flowchart TD
    Request[Request] --> Auth{Authenticated and authorized?}
    Auth -- No --> Std[Standardized error]
    Auth -- Yes --> Policy{Quota and budget allowed?}
    Policy -- No --> Quota[429 quota_exceeded]
    Policy -- Yes --> Capacity{Capacity within deadline?}
    Capacity -- No --> Shed[503 service_overloaded]
    Capacity -- Yes --> Execute[Admit and execute]
```

Authentication failure, authorization failure, tenant resolution failure, and hard budget failure are never converted into overload responses.

## 4. Shedding Signals

| Signal | Scope | Typical action |
|---|---|---|
| Global queue depth or wait time | Gateway instance | Shed new non-critical work |
| Tenant queue wait | Tenant or organization | Shed tenant work; keep other tenants admitted |
| Provider permits exhausted | Provider | Shed or select an eligible fallback before execution |
| Streaming slots exhausted | Streaming path | Reject before headers; do not interrupt admitted streams solely for shedding |
| Database pool wait | PostgreSQL | Shed work that requires a database connection |
| Redis command wait | Redis-backed control | Apply the documented Redis role policy |
| Background queue lag | Workers | Reject enqueue with backpressure; do not spawn unbounded workers |
| Runtime health degradation | Instance | Reduce admission or remove readiness |

Signals are configuration-driven and observable. No limit is an implicit hardcoded retry trigger.

## 5. Bounded Admission

All admission queues and semaphores are bounded. Waits are bounded by the remaining request deadline, not by an independent infinite timer.

```rust
#[derive(Debug)]
pub enum ShedError {
    Overload,
}

pub struct ShedGates {
    pub global: tokio::sync::Semaphore,
    pub tenant: tokio::sync::Semaphore,
}

pub async fn wait_for_capacity<'a>(
    gates: &'a ShedGates,
    deadline: std::time::Instant,
) -> Result<
    (
        tokio::sync::SemaphorePermit<'a>,
        tokio::sync::SemaphorePermit<'a>,
    ),
    ShedError,
> {
    let remaining = deadline.saturating_duration_since(std::time::Instant::now());
    let global = tokio::time::timeout(remaining, gates.global.acquire())
        .await
        .map_err(|_| ShedError::Overload)?
        .map_err(|_| ShedError::Overload)?;

    let remaining = deadline.saturating_duration_since(std::time::Instant::now());
    let tenant = tokio::time::timeout(remaining, gates.tenant.acquire())
        .await
        .map_err(|_| ShedError::Overload)?
        .map_err(|_| ShedError::Overload)?;

    Ok((global, tenant))
}
```

Permits are released on every termination path, including cancellation, failure, and shutdown.

## 6. Retry Guidance

| Outcome | `Retry-After` | Client behavior |
|---|---|---|
| Overload with finite recovery estimate | Include seconds | Wait at least the stated delay, then use jittered backoff |
| Overload without a credible estimate | Omit | Use bounded exponential backoff with jitter |
| Quota with known reset | Include seconds until reset | Do not retry before reset |
| Quota without reset | Omit | Treat as terminal for the current budget period |
| Failure after partial stream output | Omit | Do not retry the request automatically |

The gateway must not instruct clients to retry immediately. Clients must not interpret a 503 overload response as permission for an immediate retry loop. Retry budgets remain enforced after waits.

## 7. Fairness and Isolation

1. Reserve capacity for health checks, stream draining, and control-plane traffic that requires it.
2. Keep tenant, provider, streaming, database, Redis, and background-worker pools separate.
3. Fail closed when a required gate cannot be evaluated.
4. Avoid holding a lower-level permit while waiting indefinitely for a higher-level permit.
5. Do not let background work starve interactive inference.
6. Record shed decisions with bounded labels only.

Local semaphores protect each instance. Cross-instance controls use their own documented backend policy and do not replace local admission limits.

## 8. Response Safety

Shed responses use safe gateway-owned messages, a gateway-generated request identifier, and `Cache-Control: no-store` where appropriate. They never include provider error bodies, queue names, credentials, prompt content, completion content, or internal addresses.

## 9. Observability

| Metric | Purpose |
|---|---|
| `gateway_shed_total` | Count shed requests by bounded reason and scope |
| `gateway_admission_wait_seconds` | Observe bounded admission latency |
| `gateway_admitted_total` | Count successful admissions |
| `gateway_admission_permits_active` | Observe current permit usage |
| `gateway_shed_retry_after_seconds` | Observe emitted retry guidance |

Alert on sustained shedding, not single events. Correlate shed metrics with provider health and dependency saturation without using tenant identifiers as unbounded labels.

## 10. Testing and Acceptance

| Level | Requirement |
|---|---|
| Unit | Decision mapping from overload and quota to public errors |
| Unit | Deadline-bound semaphore acquisition |
| Integration | Permit release on success, failure, cancellation, and shutdown |
| Integration | Tenant isolation under one tenant's overload |
| Integration | `Retry-After` presence and absence rules |
| Load | Bounded queues remain bounded under sustained excess traffic |
| Security | No sensitive detail appears in shed responses |
| Contract | Standard envelope remains compatible with supported clients |

Load shedding is accepted only when every excess request receives a fast, standardized, bounded response and no admission wait can outlive its request deadline.

## 11. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/error-handling.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/18-operations/runbook.md`
