# DOC-148 — Agent Harness Frontend Design Tokens, Theme Architecture & Shared UI Component Implementation Specification

**Document ID:** DOC-148  
**Status:** Proposed — Ready for implementation planning  
**Category:** Frontend Implementation  
**Priority:** P0  
**Target:** Agent Harness Frontend MVP  
**Related documents:** DOC-121, DOC-127, DOC-130, DOC-131, DOC-144, DOC-145, DOC-146, DOC-147

---

## 1. Purpose

This document defines the implementation specification for the Agent Harness frontend design system.

It establishes a consistent visual and interaction foundation across all frontend modules, including:

- Dashboard
- Agent Management
- Workflow Designer
- Execution Console
- Trace Explorer
- Human Approval
- Monitoring and Observability
- Administration

The design system must support a professional enterprise operations platform. It must remain reusable, accessible, maintainable, and extensible without introducing unnecessary complexity into the MVP.

The specification covers:

1. Design token architecture.
2. Color and typography systems.
3. Spacing, sizing, and layout standards.
4. Theme architecture.
5. Tailwind CSS integration.
6. Shared UI component architecture.
7. Form, table, dialog, and status patterns.
8. Accessibility requirements.
9. Testing and quality gates.
10. Implementation backlog and acceptance criteria.

## 2. Design principles

The following principles govern all frontend design decisions.

| Principle | Requirement |
|---|---|
| Consistency | Components use shared tokens and common interaction patterns. |
| Semantic design | UI styling references semantic tokens, not arbitrary color values. |
| Accessibility | WCAG 2.2 AA is the target baseline. |
| Clarity | Operational information must be easy to scan and interpret. |
| Information density | Support enterprise data-heavy screens without unnecessary decoration. |
| Reusability | Shared components must not contain feature-specific business logic. |
| Responsiveness | Layouts must work across desktop, tablet, and mobile. |
| Maintainability | Design changes should be possible centrally through tokens. |
| Security | Components must render untrusted data safely. |
| Predictability | Actions, loading states, errors, and confirmations behave consistently. |

### 2.1 Visual direction

The visual direction is a restrained enterprise SaaS interface.

Recommended characteristics:

- Neutral backgrounds and surfaces.
- Clear typographic hierarchy.
- Consistent spacing.
- Subtle borders and shadows.
- Limited use of strong colors.
- Clear status and severity indicators.
- Consistent iconography using Lucide.
- Minimal decorative gradients and animations.
- High information density where operational data requires it.

The interface should prioritize usability over visual effects.

## 3. Design token architecture

### 3.1 Token layers

The design system uses three token layers.

**Layer 1 — Primitive tokens**

Raw values that establish the visual palette and dimensions.

Examples:

- Gray color scale.
- Blue color scale.
- Font sizes.
- Spacing units.
- Border radii.
- Shadow definitions.

**Layer 2 — Semantic tokens**

Meaning-based tokens consumed by application components.

Examples:

- `--color-background`
- `--color-foreground`
- `--color-primary`
- `--color-muted`
- `--color-border`
- `--color-success`
- `--color-danger`

**Layer 3 — Component tokens**

Optional component-specific tokens for exceptional cases.

Examples:

- `--button-primary-background`
- `--sidebar-background`
- `--dialog-shadow`

Component tokens must be introduced only when semantic tokens cannot adequately express the requirement.

### 3.2 Token rules

1. Components must use semantic tokens.
2. Feature code must not introduce arbitrary color values.
3. Primitive tokens must not be referenced directly by feature components.
4. Component-specific tokens must not duplicate existing semantic tokens.
5. Token changes must be reviewed for accessibility and visual regression.
6. Tokens must have consistent names and documented meanings.

### 3.3 CSS variable implementation

Recommended structure:

```text
frontend/src/
└── styles/
    ├── globals.css
    ├── tokens/
    │   ├── primitives.css
    │   ├── semantic.css
    │   └── themes.css
    └── utilities.css
```

Primitive token example:

```css
:root {
  --gray-0: #ffffff;
  --gray-50: #f8fafc;
  --gray-100: #f1f5f9;
  --gray-200: #e2e8f0;
  --gray-300: #cbd5e1;
  --gray-500: #64748b;
  --gray-700: #334155;
  --gray-900: #0f172a;

  --blue-500: #3b82f6;
  --blue-600: #2563eb;
  --green-600: #16a34a;
  --amber-600: #d97706;
  --red-600: #dc2626;
}
```

