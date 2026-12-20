# Agent Harness Frontend MVP Integration Blueprint, End-to-End User Journeys & Implementation Readiness

**Document ID:** DOC-139  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / MVP Integration and Delivery Readiness

---

# 1. Purpose

This document defines the integrated implementation blueprint for the Agent Harness frontend MVP.

The previous frontend specifications defined individual modules and their requirements. This document consolidates them into one coherent implementation plan.

It establishes:

- MVP scope and boundaries.
- Frontend module dependencies.
- Application integration architecture.
- API integration requirements.
- Cross-module navigation and data relationships.
- End-to-end user journeys.
- Shared frontend capabilities.
- Implementation sequence.
- Integration and release gates.
- MVP acceptance criteria.

The objective is to avoid implementing isolated frontend screens that cannot operate together as a complete platform.

# 2. Frontend MVP Objectives

The frontend MVP must allow an authorized user to:

1. Authenticate and access the platform.
2. Select the appropriate tenant and environment.
3. View platform activity and operational health.
4. Register and manage agents.
5. Define and manage workflows.
6. Execute workflows.
7. Monitor execution progress.
8. Inspect execution traces and structured explanations.
9. Review and decide human approval requests.
10. Inspect generated artifacts.
11. View basic evaluation results.
12. Monitor usage, execution cost, and budget consumption.

The MVP must demonstrate a complete operational lifecycle:

**Configure → Validate → Publish → Execute → Observe → Approve → Inspect**

Advanced administration, optimization, and governance features can follow, but security, authorization, auditability, and execution reliability cannot be postponed.

# 3. MVP Scope

## 3.1 Included modules

| Module | MVP capability | Priority |
|---|---|---|
| Application Shell | Navigation, tenant and environment context | P0 |
| Authentication | Login, logout, session management | P0 |
| Dashboard | Operational overview | P1 |
| Agent Management | Create, edit, validate, publish | P0 |
| Workflow Management | Create, edit, validate, publish | P0 |
| Workflow Designer | Basic visual workflow editing | P0 |
| Execution Console | Submit and monitor executions | P0 |
| Trace Explorer | Timeline and structured trace details | P0 |
| Human Approval | Approval inbox and decisions | P0 |
| Artifact Management | Browse and download execution artifacts | P1 |
| Evaluation Center | Basic evaluation visibility | P1 |
| FinOps | Usage, execution costs, budget visibility | P1 |
| Knowledge Management | Basic source catalogue and ingestion status | P1 |
| Configuration & Release | Basic version and release visibility | P2 |

## 3.2 Deferred capabilities

The following can be implemented after the MVP:

- Advanced evaluation dataset management.
- Automated improvement recommendations.
- Advanced model optimization.
- Detailed cost forecasting.
- Advanced cost allocation.
- Advanced knowledge quality analysis.
- Complex multi-environment release orchestration.
- Advanced rollback automation.
- Platform-wide administration.
- Advanced analytics and custom reporting.

## 3.3 Non-negotiable MVP controls

The following are mandatory from the first release:

- Tenant isolation.
- Authentication and authorization.
- Backend policy enforcement.
- Secure credential handling.
- Execution audit trail.
- Tool authorization.
- Human approval enforcement.
- Idempotent sensitive mutations.
- Safe handling of unknown operation outcomes.
- Sensitive data redaction.
- Secure artifact access.
- Basic execution observability.

# 4. Integrated Frontend Architecture

## 4.1 Logical architecture

