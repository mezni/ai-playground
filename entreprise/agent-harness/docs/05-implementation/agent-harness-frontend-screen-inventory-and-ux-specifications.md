# Agent Harness Frontend Screen Inventory & UX Specifications

**Document ID:** DOC-104  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / UX Specification

---

# 1. Purpose

This document defines the frontend screen inventory and UX specifications for Agent Harness.

It translates the platform's functional architecture into implementable user experiences.

It covers:

- Application navigation.
- Screen inventory.
- Screen purpose and responsibilities.
- Layout and content structure.
- User interactions.
- Data requirements.
- API dependencies.
- Authorization requirements.
- Loading, empty, and error states.
- Cross-screen navigation.
- MVP prioritization.
- Frontend implementation sequence.
- Acceptance criteria.

The objective is to provide enough detail for frontend development to proceed without repeatedly redesigning the information architecture.

# 2. UX Design Principles

All screens must follow these principles:

1. **Task-oriented:** Each screen must support a clear user objective.
2. **Contextual:** Display information relevant to the selected tenant, project, agent, workflow, or execution.
3. **Consistent:** Reuse the design system and shared components.
4. **Progressive disclosure:** Show essential information first and advanced details when requested.
5. **Traceable:** Allow users to navigate from an execution to its workflow, agent, trace, artifacts, and cost.
6. **Secure:** Hide unauthorized actions and enforce permissions on the backend.
7. **Responsive:** Support desktop, tablet, and mobile layouts.
8. **Operationally useful:** Make failures, risks, and pending actions visible.
9. **Explainable:** Present evidence and structured decision explanations without exposing hidden chain-of-thought.
10. **Accessible:** Meet WCAG 2.2 AA.

# 3. User Roles

The frontend must adapt to the user's permissions.

| Role | Primary responsibilities |
|---|---|
| Platform Administrator | Manage platform configuration and operations |
| Tenant Administrator | Manage tenant resources and users |
| Agent Developer | Create and configure agents |
| Workflow Designer | Design and publish workflows |
| Operator | Monitor and manage executions |
| Security Administrator | Manage policies and security controls |
| Governance Administrator | Review audit and compliance evidence |
| Evaluator | Manage evaluation datasets and results |
| Business User | Execute approved workflows and review results |
| Approver | Review and approve human tasks |

A user can hold multiple roles.

Authorization must be evaluated at resource and operation level, not only at navigation level.

# 4. Global Application Navigation

## 4.1 Navigation structure

```text
Agent Harness
│
├── Overview
│   └── Dashboard
│
├── Build
│   ├── Agents
│   ├── Workflows
│   └── Knowledge
│
├── Operate
│   ├── Executions
│   ├── Approvals
│   ├── Integrations
│   └── Artifacts
│
├── Govern
│   ├── Security & Policies
│   ├── Observability
│   ├── Evaluation
│   └── Audit & Compliance
│
├── Optimize
│   └── Cost & FinOps
│
└── Administration
    ├── Users & Roles
    ├── Tenants
    ├── Configuration
    ├── Releases
    └── Platform Settings
```

## 4.2 Global header

The header contains:

- Product logo.
- Tenant selector.
- Global search.
- Notifications.
- Help and documentation.
- User profile.
- Theme selector.

The tenant selector must display the active tenant clearly.

Switching tenants must refresh tenant-scoped queries and invalidate cached data from the previous tenant.

## 4.3 Global search

Searchable resources:

- Agents.
- Workflows.
- Executions.
- Artifacts.
- Integrations.
- Knowledge sources.

Search results must be permission-filtered.

# 5. Screen Inventory

## 5.1 Screen catalogue

