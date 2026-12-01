# Graceful Degradation

## 1. Purpose

Define which `llm-gateway` controls may degrade when a dependency fails and which must fail closed.

Degradation is explicit, configured, observable, and bounded. It never bypasses security, tenant isolation, hard budgets, or safe data handling.

## 2. Decision Rule

```mermaid
flowchart TD
    Failure[Dependency failure] --> Critical{Safety-critical control?}
    Critical -- Yes --> Closed[Fail closed with standardized error]
    Critical -- No --> Fallback{Bounded fallback available?}
    Fallback -- Yes --> Open[Fail open within configured bounds]
    Fallback -- No --> Closed
    Open --> Observe[Record degraded mode and dropped work]
    Closed --> Observe
```

Unknown or unconfigured behavior defaults to fail closed. A cached decision is acceptable only when its source, freshness, and scope are documented.

## 3. Control Posture

| Control | Posture | Degraded behavior | Public outcome |
|---|---|---|---|
| Authentication | Fail closed | Reject when credential verification cannot complete | 401 `authentication_error` |
| Authorization | Fail closed | Deny when permission evaluation cannot complete | 403 `permission_denied` |
| Tenant isolation | Fail closed | Deny cross-tenant access; use documented disclosure policy | 403 or 404 |
| Hard budgets | Fail closed | Reject work when budget state cannot be enforced | 429 `quota_exceeded` |
| Usage quotas | Fail closed | Reject when quota state cannot be enforced | 429 `quota_exceeded` |
| Secrets retrieval | Fail closed | Do not use unknown or stale credentials | Safe 500 or 503 |
| Configuration validity | Fail closed | Keep last verified snapshot within freshness policy | Standardized server error if unusable |
| Provider eligibility | Fail closed | No eligible provider means no inference | 503 `no_provider_available` |
| Provider fallback | Policy-bound | Fall back only before partial output and only to eligible providers | Successful or standard error |
| Required PostgreSQL state | Fail closed | Reject operations that cannot read or write required state | 503 overload or safe server error |
| Optional analytics persistence | Fail open | Buffer boundedly and record drops | Request may continue |
| Telemetry export | Fail open | Buffer boundedly, drop lowest-priority data, never block requests | No client-visible error |
| Redis cache | Fail open | Treat as miss and use authoritative source | Request may continue |
| Redis rate counters | Explicit policy | Bounded local fallback only where permitted; hard limits fail closed | 429 or proceed by policy |
| Redis locks | Fail closed | Do not execute unprotected critical work | 503 or deferred outcome |
| Redis temporary idempotency state | Durable fallback or fail closed | Use PostgreSQL state where supported | 503 if no safe fallback |
| Redis coordination | Role-specific | Notifications may fail open; safety coordination fails closed | No silent conflict |

## 4. Redis Role Policy

| Role | Policy |
|---|---|
| Cache | Fail open as a miss with bounded origin load |
| Rate counters | Bounded local fallback for non-hard limits; fail closed for quotas and budgets |
| Locks | Fail closed; require valid lease and fencing where applicable |
| Temporary idempotency state | Durable fallback or fail closed; never assume a missing key means a new request |
| Coordination | Fail open for advisory notifications; fail closed for conflicting safety operations |

See `redis-resilience.md` for recovery rules, including the prohibition on global Redis flush as a generic remedy.

## 5. Degradation Ladder

| Level | State | Allowed work |
|---|---|---|
| 0 | Normal | Full capability |
| 1 | Optional dependency degraded | Cache misses, telemetry buffering, no optional enrichment |
| 2 | Provider constrained | Approved providers only, reduced concurrency, no speculative work |
| 3 | Required dependency unavailable | Safety-critical requests fail closed; health and diagnostics remain |
| 4 | Instance unhealthy | Readiness removed; no new inference work admitted |

Transitions are driven by explicit health signals and configured thresholds, not by a single transient error.

## 6. Telemetry Fail-Open Rules

1. Metrics, logs, spans, and usage enrichment use bounded channels.
2. Drop policy is priority-based and observable.
3. Dropped telemetry increments a bounded counter.
4. Telemetry failures never change authentication, authorization, quota, or provider results.
5. Shutdown flush uses a bounded timeout from `docs/12-deployment/graceful-shutdown-and-stream-draining.md`.

Telemetry must never become an unbounded queue behind a failed collector.

## 7. Configuration and Operator Control

Each degraded mode is declared in versioned configuration under `docs/09-configuration-management/`. Operators can inspect, enable, disable, and override posture without code changes, subject to deployment controls.

Security posture is not an operator-tunable convenience where policy marks it fail-closed.

## 8. Observability

| Metric | Purpose |
|---|---|
| `gateway_degraded_mode_active` | Active degradation level by bounded dependency |
| `gateway_fail_closed_total` | Fail-closed decisions by control |
| `gateway_fail_open_total` | Fail-open decisions by control |
| `gateway_telemetry_dropped_total` | Bounded telemetry loss |
| `gateway_local_fallback_total` | Local fallback usage |

Every degraded decision carries a bounded reason and correlation identifier suitable for the runbook in `docs/18-operations/runbook.md`.

## 9. Testing and Acceptance

| Level | Requirement |
|---|---|
| Security | Auth, authorization, and tenant controls remain fail closed |
| Budget | Quota and budget enforcement remain fail closed during dependency failure |
| Secret | Missing secret rejects affected work without exposing values |
| Cache | Redis cache loss becomes a bounded miss, not an auth bypass |
| Telemetry | Collector outage never blocks request completion |
| Provider | No failover after partial streaming output |
| Configuration | Unknown degradation posture defaults to fail closed |
| Operations | Active degradation is visible in metrics and logs |

Graceful degradation is accepted when every control has one explicit posture, every fail-open path is bounded, and no safety-critical control silently degrades.

## 10. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/error-handling.md`
- `docs/09-configuration-management/failure-recovery.md`
- `docs/10-observability/observability-architecture.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/12-deployment/health-checks-and-probes.md`
- `docs/18-operations/runbook.md`
- `database-resilience.md`
- `redis-resilience.md`
