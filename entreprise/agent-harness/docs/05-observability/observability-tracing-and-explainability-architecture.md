# Observability, Tracing & Explainability Architecture

**Document ID:** DOC-53  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the observability, distributed tracing, explainability, and execution audit architecture for the Agent Harness.

The platform must provide visibility into:

- Workflow execution.
- Agent invocation.
- LLM requests and responses.
- Tool selection and execution.
- Agent delegation.
- Context retrieval.
- Policy decisions.
- Human approvals.
- Checkpoint creation and recovery.
- Execution errors and retries.
- Resource consumption and cost.
- Final execution outcomes.

The objective is to make agent behavior observable, explainable, measurable, and auditable.

Observability must be a platform capability rather than an optional feature implemented independently by each agent.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| End-to-end traceability | Every execution must have a traceable history. |
| Distributed tracing | Operations across services must share correlation identifiers. |
| Structured explainability | Capture observable reasons, evidence, and decisions. |
| No hidden chain-of-thought exposure | Do not capture or expose private internal model reasoning. |
| Audit separation | Security audit records must be distinct from ordinary telemetry. |
| Tenant isolation | Users must only access authorized tenant telemetry. |
| Data minimization | Capture only information needed for operations and governance. |
| Consistent instrumentation | All framework adapters must produce platform-compatible telemetry. |
| Cost correlation | Usage and cost must link to execution traces. |
| Durable auditability | Important security events must survive normal telemetry retention. |

## 3. Three Observability Domains

### 3.1 Execution Observability

Answers:

- What happened?
- When did it happen?
- Which component performed the operation?
- How long did it take?
- Did it succeed?
- Where did the execution fail?

Examples:

- Agent invocation started.
- LLM request completed.
- Tool execution failed.
- Workflow entered human approval.
- Execution was cancelled.

### 3.2 Explainability

Answers:

- Why was an agent selected?
- Why was a tool requested?
- Which evidence supported a result?
- Which policy affected an operation?
- Why was an execution rejected?
- Why did the workflow follow a particular branch?

Explainability must rely on structured evidence, decision metadata, rule identifiers, and observable actions.

It must not attempt to expose hidden chain-of-thought.

### 3.3 Auditability

Answers:

- Who initiated the execution?
- Which identity performed the operation?
- Which permissions were evaluated?
- Who approved a sensitive operation?
- Which resource was modified?
- What was the outcome?

Audit records support security investigations, compliance, and accountability.

These three domains are related but must not be treated as interchangeable.

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph EXEC["Execution Components"]
        WF[Workflow Engine]
        AR[Agent Runtime]
        FA[Framework Adapters]
        LLM[LLM Gateway]
        TEG[Tool Execution Gateway]
        INT[Integration Layer]
        POL[Policy Engine]
    end

    subgraph INST["Instrumentation"]
        SDK[OpenTelemetry SDK]
        CUSTOM[Platform Instrumentation]
        EVENTS[Structured Execution Events]
        AUDIT[Audit Event Publisher]
    end

    subgraph PIPE["Telemetry Pipeline"]
        COL[OpenTelemetry Collector]
        PROC[Processing and Redaction]
        ROUTE[Telemetry Routing]
    end

    subgraph STORAGE["Storage"]
        TRACE[(Trace Backend)]
        LOG[(Log Backend)]
        METRIC[(Metrics Backend)]
        AUDITDB[(Audit Store)]
        ART[(Artifact Storage)]
    end

    subgraph PLATFORM["Observability Platform"]
        API[Observability API]
        EXPLAIN[Explainability Service]
        SEARCH[Trace Search]
        ALERT[Alerting]
        FIN[FinOps Correlation]
    end

    subgraph UI["Frontend"]
        DASH[Observability Dashboard]
        EXPLORER[Trace Explorer]
        DECISION[Decision Inspector]
        AUDITUI[Audit Explorer]
    end

    WF --> SDK
    AR --> SDK
    FA --> CUSTOM
    LLM --> SDK
    TEG --> SDK
    INT --> SDK
    POL --> EVENTS

    SDK --> COL
    CUSTOM --> COL
    EVENTS --> COL
    EVENTS --> AUDIT
    AUDIT --> AUDITDB

    COL --> PROC
    PROC --> ROUTE

    ROUTE --> TRACE
    ROUTE --> LOG
    ROUTE --> METRIC
    ROUTE --> ART

    TRACE --> API
    LOG --> API
    METRIC --> API
    AUDITDB --> API

    API --> EXPLAIN
    API --> SEARCH
    API --> ALERT
    API --> FIN

    EXPLAIN --> DECISION
    SEARCH --> EXPLORER
    API --> DASH
    API --> AUDITUI
