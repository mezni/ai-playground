# Agent Harness Frontend Production Operations, Monitoring, Incident Response & Support Runbook

**Document ID:** DOC-143  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Production Operations

---

# 1. Purpose

This document defines the operational model for the Agent Harness frontend after production deployment.

It provides standardized procedures for:

- Monitoring frontend availability and reliability.
- Detecting application errors.
- Monitoring API integration health.
- Diagnosing authentication and authorization failures.
- Monitoring realtime execution updates.
- Investigating frontend performance degradation.
- Managing production incidents.
- Executing recovery procedures.
- Supporting users and engineering teams.
- Maintaining operational documentation.

The objective is to make frontend operations predictable, observable, secure, and recoverable.

# 2. Operational Principles

Frontend production operations must follow these principles:

1. Detect failures before they significantly affect users.
2. Distinguish frontend failures from backend and infrastructure failures.
3. Preserve diagnostic evidence without exposing sensitive information.
4. Use correlation identifiers to connect frontend errors with backend traces.
5. Avoid retrying uncertain operations automatically.
6. Protect tenant isolation during troubleshooting.
7. Define clear incident ownership and escalation paths.
8. Automate repeatable recovery procedures.
9. Maintain a known-good release for rollback.
10. Continuously improve reliability through incident analysis.

# 3. Operational Architecture

```mermaid
flowchart TB
    USER[Platform Users]

    subgraph FRONTEND["Frontend Runtime"]
        APP[React Application]
        ERR[Error Boundary]
        TELEMETRY[Frontend Telemetry SDK]
        API[API Client]
        SSE[SSE Connection Manager]
    end

    subgraph EDGE["Edge Infrastructure"]
        CDN[CDN / Reverse Proxy]
        WAF[WAF]
    end

    subgraph PLATFORM["Backend Platform"]
        BFF[Backend for Frontend]
        GATEWAY[API Gateway]
        SERVICES[Platform Services]
    end

    subgraph OBS["Observability Platform"]
        COLLECTOR[Telemetry Collector]
        LOGS[Centralized Logs]
        METRICS[Metrics]
        TRACES[Distributed Traces]
        ALERTS[Alert Manager]
        DASH[Operations Dashboard]
    end

    USER --> CDN
    CDN --> WAF
    WAF --> APP
    APP --> API
    APP --> SSE
    API --> BFF
    SSE --> BFF
    BFF --> GATEWAY
    GATEWAY --> SERVICES

    APP --> TELEMETRY
    API --> TELEMETRY
    SSE --> TELEMETRY

    TELEMETRY --> COLLECTOR
    COLLECTOR --> LOGS
    COLLECTOR --> METRICS
    COLLECTOR --> TRACES

    LOGS --> ALERTS
    METRICS --> ALERTS
    TRACES --> ALERTS
    ALERTS --> DASH
```

The frontend telemetry layer must not become a source of sensitive business data leakage.

# 4. Operational Ownership

| Area | Primary owner | Supporting team |
|---|---|---|
| Frontend application | Frontend Engineering | QA |
| Static hosting | Platform Engineering | SRE |
| CDN and reverse proxy | Platform Engineering | Security |
| Authentication | IAM Team | Frontend |
| API integration | Backend Engineering | Frontend |
| Realtime events | Execution Platform Team | Frontend |
| Frontend monitoring | SRE | Frontend |
| Security incidents | Security Operations | All teams |
| Release and rollback | DevOps/SRE | Frontend |
| User support | Platform Support | Engineering |

Every production service must have a named operational owner and escalation contact.

# 5. Service Health Model

Frontend health must be measured across multiple dimensions.

## 5.1 Availability

Questions:

- Can users reach the application?
- Can static assets load?
- Is runtime configuration available?
- Can the application initialize?

## 5.2 Functional health

Questions:

- Can users authenticate?
- Can users retrieve their tenant context?
- Can users access authorized workflows?
- Can users submit executions?
- Can users retrieve execution status?
- Can users access trace and approval screens?

## 5.3 Integration health

Questions:

- Are platform APIs responding?
- Is the BFF available?
- Are SSE connections working?
- Are authentication dependencies available?

## 5.4 User experience health

Questions:

- Are pages loading within acceptable time?
- Are frontend errors increasing?
- Are important actions failing?
- Are users experiencing repeated authentication failures?