| ID | Screen | Route | Priority |
|---|---|---|---|
| SCR-001 | Login | `/login` | P0 |
| SCR-002 | Dashboard | `/dashboard` | P0 |
| SCR-003 | Agent List | `/agents` | P0 |
| SCR-004 | Agent Details | `/agents/:id` | P0 |
| SCR-005 | Agent Editor | `/agents/:id/edit` | P1 |
| SCR-006 | Workflow List | `/workflows` | P0 |
| SCR-007 | Workflow Designer | `/workflows/:id/designer` | P1 |
| SCR-008 | Workflow Details | `/workflows/:id` | P0 |
| SCR-009 | Execution List | `/executions` | P0 |
| SCR-010 | Execution Details | `/executions/:id` | P0 |
| SCR-011 | Approval Inbox | `/approvals` | P0 |
| SCR-012 | Approval Details | `/approvals/:id` | P0 |
| SCR-013 | Integration List | `/integrations` | P1 |
| SCR-014 | Integration Details | `/integrations/:id` | P1 |
| SCR-015 | Knowledge Sources | `/knowledge` | P2 |
| SCR-016 | Artifact Explorer | `/artifacts` | P1 |
| SCR-017 | Artifact Details | `/artifacts/:id` | P1 |
| SCR-018 | Trace Explorer | `/observability/traces` | P1 |
| SCR-019 | Trace Details | `/observability/traces/:id` | P1 |
| SCR-020 | Evaluation Dashboard | `/evaluations` | P2 |
| SCR-021 | Evaluation Run Details | `/evaluations/runs/:id` | P2 |
| SCR-022 | Cost Overview | `/finops` | P1 |
| SCR-023 | Cost Details | `/finops/executions/:id` | P1 |
| SCR-024 | Security Policies | `/security/policies` | P1 |
| SCR-025 | Audit Explorer | `/audit` | P2 |
| SCR-026 | User Management | `/admin/users` | P1 |
| SCR-027 | Tenant Settings | `/admin/tenant` | P1 |
| SCR-028 | Configuration Registry | `/admin/configuration` | P2 |
| SCR-029 | Release Management | `/admin/releases` | P2 |
| SCR-030 | Platform Settings | `/admin/platform` | P2 |

P0 screens establish the initial end-to-end product journey. P1 and P2 screens expand governance and operational capabilities.

# 6. SCR-001 — Login

**Purpose:** Authenticate users.

### Layout

- Product branding.
- Identity provider login.
- Optional organization context.
- Authentication error area.

### User interactions

- Sign in.
- Complete identity provider redirect.
- Handle expired sessions.
- Sign out.

### Data requirements

- Authentication state.
- User profile.
- Tenant memberships.
- User permissions.

### UX states

- Authenticating.
- Redirecting.
- Authentication failed.
- Session expired.
- Access denied.

### Security

Use OIDC authorization code flow with PKCE for browser-based authentication.

The frontend must not store client secrets.

# 7. SCR-002 — Dashboard

**Purpose:** Provide an operational overview of the platform.

### Layout

```text
┌─────────────────────────────────────────────────────────────┐
│ Dashboard                                      Date Range   │
├─────────────┬─────────────┬─────────────┬───────────────────┤
│ Executions  │ Successful  │ Failed      │ Total Cost        │
├─────────────┴─────────────┴─────────────┴───────────────────┤
│ Execution Activity              │ Pending Approvals        │
├─────────────────────────────────┼──────────────────────────┤
│ Recent Executions               │ Operational Alerts       │
├─────────────────────────────────┴──────────────────────────┤
│ Agent and Workflow Activity                                 │
└─────────────────────────────────────────────────────────────┘
```

### Main components

- Metric cards.
- Execution trend chart.
- Success/failure visualization.
- Pending approvals.
- Recent executions.
- Operational alerts.
- Cost summary.

### User actions

- Open execution details.
- Navigate to agent details.
- Review pending approvals.
- Open cost overview.
- Filter by date range.

### API dependencies

- `GET /api/v1/dashboard/summary`
- `GET /api/v1/dashboard/execution-trends`
- `GET /api/v1/dashboard/alerts`

### UX states

- Initial loading.
- Partial data unavailable.
- No executions.
- No pending approvals.
- Dashboard API unavailable.

Dashboard data must indicate its reporting time and any partial-data limitations.

# 8. SCR-003 — Agent List

**Purpose:** Discover and manage available agents.

### Layout

- Page title and description.
- Search.
- Filters.
- Create agent action.
- Agent table.

### Table columns

| Column | Description |
|---|---|
| Name | Agent name |
| Type | Agent category |
| Version | Current version |
| Status | Draft, published, deprecated |
| Model | Model profile |
| Updated | Last modification |
| Actions | View, edit, duplicate |

### User actions

- Search agents.
- Filter by status and type.
- Open agent details.
- Create an agent.
- Duplicate an agent.
- Edit an eligible version.

### API dependencies

- `GET /api/v1/agents`
- `POST /api/v1/agents`

### UX states

- Loading.
- Empty registry.
- No search results.
- Permission denied.
- API failure.

# 9. SCR-004 — Agent Details