```

## 5. Distributed Trace Model

The platform should use a hierarchical trace model.

A workflow execution is the top-level business operation.

It contains workflow activities, agent invocations, model calls, tool calls, and other operations.

Example:

```text
Workflow Execution: wf-exec-001
|
+-- Workflow Orchestrator
|
+-- Developer Agent
|   |
|   +-- Context Assembly
|   |
|   +-- LLM Call 1
|   |
|   +-- Tool Call: repository.read
|   |
|   +-- LLM Call 2
|   |
|   +-- Tool Call: repository.write
|
+-- Code Review Agent
|   |
|   +-- LLM Call
|   |
|   +-- Tool Call: pull_request.read
|
+-- Human Approval
|
+-- Workflow Completion
```

### 5.1 Trace Identifiers

Each execution must have appropriate identifiers:

| Identifier | Purpose |
|---|---|
| Trace ID | Correlates distributed operations. |
| Span ID | Identifies an individual operation. |
| Parent Span ID | Establishes operation hierarchy. |
| Execution ID | Identifies one platform execution. |
| Workflow ID | Identifies the workflow definition. |
| Workflow Execution ID | Identifies a workflow run. |
| Agent ID | Identifies the agent definition. |
| Tenant ID | Establishes tenant ownership. |
| User ID | Identifies the initiating user when applicable. |
| Correlation ID | Connects related platform events. |

Trace IDs and execution IDs must not be treated as authorization credentials.

## 6. Standardized Span Model

Each significant operation should produce a span.

Supported operation types:

- Workflow invocation.
- Workflow activity.
- Agent invocation.
- Agent delegation.
- Context assembly.
- Retrieval.
- LLM request.
- Tool request.
- Tool execution.
- Policy evaluation.
- Human approval.
- Checkpoint creation.
- Checkpoint recovery.
- Cancellation.
- Result validation.

### 6.1 Common Span Attributes

A platform span should include relevant attributes:

```json
{
  "trace_id": "trace-123",
  "span_id": "span-456",
  "parent_span_id": "span-001",
  "tenant_id": "tenant-123",
  "execution_id": "exec-123",
  "workflow_execution_id": "wf-exec-123",
  "agent_id": "developer-agent",
  "agent_version": "1.2.0",
  "operation_type": "tool_execution",
  "operation_name": "repository.read",
  "start_time": "2026-12-19T12:00:00Z",
  "end_time": "2026-12-19T12:00:01Z",
  "duration_ms": 1000,
  "status": "success"
}
```

This is a logical platform schema, not a requirement to duplicate every attribute into every telemetry backend.

Use standard OpenTelemetry semantic conventions where applicable and define namespaced attributes for platform-specific fields.

Avoid high-cardinality metric labels such as execution IDs, user IDs, and trace IDs. These belong in traces and logs.

## 7. LLM Observability

Every LLM interaction should be observable.

Capture:

- Provider.
- Model.
- Model version where available.
- Model profile.
- Request timestamp.
- Response timestamp.
- Latency.
- Input token count.
- Output token count.
- Cached token count where available.
- Estimated cost.
- Retry count.
- Timeout.
- Status.
- Request correlation.
- Prompt template identifier and version.
- Structured response metadata.

### 7.1 Prompt and Response Capture

Raw prompts and responses may contain confidential information.

The platform should support configurable capture levels:

| Level | Captured information |
|---|---|
| Metadata only | Model, latency, tokens, status and identifiers. |
| Redacted | Sanitized input and output. |
| Restricted full capture | Full content under explicit policy and access controls. |

Full capture must not be the default.

Raw content retention must follow data classification, privacy, contractual, and retention requirements.

Never store provider credentials or secrets in LLM traces.

### 7.2 Model Decision Explanation

For model routing, record:

- Selected model profile.
- Selected provider and model.
- Selection policy version.
- Relevant capability requirements.
- Fallback reason, if applicable.
- Budget or availability constraints that influenced routing.

Do not record hidden chain-of-thought.

## 8. Tool Execution Observability

Every tool request must produce an observable lifecycle.

Capture:

- Tool name and version.
- Connector identifier.
- Operation.
- Target resource reference.
- Request schema version.
- Validation outcome.
- Authorization outcome.
- Approval reference where required.
- Execution start and completion.
- Result status.
- Error category.
- Retry count.
- Idempotency reference.
- Duration.

### 8.1 Tool Decision Explanation

The platform should capture structured decision information such as:

```json
{
  "tool_name": "repository.read",
  "decision": "allowed",
  "reason_code": "POLICY_ALLOW",
  "policy_id": "repo-read-policy",
  "policy_version": "3",
  "resource_scope": "authorized_repository",
  "approval_required": false
}
```

A rejected request should record the relevant policy outcome without exposing sensitive policy internals to unauthorized users.

### 8.2 Side-Effect Tracking

For write operations, record:

- Requested operation.
- Authorized operation.
- Approval reference.
- Target resource.
- Resource version or commit SHA where applicable.
- External operation reference.
- Outcome.
- Reconciliation status.

This is important when an external operation times out and the actual outcome is uncertain.

## 9. Explainability Architecture

Explainability should be implemented through structured decision records.

A decision record may contain:

| Field | Description |
|---|---|
| Decision ID | Unique identifier. |
| Execution ID | Related execution. |
| Decision type | Routing, delegation, tool selection, policy, approval, etc. |
| Decision outcome | Selected, allowed, rejected, deferred. |
| Reason codes | Machine-readable explanation. |
| Evidence references | Source documents, artifacts, or events. |
| Policy reference | Applicable policy and version. |
| Alternatives | Relevant considered options when available. |
| Timestamp | Decision time. |
| Component | Component responsible for the decision. |

### 9.1 Decision Types

Examples:

- Agent selection.
- Framework selection.
- Model routing.
- Tool selection.
- Delegation.
- Workflow branch.
- Retrieval selection.
- Policy authorization.
- Approval requirement.
- Retry decision.
- Execution termination.

### 9.2 Evidence Provenance

Evidence should reference its source.

Examples:

- Document ID and version.
- Repository path and commit SHA.
- Database record reference.
- Knowledge source identifier.
- Retrieval result identifier.
- Tool execution result.
- Evaluation result.

Evidence references must preserve authorization checks.

A trace viewer must not expose source content simply because a trace contains its identifier.

### 9.3 Explainability Limitations

The platform must distinguish between:

- Observed facts.
- Policy decisions.
- Model-generated explanations.
- System-generated summaries.
- Inferred explanations.

Model-generated explanations are not guaranteed to faithfully represent internal model processing.

The UI must label such explanations accordingly.

The platform must not present a generated explanation as proof of hidden model reasoning.

## 10. Audit Architecture

Audit records are separate from operational traces.

Important audit events include:

- Authentication events.
- Authorization decisions.
- Agent publication and version changes.
- Policy changes.
- Connector configuration changes.
- Credential access events.
- Human approval decisions.
- Sensitive tool execution.
- Data export.
- Tenant administration.
- Execution cancellation by administrators.
- Audit configuration changes.

### 10.1 Audit Event Structure

```json
{
  "audit_event_id": "audit-123",
  "tenant_id": "tenant-123",
  "actor_type": "human",
  "actor_id": "user-123",
  "action": "repository.write",
  "resource_type": "repository",
  "resource_id": "repo-123",
  "decision": "allowed",
  "execution_id": "exec-123",
  "approval_id": "approval-123",
  "timestamp": "2026-12-19T12:00:00Z",
  "outcome": "success"
}
```

Audit records must include sufficient information to reconstruct sensitive actions without storing unnecessary secrets or raw confidential payloads.

### 10.2 Audit Integrity

Audit storage should provide:

- Restricted write access.
- Restricted administrative access.
- Tamper-evident integrity controls.
- Immutable or retention-locked storage where required.
- Access logging.
- Backup and recovery.
- Retention enforcement.
- Export controls.

Operational telemetry retention must not determine audit retention.

## 11. Telemetry Pipeline

The platform should use OpenTelemetry as the primary instrumentation standard.

### 11.1 Instrumentation

Instrument:

- FastAPI APIs.
- Workflow Engine.
- Agent Runtime.
- Framework adapters.
- LLM Gateway.
- Tool Execution Gateway.
- Integration Layer.
- Workers.
- Database operations.
- Message broker interactions.

### 11.2 Collection

OpenTelemetry Collectors should receive telemetry from platform components.

Responsibilities:

- Receive traces, metrics, and logs.
- Apply processing pipelines.
- Redact or remove prohibited attributes.
- Enrich telemetry with approved resource attributes.
- Route telemetry to appropriate backends.
- Apply sampling policies.
- Handle exporter failures.

### 11.3 Processing and Routing

Separate telemetry pipelines where retention and access requirements differ.

Example:

```text
Application Telemetry
    |
    +-- Traces
    |     +-- Trace backend
    |
    +-- Metrics
    |     +-- Metrics backend
    |
    +-- Logs
    |     +-- Log backend
    |
    +-- Audit Events
          +-- Dedicated audit pipeline
          +-- Protected audit storage
