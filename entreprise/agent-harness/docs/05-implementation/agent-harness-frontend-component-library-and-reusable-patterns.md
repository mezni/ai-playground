# Agent Harness Frontend Component Library & Reusable Patterns

**Document ID:** DOC-105  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering

---

# 1. Purpose

This document defines the reusable frontend component library for Agent Harness.

It establishes:

- Component architecture.
- Component classification.
- Reusable UI primitives.
- Application layout components.
- Data display components.
- Form components.
- Feedback components.
- Domain-specific components.
- Execution and observability components.
- Workflow designer components.
- Component interfaces and contracts.
- State management conventions.
- Accessibility requirements.
- Testing standards.
- Component implementation roadmap.

The objective is to build a reusable component foundation that supports all Agent Harness modules.

# 2. Design Principles

The component library must follow these principles:

1. Reuse components instead of duplicating UI implementations.
2. Separate generic UI components from business-domain components.
3. Keep components focused on a single responsibility.
4. Prefer composition over inheritance.
5. Keep API communication outside presentation components.
6. Use TypeScript interfaces for component contracts.
7. Make accessibility part of component implementation.
8. Support light and dark themes.
9. Avoid excessive abstraction.
10. Keep domain-specific business rules in feature or domain layers.

# 3. Component Architecture

Organize components into four categories.

```text
Frontend Component Architecture
│
├── UI Primitives
│   ├── Button
│   ├── Input
│   ├── Select
│   ├── Dialog
│   └── Badge
│
├── Shared Components
│   ├── DataTable
│   ├── PageHeader
│   ├── SearchBar
│   ├── ConfirmDialog
│   └── EmptyState
│
├── Layout Components
│   ├── AppShell
│   ├── Sidebar
│   ├── Header
│   └── PageLayout
│
└── Domain Components
    ├── AgentCard
    ├── WorkflowNode
    ├── ExecutionTimeline
    ├── TraceTree
    ├── ApprovalPanel
    └── CostSummary
```

## 3.1 UI primitives

Low-level reusable components.

Examples:

- Button.
- Input.
- Textarea.
- Select.
- Checkbox.
- Radio group.
- Switch.
- Badge.
- Tooltip.
- Dialog.
- Dropdown.
- Tabs.

These components must not contain platform business logic.

## 3.2 Shared components

Reusable components composed from UI primitives.

Examples:

- PageHeader.
- DataTable.
- SearchBar.
- FilterBar.
- StatusBadge.
- ConfirmDialog.
- EmptyState.
- LoadingState.
- ErrorState.
- Pagination.

## 3.3 Layout components

Components responsible for application structure.

Examples:

- AppShell.
- AppHeader.
- AppSidebar.
- Breadcrumbs.
- PageLayout.
- WorkspaceLayout.
- SplitPanelLayout.

## 3.4 Domain components

Components representing Agent Harness concepts.

Examples:

- AgentCard.
- AgentVersionBadge.
- WorkflowStatus.
- ExecutionTimeline.
- ToolCallDetails.
- TraceTree.
- ApprovalDecisionPanel.
- PolicyResult.
- CostBreakdown.

Domain components can understand business concepts but should not independently implement API access or authorization enforcement.

# 4. Recommended Technology

| Concern | Technology |
|---|---|
| UI framework | React |
| Language | TypeScript |
| Build | Vite |
| Styling | Tailwind CSS |
| Component foundation | shadcn/ui |
| Icons | Lucide |
| Forms | React Hook Form |
| Validation | Zod |
| Tables | TanStack Table |
| Server state | TanStack Query |
| Local state | Zustand |
| Diagrams | React Flow |
| Charts | Recharts |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| Browser testing | Playwright |
| Accessibility testing | axe-core |

Use shadcn/ui as a component foundation, not as a replacement for the platform's own component standards.

# 5. Project Structure

```text
frontend/src/components/
│
├── ui/
│   ├── button.tsx
│   ├── input.tsx
│   ├── select.tsx
│   ├── dialog.tsx
│   ├── badge.tsx
│   ├── tooltip.tsx
│   ├── tabs.tsx
│   └── dropdown-menu.tsx
│
├── layout/
│   ├── app-shell.tsx
│   ├── app-header.tsx
│   ├── app-sidebar.tsx
│   ├── page-layout.tsx
│   ├── page-header.tsx
│   └── breadcrumbs.tsx
│
├── data-display/
│   ├── data-table/
│   ├── metric-card.tsx
│   ├── status-badge.tsx
│   ├── metadata-list.tsx
│   └── key-value-list.tsx
│
├── forms/
│   ├── form-field.tsx
│   ├── form-section.tsx
│   ├── form-actions.tsx
│   ├── validation-message.tsx
│   └── unsaved-changes-dialog.tsx
│
├── feedback/
│   ├── loading-state.tsx
│   ├── empty-state.tsx
│   ├── error-state.tsx
│   ├── access-denied.tsx
│   ├── confirmation-dialog.tsx
│   └── notification-center.tsx
│
└── domain/
    ├── agents/
    ├── workflows/
    ├── executions/
    ├── approvals/
    ├── integrations/
    ├── observability/
    ├── artifacts/
    └── finops/
```