Semantic token example:

```css
:root {
  --color-background: var(--gray-50);
  --color-foreground: var(--gray-900);

  --color-card: var(--gray-0);
  --color-card-foreground: var(--gray-900);

  --color-primary: var(--blue-600);
  --color-primary-foreground: var(--gray-0);

  --color-muted: var(--gray-100);
  --color-muted-foreground: var(--gray-500);

  --color-border: var(--gray-200);
  --color-input: var(--gray-200);
  --color-ring: var(--blue-500);

  --color-success: var(--green-600);
  --color-warning: var(--amber-600);
  --color-danger: var(--red-600);
}
```

These values are initial design proposals. They must be validated against actual component usage and contrast requirements before being finalized.

## 4. Color system

### 4.1 Neutral colors

Neutral colors form the primary visual foundation.

| Token | Purpose |
|---|---|
| Background | Main application background |
| Foreground | Main text color |
| Card | Card and panel surfaces |
| Muted | Secondary backgrounds |
| Muted foreground | Secondary text |
| Border | Dividers and component boundaries |
| Input | Input borders and surfaces |
| Ring | Keyboard focus indicator |

### 4.2 Semantic colors

| Semantic category | Intended use |
|---|---|
| Primary | Main actions and active navigation |
| Success | Successful operations and completed states |
| Warning | Attention-required states |
| Danger | Errors, failures, destructive actions |
| Info | Informational messages and neutral notifications |

Semantic colors must be consistent across the platform.

### 4.3 Execution status colors

The execution status system must use a centralized mapping.

Illustrative mapping:

| Status | Semantic treatment |
|---|---|
| CREATED | Neutral |
| QUEUED | Neutral |
| RUNNING | Information |
| WAITING_FOR_APPROVAL | Warning |
| COMPLETED | Success |
| FAILED | Danger |
| CANCELLED | Muted |
| TIMED_OUT | Danger |

The final mapping must match the backend's canonical enum values.

Unknown statuses must use a neutral fallback and remain visible as their original textual value. The frontend must not silently invent or reinterpret backend statuses.

### 4.4 Severity colors

| Severity | Treatment |
|---|---|
| Critical | Strong danger |
| High | Danger |
| Medium | Warning |
| Low | Information |
| Informational | Neutral |

Severity must not rely on color alone. Include text labels or accessible descriptions.

### 4.5 Color accessibility

- Normal text must meet a minimum contrast ratio of 4.5:1.
- Large text must meet a minimum contrast ratio of 3:1.
- Meaningful non-text UI elements must meet applicable 3:1 contrast requirements.
- Focus indicators must remain visible.
- Status indicators must include text or another non-color distinction.
- Disabled controls must remain sufficiently understandable.

## 5. Typography system

### 5.1 Font family

Recommended default:

**Inter**

Use a locally hosted, approved font asset where licensing and deployment requirements permit. Otherwise, use a system fallback stack.

```css
:root {
  --font-sans:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}
```

Avoid downloading fonts dynamically from unapproved external sources at runtime.

### 5.2 Type scale

| Token | Size | Typical use |
|---|---:|---|
| xs | 12px | Metadata, helper text |
| sm | 14px | Secondary text, compact controls |
| base | 16px | Standard body text |
| lg | 18px | Section introduction |
| xl | 20px | Card headings |
| 2xl | 24px | Page section headings |
| 3xl | 30px | Main page headings |

### 5.3 Typography rules

- Use a limited number of font weights.
- Maintain consistent heading hierarchy.
- Use tabular numerals for metrics, costs, and durations where alignment matters.
- Avoid excessive uppercase labels.
- Ensure long identifiers and technical values wrap or truncate predictably.
- Provide tooltips or accessible alternatives when truncation hides important information.

## 6. Spacing, dimensions, and layout

### 6.1 Spacing scale

Use a four-pixel base scale.

| Token | Value |
|---|---:|
| 1 | 4px |
| 2 | 8px |
| 3 | 12px |
| 4 | 16px |
| 5 | 20px |
| 6 | 24px |
| 8 | 32px |
| 10 | 40px |
| 12 | 48px |
| 16 | 64px |

Components should use the established scale instead of arbitrary spacing values.

### 6.2 Border radius

