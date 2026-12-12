# Wasl — Frontend Component Library

## 1. Purpose

This document defines the reusable frontend component library for Wasl.

The component library provides:
- Consistent UI implementation.
- Reusable React components.
- Standardized component behavior.
- Typed component interfaces.
- Consistent loading, error, and empty states.
- Accessible interactions.
- Easier testing and maintenance.

The library is built using React, TypeScript, and Material UI.

## 2. Component Architecture

Organize components into three levels.

### 2.1 Shared components

Generic components reusable across the entire application.

Examples:
- Button.
- PageHeader.
- DataTable.
- ConfirmDialog.
- EmptyState.
- LoadingState.

### 2.2 Feature components

Components specific to a business feature.

Examples:
- ProjectCard.
- RequirementForm.
- RecommendationCard.
- ArtifactVersionList.
- RuleEditor.

### 2.3 Domain-specific components

Components that represent Wasl domain concepts.

Examples:
- ProjectStatusBadge.
- RequirementPriorityBadge.
- ArchitecturePatternCard.
- RuleExplanationPanel.
- ArtifactDiffViewer.

## 3. Folder Structure

```text
src/
├── components/
│   ├── common/
│   │   ├── AppButton/
│   │   ├── PageHeader/
│   │   ├── StatusBadge/
│   │   ├── DataTable/
│   │   ├── SearchInput/
│   │   ├── FilterBar/
│   │   ├── EmptyState/
│   │   ├── LoadingState/
│   │   ├── ErrorState/
│   │   ├── ConfirmDialog/
│   │   └── UnsavedChangesDialog/
│   │
│   ├── layout/
│   │   ├── AppLayout/
│   │   ├── AppHeader/
│   │   ├── AppSidebar/
│   │   ├── ProjectLayout/
│   │   └── Breadcrumbs/
│   │
│   └── architecture/
│       ├── RequirementCard/
│       ├── RecommendationCard/
│       ├── RuleExplanationPanel/
│       ├── ArtifactCard/
│       ├── ArtifactVersionList/
│       ├── ArtifactDiffViewer/
│       ├── SourceReferences/
│       └── MermaidEditor/
│
├── features/
│   ├── projects/
│   ├── requirements/
│   ├── architecture/
│   ├── security/
│   ├── costing/
│   └── artifacts/
│
└── theme/
```

Each reusable component should have a dedicated directory when it contains multiple implementation files.

Example:

```text
PageHeader/
├── PageHeader.tsx
├── PageHeader.types.ts
├── PageHeader.test.tsx
└── index.ts
```

## 4. Component Design Rules

Every shared component must follow these rules:

1. Have one clear responsibility.
2. Use explicit TypeScript props.
3. Avoid unnecessary dependencies on feature-specific state.
4. Support accessibility.
5. Support the required interaction states.
6. Follow the Wasl design system.
7. Include tests.
8. Avoid duplicating existing components.
9. Use composition when additional flexibility is required.
10. Avoid exposing internal implementation details through the public API.

### 4.1 Component API rules

- Use descriptive prop names.
- Prefer explicit variants over multiple unrelated boolean props.
- Use callbacks for user interactions.
- Do not pass entire API responses when only a few fields are required.
- Use controlled components for forms where appropriate.
- Keep component state local unless it must be shared.

## 5. Shared UI Components

### 5.1 AppButton

**Purpose:** Provide consistent buttons across Wasl.

Supported variants:
- Primary.
- Secondary.
- Outlined.
- Text.
- Destructive.

TypeScript interface:

```tsx
import type { ButtonProps } from "@mui/material";

export type AppButtonVariant =
  | "primary"
  | "secondary"
  | "outlined"
  | "text"
  | "destructive";

export interface AppButtonProps
  extends Omit<ButtonProps, "variant" | "color"> {
  variant?: AppButtonVariant;
  loading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}
```

Behavior:
- Display a loading indicator when processing.
- Prevent duplicate submission.
- Support disabled state.
- Support keyboard interaction.
- Preserve accessible button labeling.

### 5.2 PageHeader

**Purpose:** Standardize page headings and actions.

```tsx
export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}
```

Example:

```tsx
<PageHeader
  title="Projects"
  description="Manage your architecture projects."
  actions={<AppButton>Create Project</AppButton>}
/>
```

Rules:
- Display one primary page title.
- Keep the description optional.
- Place primary actions consistently.
- Support responsive action layout.

### 5.3 StatusBadge

**Purpose:** Display lifecycle and workflow states.