```mermaid
flowchart TB
    U[Platform User]

    subgraph FE["React Frontend"]
        SHELL[Application Shell]
        AUTH[Authentication and Tenant Context]
        DASH[Dashboard]
        BUILD[Agent and Workflow Management]
        EXEC[Execution Console]
        TRACE[Trace Explorer]
        APPROVAL[Human Approval]
        ART[Artifact Management]
        EVAL[Evaluation Center]
        FIN[FinOps]
        KNOW[Knowledge Management]
        RELEASE[Configuration and Release]
    end

    subgraph API["Platform API"]
        APIGW[API Gateway]
        IAM[Identity and Authorization]
        CATALOG[Agent and Workflow APIs]
        EXECAPI[Execution APIs]
        TRACEAPI[Observability APIs]
        APPROVALAPI[Approval APIs]
        ARTAPI[Artifact APIs]
        EVALAPI[Evaluation APIs]
        FINAPI[FinOps APIs]
        KNOWAPI[Knowledge APIs]
        RELAPI[Release APIs]
    end

    subgraph BACKEND["Backend Services"]
        CORE[Agent Harness Core]
        WF[Workflow Engine]
        POLICY[Policy and Guardrails]
        INTEGRATION[Integration Layer]
        STORE[(Platform Persistence)]
        TELEMETRY[Telemetry and Audit]
    end

    U --> SHELL
    SHELL --> AUTH
    SHELL --> DASH
    SHELL --> BUILD
    SHELL --> EXEC
    SHELL --> TRACE
    SHELL --> APPROVAL
    SHELL --> ART
    SHELL --> EVAL
    SHELL --> FIN
    SHELL --> KNOW
    SHELL --> RELEASE

    FE --> APIGW
    APIGW --> IAM
    APIGW --> CATALOG
    APIGW --> EXECAPI
    APIGW --> TRACEAPI
    APIGW --> APPROVALAPI
    APIGW --> ARTAPI
    APIGW --> EVALAPI
    APIGW --> FINAPI
    APIGW --> KNOWAPI
    APIGW --> RELAPI

    CATALOG --> CORE
    EXECAPI --> WF
    EXECAPI --> CORE
    APPROVALAPI --> POLICY
    CORE --> INTEGRATION
    WF --> STORE
    TRACEAPI --> TELEMETRY
    ARTAPI --> STORE
    EVALAPI --> STORE
    FINAPI --> STORE
```

The frontend communicates exclusively with platform APIs.

It must not connect directly to:

- LangGraph.
- LLM providers.
- Vector databases.
- Enterprise connectors.
- Internal message brokers.
- Worker processes.
- Secrets managers.

# 5. Frontend Technology Baseline

| Concern | Technology |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Routing | React Router |
| Server state | TanStack Query |
| Shared client state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Workflow designer | React Flow |
| Charts | Recharts |
| Tables | TanStack Table |
| API contracts | OpenAPI-generated types |
| Unit tests | Vitest |
| Component tests | React Testing Library |
| E2E tests | Playwright |
| Accessibility tests | axe-core |

Use the approved versions and configuration established in the frontend architecture and governance documents.

# 6. Application Structure

Recommended structure:

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── providers/
│   │   ├── router/
│   │   ├── layouts/
│   │   └── store/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── feedback/
│   │   ├── data-display/
│   │   └── forms/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── traces/
│   │   ├── approvals/
│   │   ├── artifacts/
│   │   ├── evaluations/
│   │   ├── finops/
│   │   ├── knowledge/
│   │   └── releases/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── permissions/
│   │   ├── telemetry/
│   │   ├── errors/
│   │   └── utils/
│   │
│   ├── hooks/
│   ├── types/
│   ├── styles/
│   └── main.tsx
│
├── tests/
│   ├── integration/
│   └── e2e/
│
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Feature modules must own their business-specific components, API adapters, hooks, schemas, and types.

Cross-feature dependencies should use explicitly exported contracts rather than importing internal implementation files.

# 7. Shared Integration Foundation

Before implementing business screens, establish the shared frontend integration foundation.

## 7.1 API client

The API client must support:

- Base URL configuration.
- Session propagation.
- Tenant context.
- Environment context where required.
- Request correlation IDs.
- Standard error handling.
- Request cancellation.
- Timeout handling.
- Idempotency keys.
- Optimistic concurrency using ETags where supported.

All API requests must pass through the shared client.

Feature modules must not create independent HTTP client implementations.

## 7.2 API error handling

Use RFC 9457 Problem Details or the approved platform error contract.

The frontend should normalize errors into a consistent model:

```typescript
export interface ApiError {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  correlationId?: string;
  retryable?: boolean;
}
```

Never display internal stack traces, secrets, or sensitive backend details.

## 7.3 Server state