| Token | Value | Use |
|---|---:|---|
| sm | 4px | Small controls |
| md | 6px | Inputs and buttons |
| lg | 8px | Cards and panels |
| xl | 12px | Large containers |
| full | 9999px | Pills and avatars |

### 6.3 Shadows

Use restrained shadows:

- Small shadow for floating controls.
- Medium shadow for popovers and dropdowns.
- Larger shadow for modal overlays where appropriate.

Borders should remain the primary means of defining normal content boundaries.

### 6.4 Breakpoints

Use consistent responsive breakpoints.

| Breakpoint | Width | Intended layout |
|---|---:|---|
| Mobile | 640px | Single-column layout |
| Tablet | 768px | Compact navigation and panels |
| Desktop | 1024px | Standard application layout |
| Wide desktop | 1280px | Full enterprise workspace |
| Extra wide | 1536px | Expanded data and diagram views |

Breakpoints must be validated against actual content rather than treated as rigid design assumptions.

### 6.5 Z-index scale

Define a controlled stacking system:

| Layer | Example |
|---|---|
| Base | Normal content |
| Sticky | Sticky headers and navigation |
| Dropdown | Menus and popovers |
| Overlay | Modal backdrops |
| Dialog | Modal content |
| Toast | Notifications |
| Critical overlay | Exceptional blocking interface |

Avoid arbitrary z-index values inside feature components.

## 7. Theme architecture

### 7.1 Initial theme

The MVP launches with a light theme.

The architecture must support future theme extension without requiring component rewrites.

Dark mode is not an MVP requirement unless separately approved.

### 7.2 Theme selection model

When multiple themes are introduced, support:

- Light.
- Dark.
- System preference.

The selected theme should be stored as a non-sensitive UI preference.

Theme initialization must avoid visible flashing between themes during application startup.

### 7.3 Theme implementation

Use semantic CSS variables.

Example:

```css
:root,
[data-theme="light"] {
  color-scheme: light;

  --color-background: #f8fafc;
  --color-foreground: #0f172a;
  --color-card: #ffffff;
  --color-border: #e2e8f0;
}

[data-theme="dark"] {
  color-scheme: dark;

  --color-background: #0f172a;
  --color-foreground: #f8fafc;
  --color-card: #1e293b;
  --color-border: #334155;
}
```

All components must consume semantic variables rather than hardcoded light-theme values.

### 7.4 Theme security and privacy

- Theme preferences are not authentication credentials.
- Do not store session tokens in theme storage.
- Avoid storing tenant-sensitive data in browser preferences.
- Respect the user's operating-system preference when system mode is selected.
- Ensure charts, diagrams, and status indicators remain readable in every supported theme.

## 8. Tailwind and shadcn/ui integration

### 8.1 Tailwind responsibilities

Tailwind provides utility-based styling and responsive layout.

It must consume the semantic design tokens defined in CSS variables.

Feature components should not bypass the token system by introducing arbitrary colors.

### 8.2 shadcn/ui responsibilities

shadcn/ui provides the foundation for accessible, reusable components.

The project owns the resulting component source code and must maintain consistent customization.

Use Radix-based primitives where provided by the selected shadcn/ui components.

### 8.3 Integration rules

1. Install only the components required by the application.
2. Customize components through tokens and documented variants.
3. Keep accessibility behavior intact.
4. Avoid copying large amounts of generated component code without understanding it.
5. Do not introduce a second competing component library.
6. Keep shared components independent of business features.

## 9. Shared UI component architecture

### 9.1 Folder structure

Recommended structure:

```text
frontend/src/components/
├── ui/
│   ├── button.tsx
│   ├── input.tsx
│   ├── textarea.tsx
│   ├── label.tsx
│   ├── checkbox.tsx
│   ├── radio-group.tsx
│   ├── select.tsx
│   ├── switch.tsx
│   ├── badge.tsx
│   ├── avatar.tsx
│   ├── separator.tsx
│   ├── skeleton.tsx
│   ├── tooltip.tsx
│   ├── dialog.tsx
│   ├── alert-dialog.tsx
│   ├── dropdown-menu.tsx
│   ├── popover.tsx
│   └── tabs.tsx
│
├── shared/
│   ├── data-display/
│   │   ├── data-table.tsx
│   │   ├── pagination.tsx
│   │   └── status-badge.tsx
│   ├── feedback/
│   │   ├── empty-state.tsx
│   │   ├── error-state.tsx
│   │   ├── loading-state.tsx
│   │   └── alert-message.tsx
│   ├── forms/
│   │   └── form-field.tsx
│   └── layout/
│       ├── page-header.tsx
│       └── page-container.tsx
│
└── icons/
    └── index.ts
```

