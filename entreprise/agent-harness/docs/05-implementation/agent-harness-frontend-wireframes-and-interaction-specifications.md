# Agent Harness Frontend Wireframes & Interaction Specifications

**Document ID:** DOC-130  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / UX Design

---

# 1. Purpose

This document defines the wireframes and interaction specifications for the Agent Harness frontend MVP.

It covers:

- Application shell.
- Dashboard.
- Agent catalogue.
- Agent creation and editing.
- Agent details and versions.
- Workflow catalogue.
- Workflow designer.
- Execution submission.
- Execution console.
- Execution timeline.
- Trace explorer.
- Approval inbox.
- Approval details.

The wireframes are logical layout specifications, not final pixel-perfect designs.

The objective is to establish consistent screen composition and behavior before implementing the frontend.

# 2. Design Direction

## 2.1 Visual identity

The Agent Harness interface should communicate:

- Enterprise-grade reliability.
- Technical precision.
- Operational transparency.
- Security and governance.
- Clear information hierarchy.

Recommended visual direction:

| Element | Direction |
|---|---|
| Overall style | Modern enterprise SaaS |
| Layout | Structured, compact, responsive |
| Primary navigation | Dark or neutral sidebar |
| Content background | Light neutral |
| Cards | Subtle borders and restrained shadows |
| Typography | Inter or equivalent |
| Icons | Lucide |
| Components | shadcn/ui |
| Charts | Recharts |
| Workflow canvas | React Flow |
| Tables | TanStack Table |

Avoid excessive gradients, decorative animations, and unnecessary visual complexity.

# 3. Global Design Tokens

The design system should define semantic tokens rather than hardcoding colors in individual components.

## 3.1 Color semantics

| Token | Purpose |
|---|---|
| Background | Application background |
| Surface | Cards and panels |
| Surface muted | Secondary content |
| Text primary | Main content |
| Text secondary | Supporting content |
| Border | Component boundaries |
| Primary | Main actions |
| Success | Successful operations |
| Warning | Attention required |
| Danger | Errors and destructive actions |
| Info | Informational states |

Status colors must never be the only means of communicating state.

## 3.2 Status tokens

| Status | Meaning |
|---|---|
| Draft | Editable configuration |
| Published | Immutable published version |
| Running | Active execution |
| Completed | Successful execution |
| Failed | Execution failure |
| Pending | Waiting for action |
| Approved | Approval decision recorded |
| Rejected | Approval rejected |
| Cancelled | Execution cancelled |
| Expired | Time-bound operation expired |

## 3.3 Spacing

Use a consistent spacing scale based on 4px increments.

| Token | Value |
|---|---:|
| xs | 4px |
| sm | 8px |
| md | 12px |
| lg | 16px |
| xl | 24px |
| 2xl | 32px |
| 3xl | 48px |

# 4. Application Shell Wireframe

## 4.1 Desktop layout

```text
┌────────────────────────────────────────────────────────────────────┐
│ LOGO  Agent Harness       Tenant ▼   Environment ▼   Alerts   User │
├───────────────┬────────────────────────────────────────────────────┤
│               │                                                    │
│ OVERVIEW      │  Breadcrumbs                                       │
│ Dashboard     │                                                    │
│               │  Page Title                         Primary Action │
│ BUILD         │  Page description                                 │
│ Agents        │                                                    │
│ Workflows     │  ┌──────────────────────────────────────────────┐  │
│               │  │                                              │  │
│ OPERATE       │  │                                              │  │
│ Executions    │  │              PAGE CONTENT                    │  │
│ Approvals     │  │                                              │  │
│               │  │                                              │  │
│ SETTINGS      │  └──────────────────────────────────────────────┘  │
│ Profile       │                                                    │
│               │                                                    │
├───────────────┴────────────────────────────────────────────────────┤
│ System status / optional footer                                    │
└────────────────────────────────────────────────────────────────────┘
```

## 4.2 Header behavior

**Tenant selector**

- Displays the active tenant.
- Opens a list of authorized tenant memberships.
- Requires confirmation or a clear transition when switching context if unsaved work exists.
- Clears or isolates tenant-scoped application state.

