# Agent Harness Frontend UX/UI Design System & Application Shell Implementation

**Document ID:** DOC-120  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / UX & UI Architecture

---

# 1. Purpose

This document defines the UX/UI design system and application shell for Agent Harness.

The objective is to establish a consistent, accessible, maintainable enterprise frontend that supports:

- Platform administration.
- Agent management.
- Workflow design.
- Execution monitoring.
- Human approvals.
- Observability and explainability.
- Security and governance.
- Knowledge management.
- Artifact management.
- Evaluation and continuous improvement.
- Cost management and FinOps.
- Configuration and release management.

The design system must support complex operational interfaces without making the platform difficult to use.

# 2. UX Design Principles

The following principles guide all frontend implementation.

## 2.1 Operational clarity

Users must understand:

- Where they are.
- Which tenant they are working in.
- Which environment they are accessing.
- What action they can perform.
- What the current status means.
- What will happen after an action.

## 2.2 Progressive disclosure

Display essential information first.

Advanced configuration, technical details, and diagnostic information should be accessible through secondary panels or detail views.

## 2.3 Consistency

All modules must use shared:

- Navigation.
- Layouts.
- Typography.
- Colors.
- Status indicators.
- Forms.
- Tables.
- Dialogs.
- Notifications.
- Empty states.
- Loading states.

## 2.4 Safety by design

High-impact operations must be visually distinguishable and require appropriate confirmation.

Examples:

- Publishing an agent.
- Promoting a release.
- Suspending a tenant.
- Changing a security policy.
- Approving a sensitive operation.
- Cancelling an execution.
- Changing platform admission controls.

## 2.5 Explainability

Where possible, users must understand why the platform:

- Selected an agent.
- Selected a model.
- Executed a tool.
- Blocked an operation.
- Requested human approval.
- Rejected an execution.
- Produced an evaluation result.

Explanations must use structured decision records and evidence references, not hidden chain-of-thought.

## 2.6 Accessibility

The platform must target WCAG 2.2 AA.

# 3. Frontend Technology Foundation

| Area | Technology |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build | Vite |
| Styling | Tailwind CSS |
| UI primitives | shadcn/ui |
| Icons | Lucide |
| Routing | React Router |
| Server state | TanStack Query |
| Local state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Diagrams | React Flow |
| Charts | Recharts |
| Tables | TanStack Table |
| Testing | Vitest, Testing Library, Playwright |

Use these libraries consistently. Avoid introducing competing libraries for the same responsibility without an architecture decision.

# 4. Application Shell

The application shell is the shared layout used across all authenticated frontend modules.

## 4.1 Main layout

```text
+------------------------------------------------------------------+
| Logo | Tenant Selector | Environment | Search | Notifications   |
|                                      User Profile                |
+----------------------+-------------------------------------------+
|                      |                                           |
| Main Navigation      | Breadcrumbs                               |
|                      |                                           |
| Dashboard            | Page Title                                |
| Agents               | Page Description                          |
| Workflows            |                                           |
| Executions           | Page Actions                              |
| Approvals            |                                           |
| Observability        |                                           |
| Knowledge            |                                           |
| Artifacts            |                                           |
| Evaluations          |                                           |
| Cost & FinOps        |                                           |
| Integrations         |                                           |
| Security             |                                           |
| Configuration        |                                           |
| Administration       |                                           |
|                      |                                           |
|                      | Main Content                              |
|                      |                                           |
+----------------------+-------------------------------------------+
| System Status | Help | Documentation | Version                    |
+------------------------------------------------------------------+
```

## 4.2 Header

The header contains:

- Platform logo.
- Tenant selector.
- Environment selector.
- Global search.
- Notification center.
- User profile.
- Help and documentation access.

Tenant and environment context must remain visible.

The frontend must not silently change the active tenant or environment.

## 4.3 Sidebar

The sidebar provides module navigation.

Recommended groups:

**Workspace**
- Dashboard.
- Agents.
- Workflows.
- Executions.
- Approvals.

**Intelligence**
- Knowledge.
- Artifacts.
- Evaluations.

**Operations**
- Observability.
- Integrations.
- Cost & FinOps.

**Governance**
- Security & Policies.
- Configuration & Releases.

**Platform**
- Administration.

Navigation entries must be permission-aware.

## 4.4 Responsive behavior

Desktop:
- Persistent sidebar.
- Full header.
- Multi-column content layouts.

Tablet:
- Collapsible sidebar.
- Adaptive tables.
- Responsive detail panels.