**Purpose:** Display the configuration and operational information of an agent.

### Sections

1. Overview.
2. Instructions.
3. Model configuration.
4. Tools and capabilities.
5. Input/output contracts.
6. Execution limits.
7. Version history.
8. Recent executions.
9. Evaluation results.

### User actions

- Edit draft.
- View published version.
- Duplicate.
- Run test execution.
- Compare versions.
- View execution history.

### API dependencies

- `GET /api/v1/agents/{agent_id}`
- `GET /api/v1/agents/{agent_id}/versions`
- `GET /api/v1/agents/{agent_id}/executions`

Published configurations are immutable. Editing creates a new draft version.

# 10. SCR-005 — Agent Editor

**Purpose:** Create or update an agent definition.

### Form sections

**General**

- Name.
- Description.
- Category.
- Owner.

**Instructions**

- Role.
- Responsibilities.
- System instructions.

**Model**

- Model profile.
- Temperature, if supported.
- Output constraints.

**Tools**

- Available capabilities.
- Permission scope.
- Read/write classification.

**Execution limits**

- Maximum iterations.
- Maximum tool calls.
- Timeout.
- Token budget.
- Cost budget.

**Contracts**

- Input schema.
- Output schema.

### User actions

- Save draft.
- Validate definition.
- Run test.
- Compare versions.
- Submit for publication.

### API dependencies

- `POST /api/v1/agents`
- `PUT /api/v1/agents/{agent_id}`
- `POST /api/v1/agents/{agent_id}/validate`
- `POST /api/v1/agents/{agent_id}/test`

Validation must distinguish syntax, configuration, permission, and policy errors.

# 11. SCR-006 — Workflow List

**Purpose:** Manage available workflows.

### Table columns

- Workflow name.
- Description.
- Version.
- Status.
- Owner.
- Last updated.
- Actions.

### User actions

- Create workflow.
- Search.
- Filter.
- Open details.
- Open designer.
- Duplicate.
- View executions.

### API dependencies

- `GET /api/v1/workflows`
- `POST /api/v1/workflows`

# 12. SCR-007 — Workflow Designer

**Purpose:** Design, validate, and publish workflows.

### Layout

```text
┌──────────────────────────────────────────────────────────────┐
│ Workflow Name      Draft       Validate      Publish         │
├───────────────┬──────────────────────────────┬───────────────┤
│ Node Palette  │ Canvas                       │ Properties    │
│               │                              │               │
│ Agent         │        [Agent A]              │ Selected Node │
│ Tool          │             │                │ Configuration │
│ Condition     │        [Condition]            │               │
│ Approval      │          /     \              │               │
│ Knowledge     │     [Agent B] [Approval]      │               │
│               │                              │               │
├───────────────┴──────────────────────────────┴───────────────┤
│ Validation Results / Execution Preview                       │
└──────────────────────────────────────────────────────────────┘
```

### Main capabilities

- Add nodes.
- Connect nodes.
- Configure nodes.
- Configure conditions.
- Configure retries and timeouts.
- Configure approval steps.
- Validate workflow.
- Save draft.
- Publish version.

### API dependencies

- `GET /api/v1/workflows/{workflow_id}`
- `PUT /api/v1/workflows/{workflow_id}`
- `POST /api/v1/workflows/{workflow_id}/validate`
- `POST /api/v1/workflows/{workflow_id}/publish`

The backend validates workflow semantics and permissions. Frontend validation is supplementary.

# 13. SCR-008 — Workflow Details

**Purpose:** Show workflow metadata and lifecycle information.

### Sections

- Overview.
- Published versions.
- Workflow definition.
- Execution history.
- Associated agents.
- Evaluation results.
- Change history.

### User actions

- Open designer.
- Start execution.
- Compare versions.
- View executions.
- Deprecate eligible versions.

# 14. SCR-009 — Execution List

**Purpose:** Monitor executions.

### Table columns

| Column | Description |
|---|---|
| Execution ID | Unique identifier |
| Workflow | Workflow name/version |
| Initiated by | User or system |
| Status | Execution lifecycle |
| Started | Start time |
| Duration | Elapsed time |
| Cost | Estimated or reconciled cost |
| Actions | Open details |

### Filters

- Status.
- Workflow.
- Agent.
- Initiator.
- Date range.
- Environment.

### User actions

- Open execution.
- Cancel eligible execution.
- Open trace.
- Open cost details.
- Export permitted results.

