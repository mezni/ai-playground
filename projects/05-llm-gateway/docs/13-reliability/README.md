# Gateway Reliability, Resilience, and Fault Tolerance

## 1. Purpose

This directory defines how `llm-gateway` continues operating safely when providers, infrastructure, network connections, application instances, or internal services fail.

The gateway must fail predictably under partial failure, resource exhaustion, provider degradation, and infrastructure outages. Reliability mechanisms must never bypass authentication, authorization, budget enforcement, tenant isolation, or data-residency policy.

## 2. Scope

1. Failure-domain and dependency analysis.
2. FMEA for high-risk failure modes.
3. Request deadlines and timeout hierarchy.
4. Bounded retries, retry budgets, and jitter.
5. Circuit breakers and provider failover.
6. Bulkheads, concurrency limits, backpressure, and load shedding.
7. Streaming resilience and cancellation propagation.
8. Graceful degradation and safe fail-closed behavior.
9. Idempotency and duplicate request handling.
10. PostgreSQL, Redis, configuration, and multi-instance recovery.
11. Reliability observability, SLOs, and error budgets.
12. Chaos engineering and fault-injection testing.

## 3. Documentation Map

| Document | Covers |
|---|---|
| `reliability-architecture.md` | Reliability layers and execution model |
| `failure-domain-analysis.md` | Dependencies, criticality, and failure behavior |
| `fmea.md` | Severity, occurrence, detection, and controls |
| `timeout-and-deadline-management.md` | Timeout hierarchy and deadline propagation |
| `retry-policy.md` | Retryable and non-retryable failures |
| `retry-budget.md` | Retry amplification controls |
| `circuit-breaker-architecture.md` | CLOSED, OPEN, and HALF_OPEN states |
| `provider-failover.md` | Failover sequence and provider health |
| `provider-fallback-policy.md` | Eligibility, compatibility, and streaming constraints |
| `bulkhead-pattern.md` | Provider, tenant, admin, and background resource pools |
| `load-shedding.md` | Controlled overload rejection |
| `backpressure.md` | Bounded queues and admission control |
| `concurrency-management.md` | Tokio concurrency limits and semaphore design |
| `streaming-resilience.md` | Long-lived stream failure behavior |
| `cancellation-propagation.md` | Client disconnect and provider cancellation |
| `graceful-degradation.md` | Safe degraded modes and fail-closed controls |
| `idempotency-and-deduplication.md` | Duplicate request handling and key scope |
| `database-resilience.md` | PostgreSQL failure handling |
| `redis-resilience.md` | Redis failure handling and recovery |
| `configuration-recovery.md` | Last-valid snapshot behavior |
| `distributed-coordination.md` | Multi-instance state, locks, and breaker scope |
| `multi-region-reliability.md` | Regional failure models and consistency |
| `reliability-observability.md` | Resilience metrics and failure taxonomy |
| `reliability-sli-slo.md` | Reliability SLIs, SLOs, and error budgets |
| `chaos-engineering.md` | Controlled reliability experiments |
| `fault-injection-testing.md` | Test levels and verification matrix |
| `adr/` | ADR-024-01 through ADR-024-13 |

## 4. Relationship to Existing Documentation

| Area | Role |
|---|---|
| `docs/04-api/` | Public API contract, streaming, and error responses |
| `docs/06-architecture/` | Routing, provider ports, events, and persistence strategy |
| `docs/09-configuration-management/` | Immutable configuration versions and snapshots |
| `docs/10-observability/` | Telemetry standards, metrics, SLOs, and tracing |
| `docs/11-security/` | Authentication, authorization, tenant isolation, abuse prevention |
| `docs/12-deployment/` | Health checks, scaling, HA, and shutdown behavior |
| `docs/13-reliability/` | Authoritative resilience and fault-tolerance architecture |
| `docs/14-performance/` | Performance, capacity, and saturation behavior |
| `docs/15-testing/` | Verification of reliability policies and failure injection |
| `docs/16-infrastructure/` | Database migration and persistence testing |
| `docs/18-operations/` | Runbooks and operational monitoring |

This directory extends the routing, observability, security, and deployment architecture already defined elsewhere. It does not replace those designs.

## 5. Reliability Principles

1. Fail fast instead of waiting indefinitely.
2. Isolate failures by provider, tenant, operation, and resource pool.
3. Bound retries and prevent retry amplification.
4. Apply backpressure before queues and memory grow without limit.
5. Degrade only where policy explicitly permits.
6. Propagate request deadlines through the application context.
7. Use idempotency where duplicate execution could cause business effects.
8. Recover automatically from transient failures with jittered backoff.
9. Make failure behavior observable with bounded metrics.
10. Reject excess work deliberately with standardized errors.