Feature-specific components should remain inside their feature directory when they are not genuinely reusable.

# 6. Component API Standards

## 6.1 Naming

Use PascalCase for React component names.

Examples:

- `PageHeader`
- `ExecutionTimeline`
- `ApprovalDecisionPanel`

Use kebab-case for filenames.

Examples:

- `page-header.tsx`
- `execution-timeline.tsx`
- `approval-decision-panel.tsx`

## 6.2 TypeScript contracts

All reusable components must expose explicit prop types.

Example:

```tsx
export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
}: PageHeaderProps) {
  return (
    <section>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}

      <div className="flex items-center justify-between">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>

        {actions}
      </div>
    </section>
  );
}
```

Avoid using `any`.

Prefer:

- Explicit interfaces.
- Discriminated unions.
- Generic component contracts where justified.
- Reusable domain types.

# 7. Layout Components

## 7.1 AppShell

Responsibilities:

- Render global application structure.
- Maintain header and sidebar.
- Render active page content.
- Support responsive behavior.

```tsx
interface AppShellProps {
  children: React.ReactNode;
}
```

The AppShell must not own domain API requests.

## 7.2 PageLayout

Provides consistent page spacing and content width.

```tsx
interface PageLayoutProps {
  children: React.ReactNode;
  maxWidth?: "default" | "wide" | "full";
}
```

## 7.3 PageHeader

Provides:

- Page title.
- Description.
- Breadcrumbs.
- Primary actions.
- Secondary actions.

Use this component across all feature pages.

## 7.4 SplitPanelLayout

Useful for:

- Execution details.
- Workflow designer.
- Trace explorer.
- Artifact preview.

It should support resizable panels where appropriate and preserve usable behavior on smaller screens.

# 8. Data Display Components

## 8.1 DataTable

Use TanStack Table.

Responsibilities:

- Column definitions.
- Sorting.
- Filtering.
- Pagination.
- Row selection.
- Loading and empty states.
- Row actions.

The component should support server-side pagination and filtering.

Example contract:

```tsx
interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  isLoading?: boolean;
  error?: Error | null;
  pageCount?: number;
  onPaginationChange?: (page: number, pageSize: number) => void;
}
```

Avoid placing API calls directly inside the generic DataTable.

## 8.2 StatusBadge

Standardizes lifecycle status presentation.

```tsx
type Status =
  | "draft"
  | "active"
  | "running"
  | "pending"
  | "completed"
  | "failed"
  | "cancelled"
  | "deprecated";
```

The component must display a textual status.

## 8.3 MetricCard

Used for dashboard summaries.

Properties:

- Label.
- Value.
- Description.
- Trend.
- Optional icon.
- Optional navigation action.

Metric formatting must be explicit.

Examples:

- Executions.
- Success rate.
- Average duration.
- Estimated cost.

## 8.4 KeyValueList

Displays technical metadata.

Useful for:

- Agent configuration.
- Execution metadata.
- Integration details.
- Audit records.

Support long values and copy actions where appropriate.

# 9. Form Components

## 9.1 FormField

Standardizes:

- Label.
- Input.
- Description.
- Required indicator.
- Validation message.

## 9.2 FormSection

Groups related fields.

Examples:

- General Information.
- Model Configuration.
- Tool Permissions.
- Execution Limits.

## 9.3 FormActions

Provides consistent form actions:

- Save.
- Cancel.
- Validate.
- Publish.

The component must support submission and loading states.

## 9.4 Validation

Use React Hook Form and Zod.

Validation must be performed at multiple levels:

1. Client-side format validation.
2. Backend schema validation.
3. Backend semantic validation.
4. Backend authorization and policy validation.

Client-side validation is not a security boundary.

# 10. Feedback Components

## 10.1 LoadingState

Support:

- Skeletons.
- Inline spinners.
- Full-page loading.
- Button loading.

Choose the loading pattern based on the operation.

## 10.2 EmptyState

Must include:

- Clear explanation.
- Optional icon.
- Relevant next action.

Example:

"No agents have been registered yet."

Action: "Create Agent".

## 10.3 ErrorState