A static page being available does not prove that the application is functionally healthy.

# 6. Service Level Indicators

The following are proposed initial SLIs. They must be validated against actual production traffic and service objectives.

| SLI | Measurement | Initial target |
|---|---|---|
| Static application availability | Successful static requests | 99.9% monthly |
| Application initialization | Successful application startup | 99.5% |
| Critical API success | Successful eligible API requests | 99.5% |
| Authentication success | Successful valid authentication attempts | 99.5% |
| Critical journey success | Successful supported user journeys | 99.0% |
| Frontend JavaScript errors | Affected sessions | Establish baseline |
| Realtime connectivity | Successful event-stream sessions | Establish baseline |
| LCP | 75th percentile | <= 2.5 seconds |
| INP | 75th percentile | <= 200 ms |
| CLS | 75th percentile | <= 0.1 |

These targets are operational proposals, not established contractual SLOs.

Authentication and API success measurements must exclude invalid credentials, unauthorized requests, and other expected business rejections from availability calculations where appropriate.

# 7. Frontend Monitoring

## 7.1 JavaScript errors

Capture:

- Error message.
- Error type.
- Stack trace.
- Route.
- Application version.
- Browser family and version.
- Timestamp.
- Session correlation identifier.
- Trace or request identifier where available.

Do not capture authentication tokens, secrets, or unrestricted user-entered content.

## 7.2 API errors

Monitor:

- Request count.
- Response status.
- Request duration.
- Timeout rate.
- Network failure rate.
- Retry count.
- Error category.
- API operation.
- Application version.

Classify errors into:

- Authentication.
- Authorization.
- Validation.
- Conflict.
- Rate limiting.
- Backend failure.
- Network failure.
- Timeout.
- Unknown outcome.

Do not classify every HTTP 4xx response as a platform incident.

## 7.3 Realtime connection monitoring

Monitor:

- SSE connection attempts.
- Successful connections.
- Disconnects.
- Reconnection attempts.
- Connection duration.
- Event processing failures.
- Duplicate events.
- Sequence gaps.
- Replay failures.
- Reconciliation frequency.

The frontend must distinguish a disconnected event stream from a failed execution.

The backend execution status remains authoritative.

## 7.4 Performance monitoring

Capture:

- Largest Contentful Paint.
- Interaction to Next Paint.
- Cumulative Layout Shift.
- Route transition duration.
- API request duration.
- Asset loading failures.
- Long-running browser tasks.

Performance measurements should be aggregated and privacy-filtered.

# 8. Operational Dashboards

The production operations dashboard should include the following views.

## 8.1 Application overview

Display:

- Current deployed version.
- Application availability.
- Initialization success rate.
- JavaScript error rate.
- Active sessions, where appropriately measured.
- Critical journey success rate.

## 8.2 API integration

Display:

- API request volume.
- Success rate.
- Error rate by status category.
- p50, p95 and p99 latency.
- Top failing operations.
- Timeout rate.
- Correlation identifiers for investigations.

## 8.3 Realtime execution monitoring

Display:

- Active SSE connections.
- Connection failures.
- Reconnection rate.
- Event processing failures.
- Sequence gaps.
- Reconciliation failures.

## 8.4 Deployment health

Display:

- Current release.
- Previous release.
- Deployment timestamp.
- Artifact checksum.
- Deployment outcome.
- Rollback history.
- Current environment.

## 8.5 User experience

Display:

- Core Web Vitals.
- Route loading performance.
- Browser error distribution.
- Failed user journeys.
- Frontend performance trends.

# 9. Alerting Strategy

Alerts must be actionable and have a clear owner.

## 9.1 Initial alert definitions

| Alert | Suggested trigger | Severity |
|---|---|---|
| Static application unavailable | Repeated failed health checks | SEV-1 |
| Application initialization failure | Sustained significant failure rate | SEV-1/2 |
| Authentication outage | Sustained failure for valid authentication attempts | SEV-1/2 |
| Critical API failures | Sustained failure of core operations | SEV-1/2 |
| High JavaScript error rate | Significant increase above baseline | SEV-2 |
| SSE disconnect spike | Sustained abnormal disconnect rate | SEV-2 |
| Critical journey failure | Repeated failure across users | SEV-1/2 |
| Performance degradation | Sustained SLO breach | SEV-3 |
| Single-user browser error | Isolated failure | SEV-4 |

