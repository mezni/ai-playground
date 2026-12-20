# INT-008 — Enterprise Integration Observability, Audit, SLA Management & Operational Monitoring Specification

**Document ID:** INT-008  
**Domain:** Enterprise Integration & Operations  
**Status:** Proposed Architecture Baseline  
**Version:** 1.0  
**Audience:** Platform Architects, Integration Engineers, SRE, Security Operations, DevSecOps, Enterprise Administrators  
**Dependencies:** INT-001 through INT-007, Platform Observability & Explainability, Security Architecture, Platform Resilience, Cost Management & FinOps

---

## 1. Purpose

This document defines the observability and operational monitoring architecture for the Agent Harness Enterprise Integration Layer.

The integration layer connects agents and workflows to external enterprise systems. Failures in these integrations can affect workflow completion, data integrity, security, business operations, and platform reliability.

The platform must provide enough operational visibility to answer:

- Which connector was used?
- Which agent requested the operation?
- Which user initiated the workflow?
- Which tenant owns the execution?
- What external system was contacted?
- Which authorization decision permitted the operation?
- How long did the operation take?
- Was it retried?
- Did the external operation succeed?
- Was the final outcome confirmed?
- What did the operation cost?
- Is the connector meeting its service objectives?
- Is the integration experiencing a security or operational incident?

This specification establishes:

1. Integration observability principles.
2. Trace and correlation architecture.
3. Metrics and logging standards.
4. Security audit requirements.
5. Connector health monitoring.
6. SLA and SLO management.
7. Alerting and incident management.
8. Operational dashboards.
9. Integration FinOps correlation.
10. Requirements and implementation roadmap.

## 2. Observability principles

### 2.1 End-to-end traceability

Every integration operation must be traceable from its initiating workflow to its external execution result.

### 2.2 Correlation across platform domains

Integration telemetry must correlate with:

- User identity.
- Tenant identity.
- Agent identity.
- Workflow identity.
- Execution identity.
- Tool execution identity.
- Connector identity.
- External operation identifier.
- Authorization decision.
- Trace and span identifiers.

### 2.3 Separate telemetry from audit

Operational telemetry and security audit records serve different purposes.

| Concern | Operational telemetry | Security audit |
|---|---|---|
| Primary purpose | Troubleshooting and performance | Accountability and evidence |
| Content | Metrics, traces, logs | Security-relevant events |
| Storage | Observability platform | Restricted audit storage |
| Retention | Operational policy | Governance and compliance policy |
| Modification | Managed through observability controls | Tamper-evident controls |
| Access | Operations and engineering | Authorized security and audit roles |

A trace must not be treated as a substitute for an authoritative audit record.

### 2.4 Privacy by design

Observability must not become an uncontrolled copy of enterprise data.

The platform must minimize payload capture, redact sensitive information, enforce tenant isolation, and apply retention controls.

### 2.5 Actionable monitoring

Monitoring should detect operational conditions requiring intervention rather than merely collecting large volumes of telemetry.

### 2.6 Independent failure handling

An observability outage must not silently bypass security controls or cause unsafe external operations.

Where audit persistence is mandatory for a protected operation, the platform must follow a defined fail-closed policy or a validated durable buffering mechanism.

## 3. Observability architecture

### 3.1 Logical architecture

