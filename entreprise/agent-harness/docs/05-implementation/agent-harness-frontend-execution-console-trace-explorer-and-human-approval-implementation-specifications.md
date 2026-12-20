# Agent Harness Frontend Execution Console, Trace Explorer & Human Approval Implementation Specifications

**Document ID:** DOC-135  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Execution Operations and Governance

---

# 1. Purpose

This document defines the implementation specifications for three operational frontend capabilities:

1. Execution Console.
2. Trace Explorer.
3. Human Approval Management.

These capabilities allow authorized users to initiate workflows, monitor their execution, investigate failures, understand agent and tool activity, and authorize protected operations.

The frontend must provide operational transparency without weakening the platform's security boundaries.

# 2. Scope

## 2.1 In scope

- Execution catalogue.
- Execution submission.
- Execution details.
- Execution lifecycle monitoring.
- Real-time event streaming.
- Execution cancellation.
- Execution timeline.
- Trace hierarchy visualization.
- LLM and tool call inspection.
- Execution failure investigation.
- Human approval inbox.
- Approval detail and decision.
- Audit-aware interaction.
- Recovery and reconciliation.

## 2.2 Out of scope

- Agent and workflow definition management.
- Workflow graph authoring.
- Backend orchestration implementation.
- Policy engine implementation.
- Connector administration.
- Advanced FinOps reporting.
- Evaluation dataset management.

# 3. Feature Architecture

```mermaid id="7b34hz"
flowchart TD
    A[Operational Frontend] --> B[Execution Console]
    A --> C[Trace Explorer]
    A --> D[Approval Management]

    B --> E[Execution API]
    B --> F[Realtime Event Service]

    C --> G[Trace API]
    C --> H[Artifact API]

    D --> I[Approval API]
    D --> J[Authorization Context]

    E --> K[Agent Harness Backend]
    F --> K
    G --> K
    H --> K
    I --> K

    K --> L[Workflow Engine]
    K --> M[Agent Runtime]
    K --> N[Policy Enforcement]
```

The frontend communicates only with approved platform APIs.

It must never directly connect to workflow workers, LLM providers, or enterprise integration systems.

# 4. Routes

```text id="4vsz54"
/app/executions
/app/executions/new
/app/executions/:executionId
/app/executions/:executionId/timeline
/app/executions/:executionId/traces

/app/approvals
/app/approvals/:approvalId
```

Trace details may be displayed within the execution detail page using nested tabs or panels.

# 5. Execution Console

## 5.1 Objective

The Execution Console provides operational visibility into workflow executions.

Users should be able to:

- Submit a workflow execution.
- Identify its selected workflow version.
- Inspect execution status.
- Monitor workflow progress.
- Review agent and tool activity.
- Inspect failures.
- Request cancellation when authorized.
- Navigate to traces and approvals.

The console must distinguish between an execution request being accepted and the workflow completing successfully.

# 6. Execution Catalogue

## 6.1 Component hierarchy

```text id="pg36w7"
ExecutionListPage
├── PageHeader
├── ExecutionToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   ├── WorkflowFilter
│   ├── DateRangeFilter
│   └── RefreshButton
├── ExecutionTable
│   ├── ExecutionIdCell
│   ├── WorkflowCell
│   ├── StatusCell
│   ├── StartedAtCell
│   ├── DurationCell
│   └── ActionsMenu
└── Pagination
```

## 6.2 Table columns

| Column | Description |
|---|---|
| Execution ID | Unique execution identifier |
| Workflow | Workflow name and version |
| Status | Current execution status |
| Started | Execution start time |
| Duration | Elapsed or completed duration |
| Initiated by | Authorized user or system identity |
| Environment | Execution environment |
| Actions | Open details |

## 6.3 Filters

Support:

- Execution ID.
- Workflow.
- Status.
- Environment.
- Initiating user, subject to permissions.
- Date range.

Filters and pagination should be reflected in URL query parameters where appropriate.

## 6.4 Acceptance criteria

- Users see only authorized executions.
- Filters and pagination work.
- Status labels are consistent.
- Time values are displayed in the user's locale.
- Empty and failure states are implemented.
- Selecting an execution opens its details.
- Large execution histories are paginated.

# 7. Execution Submission

## 7.1 Objective

Execution submission provides a controlled way to initiate a published workflow.

## 7.2 Component hierarchy