```

Do not rely on a sampled trace pipeline as the only source of security audit records.

## 12. Sampling Strategy

Sampling should balance cost and diagnostic value.

Recommended strategy:

- Head sampling for routine high-volume operations.
- Tail sampling for important or failed traces where supported.
- Retain all designated security audit events independently.
- Preserve selected traces for critical workflows.
- Allow policy-based sampling by workload class.
- Avoid sampling configurations that silently remove required investigation evidence.

Sampling must not be used to bypass legal, regulatory, or contractual audit requirements.

## 13. Frontend Observability Module

The React frontend should provide a dedicated Observability module.

### 13.1 Observability Dashboard

Display:

- Total executions.
- Success and failure rates.
- Average and percentile execution duration.
- Queue wait time.
- Agent utilization.
- LLM latency.
- Tool execution latency.
- Token consumption.
- Estimated execution cost.
- Policy rejection count.
- Error trends.

### 13.2 Trace Explorer

Provide:

- Search by execution ID.
- Search by workflow.
- Search by agent.
- Search by tenant, subject to permissions.
- Filter by status and time range.
- Hierarchical execution timeline.
- Span details.
- Duration visualization.
- Error inspection.
- Related log references.
- Related audit events.

### 13.3 Execution Timeline

Example:

```text
Execution: exec-123
Status: Completed

