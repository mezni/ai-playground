# Platform Monitoring, Alerting & Operational Dashboards

**Document ID:** DOC-78  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Platform Operations & Observability  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the monitoring, alerting, and operational dashboard architecture for the Agent Harness.

The platform executes asynchronous, distributed, multi-agent workflows that depend on external services, LLM providers, enterprise integrations, persistent storage, and message brokers.

Monitoring must provide visibility into:

- Platform availability.
- API performance.
- Workflow execution.
- Agent behavior.
- LLM provider performance.
- Tool and integration operations.
- Queue health.
- Resource utilization.
- Security and policy enforcement.
- Evaluation quality.
- Cost and resource consumption.
- Tenant-level service health.

The objectives are to:

1. Establish a unified monitoring architecture.
2. Define standard metrics and telemetry.
3. Establish actionable alerting.
4. Define operational dashboards.
5. Monitor agent and workflow execution health.
6. Detect abnormal cost and usage patterns.
7. Support tenant-aware operational visibility.
8. Integrate monitoring with incident management.
9. Prevent sensitive information from leaking through telemetry.
10. Establish monitoring ownership and operational standards.

## 2. Monitoring Principles

| Principle | Description |
|---|---|
| End-to-end visibility | Monitor complete business executions, not only infrastructure. |
| Correlation | Connect metrics, logs, traces, executions, and audit records. |
| Actionable alerts | Alerts must indicate impact and recommended response. |
| Tenant awareness | Support tenant-level health and usage visibility without cross-tenant disclosure. |
| Security by design | Telemetry must be sanitized and access-controlled. |
| Low overhead | Instrumentation must not materially degrade execution. |
| Consistent instrumentation | Use common naming and semantic conventions. |
| Measurable reliability | Use SLIs and SLOs to evaluate service quality. |
| AI-specific observability | Monitor tokens, model calls, tool calls, agent loops, and evaluation outcomes. |
| Operational ownership | Every critical alert must have an owner and runbook. |

## 3. Monitoring Architecture

The monitoring architecture uses OpenTelemetry as the instrumentation standard.

```mermaid
flowchart TB
    subgraph SOURCES["Telemetry Sources"]
        API["FastAPI Services"]
        AGENT["Agent Runtime"]
        WORKFLOW["Workflow Engine"]
        TOOL["Tool Execution Gateway"]
        LLM["LLM Gateway"]
        INTEGRATION["Integration Workers"]
        DB["Databases and Broker"]
        INFRA["Infrastructure"]
        FRONTEND["React Frontend"]
    end

    subgraph COLLECTION["Collection and Processing"]
        SDK["OpenTelemetry SDKs"]
        COLLECTOR["OpenTelemetry Collector"]
        PROCESSOR["Processors and Redaction"]
        ROUTER["Telemetry Routing"]
    end

    subgraph BACKENDS["Observability Backends"]
        METRICS["Metrics Backend"]
        LOGS["Log Backend"]
        TRACES["Trace Backend"]
        AUDIT["Audit Store"]
    end

    subgraph OPERATIONS["Operational Capabilities"]
        ALERT["Alert Manager"]
        DASH["Operational Dashboards"]
        TRACEUI["Trace Explorer"]
        INCIDENT["Incident Management"]
        FINOPS["Cost and Usage Analytics"]
    end

    SOURCES --> SDK
    SDK --> COLLECTOR
    COLLECTOR --> PROCESSOR
    PROCESSOR --> ROUTER

    ROUTER --> METRICS
    ROUTER --> LOGS
    ROUTER --> TRACES

    AUDIT --> DASH
    METRICS --> ALERT
    LOGS --> ALERT
    TRACES --> TRACEUI

    METRICS --> DASH
    LOGS --> DASH
    TRACES --> DASH
    ALERT --> INCIDENT
    METRICS --> FINOPS
```

The architecture separates:

- Instrumentation.
- Collection.
- Processing and redaction.
- Storage.
- Alerting.
- Visualization.
- Incident response.

Audit records are a separate governed capability. Operational telemetry must not replace the authoritative audit trail.

## 4. Telemetry Types

### 4.1 Metrics

Metrics represent numerical measurements over time.

Examples:

- Request count.
- Error rate.
- Request latency.
- Workflow success rate.
- Queue depth.
- Worker utilization.
- LLM token usage.
- Cost per execution.
- Tool failure rate.

### 4.2 Logs

Logs describe discrete events.

Examples:

- Execution started.
- Agent invocation failed.
- Tool authorization denied.
- Workflow transitioned.
- Model provider timed out.
- Configuration activated.
- Worker restarted.

Logs must be structured and correlated with execution and trace identifiers.

### 4.3 Traces

Traces represent distributed execution paths.

Examples:

- API request.
- Workflow orchestration.
- Agent invocation.
- LLM request.
- Retrieval operation.
- Tool call.
- Human approval.
- External integration request.

Trace context must propagate across asynchronous boundaries using message metadata and explicit correlation.

### 4.4 Audit Records

Audit records capture security-sensitive and business-significant actions.

Examples:

- Permission changes.
- Agent definition publication.
- Policy modification.
- Approval decision.
- Production configuration activation.
- Sensitive tool execution.

Audit records must use the dedicated audit architecture and retention controls.

## 5. Standard Telemetry Attributes

Telemetry should use a consistent set of attributes.

| Attribute | Description |
|---|---|
| `timestamp` | Event time |
| `environment` | Development, test, staging, production |
| `service.name` | Service identifier |
| `service.version` | Deployed version |
| `tenant.id` | Tenant identifier, subject to access controls |
| `user.id` | Pseudonymous user identifier where needed |
| `execution.id` | Execution identifier |
| `workflow.id` | Workflow identifier |
| `agent.id` | Agent identifier |
| `agent.version` | Agent definition version |
| `trace.id` | Distributed trace identifier |
| `span.id` | Span identifier |
| `operation.type` | API, agent, LLM, tool, retrieval, approval |
| `status` | Operation outcome |
| `provider` | LLM or integration provider |
| `model` | Model identifier |
| `error.type` | Normalized error category |

Avoid unbounded metric labels such as raw prompts, arbitrary user input, full resource paths, and unique execution IDs.

High-cardinality identifiers belong in logs and traces when justified, not in ordinary metric dimensions.

## 6. Platform Health Metrics

### 6.1 API Metrics

| Metric | Description |
|---|---|
| `http_requests_total` | Total HTTP requests |
| `http_request_duration_seconds` | Request latency |
| `http_requests_errors_total` | Failed requests |
| `http_active_requests` | Active requests |
| `http_rate_limited_total` | Rate-limited requests |

### 6.2 Database Metrics

- Connection utilization.
- Query latency.
- Transaction failures.
- Lock contention.
- Replication lag.
- Database storage utilization.
- Slow queries.
- Connection pool saturation.

### 6.3 Message Broker Metrics

- Queue depth.
- Oldest message age.
- Consumer lag.
- Message processing rate.
- Retry count.
- Dead-letter queue size.
- Message delivery failures.

### 6.4 Worker Metrics

- Active workers.
- Available workers.
- CPU utilization.
- Memory utilization.
- Worker restart count.
- Task processing duration.
- Task failure rate.
- Worker saturation.

### 6.5 Storage Metrics

- Database growth.
- Object storage usage.
- Artifact upload/download failures.
- Index size.
- Backup freshness.
- Backup verification status.
- Storage operation latency.

## 7. Agent and Workflow Monitoring

Traditional infrastructure metrics are insufficient for agent execution.

The platform must expose AI-specific metrics.

### 7.1 Workflow Metrics

| Metric | Description |
|---|---|
| `workflow_executions_total` | Total workflow executions |
| `workflow_success_total` | Successful executions |
| `workflow_failure_total` | Failed executions |
| `workflow_duration_seconds` | End-to-end duration |
| `workflow_active` | Currently running workflows |
| `workflow_waiting_approval` | Workflows awaiting approval |
| `workflow_retry_total` | Workflow retries |
| `workflow_recovery_total` | Recovered executions |

### 7.2 Agent Metrics

- Agent invocation count.
- Agent success and failure rate.
- Agent execution duration.
- Number of iterations.
- Number of tool calls.
- Delegation count.
- Model calls per execution.
- Agent timeout count.
- Output validation failures.
- Agent policy denials.

### 7.3 Workflow State Monitoring

The platform must monitor time spent in important states.

Examples:

- Queued.
- Running.
- Waiting for approval.
- Waiting for external integration.
- Retrying.
- Recovering.
- Completed.
- Failed.

Detect executions that remain in a state beyond an approved threshold.

An execution waiting for human approval is not necessarily stuck. Its timeout and escalation policy must be evaluated separately.

## 8. LLM Gateway Monitoring

The LLM Gateway is a critical dependency and requires dedicated observability.