Use TanStack Query for:

- Catalogue data.
- Details.
- Search results.
- Pagination.
- Status refresh.
- Mutation results.
- Cache invalidation.

Use stable query keys that include tenant and other relevant security context.

On tenant switching, clear or isolate cached data, invalidate active requests, and close tenant-scoped realtime subscriptions.

## 7.4 Realtime integration

Use Server-Sent Events initially for execution and ingestion updates where supported.

The frontend must support:

- Connection establishment.
- Reconnection.
- Duplicate event handling.
- Sequence number tracking.
- Gap detection.
- Snapshot reconciliation.
- Tenant-scoped subscription lifecycle.

A realtime event is a notification of state change, not necessarily the authoritative state itself.

After a sequence gap or reconnect, retrieve the current state from the API.

# 8. Integrated Navigation

Recommended navigation:

```text
Overview
  Dashboard

Build
  Agents
  Workflows
  Knowledge

Operate
  Executions
  Approvals
  Artifacts

Govern
  Evaluations
  FinOps
  Releases

Settings
  Profile
  Platform Settings
```

Navigation must be permission-aware.

Hiding a menu item is not authorization. Backend services must authorize every request.

## 8.1 Cross-module navigation

The frontend should preserve meaningful navigation relationships.

Examples:

- Agent details → related workflows.
- Workflow details → execution history.
- Execution details → trace explorer.
- Execution details → artifacts.
- Execution details → related approval.
- Evaluation results → evaluated agent or workflow version.
- Cost record → originating execution.
- Knowledge source → ingestion history.
- Release → included configuration versions.

Where possible, navigation should preserve the originating tenant and environment context.

# 9. Core Domain Relationships

The frontend must reflect these relationships:

```mermaid
erDiagram
    TENANT ||--o{ PROJECT : owns
    PROJECT ||--o{ AGENT : contains
    PROJECT ||--o{ WORKFLOW : contains

    AGENT ||--o{ AGENT_VERSION : has
    WORKFLOW ||--o{ WORKFLOW_VERSION : has

    WORKFLOW_VERSION }o--o{ AGENT_VERSION : references

    WORKFLOW_VERSION ||--o{ EXECUTION : starts
    EXECUTION ||--o{ TRACE_SPAN : produces
    EXECUTION ||--o{ ARTIFACT : produces
    EXECUTION ||--o{ APPROVAL_REQUEST : may_require
    EXECUTION ||--o{ USAGE_RECORD : generates

    AGENT_VERSION ||--o{ EVALUATION_RUN : evaluated_in
    WORKFLOW_VERSION ||--o{ EVALUATION_RUN : evaluated_in

    KNOWLEDGE_SOURCE ||--o{ INGESTION_JOB : has
    EVALUATION_RUN }o--|| DATASET_VERSION : uses

    CONFIGURATION_VERSION ||--o{ RELEASE_ITEM : included_in
    RELEASE ||--o{ RELEASE_ITEM : contains
    RELEASE ||--o{ PROMOTION : has
```

This diagram represents logical frontend relationships, not a final physical database schema.

# 10. End-to-End User Journey 1 — Create and Publish an Agent

## 10.1 Objective

An authorized user creates an agent, configures its capabilities, validates it, and publishes an immutable version.

## 10.2 Journey

1. User opens Agent Management.
2. User selects Create Agent.
3. User enters agent metadata.
4. User configures instructions and model settings.
5. User selects authorized tools.
6. User configures execution limits.
7. User defines input and output contracts.
8. User saves the draft.
9. User requests validation.
10. Frontend displays validation results.
11. User resolves blocking errors.
12. User publishes the agent.
13. Frontend displays the published version.

## 10.3 Acceptance criteria

- Drafts can be saved.
- Validation errors are actionable.
- Tool selection is permission-aware.
- Sensitive configuration values are protected.
- Published versions are immutable.
- Publication requires authorization.
- Version history is visible.

# 11. End-to-End User Journey 2 — Create and Publish a Workflow

## 11.1 Objective

An authorized user defines a workflow using published agent versions.

## 11.2 Journey

