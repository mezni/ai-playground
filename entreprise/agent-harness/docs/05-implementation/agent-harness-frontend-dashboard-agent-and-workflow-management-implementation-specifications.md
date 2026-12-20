# Agent Harness Frontend Dashboard, Agent Management & Workflow Management Implementation Specifications

**Document ID:** DOC-134  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Feature Implementation

---

# 1. Purpose

This document defines the frontend implementation specifications for three core Agent Harness capabilities:

1. Dashboard.
2. Agent Management.
3. Workflow Management.

It translates the previously defined frontend architecture, API contracts, screen inventory, and wireframes into concrete implementation requirements.

The document specifies:

- Page composition.
- Component hierarchy.
- Data requirements.
- API interactions.
- User interactions.
- Validation rules.
- Permission requirements.
- Loading, empty, and error states.
- Acceptance criteria.
- Testing requirements.

# 2. Scope

## 2.1 In scope

| Capability | MVP scope |
|---|---|
| Dashboard | Operational overview and recent activity |
| Agent Management | Create, edit, validate, publish, version and archive agents |
| Workflow Management | Create, edit, validate, publish, version and archive workflows |
| Search and filtering | Agent and workflow catalogues |
| Permissions | Permission-aware actions and navigation |
| Data loading | Query caching and pagination |
| Concurrency | Version-aware editing and conflict handling |

## 2.2 Out of scope

The following are covered by separate specifications:

- Execution monitoring and trace explorer.
- Human approval management.
- Cost and FinOps dashboards.
- Evaluation and continuous improvement.
- Integration administration.
- Platform-wide policy administration.

# 3. Shared Feature Conventions

All three features must follow the frontend architecture defined in DOC-131.

## 3.1 Standard page states

Every data-driven page must support:

1. Initial loading.
2. Loaded data.
3. Empty data.
4. Request failure.
5. Permission denied.
6. Session expiry.
7. Stale data.
8. Background refresh.

## 3.2 Standard page layout

```text
Page
├── PageHeader
│   ├── Breadcrumbs
│   ├── Title
│   ├── Description
│   └── PrimaryActions
├── PageFilters
├── PageContent
└── Pagination
```

## 3.3 Shared components

| Component | Responsibility |
|---|---|
| PageHeader | Page title and actions |
| SearchInput | Search input |
| FilterBar | Filter composition |
| StatusBadge | Resource lifecycle status |
| DataTable | Standard data table |
| EmptyState | No data presentation |
| ErrorState | Recoverable error presentation |
| LoadingState | Loading presentation |
| ConfirmDialog | Destructive action confirmation |
| FormActions | Save, cancel and submit actions |
| UnsavedChangesDialog | Unsaved-change protection |

# 4. Dashboard Feature

## 4.1 Objective

The dashboard provides a concise operational overview of the current tenant and environment.

It should help users understand:

- What resources exist.
- What is currently running.
- What requires attention.
- What happened recently.
- Whether the platform is healthy enough to operate.

The dashboard must not become a substitute for detailed operational views.

## 4.2 Route

```text
/app/dashboard
```

## 4.3 Page composition

```text
DashboardPage
├── DashboardHeader
├── ContextSummary
│   ├── TenantIndicator
│   └── EnvironmentIndicator
├── SummaryCards
│   ├── TotalAgentsCard
│   ├── PublishedWorkflowsCard
│   ├── ActiveExecutionsCard
│   └── PendingApprovalsCard
├── ExecutionOverview
│   ├── ExecutionStatusChart
│   └── ExecutionTrendChart
├── RecentExecutionsTable
├── RecentActivityFeed
└── AttentionRequiredPanel
```

## 4.4 Dashboard metrics

| Metric | Description |
|---|---|
| Total agents | Accessible agent definitions |
| Published workflows | Published workflows in current context |
| Active executions | Queued, running or waiting executions |
| Pending approvals | Approval requests requiring action |
| Execution success rate | Successful executions divided by eligible completed executions |
| Average duration | Average duration for completed executions in the selected period |
| Recent failures | Failed executions in the selected period |

The backend must define metric calculation and time-window semantics.

The frontend must not independently calculate authoritative operational metrics from incomplete paginated data.

