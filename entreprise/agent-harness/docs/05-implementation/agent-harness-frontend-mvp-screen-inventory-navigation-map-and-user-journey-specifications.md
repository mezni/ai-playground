# Agent Harness Frontend MVP Screen Inventory, Navigation Map & User Journey Specifications

**Document ID:** DOC-129  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / UX Specification

---

# 1. Purpose

This document defines the screen inventory and navigation model for the Agent Harness MVP.

It establishes:

- Application navigation hierarchy.
- Frontend route structure.
- MVP screen inventory.
- Screen responsibilities.
- User journeys.
- Required screen data.
- User actions and permissions.
- Loading, empty, error, and success states.
- Responsive behavior.
- Screen-level acceptance criteria.

This document is the functional bridge between the frontend architecture and implementation.

# 2. MVP UX Objectives

The MVP interface must allow users to:

1. Authenticate and access their authorized tenant.
2. Understand platform activity.
3. Browse and manage agent definitions.
4. Create and validate agent definitions.
5. Browse and manage workflows.
6. Design and publish workflows.
7. Submit workflow executions.
8. Monitor execution progress.
9. Inspect execution traces.
10. Review and process human approvals.

The interface must prioritize operational clarity over visual complexity.

# 3. UX Principles

## 3.1 Clear operational context

Users must always understand:

- Which tenant they are working in.
- Which environment they are using.
- Which resource they are viewing.
- Which version is active.
- Whether an operation is a draft, published, running, or completed.

## 3.2 Progressive disclosure

Show essential information first.

Advanced technical details should be available when users need them without overwhelming ordinary workflows.

## 3.3 Consistent interaction patterns

Use consistent patterns for:

- Create and edit forms.
- Validation messages.
- Confirmation dialogs.
- Version selection.
- Status indicators.
- Tables and filters.
- Notifications.
- Error handling.

## 3.4 Explainable operations

Users must be able to understand what the platform did through:

- Execution timelines.
- Agent and tool activity.
- Structured decision records.
- Policy results.
- Evidence references.
- Error classifications.

Do not expose hidden chain-of-thought.

## 3.5 Secure-by-design UX

The interface must:

- Respect backend authorization.
- Avoid exposing unauthorized resources.
- Protect sensitive data.
- Require confirmation for destructive operations.
- Clearly identify privileged actions.
- Avoid implying that a UI restriction is a security boundary.

# 4. Application Navigation

## 4.1 Primary navigation hierarchy

```text
Agent Harness
│
├── Overview
│
├── Build
│   ├── Agents
│   └── Workflows
│
├── Operate
│   ├── Executions
│   ├── Approvals
│   └── Traces
│
└── Settings
    └── Profile and Session
```

This is the MVP navigation structure.

Advanced platform capabilities will be introduced in later releases.

## 4.2 Navigation behavior

- The sidebar contains primary modules.
- The active module is visually highlighted.
- Breadcrumbs identify the current resource hierarchy.
- The header contains tenant and environment context.
- The user menu contains profile and session actions.
- Navigation items are permission-aware.
- Deep links to authorized resources are supported.

# 5. Route Structure

Recommended React Router structure:

```text
/
├── /login
├── /auth/callback
│
└── /app
    ├── /dashboard
    │
    ├── /agents
    │   ├── /new
    │   └── /:agentId
    │       ├── /overview
    │       ├── /edit
    │       └── /versions
    │
    ├── /workflows
    │   ├── /new
    │   └── /:workflowId
    │       ├── /overview
    │       ├── /designer
    │       ├── /edit
    │       └── /versions
    │
    ├── /executions
    │   └── /:executionId
    │       ├── /overview
    │       ├── /timeline
    │       └── /trace
    │
    ├── /approvals
    │   └── /:approvalId
    │
    └── /settings
        └── /profile
```

Route naming must remain stable once external links and bookmarks depend on it.

# 6. Screen Inventory

## 6.1 MVP screen catalogue