```mermaid
flowchart TB
    subgraph SOURCES["Integration Telemetry Sources"]
        API[Integration API]
        GW[Tool Execution Gateway]
        AG[Agent Runtime]
        W[Integration Workers]
        MCP[MCP Clients]
        WH[Webhook Gateway]
        HY[Hybrid Workers]
    end

    subgraph COLLECT["Collection and Processing"]
        SDK[OpenTelemetry SDK]
        OTEL[OpenTelemetry Collector]
        RED[Redaction and Enrichment]
        ROUTE[Telemetry Routing]
    end

    subgraph STORES["Observability and Audit Stores"]
        TS[Trace Backend]
        MS[Metrics Backend]
        LS[Log Backend]
        AS[Audit Store]
        AR[Artifact and Evidence Storage]
    end

    subgraph CONSUMERS["Operational Consumers"]
        DASH[Operations Dashboard]
        TRACE[Integration Trace Explorer]
        ALERT[Alerting and Incident Management]
        SEC[Security Monitoring]
        FIN[FinOps]
        GOV[Governance Reporting]
    end

    API --> SDK
    GW --> SDK
    AG --> SDK
    W --> SDK
    MCP --> SDK
    WH --> SDK
    HY --> SDK

    SDK --> OTEL
    OTEL --> RED
    RED --> ROUTE

    ROUTE --> TS
    ROUTE --> MS
    ROUTE --> LS

    GW --> AS
    W --> AS
    WH --> AS
    HY --> AS

    TS --> TRACE
    MS --> DASH
    LS --> DASH
    AS --> SEC
    AS --> GOV
    TS --> FIN
    MS --> ALERT
    AR --> GOV
```

The architecture is logical. Physical deployment may consolidate collectors and storage services where appropriate.

### 3.2 Collection responsibilities

| Component | Responsibility |
|---|---|
| Integration API | Request lifecycle and admission metrics |
| Tool Execution Gateway | Authorization, dispatch, policy and execution metrics |
| Integration Worker | Connector execution telemetry |
| MCP Client | MCP protocol and tool execution telemetry |
| Webhook Gateway | Signature validation and event processing |
| Hybrid Worker | Worker health, job lifecycle and communication |
| OpenTelemetry SDK | Standard instrumentation |
| OpenTelemetry Collector | Collection, enrichment, processing and routing |
| Audit Service | Authoritative security and lifecycle events |
| Observability Backend | Storage, querying and visualization |

## 4. Trace architecture

### 4.1 Trace hierarchy

Every integration operation must participate in the parent workflow trace.

Example:

```text
Workflow Execution
│
├── Workflow Orchestration
│
├── Agent Invocation
│   ├── LLM Request
│   ├── Tool Execution Request
│   │   ├── Authorization Evaluation
│   │   ├── Connector Resolution
│   │   ├── Credential Retrieval
│   │   └── External Operation
│   │       ├── HTTP Request
│   │       └── Response Validation
│   │
│   └── Agent Continuation
│
└── Workflow Completion
```

The hierarchy must preserve parent-child relationships where components participate in the same distributed trace.

Asynchronous message boundaries must propagate trace context securely and validate it before use.

### 4.2 Standard trace attributes

Every integration span should include the relevant attributes below.

| Attribute | Description |
|---|---|
| `tenant.id` | Tenant identifier |
| `user.id` | Initiating user identifier, where applicable |
| `agent.id` | Agent identifier |
| `workflow.id` | Workflow identifier |
| `execution.id` | Execution identifier |
| `integration.connector.id` | Connector identifier |
| `integration.connector.version` | Connector version |
| `integration.tool.id` | Tool identifier |
| `integration.operation` | Requested operation |
| `integration.target.type` | Target resource type |
| `integration.environment` | Execution environment |
| `integration.protocol` | REST, MCP, database, etc. |
| `integration.worker.id` | Worker identifier |
| `integration.authorization.result` | Permit or deny |
| `integration.retry.count` | Retry count |
| `integration.external.request_id` | External provider request ID, if available |
| `integration.result.status` | Outcome classification |
| `error.type` | Normalized error category |

Do not use access tokens, secrets, raw credentials, or customer payloads as span attributes.

Avoid high-cardinality metric labels such as execution IDs, user IDs, or arbitrary URLs. These may be used in controlled trace and log contexts, subject to privacy policy.

### 4.3 Integration operation trace

The following sequence illustrates the required instrumentation.

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway
    participant P as Policy Engine
    participant W as Integration Worker
    participant C as Credential Broker
    participant E as External System
    participant O as Telemetry Collector
    participant U as Audit Service

    A->>G: Tool request + trace context
    G->>O: Start gateway span
    G->>P: Authorization request
    P-->>G: Decision
    G->>U: Record authorization event

    alt Authorized
        G->>W: Dispatch operation
        W->>O: Start worker span
        W->>C: Request scoped credential
        C-->>W: Credential reference/access
        W->>E: External request
        E-->>W: Response
        W->>O: Record outcome and duration
        W->>U: Record operation audit event
        W-->>G: Sanitized result
        G-->>A: Tool result
    else Denied
        G->>U: Record denial
        G-->>A: Authorization error
    end