```tsx
export type StatusType =
  | "draft"
  | "active"
  | "on_hold"
  | "completed"
  | "archived"
  | "approved"
  | "pending_review"
  | "stale"
  | "rejected"
  | "failed";

export interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  size?: "small" | "medium";
}
```

Rules:
- Map statuses to centralized theme colors.
- Display a readable text label.
- Do not rely on color alone.
- Do not allow arbitrary colors from feature components.

### 5.4 DataTable

**Purpose:** Display structured data.

```tsx
export interface DataTableColumn<T> {
  id: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  width?: number | string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}
```

Responsibilities:
- Render table headers and rows.
- Display loading and empty states.
- Support row selection or navigation where required.
- Support pagination through a defined interface.
- Provide accessible table semantics.

Server-side sorting, filtering, and pagination should be handled through feature-level data hooks rather than hidden inside a generic table.

### 5.5 SearchInput

**Purpose:** Standardize search fields.

```tsx
export interface SearchInputProps {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  disabled?: boolean;
}
```

Rules:
- Support controlled values.
- Provide a clear action.
- Debounce API requests at the query layer, not inside the basic input component.
- Provide an accessible label.

### 5.6 FilterBar

**Purpose:** Group related list filters.

```tsx
export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterBarProps {
  children: React.ReactNode;
  onReset?: () => void;
}
```

Rules:
- Keep filters visually grouped.
- Provide a reset action when useful.
- Preserve filter state in the feature layer.
- Ensure mobile usability.

### 5.7 EmptyState

**Purpose:** Explain when no data is available.

```tsx
export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}
```

Example:

```tsx
<EmptyState
  title="No projects yet"
  description="Create your first project to begin designing an architecture."
  action={<AppButton>Create Project</AppButton>}
/>
```

Rules:
- Explain why the content area is empty where known.
- Provide an appropriate next action.
- Do not display empty states while initial loading is in progress.

### 5.8 LoadingState

**Purpose:** Communicate data loading.

```tsx
export interface LoadingStateProps {
  message?: string;
  variant?: "spinner" | "skeleton";
  rows?: number;
}
```

Rules:
- Use skeletons for predictable content layouts.
- Use progress indicators for focused operations.
- Avoid unnecessary full-page loading overlays.

### 5.9 ErrorState

**Purpose:** Display recoverable errors.

```tsx
export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}
```

Rules:
- Use user-friendly messages.
- Provide retry when the operation is retryable.
- Never expose stack traces or internal secrets.
- Log technical diagnostics through the approved observability layer.

### 5.10 ConfirmDialog

**Purpose:** Confirm destructive or consequential actions.

```tsx
export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}
```

Rules:
- Explain the consequence of the action.
- Require explicit confirmation.
- Disable duplicate submissions.
- Return focus appropriately when closed.

### 5.11 UnsavedChangesDialog

**Purpose:** Protect unsaved user work.

```tsx
export interface UnsavedChangesDialogProps {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
  onSave?: () => void;
  saving?: boolean;
}
```

Rules:
- Explain that changes have not been saved.
- Allow the user to stay.
- Allow discard only after explicit confirmation.
- Offer save when the current workflow supports it.

## 6. Application Layout Components

### 6.1 AppLayout

**Purpose:** Provide the authenticated application shell.

Responsibilities:
- Global header.
- Primary sidebar.
- Main content area.
- Responsive navigation.
- Global feedback container.

```tsx
export interface AppLayoutProps {
  children: React.ReactNode;
}
```

### 6.2 AppHeader

Responsibilities:
- Display Wasl branding.
- Sidebar toggle.
- Account menu.
- Session-related actions.

### 6.3 AppSidebar

Responsibilities:
- Display primary navigation.
- Show active route.
- Hide unauthorized navigation entries.
- Support collapsed and expanded states.

### 6.4 ProjectLayout

**Purpose:** Provide the project-specific workspace shell.

```tsx
export interface ProjectLayoutProps {
  projectId: string;
  children: React.ReactNode;
}
```

Responsibilities:
- Load and display project identity.
- Display project navigation.
- Preserve project context.
- Handle inaccessible or missing projects.
- Display project status.

### 6.5 Breadcrumbs

Responsibilities:
- Display current navigation hierarchy.
- Link to valid parent routes.
- Preserve the current project context.

## 7. Wasl Domain Components

### 7.1 ProjectCard

**Purpose:** Display a project summary.

```tsx
export interface ProjectCardProps {
  id: string;
  name: string;
  description?: string;
  category: string;
  status: string;
  updatedAt: string;
  onOpen: (projectId: string) => void;
}
```

