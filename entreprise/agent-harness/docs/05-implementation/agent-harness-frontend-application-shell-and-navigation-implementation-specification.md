# Agent Harness Frontend Application Shell & Navigation Implementation Specification

**Document ID:** DOC-147  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Implementation / Application Shell

---

# 1. Purpose

This document specifies the implementation of the Agent Harness application shell.

The application shell provides the persistent interface surrounding all authenticated application pages.

It is responsible for:

- Primary navigation.
- Application identity.
- Tenant context.
- Environment context.
- User identity and account actions.
- Notifications entry point.
- Responsive navigation.
- Consistent page layout.
- Breadcrumbs and page headings.
- Global loading and error presentation.

The shell must provide a consistent enterprise experience without containing feature-specific business logic.

# 2. Design Principles

The application shell must follow these principles:

1. Consistent navigation across all feature modules.
2. Clear separation between platform-wide and feature-specific actions.
3. Visible tenant and environment context.
4. Responsive behavior for desktop and smaller screens.
5. Permission-aware navigation.
6. Accessible keyboard and screen-reader interaction.
7. Minimal visual clutter.
8. Feature-independent layout components.
9. No duplication of navigation or page layout logic.
10. No reliance on frontend visibility for authorization.

# 3. Application Information Architecture

The navigation should reflect the main lifecycle of working with agents and workflows.

Recommended primary navigation:

| Group | Navigation item | Route |
|---|---|---|
| Overview | Dashboard | `/dashboard` |
| Build | Agents | `/agents` |
| Build | Workflows | `/workflows` |
| Operate | Executions | `/executions` |
| Operate | Approvals | `/approvals` |
| Operate | Observability | `/observability` |
| Account | Profile | `/profile` |

Future navigation items:

| Group | Navigation item | Route | Release |
|---|---|---|---|
| Govern | Security & Policies | `/governance` | Later |
| Improve | Evaluation | `/evaluations` | Later |
| Improve | Cost & FinOps | `/finops` | Later |
| Manage | Knowledge | `/knowledge` | Later |
| Manage | Artifacts | `/artifacts` | Later |
| Manage | Configuration & Releases | `/releases` | Later |
| Administration | Administration | `/admin` | Later |

Do not expose unfinished modules as active navigation items in the MVP.

# 4. Application Shell Layout

## 4.1 Desktop layout

The desktop application uses a persistent sidebar and a flexible content area.

```mermaid
flowchart TB
    subgraph APP["Agent Harness Application"]
        subgraph HEADER["Application Header"]
            BRAND["Brand / Application Identity"]
            TENANT["Tenant Selector"]
            ENV["Environment Selector"]
            SEARCH["Global Search"]
            NOTIFICATIONS["Notifications"]
            USER["User Menu"]
        end

        subgraph BODY["Application Body"]
            SIDEBAR["Primary Navigation Sidebar"]

            subgraph CONTENT["Main Content"]
                BREADCRUMB["Breadcrumbs"]
                PAGEHEADER["Page Title and Actions"]
                PAGE["Feature Page Content"]
            end
        end
    end
```

## 4.2 Desktop dimensions

Initial design values:

| Element | Proposed value |
|---|---|
| Sidebar expanded width | 256 px |
| Sidebar collapsed width | 72 px |
| Header height | 64 px |
| Content maximum width | 1600 px |
| Main content padding | 24–32 px |
| Navigation item height | 40 px |

These are design tokens, not hard-coded values in individual components.

## 4.3 Responsive layout

| Viewport | Behavior |
|---|---|
| Desktop | Persistent collapsible sidebar |
| Tablet | Collapsible sidebar or overlay |
| Mobile | Drawer navigation |
| Narrow mobile | Compact header and vertically stacked page actions |

On mobile:

- Sidebar becomes an accessible drawer.
- Navigation closes after selecting a route.
- Tenant and environment selectors remain accessible.
- Page actions may move into an overflow menu.
- Tables should use responsive layouts or controlled horizontal scrolling.
- Critical execution and approval actions remain reachable.

# 5. Header Specification

The header is persistent across authenticated pages.

## 5.1 Header components

| Component | Responsibility |
|---|---|
| Brand | Application identity and home navigation |
| Sidebar toggle | Expand or collapse navigation |
| Tenant selector | Display and change tenant context |
| Environment selector | Display and change active environment |
| Global search | Entry point for application search |
| Notifications | Display notification centre entry point |
| User menu | Profile, preferences and logout |