```

Telemetry collection should be asynchronous where possible, but mandatory audit persistence must follow the defined durability policy.

### 4.4 Trace propagation

The platform should use W3C Trace Context where supported.

Trace context must be propagated across:

- API requests.
- Message broker events.
- Workflow activities.
- Integration workers.
- HTTP connector calls.
- MCP client operations.
- Webhook processing.
- Hybrid worker jobs.

External trace headers must not be blindly trusted.

The platform must generate or validate its own execution context and prevent untrusted external identifiers from being used to impersonate internal traces.

## 5. Metrics architecture

Metrics provide aggregated visibility into integration performance, availability, usage, and security behavior.

### 5.1 Execution metrics

| Metric | Description |
|---|---|
| `integration_operations_total` | Total integration operations |
| `integration_operations_success_total` | Successful operations |
| `integration_operations_failure_total` | Failed operations |
| `integration_operation_duration_seconds` | Operation duration |
| `integration_operation_retries_total` | Retry count |
| `integration_operation_timeout_total` | Timeout count |
| `integration_operation_unknown_outcome_total` | Uncertain external outcomes |
| `integration_queue_depth` | Pending integration jobs |
| `integration_queue_age_seconds` | Age of oldest pending job |

### 5.2 Connector health metrics

| Metric | Description |
|---|---|
| `connector_health_status` | Current health state |
| `connector_availability_ratio` | Availability over a measurement window |
| `connector_error_ratio` | Failed operation ratio |
| `connector_latency_seconds` | Connector response latency |
| `connector_authentication_failure_total` | Authentication failures |
| `connector_rate_limit_total` | Provider rate-limit responses |
| `connector_circuit_breaker_state` | Circuit breaker state |
| `connector_last_success_timestamp` | Last successful operation |

### 5.3 Security metrics

| Metric | Description |
|---|---|
| `integration_authorization_denied_total` | Denied operations |
| `integration_unauthorized_tool_attempt_total` | Unauthorized tool attempts |
| `integration_credential_access_denied_total` | Denied credential requests |
| `integration_webhook_signature_failure_total` | Invalid webhook signatures |
| `integration_webhook_replay_total` | Replay attempts |
| `integration_ssrf_block_total` | Blocked SSRF attempts |
| `integration_policy_failure_total` | Policy evaluation failures |
| `integration_connector_suspension_total` | Connector suspensions |

Security metrics must not expose sensitive request details.

### 5.4 Resource metrics

Monitor:

- Worker CPU and memory.
- Worker concurrency.
- Worker restart count.
- Container resource limits.
- Connection pool utilization.
- Broker consumer lag.
- Network connection failures.
- External request volume.
- Data transfer volume.
- Credential broker latency.

### 5.5 Metric cardinality

Metrics must use bounded dimensions.

Recommended labels include:

- Connector type.
- Connector ID, where the connector catalog is bounded.
- Operation category.
- Environment.
- Outcome category.
- Error category.
- Region, where applicable.

Avoid unbounded values such as raw URLs, request IDs, execution IDs, arbitrary resource names, and user-provided strings.

Detailed identifiers belong in traces and structured logs.

## 6. Logging standards

### 6.1 Structured logging

Integration logs must use structured fields.

Example:

```json
{
  "timestamp": "2026-12-19T15:00:00Z",
  "level": "INFO",
  "event": "integration.operation.completed",
  "tenant_id": "tenant-123",
  "execution_id": "execution-123",
  "connector_id": "github",
  "connector_version": "1.2.0",
  "tool_id": "pull_request.create",
  "operation": "create",
  "status": "success",
  "duration_ms": 842,
  "trace_id": "trace-123",
  "external_request_id": "provider-request-456"
}
```

This example uses illustrative identifiers.

### 6.2 Required logging events

At minimum:

- Connector registration.
- Connector version publication.
- Connector activation and suspension.
- Connector authentication failure.
- Credential access decision.
- Tool authorization decision.
- Tool execution start.
- Tool execution completion.
- Tool execution failure.
- Retry and reconciliation.
- Webhook acceptance and rejection.
- Hybrid worker registration and revocation.
- MCP server connection and tool discovery.
- Policy evaluation failure.
- Security validation failure.

### 6.3 Sensitive information

Logs must never contain:

- Passwords.
- API keys.
- OAuth access or refresh tokens.
- Private keys.
- Raw authorization headers.
- Unnecessary session identifiers.
- Unredacted sensitive payloads.

Sensitive data redaction must occur before logs leave the trusted execution boundary.

## 7. Security audit architecture

### 7.1 Audit versus operational logging

Audit events are authoritative records of security-relevant decisions and actions.

The audit system must be independent of the general-purpose application logging pipeline.

### 7.2 Required audit event types

| Event | Required information |
|---|---|
| Connector registered | Actor, connector, owner, timestamp |
| Connector approved | Approver, version, certification reference |
| Connector activated | Tenant, environment, version |
| Connector suspended | Actor, reason, affected scope |
| Permission changed | Previous and new permission scope |
| Tool authorized | Identity, operation, resource, policy result |
| Tool denied | Identity, operation, reason code |
| Credential requested | Workload, connector, credential reference, outcome |
| Webhook rejected | Source identity, reason, event reference |
| Worker revoked | Worker identity, actor, reason |
| Connector retired | Version, affected dependencies, approval |

### 7.3 Audit integrity

The audit store must provide:

- Restricted write and read access.
- Tamper-evident records.
- Durable persistence.
- Timestamp consistency.
- Retention enforcement.
- Search and export for authorized investigations.
- Tenant-aware access controls.
- Correlation with traces.

Audit records should be append-oriented. Corrections must be represented by additional events rather than silent modification of historical records.

### 7.4 Audit durability policy

Security-sensitive actions must not be reported as successfully completed if required audit evidence has not been durably recorded.

For operations where synchronous audit persistence would materially affect availability or latency, a durable transactional outbox or equivalent mechanism may be used.

The implementation must ensure that accepted business operations cannot silently lose mandatory audit records.

## 8. Connector health model

### 8.1 Health states

| State | Description |
|---|---|
| HEALTHY | Operating within expected thresholds |
| DEGRADED | Functioning but experiencing elevated errors or latency |
| UNAVAILABLE | Cannot successfully perform expected operations |
| UNKNOWN | Insufficient or stale health information |
| SUSPENDED | Administratively or security disabled |
| MAINTENANCE | Temporarily unavailable under an approved maintenance window |

Health status must be based on observable evidence.

An unreachable external provider must not automatically be classified as a platform defect.

### 8.2 Health checks

Use a combination of:

1. Passive monitoring of real execution traffic.
2. Provider health signals.
3. Controlled synthetic checks.
4. Worker heartbeat monitoring.
5. Authentication and authorization health.
6. Queue and dispatch health.
7. Circuit breaker state.

Synthetic checks must use dedicated low-privilege credentials and must not perform destructive operations.

### 8.3 Health calculation

Connector health should consider:

- Success ratio.
- Latency.
- Timeout rate.
- Recent successful operations.
- Authentication status.
- Provider availability.
- Worker availability.
- Circuit breaker state.

Do not treat one failed request as sufficient evidence that an entire connector is unavailable.

## 9. SLA and SLO management

### 9.1 Definitions

- **SLI:** Service Level Indicator, a measurable signal.
- **SLO:** Service Level Objective, a target for that indicator.
- **SLA:** Service Level Agreement, a contractual commitment.

Internal SLOs do not automatically constitute customer-facing SLAs.

### 9.2 Proposed connector SLOs

The following values are initial engineering targets and must be validated against provider limits, customer deployment models, and workload profiles.

| SLI | Proposed target |
|---|---|
| Successful operation ratio for supported connectors | 99.5% |
| Integration gateway availability | 99.9% |
| Worker job dispatch success | 99.9% |
| Internal authorization decision latency | p95 below 200 ms |
| Integration gateway overhead | p95 below 300 ms, excluding external provider latency |
| Audit event durability | 100% of accepted mandatory audit events |
| Connector health freshness | Updated within 60 seconds for monitored active connectors |

External provider availability must be measured separately from platform availability.

### 9.3 Error budget

For an SLO of 99.5%, the monthly error budget is 0.5% of eligible operations.

Error budgets should be used to:

- Prioritize reliability work.
- Identify unstable connectors.
- Restrict risky releases when reliability deteriorates.
- Trigger provider escalation.
- Evaluate retry and recovery strategies.

### 9.4 Measurement boundaries

The platform must distinguish:

1. Platform admission failures.
2. Authorization denials.
3. Credential failures.
4. Connector runtime failures.
5. Network failures.
6. External provider failures.
7. Business-level rejection by the external system.
8. Unknown external operation outcomes.

Authorization denials and expected business rejections should not automatically count as platform availability failures.

The SLI definition must explicitly specify which outcomes are included.

## 10. Alerting and incident management

### 10.1 Alert categories

| Category | Example |
|---|---|
| Availability | Connector success ratio drops |
| Latency | External operation latency increases |
| Capacity | Worker queue age grows |
| Security | Repeated unauthorized tool invocation |
| Credential | Token refresh failures |
| Network | Egress connection failures |
| Reliability | Retry storm or circuit breaker open |
| Data integrity | Unknown external operation outcome |
| Governance | Certification expires |
| Cost | Unexpected provider usage increase |

### 10.2 Initial alert conditions

Examples of proposed alert conditions:

- Connector failure ratio exceeds its defined threshold for a sustained window.
- Worker queue age exceeds the connector's operational limit.
- Credential refresh repeatedly fails.
- A connector enters an unavailable state.
- A circuit breaker remains open beyond its expected recovery period.
- A hybrid worker misses its heartbeat threshold.
- An unexpected egress destination is blocked.
- A critical connector security finding is detected.
- Audit delivery falls behind its durability target.
- Integration cost increases abnormally.

Thresholds must be configurable by connector class and business criticality.

### 10.3 Alert severity

| Severity | Meaning |
|---|---|
| SEV-1 | Active compromise, major data exposure, or critical integration impact |
| SEV-2 | Major production integration failure |
| SEV-3 | Degraded service with workaround |
| SEV-4 | Informational or non-urgent condition |

### 10.4 Alert quality

Alerts must:

- Identify the affected connector and tenant scope where authorized.
- Include trace or incident correlation references.
- Provide a clear impact description.
- Include a runbook reference.
- Avoid leaking sensitive payloads.
- Support deduplication and grouping.
- Avoid repeated notifications for the same unresolved condition.

## 11. Integration resilience and observability

Observability must expose the behavior of resilience mechanisms.

Monitor:

- Retry attempts.
- Retry exhaustion.
- Circuit breaker transitions.
- Queue backlog.
- Dead-letter queue growth.
- Worker lease expiration.
- Job cancellation.
- Idempotency conflicts.
- Reconciliation requests.
- Unknown operation outcomes.
- Fallback decisions.

### 11.1 Retry monitoring

Every retry must be traceable to its original operation.

The system must distinguish between:

- Retry due to transient failure.
- Retry due to rate limiting.
- Retry due to worker failure.
- Retry due to explicit operator action.
- Reconciliation after an uncertain outcome.

Retries must not hide the original failure.

### 11.2 Circuit breaker monitoring

Expose:

- CLOSED, OPEN, and HALF_OPEN state.
- Last transition timestamp.
- Failure threshold.
- Recovery attempt count.
- Connector identifier.
- Provider destination.

Security and operations administrators should be able to inspect circuit breaker state without receiving access to credentials.

## 12. FinOps correlation

Integration operations contribute to platform cost.

The platform must correlate integration telemetry with cost and usage records.

### 12.1 Integration cost dimensions

Measure:

- Connector execution count.
- External API request count.
- Data transfer.
- Worker CPU and memory.
- Worker execution duration.
- Database query usage.
- Retry overhead.
- Provider-specific fees, where available.
- Hybrid worker infrastructure cost.

### 12.2 Attribution dimensions

Cost should be attributable to:

- Tenant.
- Project.
- User.
- Agent.
- Workflow.
- Execution.
- Connector.
- Tool.
- Environment.

### 12.3 Operational cost metrics

Examples:

- Cost per successful integration operation.
- Cost per connector.
- Cost per workflow.
- Retry overhead.
- Cost of failed executions.
- Cost of unused connector capacity.

Raw usage events and calculated costs must remain separate so that pricing changes do not rewrite historical usage.

## 13. Operational dashboards

### 13.1 Integration overview

Display:

- Total active connectors.
- Healthy and degraded connectors.
- Integration execution volume.
- Success and failure ratios.
- Average and percentile latency.
- Queue backlog.
- Active incidents.
- Security alerts.
- Integration cost.

### 13.2 Connector detail

Display:

- Connector metadata.
- Version and certification status.
- Current health.
- Operation volume.
- Error distribution.
- Latency percentiles.
- Authentication failures.
- Rate-limit events.
- Retry activity.
- Circuit breaker state.
- Cost.
- Recent audit events.

### 13.3 Integration trace explorer

Support filters for:

- Tenant.
- Workflow.
- Execution.
- Agent.
- Connector.
- Tool.
- Time range.
- Outcome.
- Error category.
- Authorization decision.

Users must only see traces they are authorized to access.

### 13.4 Security operations view

Display:

- Unauthorized tool attempts.
- Credential access denials.
- Connector suspensions.
- Webhook validation failures.
- Worker revocations.
- Egress policy violations.
- Critical findings.
- Recent privileged operations.

### 13.5 SLA and reliability view

Display:

- SLI values.
- SLO targets.
- Error budget remaining.
- Availability history.
- Incident periods.
- Connector comparison.
- Provider dependency status.

### 13.6 Cost and usage view

Display:

- Integration usage by connector.
- Cost by tenant and project.
- Cost per successful operation.
- Retry overhead.
- Provider request volume.
- Resource consumption.

## 14. Access control and privacy

Observability data can contain sensitive operational and business context.

Access must be controlled by role and tenant.

### 14.1 Access profiles

| Role | Access |
|---|---|
| Platform Operator | Platform-wide operational health |
| Tenant Administrator | Tenant-scoped connector health |
| Integration Owner | Assigned connector telemetry |
| Security Analyst | Security events and authorized audit evidence |
| Auditor | Read-only authorized audit records |
| Developer | Development and permitted diagnostic telemetry |
| FinOps Analyst | Aggregated usage and cost information |

### 14.2 Data protection controls

- Tenant-scoped queries.
- Role-based access.
- Sensitive-field redaction.
- Retention and deletion policies.
- Encryption in transit and at rest.
- Restricted raw payload access.
- Auditing of telemetry access.
- Separation of operational and audit data.
- Controlled export of diagnostic evidence.

Raw request and response payload capture must be disabled by default or limited to explicitly approved diagnostic scenarios with defined access and retention controls.

## 15. Failure handling

Observability systems can themselves fail.

The platform must define behavior for:

| Failure | Expected behavior |
|---|---|
| Trace backend unavailable | Buffer or drop non-mandatory telemetry according to policy; preserve execution safety |
| Metrics backend unavailable | Continue execution where safe; alert when monitoring is degraded |
| General logging unavailable | Use bounded local buffering and recovery |
| Audit store unavailable | Use durable audit outbox or fail closed for operations requiring synchronous audit durability |
| Collector overloaded | Apply backpressure, sampling, and bounded buffering |
| Sensitive-data redaction fails | Do not export unredacted sensitive data |
| Trace context missing | Generate internal trace context and record propagation gap |
| FinOps ingestion unavailable | Preserve raw usage events durably for later processing |

Telemetry sampling must never be used to discard mandatory audit events.

## 16. Retention and lifecycle

Retention must be defined separately for:

- Metrics.
- Traces.
- General logs.
- Security logs.
- Audit records.
- Usage events.
- Incident evidence.
- Diagnostic artifacts.

Retention periods must be configurable by environment, tenant requirements, data classification, and applicable obligations.

The platform must support:

- Retention policies.
- Secure deletion.
- Legal hold where applicable.
- Data residency requirements.
- Archive and retrieval.
- Access reviews.
- Backup expiry.

Audit retention must be managed independently from general observability retention.

## 17. Backend implementation structure

Proposed logical module structure:

```text
backend/src/agent_harness/
├── integrations/
│   └── observability/
│       ├── instrumentation.py
│       ├── tracing.py
│       ├── metrics.py
│       ├── logging.py
│       ├── health.py
│       ├── slo.py
│       ├── alerting.py
│       ├── correlation.py
│       └── dashboards.py
├── audit/
│   ├── events.py
│   ├── service.py
│   ├── repository.py
│   ├── outbox.py
│   └── retention.py
├── finops/
│   ├── usage_events.py
│   ├── attribution.py
│   └── integration_costs.py
└── observability/
    ├── collector.py
    ├── redaction.py
    ├── access_control.py
    └── retention.py
