# Agent Harness Frontend Observability, Monitoring & Operational Dashboard Implementation

**Document ID:** DOC-109  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Observability

---

# 1. Purpose

This document defines the frontend implementation strategy for observability and operational monitoring in Agent Harness.

The frontend must provide visibility into:

- Platform health.
- Agent execution.
- Workflow execution.
- LLM calls.
- Tool invocations.
- Integration activity.
- Execution traces.
- Agent decisions and routing.
- Human approvals.
- Guardrail and policy decisions.
- Errors and retries.
- Resource consumption.
- Token usage and cost.
- Evaluation results.
- Operational incidents.

The objective is to enable developers, architects, operators, security administrators, and business users to understand what is happening across the platform and investigate failures efficiently.

# 2. Observability Principles

The frontend must follow these principles:

1. Every execution must be traceable.
2. Every important operation must have a correlation identifier.
3. Execution state must come from authoritative backend APIs.
4. Real-time events improve responsiveness but are not the source of truth.
5. Operational metrics must be distinguishable from business outcomes.
6. Explainability must use observable evidence and structured decision records.
7. Sensitive information must be protected.
8. Tenant isolation must apply to all monitoring data.
9. Different user roles must receive appropriate levels of diagnostic detail.
10. Cost and usage information must be correlated with executions.
11. Monitoring must support both real-time and historical investigation.
12. Frontend monitoring must not become a replacement for backend observability infrastructure.

# 3. Observability Architecture

The frontend consumes observability information from dedicated backend APIs.

```mermaid
flowchart TB
    subgraph FE["Frontend"]
        DASH["Operational Dashboard"]
        EXEC["Execution Monitor"]
        TRACE["Trace Explorer"]
        MET["Metrics Explorer"]
        ALERT["Alerts and Incidents"]
        FIN["FinOps Views"]
    end

    subgraph CP["Control Plane APIs"]
        API["Observability API"]
        EXECAPI["Execution API"]
        COSTAPI["FinOps API"]
        AUDITAPI["Audit API"]
    end

    subgraph OBS["Observability Platform"]
        OTEL["OpenTelemetry Collector"]
        TRACE_STORE["Trace Storage"]
        METRIC_STORE["Metrics Storage"]
        LOG_STORE["Log Storage"]
        EVENT_STORE["Execution Events"]
    end

    subgraph EP["Execution Plane"]
        WORKERS["Agent and Workflow Workers"]
        LLM["LLM Gateway"]
        TOOLS["Tool Execution Gateway"]
        INTEGRATION["Integration Layer"]
    end

    WORKERS --> OTEL
    LLM --> OTEL
    TOOLS --> OTEL
    INTEGRATION --> OTEL

    OTEL --> TRACE_STORE
    OTEL --> METRIC_STORE
    OTEL --> LOG_STORE

    WORKERS --> EVENT_STORE

    DASH --> API
    EXEC --> EXECAPI
    TRACE --> API
    MET --> API
    ALERT --> API
    FIN --> COSTAPI

    API --> TRACE_STORE
    API --> METRIC_STORE
    API --> LOG_STORE
    API --> EVENT_STORE

    AUDITAPI --> LOG_STORE
```

The frontend must not query internal observability databases directly.

The backend exposes authorized, tenant-scoped APIs and aggregates information where necessary.

# 4. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/observability/
├── api/
│   ├── observability-api.ts
│   ├── execution-api.ts
│   ├── trace-api.ts
│   ├── metrics-api.ts
│   └── alerts-api.ts
├── components/
│   ├── execution-timeline.tsx
│   ├── trace-tree.tsx
│   ├── span-details.tsx
│   ├── metric-chart.tsx
│   ├── service-health-card.tsx
│   ├── event-stream.tsx
│   ├── error-summary.tsx
│   └── cost-summary.tsx
├── hooks/
│   ├── use-executions.ts
│   ├── use-traces.ts
│   ├── use-metrics.ts
│   ├── use-alerts.ts
│   └── use-service-health.ts
├── pages/
│   ├── observability-dashboard-page.tsx
│   ├── execution-monitor-page.tsx
│   ├── trace-explorer-page.tsx
│   ├── metrics-explorer-page.tsx
│   ├── service-health-page.tsx
│   └── alerts-page.tsx
├── stores/
│   └── observability-ui-store.ts
├── types/
│   ├── execution.types.ts
│   ├── trace.types.ts
│   ├── metric.types.ts
│   └── alert.types.ts
└── utils/
    ├── trace-formatters.ts
    └── metric-formatters.ts