### API dependencies

- `GET /api/v1/executions`
- `POST /api/v1/executions/{execution_id}/cancel`

Use server-side pagination and filtering.

# 15. SCR-010 — Execution Details

**Purpose:** Provide a complete view of an individual execution.

### Main sections

- Execution summary.
- Progress timeline.
- Workflow steps.
- Agent invocations.
- Tool calls.
- Human approvals.
- Logs and events.
- Artifacts.
- Cost and usage.
- Trace information.

### User actions

- Cancel execution when permitted.
- Review failures.
- Open individual spans.
- Download authorized artifacts.
- Navigate to approval tasks.
- View execution configuration snapshot.

### Real-time updates

Use Server-Sent Events.

Frontend must:

- Authenticate the event stream.
- Reconnect after disconnection.
- Handle duplicate events.
- Detect missed events and refresh from authoritative state.
- Stop subscriptions when leaving the screen.

The backend remains the source of truth.

# 16. SCR-011 — Approval Inbox

**Purpose:** Display human tasks requiring attention.

### Table columns

- Task title.
- Related workflow.
- Requested action.
- Risk level.
- Requested by.
- Created.
- Due date.
- Status.

### Filters

- Assigned to me.
- Assigned to my group.
- Pending.
- Expired.
- Completed.

### User actions

- Open task.
- Approve when authorized.
- Reject when authorized.
- Request clarification.
- Assign or delegate when permitted.

# 17. SCR-012 — Approval Details

**Purpose:** Provide enough information for an informed approval decision.

### Layout

- Request summary.
- Operation details.
- Resource and version.
- Risk classification.
- Policy evaluation.
- Evidence and supporting artifacts.
- Approval history.
- Decision panel.

### User actions

- Approve.
- Reject.
- Request changes.
- Add justification.

Approval must be bound to the exact operation, parameters, resource version, and applicable policy.

If the operation changes, the approval must be invalidated or revalidated by the backend.

# 18. SCR-013 and SCR-014 — Integration Management

**Purpose:** Manage controlled enterprise connectivity.

### Integration list

Columns:

- Integration name.
- Type.
- Environment.
- Status.
- Authentication type.
- Last health check.
- Actions.

### Integration details

Sections:

- Overview.
- Connector configuration.
- Capabilities.
- Permission scopes.
- Health.
- Usage.
- Audit history.

### User actions

- Register integration.
- Validate connection.
- Enable or disable.
- Review permissions.
- Rotate credentials through approved secret-management workflows.

The frontend must never display raw secrets after initial secure submission.

# 19. SCR-015 — Knowledge Sources

**Purpose:** Manage information sources used by agents.

### Sections

- Source registry.
- Source type.
- Synchronization status.
- Classification.
- Access scope.
- Index status.
- Last synchronization.

### User actions

- Register source.
- Trigger synchronization.
- Pause synchronization.
- Inspect ingestion errors.
- Review source permissions.

Access control must be enforced before retrieved content is provided to an agent.

# 20. SCR-016 and SCR-017 — Artifact Management

**Purpose:** Discover and inspect execution artifacts.

### Artifact Explorer

Columns:

- Name.
- Type.
- Source execution.
- Created by.
- Version.
- Created date.
- Classification.

### Artifact Details

Sections:

- Metadata.
- Preview.
- Version history.
- Provenance.
- Related execution.
- Source references.
- Access history.

### User actions

- Preview.
- Download.
- Compare versions.
- View source execution.
- Archive where authorized.

Object storage URLs must be short-lived and scoped.

# 21. SCR-018 and SCR-019 — Observability and Trace Explorer

**Purpose:** Investigate agent and workflow behavior.

### Trace Explorer

Filters:

- Trace ID.
- Execution ID.
- Agent.
- Workflow.
- Model.
- Tool.
- Status.
- Duration.
- Date range.

### Trace Details

Display:

- Span hierarchy.
- Start and end times.
- Duration.
- Operation type.
- Model and provider metadata.
- Token usage.
- Estimated cost.
- Tool arguments after redaction.
- Tool results after redaction.
- Policy decisions.
- Error information.
- Evidence references.

The UI must not expose hidden chain-of-thought.

# 22. SCR-020 and SCR-021 — Evaluation Center

**Purpose:** Measure agent and workflow quality.

### Evaluation Dashboard

Display:

- Evaluation runs.
- Pass/fail rate.
- Quality metrics.
- Security results.
- Cost efficiency.
- Regression indicators.
- Dataset versions.