1. User opens Workflow Management.
2. User creates a workflow.
3. User adds workflow nodes.
4. User configures node properties.
5. User connects nodes.
6. User configures routing and conditions.
7. User selects agent versions.
8. User configures retry and timeout behavior.
9. User defines approval gates where needed.
10. User validates the workflow.
11. User resolves validation errors.
12. User publishes the workflow.

## 11.3 Acceptance criteria

- Workflow nodes and connections are editable.
- Invalid connections are rejected.
- Node configuration is schema-validated.
- Published agent versions are referenced explicitly.
- Workflow validation is backend-authoritative.
- Published workflow versions are immutable.

# 12. End-to-End User Journey 3 — Execute a Workflow

## 12.1 Objective

An authorized user starts a workflow execution and monitors its lifecycle.

## 12.2 Journey

1. User opens a published workflow.
2. User selects Execute.
3. Frontend displays the workflow input schema.
4. User provides input.
5. Frontend validates input.
6. User selects an allowed environment.
7. User reviews execution parameters.
8. User submits the execution.
9. Backend returns an execution ID.
10. Frontend navigates to execution details.
11. Frontend retrieves execution state.
12. Frontend subscribes to execution events.
13. Frontend updates status and progress.
14. User can inspect timeline and trace details.

## 12.3 Important behavior

Execution submission must use an idempotency key.

If the request times out, the frontend must reconcile the outcome using the original idempotency context or an authoritative execution lookup.

It must not blindly submit another execution.

## 12.4 Acceptance criteria

- Input validation is available.
- Execution submission is protected.
- Duplicate submissions are controlled.
- Execution status is visible.
- Realtime updates work.
- Reconnection recovers current state.
- Errors are actionable and safe.

# 13. End-to-End User Journey 4 — Investigate an Execution

## 13.1 Objective

An operator investigates execution behavior and understands what happened.

## 13.2 Journey

1. User opens Executions.
2. User filters by workflow, agent, status, or date.
3. User selects an execution.
4. Frontend displays execution metadata.
5. User opens the timeline.
6. User selects a workflow or agent span.
7. User inspects LLM and tool operation metadata.
8. User reviews structured decision explanations.
9. User navigates to related artifacts.
10. User reviews errors and retry history.

## 13.3 Explainability requirements

The interface may show:

- Operation selected.
- Structured reason codes.
- Evidence references.
- Policy decision.
- Tool invocation metadata.
- Model and provider metadata.
- Execution timing.
- Input/output references where authorized.

The interface must not expose hidden chain-of-thought.

## 13.4 Acceptance criteria

- Trace hierarchy is navigable.
- Parent-child relationships are preserved.
- Sensitive data is redacted.
- Trace access is tenant-scoped.
- Missing trace data is clearly identified.
- Execution and trace correlation IDs are available.

# 14. End-to-End User Journey 5 — Human Approval

## 14.1 Objective

An authorized human reviews a sensitive operation before the backend permits execution.

## 14.2 Journey

1. User opens the approval inbox.
2. User selects a pending request.
3. Frontend displays the requested operation.
4. User inspects the target resource.
5. User reviews operation parameters.
6. User reviews supporting evidence.
7. User reviews policy context.
8. User approves or rejects.
9. Frontend submits the decision.
10. Backend validates approver authorization and request validity.
11. Frontend displays the authoritative decision status.

## 14.3 Approval binding

The approval must be bound to:

- Tenant.
- Execution.
- Workflow version.
- Exact operation.
- Target resource.
- Resource version or equivalent revision.
- Operation digest.
- Policy version.
- Approver identity.
- Expiry.

Approval is not authorization to execute any other operation.

The backend must revalidate the operation, current permissions, resource version, policy, and approval validity immediately before the side effect.

## 14.4 Acceptance criteria

- Only authorized approvers can decide.
- Approval details identify the exact operation.
- Stale or expired requests cannot be approved.
- Decision submission is idempotent.
- Approval history is auditable.
- Frontend cannot directly execute the protected operation.

# 15. End-to-End User Journey 6 — Inspect Artifacts

## 15.1 Objective

A user accesses outputs generated by an execution.

## 15.2 Journey