Display:
- Project name.
- Description.
- Category.
- Status.
- Last updated.

### 7.2 RequirementCard

**Purpose:** Display a requirement summary.

```tsx
export interface RequirementCardProps {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: string;
  status: string;
  onOpen?: (requirementId: string) => void;
}
```

Display:
- Requirement identifier.
- Title.
- Description.
- Category.
- Priority.
- Status.

### 7.3 RecommendationCard

**Purpose:** Present an explainable architecture recommendation.

```tsx
export interface RecommendationCardProps {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  suitability?: number;
  explanation?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}
```

Display:
- Recommendation.
- Suitability, if defined by the backend.
- Explanation.
- Supporting information.
- User decision.

Rules:
- Do not calculate suitability in the presentation component.
- Do not invent confidence values.
- Distinguish recommendation from user acceptance.
- Keep rationale accessible.

### 7.4 RuleExplanationPanel

**Purpose:** Explain how the rules engine produced a result.

```tsx
export interface RuleExplanationPanelProps {
  ruleId: string;
  name: string;
  version: string;
  result: string;
  explanation: string;
  conditions?: React.ReactNode;
  actions?: React.ReactNode;
}
```

Display:
- Rule identifier.
- Rule name.
- Rule version.
- Evaluation result.
- Conditions.
- Actions.
- Explanation.

Rules:
- Display the evaluated rule version.
- Distinguish matched and unmatched conditions.
- Do not reinterpret rule results in the UI.

### 7.5 ArtifactCard

**Purpose:** Display an artifact summary.

```tsx
export interface ArtifactCardProps {
  id: string;
  name: string;
  type: string;
  version: number;
  status: string;
  updatedAt: string;
  onOpen?: (artifactId: string) => void;
}
```

Display:
- Artifact name.
- Type.
- Version.
- Status.
- Last updated.

### 7.6 SourceReferences

**Purpose:** Display artifact traceability.

```tsx
export interface SourceReference {
  id: string;
  type: "requirement" | "decision" | "assessment" | "rule";
  label: string;
  version?: string;
}

export interface SourceReferencesProps {
  references: SourceReference[];
  onOpen?: (reference: SourceReference) => void;
}
```

Rules:
- Show source type.
- Show source identifier.
- Show source version when available.
- Allow navigation to authorized source details.
- Clearly indicate unavailable or outdated references.

### 7.7 ArtifactVersionList

**Purpose:** Display artifact version history.

```tsx
export interface ArtifactVersion {
  id: string;
  version: number;
  createdAt: string;
  createdBy: string;
  changeSummary?: string;
  status: string;
}

export interface ArtifactVersionListProps {
  versions: ArtifactVersion[];
  onSelect?: (versionId: string) => void;
}
```

Rules:
- Sort versions consistently.
- Display version number and date.
- Distinguish current and historical versions.
- Do not allow historical versions to be edited as current versions.

### 7.8 ArtifactDiffViewer

**Purpose:** Compare two artifact versions or a current artifact against a regeneration proposal.

```tsx
export type DiffChangeType =
  | "added"
  | "modified"
  | "removed"
  | "unchanged";

export interface DiffChange {
  id: string;
  type: DiffChangeType;
  oldContent?: string;
  newContent?: string;
  explanation?: string;
}

export interface ArtifactDiffViewerProps {
  changes: DiffChange[];
  mode?: "side_by_side" | "unified";
}
```

Rules:
- Clearly identify additions, modifications, and removals.
- Preserve content formatting where possible.
- Provide explanations when supplied.
- Never apply changes as a side effect of rendering.

### 7.9 MermaidEditor

**Purpose:** Edit and preview Mermaid diagram source.

```tsx
export interface MermaidEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  onSave?: () => void;
}
```

Responsibilities:
- Display Mermaid source.
- Display diagram preview.
- Validate syntax.
- Communicate parsing errors.
- Preserve the user's source while editing.

Rules:
- Keep source state controlled by the owning feature.
- Do not silently replace invalid source.
- Do not regenerate automatically when source changes.
- Preserve manual edits.
- Use a maintained Mermaid rendering integration.

## 8. Component State Standards

Components must represent their relevant states explicitly.

| State | Meaning |
|---|---|
| Default | Normal interaction |
| Hover | Pointer interaction |
| Focus | Keyboard or programmatic focus |
| Active | Current interaction |
| Disabled | Interaction unavailable |
| Loading | Operation in progress |
| Error | Operation failed |
| Success | Operation completed |