## 5.2 Tenant selector

The tenant selector displays the active tenant.

It must:

- Show the current tenant name.
- Display available tenants only.
- Support tenant switching.
- Prevent accidental context changes.
- Trigger a complete tenant-scoped cache transition.
- Refresh authorization-dependent navigation and data.
- Close existing tenant-scoped realtime subscriptions.
- Re-establish subscriptions under the new tenant context.

Tenant switching is a context transition, not a cosmetic dropdown change.

During a switch, the frontend must prevent previous-tenant data from being displayed as if it belonged to the new tenant.

If the switch fails, the application must not leave the UI in a mixed or ambiguous tenant state.

## 5.3 Environment selector

The environment selector displays the active execution environment.

Example environments:

- Development.
- Test.
- Staging.
- Production.

The selector must:

- Display the current environment clearly.
- Indicate production distinctly.
- Show only environments the user is permitted to access.
- Require confirmation for potentially risky context changes.
- Revalidate access on the backend.

Environment selection must not itself grant access to the environment.

## 5.4 User menu

The user menu should include:

- User display name.
- User email where permitted.
- Profile.
- Account preferences.
- Help/documentation.
- Logout.

Do not expose sensitive identity tokens or session details.

# 6. Sidebar Specification

## 6.1 Navigation groups

The sidebar contains the MVP navigation hierarchy.

```text
Overview
  Dashboard

Build
  Agents
  Workflows

Operate
  Executions
  Approvals
  Observability

Account
  Profile
```

## 6.2 Navigation behavior

Each item must support:

- Navigation to the correct route.
- Active-route highlighting.
- Keyboard focus.
- Accessible name.
- Optional icon.
- Permission-aware visibility.
- Collapsed mode tooltip.

Navigation labels must remain clear and consistent.

## 6.3 Active route

The active item must reflect the current route, including nested pages.

Examples:

| Route | Active item |
|---|---|
| `/agents` | Agents |
| `/agents/new` | Agents |
| `/agents/123/edit` | Agents |
| `/workflows/123/designer` | Workflows |
| `/executions/123` | Executions |
| `/approvals/123` | Approvals |

Use React Router route matching rather than manual string comparisons scattered across components.

# 7. Page Layout Components

Create reusable layout components.

```text
src/
└── components/
    └── layout/
        ├── app-shell.tsx
        ├── app-header.tsx
        ├── app-sidebar.tsx
        ├── mobile-navigation.tsx
        ├── navigation-group.tsx
        ├── navigation-item.tsx
        ├── tenant-selector.tsx
        ├── environment-selector.tsx
        ├── user-menu.tsx
        ├── page-container.tsx
        ├── page-header.tsx
        └── breadcrumbs.tsx
```

## 7.1 AppShell

Responsibilities:

- Compose header, sidebar and main content.
- Provide responsive layout.
- Maintain consistent application dimensions.
- Provide navigation context.

It must not contain feature-specific API calls.

## 7.2 PageContainer

Responsibilities:

- Standard content width.
- Consistent padding.
- Responsive spacing.
- Optional full-width layout.

## 7.3 PageHeader

Expected properties:

```ts
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}
```

It should support:

- Page title.
- Description.
- Breadcrumbs.
- Primary and secondary actions.
- Responsive action layout.

## 7.4 Breadcrumbs

Breadcrumbs must:

- Represent the current route hierarchy.
- Use meaningful labels.
- Link to navigable parent routes.
- Mark the current page.
- Remain accessible.

Do not expose internal IDs as breadcrumb labels.

# 8. Component Architecture

Recommended component hierarchy:

```text
App
└── AppProviders
    └── AppRouter
        └── ProtectedApplicationLayout
            └── AppShell
                ├── AppHeader
                │   ├── Brand
                │   ├── SidebarToggle
                │   ├── TenantSelector
                │   ├── EnvironmentSelector
                │   ├── GlobalSearch
                │   ├── NotificationButton
                │   └── UserMenu
                │
                ├── AppSidebar
                │   ├── NavigationGroup
                │   └── NavigationItem
                │
                └── MainContent
                    ├── Breadcrumbs
                    ├── PageHeader
                    └── Outlet
```

Use React Router's nested route and outlet mechanisms to share the authenticated layout.