Thresholds should be calibrated using production baselines.

## 9.2 Alert quality

Every alert must include:

- Alert name.
- Environment.
- Affected service.
- Severity.
- Triggering metric.
- Time window.
- Dashboard link.
- Relevant logs or trace references.
- Initial investigation instructions.
- Owning team.

Avoid duplicate alerts for the same underlying failure.

Use grouping and deduplication.

# 10. Incident Severity Classification

| Severity | Definition | Example |
|---|---|---|
| SEV-1 Critical | Major outage, security breach, or widespread critical business impact | Cross-tenant data exposure |
| SEV-2 High | Significant degradation affecting critical workflows | Most users cannot submit executions |
| SEV-3 Medium | Limited functionality or partial degradation | Trace details unavailable |
| SEV-4 Low | Minor issue with workaround | Visual defect in a non-critical screen |

Severity must be based on business impact, security risk, affected scope, and urgency.

A confirmed tenant-isolation or sensitive-data exposure incident must be escalated immediately regardless of the number of affected users.

# 11. Incident Response Lifecycle

```mermaid
flowchart TD
    A[Alert or User Report] --> B[Incident Classification]
    B --> C[Assign Incident Owner]
    C --> D[Assess Scope and Impact]
    D --> E[Collect Diagnostic Evidence]
    E --> F{Security Incident?}

    F -->|Yes| G[Security Incident Process]
    F -->|No| H[Identify Failure Domain]

    G --> I[Contain Impact]
    H --> J[Apply Recovery or Mitigation]
    I --> K[Validate Containment]
    J --> L[Validate Recovery]

    K --> M[Communicate Status]
    L --> M
    M --> N[Resolve Incident]
    N --> O[Post-Incident Review]
    O --> P[Track Corrective Actions]
```

# 12. Incident Response Procedure

## 12.1 Detection

Incidents may originate from:

- Monitoring alerts.
- User reports.
- Support tickets.
- Security monitoring.
- Deployment verification.
- Backend service alerts.

## 12.2 Triage

The incident owner must establish:

- What is failing?
- When did it start?
- Which environment is affected?
- Which user journeys are affected?
- Is the issue isolated or widespread?
- Is sensitive data at risk?
- Did a recent release introduce the issue?

## 12.3 Investigation

Collect:

- Application version.
- Browser and device details.
- Affected route.
- Request correlation ID.
- Trace ID where available.
- API response category.
- Relevant deployment events.
- Sanitized error information.

Avoid requesting passwords, tokens, or unrestricted production payloads from users.

## 12.4 Mitigation

Possible mitigations:

- Roll back frontend release.
- Disable a non-critical feature flag.
- Route traffic to a healthy frontend deployment.
- Restore valid runtime configuration.
- Apply a backend-compatible workaround.
- Disable a faulty realtime presentation feature while preserving execution status polling.

Any mitigation must preserve authorization and tenant isolation.

## 12.5 Recovery verification

After mitigation, verify:

- Application initialization.
- Authentication.
- Tenant context.
- Critical API calls.
- Execution submission and status retrieval.
- Trace access.
- Approval access.
- Realtime recovery.
- Error-rate stabilization.

## 12.6 Closure

The incident owner must record:

- Root cause or current best explanation.
- Impact.
- Timeline.
- Mitigation.
- Recovery.
- Affected release.
- Follow-up actions.
- Responsible owners.

# 13. Troubleshooting Runbooks

## 13.1 Application does not load

**Symptoms:**

- Blank page.
- Loading indicator never completes.
- Browser reports failed asset requests.

**Investigation:**

1. Check static hosting health.
2. Check CDN and reverse proxy status.
3. Inspect browser network requests.
4. Check `index.html` response.
5. Check JavaScript and CSS asset responses.
6. Verify runtime configuration availability.
7. Check CSP violations.
8. Compare the deployed artifact with the previous release.

**Recovery:**

- Restore the correct runtime configuration.
- Purge incorrect CDN cache if required.
- Redeploy the last known-good artifact.
- Verify application initialization.

## 13.2 Authentication failures

**Symptoms:**