### Evaluation Run Details

Sections:

- Agent/workflow version.
- Model profile.
- Dataset.
- Evaluator configuration.
- Test cases.
- Results.
- Failure analysis.
- Baseline comparison.

Critical security failures must remain separate hard gates and cannot be offset by quality scores.

# 23. SCR-022 and SCR-023 — Cost & FinOps

**Purpose:** Monitor and manage platform consumption.

### Cost Overview

Display:

- Total estimated cost.
- Reconciled cost where available.
- Cost by tenant.
- Cost by agent.
- Cost by workflow.
- Model usage.
- Cost trends.
- Budget status.

### Execution Cost Details

Display:

- LLM usage.
- Model calls.
- Token consumption.
- Tool usage.
- Worker execution time.
- Infrastructure allocation.
- Retry cost.
- Total estimated cost.

Clearly distinguish estimated and reconciled financial values.

# 24. SCR-024 — Security Policies

**Purpose:** Manage platform guardrails and governance policies.

### Main sections

- Policy registry.
- Policy category.
- Scope.
- Version.
- Status.
- Enforcement mode.
- Last updated.

### Policy details

- Conditions.
- Actions.
- Applicable resources.
- Evaluation examples.
- Version history.
- Activation status.

### User actions

- Create draft.
- Validate policy.
- Run policy tests.
- Submit for approval.
- Activate an approved version.
- Review violations.

Security policy changes require appropriate authorization and audit records.

# 25. SCR-025 — Audit Explorer

**Purpose:** Investigate security and administrative events.

### Filters

- Actor.
- Tenant.
- Resource.
- Action.
- Outcome.
- Date range.
- Correlation ID.

### Details

Display:

- Actor identity.
- Effective identity.
- Operation.
- Resource.
- Timestamp.
- Policy reference.
- Result.
- Correlation and execution IDs.

Audit events must be read-only from the normal user interface.

# 26. SCR-026 and SCR-027 — User and Tenant Administration

### User Management

- User list.
- Roles.
- Groups.
- Tenant membership.
- Account status.
- Last activity.

Actions:

- Invite.
- Assign role.
- Remove membership.
- Suspend user where authorized.

### Tenant Settings

- Tenant information.
- Identity configuration.
- Quotas.
- Budgets.
- Retention settings.
- Feature entitlements.
- Integration settings.

Changes must be authorized and audited.

# 27. SCR-028 to SCR-030 — Platform Configuration and Administration

### Configuration Registry

Display:

- Configuration asset.
- Version.
- Environment.
- Status.
- Owner.
- Validation status.

### Release Management

Display:

- Release manifest.
- Included versions.
- Checksum.
- Environment.
- Approval status.
- Promotion history.

### Platform Settings

Manage:

- Platform-level settings.
- Approved model providers.
- Runtime defaults.
- Global security baselines.
- Operational feature flags.

Tenant and environment configuration must not weaken mandatory platform security controls.

# 28. Shared UX States

Every data-driven screen must support the following states.

| State | Required behavior |
|---|---|
| Loading | Show skeleton or progress indicator |
| Empty | Explain why no data exists and provide a relevant action |
| No results | Explain that filters or search returned no matches |
| Error | Display actionable error and retry where appropriate |
| Unauthorized | Display access-denied message |
| Forbidden | Explain that the operation is not permitted |
| Stale | Indicate that displayed information may be outdated |
| Partial | Identify unavailable sections |
| Success | Confirm the completed action |
| Offline | Indicate connectivity limitations |

Do not show a blank screen when a request fails.

# 29. Frontend API and Data Management

## 29.1 Data fetching

Use TanStack Query for server state.

Responsibilities:

- Query caching.
- Pagination.
- Mutations.
- Retry policies.
- Cache invalidation.
- Background refresh.
- Optimistic updates where safe.

## 29.2 Local UI state

Use Zustand for:

- Sidebar state.
- Active workspace panels.
- Temporary designer state.
- User interface preferences.

Do not duplicate server-owned state in Zustand without a clear reason.

## 29.3 Authorization

The frontend may use permission information to control visibility and usability.

However:

- Backend authorization is mandatory.
- Tenant context must be validated by the backend.
- Resource-level authorization is required.
- Hidden buttons do not constitute security enforcement.

# 30. Cross-Screen Navigation

The platform should preserve context when navigating between related resources.