1. User opens an execution.
2. User selects Artifacts.
3. Frontend loads associated artifact metadata.
4. User selects an artifact.
5. Frontend displays safe preview where supported.
6. User requests download if authorized.
7. Backend validates access.
8. Frontend retrieves the artifact through the approved download mechanism.

## 15.3 Acceptance criteria

- Artifact provenance is visible.
- Artifact metadata is available.
- Preview is restricted to safe formats.
- Downloads are authorized.
- Tenant boundaries are preserved.
- Retention and classification are displayed where applicable.

# 16. End-to-End User Journey 7 — Review Evaluation Results

## 16.1 Objective

An authorized user reviews evaluation results before accepting a candidate version.

## 16.2 Journey

1. User opens Evaluation Center.
2. User selects an evaluation run.
3. Frontend displays target and dataset versions.
4. User inspects quality metrics.
5. User inspects reliability metrics.
6. User inspects security results.
7. User inspects cost and performance.
8. User compares baseline and candidate.
9. User reviews failed cases.
10. User determines whether further review is required.

## 16.3 Acceptance criteria

- Evaluation reproducibility metadata is visible.
- Quality and security results remain separate.
- Critical security failures are prominent.
- Comparison compatibility is displayed.
- Release readiness is backend-derived.

# 17. End-to-End User Journey 8 — Monitor FinOps

## 17.1 Objective

An authorized user monitors platform consumption and budget usage.

## 17.2 Journey

1. User opens FinOps.
2. Frontend loads cost summary.
3. User selects a tenant or project.
4. User reviews usage by model and agent.
5. User opens an execution cost breakdown.
6. User inspects budget consumption.
7. User reviews budget alerts.
8. User investigates unusually expensive executions.

## 17.3 Acceptance criteria

- Usage and cost are distinguishable.
- Cost currency is visible.
- Estimated and reconciled values are distinguishable.
- Budget status is backend-derived.
- Cost records can be traced to executions where possible.
- Financial information respects permissions.

# 18. Cross-Module Integration Contracts

## 18.1 Agent to Workflow

A workflow must reference an exact agent version or an explicit governed version policy.

The frontend must display the referenced version and detect unavailable or deprecated references.

## 18.2 Workflow to Execution

An execution must reference:

- Workflow ID.
- Workflow version.
- Environment.
- Initiating identity.
- Execution ID.

## 18.3 Execution to Trace

Trace records must include correlation identifiers that allow navigation from an execution to its trace.

## 18.4 Execution to Approval

Approval requests must identify the execution and exact protected operation.

## 18.5 Execution to Artifact

Artifacts must preserve execution provenance.

## 18.6 Execution to FinOps

Usage records and cost records should reference the execution where applicable.

## 18.7 Evaluation to Configuration

Evaluation runs must reference exact agent, workflow, dataset, evaluator, and relevant configuration versions.

## 18.8 Release to Configuration

A release must reference immutable configuration versions and explicit target environment information.

# 19. Global UX Requirements

Every feature page must support:

- Loading state.
- Empty state.
- Error state.
- Permission-denied state.
- Not-found state.
- Partial-data state where applicable.
- Retry behavior where safe.
- Responsive layout.
- Keyboard accessibility.

## 19.1 Loading

Use skeletons for structured page content and tables.

Avoid showing misleading placeholder values as actual data.

## 19.2 Empty states

Empty states should explain:

- Why no data is available.
- Whether the user can create something.
- What action is available next.

## 19.3 Error states

Errors should distinguish:

- Network failure.
- Session expiration.
- Authorization failure.
- Validation failure.
- Conflict.
- Rate limit.
- Service unavailable.
- Unknown mutation outcome.

Unknown outcomes must lead to reconciliation, not an automatic retry.

# 20. Permission Model

The frontend should consume effective permissions from the platform.

Representative permission names:

```text
agent.read
agent.create
agent.update
agent.publish

workflow.read
workflow.create
workflow.update
workflow.publish

execution.read
execution.create
execution.cancel

trace.read
artifact.read
artifact.download

approval.read
approval.decide

evaluation.read
evaluation.run

finops.read
budget.read
budget.manage

knowledge.read
knowledge.manage

release.read
release.create
release.promote
release.rollback
```