Must include:

- Human-readable message.
- Optional error reference.
- Retry action when appropriate.

Do not expose stack traces, secrets, internal infrastructure details, or sensitive provider responses.

## 10.4 ConfirmationDialog

Used for consequential operations.

Examples:

- Delete agent draft.
- Disable integration.
- Cancel execution.
- Reject approval.

The dialog must describe the resource and consequences.

## 10.5 NotificationCenter

Responsibilities:

- Display notifications.
- Group related events.
- Show unread count.
- Navigate to related resources.
- Support acknowledgement where required.

Notifications must not replace durable operational alerts or approval tasks.

# 11. Agent Domain Components

Recommended components:

| Component | Responsibility |
|---|---|
| AgentCard | Agent summary |
| AgentStatusBadge | Agent lifecycle |
| AgentVersionBadge | Version identification |
| AgentConfigurationPanel | Configuration summary |
| AgentToolList | Available capabilities |
| AgentLimitsPanel | Execution limits |
| AgentVersionHistory | Version comparison |

Agent components should consume typed agent domain models.

# 12. Workflow Domain Components

Recommended components:

| Component | Responsibility |
|---|---|
| WorkflowCard | Workflow summary |
| WorkflowStatusBadge | Workflow status |
| WorkflowVersionSelector | Select published version |
| WorkflowNode | Visual workflow node |
| WorkflowEdge | Node connection |
| NodePalette | Available node types |
| NodePropertiesPanel | Selected node configuration |
| WorkflowValidationPanel | Validation results |
| WorkflowExecutionSummary | Execution metrics |

Workflow node types must be represented using a discriminated union.

Example:

```tsx
type WorkflowNodeType =
  | "agent"
  | "tool"
  | "condition"
  | "approval"
  | "knowledge"
  | "parallel"
  | "end";
```

The backend workflow contract remains authoritative.

# 13. Execution Domain Components

Execution screens require specialized components.

| Component | Responsibility |
|---|---|
| ExecutionStatusBadge | Execution lifecycle |
| ExecutionSummary | Main execution metadata |
| ExecutionTimeline | Ordered execution activity |
| ExecutionStep | Individual step |
| ExecutionProgress | Progress indication |
| ExecutionControls | Cancel and permitted actions |
| ExecutionEventList | Runtime events |
| ExecutionCostSummary | Cost summary |
| ExecutionArtifactList | Related artifacts |

The UI must distinguish between:

- Execution status.
- Individual step status.
- Workflow status.
- Agent status.

These are related but separate lifecycle concepts.

# 14. Observability Components

| Component | Responsibility |
|---|---|
| TraceTree | Hierarchical spans |
| SpanDetails | Selected span metadata |
| TraceTimeline | Time-based execution view |
| ToolCallDetails | Tool operation details |
| LLMCallDetails | Model request metadata |
| PolicyDecisionPanel | Policy evaluation |
| TokenUsageChart | Token consumption |
| ErrorDetails | Sanitized failure information |

Trace components must support large execution histories through pagination, virtualization, or progressive loading.

# 15. Approval Components

| Component | Responsibility |
|---|---|
| ApprovalCard | Approval summary |
| ApprovalStatusBadge | Approval lifecycle |
| ApprovalDecisionPanel | Decision controls |
| ApprovalEvidenceList | Supporting evidence |
| ApprovalHistory | Previous decisions |
| ApprovalRiskIndicator | Risk classification |

Approval buttons must only be enabled when the current user is authorized and the task is actionable.

The backend must independently validate the approval and its binding to the requested operation.

# 16. FinOps Components

| Component | Responsibility |
|---|---|
| CostMetricCard | Cost summary |
| CostBreakdown | Cost composition |
| ModelUsageChart | Model consumption |
| BudgetProgress | Budget utilization |
| CostTrendChart | Cost trends |
| CostAllocationTable | Cost attribution |
| UsageDetails | Raw usage information |

Financial displays must distinguish:

- Estimated cost.
- Reconciled cost.
- Pending reconciliation.
- Currency.
- Reporting period.

Do not present estimated provider usage as an authoritative invoice amount.

# 17. Reusable Interaction Patterns

## 17.1 Search and filtering

Use a consistent pattern:

```text
Page Header
Search Input
Filter Controls
Active Filter Indicators
Data Table
Pagination
```

Filters should be reflected in URL query parameters when practical.

This supports browser navigation and shareable filtered views, subject to authorization.

## 17.2 Create and edit

Use:

- Dedicated pages for complex configuration.
- Dialogs for short forms.
- Drawers for contextual editing.

## 17.3 Delete and destructive actions

Use explicit confirmation.