```text id="gmlq0x"
ExecutionSubmissionPage
├── PageHeader
├── WorkflowSelector
├── WorkflowVersionSelector
├── EnvironmentSelector
├── InputSchemaForm
├── ExecutionLimitSummary
├── PolicyInformation
└── SubmissionActions
```

## 7.3 Submission requirements

The user must explicitly select or confirm:

- Workflow.
- Published workflow version.
- Environment.
- Input values.

The backend must validate the selected version and authorization at submission time.

The frontend should display relevant execution constraints when available:

- Maximum execution duration.
- Token budget.
- Cost budget.
- Concurrency constraints.
- Required approval behavior.

These are informational until enforced by backend policy.

## 7.4 Dynamic input form

The frontend should generate the input form from the workflow's published input schema.

Support:

- String.
- Number.
- Integer.
- Boolean.
- Enum.
- Array.
- Object.
- Required fields.
- Optional fields.

The form should provide clear field-level validation.

For unsupported schema constructs, display a safe fallback editor or explain that the schema is unsupported. Do not silently omit required fields.

## 7.5 Submission flow

```mermaid id="6qv1jd"
sequenceDiagram
    actor User
    participant UI as Execution UI
    participant API as Backend API
    participant Engine as Workflow Engine

    User->>UI: Select workflow and version
    User->>UI: Enter execution input
    UI->>UI: Validate input
    UI->>API: Submit execution with idempotency key
    API->>API: Authenticate and authorize
    API->>API: Validate workflow version and policy
    API->>Engine: Accept execution request
    Engine-->>API: Execution identifier
    API-->>UI: Accepted response
    UI->>UI: Navigate to execution details
```

## 7.6 Idempotency

Execution submission must use a stable idempotency key for the same logical submission.

If the request times out:

- Do not generate a new key and blindly resubmit.
- Attempt to reconcile the original request.
- Query the execution or idempotency status where supported.
- Display an unknown-outcome state if the result cannot be established.

## 7.7 Acceptance criteria

- Only published workflows can be submitted.
- The exact selected version is recorded.
- Input is validated.
- Backend authorization is enforced.
- An idempotency key is supplied when required.
- Duplicate submissions are handled safely.
- Successful acceptance displays the execution identifier.
- Timeout does not automatically trigger a new execution.

# 8. Execution Details Page

## 8.1 Component hierarchy

```text id="p8f2qt"
ExecutionDetailsPage
├── ExecutionHeader
│   ├── ExecutionIdentifier
│   ├── StatusBadge
│   ├── WorkflowReference
│   └── ExecutionActions
├── ExecutionSummaryCards
│   ├── DurationCard
│   ├── TokenUsageCard
│   ├── EstimatedCostCard
│   └── ToolCallsCard
├── ExecutionNavigationTabs
│   ├── OverviewTab
│   ├── TimelineTab
│   ├── TraceTab
│   └── ArtifactsTab
├── ExecutionOverview
└── ExecutionErrorPanel
```

## 8.2 Summary information

Display:

- Execution ID.
- Workflow and version.
- Tenant and environment.
- Initiating user or system identity.
- Current status.
- Start time.
- Completion time.
- Duration.
- Token usage.
- Estimated cost.
- Tool call count.
- Correlation ID.

Only display fields available to the current user.

## 8.3 Execution lifecycle

```mermaid id="j41x2g"
stateDiagram-v2
    [*] --> Queued
    Queued --> Running
    Queued --> CancelRequested
    Running --> WaitingForApproval
    WaitingForApproval --> Running
    Running --> Completed
    Running --> Failed
    Running --> CancelRequested
    CancelRequested --> Cancelled
    CancelRequested --> Completed
    CancelRequested --> Failed
    Running --> TimedOut
```

The diagram is illustrative. Actual lifecycle transitions must follow the backend execution contract.

A cancellation request does not guarantee immediate termination. The UI must continue to show the actual execution state.

# 9. Execution Actions

## 9.1 Cancellation

Cancellation should be available only when:

- The user has permission.
- The execution is in a cancellable state.
- The backend confirms the operation is permitted.

Before cancellation, show a confirmation dialog explaining that external operations already completed may not be reversible.

## 9.2 Cancellation flow