12:00:00  Workflow started
12:00:01  Developer Agent started
12:00:02  Context assembled
12:00:04  LLM request completed
12:00:05  repository.read completed
12:00:08  Code generated
12:00:10  Pull request created
12:00:11  Review Agent started
12:00:15  Review completed
12:00:16  Human approval requested
12:05:00  Approval received
12:05:01  Workflow completed
```

The timeline should distinguish event timestamps from displayed timestamps and support timezone-aware presentation.

### 13.4 Decision Inspector

For a selected operation, display:

- Action requested.
- Decision outcome.
- Reason codes.
- Applicable policy reference.
- Evidence references.
- Approval reference.
- Result.
- Related trace spans.

### 13.5 Audit Explorer

Provide authorized users with:

- Audit event search.
- Actor and action filters.
- Resource filters.
- Approval history.
- Administrative change history.
- Export under controlled permissions.

## 14. APIs

Suggested APIs:

```http
GET /api/v1/observability/executions/{execution_id}/trace
GET /api/v1/observability/traces/{trace_id}
GET /api/v1/observability/spans/{span_id}
GET /api/v1/observability/executions/{execution_id}/timeline
GET /api/v1/observability/executions/{execution_id}/decisions
GET /api/v1/observability/executions/{execution_id}/logs

GET /api/v1/audit/events
GET /api/v1/audit/events/{event_id}