Mobile:
- Compact navigation.
- Single-column layouts.
- Responsive forms.
- Simplified data tables.

Complex workflow editing may require a minimum supported viewport and should display a clear usability message on smaller screens.

# 5. Design Tokens

All visual styles must be based on centralized design tokens.

## 5.1 Color system

Define semantic tokens:

| Token | Purpose |
|---|---|
| background | Application background |
| foreground | Primary text |
| card | Card background |
| muted | Secondary surfaces |
| muted-foreground | Secondary text |
| primary | Main actions |
| secondary | Secondary actions |
| destructive | Destructive actions |
| success | Successful state |
| warning | Warning state |
| danger | Critical state |
| info | Informational state |
| border | Borders |
| input | Input borders |
| focus | Keyboard focus |

Avoid hardcoding colors inside feature components.

## 5.2 Status colors

Use consistent status semantics.

| Status | Meaning |
|---|---|
| Success | Operation completed successfully |
| Running | Operation is active |
| Pending | Waiting for an event or action |
| Warning | Potential issue |
| Failed | Operation failed |
| Cancelled | Operation cancelled |
| Blocked | Policy or authorization prevented action |
| Unknown | Status cannot be determined |

Status must always include a textual label or accessible equivalent. Color alone must not communicate meaning.

## 5.3 Typography

Define a consistent typography scale:

| Style | Usage |
|---|---|
| Display | Main dashboard heading |
| H1 | Page title |
| H2 | Main section |
| H3 | Subsection |
| Body | Standard content |
| Small | Secondary information |
| Caption | Metadata and timestamps |
| Mono | IDs, code, traces and technical values |

Use monospace typography for:

- Execution IDs.
- Trace IDs.
- Version identifiers.
- Configuration snippets.
- Technical logs.

## 5.4 Spacing

Use a consistent spacing scale based on multiples of four.

Avoid arbitrary spacing values inside feature modules.

## 5.5 Radius and elevation

Define shared tokens for:

- Small controls.
- Cards.
- Dialogs.
- Panels.
- Dropdowns.
- Popovers.

Use elevation sparingly. Avoid excessive shadows and decorative borders.

# 6. Component Library

The shared component library should be organized by responsibility.

```text
frontend/src/components/
├── ui/
│   ├── button.tsx
│   ├── input.tsx
│   ├── select.tsx
│   ├── textarea.tsx
│   ├── checkbox.tsx
│   ├── radio-group.tsx
│   ├── dialog.tsx
│   ├── dropdown-menu.tsx
│   ├── popover.tsx
│   ├── tooltip.tsx
│   ├── tabs.tsx
│   ├── badge.tsx
│   ├── card.tsx
│   ├── skeleton.tsx
│   └── alert.tsx
├── layout/
│   ├── app-shell.tsx
│   ├── app-header.tsx
│   ├── app-sidebar.tsx
│   ├── app-footer.tsx
│   ├── page-container.tsx
│   └── responsive-layout.tsx
├── data-display/
│   ├── data-table.tsx
│   ├── status-badge.tsx
│   ├── metric-card.tsx
│   ├── empty-state.tsx
│   ├── loading-state.tsx
│   └── error-state.tsx
├── feedback/
│   ├── toast.tsx
│   ├── confirmation-dialog.tsx
│   ├── operation-progress.tsx
│   └── inline-alert.tsx
├── forms/
│   ├── form-field.tsx
│   ├── form-section.tsx
│   ├── form-actions.tsx
│   └── validation-message.tsx
└── visualization/
    ├── chart-container.tsx
    ├── timeline.tsx
    ├── status-timeline.tsx
    └── detail-panel.tsx
```

# 7. Page Layout Standards

All feature pages should follow common layout conventions.

## 7.1 List page

Standard structure:

1. Breadcrumbs.
2. Page title.
3. Page description.
4. Primary action.
5. Search and filters.
6. Data table.
7. Pagination.
8. Empty/loading/error states.

## 7.2 Detail page

Standard structure:

1. Breadcrumbs.
2. Resource title and status.
3. Primary actions.
4. Overview.
5. Detail sections.
6. Related resources.
7. Activity history.

## 7.3 Create/edit page

Standard structure:

1. Page title.
2. Context and instructions.
3. Form sections.
4. Inline validation.
5. Save draft or save action.
6. Cancel navigation.

Destructive actions must not be placed beside primary save actions without appropriate separation.

## 7.4 Dashboard page

Standard structure:

1. Context filters.
2. Key metrics.
3. Health and status.
4. Charts and trends.
5. Recent activity.
6. Actionable alerts.