```mermaid id="4ytnkw"
sequenceDiagram
    actor User
    participant UI as Execution UI
    participant API as Backend API
    participant Worker as Execution Worker

    User->>UI: Request cancellation
    UI->>User: Confirm cancellation
    User->>UI: Confirm
    UI->>API: POST cancellation request
    API->>API: Authorize and validate
    API->>Worker: Signal cancellation
    API-->>UI: Cancellation accepted
    Worker->>Worker: Perform cooperative cleanup
    Worker-->>API: Report terminal state
    API-->>UI: Updated execution state
```

## 9.3 Retry

A retry operation must not be implemented as a simple repetition of the original POST.

If retry is supported, the backend must define:

- Whether a new execution is created.
- Whether workflow version is preserved.
- Whether input is reused.
- Whether prior side effects are reconciled.
- Whether approvals must be requested again.
- Whether the retry has a distinct execution identifier.

# 10. Real-Time Execution Updates

## 10.1 Transport

Use Server-Sent Events initially for one-way execution updates.

The backend exposes an authorized event stream.

Example:

```http id="e7v0e8"
GET /api/v1/executions/{execution_id}/events
Accept: text/event-stream
```

## 10.2 Event categories

| Event | Purpose |
|---|---|
| `execution.queued` | Execution accepted |
| `execution.started` | Execution started |
| `execution.completed` | Execution completed |
| `execution.failed` | Execution failed |
| `execution.cancel_requested` | Cancellation requested |
| `execution.cancelled` | Execution cancelled |
| `agent.started` | Agent invocation started |
| `agent.completed` | Agent invocation completed |
| `tool.started` | Tool invocation started |
| `tool.completed` | Tool invocation completed |
| `tool.failed` | Tool invocation failed |
| `approval.requested` | Human approval required |
| `approval.decided` | Approval decision recorded |

## 10.3 Event processing

The frontend must:

- Validate event schema.
- Deduplicate event IDs.
- Track sequence numbers.
- Detect sequence gaps.
- Handle reconnects.
- Reconcile with execution state.
- Stop subscriptions when no longer needed.

Do not treat SSE as durable storage.

## 10.4 Realtime UI

Show:

- Connection state.
- Last update time.
- Current execution status.
- Recent activity.
- Reconnection state.
- Data reconciliation state when applicable.

If realtime connectivity fails, the page should remain usable through controlled polling or manual refresh.

# 11. Execution Timeline

## 11.1 Objective

The timeline provides a chronological view of important workflow events.

## 11.2 Component hierarchy

```text id="1k4k6s"
ExecutionTimeline
├── TimelineToolbar
│   ├── EventTypeFilter
│   ├── SearchInput
│   └── RefreshButton
├── TimelineList
│   └── TimelineEvent
│       ├── EventIcon
│       ├── EventTitle
│       ├── EventTimestamp
│       ├── EventSummary
│       └── EventDetails
└── LoadMoreButton
```

## 11.3 Timeline event model

```typescript id="l12zkh"
export interface TimelineEvent {
  event_id: string;
  sequence: number;
  event_type: string;
  occurred_at: string;
  title: string;
  summary?: string;
  actor_type?: "user" | "agent" | "system" | "tool";
  actor_name?: string;
  correlation_id?: string;
}
```

## 11.4 Timeline interactions

Users should be able to:

- Filter event types.
- Expand event details.
- Navigate to related agent or tool trace.
- Identify errors.
- Identify approval events.
- Copy correlation identifiers.

Avoid displaying sensitive event payloads unless the user has the required access.

# 12. Trace Explorer

## 12.1 Objective

The Trace Explorer provides structured visibility into execution operations.

It must help users answer:

- Which agents executed?
- Which LLM calls occurred?
- Which tools were invoked?
- How long did each operation take?
- Which operation failed?
- What evidence or structured decision information is available?
- Which policies were evaluated?
- What was the estimated usage and cost?

It must not expose hidden chain-of-thought.

## 12.2 Component hierarchy

```text id="r7admm"
TraceExplorerPage
├── TraceHeader
├── TraceSummary
│   ├── TotalDuration
│   ├── LLMCallCount
│   ├── ToolCallCount
│   └── ErrorCount
├── TraceToolbar
│   ├── SearchInput
│   ├── OperationTypeFilter
│   └── StatusFilter
├── TraceWorkspace
│   ├── TraceTree
│   │   └── TraceSpanNode
│   └── TraceDetailPanel
│       ├── OperationSummary
│       ├── TimingDetails
│       ├── ModelDetails
│       ├── ToolDetails
│       ├── EvidencePanel
│       ├── PolicyDecisionPanel
│       └── ErrorDetails
└── TracePagination
```

