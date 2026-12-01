# Reliability Architecture

## 1. Purpose

Define the layered execution model that keeps `llm-gateway` predictable under provider, network, infrastructure, and internal failures.

Reliability is a property of the whole request path, not a provider adapter feature. Adapters classify failures; routing and application policy decide retry, failover, or stop. See `docs/06-architecture/provider-error-mapping.md`.

Reliability must never bypass authentication, authorization, budget enforcement, tenant isolation, data-residency policy, or security controls from `docs/11-security/`.

## 2. Objectives

1. Bound every request with an absolute deadline.
2. Contain failures inside the smallest practical domain.
3. Retry only bounded, idempotent, retryable work.
4. Prevent retry amplification with explicit retry budgets.
5. Isolate provider, tenant, admin, and background capacity with bulkheads.
6. Degrade only where configuration explicitly permits.
7. Make every resilience decision observable and traceable.
8. Reject excess work with standardized API errors instead of unbounded waiting.

SLO targets and error-budget policy are defined in `docs/18-operations/slo-sli-error-budget.md` and `docs/10-observability/`.

## 3. Layered Control Model

| Layer | Responsibility | Reliability control | Must not do |
|---|---|---|---|
| API and admission | Authenticate, authorize, bind tenant, validate request | Assign `RequestDeadline`, expose standard errors | Skip policy checks under load |
| Routing | Select provider/model candidate | Failure-domain keys, failover eligibility, fallback policy | Silently switch after partial output |
| Provider execution | One provider attempt through `LlmProvider` | Timeouts, normalized errors, cancellation | Retry internally or mutate domain state |
| Resilience policy | Retry, breaker, budget, bulkhead decisions | Bounded attempts, jitter, budgets, states | Override tenant or residency policy |
| Infrastructure | PostgreSQL, Redis, config, telemetry | Degraded modes, bounded clients, snapshots | Become a hard dependency for inference where policy allows isolation |
| Operations | Metrics, alerts, runbooks, chaos tests | SLOs, error budgets, fault injection | Log prompts, completions, credentials, or raw provider error bodies |

## 4. Request Execution Flow

```mermaid
flowchart TD
    A[Authenticated request] --> B[Assign absolute deadline]
    B --> C[Authorization budgets and residency checks]
    C --> D[Admission and tenant bulkhead]
    D --> E[Provider bulkhead and breaker check]
    E -->|allowed| F[Provider attempt]
    F -->|success| G[Response or stream]
    F -->|retryable and budgeted| H[Jittered backoff within deadline]
    H --> E
    F -->|domain failure| I[Failover eligibility checks]
    I -->|eligible| J[Alternative provider attempt]
    I -->|not eligible| K[Standardized error]
    J --> L[Observability and usage records]
    G --> L
    K --> L
```

Every arrow is bounded: admission waits, backoff delays, provider calls, and telemetry writes all respect the same request context.

## 5. Failure Taxonomy Boundary

Provider adapters translate provider-specific failures into the canonical `ProviderPortError` from `docs/06-architecture/error-handling.md`. Routing classifies that value as retryable, conditionally retryable, or non-retryable.

| Class | Examples from normalized errors | Default action |
|---|---|---|
| Retryable | `Unavailable`, `ConnectionFailed`, `Timeout` | Bounded retry with jitter if idempotent and budgeted |
| Conditional | `RateLimited`, `Internal` | Retry only with valid hint, remaining deadline, and idempotency |
| Non-retryable | `AuthenticationFailed`, `InvalidRequest`, `UnsupportedCapability`, `ModelUnavailable` | Stop; surface safe public error via `docs/04-api/error-responses.md` |

No provider error body, credential, prompt, or completion is copied into classification metadata. Only normalized category, bounded timing hints, provider identity, correlation ID, and provider request identifier are retained.

## 6. Control Ownership