**Environment selector**

- Displays the active environment.
- Must distinguish production from non-production.
- Changing environment must not silently change the target of an in-progress operation.

**User menu**

- Displays authenticated user identity.
- Provides profile access.
- Provides logout.

## 4.3 Sidebar behavior

- Expanded by default on desktop.
- Collapsible.
- Active route highlighted.
- Group labels distinguish Overview, Build, Operate, and Settings.
- Unauthorized modules are not presented as available actions.

# 5. Dashboard Wireframe

## 5.1 Layout

```text
┌────────────────────────────────────────────────────────────────────┐
│ Dashboard                                         [Refresh]        │
│ Platform activity and execution overview                           │
├───────────────┬───────────────┬───────────────┬────────────────────┤
│ Total         │ Running       │ Completed     │ Failed             │
│ Executions    │ Executions    │ Executions    │ Executions         │
│      128      │       8       │      110      │       10           │
├───────────────┴───────────────┴───────────────┴────────────────────┤
│                                                                    │
│ Recent Executions                                                  │
│ ┌───────────┬───────────────┬──────────┬──────────────┬─────────┐ │
│ │ ID        │ Workflow      │ Status   │ Started      │ Action  │ │
│ ├───────────┼───────────────┼──────────┼──────────────┼─────────┤ │
│ │ exec-101  │ PR Review     │ Running  │ 10:32        │ View    │ │
│ │ exec-100  │ Data Analysis │ Complete │ 10:20        │ View    │ │
│ │ exec-099  │ Code Build    │ Failed   │ 10:10        │ View    │ │
│ └───────────┴───────────────┴──────────┴──────────────┴─────────┘ │
│                                                                    │
├─────────────────────────────────────┬──────────────────────────────┤
│ Recent Activity                     │ Pending Approvals            │
│                                     │                              │
│ Agent published                     │ PR merge approval            │
│ Workflow updated                    │ Data access approval         │
│ Execution completed                 │                              │
└─────────────────────────────────────┴──────────────────────────────┘
```

The values above are illustrative only.

## 5.2 Interaction specifications

| Element | Interaction |
|---|---|
| Summary card | Navigate to filtered execution list |
| Execution row | Open execution details |
| Status | Display semantic status badge |
| Refresh | Refetch dashboard data |
| Pending approval | Open approval details |
| Recent activity | Navigate to related resource |

## 5.3 Data behavior

- Summary cards use aggregated backend data.
- Recent execution list uses server pagination.
- Refresh must not duplicate data.
- Dashboard updates may use polling or SSE according to backend capability.
- The page should display when data was last refreshed.

# 6. Agent Catalogue Wireframe

## 6.1 Layout

```text
┌────────────────────────────────────────────────────────────────────┐
│ Agents                                            [+ Create Agent] │
│ Manage agent definitions and published versions                    │
├────────────────────────────────────────────────────────────────────┤
│ [Search agents...]                 [Status ▼]       [Refresh]       │
├────────────────────────────────────────────────────────────────────┤
│ Name          Description          Version     Status      Actions │
├────────────────────────────────────────────────────────────────────┤
│ Code Reviewer Reviews pull requests 1.0.0      Published   View    │
│ Developer     Implements tasks      1.2.0      Published   View    │
│ Analyst       Analyzes data         Draft      Draft       Edit    │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│                         Pagination                                 │
└────────────────────────────────────────────────────────────────────┘
```

## 6.2 Interactions

- Search is debounced.
- Filters are reflected in URL query parameters where appropriate.
- Table sorting is supported.
- Row selection is not required for the MVP.
- Create action opens the agent creation screen.
- View action opens agent details.
- Edit action is available only for eligible drafts.

## 6.3 Empty state

When no agents exist:

```text
No agents found

Create your first agent definition to get started.

[Create Agent]
```

When filters return no results, provide a clear option to clear filters.

# 7. Agent Editor Wireframe

## 7.1 Layout