```

The integration domain should reuse shared platform observability and audit services instead of introducing independent competing implementations.

## 18. API design

Illustrative endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/integrations/observability/overview` | Integration overview |
| GET | `/integrations/connectors/{id}/health` | Connector health |
| GET | `/integrations/connectors/{id}/metrics` | Connector metrics |
| GET | `/integrations/connectors/{id}/operations` | Operation history |
| GET | `/integrations/connectors/{id}/incidents` | Connector incidents |
| GET | `/integrations/connectors/{id}/slo` | SLO status |
| GET | `/integrations/traces` | Search integration traces |
| GET | `/integrations/audit/events` | Search authorized audit events |
| GET | `/integrations/usage` | Integration usage |
| GET | `/integrations/costs` | Integration cost reporting |

All endpoints must enforce tenant isolation, authorization, pagination, and appropriate data filtering.

Trace and audit access must be audited where required by security policy.

## 19. Functional and technical requirements

| Requirement ID | Requirement | Priority |
|---|---|---|
| INT-008-001 | Instrument all integration execution boundaries | MUST |
| INT-008-002 | Propagate distributed trace context | MUST |
| INT-008-003 | Correlate integration operations with workflow and execution IDs | MUST |
| INT-008-004 | Capture connector and tool version metadata | MUST |
| INT-008-005 | Capture authorization decisions in traces and audit | MUST |
| INT-008-006 | Publish integration execution metrics | MUST |
| INT-008-007 | Publish connector health metrics | MUST |
| INT-008-008 | Publish security-related integration metrics | MUST |
| INT-008-009 | Use structured logging | MUST |
| INT-008-010 | Redact sensitive values before telemetry export | MUST |
| INT-008-011 | Maintain a separate authoritative audit service | MUST |
| INT-008-012 | Preserve mandatory audit events durably | MUST |
| INT-008-013 | Support connector health states | MUST |
| INT-008-014 | Support synthetic and passive health checks | SHOULD |
| INT-008-015 | Define connector-specific SLIs and SLOs | MUST |
| INT-008-016 | Distinguish platform failures from provider failures | MUST |
| INT-008-017 | Support error-budget monitoring | SHOULD |
| INT-008-018 | Support operational alerting | MUST |
| INT-008-019 | Monitor retry and circuit breaker behavior | MUST |
| INT-008-020 | Monitor queue backlog and worker health | MUST |
| INT-008-021 | Correlate integration usage with FinOps | MUST |
| INT-008-022 | Provide integration overview dashboards | MUST |
| INT-008-023 | Provide connector detail dashboards | MUST |
| INT-008-024 | Provide integration trace search | MUST |
| INT-008-025 | Enforce tenant-scoped observability access | MUST |
| INT-008-026 | Define telemetry retention policies | MUST |
| INT-008-027 | Support controlled diagnostic payload capture | SHOULD |
| INT-008-028 | Define safe behavior during observability outages | MUST |
| INT-008-029 | Monitor telemetry pipeline health | MUST |
| INT-008-030 | Audit access to sensitive observability data | MUST |