The backend must perform the authorization and lifecycle checks.

## 17.4 Unsaved changes

Warn users before navigating away from modified forms or workflow definitions.

Do not silently discard changes.

## 17.5 Long-running actions

For operations that may take significant time:

- Return control to the user quickly.
- Display the operation state.
- Provide a progress or status view.
- Allow navigation away.
- Recover state when the user returns.

Do not keep the user waiting inside a blocking modal for a long-running agent execution.

# 18. State Management Standards

## 18.1 Server state

Use TanStack Query.

Examples:

- Agent list.
- Workflow details.
- Execution status.
- Approval inbox.
- Cost summaries.

## 18.2 Local UI state

Use Zustand when state must be shared across multiple UI components.

Examples:

- Sidebar state.
- Active workspace panel.
- Designer preferences.

Simple component state should remain local.

## 18.3 URL state

Use URL state for:

- Search terms.
- Filters.
- Pagination.
- Selected tabs when useful.
- Resource identifiers.

## 18.4 Cache invalidation

Mutations must invalidate or update affected queries.

Tenant switching must clear or isolate tenant-scoped cached data.

Do not optimistically display success for security-sensitive or irreversible operations before the backend confirms the outcome.

# 19. Accessibility Standards

All reusable components must:

- Support keyboard interaction.
- Provide accessible names.
- Maintain visible focus indicators.
- Support screen readers.
- Use semantic HTML.
- Meet contrast requirements.
- Announce important asynchronous changes.
- Respect reduced-motion preferences.

Dialogs must:

- Manage focus.
- Trap focus appropriately.
- Restore focus after closing.
- Support Escape where appropriate.

Complex interactive components must provide accessible alternatives.

# 20. Component Testing Strategy

## 20.1 Unit tests

Test:

- Rendering.
- Props.
- Conditional states.
- Formatting.
- State transitions.
- Validation messages.

## 20.2 Interaction tests

Test:

- Button clicks.
- Form submission.
- Search.
- Filtering.
- Pagination.
- Dialog behavior.
- Keyboard navigation.

## 20.3 Accessibility tests

Use automated accessibility checks and manual keyboard/screen-reader testing.

## 20.4 Integration tests

Validate component behavior with:

- TanStack Query.
- API error responses.
- Authorization states.
- Tenant context.
- Real-time event updates.

## 20.5 Visual regression

Prioritize visual regression tests for:

- Application shell.
- Dashboard.
- Workflow designer.
- Execution console.
- Approval details.
- Trace explorer.

# 21. Component Governance

Every shared component must have:

- A documented purpose.
- A typed public interface.
- Defined supported states.
- Accessibility behavior.
- Unit tests.
- Usage examples where useful.

A component should be promoted to the shared library only when reuse is demonstrated or clearly justified.

Avoid creating generic abstractions for a single simple screen.

Changes to shared components must be reviewed for their impact on dependent features.

# 22. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| CMP-01 | UI primitives | Core controls |
| CMP-02 | Layout | AppShell and navigation |
| CMP-03 | Data display | Tables and metric cards |
| CMP-04 | Forms | Form abstractions |
| CMP-05 | Feedback | Loading, empty, error states |
| CMP-06 | Agent components | Agent presentation |
| CMP-07 | Workflow components | Workflow visualization |
| CMP-08 | Execution components | Execution console |
| CMP-09 | Approval components | Approval interactions |
| CMP-10 | Observability | Trace and span views |
| CMP-11 | FinOps | Cost visualization |
| CMP-12 | Accessibility | Component accessibility |
| CMP-13 | Testing | Automated component coverage |
| CMP-14 | Documentation | Component usage documentation |

# 23. Definition of Done

The component library is ready when:

- Component architecture is established.
- UI primitives are available.
- Layout components are implemented.
- Shared data components are implemented.
- Form abstractions are available.
- Feedback states are standardized.
- Domain components are implemented for MVP features.
- TypeScript contracts are documented.
- Accessibility is validated.
- Component tests are implemented.
- Visual consistency is verified.
- Components support light and dark themes.

# 24. Final Architecture Decision

Agent Harness will use a layered component architecture:

1. UI primitives.
2. Shared components.
3. Layout components.
4. Domain-specific components.

The frontend will use React, TypeScript, Tailwind CSS, and shadcn/ui, with TanStack Table, React Hook Form, Zod, React Flow, and Recharts for specialized functionality.

Components will remain presentation-focused, with API communication and business logic owned by feature services and application hooks.

**The objective is not to build the largest possible component library. It is to establish a small, consistent, accessible foundation that can support the entire Agent Harness platform without duplication or architectural coupling.**