```text
┌────────────────────────────────────────────────────────────────────┐
│ Create Agent                              [Cancel] [Save Draft]    │
│ Define an agent and its capabilities                               │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ 1. General Information                                             │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Name                                                           │ │
│ │ [__________________________________________________________]   │ │
│ │ Description                                                    │ │
│ │ [__________________________________________________________]   │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                                                    │
│ 2. Role and Instructions                                           │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Role                                                           │ │
│ │ [__________________________________________________________]   │ │
│ │ Instructions                                                   │ │
│ │ [                                                          ]   │ │
│ │ [                                                          ]   │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                                                    │
│ 3. Model Profile                                                   │
│ [Approved Model Profile ▼]                                         │
│                                                                    │
│ 4. Tools and Capabilities                                          │
│ [Search approved tools...]                                         │
│ [ ] repository.read                                                │
│ [ ] pull_request.read                                              │
│ [ ] pull_request.comment                                           │
│                                                                    │
│ 5. Execution Limits                                                │
│ Max iterations [10]                                                │
│ Max duration   [600 seconds]                                       │
│                                                                    │
│ 6. Input and Output Contracts                                      │
│ [Configure Input Schema]                                           │
│ [Configure Output Schema]                                          │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│ [Cancel]                   [Validate]             [Save Draft]     │
└────────────────────────────────────────────────────────────────────┘
```

## 7.2 Form interaction

- Sections can be collapsed.
- Required fields are marked.
- Validation messages appear near relevant fields.
- Save Draft preserves an editable configuration.
- Validate calls backend validation.
- Validation results show errors and warnings separately.
- Unsaved changes are detected.

## 7.3 Validation result panel

```text
Validation Results

✓ Definition schema valid
✓ Model profile available
✕ Tool permission invalid
✓ Execution limits valid
✓ Input contract valid

Errors:
- pull_request.merge is not permitted for this agent.

[Review Tool Permissions]
```

The result is illustrative. Actual validation must be based on backend results.

## 7.4 Security behavior

- Instructions are treated as configuration, not executable frontend code.
- Tool permissions are selected from approved backend catalogues.
- Credential values are never embedded in the definition.
- Published definitions are immutable.

# 8. Agent Details Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Agents / Code Reviewer                                             │
│                                                                    │
│ Code Reviewer                     [Edit Draft] [Publish]           │
│ Reviews code changes and reports issues                            │
│                                                                    │
│ Status: Published     Version: 1.0.0                               │
├────────────────────────────────────────────────────────────────────┤
│ [Overview] [Configuration] [Versions] [Activity]                   │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ General Information                                                │
│                                                                    │
│ Model Profile                                                      │
│                                                                    │
│ Authorized Tools                                                   │
│                                                                    │
│ Execution Limits                                                   │
│                                                                    │
│ Input / Output Contracts                                           │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

The page must distinguish the currently published version from any newer draft.