## 20. Implementation roadmap

### Phase 1 — Core observability

- OpenTelemetry instrumentation.
- Trace context propagation.
- Integration execution spans.
- Standard metrics.
- Structured logging.
- Secret redaction.
- Connector health states.
- Authoritative audit events.
- Basic operations dashboard.

### Phase 2 — Operational intelligence

- Connector-specific SLOs.
- Alerting and incident integration.
- Queue and worker monitoring.
- Retry and circuit breaker monitoring.
- Integration trace explorer.
- Tenant-scoped audit search.
- Usage and cost attribution.

### Phase 3 — Enterprise operations

- Advanced reliability reporting.
- Error-budget automation.
- Connector anomaly detection.
- Provider dependency analysis.
- Advanced security analytics.
- Automated governance reporting.
- Cross-region operational visibility where supported.

## 21. Definition of Done

- [ ] Integration execution is instrumented end to end.
- [ ] Trace context is propagated across asynchronous boundaries.
- [ ] Standard integration attributes are available.
- [ ] Execution, health, and security metrics are published.
- [ ] Structured logs are implemented.
- [ ] Secret redaction is tested.
- [ ] Audit events are independently persisted.
- [ ] Mandatory audit durability is validated.
- [ ] Connector health model is implemented.
- [ ] Connector SLOs are defined.
- [ ] Platform and provider failures are distinguishable.
- [ ] Retry and circuit breaker behavior is observable.
- [ ] Integration cost is attributable.
- [ ] Operational dashboards are available.
- [ ] Trace and audit access is tenant-scoped.
- [ ] Retention policies are implemented.
- [ ] Observability outage behavior is tested.
- [ ] Security and operational acceptance tests pass.