| ID | Screen | Route | Priority |
|---|---|---|---|
| SCR-001 | Login | `/login` | P0 |
| SCR-002 | Dashboard | `/app/dashboard` | P0 |
| SCR-003 | Agent List | `/app/agents` | P0 |
| SCR-004 | Create Agent | `/app/agents/new` | P0 |
| SCR-005 | Agent Details | `/app/agents/:agentId` | P0 |
| SCR-006 | Edit Agent | `/app/agents/:agentId/edit` | P0 |
| SCR-007 | Agent Versions | `/app/agents/:agentId/versions` | P0 |
| SCR-008 | Workflow List | `/app/workflows` | P0 |
| SCR-009 | Create Workflow | `/app/workflows/new` | P0 |
| SCR-010 | Workflow Details | `/app/workflows/:workflowId` | P0 |
| SCR-011 | Workflow Designer | `/app/workflows/:workflowId/designer` | P0 |
| SCR-012 | Workflow Versions | `/app/workflows/:workflowId/versions` | P0 |
| SCR-013 | Execution List | `/app/executions` | P0 |
| SCR-014 | Execution Details | `/app/executions/:executionId` | P0 |
| SCR-015 | Execution Timeline | `/app/executions/:executionId/timeline` | P0 |
| SCR-016 | Trace Explorer | `/app/executions/:executionId/trace` | P0 |
| SCR-017 | Approval Inbox | `/app/approvals` | P0 |
| SCR-018 | Approval Details | `/app/approvals/:approvalId` | P0 |
| SCR-019 | User Settings | `/app/settings/profile` | P1 |

# 7. Shared Application Shell

The application shell is visible on all authenticated routes.

## 7.1 Header

Required elements:

- Application logo and name.
- Tenant selector.
- Environment indicator.
- Notifications entry point.
- User menu.

The tenant selector must only display authorized tenant memberships.

The environment indicator must distinguish development, test, staging, and production.

## 7.2 Sidebar

Required sections:

- Overview.
- Build.
- Operate.
- Settings.

The sidebar must support:

- Collapsed and expanded states.
- Active route indication.
- Keyboard navigation.
- Permission-aware visibility.
- Responsive behavior.

## 7.3 Main content area

Every screen must support:

- Page title.
- Breadcrumbs where useful.
- Primary action.
- Main content.
- Contextual actions.
- Feedback states.

# 8. Screen Specifications

## SCR-001 — Login

**Route:** `/login`

**Purpose:** Authenticate the user.

### Components

- Application identity.
- Sign-in action.
- Authentication error area.
- Optional enterprise identity provider information.

### Behavior

- Redirect to the approved OIDC authentication flow.
- Return to the intended destination after successful authentication.
- Display safe error information.
- Prevent authenticated users from unnecessarily returning to the login screen.

### Acceptance criteria

- Login uses the approved identity architecture.
- Authentication is not implemented using a custom password store in the frontend.
- Session handling follows the security architecture.
- Authentication failures are clearly communicated.

## SCR-002 — Dashboard

**Route:** `/app/dashboard`

**Purpose:** Provide a summary of platform activity.

### Layout

```text
Dashboard
│
├── Welcome and tenant context
│
├── Summary cards
│   ├── Total executions
│   ├── Running executions
│   ├── Successful executions
│   └── Failed executions
│
├── Recent executions
│
├── Recent activity
│
└── Pending approvals
```

### Data dependencies

- Dashboard summary API.
- Recent executions API.
- Recent activity API.
- Approval summary API.

### Actions

- Open execution details.
- Open agent catalogue.
- Open workflow catalogue.
- Open approval inbox.

### Acceptance criteria

- Metrics are tenant-scoped.
- Data freshness is indicated where relevant.
- Empty states explain how to get started.
- Loading and failure states are implemented.

## SCR-003 — Agent List

**Route:** `/app/agents`

**Purpose:** Browse and manage agent definitions.

### Layout

- Page title and description.
- Search.
- Status filter.
- Create agent action.
- Agent table.

### Table columns

| Column | Description |
|---|---|
| Name | Agent name |
| Description | Short purpose |
| Version | Current published or draft version |
| Status | Draft, published, archived |
| Updated | Last update |
| Actions | View, edit, publish where authorized |

### Actions

- Create agent.
- View details.
- Edit draft.
- View versions.

### Acceptance criteria