# 8. Navigation and Routing

Use React Router.

Recommended route structure:

```text
/
├── /dashboard
├── /agents
│   ├── /agents/new
│   └── /agents/:agentId
├── /workflows
│   ├── /workflows/new
│   └── /workflows/:workflowId
├── /executions
│   └── /executions/:executionId
├── /approvals
│   └── /approvals/:approvalId
├── /observability
│   └── /observability/traces/:traceId
├── /knowledge
├── /artifacts
├── /evaluations
├── /cost
├── /integrations
├── /security
├── /configuration
└── /administration
```

Route protection must be integrated with DOC-107.

The backend remains authoritative for authorization.

# 9. Tenant and Environment Context

The application must always display the active tenant and environment.

## 9.1 Tenant selector

The selector should:

- Display the current tenant.
- Show authorized tenant choices.
- Support tenant search when needed.
- Require explicit user selection.
- Trigger context refresh after switching.

## 9.2 Environment selector

Supported environments:

- Development.
- Test.
- Staging.
- Production.

Production must be visually distinguishable.

Changing environment must not silently change the tenant.

## 9.3 Context isolation

When tenant or environment changes:

- Invalidate affected queries.
- Clear tenant-specific cached data.
- Close old event subscriptions.
- Cancel obsolete requests.
- Refresh authorization context.
- Revalidate route access.

Never display stale data from a previous tenant after switching.

# 10. Global Search

Provide a global search interface for authorized resources.

Potential searchable resources:

- Agents.
- Workflows.
- Executions.
- Artifacts.
- Knowledge documents.
- Approvals.
- Traces.
- Integrations.

Search results must be permission-filtered by backend services.

Do not rely on frontend filtering to enforce data access.

# 11. Notifications

The notification center should support:

- Approval requests.
- Execution completion.
- Execution failure.
- Policy violations.
- Release status.
- Integration failures.
- Budget alerts.
- Platform incidents.

Notifications should include:

- Type.
- Title.
- Timestamp.
- Severity.
- Related resource.
- Read status.

Notifications must not contain sensitive data that the recipient is not authorized to access.

# 12. Interaction Patterns

## 12.1 Confirmation dialogs

Use confirmation dialogs for:

- Deleting resources.
- Suspending tenants.
- Cancelling executions.
- Publishing configurations.
- Promoting releases.
- Changing critical policies.

High-risk operations should display the target, scope, consequences, and required authorization.

## 12.2 Toast notifications

Use toast messages for short-lived feedback.

Examples:

- Configuration saved.
- Agent published.
- Execution submitted.
- Role assigned.

Do not use toast messages as the only way to communicate critical failures or security events.

## 12.3 Detail panels

Use side panels for contextual details where users need to retain the current list or workflow context.

## 12.4 Tabs

Use tabs for related detail sections.

Avoid excessive nesting and overly fragmented interfaces.

# 13. Forms and Validation

All forms must use:

- React Hook Form.
- Zod schemas.
- Shared form components.

Validation should include:

- Required fields.
- Type constraints.
- Format constraints.
- Cross-field validation.
- Backend validation feedback.

The backend remains the final validation authority.

Forms must preserve user input when recoverable validation errors occur.

For concurrent edits, use version-aware updates and explicit conflict handling.

# 14. Tables and Data Visualization

## 14.1 Data tables

Use TanStack Table for complex data tables.

Standard capabilities:

- Sorting.
- Filtering.
- Pagination.
- Column visibility.
- Row selection where justified.
- Responsive behavior.
- Empty states.

Server-side pagination and filtering should be preferred for large datasets.

## 14.2 Charts

Use Recharts for:

- Execution trends.
- Success rates.
- Token consumption.
- Cost trends.
- Evaluation results.
- Service health metrics.

Charts must include:

- Clear labels.
- Units.
- Time ranges.
- Accessible descriptions.
- Empty and unavailable states.

Do not use charts to imply precision when underlying data is estimated.

# 15. Workflow and Trace Visualization

Complex visualizations should use shared conventions.

## 15.1 Workflow designer

Use React Flow for:

- Agent nodes.
- Tool nodes.
- Condition nodes.
- Approval nodes.
- Parallel branches.
- Join nodes.
- Start and end nodes.

Workflow editing must support:

- Node selection.
- Edge creation.
- Properties panels.
- Validation feedback.
- Zoom and pan.
- Keyboard alternatives for essential operations.

## 15.2 Execution timeline

Display:

- Workflow start.
- Agent invocations.
- LLM calls.
- Tool calls.
- Approval waits.
- State transitions.
- Retries.
- Errors.
- Completion.

## 15.3 Trace explorer

Use consistent visual hierarchy for:

- Parent spans.
- Child spans.
- Duration.
- Status.
- Correlation IDs.
- Related artifacts.

Sensitive trace content must remain permission-protected.

# 16. Loading, Empty, Error and Partial States

Every feature page must define:

- Initial loading.
- Refreshing.
- Empty.
- Error.
- Partial data.
- Offline or disconnected.
- Unauthorized.
- Stale data.

Use shared components rather than implementing inconsistent states inside each feature.

Examples:

**Loading:** skeletons or progress indicators.

**Empty:** clear explanation and relevant next action.

**Error:** actionable message and safe retry where possible.

**Partial:** display available information while identifying unavailable sections.

**Stale:** show the last successful update time when relevant.

Follow DOC-108 for the full resilience and error-handling strategy.

# 17. Accessibility Standards

Target WCAG 2.2 AA.

Requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible form labels.
- Screen-reader-compatible status changes.
- Sufficient contrast.
- Reduced-motion support.
- Accessible dialogs.
- No color-only status indicators.
- Accessible chart alternatives.
- Focus management after navigation and modal interactions.

Workflow and complex visual editors must provide accessible alternatives for essential actions.

# 18. Performance Standards

Frontend performance targets should be validated against realistic application workloads.

Initial targets:

| Metric | Proposed target |
|---|---|
| Initial application shell | LCP under 2.5 seconds |
| Route transition | Responsive feedback under 200 ms |
| Main interaction | INP under 200 ms |
| Cumulative layout shift | CLS under 0.1 |

These are proposed targets, not guarantees.

Implementation guidance:

- Route-level code splitting.
- Lazy-load complex modules.
- Virtualize large tables.
- Avoid unnecessary rerenders.
- Cache server data appropriately.
- Use pagination.
- Limit trace and execution event rendering.
- Avoid loading large artifacts into memory unnecessarily.

# 19. Frontend Observability

Frontend telemetry should capture:

- Application errors.
- Route failures.
- API latency.
- Failed requests.
- Web vital metrics.
- Client-side navigation.
- SSE connection failures.

Telemetry must:

- Exclude credentials and access tokens.
- Redact sensitive user information.
- Respect tenant boundaries.
- Use correlation IDs where available.
- Avoid capturing unrestricted form contents.

Frontend observability integrates with DOC-109.

# 20. Internationalization

The frontend should be designed for future localization.

Requirements:

- Centralized text resources.
- No hardcoded user-facing strings where avoidable.
- Locale-aware dates and numbers.
- Timezone-aware timestamps.
- Clear UTC representation for technical events where appropriate.
- Support for longer translated labels.
- Layout compatibility with future right-to-left languages.

# 21. Theme Support

Support:

- Light theme.
- Dark theme.
- System preference.

Theme selection should use shared design tokens.

Ensure charts, diagrams, status indicators, and code viewers remain readable in both themes.

# 22. Frontend Architecture and Module Boundaries

Recommended structure:

```text
frontend/src/
├── app/
│   ├── router.tsx
│   ├── providers.tsx
│   ├── query-client.ts
│   └── app-config.ts
├── components/
│   ├── ui/
│   ├── layout/
│   ├── data-display/
│   ├── feedback/
│   ├── forms/
│   └── visualization/
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   ├── observability/
│   ├── knowledge/
│   ├── artifacts/
│   ├── evaluations/
│   ├── cost/
│   ├── integrations/
│   ├── security/
│   ├── configuration/
│   └── administration/
├── hooks/
├── lib/
│   ├── api-client.ts
│   ├── auth.ts
│   ├── permissions.ts
│   ├── errors.ts
│   └── formatting.ts
├── stores/
├── styles/
│   ├── globals.css
│   └── tokens.css
├── types/
└── main.tsx
```

Feature modules must own their domain-specific components, API clients, hooks, and schemas.

Shared components must remain domain-neutral.

Avoid circular dependencies between feature modules.

# 23. Testing Strategy

## Unit tests

- Design token usage.
- Formatting helpers.
- Navigation configuration.
- Permission-aware rendering.
- Tenant context changes.
- Environment context changes.
- Shared status components.

## Component tests

- Application shell.
- Header.
- Sidebar.
- Tenant selector.
- Environment selector.
- Search.
- Notifications.
- Data tables.
- Confirmation dialogs.
- Form components.
- Loading and error states.