Metrics include:

| Metric | Description |
|---|---|
| `llm_requests_total` | Model requests |
| `llm_request_duration_seconds` | Model request latency |
| `llm_request_errors_total` | Model request failures |
| `llm_input_tokens_total` | Input tokens |
| `llm_output_tokens_total` | Output tokens |
| `llm_cached_tokens_total` | Cached tokens where available |
| `llm_rate_limit_total` | Provider rate limits |
| `llm_timeout_total` | Request timeouts |
| `llm_cost_estimated_total` | Estimated model cost |

Additional dimensions:

- Provider.
- Model.
- Model profile.
- Tenant.
- Agent.
- Workflow.
- Execution.
- Region, where relevant.

Do not place prompts, credentials, or unrestricted model outputs into metric labels.

### 8.1 Provider Health

Monitor:

- Availability.
- Latency.
- Rate limits.
- Error categories.
- Capacity limits.
- Provider status.
- Cost changes.
- Model-specific degradation.

Fallback routing must respect approved model profiles, tenant policies, data classification, and evaluation constraints.

A successful fallback must still be visible in execution telemetry.

## 9. Tool and Integration Monitoring

The Tool Execution Gateway and Enterprise Integration Layer require dedicated metrics.

Monitor:

- Tool invocation count.
- Tool latency.
- Tool failure rate.
- Authorization denial count.
- Argument validation failures.
- Connector availability.
- External API rate limits.
- Authentication failures.
- Credential rotation failures.
- Retry count.
- Idempotency conflicts.
- Unknown external operation outcomes.

High-risk operations must also be traceable through their authorization and approval evidence.

A high rate of authorization denials may indicate an attack, incorrect configuration, or an integration defect.

## 10. Guardrails and Security Monitoring

Security monitoring must detect:

- Unauthorized tool access attempts.
- Policy violations.
- Prompt injection detections.
- Sensitive data exposure indicators.
- Tenant isolation violations.
- Authentication anomalies.
- Excessive privilege use.
- Repeated approval failures.
- Administrative configuration changes.
- Secret access anomalies.
- Suspicious integration behavior.

Security events must be routed to the appropriate security monitoring and incident response systems.

Sensitive information must be minimized in telemetry.

A security alert must not expose the protected content that triggered it.

## 11. Evaluation and Quality Monitoring

The platform must distinguish execution success from business-task quality.

A workflow can complete successfully at the infrastructure level while producing an incorrect or incomplete result.

Monitor:

- Evaluation pass rate.
- Output schema compliance.
- Groundedness.
- Retrieval quality.
- Tool selection quality.
- Workflow completion quality.
- Human correction rate.
- Regression rate.
- Guardrail violation rate.
- Quality by agent and version.

Evaluation metrics must retain their dataset, evaluator, and configuration versions.

Critical security failures must remain independent hard gates. A high aggregate quality score must never compensate for a critical policy violation.

## 12. Cost and FinOps Monitoring

Cost monitoring must be connected to execution observability.

Track:

- Estimated cost per execution.
- Cost per successful execution.
- Token usage by model.
- Cost by tenant.
- Cost by project.
- Cost by agent.
- Cost by workflow.
- Infrastructure cost allocation.
- Retry-related cost.
- Budget utilization.
- Forecast versus actual cost.

Detect:

- Unexpected cost spikes.
- Excessive agent iterations.
- Abnormal model usage.
- Repeated failed expensive executions.
- Budget threshold violations.
- Unusual tenant consumption.

Estimated provider costs and reconciled invoice amounts must remain distinguishable.

## 13. Frontend Monitoring

The React frontend must provide operational telemetry for:

- Page-load performance.
- API latency.
- Client-side errors.
- Failed requests.
- Authentication failures.
- SSE connection failures.
- Event delivery gaps.
- User-visible execution status.

Frontend telemetry must not capture sensitive form values, access tokens, private documents, or prompts by default.

Use an approved browser instrumentation approach with privacy controls.

## 14. Alerting Architecture

```mermaid id="qzq5rm"
flowchart TB
    METRICS["Metrics"]
    LOGS["Logs"]
    TRACES["Traces"]
    RULES["Alert Rules"]
    GROUP["Alert Grouping and Deduplication"]
    ROUTE["Alert Routing"]
    NOTIFY["Notification Channels"]
    INCIDENT["Incident Management"]
    RUNBOOK["Operational Runbooks"]
    RESPOND["Operator Response"]

    METRICS --> RULES
    LOGS --> RULES
    TRACES --> RULES
    RULES --> GROUP
    GROUP --> ROUTE
    ROUTE --> NOTIFY
    ROUTE --> INCIDENT
    INCIDENT --> RUNBOOK
    RUNBOOK --> RESPOND
```