```

# 5. Main Observability Screens

The frontend will provide the following screens:

| Screen | Purpose | Primary users |
|---|---|---|
| Operational Dashboard | Platform and tenant overview | Operators, administrators |
| Execution Monitor | Live and historical execution status | Developers, operators |
| Execution Details | Individual execution investigation | Developers, architects |
| Trace Explorer | Distributed trace investigation | Developers, operators |
| Metrics Explorer | Historical and real-time metrics | Operators |
| Service Health | Dependency and service status | Operators |
| Alerts & Incidents | Operational issue management | Operators, administrators |
| Agent Performance | Agent reliability and usage | Architects, developers |
| Workflow Performance | Workflow-level analysis | Architects, developers |

Access must be permission-controlled.

# 6. Operational Dashboard

The dashboard provides a high-level operational overview.

## 6.1 Dashboard sections

### Platform health

Display:

- API availability.
- Workflow worker health.
- Agent worker health.
- Integration worker health.
- Message broker status.
- Database status.
- Redis status.
- LLM Gateway status.
- Object storage status.
- Observability pipeline status.

### Execution metrics

Display:

- Total executions.
- Running executions.
- Completed executions.
- Failed executions.
- Cancelled executions.
- Pending executions.
- Execution success rate.
- Average execution duration.
- P95 execution duration.

### Usage metrics

Display:

- LLM requests.
- Input tokens.
- Output tokens.
- Tool calls.
- Integration requests.
- Total estimated cost.
- Cost per successful execution.

### Operational issues

Display:

- Active alerts.
- Failed executions.
- Stuck executions.
- Queue backlog.
- Repeated integration failures.
- Provider availability issues.

## 6.2 Dashboard filters

Support:

- Time range.
- Tenant.
- Project.
- Agent.
- Workflow.
- Execution status.
- Model provider.
- Environment.

Filters must respect the user's authorized scope.

## 6.3 Dashboard layout

```text
----------------------------------------------------
Agent Harness - Operational Dashboard
----------------------------------------------------
Time Range | Tenant | Project | Environment
----------------------------------------------------
Platform Health
[API] [Workers] [Database] [Broker] [LLM Gateway]
----------------------------------------------------
Execution Overview
[Total] [Running] [Completed] [Failed]
----------------------------------------------------
Execution Trends          Cost Trends
[Chart]                   [Chart]
----------------------------------------------------
Agent Performance         Workflow Performance
[Table]                   [Table]
----------------------------------------------------
Active Alerts
[Alert Table]
----------------------------------------------------
Recent Failed Executions
[Execution Table]
----------------------------------------------------
```

# 7. Execution Monitor

The execution monitor is one of the most important screens.

It must support live monitoring and historical investigation.

## 7.1 Execution list

Recommended columns:

| Column | Description |
|---|---|
| Execution ID | Unique execution identifier |
| Workflow | Workflow name |
| Initiated by | User or system identity |
| Status | Current state |
| Started at | Start timestamp |
| Duration | Elapsed or completed duration |
| Agent count | Number of agents involved |
| Tool calls | Number of tool invocations |
| Model usage | LLM usage summary |
| Estimated cost | Execution cost |
| Actions | Available operations |

Support filtering, sorting, pagination, and search.

## 7.2 Execution states

Display normalized backend states.

Examples:

- Created.
- Queued.
- Running.
- Waiting for approval.
- Completed.
- Failed.
- Cancelling.
- Cancelled.
- Timed out.
- Recovery required.

Do not invent frontend execution states that conflict with the backend state machine.

## 7.3 Execution details

The details page should contain:

1. Execution summary.
2. Current status.
3. Execution timeline.
4. Agent invocations.
5. LLM calls.
6. Tool calls.
7. Integration activity.
8. Approval events.
9. Policy decisions.
10. Errors and retries.
11. Token usage and cost.
12. Generated artifacts.
13. Trace references.

# 8. Execution Timeline

The timeline displays the chronological progression of an execution.

Example:

```text
09:00:00 Execution created
09:00:01 Workflow started
09:00:03 Developer Agent invoked
09:00:04 LLM request started
09:00:06 LLM response received
09:00:07 Repository tool invoked
09:00:10 Repository response received
09:00:12 Code Review Agent invoked
09:00:15 LLM request started
09:00:18 LLM response received
09:00:20 Human approval requested
09:05:00 Approval received
09:05:02 Workflow resumed
09:05:10 Execution completed
```

Each timeline event should expose:

- Timestamp.
- Event type.
- Actor.
- Operation.
- Status.
- Duration where applicable.
- Correlation ID.
- Related span ID.
- Details where authorized.

The timeline is an event projection, not a substitute for durable workflow state.

# 9. Trace Explorer

The Trace Explorer provides detailed distributed tracing.

## 9.1 Trace hierarchy

Example:

```text
Execution: EXEC-001
|
+-- Workflow Orchestrator
|   |
|   +-- Developer Agent
|   |   |
|   |   +-- LLM Call #1
|   |   +-- Tool: Repository Read
|   |   +-- LLM Call #2
|   |   +-- Tool: Repository Write
|   |
|   +-- Code Review Agent
|       |
|       +-- LLM Call #3
|       +-- Tool: Pull Request Read
|       +-- Tool: Security Scan
|
+-- Human Approval
|
+-- Workflow Completion
```

## 9.2 Trace details

Each span should display:

- Span name.
- Operation type.
- Start time.
- Duration.
- Status.
- Parent span.
- Service.
- Agent.
- Provider and model, where applicable.
- Token usage.
- Estimated cost.
- Tool name.
- Retry count.
- Error details.
- Correlation identifiers.

## 9.3 Trace visualization

Use a tree or timeline representation.

Recommended capabilities:

- Expand and collapse spans.
- Select a span.
- View span details.
- Filter by operation type.
- Highlight failed spans.
- Display parent-child relationships.
- Search by span name or identifier.
- Navigate to related execution and artifact.

Use a consistent color and status taxonomy across the application.

## 9.4 Explainability

The Trace Explorer must provide structured explanations of observable actions.

Examples:

- Why a workflow selected an agent.
- Why an agent invoked a particular tool.
- Which policy allowed or denied an operation.
- Which knowledge sources were retrieved.
- Which evidence informed a structured output.
- Why a retry occurred.

Do not expose hidden chain-of-thought.

Use:

- Decision records.
- Reason codes.
- Evidence references.
- Policy evaluation results.
- Tool invocation records.
- Model and prompt version metadata.

# 10. LLM Observability

The frontend must expose authorized information about model interactions.

Display:

- Provider.
- Model.
- Model profile version.
- Request timestamp.
- Response timestamp.
- Duration.
- Input tokens.
- Output tokens.
- Cached tokens, where available.
- Estimated cost.
- Retry count.
- Response status.
- Error category.

Where appropriate, show sanitized input and output references.

Raw prompt and response visibility must be controlled through privacy and security policies.

Do not assume every provider exposes identical usage metadata.

# 11. Tool and Integration Observability

Tool invocations are critical to understanding agent behavior.

For each invocation, display:

- Tool name.
- Tool version.
- Integration name.
- Initiating agent.
- Execution ID.
- Start and completion timestamps.
- Duration.
- Operation type.
- Resource reference.
- Authorization result.
- Policy decision.
- Approval reference, where applicable.
- Execution result.
- Error and retry information.

Sensitive arguments and results must be redacted according to data classification and user permissions.

The frontend must distinguish between:

- Tool execution requested.
- Authorization granted.
- Tool execution started.
- External operation confirmed.
- External operation outcome unknown.
- Tool execution failed.

# 12. Metrics Explorer

The Metrics Explorer provides historical analysis.

## 12.1 Metric categories

### Platform metrics

- API request rate.
- API latency.
- Error rate.
- CPU and memory utilization.
- Worker utilization.
- Queue depth.
- Queue age.
- Consumer lag.

### Agent metrics

- Agent invocation count.
- Success rate.
- Failure rate.
- Average execution duration.
- Average iterations.
- Tool calls per execution.
- Token usage per execution.

### Workflow metrics

- Workflow execution count.
- Completion rate.
- Failure rate.
- Average duration.
- Approval waiting time.
- Retry frequency.
- Recovery frequency.

### LLM metrics

- Requests per provider.
- Model latency.
- Token consumption.
- Error rate.
- Rate-limit events.
- Estimated cost.

### Integration metrics

- Requests per connector.
- Success rate.
- Error rate.
- Latency.
- Rate-limit events.
- Authentication failures.

## 12.2 Chart standards

Use Recharts for standard dashboard charts.

Support:

- Time-series line charts.
- Bar charts.
- Area charts.
- Distribution charts.
- Tables for detailed measurements.

All charts must include:

- Metric name.
- Time range.
- Unit.
- Data source.
- Timezone.
- Empty state.
- Loading state.
- Error state.

Do not combine incompatible units or aggregation methods.

# 13. Service Health

The Service Health screen provides an operational view of dependencies.

Recommended service categories:

| Category | Services |
|---|---|
| Control Plane | API, IAM, configuration |
| Execution Plane | Workflow workers, agent workers |
| Integration | Tool Gateway, connectors |
| AI Services | LLM Gateway, providers |
| Data Services | PostgreSQL, Redis, object storage |
| Messaging | Message broker |
| Observability | Collector, trace store, metrics store |

Display:

- Health status.
- Last health check.
- Availability.
- Latency.
- Active incidents.
- Dependency relationships.
- Operational impact.

Health statuses should distinguish healthy, degraded, unavailable, and unknown.

Do not expose internal network addresses or sensitive infrastructure configuration to unauthorized users.

# 14. Alerts and Incidents

The frontend must expose operational alerts and incident information.

## 14.1 Alert fields

- Alert ID.
- Alert name.
- Severity.
- Affected service.
- Tenant impact, where applicable.
- First observed time.
- Last observed time.
- Current status.
- Acknowledged by.
- Related execution or trace.

## 14.2 Alert lifecycle

```text
FIRING
  |
  v