- Search and filters work.
- Pagination is supported.
- Empty state provides a create action.
- Unauthorized actions are not offered.
- Backend authorization remains authoritative.

## SCR-004 — Create Agent

**Route:** `/app/agents/new`

**Purpose:** Create an agent definition.

### Form sections

1. General information.
2. Role and instructions.
3. Model profile.
4. Tools and capabilities.
5. Execution limits.
6. Input contract.
7. Output contract.

### Form actions

- Save draft.
- Validate.
- Cancel.

### Validation

- Required fields.
- Valid identifiers.
- Valid model profile.
- Approved tools.
- Valid JSON Schema contracts.
- Execution limits within permitted ranges.

### Acceptance criteria

- Validation errors are associated with relevant fields.
- Unsaved changes are protected.
- Save operation handles concurrency and failure.
- Secrets are not embedded in agent definitions.

## SCR-005 — Agent Details

**Route:** `/app/agents/:agentId`

**Purpose:** Display agent configuration and lifecycle information.

### Sections

- Overview.
- Instructions summary.
- Model profile.
- Tools.
- Limits.
- Input/output contracts.
- Version information.
- Audit information where authorized.

### Actions

- Edit draft.
- Validate.
- Publish.
- View versions.

Published versions must be clearly distinguished from drafts.

## SCR-006 — Edit Agent

**Route:** `/app/agents/:agentId/edit`

**Purpose:** Modify an agent draft.

### Acceptance criteria

- Published versions cannot be silently modified.
- Draft changes are saved explicitly or through controlled autosave.
- Concurrent updates are detected.
- Validation feedback is available.
- Unsaved changes are communicated.

## SCR-007 — Agent Versions

**Route:** `/app/agents/:agentId/versions`

**Purpose:** Inspect agent version history.

### Required information

- Version identifier.
- Publication timestamp.
- Publisher.
- Status.
- Configuration summary.

The user can inspect a version without changing it.

## SCR-008 — Workflow List

**Route:** `/app/workflows`

**Purpose:** Browse available workflows.

### Table columns

- Workflow name.
- Description.
- Version.
- Status.
- Last updated.
- Owner.
- Actions.

### Actions

- Create workflow.
- View workflow.
- Open designer.
- View versions.

## SCR-009 — Create Workflow

**Route:** `/app/workflows/new`

**Purpose:** Create a workflow draft.

### Fields

- Workflow name.
- Description.
- Business purpose.
- Tags.
- Initial configuration.

After creation, the user can open the visual designer.

## SCR-010 — Workflow Details

**Route:** `/app/workflows/:workflowId`

**Purpose:** Display workflow metadata and lifecycle.

### Sections

- Overview.
- Node summary.
- Dependencies.
- Version.
- Publication status.
- Recent executions.

### Actions

- Open designer.
- Validate.
- Publish.
- View versions.
- Execute if authorized and eligible.

## SCR-011 — Workflow Designer

**Route:** `/app/workflows/:workflowId/designer`

**Purpose:** Visually design a workflow.

### Layout

```text
Workflow Designer
│
├── Header
│   ├── Workflow name
│   ├── Save status
│   ├── Validate
│   └── Publish
│
├── Node Palette
│
├── Canvas
│
└── Properties Panel
```

### Initial node types

- Start.
- End.
- Agent.
- Condition.
- Parallel.
- Join.
- Approval.
- Tool.
- Delay.
- Transform.

### Interactions

- Drag nodes onto canvas.
- Connect nodes.
- Select nodes.
- Edit properties.
- Delete nodes.
- Zoom and pan.
- Validate workflow.

### Acceptance criteria

- Nodes have stable identifiers.
- Connections are persisted.
- Invalid connections are reported.
- Properties are validated.
- Keyboard-accessible alternatives are provided for essential operations.
- Canvas state is saved through the workflow API.
- Unsaved changes are clearly indicated.
- The backend remains authoritative for workflow validation.

## SCR-012 — Workflow Versions

**Route:** `/app/workflows/:workflowId/versions`

**Purpose:** Inspect workflow history.

### Required information

- Version.
- Publication status.
- Published timestamp.
- Publisher.
- Dependency summary.