Alerting must support:

- Threshold-based alerts.
- Rate-of-change alerts.
- Anomaly detection where justified.
- SLO and error-budget alerts.
- Security-event alerts.
- Cost and quota alerts.
- Missing telemetry alerts.

### 14.1 Alert Severity

| Severity | Meaning | Response |
|---|---|---|
| SEV-1 | Critical platform outage, confirmed major security incident, or severe tenant isolation impact | Immediate response |
| SEV-2 | Major service degradation or critical capability unavailable | Urgent response |
| SEV-3 | Limited degradation or recoverable operational issue | Normal operational response |
| SEV-4 | Informational or low-impact condition | Scheduled review |

Severity is based on business and security impact, not solely technical error count.

### 14.2 Alert Quality

Every production alert should contain:

- Alert name.
- Severity.
- Affected service.
- Environment.
- Impact description.
- Triggering condition.
- First detected timestamp.
- Relevant dashboard.
- Relevant trace or log reference.
- Suggested response.
- Runbook reference.
- Responsible team.

Avoid alerts that cannot lead to a clear operational action.

## 15. Initial Alert Catalogue

Thresholds below are examples. They must be calibrated using baseline measurements and approved SLOs.

| Alert | Example Trigger | Severity |
|---|---|---|
| API availability | Error budget burn or sustained availability drop | SEV-1/2 |
| API latency | p95 above approved target | SEV-3 |
| Database unavailable | Connection failure across critical services | SEV-1 |
| Database saturation | Sustained connection or resource exhaustion | SEV-2 |
| Broker queue age | Oldest message exceeds processing objective | SEV-2 |
| DLQ growth | Sustained increase in dead-letter messages | SEV-3 |
| Worker saturation | No available workers and queue growing | SEV-2 |
| Workflow failure spike | Failure rate above baseline | SEV-2/3 |
| Stuck execution | State duration exceeds policy | SEV-3 |
| LLM provider outage | Sustained provider failures | SEV-2 |
| LLM rate limiting | Sustained rate-limit errors | SEV-3 |
| Connector outage | Critical integration unavailable | SEV-2 |
| Unauthorized operation attempts | Suspicious or repeated denials | SEV-2/3 |
| Budget exhaustion | Tenant or workflow hard limit reached | SEV-3 |
| Cost anomaly | Unusual consumption increase | SEV-2/3 |
| Backup failure | Required backup missing or invalid | SEV-2 |
| Telemetry pipeline failure | Loss of critical monitoring signals | SEV-2 |
| Certificate expiration | Certificate approaching expiry | SEV-3 |
| Disk capacity | Approaching exhaustion | SEV-2/3 |

Alert thresholds must account for traffic volume, duration, and service criticality to avoid noise.

## 16. SLI and SLO Integration

Monitoring must support service-level indicators and objectives.

Examples:

| Service | SLI | Proposed SLO |
|---|---|---|
| API | Successful valid requests | 99.9% |
| Execution submission | Accepted submissions | 99.9% |
| Workflow engine | Durable execution processing | 99.5% |
| Event delivery | Expected events delivered | 99.5% |
| LLM Gateway | Gateway availability | 99.5% |
| Integration Layer | Successful eligible requests | Service-specific |
| Artifact storage | Successful authorized operations | 99.9% |

These are initial proposals and require workload validation.

SLOs must define:

- Measurement window.
- Eligible requests.
- Excluded conditions.
- Error budget.
- Alert thresholds.
- Service ownership.

A workflow's end-to-end completion time should not be treated as an API availability SLI. External model latency, human approval, and business processing time require separate measurement.

## 17. Operational Dashboards

The platform should provide several focused dashboards rather than one overloaded dashboard.

### 17.1 Executive Platform Overview

Audience: Platform leadership.

Displays:

- Overall service health.
- Active tenants.
- Active executions.
- Workflow success rate.
- Major incidents.
- Capacity status.
- Cost trends.
- Quality trends.

### 17.2 SRE Operations Dashboard

Audience: SRE and operations.

Displays:

- API availability and latency.
- Service errors.
- Worker health.
- Broker health.
- Database health.
- Storage health.
- SLO and error-budget status.
- Backup freshness.
- Active alerts.