ACKNOWLEDGED
  |
  v
RESOLVED
```

The actual lifecycle must align with the backend alerting system.

## 14.3 Alert actions

Depending on permissions:

- Acknowledge.
- Assign.
- Add investigation notes.
- Open related trace.
- Open affected execution.
- Mark resolved.
- Escalate.

Do not implement frontend-only incident state as authoritative operational state.

# 15. Real-Time Monitoring

Use the centralized SSE infrastructure defined in DOC-106.

Real-time updates may include:

- Execution state changes.
- Agent invocation updates.
- Tool call completion.
- LLM call completion.
- Approval requests.
- Policy decisions.
- Alerts.
- Service health changes.

The frontend must:

- Validate event envelopes.
- Deduplicate events.
- Detect sequence gaps.
- Respect tenant authorization.
- Reconnect safely.
- Reconcile with backend APIs.
- Avoid applying stale events to newer resource versions.

Use polling as a fallback where event streaming is unavailable or unsuitable.

# 16. Data Fetching and State Management

Use TanStack Query for server state.

Use Zustand for local interface state, such as:

- Selected trace span.
- Expanded trace nodes.
- Dashboard layout.
- Active metric filters.
- Selected time range.
- Trace visualization preferences.

Use URL state for shareable filters and navigation context.

Do not duplicate authoritative backend state in Zustand.

Suggested query key structure:

```typescript
export const observabilityKeys = {
  dashboard: (
    tenantId: string,
    filters: DashboardFilters
  ) => ["tenants", tenantId, "observability", "dashboard", filters],

  executions: (
    tenantId: string,
    filters: ExecutionFilters
  ) => ["tenants", tenantId, "executions", filters],

  trace: (
    tenantId: string,
    traceId: string
  ) => ["tenants", tenantId, "traces", traceId],
};
```

All queries must follow tenant isolation and authorization requirements.

# 17. Performance Requirements

Observability screens may retrieve large datasets.

The frontend must support:

- Server-side pagination.
- Server-side filtering.
- Time-range restrictions.
- Lazy loading.
- Virtualized large tables.
- Incremental trace loading.
- Debounced search.
- Bounded event history.
- Aggregated metrics.
- Caching with appropriate freshness.
- Cancellation of obsolete requests.

Avoid loading complete trace histories or all tenant executions into browser memory.

# 18. Security and Privacy

Observability data may contain sensitive business information.

Required controls:

- Tenant-scoped APIs.
- Resource-level authorization.
- Role-based diagnostic detail.
- Sensitive field redaction.
- Secure artifact and trace references.
- Audit access to restricted diagnostics.
- Retention and deletion policy enforcement.
- No credentials or tokens in logs.
- No hidden chain-of-thought exposure.

A user who can inspect an execution summary must not automatically receive permission to inspect raw prompts, sensitive tool arguments, or restricted business artifacts.

# 19. Frontend Requirements

| ID | Requirement |
|---|---|
| OBS-FE-001 | Provide an operational dashboard |
| OBS-FE-002 | Display platform health |
| OBS-FE-003 | Display execution metrics |
| OBS-FE-004 | Support execution monitoring |
| OBS-FE-005 | Display execution timelines |
| OBS-FE-006 | Provide execution detail views |
| OBS-FE-007 | Provide distributed Trace Explorer |
| OBS-FE-008 | Display parent-child span relationships |
| OBS-FE-009 | Display LLM call information |
| OBS-FE-010 | Display tool invocation information |
| OBS-FE-011 | Display structured decision explanations |
| OBS-FE-012 | Provide Metrics Explorer |
| OBS-FE-013 | Provide Service Health |
| OBS-FE-014 | Provide Alerts and Incidents |
| OBS-FE-015 | Support real-time updates |
| OBS-FE-016 | Recover from event stream interruptions |
| OBS-FE-017 | Support tenant-scoped filtering |
| OBS-FE-018 | Enforce diagnostic visibility permissions |
| OBS-FE-019 | Support historical investigation |
| OBS-FE-020 | Correlate traces with execution and cost data |
| OBS-FE-021 | Support large trace and execution datasets |
| OBS-FE-022 | Protect sensitive observability data |
| OBS-FE-023 | Support export subject to authorization |
| OBS-FE-024 | Meet accessibility requirements |

# 20. Testing Strategy

## Unit tests

- Metric formatters.
- Trace hierarchy construction.
- Status mapping.
- Event deduplication.
- Filter serialization.
- Permission checks.

## Component tests

- Dashboard cards.
- Execution timeline.
- Trace tree.
- Span details.
- Metrics charts.
- Service health cards.
- Alert table.

## Integration tests

- Execution API.
- Trace API.
- Metrics API.
- Alerts API.
- FinOps correlation.
- SSE event updates.
- Tenant isolation.

## End-to-end tests

- Open an execution.
- Inspect agent activity.
- Open a failed LLM span.
- Inspect a tool invocation.
- Follow a trace from dashboard to execution.
- Investigate a failed workflow.
- Filter metrics by tenant and time range.
- Recover after SSE disconnection.
- Verify unauthorized diagnostic information is hidden.

## Performance tests

- Large execution lists.
- Large trace trees.
- Long time-series datasets.
- High-frequency event updates.
- Concurrent dashboard requests.

# 21. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| OBS-FE-01 | Observability API | API integration |
| OBS-FE-02 | Operational dashboard | Platform overview |
| OBS-FE-03 | Execution monitor | Execution list and filters |
| OBS-FE-04 | Execution details | Detailed execution view |
| OBS-FE-05 | Timeline | Execution event timeline |
| OBS-FE-06 | Trace Explorer | Distributed trace UI |
| OBS-FE-07 | Span details | Span inspection |
| OBS-FE-08 | LLM observability | Model interaction view |
| OBS-FE-09 | Tool observability | Tool and connector view |
| OBS-FE-10 | Metrics Explorer | Historical metrics |
| OBS-FE-11 | Service health | Dependency monitoring |
| OBS-FE-12 | Alerts | Alert and incident views |
| OBS-FE-13 | Real-time integration | SSE event handling |
| OBS-FE-14 | FinOps integration | Usage and cost correlation |
| OBS-FE-15 | Security integration | Restricted diagnostics |
| OBS-FE-16 | Performance | Large dataset optimization |
| OBS-FE-17 | Testing | Automated observability tests |

# 22. Definition of Done

The implementation is complete when:

- Operational dashboard is available.
- Platform health information is visible.
- Execution monitoring is implemented.
- Execution timeline is available.
- Trace Explorer supports hierarchical spans.
- LLM and tool activity can be inspected.
- Structured explanations are available.
- Metrics can be filtered by time and tenant.
- Service health and alerts are integrated.
- Real-time updates work.
- Event recovery and reconciliation work.
- Tenant isolation is enforced.
- Diagnostic permissions are implemented.
- Large datasets are handled efficiently.
- Sensitive information is protected.
- Automated tests pass.

# 23. Architecture Decisions to Confirm

1. **ADR-OBS-FE-01:** Observability API aggregation strategy.
2. **ADR-OBS-FE-02:** Trace visualization implementation.
3. **ADR-OBS-FE-03:** Metrics query and aggregation API.
4. **ADR-OBS-FE-04:** Real-time dashboard update strategy.
5. **ADR-OBS-FE-05:** Diagnostic data visibility permissions.
6. **ADR-OBS-FE-06:** Frontend observability export formats.

# 24. Final Architecture Decision

Agent Harness will provide a dedicated frontend observability module with operational dashboards, execution monitoring, distributed tracing, metrics exploration, service health, and alert management.

The frontend will correlate execution, trace, policy, tool, model, and cost information through shared identifiers.

OpenTelemetry will remain the instrumentation foundation, while the frontend accesses observability data through secured backend APIs.

The platform will expose structured explanations and evidence rather than hidden model reasoning.

**Every important agent execution must be inspectable, traceable, and attributable without compromising tenant isolation, privacy, or security.**