# 9. Navigation Configuration

Navigation should be defined centrally.

Example:

```ts
export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  permission?: string;
  children?: NavigationItem[];
}

export interface NavigationGroup {
  id: string;
  label: string;
  items: NavigationItem[];
}
```

The configuration should contain route and presentation metadata.

It must not be treated as an authorization policy.

The backend remains responsible for enforcing permissions.

Avoid using arbitrary string permissions throughout the UI. Define permission identifiers centrally and align them with the backend contract.

# 10. Application State

The shell requires limited shared client state.

| State | Owner |
|---|---|
| Sidebar expanded/collapsed | Shell UI state |
| Mobile drawer open/closed | Shell UI state |
| Active tenant | Tenant context |
| Active environment | Environment context |
| User profile | Session/API state |
| Navigation permissions | Backend-derived authorization context |
| Notification count | Notification API state |
| Page content | Feature modules |

Use Zustand only for shared UI state that must persist across shell components.

Do not store authentication tokens in Zustand.

Do not store backend execution state in the application shell.

## 10.1 Tenant transition

Tenant switching must execute a controlled sequence:

1. Validate that the target tenant is available.
2. Mark the transition as in progress.
3. Prevent new tenant-scoped requests from using stale context.
4. Close tenant-scoped SSE connections.
5. Cancel in-flight tenant-scoped queries where practical.
6. Clear or isolate old tenant-scoped cached data.
7. Change the active tenant through the approved backend/session contract.
8. Refresh session and authorization context.
9. Establish new tenant-scoped subscriptions.
10. Load the new tenant's initial data.
11. Release the transition state.

If any critical step fails, restore a consistent state or require a controlled session refresh.

Never rely solely on a client-side tenant ID to establish tenant authorization.

# 11. Routing and Layout Integration

Use nested routes to share the application shell.

Conceptual structure:

```tsx
const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <ProtectedApplicationLayout />,
    children: [
      {
        path: "dashboard",
        element: <DashboardPage />,
      },
      {
        path: "agents",
        element: <AgentListPage />,
      },
      {
        path: "workflows",
        element: <WorkflowListPage />,
      },
      {
        path: "executions",
        element: <ExecutionListPage />,
      },
      {
        path: "approvals",
        element: <ApprovalInboxPage />,
      },
    ],
  },
]);
```

The example illustrates route composition. Actual route definitions should be added as the feature pages are implemented.

Unknown routes must display a proper not-found page.

Unauthorized routes must display an appropriate access-denied state or redirect according to the authentication contract.

# 12. Loading, Error and Empty States

The shell must handle global application states.

## 12.1 Loading

Display a loading state when:

- Session context is initializing.
- Tenant context is being established.
- Required application configuration is loading.
- Protected routes cannot yet be evaluated.

Avoid showing the authenticated shell with incomplete or contradictory context.

## 12.2 Errors

Global error states should distinguish:

- Session expired.
- Access denied.
- Tenant context unavailable.
- API unavailable.
- Application initialization failure.
- Unexpected application error.

Do not expose raw exception messages or sensitive server details.

## 12.3 Empty states

The shell itself should not show feature-specific empty states.

Each feature owns its own empty-state presentation.

# 13. Notifications Entry Point

The header includes a notification entry point.

For MVP, the notification surface may initially be limited to:

- Unread notification count.
- Notification dropdown or panel.
- Link to relevant execution or approval.
- Mark-as-read interaction if supported by the backend.

Notification delivery, persistence and authorization remain backend responsibilities.

Do not build a separate browser-only notification source that conflicts with authoritative execution or approval state.

# 14. Global Search

Global search is an extension point.

For MVP, it may be disabled or limited to supported entities.

Potential searchable resources:

- Agents.
- Workflows.
- Executions.
- Approvals.

Search must use backend APIs and enforce tenant and permission boundaries.

Do not implement client-side searching across data the user is not authorized to retrieve.

# 15. Accessibility Requirements

The application shell must satisfy WCAG 2.2 AA expectations.

Requirements:

- Navigation uses semantic elements.
- All controls have accessible names.
- Sidebar can be operated using a keyboard.
- Focus is visible.
- Mobile drawer traps and restores focus correctly.
- Dialogs support Escape where appropriate.
- Current navigation item is exposed semantically.
- Icons do not replace necessary accessible labels.
- Color is not the only indication of state.
- Header and main regions use appropriate landmarks.