- Users are redirected repeatedly.
- Session endpoint returns unauthorized.
- Login callback fails.

**Investigation:**

1. Check identity provider availability.
2. Check BFF session availability.
3. Inspect cookie attributes.
4. Verify redirect URI configuration.
5. Verify environment-specific issuer and client configuration.
6. Check session expiry behavior.
7. Review authentication error metrics.

**Recovery:**

- Correct invalid public configuration.
- Restore the identity integration.
- Revoke or invalidate compromised sessions when required.
- Use the approved login recovery process.

Never ask users to share session cookies or tokens.

## 13.3 API failures

**Symptoms:**

- Agent catalogue does not load.
- Workflow save fails.
- Execution submission fails.

**Investigation:**

1. Identify failing endpoint.
2. Check HTTP status and error code.
3. Inspect request correlation ID.
4. Check API gateway health.
5. Check backend service health.
6. Check tenant and permission context.
7. Identify recent API or frontend changes.

**Recovery:**

- Restore compatible backend/frontend versions.
- Correct configuration.
- Resolve backend dependency failures.
- Retry only operations known to be safe.

For execution submission, do not generate a new idempotency key and resubmit merely because the original request timed out. First reconcile whether the original operation was accepted.

## 13.4 Realtime updates stop

**Symptoms:**

- Execution timeline stops updating.
- SSE connection repeatedly disconnects.
- Users see stale execution status.

**Investigation:**

1. Check SSE endpoint availability.
2. Inspect browser network connection.
3. Check proxy idle timeout behavior.
4. Check authentication and session validity.
5. Inspect event cursor and sequence.
6. Check event replay availability.
7. Retrieve authoritative execution status.

**Recovery:**

- Reconnect using the documented event cursor.
- Detect and reconcile sequence gaps.
- Retrieve an authoritative execution snapshot.
- Resume event processing.
- Display a clear degraded connection indicator.

Never interpret missing events as proof that an execution has failed or completed.

## 13.5 Trace explorer failures

**Symptoms:**

- Trace page does not load.
- Span details are unavailable.
- Trace hierarchy appears incomplete.

**Investigation:**

1. Check trace API availability.
2. Verify trace ID and execution association.
3. Check authorization.
4. Check telemetry ingestion status.
5. Check trace retention.
6. Identify partial ingestion or delayed indexing.

**Recovery:**

- Retry safe read requests.
- Show partial trace availability.
- Explain telemetry delays.
- Preserve the distinction between missing telemetry and missing execution activity.

## 13.6 Deployment regression

**Symptoms:**

- Error rate increases immediately after release.
- Critical journey fails.
- Authentication or routing breaks.

**Investigation:**

1. Identify release version.
2. Compare error rates before and after deployment.
3. Check changed dependencies.
4. Check runtime configuration.
5. Check API compatibility.
6. Review browser errors.

**Recovery:**

- Roll back to the last known-good artifact.
- Verify API compatibility.
- Execute smoke tests.
- Monitor recovery.

# 14. Execution Safety During Frontend Incidents

The frontend is an interaction layer for potentially long-running operations.

A frontend outage must not be treated as proof that a backend execution stopped.

Operational requirements:

- Executions remain backend-managed.
- Workers continue or recover according to workflow durability rules.
- User-visible status is reconciled after frontend recovery.
- Approval decisions are not duplicated.
- Side effects are not repeated blindly.
- Unknown outcomes remain explicitly represented.
- Cancellation requests are reconciled with backend state.

The backend execution system remains authoritative.

# 15. Security Incident Handling

Security incidents require the organization's security incident response process.

Examples:

- Cross-tenant information exposure.
- Session compromise.
- Unauthorized access to trace payloads.
- Artifact download authorization bypass.
- XSS vulnerability.
- Sensitive data exposed in telemetry.
- Compromised frontend dependency.
- Malicious deployment artifact.

Immediate actions:

1. Escalate to Security Operations.
2. Preserve relevant evidence.
3. Contain affected functionality or release.
4. Revoke compromised credentials or sessions where appropriate.
5. Identify affected tenants and data.
6. Assess access logs and audit records.
7. Follow approved notification and legal processes.
8. Validate remediation before restoring service.

Do not delete logs or evidence during incident handling.

# 16. Support Model

## 16.1 Support levels