The existing application shell and navigation components remain in their established locations unless a refactoring decision is approved.

### 9.2 Component classification

There are three component categories.

**Primitive UI components**

Low-level, reusable controls with no domain knowledge.

Examples:

- Button
- Input
- Select
- Checkbox
- Dialog
- Badge

**Shared composite components**

Reusable combinations of primitives.

Examples:

- FormField
- DataTable
- EmptyState
- PageHeader
- StatusBadge

**Feature components**

Components that understand a specific business capability.

Examples:

- AgentStatusCard
- WorkflowNodeEditor
- ExecutionTimeline
- ApprovalDecisionPanel
- TraceSpanDetails

Feature components must remain within their respective feature folders.

### 9.3 Dependency direction

```mermaid
flowchart TD
    A[Feature Pages] --> B[Feature Components]
    B --> C[Shared Components]
    C --> D[Primitive UI Components]
    D --> E[Design Tokens]

    F[Application Shell] --> C
    F --> D
```

Shared components must not import feature-specific modules.

Primitive components must not depend on API clients, business services, or feature state.

## 10. Primitive component specifications

### 10.1 Button

Supported variants:

- default
- secondary
- outline
- ghost
- destructive
- link

Supported sizes:

- small
- default
- large
- icon

Requirements:

- Provide accessible names.
- Support disabled and loading states.
- Prevent duplicate submissions while a mutation is in progress.
- Use destructive styling for destructive operations.
- Use icon-only buttons only when an accessible label is supplied.
- Avoid nested interactive elements.

### 10.2 Input and Textarea

Requirements:

- Support labels and descriptions.
- Support validation states.
- Support disabled and read-only states.
- Associate errors with the relevant input.
- Do not use placeholder text as the only label.
- Ensure technical identifiers can be copied where appropriate.

### 10.3 Select

Requirements:

- Keyboard navigation.
- Accessible labeling.
- Clear selected state.
- Loading and disabled behavior.
- Clear empty state.
- Support long option labels without breaking layout.

### 10.4 Checkbox, Radio and Switch

Use:

- Checkbox for independent selections.
- Radio for mutually exclusive choices.
- Switch for immediate on/off settings.

Do not use switches for actions requiring confirmation or for irreversible operations.

### 10.5 Badge

Use badges for compact metadata and statuses.

Requirements:

- Support semantic variants.
- Include text labels.
- Avoid color-only meaning.
- Avoid using badges as substitutes for buttons.

### 10.6 Dialog and AlertDialog

Use Dialog for general modal interactions.

Use AlertDialog for destructive or consequential confirmation.

Requirements:

- Accessible title and description.
- Focus moves into the dialog.
- Focus returns to the triggering element when closed.
- Escape closes non-blocking dialogs.
- Blocking workflows must clearly explain why dismissal is unavailable.
- Prevent accidental duplicate submissions.

### 10.7 Tooltip

Tooltips provide supplementary information, not essential instructions.

Requirements:

- Keyboard accessibility.
- Appropriate delay.
- No critical information available only through hover.
- Avoid using tooltips for long-form content.

## 11. Shared composite components

### 11.1 PageHeader

Responsibilities:

- Page title.
- Optional description.
- Breadcrumbs where appropriate.
- Primary page action.
- Optional secondary actions.

It must not implement feature-specific business logic.

### 11.2 PageContainer

Responsibilities:

- Consistent page width.
- Standard horizontal and vertical spacing.
- Responsive behavior.
- Optional content layout variants.

### 11.3 FormField

Responsibilities:

- Label.
- Input control.
- Helper text.
- Validation message.
- Accessible association between elements.

Form validation should use React Hook Form and Zod, consistent with DOC-131.

### 11.4 EmptyState

Must communicate:

- What is missing.
- Why the area is empty, when known.
- What the user can do next.

An empty state must distinguish between:

- No records exist.
- No search results match.
- The user lacks access.
- Data has not loaded.

### 11.5 ErrorState

Must communicate:

- The operation or resource that failed.
- A safe, user-readable explanation.
- Whether retry is appropriate.
- A correlation or support reference when available.

Never expose stack traces, secrets, internal provider credentials, or sensitive backend diagnostics.

### 11.6 LoadingState

Support:

- Skeleton placeholders.
- Inline loading indicators.
- Full-page loading when required.
- Table loading states.
- Background refresh indicators.

Avoid replacing an entire page with a spinner during every background refresh.

### 11.7 StatusBadge

A centralized status component must map backend statuses to:

- Display label.
- Semantic variant.
- Optional icon.
- Accessible description.

Example:

```ts
type StatusPresentation = {
  label: string;
  variant:
    | "default"
    | "secondary"
    | "success"
    | "warning"
    | "danger";
};

const executionStatusMap: Record<string, StatusPresentation> = {
  CREATED: {
    label: "Created",
    variant: "secondary",
  },
  RUNNING: {
    label: "Running",
    variant: "default",
  },
  COMPLETED: {
    label: "Completed",
    variant: "success",
  },
  FAILED: {
    label: "Failed",
    variant: "danger",
  },
};
```

The production implementation must use generated or shared API contract types where available.

Unknown values must display a safe fallback rather than causing a rendering failure.

Do not assume all status domains share the same lifecycle. Execution, agent, workflow, approval, and integration statuses require separate mappings.

### 11.8 DataTable

Use TanStack Table as the table engine.

Shared table responsibilities:

- Column definitions.
- Sorting.
- Filtering.
- Pagination.
- Row selection where required.
- Loading, empty, and error states.
- Responsive overflow behavior.

Server-side pagination, filtering, and sorting must be used for large datasets.

The frontend must not load an unlimited execution history into browser memory.

### 11.9 Pagination

Requirements:

- Current page.
- Page size.
- Total count when available.
- Previous and next controls.
- Accessible labels.
- Stable behavior when filters change.

The backend remains authoritative for pagination and result totals.

## 12. Form implementation standards

### 12.1 Standard stack

- React Hook Form for form state.
- Zod for schema validation.
- Shared FormField components.
- API contract types for request and response models.

### 12.2 Form behavior

Every form must define:

1. Initial values.
2. Validation rules.
3. Required fields.
4. Submission behavior.
5. Loading state.
6. Success feedback.
7. Error feedback.
8. Cancel behavior.
9. Unsaved changes behavior where applicable.

### 12.3 Validation

Use client-side validation for immediate feedback.

The backend must repeat all authoritative validation.

Frontend validation must never be treated as a security boundary.

### 12.4 Error handling

Map backend validation errors to the corresponding fields when the API provides structured field information.

Display general errors in an accessible form-level error area.

Preserve valid user input when submission fails, unless doing so would create a security or data-integrity concern.

## 13. Dialog and confirmation standards

Use confirmation dialogs for actions with significant consequences.

Examples:

- Delete an agent definition.
- Delete a workflow.
- Cancel an active execution.
- Revoke an integration.
- Reject an approval.
- Promote a release.
- Change a security policy.

Confirmation must explain the consequence and identify the affected resource.

For sensitive operations:

- Require appropriate backend authorization.
- Bind the action to the exact resource and version where relevant.
- Revalidate permissions and policy on the backend.
- Prevent duplicate submissions.
- Reconcile unknown outcomes before retrying.

A confirmation dialog is not an authorization mechanism.

For example, approving an operation in the frontend does not guarantee that the backend will execute it. The backend must validate approval, policy, resource version, expiry, and current authorization immediately before the side effect.

## 14. Application shell integration

The design system must integrate with the shell specified in DOC-147.

Shared shell elements include:

- Sidebar.
- Header.
- Tenant selector.
- Environment selector.
- Global search.
- Notification menu.
- User menu.
- Main content area.

Requirements:

- Shell dimensions must use shared layout tokens.
- Navigation states must use semantic tokens.
- Active navigation must be distinguishable without color alone.
- Sidebar collapse behavior must remain consistent.
- Responsive navigation must preserve keyboard accessibility.
- Tenant and environment changes must retain the isolation rules established in DOC-133 and DOC-147.

The design system must not introduce new navigation or application-level state ownership.

## 15. Iconography

Use Lucide icons consistently.

Rules:

- Use icons with a clear meaning.
- Use consistent dimensions and stroke weights.
- Provide accessible labels for icon-only controls.
- Avoid decorative icons that add no information.
- Use a consistent icon for the same action across the application.