Rules:
- Use MUI state classes and theme overrides where appropriate.
- Ensure disabled state is visually distinguishable.
- Provide accessible focus styles.
- Avoid conflicting local and server state.

## 9. Component Composition

Prefer composition over excessive configuration.

Example:

```tsx
<RecommendationCard
  id="rec-001"
  title="Modular Monolith"
  category="Architecture Pattern"
  status="recommended"
  explanation="Supports clear domain boundaries without requiring distributed deployment."
>
  <SourceReferences references={references} />
  <RuleExplanationPanel
    ruleId="RULE-001"
    name="Deployment Complexity"
    version="1.0"
    result="matched"
    explanation="The project does not currently require independent service deployment."
  />
</RecommendationCard>
```

Rules:
- Keep shared components generic.
- Compose domain components from shared components.
- Avoid adding every possible child option as a prop.
- Avoid embedding API requests inside reusable presentation components.

## 10. State Management

### 10.1 Server state

Use TanStack Query for:
- Project data.
- Requirements.
- Recommendations.
- Artifacts.
- Rule catalogs.
- User data.

### 10.2 Client state

Use Zustand only when state needs to be shared across components or routes.

Examples:
- Global navigation state.
- Selected project context, if not fully represented by the route.
- Shared diagram editing state, where necessary.

### 10.3 Local state

Use React state for:
- Dialog visibility.
- Temporary input values.
- Expanded sections.
- Local tabs.
- Component-specific interaction.

Rules:
- Do not duplicate server state in Zustand.
- Do not use global state for every interaction.
- Keep state ownership clear.

## 11. Forms

Use React Hook Form and Zod.

Rules:
- Define a schema for each form.
- Infer TypeScript types from Zod schemas where practical.
- Keep validation rules out of presentation-only components.
- Reuse shared field components.
- Display server validation errors.
- Preserve user input after recoverable errors.

Suggested structure:

```text
features/
└── projects/
    ├── schemas/
    │   └── projectSchema.ts
    ├── components/
    │   └── ProjectForm.tsx
    └── pages/
        └── CreateProjectPage.tsx
```

## 12. Accessibility

All shared components must:
- Support keyboard interaction.
- Have accessible names.
- Expose appropriate roles and states.
- Support screen readers.
- Maintain sufficient contrast.
- Provide visible focus indicators.
- Avoid color-only communication.

Target WCAG 2.2 AA.

## 13. Testing Standards

Every reusable component must have tests for applicable behavior.

| Component | Required tests |
|---|---|
| AppButton | Click, disabled, loading |
| PageHeader | Title, description, actions |
| StatusBadge | Status label and styling |
| DataTable | Rows, empty, loading, interaction |
| SearchInput | Value changes and clear |
| ConfirmDialog | Confirm and cancel |
| EmptyState | Message and action |
| ErrorState | Message and retry |
| RecommendationCard | Explanation and actions |
| RuleExplanationPanel | Rule details and result |
| SourceReferences | References and navigation |
| ArtifactDiffViewer | Change types and rendering |
| MermaidEditor | Editing, validation, read-only |

Use:
- Vitest.
- React Testing Library.
- User-event testing utilities.
- Accessibility testing tools where appropriate.

## 14. Performance Standards

- Avoid unnecessary re-renders.
- Use pagination for large datasets.
- Avoid rendering large artifact histories all at once.
- Lazy-load large feature routes where appropriate.
- Keep expensive diagram rendering isolated.
- Use memoization only when profiling or component behavior justifies it.
- Avoid unnecessary dependencies.

## 15. Component Acceptance Criteria

The component library is ready when:

- [ ] Shared components are implemented.
- [ ] Layout components are implemented.
- [ ] Domain components are implemented.
- [ ] TypeScript interfaces are defined.
- [ ] Components use design-system tokens.
- [ ] Loading, error, and disabled states are implemented where applicable.
- [ ] Accessibility is addressed.
- [ ] Component tests pass.
- [ ] Components are documented with usage examples.
- [ ] Feature components reuse shared components.
- [ ] No unnecessary duplicate components exist.

## 16. Governance

Before creating a new reusable component:

1. Search the existing component library.
2. Determine whether an existing component can be extended.
3. Confirm that the new component has a reusable responsibility.
4. Define its public TypeScript interface.
5. Document variants and states.
6. Add tests.
7. Update this document.

Do not introduce a new shared component solely to avoid writing a small amount of feature-specific code.