| Level | Responsibility |
|---|---|
| L1 | User support and basic troubleshooting |
| L2 | Platform support and operational investigation |
| L3 | Frontend, backend, IAM, and platform engineering |
| Security | Security incident ownership and response |
| SRE | Infrastructure reliability and recovery |

## 16.2 Required user diagnostic information

Support may request:

- Environment.
- Approximate incident time.
- Affected screen.
- Application version.
- Browser family/version.
- Error reference or correlation ID.
- Non-sensitive reproduction steps.

Do not request credentials, session cookies, access tokens, or confidential business payloads.

# 17. Release and Change Operations

Each production release must have:

- Approved release identifier.
- Source commit.
- Artifact checksum.
- Deployment timestamp.
- Change summary.
- Test evidence.
- Security scan result.
- Rollback artifact.
- Release owner.

High-risk frontend changes should receive additional review when they affect:

- Authentication.
- Authorization presentation.
- Tenant switching.
- Execution submission.
- Approval workflows.
- Artifact downloads.
- Trace access.
- Security controls.

# 18. Backup and Recovery Considerations

The frontend itself is stateless and can generally be redeployed from an immutable artifact.

Recovery dependencies include:

- Artifact registry.
- Source repository.
- Runtime configuration.
- Deployment definitions.
- DNS and edge configuration.
- Identity provider integration.
- API gateway.

Protect and version configuration and infrastructure definitions.

Frontend recovery must not require restoring application business data from frontend backups.

# 19. Operational Runbook Repository

Recommended structure:

```text
docs/
└── operations/
    ├── frontend-production-operations.md
    ├── frontend-monitoring-and-alerting.md
    ├── frontend-incident-response.md
    ├── frontend-troubleshooting.md
    ├── frontend-release-and-rollback.md
    └── frontend-security-incident-response.md
```

This document is the consolidated baseline. Detailed runbooks may be split into separate operational documents when the implementation requires them.

# 20. Operational Readiness Checklist

## Monitoring

- [ ] JavaScript errors collected.
- [ ] API failures monitored.
- [ ] Realtime connection health monitored.
- [ ] Core Web Vitals collected.
- [ ] Deployment version visible.
- [ ] Correlation identifiers available.
- [ ] Sensitive data redaction verified.

## Incident management

- [ ] Severity definitions approved.
- [ ] Incident ownership assigned.
- [ ] Escalation paths documented.
- [ ] Incident communication process established.
- [ ] Security escalation process verified.

## Recovery

- [ ] Rollback procedure tested.
- [ ] Known-good artifact available.
- [ ] Runtime configuration recoverable.
- [ ] CDN cache recovery documented.
- [ ] Critical user journeys tested after rollback.

## Support

- [ ] Support diagnostic procedure documented.
- [ ] Support teams trained.
- [ ] Known failure scenarios documented.
- [ ] Incident records retained according to policy.

# 21. Continuous Improvement

Every significant incident should produce actionable improvements.

Examples:

- Add missing telemetry.
- Improve error messages.
- Add automated recovery.
- Improve deployment validation.
- Add regression tests.
- Improve alert thresholds.
- Reduce operational dependencies.
- Improve user-facing degraded-state behavior.

Track corrective actions with:

- Action identifier.
- Description.
- Priority.
- Owner.
- Due date.
- Verification evidence.
- Completion status.

# 22. Definition of Done

This document is implemented when:

1. Frontend operational ownership is established.
2. Production monitoring is available.
3. Critical alerts are configured.
4. Incident severity is approved.
5. Troubleshooting procedures are accessible.
6. Rollback has been tested.
7. Realtime recovery has been tested.
8. Execution reconciliation has been tested.
9. Security escalation is operational.
10. Support procedures are available.

# 23. Final Architecture Decision

The Agent Harness frontend will use centralized monitoring, structured diagnostics, correlation identifiers, and documented incident response procedures.

Frontend operations will distinguish static availability, application health, backend availability, authentication health, and realtime connectivity.

Production incidents will be investigated using release metadata, sanitized telemetry, API correlation identifiers, and backend traces.

Recovery procedures will preserve execution durability, authorization, tenant isolation, and side-effect safety.

**The frontend must remain operationally observable and recoverable without becoming an authority over backend execution state or security decisions.**