Icons must not be the only indicator of a critical status or action.

## 16. Responsive design and density

### 16.1 Desktop

Prioritize:

- Sidebar navigation.
- Multi-column dashboards.
- Data tables.
- Workflow designer.
- Trace hierarchy and detail panels.

### 16.2 Tablet

Prioritize:

- Collapsible navigation.
- Simplified multi-column layouts.
- Scrollable tables where necessary.
- Adapted dialogs and panels.

### 16.3 Mobile

Prioritize:

- Single-column layouts.
- Compact navigation.
- Readable execution and approval details.
- Accessible touch targets.
- Reduced information density.

The Workflow Designer may have limited mobile editing capabilities, but users should still be able to inspect workflow information.

### 16.4 Density

Support a standard density initially.

A compact density option may be introduced later for data-heavy operational screens.

Do not implement multiple density modes in the MVP unless user testing demonstrates a clear need.

## 17. Accessibility requirements

Target: WCAG 2.2 AA.

Requirements:

- Keyboard access to all interactive functionality.
- Visible focus indicators.
- Logical focus order.
- Correct heading hierarchy.
- Accessible form labels.
- Accessible validation feedback.
- Screen-reader-friendly status updates.
- Sufficient contrast.
- No color-only status communication.
- Reduced-motion support.
- Accessible dialogs and menus.
- Meaningful table headers.
- Appropriate ARIA usage.
- Accessible names for icon-only controls.

Dynamic execution updates must not cause excessive screen-reader announcements.

Use live regions selectively for important operational state changes.

## 18. Motion and interaction

Animations must be subtle and functional.

Allowed examples:

- Dropdown transitions.
- Dialog transitions.
- Small loading indicators.
- Workflow node selection feedback.
- Toast appearance.

Requirements:

- Respect `prefers-reduced-motion`.
- Avoid unnecessary continuous animation.
- Do not animate large operational dashboards without a clear purpose.
- Avoid motion that makes status interpretation difficult.

## 19. Security requirements

The shared UI layer must follow DOC-124.

Specific requirements:

1. React's normal escaping behavior must be preserved.
2. Do not render untrusted HTML directly.
3. Avoid `dangerouslySetInnerHTML`.
4. Sanitize approved rich-text content using a maintained sanitizer.
5. Validate URLs before rendering links.
6. Never expose secrets in component props or browser storage.
7. Do not trust frontend permission checks.
8. Do not expose raw backend exceptions.
9. Do not render untrusted SVG or arbitrary external content without a controlled policy.
10. Ensure trace and artifact content respects backend authorization and data-classification rules.

Shared components must not bypass API authorization or tenant isolation.

## 20. Testing strategy

### 20.1 Unit tests

Test:

- Token mappings.
- Status mappings.
- Component variants.
- Fallback behavior.
- Utility functions.

### 20.2 Component tests

Use Vitest and React Testing Library.

Test:

- Rendering.
- Props and variants.
- Loading and disabled states.
- Form validation.
- Keyboard interaction.
- Dialog focus behavior.
- Error and empty states.

### 20.3 Accessibility tests

Use axe-core or an equivalent automated accessibility testing tool.

Automated checks must be supplemented by keyboard and screen-reader testing for critical flows.

### 20.4 Visual regression

Introduce visual regression tests for:

- Application shell.
- Buttons and inputs.
- Dialogs.
- Tables.
- Status badges.
- Dashboard cards.
- Workflow designer controls.

Visual snapshots must be stable and reviewed rather than blindly updated.

### 20.5 Theme tests

When dark theme is implemented, test:

- Token resolution.
- Contrast.
- Component variants.
- Charts and diagrams.
- Dialogs and popovers.
- Focus states.
- Empty, error, and loading states.

## 21. Performance requirements

- Avoid unnecessary component re-renders.
- Use stable component props where practical.
- Lazy-load large feature modules.
- Avoid importing unused icon libraries or component packages.
- Use virtualization for large data collections where justified.
- Keep shared components lightweight.
- Avoid introducing heavy dependencies for simple UI requirements.

Design-system components must not become a source of application-wide performance degradation.

## 22. Implementation backlog