GET /api/v1/observability/metrics/overview
GET /api/v1/observability/metrics/agents
GET /api/v1/observability/metrics/workflows
GET /api/v1/observability/metrics/models
```

All APIs must enforce tenant scope and role-based access.

Raw prompt and response access must require additional permissions.

Trace access must not automatically grant access to underlying business artifacts.

## 15. Data Model

Suggested logical entities:

### Trace Reference
- Trace ID.
- Execution ID.
- Tenant ID.
- Workflow execution ID.
- Start and end timestamps.
- Status.

### Span Reference
- Span ID.
- Trace ID.
- Parent span ID.
- Operation type.
- Component.
- Start and end timestamps.
- Status.

### Decision Record
- Decision ID.
- Execution ID.
- Decision type.
- Outcome.
- Reason codes.
- Evidence references.
- Policy reference.
- Timestamp.

### Audit Event
- Audit event ID.
- Tenant ID.
- Actor.
- Action.
- Resource.
- Authorization result.
- Outcome.
- Timestamp.
- Integrity metadata.

### Telemetry Artifact
- Artifact ID.
- Tenant ID.
- Execution ID.
- Artifact type.
- Storage reference.
- Classification.
- Retention policy.

Large trace payloads and artifacts should not be stored directly in relational tables without a justified reason.

## 16. Privacy and Data Protection

Observability can contain sensitive business information.

The platform must implement:

- Data classification.
- Attribute-level redaction.
- PII detection where required.
- Secret and credential scrubbing.
- Configurable prompt capture.
- Configurable output capture.
- Tenant-isolated access.
- Encryption in transit and at rest.
- Retention policies.
- Deletion workflows.
- Restricted exports.
- Access auditing.
- Regional data residency controls where required.

Raw model content should have stricter access than execution metadata.

Telemetry access must follow data governance rules.

Deleting an execution artifact must not automatically delete legally required audit evidence. Retention and deletion rules must distinguish these data categories.

## 17. Reliability and Performance

Observability must not become a critical dependency for normal execution.

Requirements:

- Non-blocking telemetry export where safe.
- Bounded buffering.
- Backpressure handling.
- Collector health monitoring.
- Export failure monitoring.
- Controlled sampling.
- Durable audit event delivery.
- Retry of telemetry export.
- Isolation of audit storage failures from ordinary telemetry failures.

If ordinary telemetry is unavailable, execution may continue according to platform policy while recording the telemetry degradation.

For mandatory audit events, protected operations must not proceed when the platform cannot guarantee the required audit record, unless an explicitly approved and documented emergency policy applies.

## 18. Cost and FinOps Integration

Observability must correlate usage with execution cost.

Capture:

- LLM input and output tokens.
- Cached tokens.
- Embedding usage.
- Model requests.
- Tool calls.
- Integration API calls.
- Worker duration.
- Compute usage where measurable.
- Storage usage.

Cost attribution dimensions:

- Tenant.
- Project.
- Workflow.
- Execution.
- Agent.
- Model.
- Provider.
- Tool.
- Connector.

The Cost Management service owns cost calculation.

Observability provides traceability and operational presentation of usage.

Store raw usage separately from calculated cost so that pricing changes and billing reconciliation remain possible.

## 19. Security Requirements

| Area | Requirement |
|---|---|
| Tenant isolation | Enforce tenant scope for every telemetry query. |
| Authorization | Apply dedicated permissions for trace and audit access. |
| Sensitive content | Restrict raw prompt and response access. |
| Secrets | Never retain credentials or API keys in telemetry. |
| Audit | Separate audit records from sampled telemetry. |
| Integrity | Protect audit records against unauthorized modification. |
| Export | Apply authorization and audit controls to exports. |
| Retention | Enforce data lifecycle policies. |
| Trace IDs | Never treat trace identifiers as access tokens. |
| Evidence | Revalidate authorization when opening evidence references. |
| Administration | Audit changes to telemetry and audit configuration. |

## 20. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
├── observability/
│   ├── instrumentation/
│   │   ├── tracing.py
│   │   ├── metrics.py
│   │   └── logging.py
│   ├── contracts/
│   │   ├── span_attributes.py
│   │   ├── execution_event.py
│   │   └── decision_record.py
│   ├── collectors/
│   │   ├── trace_collector.py
│   │   └── event_collector.py
│   ├── processing/
│   │   ├── redaction.py
│   │   └── enrichment.py
│   ├── explainability/
│   │   ├── decision_service.py
│   │   └── evidence_service.py
│   ├── queries/
│   │   ├── trace_query.py
│   │   └── timeline_query.py
│   └── integrations/
│       └── opentelemetry/
│
├── audit/
│   ├── domain/
│   ├── services/
│   ├── repositories/
│   └── integrity/
│
└── api/
    └── observability/
```

Keep audit services logically separate from ordinary telemetry processing.

## 21. Testing Strategy

| Test category | Validation |
|---|---|
| Instrumentation | Required spans and events are emitted. |
| Correlation | Trace identifiers propagate across services. |
| Hierarchy | Parent-child relationships are correct. |
| Explainability | Decisions contain structured reasons and evidence. |
| Privacy | Sensitive content is redacted. |
| Authorization | Cross-tenant queries are rejected. |
| Audit integrity | Unauthorized modification is prevented or detected. |
| Reliability | Telemetry backend outages do not cause uncontrolled execution failure. |
| Audit durability | Mandatory audit events are not silently lost. |
| Sampling | Required traces and audit events remain available. |
| Performance | Instrumentation overhead is measured. |
| FinOps | Usage and cost are correlated correctly. |
| Retention | Expiration and deletion rules are enforced. |
| Export | Unauthorized data export is rejected. |