## 4.5 Dashboard API requirements

Proposed endpoint:

```http
GET /api/v1/dashboard/overview
```

Example response:

```json
{
  "generated_at": "2026-12-19T20:00:00Z",
  "summary": {
    "total_agents": 24,
    "published_workflows": 12,
    "active_executions": 5,
    "pending_approvals": 3
  },
  "execution_metrics": {
    "success_rate": 0.94,
    "average_duration_ms": 12500,
    "failed_executions": 4
  }
}
```

The values above are illustrative.

The API must document:

- Tenant scope.
- Environment scope.
- Time range.
- Metric definitions.
- Aggregation behavior.
- Data freshness.
- Permission requirements.

## 4.6 Dashboard interactions

| Interaction | Expected behavior |
|---|---|
| Click total agents | Navigate to agent catalogue |
| Click published workflows | Navigate to workflow catalogue |
| Click active executions | Navigate to filtered execution list |
| Click pending approvals | Navigate to approval inbox |
| Click recent execution | Open execution detail |
| Change date range | Refresh time-dependent metrics |
| Refresh dashboard | Reload overview data |

## 4.7 Dashboard acceptance criteria

- Dashboard displays the active tenant and environment.
- Metrics are retrieved from authorized backend APIs.
- Loading, error and empty states are implemented.
- Metric cards navigate to relevant feature pages.
- Time-range selection is reflected in the URL where appropriate.
- No metric is represented as real-time unless its freshness is established.
- Users cannot view data outside their authorization scope.

# 5. Agent Management Feature

## 5.1 Objective

Agent Management allows authorized users to define, configure, validate, publish, inspect, and maintain agent definitions.

The frontend manages the agent configuration lifecycle. Agent execution remains the responsibility of the backend runtime.

## 5.2 Routes

```text
/app/agents
/app/agents/new
/app/agents/:agentId
/app/agents/:agentId/edit
/app/agents/:agentId/versions
```

## 5.3 Agent catalogue

### Component hierarchy

```text
AgentListPage
├── PageHeader
├── AgentToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   └── CreateAgentButton
├── AgentTable
│   ├── AgentNameCell
│   ├── StatusCell
│   ├── VersionCell
│   ├── UpdatedAtCell
│   └── AgentActionsMenu
└── Pagination
```

### Table columns

| Column | Content |
|---|---|
| Name | Agent name and description |
| Status | Draft, published or archived |
| Version | Current published version |
| Model | Configured model profile |
| Updated | Last update |
| Actions | View, edit, publish or archive |

Do not expose model configuration details or tool capabilities that the current user is not authorized to inspect.

### Search and filters

Support:

- Name search.
- Description search where supported.
- Status filter.
- Model profile filter where authorized.
- Sorting by name, creation date and update date.

Search and filters should be represented in URL query parameters when they are useful for sharing or navigation history.

## 5.4 Agent creation and editing

### Form hierarchy

```text
AgentForm
├── GeneralInformationSection
│   ├── NameField
│   └── DescriptionField
├── RoleInstructionsSection
│   ├── RoleField
│   └── InstructionsEditor
├── ModelProfileSection
│   └── ModelProfileSelector
├── ToolCapabilitiesSection
│   └── ToolCapabilitySelector
├── ExecutionLimitsSection
│   ├── MaxIterationsField
│   ├── MaxToolCallsField
│   ├── MaxDurationField
│   └── CostLimitField
├── InputContractSection
└── OutputContractSection
```

### Form validation

| Field | Validation |
|---|---|
| Name | Required, bounded length, unique within defined scope |
| Description | Required, bounded length |
| Role | Required |
| Instructions | Required, bounded length |
| Model profile | Must reference an authorized profile |
| Tool capabilities | Must be supported and permitted |
| Maximum iterations | Positive integer within policy limits |
| Maximum tool calls | Non-negative integer within policy limits |
| Maximum duration | Positive and within policy limits |
| Cost limit | Non-negative, valid currency and policy-compliant |

Client validation should provide immediate feedback.

Backend validation remains authoritative.

### Agent form interactions

- Save draft.
- Cancel.
- Validate configuration.
- View validation results.
- Navigate away with unsaved changes.
- Reload after a concurrency conflict.