| ID | Work item | Priority |
|---|---|---|
| DS-001 | Establish primitive design tokens | P0 |
| DS-002 | Establish semantic color tokens | P0 |
| DS-003 | Establish typography and spacing tokens | P0 |
| DS-004 | Integrate tokens with Tailwind | P0 |
| DS-005 | Standardize Button and Input | P0 |
| DS-006 | Implement form primitives | P0 |
| DS-007 | Implement Badge and StatusBadge | P0 |
| DS-008 | Implement Dialog and AlertDialog | P0 |
| DS-009 | Implement EmptyState, ErrorState and LoadingState | P0 |
| DS-010 | Implement PageHeader and PageContainer | P0 |
| DS-011 | Implement shared DataTable | P0 |
| DS-012 | Implement accessibility tests | P0 |
| DS-013 | Implement theme preference architecture | P1 |
| DS-014 | Add dark theme | P2 |
| DS-015 | Add optional compact density | P2 |
| DS-016 | Introduce visual regression suite | P1 |

Priority definitions:

- P0: Required for the MVP.
- P1: Important for quality and maintainability.
- P2: Deferred enhancement.

## 23. Recommended implementation sequence

### Phase 1 — Token foundation

1. Establish primitive tokens.
2. Establish semantic tokens.
3. Integrate CSS variables.
4. Configure Tailwind.
5. Validate basic contrast.

### Phase 2 — Primitive components

1. Button.
2. Input and Textarea.
3. Label.
4. Checkbox and Radio.
5. Select and Switch.
6. Badge.
7. Dialog and AlertDialog.
8. Tooltip and Separator.

### Phase 3 — Shared composites

1. FormField.
2. StatusBadge.
3. PageHeader.
4. PageContainer.
5. EmptyState.
6. ErrorState.
7. LoadingState.
8. DataTable.
9. Pagination.

### Phase 4 — Application integration

1. Integrate components into the application shell.
2. Refactor dashboard components.
3. Refactor agent and workflow screens.
4. Refactor execution and approval screens.
5. Remove duplicated styling and inconsistent status mappings.

### Phase 5 — Quality validation

1. Component tests.
2. Accessibility tests.
3. Responsive validation.
4. Visual regression baseline.
5. Performance validation.

## 24. Definition of Done

DOC-148 is considered implemented when:

- [ ] Primitive design tokens are established.
- [ ] Semantic design tokens are implemented.
- [ ] Tailwind consumes the semantic token system.
- [ ] Typography and spacing are standardized.
- [ ] Shared primitive components are implemented.
- [ ] Shared composite components are implemented.
- [ ] Status mappings are centralized and typed.
- [ ] Unknown backend statuses have safe fallback behavior.
- [ ] Forms use shared field patterns.
- [ ] Tables support server-side data operations.
- [ ] Dialogs follow consistent accessibility behavior.
- [ ] Loading, empty, and error states are standardized.
- [ ] The application shell consumes the shared design system.
- [ ] WCAG 2.2 AA requirements are validated.
- [ ] Component tests pass.
- [ ] No feature-specific business logic exists in primitive UI components.
- [ ] No arbitrary styling is introduced where an existing token applies.
- [ ] Documentation and examples are updated.

## 25. Open architectural decisions

The following decisions should be confirmed during implementation:

| Decision | Recommendation |
|---|---|
| UI foundation | Tailwind + shadcn/ui |
| Icon library | Lucide |
| Initial theme | Light |
| Dark theme | Architect for it; defer implementation |
| Typography | Inter with system fallback |
| Form stack | React Hook Form + Zod |
| Table engine | TanStack Table |
| Token format | CSS variables |
| Accessibility target | WCAG 2.2 AA |
| Visual regression | Introduce after core components stabilize |
| Storybook | Optional; add only if component documentation and isolated development justify the overhead |

## 26. Final architecture decision

The Agent Harness frontend will use a centralized design system based on semantic CSS variables, Tailwind CSS, and shadcn/ui.

Shared UI components will be organized into primitive and composite layers, while domain-specific components remain within their feature modules.

The design system will provide consistent interaction patterns, accessibility, responsive behavior, and status presentation across the platform.

The MVP will implement a light theme while keeping the architecture ready for future theme extensions.

The frontend design system is a shared platform capability. It must remain independent of agent execution logic, workflow orchestration, backend API implementation, and enterprise integration concerns.

**Decision:** Adopt DOC-148 as the implementation baseline for the Agent Harness frontend design system and shared UI component library.