# 9. Workflow Catalogue Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Workflows                                      [+ Create Workflow] │
│ Manage workflow definitions                                        │
├────────────────────────────────────────────────────────────────────┤
│ [Search workflows...]                [Status ▼]                    │
├────────────────────────────────────────────────────────────────────┤
│ Name          Description         Version     Status       Actions │
├────────────────────────────────────────────────────────────────────┤
│ PR Review     Review code changes 1.0.0      Published    Open    │
│ Data Analysis Analyze datasets    2.0.0      Published    Open    │
│ Build Agent   Build application   Draft      Draft        Edit    │
├────────────────────────────────────────────────────────────────────┤
│                         Pagination                                 │
└────────────────────────────────────────────────────────────────────┘
```

Interactions follow the same table patterns as the agent catalogue.

# 10. Workflow Designer Wireframe

## 10.1 Main layout

```text
┌────────────────────────────────────────────────────────────────────┐
│ Workflows / PR Review             [Saved] [Validate] [Publish]     │
├───────────────┬───────────────────────────────────┬────────────────┤
│ NODE PALETTE  │                                   │ PROPERTIES     │
│               │                                   │                │
│ Start         │       ┌─────────┐                 │ Node Name      │
│ End           │       │  Start  │                 │ [__________]   │
│ Agent         │       └────┬────┘                 │                │
│ Condition     │            │                      │ Agent Version  │
│ Parallel      │       ┌────▼────┐                 │ [Select...]    │
│ Join          │       │  Agent  │                 │                │
│ Approval      │       └────┬────┘                 │ Configuration  │
│ Tool          │            │                      │ [__________]   │
│ Delay         │       ┌────▼────┐                 │                │
│ Transform     │       │   End   │                 │                │
│               │       └─────────┘                 │                │
│               │                                   │                │
├───────────────┴───────────────────────────────────┴────────────────┤
│ Zoom controls                                  Validation summary   │
└────────────────────────────────────────────────────────────────────┘
```

## 10.2 Canvas interactions

- Drag node from palette.
- Drop node onto canvas.
- Select node.
- Connect nodes.
- Move nodes.
- Delete nodes.
- Zoom and pan.
- Fit view.
- Undo and redo where implemented.
- Keyboard-accessible node and connection alternatives.

## 10.3 Properties panel

The properties panel changes based on the selected node type.

For an Agent node:

- Node name.
- Agent reference.
- Published agent version.
- Input mapping.
- Output mapping.
- Execution configuration.
- Error handling configuration.

For an Approval node:

- Approval policy.
- Required approver group.
- Timeout.
- Escalation behavior.
- Required evidence.

For a Condition node:

- Condition expression.
- Available variables.
- Branch labels.

Expressions must use a restricted, validated expression language. Arbitrary JavaScript execution is prohibited.

## 10.4 Validation interaction

Selecting Validate must:

1. Save or submit the current draft according to the API contract.
2. Request backend validation.
3. Display errors and warnings.
4. Identify the relevant node or connection.
5. Allow navigation to the affected element.

The frontend may perform immediate local checks, but the backend result determines publication eligibility.

## 10.5 Save behavior

- Unsaved changes are clearly indicated.
- Save operations use optimistic concurrency.
- A conflict must not silently overwrite another user's changes.
- Published versions cannot be edited in place.

# 11. Execution Submission Wireframe

## 11.1 Execution dialog

```text
┌─────────────────────────────────────────────────────┐
│ Start Workflow Execution                       [X]  │
├─────────────────────────────────────────────────────┤
│ Workflow                                            │
│ PR Review                                           │
│ Version: 1.0.0                                      │
│                                                     │
│ Execution Input                                     │
│                                                     │
│ Repository                                          │
│ [_____________________________________________]     │
│                                                     │
│ Task                                                │
│ [_____________________________________________]     │
│ [_____________________________________________]     │
│                                                     │
│ Execution Summary                                   │
│ - Workflow version: 1.0.0                           │
│ - Environment: Development                          │
│                                                     │
│ [Cancel]                         [Start Execution]  │
└─────────────────────────────────────────────────────┘
```

## 11.2 Interaction behavior

- Workflow version must be explicit.
- Input must match the backend input schema.
- Submission must include an idempotency key.
- The UI must prevent accidental repeated clicks.
- A timeout must trigger reconciliation, not blind resubmission.
- The user must receive a stable execution reference after acceptance.

# 12. Execution Console Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Executions / exec-123                         [Cancel Execution]   │
│                                                                    │
│ Status: RUNNING                                                    │
│ Workflow: PR Review                                                │
│ Version: 1.0.0                                                     │
│ Started: 10:32                                                     │
├────────────────────────────────────────────────────────────────────┤
│ [Overview] [Timeline] [Trace] [Artifacts]                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ Execution Progress                                                 │
│                                                                    │
│ ✓ Workflow started                                                 │
│ ✓ Developer Agent started                                          │
│ ● Developer Agent running                                          │
│ ○ Review Agent pending                                             │
│ ○ Human approval pending                                           │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│ Current Operation                                                  │
│ Developer Agent                                                    │
│                                                                    │
│ Latest Activity                                                    │
│ Tool call started: repository.read                                 │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

## 12.1 Status behavior

- Status updates use SSE where available.
- The UI reconciles state after reconnect.
- Duplicate events do not create duplicate timeline entries.
- Stale events do not overwrite newer state.
- A final status is confirmed by the authoritative execution resource.

## 12.2 Cancellation

The Cancel Execution action must:

- Be displayed only when the operation is eligible and the user is authorized.
- Request cancellation from the backend.
- Display the cancellation request state.
- Wait for authoritative confirmation.
- Explain that completed external side effects cannot necessarily be reversed.

# 13. Execution Timeline Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Execution Timeline                                                 │
├────────────────────────────────────────────────────────────────────┤
│ 10:32:00  ✓ Workflow started                                       │
│           Workflow: PR Review                                      │
│                                                                    │
│ 10:32:02  ✓ Developer Agent started                                │
│           Duration: 45 seconds                                     │
│                                                                    │
│ 10:32:10  ✓ repository.read                                        │
│           Tool execution completed                                 │
│                                                                    │
│ 10:32:47  ✓ Developer Agent completed                              │
│                                                                    │
│ 10:33:01  ● Review Agent started                                   │
│                                                                    │
│ 10:33:10  ○ Human approval required                                │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

Each timeline item should support:

- Timestamp.
- Operation name.
- Status.
- Duration.
- Related agent or tool.
- Link to trace details where authorized.

# 14. Trace Explorer Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Trace Explorer                                                     │
├────────────────────────────────────────────────────────────────────┤
│ Trace ID: trace-123                                                │
│ Total duration: 120 seconds                                        │
├───────────────────────────────────────┬────────────────────────────┤
│ TRACE HIERARCHY                       │ SPAN DETAILS               │
│                                       │                            │
│ ▼ Workflow                            │ Operation: Agent Invocation│
│   ▼ Developer Agent                   │ Status: Completed          │
│     ├── LLM Call                      │ Duration: 45 seconds       │
│     ├── Tool: repository.read         │                            │
│     └── Tool: pull_request.comment    │ Model: approved profile    │
│   ▼ Review Agent                      │                            │
│     ├── LLM Call                      │ Token Usage: Available     │
│     └── Tool: pull_request.read       │ Cost: Available            │
│                                       │                            │
│                                       │ Decision Evidence          │
│                                       │ Policy Result              │
└───────────────────────────────────────┴────────────────────────────┘
```