## 5.5 Agent configuration validation

The validation panel should distinguish:

- Structural validation errors.
- Unsupported configuration.
- Invalid model references.
- Unauthorized tool capabilities.
- Missing execution limits.
- Policy violations.
- Warnings.

Example validation response:

```json
{
  "valid": false,
  "issues": [
    {
      "code": "TOOL_NOT_ALLOWED",
      "message": "The selected tool is not permitted.",
      "severity": "error",
      "path": "tool_capabilities[1]"
    },
    {
      "code": "MODEL_PROFILE_DEPRECATED",
      "message": "The selected model profile is deprecated.",
      "severity": "warning",
      "path": "model_profile_id"
    }
  ]
}
```

The UI should link each validation issue to the corresponding field when possible.

Do not expose sensitive policy internals in validation messages.

## 5.6 Agent details page

### Component hierarchy

```text
AgentDetailsPage
├── AgentHeader
│   ├── AgentName
│   ├── StatusBadge
│   └── AgentActions
├── AgentOverview
├── ConfigurationTabs
│   ├── GeneralTab
│   ├── InstructionsTab
│   ├── ModelTab
│   ├── ToolsTab
│   └── LimitsTab
├── AgentVersionSummary
└── ActivityHistory
```

The details page should distinguish between the current editable draft and the published version.

Users must not mistake unsaved configuration for the version used by executions.

## 5.7 Agent lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Draft: Validation failed
    Validating --> Ready: Validation passed
    Ready --> Published: Authorized publication
    Published --> Draft: Create new draft
    Published --> Archived: Authorized archive
    Draft --> Archived: Authorized archive