# 16. Security Requirements

- Navigation visibility is not authorization.
- Tenant context must be validated by the backend.
- Environment selection must be authorized.
- Logout must invalidate the appropriate server-side session.
- Tenant changes must isolate cached and realtime data.
- Sensitive information must not be stored in browser persistence unnecessarily.
- Do not place secrets in page metadata or URLs.
- Avoid exposing internal resource identifiers unnecessarily.
- Global search must enforce server-side authorization.
- Notification details must be authorized independently.

# 17. Performance Requirements

- Avoid rerendering the full application shell on every feature data update.
- Lazy-load feature routes.
- Keep navigation configuration static where possible.
- Avoid loading notification details in the initial shell.
- Keep global state small.
- Use stable callbacks and component boundaries where profiling demonstrates a need.
- Avoid rendering all future navigation modules in the MVP.
- Ensure layout stability while page content loads.

# 18. Testing Strategy

## 18.1 Unit tests

Test:

- Navigation configuration.
- Active route resolution.
- Permission-aware navigation filtering.
- Breadcrumb generation.
- Tenant transition state behavior.
- Environment selector behavior.

## 18.2 Component tests

Test:

- Sidebar expanded/collapsed states.
- Mobile drawer behavior.
- Header rendering.
- Tenant selector.
- Environment selector.
- User menu.
- Page header.
- Breadcrumbs.
- Keyboard interaction.

## 18.3 Integration tests

Test:

- Protected route composition.
- Tenant switching and cache isolation.
- Navigation after authorization context changes.
- Session expiration behavior.
- API error handling.

## 18.4 E2E tests

Critical scenarios:

1. User logs in and sees the application shell.
2. User navigates between feature areas.
3. User switches tenant and sees only the new tenant's data.
4. User switches environment.
5. User opens and closes mobile navigation.
6. User logs out and cannot access protected pages.

# 19. Implementation Backlog

| ID | Story | Priority |
|---|---|---|
| FE-SHELL-001 | Create AppShell layout | P0 |
| FE-SHELL-002 | Implement persistent application header | P0 |
| FE-SHELL-003 | Implement sidebar navigation | P0 |
| FE-SHELL-004 | Implement responsive navigation | P0 |
| FE-SHELL-005 | Implement page container | P0 |
| FE-SHELL-006 | Implement reusable page header | P0 |
| FE-SHELL-007 | Implement breadcrumbs | P0 |
| FE-SHELL-008 | Implement tenant selector integration | P0 |
| FE-SHELL-009 | Implement environment selector integration | P0 |
| FE-SHELL-010 | Implement user menu | P0 |
| FE-SHELL-011 | Implement permission-aware navigation | P0 |
| FE-SHELL-012 | Implement global loading and error states | P0 |
| FE-SHELL-013 | Add notification entry point | P1 |
| FE-SHELL-014 | Add global search entry point | P1 |
| FE-SHELL-015 | Validate accessibility and responsive behavior | P0 |

# 20. Definition of Done

- [ ] Application shell renders consistently.
- [ ] Header is implemented.
- [ ] Sidebar navigation is implemented.
- [ ] Active route is highlighted.
- [ ] Desktop and mobile layouts work.
- [ ] Page container is reusable.
- [ ] Page header is reusable.
- [ ] Breadcrumbs work.
- [ ] Tenant selector is integrated with the approved context contract.
- [ ] Environment selector is integrated with the approved context contract.
- [ ] User menu is implemented.
- [ ] Permission-aware navigation works.
- [ ] Loading and error states are implemented.
- [ ] No cross-tenant cache leakage is possible.
- [ ] Keyboard navigation works.
- [ ] Critical component and E2E tests pass.
- [ ] No feature-specific business logic is embedded in the shell.

# 21. Final Architecture Decision

The Agent Harness frontend will use a shared application shell built from reusable layout components.

The shell will provide persistent navigation, tenant and environment context, user actions, and a consistent page layout.

The navigation hierarchy will follow the agent lifecycle: overview, build, operate, and account.

Tenant and environment context will be visible throughout the authenticated experience. Tenant switching will trigger controlled cache and realtime isolation.

The application shell will remain independent of feature-specific business logic and will rely on backend APIs for authoritative identity, permissions, tenant membership and environment access.