## 6. ADR Index

| ADR | Decision | Status |
|---|---|---|
| [`ADR-024-01`](adr/ADR-024-01-timeout-strategy.md) | Timeout strategy | Proposed |
| [`ADR-024-02`](adr/ADR-024-02-retry-policy.md) | Retry policy | Proposed |
| [`ADR-024-03`](adr/ADR-024-03-retry-budget.md) | Retry budget | Proposed |
| [`ADR-024-04`](adr/ADR-024-04-circuit-breaker.md) | Circuit breaker | Proposed |
| [`ADR-024-05`](adr/ADR-024-05-provider-failover.md) | Provider failover | Proposed |
| [`ADR-024-06`](adr/ADR-024-06-bulkhead-isolation.md) | Bulkhead isolation | Proposed |
| [`ADR-024-07`](adr/ADR-024-07-load-shedding.md) | Load shedding | Proposed |
| [`ADR-024-08`](adr/ADR-024-08-streaming-resilience.md) | Streaming resilience | Proposed |
| [`ADR-024-09`](adr/ADR-024-09-idempotency.md) | Idempotency | Proposed |
| [`ADR-024-10`](adr/ADR-024-10-redis-degraded-mode.md) | Redis degraded mode | Proposed |
| [`ADR-024-11`](adr/ADR-024-11-distributed-coordination.md) | Distributed coordination | Proposed |
| [`ADR-024-12`](adr/ADR-024-12-multi-region.md) | Multi-region | Proposed |
| [`ADR-024-13`](adr/ADR-024-13-chaos-engineering.md) | Chaos engineering | Proposed |

## 7. Implementation Roadmap

| Order | Implementation | Deliverable |
|---:|---|---|
| 1 | Standardize failure taxonomy | Consistent error classification |
| 2 | Implement request deadlines | Bounded request execution |
| 3 | Implement provider timeouts | Controlled provider calls |
| 4 | Implement retry policy | Bounded retries with jitter |
| 5 | Implement retry budgets | Protection against retry amplification |
| 6 | Implement circuit breaker | Provider failure isolation |
| 7 | Implement provider failover | Controlled alternative routing |
| 8 | Implement provider semaphores | Provider capacity isolation |
| 9 | Implement tenant concurrency | Fair resource allocation |
| 10 | Implement load shedding | Controlled overload rejection |
| 11 | Implement streaming cancellation | Safe cancellation and resource release |
| 12 | Implement idempotency | Duplicate request protection |
| 13 | Implement dependency degraded modes | Safe infrastructure failure handling |
| 14 | Implement configuration recovery | Last-known-good runtime state |
| 15 | Implement reliability metrics | Operational visibility |
| 16 | Add fault-injection tests | Verified failure behavior |
| 17 | Perform load and chaos testing | Reliability evidence |

## 8. Acceptance Criteria

- [x] Failure domains and dependencies are documented.
- [x] FMEA identifies high-risk failure scenarios.
- [x] Request deadlines propagate through application operations.
- [x] Provider calls have bounded timeouts.
- [x] Retry policies classify retryable and non-retryable failures.
- [x] Exponential backoff includes jitter.
- [x] Retry budgets prevent amplification.
- [x] Circuit breakers support CLOSED, OPEN, and HALF_OPEN.
- [x] Circuit breaker scope matches actual failure domains.
- [x] Provider failover respects tenant permissions and model compatibility.
- [x] Streaming requests do not switch providers after partial output.
- [x] Bulkheads isolate providers and tenants.
- [x] Queues and concurrency limits are bounded.
- [x] Load shedding rejects excess work predictably.
- [x] Client cancellation propagates to provider operations.
- [x] Idempotency behavior is documented and tested.
- [x] Redis and PostgreSQL outages have explicit policies.
- [x] Configuration recovery preserves valid snapshots.
- [x] Degraded operation never bypasses authentication or authorization.
- [x] Reliability metrics and alerts are defined.
- [x] SLIs, SLOs, and error budgets are measurable.
- [x] Chaos experiments cover critical dependencies.
- [x] Recovery procedures are tested.

## 9. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/README.md`
- `docs/14-performance/README.md`
- `docs/14-performance/backpressure-and-queues.md`
- `docs/14-performance/capacity-planning.md`
- `docs/18-operations/runbook.md`
