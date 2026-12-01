# Failure Mode and Effects Analysis

## 1. Purpose

Record the highest-risk failure modes for `llm-gateway`, their effects, existing controls, and residual risk.

FMEA supports the architecture in `reliability-architecture.md` and the dependency boundaries in `failure-domain-analysis.md`. It does not replace security threat modeling in `docs/11-security/` or incident analysis in `docs/18-operations/runbook.md`.

## 2. Method

Risk Priority Number: `RPN = Severity x Occurrence x Detection`.

| Factor | Scale | Meaning |
|---|---|---|
| Severity (S) | 1-5 | 5 = security or spend-control breach, data loss, or gateway-wide outage |
| Occurrence (O) | 1-5 | 5 = expected frequently under normal operation |
| Detection (D) | 1-5 | 5 = no reliable signal before user or billing impact |

| RPN | Priority | Action |
|---|---|---|
| 1-24 | Low | Monitor |
| 25-59 | Medium | Schedule control improvement |
| 60-125 | High | Must have documented control and test before release |

Scores are design-time estimates. Update them after incidents, load tests, and chaos experiments.

## 3. FMEA Register

| ID | Failure mode | Effect | S | O | D | RPN | Primary control | Residual risk |
|---|---|---|---:|---:|---:|---:|---|---|
| F-01 | Provider timeout spike | Requests wait until deadline, concurrency exhausted | 4 | 4 | 2 | 32 | Deadline, provider bulkhead, breaker | Medium during correlated provider outage |
| F-02 | Provider rate limiting | Elevated errors and cost pressure | 3 | 4 | 2 | 24 | `RateLimited` honoring `Retry-After`, retry budget | Low after bounded backoff |
| F-03 | Credential revoked or misconfigured | All traffic for credential fails | 3 | 2 | 2 | 12 | Credential-scoped domain, config-driven exclusion | Low |
| F-04 | Model retired or unavailable | Requests for one family fail | 3 | 3 | 2 | 18 | Model-family breaker, explicit fallback policy | Medium if no eligible alternative |
| F-05 | Malformed provider response | Normalization failure or protocol error | 2 | 3 | 3 | 18 | `ProtocolError`, non-retry default, safe public error | Low |
| F-06 | Retry storm | Provider overload and amplified spend | 5 | 3 | 3 | 45 | Retry budget, full jitter, attempt cap | Medium under correlated failure |
| F-07 | Circuit breaker flapping | Repeated failed re-admission and latency spikes | 3 | 3 | 3 | 27 | Cooldown, bounded `HALF_OPEN` probes, hysteresis | Medium |
| F-08 | Redis unavailable | Rate-limit or quota decisions unverified | 5 | 2 | 3 | 30 | Per-control fail posture; quotas/budgets fail closed | Medium where local tolerance is allowed |
| F-09 | PostgreSQL write failure | Usage or idempotency state missing | 4 | 2 | 3 | 24 | Bounded buffer, retry with idempotency, fail-closed policy | Medium |
| F-10 | Configuration watch stale | Instances route with inconsistent policy | 4 | 2 | 4 | 32 | Last-valid immutable snapshot, version checks | Medium |
| F-11 | Failure after first stream chunk | Client receives mixed or partial output | 4 | 3 | 3 | 36 | No provider switch after first chunk; stream error event | Medium |
| F-12 | Tenant concurrency exhaustion | Fairness loss and queue growth | 3 | 4 | 2 | 24 | Tenant bulkhead, bounded queue, load shedding | Low |
| F-13 | Telemetry export backlog | Memory growth or loss of diagnostics | 2 | 4 | 2 | 16 | Bounded async export, counted drops | Low |
| F-14 | Admin or job workload saturation | Control plane unavailable during incident | 4 | 2 | 3 | 24 | Separate admin and background bulkheads | Low |
| F-15 | Overload causes admission timeout | Unbounded waits and poor client experience | 3 | 4 | 2 | 24 | Admission deadline, explicit rejection error | Low |
| F-16 | Failover skips residency or authorization | Policy breach across tenant or region | 5 | 1 | 5 | 25 | Eligibility gates rechecked before every attempt | Low if gates are enforced |
| F-17 | Budget enforcement bypassed by degraded mode | Uncontrolled spend | 5 | 1 | 5 | 25 | Fail-closed budgets; no resilience override | Low if invariant is tested |

The numeric values are illustrative priorities for review, not measured production rates.

## 4. Highest-Priority Controls

| Priority | Failure modes | Control document |
|---|---|---|
| Retry amplification | F-02, F-06 | `retry-policy.md`, `retry-budget.md` |
| Streaming integrity | F-11 | `provider-failover.md`, `provider-fallback-policy.md`, `docs/04-api/streaming-and-sse.md` |
| Dependency failure | F-08, F-09, F-10 | `failure-domain-analysis.md`, `docs/09-configuration-management/`, `docs/16-infrastructure/` |
| Capacity and fairness | F-01, F-12, F-14, F-15 | `bulkhead-pattern.md`, `docs/06-architecture/rate-limiting-and-concurrency.md` |
| Policy bypass | F-16, F-17 | `docs/11-security/`, `provider-failover.md` |

## 5. Control Mapping

| Failure class | Detection | Containment | Recovery |
|---|---|---|---|
| Retryable provider failure | Normalized error category and latency | Jittered retry, budget, breaker | `HALF_OPEN` probes |
| Non-retryable provider failure | Normalized error category | Stop immediately; no blind retry | Config or credential correction |
| Infrastructure failure | Connection errors, snapshot age, queue depth | Explicit degraded mode | Backend recovery and replay where policy allows |
| Overload | Pool wait time and queue depth | Bulkhead rejection and load shedding | Traffic reduction or scale-out per `docs/12-deployment/` |
| Policy violation risk | Eligibility check failures | Fail closed with standardized error | Administrative correction |

## 6. Security Failure Modes

Security-relevant FMEA rows use severity 5 by default. Authentication, authorization, tenant isolation, data residency, and budget checks are not eligible for fail-open degraded modes. Logs and events contain normalized categories and bounded identifiers only; they never contain API keys, credentials, prompts, completions, or raw provider error bodies. See `docs/11-security/foundations/threat-model.md`.

## 7. Verification Requirements

| Level | What to verify |
|---|---|
| Unit | Classification and scoring inputs are stable |
| Integration | Each high-priority control triggers as documented |
| Streaming | No silent provider switch after first chunk |
| Security | F-16 and F-17 cannot occur under failover, fallback, or dependency failure |
| Load | F-12 and F-15 produce bounded latency and standardized errors |
| Chaos | Dependency outages match predicted blast radius from `failure-domain-analysis.md` |

Each control must have an observable signal in `docs/10-observability/` and an operator response in `docs/18-operations/alerting-strategy.md`.

## 8. Decision

| ID | Decision | Status |
|---|---|---|
| ADR-024-02 | Risk controls are driven by normalized failure categories | Proposed |
| ADR-024-04 | Breaker and health boundaries follow the failure-domain key | Proposed |
| ADR-024-06 | Bulkheads are the primary containment for capacity failures | Proposed |

## 9. Related Documents

- `reliability-architecture.md`
- `failure-domain-analysis.md`
- `retry-policy.md`
- `retry-budget.md`
- `circuit-breaker-architecture.md`
- `bulkhead-pattern.md`
- `docs/04-api/error-responses.md`
- `docs/11-security/README.md`
- `docs/18-operations/runbook.md`