These permissions are illustrative and must align with the backend authorization model.

The UI should use permissions to:

- Control navigation visibility.
- Enable or disable actions.
- Explain unavailable actions.
- Prevent accidental submission of unauthorized operations.

Backend authorization remains mandatory for every request.

# 21. API Integration Readiness

Before feature implementation, backend APIs must provide a stable contract.

## 21.1 Mandatory API capabilities

| Capability | Minimum API support |
|---|---|
| Authentication | Login/session/logout or OIDC integration |
| Tenant context | Authorized tenant discovery and selection |
| Agent | CRUD, validation, publication, version history |
| Workflow | CRUD, validation, publication, version history |
| Execution | Submission, status, list, detail, cancellation |
| Events | SSE or equivalent realtime event stream |
| Trace | Trace and span retrieval |
| Approval | Inbox, detail, decision |
| Artifact | List, detail, authorized download |
| Evaluation | Run list and details |
| FinOps | Usage, cost, budget summary |
| Knowledge | Source list and ingestion status |

## 21.2 API contract rules

- OpenAPI is the source of truth.
- Generate TypeScript types from approved contracts.
- Use stable error codes.
- Define pagination and filtering consistently.
- Define concurrency behavior.
- Define idempotency semantics.
- Define tenant scoping.
- Define timestamp and timezone conventions.
- Document authorization requirements.
- Provide representative contract fixtures.

## 21.3 API dependencies

Frontend implementation must not invent backend behavior when an API is missing.

Use an explicit dependency record:

| Dependency | Status |
|---|---|
| API endpoint exists | Confirmed / Missing |
| OpenAPI schema exists | Confirmed / Missing |
| Authorization defined | Confirmed / Missing |
| Error behavior defined | Confirmed / Missing |
| Idempotency defined | Confirmed / Missing |
| Tests available | Confirmed / Missing |

A feature cannot be considered integrated merely because a mock response renders successfully.

# 22. Mocking Strategy

Mocks may be used for early frontend development.

However:

- Mock data must be clearly separated from production API adapters.
- Mock behavior must follow the approved API contract.
- Mock mode must be explicit.
- Mock authentication must not be confused with production authentication.
- Mocks must not silently activate in production builds.

Use MSW for controlled API simulation where appropriate.

Contract tests must verify that frontend expectations match backend schemas.

# 23. Integration Testing

## 23.1 Feature integration

Verify relationships between:

- Agents and workflows.
- Workflows and executions.
- Executions and traces.
- Executions and approvals.
- Executions and artifacts.
- Executions and FinOps.
- Evaluations and versions.
- Releases and configurations.

## 23.2 Critical end-to-end tests

| Test ID | Scenario | Expected result |
|---|---|---|
| E2E-001 | Login and select tenant | Authorized application context |
| E2E-002 | Create and publish agent | Immutable version published |
| E2E-003 | Create and publish workflow | Valid version published |
| E2E-004 | Execute workflow | Execution created exactly once |
| E2E-005 | Monitor execution | Status reconciles with backend |
| E2E-006 | Inspect trace | Authorized trace details displayed |
| E2E-007 | Approve operation | Valid decision recorded |
| E2E-008 | Reject operation | Rejected operation not executed |
| E2E-009 | Download artifact | Authorized content retrieved |
| E2E-010 | Inspect evaluation | Versioned evaluation displayed |
| E2E-011 | Inspect cost | Execution cost displayed |
| E2E-012 | Switch tenant | Previous tenant data inaccessible |
| E2E-013 | Session expires | Protected operations blocked |
| E2E-014 | Promotion request times out | Outcome reconciled without duplicate promotion |

# 24. Security Integration Testing

The following scenarios must be tested:

1. User cannot access another tenant's data by changing URL identifiers.
2. User cannot download an unauthorized artifact.
3. User cannot approve an operation without permission.
4. User cannot reuse an expired approval.
5. User cannot execute a workflow without required permissions.
6. User cannot promote a release without required authorization.
7. Frontend cache does not expose data after tenant switching.
8. Sensitive fields are not persisted in browser storage.
9. Untrusted artifact content cannot execute in the application origin.
10. API errors do not reveal sensitive implementation details.

