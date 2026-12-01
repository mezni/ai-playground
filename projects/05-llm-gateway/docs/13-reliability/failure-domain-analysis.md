# Failure Domain Analysis

## 1. Purpose

Identify dependencies, blast radii, and containment boundaries so a failure in one component does not become a gateway-wide outage.

A failure domain is the smallest unit whose failure must be contained independently. The initial breaker and health domain key is provider plus credential plus model family, as defined in `circuit-breaker-architecture.md`.

## 2. Domain Inventory

| Domain | Failure example | Blast radius | Detection signal | Containment | Recovery |
|---|---|---|---|---|---|
| Client and edge network | Client disconnect, slow upload | Single request | Cancellation token | Cancel provider work and release permits | Client-initiated retry |
| Gateway instance | Process panic, memory pressure | One instance | Health probe, runtime metrics | Kubernetes restart, readiness removal | Rolling replacement per `docs/12-deployment/` |
| Provider endpoint | Timeouts, overload | Requests using that endpoint | `Unavailable`, `Timeout`, latency | Per-domain breaker, bulkhead, failover | Probe in `HALF_OPEN` |
| Provider credential | Revoked or misconfigured credential | All traffic using that credential | `AuthenticationFailed` | Mark credential domain unavailable until config change | Administrative rotation and new config version |
| Model family | Model retired or degraded | Requests for that family | `ModelUnavailable`, quality/latency signals | Model-family breaker and routing exclusion | Catalog/config update |
| PostgreSQL | Writes or reads fail | Usage, admin, idempotency state | Error rate, connection pool saturation | Fail closed for billing/security state; bounded degraded mode elsewhere | Restore per `docs/16-infrastructure/database-migrations-and-testing.md` |
| Redis | Rate limit or cache backend unavailable | Shared counters, cross-instance state | Timeout, connection errors | Explicit per-control fail posture, local fallback where allowed | Backend recovery |
| Configuration snapshot | Watch stalls or invalid update | Future config decisions | Stale snapshot age, validation failure | Keep last valid snapshot | New valid version via `docs/09-configuration-management/` |
| Telemetry backend | Export failures | Observability only | Export queue depth, dropped records | Bounded async export, drop with counters | Backend recovery |
| Admin and background jobs | Long admin query or job | Admin plane, jobs | Pool wait time | Separate bulkhead | Job cancellation or retry |
| Region or zone | Regional dependency outage | All instances in region | Regional health signals | Traffic shift per `docs/12-deployment/disaster-recovery.md` | Regional failover where explicitly configured |

## 3. Dependency Criticality

| Dependency | Required for a new inference request? | Behavior when unavailable | Posture |
|---|---|---|---|
| Authentication and authorization data | Yes | Reject request | Fail closed |
| Budget, quota, tenant, and residency policy | Yes | Reject or use last valid policy with bounded staleness | Fail closed for spend and isolation |
| Model catalog and routing config | Yes | Use last valid snapshot; reject unknown models | Bounded stale, never permissive |
| Provider endpoint | No, if eligible alternatives exist | Retry, then failover or standardized error | Bounded degradation |
| PostgreSQL for usage records | Conditional | Buffer within bounded limits or reject based on policy | Never lose billable state silently |
| Redis for rate limits | Conditional | Per-control documented posture from `docs/06-architecture/rate-limiting-and-concurrency.md` | Quotas and budgets fail closed |
| Telemetry backend | No | Bounded local buffering then counted drops | Isolated from inference |

## 4. Propagation Map

```mermaid
flowchart LR
    C[Client] --> G[Gateway instance]
    G --> A[Auth and policy]
    G --> P[Provider endpoint]
    G --> R[Redis]
    G --> D[PostgreSQL]
    G --> CFG[Last valid config snapshot]
    G --> T[Telemetry export]
    P --> PE[Provider endpoint failure]
    PE --> B[Per-domain breaker]
    B --> F[Failover eligibility]
```

A provider failure should reach the breaker and failover path. It must not reach auth, budget, or tenant state as a bypass signal.

## 5. Isolation Keys

| Control | Key | Rationale |
|---|---|---|
| Circuit breaker | Provider + credential + model family | Matches correlated failure causes without over-broad outage |
| Provider bulkhead | Provider + credential | Protects provider capacity and credential-specific limits |
| Tenant bulkhead | Tenant ID | Prevents one tenant from consuming all gateway capacity |
| Admin bulkhead | Control-plane operation class | Keeps administration available during inference load |
| Background bulkhead | Job class | Keeps async work from starving live traffic |
| Retry budget | Configured scope, including per-domain and optional tenant fairness limit | Prevents amplification without hiding overload |

Keys are derived from authenticated context and immutable config. They never contain credentials, prompts, completions, or raw provider error bodies.

## 6. Cascade Controls

| Trigger | Cascade risk | Control |
|---|---|---|
| Provider latency spike | Concurrency exhaustion across all tenants | Provider bulkhead plus deadline |
| Retry storm | Provider overload and cost amplification | Retry budget, jitter, breaker |
| Redis outage | Unbounded local counter growth or policy bypass | Bounded local state, fail-closed quotas |
| Config update failure | Inconsistent routing between instances | Versioned last-valid snapshot per `docs/09-configuration-management/` |
| Telemetry outage | Memory growth from export queue | Bounded queue and counted drops |
| Stream failure after output | Duplicate or mixed-provider response | No switch after first chunk; stream error contract |
| Region failure | Multi-instance correlated outage | Regional capacity policy in `docs/12-deployment/` |

## 7. Security and Policy Boundary

1. Failure containment never disables authentication, authorization, tenant isolation, data residency, or budgets.
2. A stale configuration snapshot may keep serving only while it remains within documented validity bounds.
3. Degraded Redis behavior must not turn quota or budget enforcement into uncapped access.
4. Failover and fallback repeat authorization and residency checks before any provider attempt.
5. Cross-tenant identifiers are never reused as isolation keys.
6. Security-relevant failures are audited through `docs/11-security/foundations/data-protection-and-audit.md` without sensitive payloads.

## 8. Observability

Track domain-scoped metrics with bounded labels: failure rate, normalized reason, breaker state, bulkhead saturation, budget rejection, and config snapshot age. Correlate with traces per `docs/10-observability/distributed-tracing.md` and alert through `docs/18-operations/alerting-strategy.md`.

## 9. Verification

| Level | What to verify |
|---|---|
| Unit | Domain key derivation and isolation |
| Integration | One provider failure does not trip another domain |
| Integration | Redis and PostgreSQL failure postures |
| Security | No policy bypass in degraded modes |
| Load | Tenant and admin pools remain available during provider saturation |
| Chaos | Regional and dependency failures follow documented containment |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-04 | Breaker scope is provider + credential + model family | Proposed |
| ADR-024-06 | Provider, tenant, admin, and background pools are isolated | Proposed |
| ADR-024-11 | Health metrics are centralized; breaker decisions remain local-first | Proposed |

## 11. Related Documents

- `docs/06-architecture/error-handling.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `reliability-architecture.md`