Examples:

```text
Dashboard
  └── Execution
       ├── Workflow
       ├── Agent
       ├── Trace
       ├── Artifacts
       ├── Cost
       └── Approval
```

```text
Agent
  ├── Versions
  ├── Executions
  ├── Evaluations
  └── Associated Workflows
```

```text
Workflow
  ├── Designer
  ├── Published Versions
  ├── Executions
  └── Evaluations
```

Use breadcrumbs and contextual links.

# 31. Frontend Implementation Structure

```text
frontend/src/
├── app/
│   ├── router.tsx
│   ├── providers/
│   ├── layouts/
│   └── guards/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── data-display/
│   ├── feedback/
│   └── forms/
│
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   ├── integrations/
│   ├── knowledge/
│   ├── artifacts/
│   ├── observability/
│   ├── evaluation/
│   ├── finops/
│   ├── security/
│   ├── audit/
│   └── administration/
│
├── services/
├── hooks/
├── stores/
├── lib/
├── types/
└── config/
```

Each feature should own its:

- Pages.
- Components.
- API functions.
- Query definitions.
- Schemas.
- Types.
- Tests.

# 32. MVP Screen Prioritization

## Phase 1 — Platform foundation

- Login.
- Application shell.
- Dashboard.
- Agent list and details.
- Workflow list and details.

## Phase 2 — Execution

- Execution list.
- Execution details.
- Real-time execution events.
- Basic trace visibility.

## Phase 3 — Human oversight

- Approval inbox.
- Approval details.
- Approval history.

## Phase 4 — Governance and operations

- Integration management.
- Security policies.
- Artifact explorer.
- Cost overview.
- Trace explorer.

## Phase 5 — Advanced capabilities

- Knowledge management.
- Evaluation center.
- Audit explorer.
- Release management.
- Advanced administration.

The first release should complete one vertical journey: discover a workflow, initiate an execution, monitor it, review an approval if required, and inspect its result.

# 33. UX Acceptance Criteria

| ID | Acceptance criterion |
|---|---|
| UX-001 | All screens use the shared design system |
| UX-002 | Navigation is permission-aware |
| UX-003 | Tenant context is clearly visible |
| UX-004 | Tenant switching invalidates tenant-scoped cache |
| UX-005 | Data tables support pagination |
| UX-006 | Forms provide validation feedback |
| UX-007 | All data screens support loading and error states |
| UX-008 | Empty states provide useful next actions |
| UX-009 | Execution details support real-time updates |
| UX-010 | Trace hierarchy is navigable |
| UX-011 | Approval decisions show operation context |
| UX-012 | Sensitive data is redacted |
| UX-013 | Cost values identify estimated versus reconciled data |
| UX-014 | Workflow versions are clearly identified |
| UX-015 | Destructive actions require confirmation |
| UX-016 | All critical screens support keyboard navigation |
| UX-017 | Responsive layouts are implemented |
| UX-018 | Light and dark themes are supported |
| UX-019 | Errors are actionable |
| UX-020 | Cross-screen resource navigation is consistent |

# 34. Definition of Done

The screen inventory is ready for implementation when:

- Every major platform capability has a defined screen.
- Routes are established.
- Screen responsibilities are documented.
- Main interactions are defined.
- API dependencies are identified.
- Permission requirements are documented.
- Loading, empty, and error states are specified.
- Cross-screen navigation is defined.
- MVP priorities are agreed.
- The frontend team can implement screens without inventing core UX behavior.

# 35. Open Decisions

The following decisions must be confirmed during frontend implementation:

1. Final product logo and brand palette.
2. Whether the dashboard is tenant-specific or supports a platform-wide view.
3. Whether global search is implemented in MVP or a later phase.
4. Whether workflow designer is included in the first demonstrable release.
5. Whether the execution console uses a split-panel layout or tabs.
6. Whether advanced administration is delivered in a separate administrative application.
7. Whether mobile support is limited to responsive monitoring and approval tasks initially.

# 36. Final UX Decision

Agent Harness will use a feature-oriented frontend organized around the lifecycle of agent-based work:

**Build → Execute → Observe → Govern → Optimize**

The screen inventory provides a consistent structure for implementing the platform incrementally.

The initial frontend release must demonstrate the complete execution lifecycle rather than delivering disconnected screens.

Every screen must expose the information and actions appropriate to the user's role while preserving backend authorization, auditability, and tenant isolation.