A published workflow version is immutable.

## SCR-013 — Execution List

**Route:** `/app/executions`

**Purpose:** Browse workflow executions.

### Filters

- Status.
- Workflow.
- Agent.
- Date range.
- Initiating user where authorized.

### Table columns

- Execution ID.
- Workflow.
- Status.
- Started.
- Duration.
- Initiator.
- Actions.

### Actions

- View execution.
- Open timeline.
- Open trace.

## SCR-014 — Execution Details

**Route:** `/app/executions/:executionId`

**Purpose:** Display the execution overview.

### Sections

- Execution status.
- Workflow and version.
- Input summary, subject to visibility policy.
- Start and completion time.
- Current stage.
- Execution outcome.
- Related artifacts.
- Related approvals.

### Actions

- View timeline.
- View trace.
- Request cancellation when eligible.

Sensitive inputs and outputs must follow backend redaction and authorization policies.

## SCR-015 — Execution Timeline

**Route:** `/app/executions/:executionId/timeline`

**Purpose:** Present execution progression chronologically.

### Timeline information

- Workflow started.
- Agent invoked.
- LLM call.
- Tool call.
- Approval requested.
- Approval decision.
- Agent completed.
- Workflow completed or failed.

### Acceptance criteria

- Events are ordered correctly.
- Event timestamps are displayed.
- Duplicate events are handled.
- Missing sequence numbers trigger reconciliation.
- Long timelines remain usable.

## SCR-016 — Trace Explorer

**Route:** `/app/executions/:executionId/trace`

**Purpose:** Inspect execution spans and structured operational evidence.

### Layout

```text
Trace Explorer
│
├── Execution summary
│
├── Trace hierarchy
│   ├── Workflow span
│   ├── Agent span
│   ├── LLM span
│   ├── Tool span
│   └── Integration span
│
└── Selected span details
    ├── Timing
    ├── Status
    ├── Attributes
    ├── Token usage
    ├── Cost
    └── Structured decision evidence
```

### Acceptance criteria

- Parent-child span relationships are visible.
- Duration is displayed.
- Errors are identifiable.
- Sensitive attributes are redacted.
- Trace and correlation IDs can be copied.
- Structured decisions are shown without hidden chain-of-thought.

## SCR-017 — Approval Inbox

**Route:** `/app/approvals`

**Purpose:** Provide a centralized list of pending human tasks.

### Filters

- Pending.
- Approved.
- Rejected.
- Expired.
- Assigned to me.

### Table columns

- Approval ID.
- Operation.
- Workflow.
- Requested by.
- Risk level.
- Created.
- Expiry.
- Status.

### Actions

- Review approval.
- Open associated execution.

## SCR-018 — Approval Details

**Route:** `/app/approvals/:approvalId`

**Purpose:** Provide enough information for an authorized decision.

### Sections

- Request summary.
- Operation details.
- Target resource.
- Exact operation parameters.
- Resource version.
- Risk classification.
- Evidence.
- Policy context.
- Expiry.
- Decision history.

### Actions

- Approve.
- Reject.
- Request clarification where supported.

### Acceptance criteria

- Exact operation context is visible.
- Approval expiry is visible.
- Approver authorization is validated by backend.
- Duplicate decisions are prevented.
- The approval is bound to the exact operation.
- The interface distinguishes approval from successful execution.

## SCR-019 — User Settings

**Route:** `/app/settings/profile`

**Priority:** P1

**Purpose:** Display basic user and session information.

### Sections

- Profile information.
- Active tenant memberships.
- Session information.
- Sign-out action.

Do not implement sensitive identity administration as part of personal settings.

# 9. Primary User Journeys

## Journey 1 — Create and publish an agent

**Actor:** Agent Designer

1. Sign in.
2. Select authorized tenant.
3. Open Agents.
4. Create a new agent.
5. Enter general information.
6. Define role and instructions.
7. Select approved model profile.
8. Select authorized tools.
9. Define execution limits.
10. Configure input and output contracts.
11. Save draft.
12. Validate.
13. Resolve validation errors.
14. Publish the version.
15. Review published agent details.

Success condition: a valid, immutable agent version is published and available for use in workflows.