Authorization must be tested at the backend boundary as well as through frontend behavior.

# 25. Observability and Diagnostics

The frontend should capture:

- Application errors.
- API failures.
- Navigation failures.
- Realtime connection failures.
- Performance metrics.
- Client-side correlation context.

Where supported, requests should include W3C trace context and a request correlation identifier.

Frontend telemetry must not capture:

- Access tokens.
- Passwords.
- Secrets.
- Raw sensitive prompts.
- Unauthorized artifact contents.
- Unredacted PII.

Support diagnostics should allow an operator to identify a failed request using its correlation ID.

# 26. Performance Requirements

The frontend must follow the performance targets defined in DOC-126.

Initial quality gates include:

- Lazy loading of feature routes.
- Paginated API queries.
- Virtualization for large tables where needed.
- Debounced search.
- Efficient trace rendering.
- Controlled chart rendering.
- Bounded realtime event processing.
- Avoiding unnecessary global state updates.

Performance testing should use realistic execution, trace, artifact, and evaluation data volumes.

# 27. Accessibility Requirements

The MVP must target WCAG 2.2 AA.

Important requirements:

- Keyboard-accessible navigation.
- Visible focus indicators.
- Accessible dialogs.
- Screen-reader labels.
- Semantic tables.
- Accessible status indicators.
- Text alternatives for charts.
- Keyboard-operable workflow designer.
- Accessible trace hierarchy navigation.
- Accessible approval decision controls.

Color must not be the only indicator of execution, approval, or release status.

# 28. Implementation Roadmap

## Phase 0 — Frontend Foundation

Deliver:

- Vite and React setup.
- TypeScript strict configuration.
- Design system.
- Application shell.
- Router.
- API client.
- Error handling.
- Authentication integration foundation.
- Test infrastructure.
- CI quality gates.

Exit criteria:

- Application builds.
- Routes work.
- API client is available.
- Test suite executes.
- Authentication integration path is validated.

## Phase 1 — Identity and Core Catalogue

Deliver:

- Login and session handling.
- Tenant context.
- Dashboard foundation.
- Agent catalogue.
- Agent details.
- Agent forms.
- Workflow catalogue.
- Workflow details.

Exit criteria:

- Authenticated users can access authorized catalogues.
- Tenant switching isolates data.
- Agent and workflow APIs are integrated.

## Phase 2 — Agent and Workflow Authoring

Deliver:

- Agent editor.
- Agent validation.
- Agent publication.
- Workflow designer.
- Node configuration.
- Workflow validation.
- Workflow publication.

Exit criteria:

- Agent and workflow lifecycle works end to end.
- Published versions are visible.
- Backend validation is authoritative.

## Phase 3 — Execution Operations

Deliver:

- Execution submission.
- Execution catalogue.
- Execution details.
- Status updates.
- Cancellation.
- Realtime event integration.

Exit criteria:

- A user can submit and monitor an execution.
- Unknown submission outcomes are reconciled.
- Duplicate execution submissions are controlled.

## Phase 4 — Trace and Approval

Deliver:

- Execution timeline.
- Trace explorer.
- Structured explainability.
- Approval inbox.
- Approval details.
- Approval decisions.

Exit criteria:

- Users can investigate executions.
- Sensitive operations require backend-enforced approval.
- Approval decisions are auditable.

## Phase 5 — Artifacts and Operational Visibility

Deliver:

- Artifact catalogue.
- Artifact details.
- Secure download.
- Evaluation visibility.
- FinOps dashboard.
- Basic usage and budget views.
- Knowledge source visibility.

Exit criteria:

- Execution outputs can be inspected.
- Basic evaluation and cost data are available.
- Access boundaries are verified.

## Phase 6 — Release and Advanced Features

Deliver:

- Configuration version views.
- Release catalogue.
- Validation visibility.
- Promotion interfaces.
- Rollback visibility.
- Advanced evaluation and FinOps capabilities.

Exit criteria:

- Release lifecycle is traceable.
- Promotion and rollback are authorized.
- Advanced modules follow the established contracts.

# 29. Delivery Dependencies

```mermaid
flowchart TD
    A[Frontend Foundation] --> B[Authentication and Tenant Context]
    B --> C[Agent Management]
    B --> D[Workflow Management]

    C --> E[Workflow Agent Version Integration]
    D --> F[Execution Submission]

    E --> F
    F --> G[Execution Monitoring]
    G --> H[Trace Explorer]
    G --> I[Approval Integration]
    G --> J[Artifact Integration]
    G --> K[FinOps Integration]

    C --> L[Evaluation Integration]
    D --> L

    B --> M[Knowledge Management]
    C --> N[Configuration and Release]
    D --> N
```

This sequence identifies logical dependencies, not a requirement to wait until an entire module is complete before starting parallel work.

# 30. Delivery Governance

Each implementation story must include:

- Requirement IDs.
- User story.
- Acceptance criteria.
- API dependencies.
- Permission requirements.
- Loading and error states.
- Security considerations.
- Unit and integration tests.
- E2E test impact.
- Documentation updates.

Each pull request must demonstrate:

- TypeScript validation.
- Lint success.
- Relevant tests.
- Build success.
- No accidental secrets.
- No unauthorized API bypass.
- No unresolved critical accessibility issue.

# 31. MVP Definition of Done

The frontend MVP is ready when all of the following are true.

## Functional

- Authentication works.
- Tenant context works.
- Agent management works.
- Workflow management works.
- Workflow execution works.
- Execution monitoring works.
- Trace inspection works.
- Approval review works.
- Artifact inspection works.
- Basic evaluation visibility works.
- Basic FinOps visibility works.

## Integration

- API contracts are aligned.
- Shared API client is used.
- Error handling is consistent.
- Realtime state reconciliation works.
- Cross-module navigation works.
- Tenant context is preserved.

## Security

- Backend authorization is enforced.
- Tenant isolation is tested.
- Sensitive data is protected.
- Approval is bound to exact operations.
- Artifact downloads are authorized.
- Secrets are not exposed in the browser.
- Sensitive mutations use safe idempotency behavior.

## Quality

- Automated tests pass.
- Critical user journeys pass E2E tests.
- WCAG 2.2 AA requirements are addressed.
- Performance targets are measured.
- Errors are observable and diagnosable.

## Operations

- Build and deployment configuration is documented.
- Environment configuration is externalized.
- Runtime errors are monitored.
- Release process is documented.
- Support diagnostics are available.

# 32. Implementation Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Backend APIs are incomplete | Frontend rework | API-first contract agreement |
| Mock behavior diverges from backend | Integration failures | Contract tests |
| Tenant cache leakage | Security incident | Tenant-scoped query keys and cache isolation |
| Unreliable realtime events | Incorrect execution display | Snapshot reconciliation |
| Duplicate mutations | Duplicate operations | Idempotency and outcome reconciliation |
| Workflow designer complexity | Delivery delays | Start with a constrained node set |
| Large trace datasets | Poor performance | Pagination and lazy loading |
| Unsafe artifact preview | XSS or data exposure | Safe rendering and isolation |
| Inconsistent permissions | Unauthorized actions | Centralized permission model |
| Scope expansion | MVP delays | Enforce MVP boundaries |

# 33. Final Architecture Decision

The Agent Harness frontend MVP will be delivered incrementally using a feature-oriented React architecture.

The shared foundation—authentication, tenant context, API client, error handling, design system, routing, and testing—must be established before implementing dependent feature modules.

Agent and workflow management form the configuration foundation. Execution, trace exploration, and human approval form the operational core. Artifacts, evaluation, FinOps, and knowledge management provide supporting visibility and governance.

All frontend features must consume stable platform APIs and preserve the backend as the authoritative source for authorization, validation, execution state, approval enforcement, cost calculation, and release control.

The MVP will prioritize a complete, secure, observable agent execution lifecycle over implementing every advanced platform module.

**The release criterion is an integrated and demonstrably secure execution journey, not the number of completed screens.**