## 14.1 Interaction specifications

- Selecting a span displays its details.
- Parent and child spans can be expanded.
- Failed spans are visually distinguishable.
- Span duration and timestamps are displayed.
- Attributes are filtered according to authorization and redaction rules.
- Trace identifiers can be copied.

The interface displays structured evidence and execution metadata, not hidden model reasoning.

# 15. Approval Inbox Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Approval Inbox                                                     │
│ Review pending operations                                          │
├────────────────────────────────────────────────────────────────────┤
│ [Pending] [Approved] [Rejected] [Expired]                          │
│                                                                    │
│ [Search approvals...]               [Risk Level ▼]                 │
├────────────────────────────────────────────────────────────────────┤
│ Operation       Workflow      Requested By    Risk       Expires   │
├────────────────────────────────────────────────────────────────────┤
│ PR Merge        PR Review     Developer       High       15 min    │
│ Data Export     Analytics     Analyst         Medium     30 min    │
│ Access Change   Admin Flow    Operator        High       10 min    │
└────────────────────────────────────────────────────────────────────┘
```

## 15.1 Interaction specifications

- Pending approvals appear by default.
- Filters update the list.
- Expired items cannot be approved.
- Assignment and delegation appear only when supported and authorized.
- Approval details are accessible from each row.

# 16. Approval Details Wireframe

```text
┌────────────────────────────────────────────────────────────────────┐
│ Approval Request                                                   │
│ PR Merge                                                           │
├────────────────────────────────────────────────────────────────────┤
│ Status: PENDING                                                    │
│ Requested by: Developer Agent                                      │
│ Workflow: PR Review                                                │
│ Execution: exec-123                                                │
│ Expires: 15 minutes                                                │
├────────────────────────────────────────────────────────────────────┤
│ Requested Operation                                                │
│                                                                    │
│ Repository: example/repository                                     │
│ Pull Request: #42                                                  │
│ Commit SHA: abc123                                                 │
│ Target Branch: main                                                │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│ Evidence                                                            │
│                                                                    │
│ - Review completed                                                 │
│ - Automated checks passed                                          │
│ - Security policy satisfied                                        │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│ Decision                                                           │
│                                                                    │
│ [Reject]                                       [Approve]           │
└────────────────────────────────────────────────────────────────────┘
```

## 16.1 Approval interaction

When the user selects Approve or Reject:

1. Check that the decision is still available.
2. Show the operation and consequence summary.
3. Require explicit confirmation.
4. Submit the decision to the backend.
5. Display the authoritative decision result.
6. Update the inbox and associated execution.

Approval must be bound to the exact operation. If the operation parameters, target resource version, or relevant commit changes, the previous approval must no longer authorize execution.

# 17. Interaction Standards

## 17.1 Dialogs

Use dialogs for:

- Confirming destructive actions.
- Confirming approval decisions.
- Starting execution when input is limited.
- Confirming environment-sensitive actions.

Do not use dialogs for complex workflows that require substantial editing.

## 17.2 Notifications

Use notifications for:

- Successful save.
- Successful publication.
- Execution accepted.
- Approval decision recorded.
- Non-blocking errors.

Important failure states must remain visible in the relevant screen rather than disappearing in a toast.

## 17.3 Confirmation

Require confirmation for:

- Deleting eligible drafts.
- Cancelling executions where appropriate.
- Publishing configuration.
- Approving or rejecting sensitive operations.

Confirmation must clearly state the resource and operation affected.

# 18. Responsive Behavior

## Desktop

Use the full layout for:

- Workflow canvas.
- Trace hierarchy.
- Data tables.
- Configuration forms.

## Tablet

- Sidebar may collapse.
- Properties panel may become a drawer.
- Tables may hide lower-priority columns.

## Mobile

- Navigation uses a compact drawer.
- Tables become readable cards or horizontally scrollable views.
- Approval details remain usable.
- Execution status remains visible.
- Complex workflow editing is not a primary mobile target.

# 19. Accessibility

The implementation must target WCAG 2.2 AA.

Special attention is required for:

- Sidebar keyboard navigation.
- Modal focus management.
- Form validation announcements.
- Workflow node selection.
- Canvas alternatives.
- Trace tree navigation.
- Execution status updates.
- Approval decision controls.

Live execution updates must not cause excessive screen-reader announcements. Use appropriate live-region behavior and provide a stable summary of the current state.

# 20. Component Inventory

| Component | Responsibility |
|---|---|
| AppShell | Main authenticated layout |
| AppSidebar | Primary navigation |
| AppHeader | Tenant, environment, user context |
| PageHeader | Title, description, actions |
| StatusBadge | Semantic status |
| DataTable | Shared tabular data |
| SearchFilterBar | Search and filtering |
| EmptyState | No-data presentation |
| ErrorState | Error and recovery |
| ConfirmDialog | Explicit confirmation |
| AgentForm | Agent configuration |
| WorkflowCanvas | Visual workflow editing |
| NodePalette | Workflow node selection |
| NodePropertiesPanel | Selected node configuration |
| ExecutionStatusPanel | Current execution state |
| ExecutionTimeline | Chronological execution events |
| TraceTree | Hierarchical span view |
| TraceDetailsPanel | Span inspection |
| ApprovalCard | Approval summary |
| ApprovalDecisionPanel | Approval decision |

# 21. Implementation Quality Gates

Before a screen is considered complete:

- [ ] Layout follows the design system.
- [ ] Responsive behavior is implemented.
- [ ] Keyboard interaction is supported.
- [ ] Accessibility checks pass.
- [ ] API integration is complete.
- [ ] Authorization behavior is verified.
- [ ] Loading state exists.
- [ ] Empty state exists.
- [ ] Error state exists.
- [ ] Conflict behavior is handled.
- [ ] Sensitive data is not leaked.
- [ ] Relevant tests pass.
- [ ] Performance is acceptable.

# 22. Final UX Decision

The frontend will use a consistent enterprise application shell and a focused set of operational screens.

The workflow designer, execution console, trace explorer, and approval inbox are the most important specialized experiences.

The interface must make complex agent execution understandable without exposing unnecessary internal complexity or compromising security.

**The MVP wireframes are the implementation reference for building the first complete user experience of the Agent Harness platform.**