## 22. Open architecture decisions

| ADR | Decision | Recommendation |
|---|---|---|
| ADR-INT-008-01 | Trace standard | OpenTelemetry and W3C Trace Context |
| ADR-INT-008-02 | Trace backend | Select based on deployment and operational requirements |
| ADR-INT-008-03 | Metrics backend | Prometheus-compatible or managed equivalent |
| ADR-INT-008-04 | Audit persistence | Separate restricted, tamper-evident audit store |
| ADR-INT-008-05 | Telemetry sampling | Tail-based or policy-aware sampling for diagnostic traces |
| ADR-INT-008-06 | Payload capture | Disabled by default, controlled diagnostic exception |
| ADR-INT-008-07 | SLO ownership | Platform-defined baseline with connector-specific targets |
| ADR-INT-008-08 | Alert management | Central alerting and incident management integration |
| ADR-INT-008-09 | Audit durability | Transactional outbox or equivalent durable delivery |
| ADR-INT-008-10 | Observability access | RBAC and tenant-scoped ABAC |

## 23. Final architecture decisions

The proposed baseline is:

1. OpenTelemetry is the standard instrumentation model.
2. Integration operations participate in distributed workflow traces.
3. Every operation has stable correlation identifiers.
4. Operational telemetry and authoritative audit records are separate.
5. Mandatory audit events are durably preserved.
6. Sensitive information is redacted before telemetry export.
7. Connector health is measured using both passive and controlled active signals.
8. SLOs distinguish platform performance from external provider availability.
9. Retry, circuit breaker, and reconciliation behavior is observable.
10. Integration usage is correlated with FinOps.
11. Observability access is tenant-scoped and role-controlled.
12. Observability outages must not bypass security or compromise external operation safety.

## 24. Conclusion

Enterprise integration observability must provide a complete operational view of how agents interact with external business systems.

The platform must be able to reconstruct an operation's execution path, understand its authorization context, identify the responsible connector and worker, measure performance and cost, and preserve the evidence needed for security and operational investigations.

**Every enterprise integration operation must be observable, attributable, measurable, and auditable without exposing the secrets or sensitive business data it processes.**