| Control | Owner | Reference |
|---|---|---|
| Deadline assignment and propagation | API and application use case | `timeout-and-deadline-management.md` |
| Error classification | Provider adapter | `docs/06-architecture/provider-error-mapping.md` |
| Retry decision and backoff | Routing/resilience policy | `retry-policy.md` |
| Retry amplification control | Resilience policy | `retry-budget.md` |
| Provider health isolation | Resilience policy | `circuit-breaker-architecture.md` |
| Alternative routing | Routing | `provider-failover.md`, `provider-fallback-policy.md` |
| Capacity isolation | Admission and infrastructure | `bulkhead-pattern.md` |
| Tenant and spend enforcement | Security and domain policy | `docs/06-architecture/rate-limiting-and-concurrency.md`, `docs/11-security/` |
| Runtime configuration | Versioned config | `docs/09-configuration-management/` |

## 7. Runtime State

```rust
pub struct ReliabilityContext {
    pub deadline: RequestDeadline,
    pub tenant_id: TenantId,
    pub domain: FailureDomainKey,
    pub retry_budget: RetryBudgetHandle,
    pub cancellation: CancellationToken,
}
```

The context is application-owned and passed through the `ExecutionContext` defined in `docs/06-architecture/provider-port-contracts.md`. It carries no provider SDK types or secrets.

```yaml
reliability:
  deadline:
    default_total: 60s
    reserve_for_response: 2s
  retry:
    max_attempts: 3
    base_backoff: 100ms
    max_backoff: 2s
    jitter: full
  retry_budget:
    ratio: 0.2
    burst: 100
  breaker:
    failure_threshold: 5
    cooldown: 30s
  bulkhead:
    per_provider: 64
    per_tenant: 16
```

Values are illustrative and belong in immutable configuration versions, not in source code. See `docs/09-configuration-management/`.

## 8. Policy Invariants

1. Authorization, quota, budget, tenant, and residency checks run before any provider attempt or failover.
2. A retry, failover, or fallback never re-enters admission without rechecking policy.
3. Streaming requests cannot switch provider after the first public stream chunk.
4. Non-idempotent work is not blindly retried or failed over.
5. Degraded infrastructure modes never silently disable security or spend controls.
6. Breaker-open, budget-exhausted, and overload states return documented public errors.
7. Centralized telemetry failure does not interrupt inference, and telemetry never becomes an authorization source.

## 9. Observability

Metrics, logs, and traces follow `docs/10-observability/` and `docs/18-operations/metrics-catalog.md`. Each resilience decision emits a bounded event with request ID, trace ID, normalized reason, domain key, and attempt index.

| Signal | Purpose |
|---|---|
| Attempt counter by normalized outcome | Detect retry storms and provider degradation |
| Breaker state transitions | Detect flapping and open domains |
| Retry budget debit/reject rate | Detect amplification |
| Bulkhead wait and rejection time | Detect saturation |
| Failover eligibility failures | Detect policy or residency misconfiguration |

Labels are bounded and never include API key values, tenant secrets, prompts, completions, or raw error bodies.

## 10. Verification

| Level | What to verify |
|---|---|
| Unit | Deadline clamping, classification, jitter bounds |
| Integration | Retry, breaker, failover, and bulkhead interaction |
| Streaming | No provider switch after first chunk |
| Security | Policy invariants hold under every degraded mode |
| Load | Bounded queues and predictable rejection |
| Chaos | Provider, Redis, PostgreSQL, and config failures from `docs/18-operations/runbook.md` |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-01 | Absolute request deadlines propagate through all bounded operations | Proposed |
| ADR-024-02 | Routing owns retry decisions using normalized errors | Proposed |
| ADR-024-06 | Bulkheads isolate provider, tenant, admin, and background work | Proposed |
| ADR-024-11 | Resilience state is local-first with centralized health metrics | Proposed |

## 12. Related Documents

- `docs/04-api/error-responses.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