## Journey 2 — Create and publish a workflow

**Actor:** Workflow Designer

1. Open Workflows.
2. Create workflow.
3. Enter metadata.
4. Open designer.
5. Add Start node.
6. Add Agent node.
7. Select published agent version.
8. Add optional Condition or Approval node.
9. Add End node.
10. Connect nodes.
11. Configure properties.
12. Save draft.
13. Validate.
14. Resolve errors.
15. Publish workflow.

Success condition: an immutable workflow version with validated dependencies is available for execution.

## Journey 3 — Execute a workflow

**Actor:** Business User or Operator

1. Open Workflows.
2. Select an eligible published workflow.
3. Select Execute.
4. Enter required input.
5. Review the execution summary.
6. Submit execution.
7. Receive execution identifier.
8. Open execution details.
9. Monitor progress.

Success condition: the backend accepts the execution and the user can monitor its authoritative state.

## Journey 4 — Investigate execution

**Actor:** Operator

1. Open Executions.
2. Search for execution.
3. Open execution details.
4. Review current status.
5. Open timeline.
6. Identify failed or slow operation.
7. Open trace explorer.
8. Inspect agent, model, tool, and integration spans.
9. Review structured error and decision evidence.
10. Take an authorized operational action if available.

Success condition: the operator can identify the execution path and relevant failure evidence without access to unauthorized sensitive content.

## Journey 5 — Review human approval

**Actor:** Approver

1. Open Approvals.
2. Select pending approval.
3. Review operation details.
4. Inspect resource and version.
5. Review evidence and policy context.
6. Approve or reject.
7. Confirm decision.
8. Review resulting approval status.
9. Return to associated execution.

Success condition: an authorized decision is recorded against the exact operation, and the backend revalidates it before performing the protected action.

# 10. Global Screen States

Every data-driven screen must define the following states.

| State | Expected behavior |
|---|---|
| Initial loading | Show appropriate loading feedback |
| Empty | Explain why no data is available and provide relevant next action |
| Success | Display current data |
| Validation error | Display field or resource-specific feedback |
| API error | Show safe error and recovery action |
| Unauthorized | Deny access and explain access limitation |
| Not found | Display a not-found page |
| Conflict | Explain stale data and provide reload or reconciliation |
| Offline | Communicate connection loss |
| Partial data | Show available data and identify incomplete sections |

A loading indicator must not remain indefinitely without recovery guidance.

# 11. Navigation and Authorization Matrix

| Screen | Designer | Operator | Approver | Tenant Admin |
|---|---:|---:|---:|---:|
| Dashboard | View | View | View | View |
| Agent List | View | View | View | Manage as authorized |
| Create/Edit Agent | Yes | No | No | As authorized |
| Workflow List | View | View | View | Manage as authorized |
| Workflow Designer | Yes | No | No | As authorized |
| Execution List | View | View | View authorized | View authorized |
| Execution Details | Authorized | Authorized | Authorized | Authorized |
| Trace Explorer | Authorized | Authorized | Limited | Authorized |
| Approval Inbox | Assigned approvals | No by default | Yes | Policy-dependent |
| Approval Details | No by default | No by default | Assigned approvals | Policy-dependent |

This is a conceptual permission matrix. Actual access must be determined by backend authorization using RBAC and ABAC, not solely by role names.

# 12. Data Requirements by Screen

| Screen | Primary data |
|---|---|
| Dashboard | Summary, activity, recent executions |
| Agent List | Agent metadata, versions, statuses |
| Agent Details | Agent definition, model and tool references |
| Create/Edit Agent | Catalogues, schemas, validation results |
| Workflow List | Workflow metadata, versions, status |
| Workflow Designer | Nodes, connections, dependencies |
| Workflow Details | Workflow metadata, dependencies, recent executions |
| Execution List | Execution summaries |
| Execution Details | Execution state, outcome, metadata |
| Timeline | Ordered execution events |
| Trace Explorer | Trace spans, structured decisions |
| Approval Inbox | Approval summaries |
| Approval Details | Operation, evidence, policy, decision history |

# 13. Frontend Component Mapping

Recommended feature-oriented structure:

```text
frontend/src/
├── app/
│   ├── router/
│   ├── providers/
│   └── layouts/
│
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   └── settings/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── feedback/
│   ├── forms/
│   └── data-display/
│
├── lib/
│   ├── api/
│   ├── auth/
│   ├── permissions/
│   ├── validation/
│   └── telemetry/
│
└── styles/
```

Each feature owns its:

- Pages.
- Components.
- API adapters.
- Hooks.
- Schemas.
- Types not generated from the shared contract.
- Tests.

Cross-feature business logic must not be placed indiscriminately in shared components.

# 14. Responsive Design Requirements

## Desktop

Primary target for:

- Workflow designer.
- Trace explorer.
- Operational tables.
- Complex configuration forms.

## Tablet

Support:

- Dashboard.
- Agent and workflow lists.
- Execution details.
- Approval review.

## Mobile

Support essential operations:

- Login.
- Dashboard summary.
- Execution status.
- Approval review.
- Notifications and navigation.

Advanced workflow editing may have a reduced mobile experience, but must not create inaccessible workflows for users who rely on keyboard or assistive technology.

# 15. Accessibility Requirements

All MVP screens must meet WCAG 2.2 AA as the target standard.

Minimum requirements:

- Keyboard-accessible navigation.
- Visible focus indicators.
- Semantic headings and landmarks.
- Accessible form labels.
- Error messages associated with fields.
- Sufficient contrast.
- Accessible dialog behavior.
- Status communication that does not rely on color alone.
- Screen-reader support for execution updates.
- Alternative interaction paths for complex visual workflow operations.

# 16. MVP Acceptance Criteria

The MVP frontend is functionally complete when:

1. A user can authenticate.
2. The user can select an authorized tenant.
3. The user can browse agents.
4. The user can create and validate an agent.
5. The user can publish an agent version.
6. The user can browse workflows.
7. The user can create and validate a workflow.
8. The user can publish a workflow version.
9. The user can submit an execution.
10. The user can monitor execution status.
11. The user can inspect a timeline.
12. The user can inspect authorized trace information.
13. An authorized approver can review and decide on a pending approval.
14. Security and authorization failures are handled safely.
15. Critical user journeys pass automated E2E tests.

# 17. Implementation Sequence

```mermaid id="a9p2km"
flowchart TD
    A[Application Shell] --> B[Authentication and Tenant]
    B --> C[Dashboard]
    C --> D[Agent Management]
    D --> E[Workflow Management]
    E --> F[Workflow Designer]
    F --> G[Execution Submission]
    G --> H[Execution Details]
    H --> I[Timeline and Trace]
    H --> J[Approval Inbox]
    I --> K[MVP Validation]
    J --> K
```

Implement shared feedback, accessibility, security, and telemetry foundations throughout this sequence.

# 18. Definition of Done

A screen is complete when:

- Its route is implemented.
- Its purpose and actions match this specification.
- Required API integrations are implemented.
- Authorization behavior is validated.
- Loading, empty, error, and conflict states exist.
- Forms have validation and unsaved-change handling.
- Responsive behavior is reviewed.
- Accessibility is tested.
- Unit and component tests pass.
- Relevant E2E journey passes.
- Telemetry does not expose sensitive information.
- Documentation is updated.

# 19. Open Decisions

| Decision | Proposed direction |
|---|---|
| Main navigation | Sidebar |
| Workflow editor | React Flow |
| Data tables | TanStack Table |
| Server state | TanStack Query |
| Local UI state | React state and selective Zustand |
| Form handling | React Hook Form and Zod |
| Notifications | Shared notification system |
| Real-time execution updates | SSE |
| Route protection | Permission-aware route guards |
| Workflow mobile editing | Reduced but accessible experience |

# 20. Final UX Decision

The Agent Harness MVP will use a focused application structure organized around three primary activities:

- **Build:** define agents and workflows.
- **Operate:** execute, monitor, investigate, and approve.
- **Overview:** understand platform activity.

The initial interface will avoid exposing advanced platform administration and analytics until the core lifecycle has been validated.

**The primary design objective is to make the agent lifecycle understandable and operable: define, validate, publish, execute, observe, and govern.**