## 12.3 Trace hierarchy

```text id="g45rtt"
Workflow Execution
│
├── Workflow Orchestrator
│   │
│   ├── Developer Agent
│   │   ├── LLM Call
│   │   ├── Repository Read Tool
│   │   └── LLM Call
│   │
│   ├── Review Agent
│   │   ├── LLM Call
│   │   └── Analysis Tool
│   │
│   └── Human Approval
│
└── Workflow Completion
```

The visualization should represent parent-child relationships using trace and span identifiers.

## 12.4 Trace detail panel

For each span, display authorized information:

### General

- Operation name.
- Operation type.
- Status.
- Start and end time.
- Duration.
- Parent operation.

### LLM calls

- Provider.
- Model.
- Model version where available.
- Prompt template identifier and version.
- Token usage.
- Estimated cost.
- Latency.
- Structured result summary.

### Tool calls

- Tool name.
- Authorized operation.
- Sanitized arguments or artifact reference.
- Execution result summary.
- Duration.
- Policy decision.
- Error information.

### Agent invocations

- Agent identifier.
- Agent version.
- Input and output contract status.
- Iteration count.
- Tool call count.
- Completion status.

### Policy decisions

- Policy identifier.
- Policy version.
- Decision.
- Reason code.
- Evaluation timestamp.

Do not expose internal policy secrets or restricted implementation details.

## 12.5 Explainability presentation

The UI should distinguish:

| Information | Meaning |
|---|---|
| Action | What the system did |
| Reason code | Structured explanation category |
| Evidence | Supporting data or reference |
| Policy result | Authorization or guardrail outcome |
| Result | Operation outcome |
| Model output | Authorized output generated by the model |

Do not present hidden chain-of-thought or claim that a structured reason code is a complete representation of internal model reasoning.

## 12.6 Trace performance

The Trace Explorer may process large spans collections.

Requirements:

- Paginated trace retrieval.
- Lazy detail loading.
- Virtualized long lists where needed.
- Efficient tree construction.
- Avoid rendering every raw payload by default.
- Support filtering and search.
- Preserve stable span identity.

## 12.7 Trace acceptance criteria

- Trace hierarchy is visible.
- Parent-child relationships are correct.
- Operations are filterable.
- Failed spans are identifiable.
- Span details load on selection.
- Sensitive data is redacted.
- Policy results are presented clearly.
- Large traces remain usable.
- Trace data is tenant-scoped.
- Hidden chain-of-thought is never displayed.

# 13. Human Approval Management

## 13.1 Objective

Human Approval Management allows authorized people to review and decide on operations that require human authorization.

Approval is a governance boundary, not a cosmetic workflow step.

The backend must bind each approval to the exact protected operation.

## 13.2 Approval inbox

Route:

```text id="x4x7c2"
/app/approvals
```

### Component hierarchy

```text id="d8g95x"
ApprovalInboxPage
├── PageHeader
├── ApprovalToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   ├── DateFilter
│   └── RefreshButton
├── ApprovalTable
│   ├── OperationCell
│   ├── WorkflowCell
│   ├── RequestedByCell
│   ├── RequestedAtCell
│   ├── ExpiresAtCell
│   └── ApprovalStatusCell
└── Pagination
```

## 13.3 Approval table columns

| Column | Description |
|---|---|
| Operation | Protected action |
| Workflow | Related workflow |
| Execution | Related execution |
| Requested by | Requesting identity |
| Requested at | Request timestamp |
| Expires at | Approval expiry |
| Status | Current approval state |
| Action | Review |

Only users with the appropriate approval permission should see the decision actions.

# 14. Approval Detail Page

## 14.1 Component hierarchy

```text id="5knj9k"
ApprovalDetailPage
├── ApprovalHeader
├── ApprovalStatusPanel
├── RequestContextPanel
│   ├── RequestedBy
│   ├── WorkflowReference
│   └── ExecutionReference
├── ProtectedOperationPanel
│   ├── OperationType
│   ├── TargetResource
│   ├── OperationSummary
│   ├── OperationDigest
│   └── EvidenceReferences
├── PolicyContextPanel
├── ExpiryPanel
└── ApprovalDecisionPanel
    ├── CommentField
    ├── ApproveButton
    └── RejectButton
```

## 14.2 Required review information

The reviewer should understand:

- What action is being requested.
- Which resource will be affected.
- Which tenant and environment are involved.
- Who requested the operation.
- Which workflow and execution initiated it.
- What evidence supports the request.
- Which policy requires approval.
- When the approval expires.
- Whether the operation is still valid.

If the backend cannot establish the exact operation being approved, the frontend must not provide a decision action.

## 14.3 Approval operation binding

The approval detail must represent an immutable operation binding.

Recommended binding attributes:

- Approval ID.
- Tenant ID.
- Resource ID.
- Resource version.
- Operation type.
- Operation digest.
- Execution ID.
- Workflow ID and version.
- Policy version.
- Expiry timestamp.

The frontend displays these details but must not calculate or redefine the authoritative digest.

## 14.4 Approval decision flow

```mermaid id="v9qv06"
sequenceDiagram
    actor Approver
    participant UI as Approval UI
    participant API as Approval API
    participant PDP as Policy Service
    participant Worker as Execution Worker

    Approver->>UI: Open approval
    UI->>API: Retrieve approval
    API-->>UI: Operation and policy context
    Approver->>UI: Select approve or reject
    UI->>Approver: Confirm decision
    Approver->>UI: Confirm
    UI->>API: Submit decision
    API->>API: Authenticate and authorize approver
    API->>PDP: Revalidate policy and operation binding
    PDP-->>API: Decision permitted
    API->>API: Record immutable decision
    API-->>UI: Decision recorded
    API->>Worker: Notify workflow
```

The final operation must be revalidated immediately before execution. An approval decision alone must not be treated as an unconditional authorization token.

## 14.5 Approval decision behavior

Before decision submission:

- Confirm that the request remains pending.
- Confirm that the request has not expired.
- Confirm the user has approval permission.
- Display the exact operation being reviewed.
- Require explicit user confirmation.

After submission:

- Disable duplicate submissions.
- Refresh approval state.
- Display the recorded outcome.
- Record or display the audit reference where available.

## 14.6 Unknown outcome

If the decision request times out:

- Do not immediately submit another decision with a new idempotency key.
- Retrieve the current approval state.
- Check whether the decision was recorded.
- If the state remains uncertain, display a reconciliation message.

## 14.7 Approval acceptance criteria

- Authorized users can view pending approvals.
- Approval details show the protected operation.
- Operation identity and digest are visible where permitted.
- Expired approvals cannot be decided.
- Users without permission cannot submit decisions.
- Duplicate decisions are prevented or handled idempotently.
- Decision outcomes are refreshed from backend state.
- The final protected operation is revalidated by backend policy.
- Approval records are auditable.

# 15. API Contract Requirements

## 15.1 Execution endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/executions` | List executions |
| POST | `/executions` | Submit execution |
| GET | `/executions/{id}` | Retrieve details |
| POST | `/executions/{id}/cancel` | Request cancellation |
| GET | `/executions/{id}/events` | Retrieve events |
| GET | `/executions/{id}/traces` | Retrieve trace data |

## 15.2 Trace endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/executions/{id}/traces` | Retrieve trace summary or spans |
| GET | `/executions/{id}/traces/{span_id}` | Retrieve span details |
| GET | `/executions/{id}/traces/{span_id}/artifacts` | Retrieve authorized artifacts |

## 15.3 Approval endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/approvals` | List approval requests |
| GET | `/approvals/{id}` | Retrieve approval |
| POST | `/approvals/{id}/decisions` | Submit decision |

These endpoints must be aligned with the approved OpenAPI contract.

# 16. Security Requirements

## 16.1 Execution security

- Verify execution access on every API request.
- Do not expose other tenant execution data.
- Do not expose credentials or raw secrets in traces.
- Validate cancellation permissions.
- Use idempotency for supported sensitive mutations.
- Avoid unsafe automatic retries.

## 16.2 Trace security

- Apply tenant-scoped access control.
- Apply field-level authorization where needed.
- Redact secrets and sensitive information.
- Restrict raw prompt and output visibility.
- Audit access to sensitive trace artifacts.
- Apply retention and deletion policies.

## 16.3 Approval security

- Backend must authorize the approver.
- Approval must bind to exact operation details.
- Approval must expire.
- Approval must not be reusable for a modified operation.
- Separation-of-duties requirements must be enforced.
- Final authorization must be re-evaluated before the side effect.
- All decisions must be auditable.

# 17. Observability

Frontend telemetry should capture:

- Execution submission success and failure.
- Execution detail loading latency.
- SSE connection and reconnection status.
- Event sequence gaps.
- Trace loading latency.
- Approval submission success and failure.
- Reconciliation outcomes.

Telemetry must avoid capturing raw prompts, credentials, sensitive tool arguments, or restricted approval content.

Use correlation IDs to connect frontend errors to backend traces.

# 18. Testing Strategy

## 18.1 Execution tests

- Submit valid workflow execution.
- Reject invalid input.
- Handle authorization failure.
- Handle idempotent duplicate submission.
- Reconcile unknown submission outcome.
- Monitor status changes.
- Request cancellation.
- Handle cancellation races.
- Handle stale execution events.

## 18.2 Realtime tests

- Initial connection.
- Event processing.
- Duplicate event detection.
- Sequence gap detection.
- Reconnection.
- Replay.
- Cursor expiration.
- Snapshot reconciliation.
- Tenant switching cleanup.

## 18.3 Trace tests

- Build correct parent-child hierarchy.
- Display operation details.
- Filter spans.
- Handle large traces.
- Redact sensitive content.
- Handle missing parent spans.
- Handle incomplete traces.

## 18.4 Approval tests

- Load approval inbox.
- Open approval detail.
- Display exact operation binding.
- Reject unauthorized decisions.
- Reject expired approval.
- Handle duplicate submission.
- Handle timeout reconciliation.
- Verify decision audit reference.

# 19. Implementation Backlog

| ID | Work item | Priority |
|---|---|---|
| FE-EXE-01 | Execution catalogue | P0 |
| FE-EXE-02 | Execution filters and pagination | P0 |
| FE-EXE-03 | Submission form | P0 |
| FE-EXE-04 | Idempotent submission | P0 |
| FE-EXE-05 | Execution details | P0 |
| FE-EXE-06 | Execution status and actions | P0 |
| FE-EXE-07 | SSE event client | P0 |
| FE-EXE-08 | Reconnection and reconciliation | P0 |
| FE-EXE-09 | Execution timeline | P0 |
| FE-TRC-01 | Trace hierarchy | P0 |
| FE-TRC-02 | Span details | P0 |
| FE-TRC-03 | Trace filters | P1 |
| FE-TRC-04 | Sensitive data handling | P0 |
| FE-APR-01 | Approval inbox | P0 |
| FE-APR-02 | Approval details | P0 |
| FE-APR-03 | Decision form | P0 |
| FE-APR-04 | Decision idempotency and reconciliation | P0 |
| FE-APR-05 | Approval audit presentation | P1 |

# 20. Definition of Done

The implementation is complete when:

- Execution submission uses the approved API contract.
- Exact workflow version is preserved.
- Sensitive submissions are idempotent.
- Execution states are displayed accurately.
- Cancellation behavior reflects backend state.
- SSE reconnection and reconciliation work.
- Timeline data is ordered and traceable.
- Trace hierarchy is correct.
- Trace data is protected and redacted.
- Approval details bind to exact operations.
- Approval decisions are authorized and auditable.
- Unknown outcomes are reconciled safely.
- Critical user journeys pass automated tests.
- Accessibility requirements are satisfied.
- Performance is validated with representative execution and trace volumes.

# 21. Open Decisions

1. Whether execution event history is fully replayable or has a bounded retention period.
2. Whether the frontend uses polling as fallback for all SSE failures.
3. Whether traces are returned as flat spans or prebuilt trees.
4. Whether raw prompt and output visibility is available in the MVP.
5. Whether artifact previews are included in the initial Trace Explorer.
6. Whether execution retry is part of the MVP.
7. Whether approval comments are mandatory for rejection.
8. Whether approval decisions require step-up authentication.
9. Whether trace export is supported.
10. Whether the timeline and trace views use separate API resources or a shared event model.

# 22. Final Architecture Decision

The Execution Console, Trace Explorer, and Human Approval capabilities will be implemented as independent frontend feature modules using approved backend APIs.

Execution monitoring will combine real-time event streaming with authoritative state reconciliation.

Trace visualization will provide structured operational explainability without exposing hidden chain-of-thought or unauthorized sensitive content.

Human approval will be implemented as a secure governance interaction bound to the exact protected operation. The backend remains responsible for authorization, policy evaluation, decision persistence, and final execution revalidation.

These capabilities complete the operational and governance interface required for the Agent Harness MVP.