## Accessibility tests

- Keyboard navigation.
- Focus management.
- Contrast.
- Form labels.
- Dialog behavior.
- Screen reader semantics.

## End-to-end tests

1. Authenticate.
2. Open dashboard.
3. Switch tenant.
4. Switch environment.
5. Navigate between modules.
6. Search for a resource.
7. Open a detail page.
8. Submit a validated form.
9. Handle an API error.
10. Open a confirmation dialog.
11. Change theme.
12. Validate responsive behavior.

# 24. Frontend Requirements

| ID | Requirement |
|---|---|
| UX-FE-001 | Provide a shared application shell |
| UX-FE-002 | Provide consistent primary navigation |
| UX-FE-003 | Display tenant context |
| UX-FE-004 | Display environment context |
| UX-FE-005 | Support responsive layouts |
| UX-FE-006 | Provide centralized design tokens |
| UX-FE-007 | Provide reusable UI components |
| UX-FE-008 | Provide standard list layouts |
| UX-FE-009 | Provide standard detail layouts |
| UX-FE-010 | Provide standard form layouts |
| UX-FE-011 | Provide global search |
| UX-FE-012 | Provide notification center |
| UX-FE-013 | Standardize confirmation dialogs |
| UX-FE-014 | Standardize loading and empty states |
| UX-FE-015 | Standardize error and partial states |
| UX-FE-016 | Support accessible interactions |
| UX-FE-017 | Support dark and light themes |
| UX-FE-018 | Support workflow visualization conventions |
| UX-FE-019 | Support execution and trace visualization |
| UX-FE-020 | Support frontend telemetry |
| UX-FE-021 | Support route-level code splitting |
| UX-FE-022 | Support tenant-context isolation |
| UX-FE-023 | Support environment-context isolation |
| UX-FE-024 | Support internationalization readiness |
| UX-FE-025 | Enforce consistent module boundaries |

# 25. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| UX-FE-01 | Design Tokens | Centralized theme and tokens |
| UX-FE-02 | Shared UI Components | Component foundation |
| UX-FE-03 | Application Shell | Header, sidebar, footer |
| UX-FE-04 | Navigation | Routing and module navigation |
| UX-FE-05 | Tenant Context | Tenant selector and isolation |
| UX-FE-06 | Environment Context | Environment selector |
| UX-FE-07 | Page Layouts | List, detail, form and dashboard layouts |
| UX-FE-08 | Data Display | Tables, metrics and charts |
| UX-FE-09 | Feedback | Dialogs, notifications and alerts |
| UX-FE-10 | Forms | Shared validation and form components |
| UX-FE-11 | Visualization | Workflow, timeline and trace conventions |
| UX-FE-12 | Accessibility | WCAG validation |
| UX-FE-13 | Performance | Optimization and lazy loading |
| UX-FE-14 | Theme | Light, dark and system modes |
| UX-FE-15 | Quality | Automated frontend tests |

# 26. Definition of Done

The design system and application shell are complete when:

- Centralized design tokens are implemented.
- Shared UI components are available.
- Application shell is implemented.
- Navigation is integrated with routing.
- Tenant and environment context are visible.
- Context switching isolates cached data.
- Standard page layouts are available.
- Shared feedback components are available.
- Forms use consistent validation.
- Tables and charts follow common conventions.
- Accessibility requirements are validated.
- Light and dark themes work.
- Responsive layouts are validated.
- Frontend telemetry is integrated.
- Automated tests pass.
- Feature modules can adopt the shared foundation without duplicating it.

# 27. Architecture Decisions

1. **ADR-UX-01:** Tailwind CSS and shadcn/ui as the shared component foundation.
2. **ADR-UX-02:** Centralized design tokens.
3. **ADR-UX-03:** React Router for application navigation.
4. **ADR-UX-04:** TanStack Query for server state.
5. **ADR-UX-05:** Zustand for limited cross-feature client state.
6. **ADR-UX-06:** React Flow for workflow visualization.
7. **ADR-UX-07:** WCAG 2.2 AA as the accessibility target.
8. **ADR-UX-08:** Tenant and environment context as first-class application state.

# 28. Final Architecture Decision

Agent Harness will use a centralized frontend design system and shared application shell.

All feature modules will adopt common navigation, layout, visual, interaction, accessibility, and error-handling conventions.

Tenant and environment context will remain visible and isolated.

The frontend will prioritize operational clarity, consistency, accessibility, and safe interactions.

**The design system is a platform foundation, not a collection of visual components.**