```

The diagram describes the conceptual frontend lifecycle. The backend lifecycle contract is authoritative.

## 5.8 Agent publication

Before publication:

1. Retrieve the latest draft.
2. Verify the draft version.
3. Request backend validation.
4. Display errors and warnings.
5. Confirm publication intent.
6. Submit the publication request with required concurrency information.
7. Refresh the agent and version queries.
8. Display the published version identifier.

Publication must not silently publish a different version than the one the user reviewed.

## 5.9 Agent version history

Display:

- Version identifier.
- Creation timestamp.
- Author where available.
- Publication status.
- Change summary.
- Model profile.
- Tool capability summary.

Users should be able to inspect historical versions without modifying them.

Historical versions are immutable.

## 5.10 Agent API interactions

| Action | API |
|---|---|
| List | `GET /agents` |
| Create | `POST /agents` |
| Retrieve | `GET /agents/{id}` |
| Update | `PATCH /agents/{id}` |
| Validate | `POST /agents/{id}/validate` |
| Publish | `POST /agents/{id}/publish` |
| Versions | `GET /agents/{id}/versions` |
| Archive | Approved archive action endpoint |

The validation and archive endpoints must be confirmed in the backend OpenAPI specification.

## 5.11 Agent acceptance criteria

- Authorized users can list agents.
- Search, filters and pagination work.
- Authorized users can create an agent draft.
- Agent configuration can be edited.
- Client-side validation works.
- Backend validation results are displayed.
- Unauthorized tool capabilities are rejected by the backend.
- Publication requires successful validation and authorization.
- Published versions are displayed accurately.
- Historical versions are read-only.
- Concurrent edits do not silently overwrite one another.
- Destructive actions require confirmation.
- All relevant states have tests.

# 6. Workflow Management Feature

## 6.1 Objective

Workflow Management enables users to create, edit, validate, publish, and maintain agent orchestration definitions.

A workflow describes execution coordination. It does not execute directly in the browser.

The backend workflow engine remains authoritative for execution semantics and state transitions.

## 6.2 Routes

```text
/app/workflows
/app/workflows/new
/app/workflows/:workflowId
/app/workflows/:workflowId/designer
/app/workflows/:workflowId/versions
```

## 6.3 Workflow catalogue

### Component hierarchy

```text
WorkflowListPage
├── PageHeader
├── WorkflowToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   └── CreateWorkflowButton
├── WorkflowTable
│   ├── WorkflowNameCell
│   ├── StatusCell
│   ├── VersionCell
│   ├── UpdatedAtCell
│   └── WorkflowActionsMenu
└── Pagination
```

### Table columns

| Column | Content |
|---|---|
| Name | Workflow name |
| Description | Workflow description |
| Status | Draft, published or archived |
| Version | Published version |
| Node count | Number of graph nodes |
| Updated | Last update |
| Actions | View, edit, publish or archive |

## 6.4 Workflow creation

The creation form should capture:

- Workflow name.
- Description.
- Optional tags or classification.

After creation, navigate to the workflow designer.

The initial workflow graph should be a valid minimal draft or an explicitly empty draft, according to backend contract.

## 6.5 Workflow designer

### Component hierarchy

```text
WorkflowDesignerPage
├── DesignerHeader
│   ├── WorkflowName
│   ├── StatusBadge
│   ├── SaveButton
│   ├── ValidateButton
│   └── PublishButton
├── DesignerWorkspace
│   ├── NodePalette
│   ├── WorkflowCanvas
│   │   ├── StartNode
│   │   ├── AgentNode
│   │   ├── ConditionNode
│   │   ├── ApprovalNode
│   │   ├── ToolNode
│   │   └── EndNode
│   └── NodePropertiesPanel
├── ValidationPanel
└── DesignerStatusBar
```

## 6.6 Supported node types

| Node | Responsibility |
|---|---|
| Start | Workflow entry point |
| Agent | Invoke an agent |
| Condition | Route execution based on evaluated conditions |
| Approval | Pause for human authorization |
| Tool | Invoke an authorized tool operation through the platform |
| End | Define workflow termination |

Node types should be extensible through an explicit node registry.

Do not dynamically execute arbitrary code from node configuration in the browser.

## 6.7 Node configuration

### Start node

- Input schema.
- Initial workflow variables.

### Agent node

- Agent reference.
- Published agent version or approved version-selection policy.
- Input mapping.
- Output mapping.
- Execution constraints where supported.

### Condition node

- Condition definition.
- Supported expression language.
- Branch configuration.

### Approval node

- Approval policy reference.
- Required approval role or authorization policy.
- Timeout behavior.
- Rejection behavior.

### Tool node

- Tool capability reference.
- Input mapping.
- Output mapping.
- Approved execution policy.

The frontend must not allow arbitrary connector credentials or unrestricted tool endpoints to be embedded in node configuration.

### End node

- Final output mapping.
- Workflow completion behavior.

## 6.8 Canvas interactions

| Interaction | Behavior |
|---|---|
| Add node | Add selected node to graph |
| Connect nodes | Create edge |
| Select node | Display properties |
| Edit node | Update configuration |
| Delete node | Remove node and dependent edges according to explicit behavior |
| Move node | Update canvas position |
| Zoom | Change viewport |
| Save | Persist draft |
| Validate | Request backend validation |
| Publish | Request publication after validation |

Graph modifications should update the local draft state immediately.

Persistence should occur through explicit save operations or a carefully designed autosave mechanism.

If autosave is implemented, it must use debouncing, concurrency control, and clear save-status feedback.

## 6.9 Workflow validation

Validation should detect:

- Missing start node.
- Missing end node.
- Invalid graph connectivity.
- Unreachable nodes.
- Invalid node configuration.
- Missing agent references.
- Invalid agent versions.
- Unsupported tool capabilities.
- Invalid condition expressions.
- Missing approval policy.
- Invalid workflow transitions.
- Circular dependencies where unsupported.
- Policy violations.

Validation results must identify the relevant node or edge whenever possible.

Example:

```json
{
  "valid": false,
  "issues": [
    {
      "code": "AGENT_REFERENCE_INVALID",
      "message": "The selected agent version is unavailable.",
      "severity": "error",
      "node_id": "node-agent-01"
    }
  ]
}
```

## 6.10 Workflow version management

Published workflow versions must be immutable.

The details page should distinguish:

- Current draft.
- Latest published version.
- Previous published versions.

A workflow execution must reference a specific published version.

Changing the current draft must not change an already running workflow.

## 6.11 Workflow publication

Publication sequence:

1. Load the latest draft.
2. Run local structural checks.
3. Request backend validation.
4. Display validation results.
5. Resolve all blocking errors.
6. Confirm publication.
7. Submit publication with concurrency protection.
8. Refresh workflow details and version history.
9. Display the published version.

The backend must validate all referenced agents, tools, policies, and environment constraints.

## 6.12 Workflow API interactions

| Action | API |
|---|---|
| List | `GET /workflows` |
| Create | `POST /workflows` |
| Retrieve | `GET /workflows/{id}` |
| Update | `PATCH /workflows/{id}` |
| Validate | `POST /workflows/{id}/validate` |
| Publish | `POST /workflows/{id}/publish` |
| Versions | `GET /workflows/{id}/versions` |

Endpoint details must match the approved OpenAPI contract.

## 6.13 Workflow acceptance criteria

- Authorized users can list workflows.
- Search, filtering and pagination work.
- Users can create workflow drafts.
- The designer supports all MVP node types.
- Node properties can be configured.
- Graph changes can be saved.
- Backend validation errors are visible.
- Invalid workflows cannot be published.
- Publication creates an immutable version.
- Version history is accessible.
- Concurrent modifications are detected.
- The designer supports keyboard-accessible alternatives for critical operations.
- Workflow editing does not trigger workflow execution.
- Tool and agent references are validated by the backend.

# 7. Cross-Feature Integration

## 7.1 Agent-to-workflow integration

The workflow designer consumes authorized agent catalogue information.

It should allow users to:

- Select an available agent.
- Select a permitted version.
- Inspect relevant agent metadata.
- Identify unavailable or deprecated references.

The workflow must preserve the exact agent version or an explicitly defined version-selection policy.

Do not silently change an existing workflow dependency when an agent receives a new version.

## 7.2 Dashboard-to-management integration

Dashboard links should navigate to the relevant management feature with supported filters.

Examples:

- Total agents → agent catalogue.
- Published workflows → workflow catalogue.
- Active executions → execution list.
- Pending approvals → approval inbox.

# 8. State Management

## 8.1 Dashboard

Use TanStack Query for:

- Overview metrics.
- Execution summaries.
- Recent activity.

Use URL state for:

- Date range.
- Selected filters.

## 8.2 Agent Management

Use TanStack Query for persisted agent resources.

Use React Hook Form for agent editing.

Use local component state for:

- Active tab.
- Expanded sections.
- Temporary validation presentation.

Use URL state for:

- Search.
- Filters.
- Pagination.
- Sorting.

## 8.3 Workflow Management

Use TanStack Query for persisted workflow resources.

Use feature-local state for the current graph draft.

Use React Flow for canvas interactions.

Use URL state for selected workflow and shareable navigation state.

Use backend versioning for persistence and concurrency control.

# 9. Permission Matrix

| Capability | Viewer | Architect | Operator | Tenant Admin |
|---|---:|---:|---:|---:|
| View dashboard | Yes | Yes | Yes | Yes |
| View agents | Yes | Yes | As granted | Yes |
| Create agent | No | Yes | No | Yes |
| Edit agent | No | Yes | No | Yes |
| Publish agent | No | Policy-dependent | No | Policy-dependent |
| View workflows | Yes | Yes | As granted | Yes |
| Create workflow | No | Yes | No | Yes |
| Edit workflow | No | Yes | No | Yes |
| Publish workflow | No | Policy-dependent | No | Policy-dependent |
| Archive resources | No | Policy-dependent | No | Policy-dependent |

This matrix is illustrative. The backend authorization policy is authoritative.

# 10. Error and Recovery Requirements

The features must handle:

- Network failures.
- Session expiration.
- Permission changes.
- Missing resources.
- Validation failures.
- Concurrency conflicts.
- Rate limits.
- Service unavailability.
- Unknown mutation outcomes.

For unknown outcomes:

- Do not blindly repeat a sensitive mutation.
- Re-fetch the resource.
- Check whether the requested operation succeeded.
- Preserve the user's unsaved work where safe.
- Present a clear recovery path.

# 11. Accessibility Requirements

The implementation must meet WCAG 2.2 AA.

Specific requirements:

- Keyboard navigation.
- Visible focus.
- Semantic headings.
- Accessible form labels.
- Screen-reader error announcements.
- Accessible status indicators.
- Dialog focus management.
- Table navigation.
- Keyboard-accessible workflow operations.
- Non-color-only status communication.

Workflow canvas interactions must have accessible alternatives for adding, configuring, connecting, and removing nodes.

# 12. Testing Strategy

## 12.1 Dashboard tests

- Metrics load correctly.
- Tenant and environment context are visible.
- Time filters work.
- Navigation links preserve intended context.
- Empty and error states are correct.

## 12.2 Agent tests

- Create and edit agent.
- Validate agent configuration.
- Display validation results.
- Publish valid agent.
- Reject invalid publication.
- Handle concurrency conflicts.
- Display immutable versions.
- Enforce permission-aware behavior.

## 12.3 Workflow tests

- Create workflow.
- Add and configure nodes.
- Connect nodes.
- Save graph.
- Validate graph.
- Handle invalid references.
- Publish valid workflow.
- Reject invalid publication.
- Handle concurrency conflicts.
- Preserve immutable versions.

## 12.4 Integration tests

- Agent catalogue is available to workflow designer.
- Agent version selection is preserved.
- Tenant switching clears feature data.
- Permission changes invalidate stale access assumptions.
- API errors are presented consistently.

# 13. Implementation Backlog

| ID | Task | Priority |
|---|---|---|
| FE-DASH-01 | Dashboard layout | P0 |
| FE-DASH-02 | Dashboard summary API | P0 |
| FE-DASH-03 | Metric cards | P0 |
| FE-DASH-04 | Recent execution table | P0 |
| FE-AGT-01 | Agent catalogue | P0 |
| FE-AGT-02 | Agent search and filtering | P0 |
| FE-AGT-03 | Agent create form | P0 |
| FE-AGT-04 | Agent edit form | P0 |
| FE-AGT-05 | Agent validation | P0 |
| FE-AGT-06 | Agent details | P0 |
| FE-AGT-07 | Agent publication | P0 |
| FE-AGT-08 | Agent version history | P1 |
| FE-WF-01 | Workflow catalogue | P0 |
| FE-WF-02 | Workflow creation | P0 |
| FE-WF-03 | Workflow designer shell | P0 |
| FE-WF-04 | Node palette | P0 |
| FE-WF-05 | MVP node types | P0 |
| FE-WF-06 | Node property panels | P0 |
| FE-WF-07 | Graph persistence | P0 |
| FE-WF-08 | Workflow validation | P0 |
| FE-WF-09 | Workflow publication | P0 |
| FE-WF-10 | Workflow version history | P1 |

# 14. Definition of Done

The implementation is complete when:

- All MVP routes are implemented.
- Pages follow the shared design system.
- API integration uses approved contracts.
- Query and mutation behavior is consistent.
- Loading, empty, error, and permission states are implemented.
- Tenant and environment context is respected.
- Agent and workflow lifecycle behavior is correct.
- Published versions are immutable.
- Concurrency conflicts are handled safely.
- Critical interactions are keyboard-accessible.
- Unit, component, integration, and E2E tests pass.
- No frontend action bypasses backend authorization.
- Documentation and implementation remain aligned.

# 15. Open Decisions

1. Whether agent instructions are edited in a plain text editor or a richer Markdown editor.
2. Whether workflow autosave is enabled in the MVP.
3. Whether workflow graph validation is partially performed locally.
4. Whether agent and workflow publication require an additional approval policy.
5. Whether version comparison is part of MVP or a subsequent release.
6. Whether dashboard activity is retrieved from a dedicated aggregation endpoint or composed from feature APIs.
7. Which model profile metadata is visible to each user role.

# 16. Final Architecture Decision

The Dashboard, Agent Management, and Workflow Management features will be implemented as independent feature modules using shared UI infrastructure and approved backend API contracts.

Agent and workflow definitions will be managed through explicit draft, validation, publication, and version-history workflows.

The workflow designer will manage a local graph draft and persist it through version-aware backend APIs. It will not execute workflows in the browser.

The dashboard will provide an operational summary without duplicating the responsibilities of detailed management and execution screens.

These three capabilities form the primary frontend foundation for the Agent Harness MVP.