### 17.3 Agent and Workflow Dashboard

Audience: Agent owners and workflow operators.

Displays:

- Active executions.
- Execution state distribution.
- Success and failure rates.
- Execution duration.
- Agent iteration counts.
- Tool calls.
- Approval queues.
- Retry and recovery rates.
- Failed execution details.

### 17.4 LLM Gateway Dashboard

Audience: AI platform team.

Displays:

- Provider health.
- Model usage.
- Request latency.
- Token consumption.
- Error rates.
- Rate-limit events.
- Model fallback activity.
- Estimated cost.

### 17.5 Integration Dashboard

Audience: Integration administrators.

Displays:

- Connector health.
- Tool request volume.
- Integration latency.
- Authorization denials.
- Rate limits.
- Authentication failures.
- Connector queue depth.
- Failed external operations.

### 17.6 Security Dashboard

Audience: Security and governance teams.

Displays:

- Policy denials.
- Suspicious activity.
- Sensitive data protection events.
- Tenant isolation alerts.
- Privileged actions.
- Guardrail events.
- Approval anomalies.
- Security incident status.

### 17.7 FinOps Dashboard

Audience: FinOps and tenant administrators.

Displays:

- Estimated and reconciled costs.
- Usage by model.
- Cost per execution.
- Cost by tenant and project.
- Budget utilization.
- Cost anomalies.
- Optimization opportunities.

### 17.8 Evaluation Dashboard

Audience: AI quality and governance teams.

Displays:

- Evaluation pass rates.
- Quality by agent version.
- Regression results.
- Security evaluation results.
- Dataset coverage.
- Drift indicators.
- Candidate release comparisons.

## 18. Tenant-Aware Monitoring

The platform must provide tenant-level monitoring while protecting tenant isolation.

Tenant administrators may see authorized information about their own:

- Execution volume.
- Workflow health.
- Usage.
- Cost.
- Errors.
- Budgets.
- Evaluation results.

Platform operators may require aggregated cross-tenant operational metrics.

Requirements:

- Tenant identity derived from trusted authorization context.
- Resource-level authorization for detailed views.
- No cross-tenant access through arbitrary dashboard filters.
- Sensitive data minimized in aggregated views.
- Tenant-specific retention and access policies.
- Audit access to sensitive operational details.

High-cardinality tenant identifiers must be handled carefully in metrics infrastructure.

## 19. Monitoring Data Security

Telemetry can contain sensitive information and must be protected.

Controls:

- Redact credentials and access tokens.
- Avoid capturing raw prompts by default.
- Avoid capturing full tool arguments when they contain sensitive data.
- Apply PII and data-classification policies.
- Restrict trace and log access.
- Encrypt telemetry stores.
- Define retention periods.
- Audit sensitive telemetry access.
- Isolate tenant data.
- Protect telemetry export pipelines.

Monitoring must not become an uncontrolled secondary data repository.

## 20. Technology Baseline

| Capability | Initial Technology Direction |
|---|---|
| Instrumentation | OpenTelemetry SDK |
| Collector | OpenTelemetry Collector |
| Metrics | Prometheus-compatible backend |
| Dashboards | Grafana or equivalent |
| Logs | Loki or enterprise log platform |
| Traces | Tempo, Jaeger, or enterprise tracing platform |
| Frontend telemetry | OpenTelemetry-compatible browser instrumentation |
| Alerting | Alertmanager or managed alert service |
| Incident management | Enterprise incident-management integration |

Technology selection must account for deployment model, retention, data residency, security, operating cost, and existing enterprise standards.

Avoid introducing multiple observability platforms that collect the same signals without a clear operational reason.

## 21. Monitoring Requirements