## 22. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| OEX-001 | Generate distributed traces for executions. | Must |
| OEX-002 | Correlate workflow, agent, model, and tool operations. | Must |
| OEX-003 | Use a platform-standard span model. | Must |
| OEX-004 | Capture agent lifecycle events. | Must |
| OEX-005 | Capture LLM usage and latency. | Must |
| OEX-006 | Capture tool authorization and execution outcomes. | Must |
| OEX-007 | Record structured decision explanations. | Must |
| OEX-008 | Preserve evidence provenance references. | Must |
| OEX-009 | Maintain separate security audit records. | Must |
| OEX-010 | Support tenant-isolated trace queries. | Must |
| OEX-011 | Support trace search and timeline visualization. | Must |
| OEX-012 | Support decision inspection. | Must |
| OEX-013 | Support audit event search. | Must |
| OEX-014 | Integrate with OpenTelemetry. | Must |
| OEX-015 | Support configurable prompt and response capture. | Must |
| OEX-016 | Redact secrets and sensitive information. | Must |
| OEX-017 | Support telemetry retention policies. | Must |
| OEX-018 | Correlate usage with FinOps records. | Must |
| OEX-019 | Support controlled telemetry export. | Should |
| OEX-020 | Support trace sampling. | Should |
| OEX-021 | Protect audit records against unauthorized modification. | Must |
| OEX-022 | Avoid exposing hidden chain-of-thought. | Must |
| OEX-023 | Support telemetry degradation monitoring. | Must |
| OEX-024 | Audit access to sensitive observability data. | Must |

## 23. Implementation Roadmap

### Phase 1 — Foundational Instrumentation
- Integrate OpenTelemetry.
- Establish trace and span conventions.
- Instrument FastAPI.
- Instrument Agent Runtime.
- Propagate correlation identifiers.
- Add basic execution timeline.

### Phase 2 — Agent and Tool Tracing
- Instrument framework adapters.
- Instrument LLM Gateway.
- Instrument Tool Execution Gateway.
- Capture token usage and latency.
- Add structured execution events.

### Phase 3 — Explainability
- Implement decision records.
- Capture policy decisions.
- Capture model routing metadata.
- Capture delegation and workflow branch decisions.
- Link evidence references.

### Phase 4 — Audit
- Implement dedicated audit event contracts.
- Add protected audit storage.
- Add integrity controls.
- Add access auditing.
- Implement retention and export governance.

### Phase 5 — Frontend and Analytics
- Build Observability Dashboard.
- Build Trace Explorer.
- Build Decision Inspector.
- Build Audit Explorer.
- Add FinOps correlation.
- Add alerting and operational reporting.

### Phase 6 — Advanced Operations
- Implement advanced sampling.
- Add trace analytics.
- Add anomaly detection.
- Add execution comparison.
- Add evaluation feedback integration.

## 24. Definition of Done

The architecture is implemented when:

- Every execution has a traceable history.
- Workflow and agent operations are correlated.
- Model and tool calls are observable.
- Policy decisions have structured outcomes.
- Explainability uses evidence and reason codes.
- Hidden chain-of-thought is not exposed.
- Audit records are separated from sampled telemetry.
- Sensitive data is redacted and access-controlled.
- Tenant isolation is enforced.
- Usage and cost are correlated with execution.
- The frontend provides a usable trace explorer.
- Telemetry failures are handled according to reliability policy.
- Security audit events are durable and protected.

## 25. Open Architecture Decisions

| Decision | Status |
|---|---|
| Trace backend | To select |
| Metrics backend | To select |
| Log backend | To select |
| Audit storage technology | To select |
| Telemetry retention by classification | To define |
| Prompt and response capture defaults | To approve |
| Sampling strategy | To validate |
| Evidence artifact storage | To align with data governance |
| Audit integrity mechanism | To select |
| Alerting platform | To select |
| Trace export permissions | To define |

---

**Architecture decision:** The Agent Harness will implement a common OpenTelemetry-based observability model, a structured explainability model, and a separate protected audit pipeline. All framework adapters and execution components must emit platform-compatible telemetry. Explainability will rely on observable actions, policy outcomes, reason codes, and evidence references—not hidden chain-of-thought.