| ID | Requirement | Priority |
|---|---|---|
| MON-001 | Standardize telemetry instrumentation. | Must |
| MON-002 | Collect platform metrics. | Must |
| MON-003 | Collect structured application logs. | Must |
| MON-004 | Support distributed tracing. | Must |
| MON-005 | Correlate traces, logs, metrics, and executions. | Must |
| MON-006 | Monitor API health and latency. | Must |
| MON-007 | Monitor database health. | Must |
| MON-008 | Monitor broker health and queue age. | Must |
| MON-009 | Monitor worker utilization. | Must |
| MON-010 | Monitor workflow success and failure. | Must |
| MON-011 | Monitor agent invocation behavior. | Must |
| MON-012 | Monitor LLM usage and provider health. | Must |
| MON-013 | Monitor tool and connector operations. | Must |
| MON-014 | Monitor guardrail and policy events. | Must |
| MON-015 | Monitor evaluation quality. | Should |
| MON-016 | Monitor cost and usage. | Must |
| MON-017 | Support alert severity levels. | Must |
| MON-018 | Support alert routing and deduplication. | Must |
| MON-019 | Associate alerts with runbooks. | Must |
| MON-020 | Provide SRE dashboards. | Must |
| MON-021 | Provide agent and workflow dashboards. | Must |
| MON-022 | Provide LLM Gateway dashboards. | Must |
| MON-023 | Provide integration dashboards. | Should |
| MON-024 | Provide security dashboards. | Must |
| MON-025 | Provide FinOps dashboards. | Must |
| MON-026 | Support tenant-aware visibility. | Must |
| MON-027 | Enforce telemetry redaction. | Must |
| MON-028 | Define telemetry retention. | Must |
| MON-029 | Detect missing telemetry. | Must |
| MON-030 | Integrate alerts with incident management. | Must |
| MON-031 | Support SLI and SLO measurement. | Must |
| MON-032 | Monitor backup and recovery health. | Must |
| MON-033 | Monitor frontend errors and performance. | Should |
| MON-034 | Protect audit records independently from operational telemetry. | Must |
| MON-035 | Control metric cardinality. | Must |

## 22. Implementation Roadmap

### Phase 1 — Foundation

- Adopt OpenTelemetry.
- Instrument FastAPI services.
- Instrument workers.
- Establish metrics, logs, and trace storage.
- Introduce standard correlation identifiers.
- Implement basic dashboards.

### Phase 2 — Execution Observability

- Instrument agent runtime.
- Instrument workflow engine.
- Instrument LLM Gateway.
- Instrument Tool Execution Gateway.
- Add execution trace exploration.
- Monitor workflow state transitions.

### Phase 3 — Alerting and SRE

- Define initial SLIs and SLOs.
- Implement alert rules.
- Establish severity and routing.
- Link alerts to runbooks.
- Introduce SRE dashboards.
- Test alert delivery and incident escalation.

### Phase 4 — AI and Business Monitoring

- Add agent quality metrics.
- Integrate evaluation results.
- Integrate FinOps usage.
- Monitor guardrail events.
- Add tenant operational dashboards.

### Phase 5 — Advanced Monitoring

- Anomaly detection.
- Predictive capacity alerts.
- Cost anomaly detection.
- Advanced execution health analysis.
- Automated operational recommendations.

Automated remediation must be separately authorized and tested. Monitoring systems must not autonomously perform high-risk administrative actions.

## 23. Definition of Done

Monitoring is production-ready when:

- Critical services emit standardized telemetry.
- Distributed traces cover end-to-end executions.
- Metrics, logs, and traces are correlated.
- Sensitive telemetry is redacted.
- Critical infrastructure and application alerts are configured.
- Alerts have owners and runbooks.
- SLOs are measurable.
- Agent and workflow health is visible.
- LLM and integration dependencies are monitored.
- Cost and quality metrics are integrated.
- Tenant access restrictions are enforced.
- Dashboard access is audited where required.
- Alert routing has been tested.
- Monitoring pipeline failures are detectable.

## 24. Open Decisions

| Decision | Status |
|---|---|
| Metrics backend | To select |
| Logs backend | To select |
| Trace backend | To select |
| Dashboard platform | To select |
| Alert-management integration | To select |
| Telemetry retention periods | Governance decision |
| Trace sampling strategy | To define |
| Browser instrumentation | To select |
| Tenant dashboard permissions | To define |
| Initial SLO targets | Business and SRE approval |
| Cost anomaly thresholds | FinOps approval |
| Security alert routing | Security approval |
| Cross-region telemetry storage | Deployment decision |

---

## 25. Architecture Decision

The Agent Harness will adopt OpenTelemetry as its standard instrumentation model and provide centralized collection, processing, and correlation of metrics, logs, and traces.

Monitoring will cover infrastructure, APIs, workflows, agents, LLM providers, tools, integrations, security, evaluation, and cost.

Operational dashboards will be separated by audience and responsibility. Tenant-level visibility will be enforced through the platform authorization model.

Audit records remain a separate, protected source of evidence.

**The platform will measure not only whether an agent execution completed, but also whether it was reliable, authorized, secure, cost-effective, and successful against its intended quality criteria.**
