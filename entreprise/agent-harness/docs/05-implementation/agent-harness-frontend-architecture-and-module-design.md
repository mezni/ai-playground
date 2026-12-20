# Agent Harness Frontend Architecture & Module Design

**Document ID:** DOC-95  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Technical Architecture / Implementation  
**Parent Documents:**
- DOC-57 — Frontend Architecture & Design System
- DOC-58 — Workflow Designer & Visual Execution
- DOC-90 — Platform Reference Architecture
- DOC-93 — MVP Technical Implementation Plan
- DOC-94 — Backend Architecture & Module Design

---

# 1. Purpose

This document defines the implementation architecture of the Agent Harness frontend.

It establishes:

- Frontend technology decisions.
- Application structure.
- Navigation and routing.
- Layout architecture.
- Feature module boundaries.
- Component organization.
- Design system conventions.
- API integration.
- State management.
- Authentication and authorization.
- Form management and validation.
- Real-time execution updates.
- Error handling.
- Accessibility and responsive design.
- Frontend security.
- Testing strategy.
- Build and deployment conventions.

The objective is to create a maintainable enterprise application that can evolve as the Agent Harness gains capabilities.

# 2. Architectural Decision

## 2.1 Selected architecture

Use a **feature-oriented React application with a shared component and infrastructure layer**.

Each feature owns its:

- Pages.
- Feature-specific components.
- API functions.
- Hooks.
- Validation schemas.
- Types.
- Feature-level tests.

Shared components and utilities are maintained separately.

## 2.2 Frontend principles

| Principle | Implementation |
|---|---|
| Feature ownership | Business functionality is organized by feature |
| Reusability | Shared UI components are centrally maintained |
| Type safety | TypeScript strict mode |
| API contract alignment | Types generated from backend OpenAPI |
| Server state | TanStack Query |
| Local UI state | Zustand where shared state is necessary |
| Form management | React Hook Form + Zod |
| Routing | React Router |
| Accessibility | WCAG-oriented implementation |
| Responsive design | Desktop-first, responsive layouts |
| Security | Backend authorization is authoritative |
| Observability | Frontend errors and interactions are observable |

## 2.3 Technology baseline

| Area | Decision |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| UI foundation | shadcn/ui |
| Icons | Lucide React |
| Routing | React Router |
| Server state | TanStack Query |
| Local state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Tables | TanStack Table |
| Diagrams | React Flow |
| Charts | Recharts |
| Notifications | Sonner or equivalent |
| Unit/component testing | Vitest + React Testing Library |
| Browser testing | Playwright |
| API types | OpenAPI-generated TypeScript types |

# 3. Application Architecture

```mermaid
flowchart TB
    USER["Platform User"]

    subgraph APP["React Application"]
        ROUTER["Application Router"]
        LAYOUT["Application Layout"]
        FEATURES["Feature Modules"]
        SHARED["Shared UI Components"]
        API["API Client"]
        STATE["Application State"]
        QUERY["TanStack Query"]
    end

    BACKEND["FastAPI Platform APIs"]
    AUTH["OIDC Identity Provider"]

    USER --> ROUTER
    ROUTER --> LAYOUT
    LAYOUT --> FEATURES
    FEATURES --> SHARED
    FEATURES --> API
    FEATURES --> STATE
    API --> QUERY
    API --> BACKEND
    AUTH --> BACKEND
```

The frontend communicates with the platform through versioned APIs.

It must never communicate directly with:

- LangGraph.
- LLM provider APIs.
- Internal worker processes.
- RabbitMQ.
- Redis.
- Enterprise systems.
- Database services.

# 4. Repository Structure

Recommended structure:

```text
frontend/
├── public/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── router.tsx
│   │   ├── providers/
│   │   │   ├── app-providers.tsx
│   │   │   ├── query-provider.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── auth-provider.tsx
│   │   └── layouts/
│   │       ├── app-layout.tsx
│   │       ├── auth-layout.tsx
│   │       └── minimal-layout.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   ├── navigation/
│   │   ├── feedback/
│   │   ├── data-display/
│   │   └── forms/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── models/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── integrations/
│   │   ├── tools/
│   │   ├── observability/
│   │   ├── audit/
│   │   ├── finops/
│   │   ├── policies/
│   │   ├── evaluation/
│   │   ├── artifacts/
│   │   ├── knowledge/
│   │   └── administration/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── errors/
│   │   ├── permissions/
│   │   ├── validation/
│   │   └── utilities/
│   │
│   ├── hooks/
│   ├── stores/
│   ├── types/
│   ├── config/
│   └── styles/
│
├── tests/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Do not create feature directories for capabilities that are not yet being implemented.

# 5. Application Shell

## 5.1 Layout structure

The main application layout contains:

- Primary sidebar.
- Top header.
- Breadcrumb navigation.
- Main content area.
- Contextual action area.
- Notification system.
- User profile menu.

```mermaid
flowchart TB
    subgraph SHELL["Application Shell"]
        HEADER["Header: Tenant / Search / Notifications / User"]
        subgraph BODY["Main Application"]
            SIDEBAR["Navigation Sidebar"]
            CONTENT["Main Content Area"]
        end
    end

    HEADER --> BODY
    SIDEBAR --> CONTENT
```

## 5.2 Sidebar navigation

Organize the platform around the user's activities.

```text
Dashboard

BUILD
  Agents
  Models
  Workflows
  Tools

OPERATE
  Executions
  Approvals
  Integrations

OBSERVE
  Traces
  Audit
  FinOps
  Evaluation

GOVERN
  Policies
  Knowledge
  Artifacts

ADMINISTRATION
  Users & Roles
  Tenants
  Configuration
  Platform Settings
```

Navigation should be permission-aware, but hiding a menu item is not a security control.

## 5.3 Header responsibilities

The header should provide:

- Current tenant context.
- Global search where implemented.
- Notifications.
- Help/documentation access.
- User profile.
- Environment indicator where appropriate.

Avoid exposing internal operational controls to ordinary users.

# 6. Routing Architecture

Use React Router with route definitions grouped by feature.

Example:

```tsx
import { createBrowserRouter } from "react-router-dom";

import { AppLayout } from "./layouts/app-layout";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { AgentsPage } from "@/features/agents/pages/agents-page";
import { AgentDetailsPage } from "@/features/agents/pages/agent-details-page";
import { ExecutionsPage } from "@/features/executions/pages/executions-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "agents",
        element: <AgentsPage />,
      },
      {
        path: "agents/:agentId",
        element: <AgentDetailsPage />,
      },
      {
        path: "executions",
        element: <ExecutionsPage />,
      },
    ],
  },
]);
```

The final route structure should include:

| Feature | Route |
|---|---|
| Dashboard | `/` |
| Agents | `/agents` |
| Agent details | `/agents/:agentId` |
| Agent editor | `/agents/new`, `/agents/:agentId/edit` |
| Models | `/models` |
| Workflows | `/workflows` |
| Workflow designer | `/workflows/:workflowId/designer` |
| Executions | `/executions` |
| Execution details | `/executions/:executionId` |
| Approvals | `/approvals` |
| Integrations | `/integrations` |
| Tools | `/tools` |
| Traces | `/observability/traces` |
| Audit | `/audit` |
| FinOps | `/finops` |
| Evaluation | `/evaluation` |
| Policies | `/policies` |
| Knowledge | `/knowledge` |
| Artifacts | `/artifacts` |
| Administration | `/administration` |

Routes must be protected by authentication and appropriate application-level access checks.

# 7. Feature Module Design

Each feature owns its implementation.

Example:

```text
features/agents/
├── api/
│   ├── agents-api.ts
│   └── agent-queries.ts
│
├── components/
│   ├── agent-table.tsx
│   ├── agent-form.tsx
│   ├── agent-status-badge.tsx
│   ├── agent-version-list.tsx
│   └── agent-definition-editor.tsx
│
├── hooks/
│   ├── use-agents.ts
│   └── use-agent.ts
│
├── pages/
│   ├── agents-page.tsx
│   ├── agent-details-page.tsx
│   └── agent-editor-page.tsx
│
├── schemas/
│   └── agent-schema.ts
│
├── types/
│   └── agent.ts
│
└── tests/
```

## 7.1 Feature boundaries

| Feature | Responsibilities |
|---|---|
| Dashboard | Platform overview and summary metrics |
| Agents | Agent definitions, versions, validation and publication |
| Models | Approved model profiles and configuration |
| Workflows | Workflow definitions and visual design |
| Executions | Execution submission, status, timeline and results |
| Approvals | Human tasks and decisions |
| Integrations | Enterprise connector configuration and health |
| Tools | Tool catalog and permissions |
| Observability | Traces, spans, execution diagnostics |
| Audit | Security and governance audit records |
| FinOps | Usage, cost, budgets and quotas |
| Evaluation | Datasets, runs, metrics and regressions |
| Policies | Guardrail and authorization policy management |
| Artifacts | Generated files and version history |
| Knowledge | Sources, ingestion and retrieval configuration |
| Administration | Tenant, users, roles and platform settings |

Features should not import another feature's private components or internal hooks.

Cross-feature reuse should happen through explicit public exports or shared components.

# 8. Shared Component Architecture

## 8.1 Component categories

### UI primitives

Examples:

- Button.
- Input.
- Select.
- Dialog.
- Dropdown.
- Tabs.
- Tooltip.
- Badge.
- Card.
- Table.

Use shadcn/ui as a foundation and customize it through the design system.

### Common application components

Examples:

- PageHeader.
- PageContainer.
- ConfirmDialog.
- SearchInput.
- FilterBar.
- EmptyState.
- ErrorState.
- LoadingState.
- StatusBadge.
- DataTable.
- PermissionGate.

### Domain-specific components

Keep components such as `AgentStatusBadge` inside the agents feature unless multiple features have a genuine shared use case.

## 8.2 Component design rules

- Prefer composition over large configurable components.
- Avoid unnecessary prop complexity.
- Keep business logic out of generic UI primitives.
- Define explicit TypeScript interfaces.
- Make interactive components keyboard-accessible.
- Include loading and disabled states.
- Avoid duplicated styling patterns.

# 9. Design System

## 9.1 Design direction

The interface should feel like an enterprise execution and governance platform.

Recommended characteristics:

- Clean, restrained visual language.
- Consistent spacing and typography.
- Clear information hierarchy.
- High-density operational tables where appropriate.
- Consistent status colors.
- Predictable interaction patterns.
- Minimal decorative elements.

## 9.2 Design tokens

Define shared tokens for:

- Color.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.
- Z-index.
- Motion.
- Status indicators.

Example semantic colors:

| Semantic Role | Usage |
|---|---|
| Primary | Main actions |
| Secondary | Supporting actions |
| Success | Completed or healthy |
| Warning | Pending or attention required |
| Destructive | Failed or dangerous actions |
| Muted | Secondary information |
| Info | Informational messages |

Use semantic tokens rather than hardcoded colors throughout feature components.

## 9.3 Theme support

Support light and dark themes through centralized tokens.

Theme selection is a presentation preference and must not alter business permissions or application behavior.

# 10. API Integration Architecture

## 10.1 API client

Create a centralized API client.

Responsibilities:

- Base URL configuration.
- Authentication token handling.
- Request serialization.
- Response parsing.
- Error normalization.
- Correlation ID propagation.
- Request timeout handling.
- Consistent headers.

Do not create separate unmanaged HTTP clients in every feature.

## 10.2 OpenAPI-generated types

Generate TypeScript API types from the backend OpenAPI specification.

This reduces drift between:

- Backend request models.
- Backend response models.
- Frontend API types.

Generated types should not be manually edited.

Keep frontend view models separate where UI needs differ from API schemas.

## 10.3 Feature API example

```typescript
import { apiClient } from "@/lib/api/client";

export async function getAgents() {
  return apiClient.get("/api/v1/agents");
}

export async function getAgent(agentId: string) {
  return apiClient.get(`/api/v1/agents/${agentId}`);
}

export async function createAgent(payload: CreateAgentRequest) {
  return apiClient.post("/api/v1/agents", payload);
}
```

The actual implementation should use generated request and response types.

## 10.4 Error contract

Normalize backend errors into a shared frontend error model.

Suggested fields:

- Error code.
- User-safe message.
- Field validation errors.
- Correlation ID.
- Retryability indicator.
- HTTP status.

Do not display raw stack traces or sensitive backend error details.

# 11. State Management

## 11.1 Server state

Use TanStack Query for:

- Agent lists and details.
- Workflow definitions.
- Execution status.
- Approval tasks.
- Integration information.
- Cost summaries.
- Audit records.

Responsibilities include:

- Caching.
- Refetching.
- Pagination.
- Mutation handling.
- Invalidation.
- Retry configuration.

## 11.2 Local application state

Use Zustand only for state that must be shared across components and is not server-owned.

Examples:

- Sidebar state.
- Active tenant selection preference.
- Workflow designer temporary selection.
- Global UI preferences.
- Temporary multi-step interaction state.

Do not duplicate API data in Zustand unnecessarily.

## 11.3 Form state

Use React Hook Form for forms and Zod for client-side validation.

Backend validation remains authoritative.

## 11.4 State ownership rules

| State | Owner |
|---|---|
| Published agent definition | Backend |
| Execution status | Backend |
| Approval decision | Backend |
| Current form values | React Hook Form |
| UI theme | Frontend |
| Sidebar collapsed state | Frontend |
| Workflow draft canvas state | Frontend until saved |
| Current user permissions | Backend-derived context |
| Cost records | Backend |

# 12. Authentication and Authorization

## 12.1 Authentication

Integrate with the selected OIDC provider.

Frontend responsibilities:

- Initiate authentication.
- Handle callback.
- Maintain session state according to the selected secure architecture.
- Handle logout.
- Display session expiration and reauthentication states.

Prefer a backend-for-frontend or secure same-site session cookie model where feasible. If browser-held bearer tokens are used, document the threat model and apply appropriate storage and XSS protections.

Never put client secrets in frontend code.

## 12.2 Authorization

Create reusable permission helpers:

```typescript
type Permission =
  | "agent.read"
  | "agent.create"
  | "agent.update"
  | "agent.publish"
  | "execution.read"
  | "execution.cancel"
  | "approval.decide";

function can(
  permissions: Permission[],
  required: Permission,
): boolean {
  return permissions.includes(required);
}
```

Example usage:

```tsx
{can(currentPermissions, "agent.publish") && (
  <Button onClick={handlePublish}>
    Publish Agent
  </Button>
)}
```

This controls the UI only.

The backend must independently validate every protected operation.

## 12.3 Permission-aware components

A reusable `PermissionGate` can improve consistency.

It should support:

- Hide action.
- Disable action with explanation.
- Display access-denied state.

Do not rely on the component to enforce security.

# 13. Real-Time Execution Updates

Execution monitoring is a central platform capability.

## 13.1 Initial approach

Use Server-Sent Events (SSE) for execution updates.

The frontend subscribes to:

`GET /api/v1/executions/{execution_id}/events`

## 13.2 Event types

Examples:

- ExecutionQueued.
- ExecutionStarted.
- AgentInvocationStarted.
- LLMCallStarted.
- LLMCallCompleted.
- ToolExecutionStarted.
- ToolExecutionCompleted.
- ApprovalRequested.
- ExecutionCompleted.
- ExecutionFailed.

Events must be versioned and have stable identifiers.

## 13.3 Frontend behavior

- Subscribe when execution details are open.
- Update the execution timeline as events arrive.
- Reconnect after transient connection failures.
- Resume from the last processed event when supported.
- Fall back to status polling when SSE is unavailable.
- Close subscriptions when no longer needed.
- Handle duplicate and out-of-order events safely.

The backend must authorize every event stream and enforce tenant isolation.

# 14. Forms and Validation

Use React Hook Form and Zod.

Initial forms include:

- Agent creation and editing.
- Model profile configuration.
- Workflow configuration.
- Integration registration.
- Approval decisions.
- Policy configuration.

Validation should cover:

- Required fields.
- String constraints.
- Numeric ranges.
- URL formats.
- Supported model options.
- Definition syntax.
- Cross-field dependencies.

For complex agent and workflow definitions, provide:

- Structured form editing.
- Advanced configuration view.
- Syntax validation.
- Backend validation feedback.

Do not rely exclusively on client-side validation for security or business rules.

# 15. Data Tables and Search

Use TanStack Table for complex data grids.

Common capabilities:

- Sorting.
- Filtering.
- Pagination.
- Column visibility.
- Row selection where needed.
- Loading state.
- Empty state.
- Error state.

Initial tables:

- Agents.
- Workflows.
- Executions.
- Approvals.
- Integrations.
- Tools.
- Audit events.
- Evaluation runs.
- Cost records.

For large datasets, use server-side filtering, sorting, and pagination.

Do not load all execution or audit records into the browser.

# 16. Workflow Designer

Use React Flow for visual workflow editing.

Initial capabilities:

- Add workflow steps.
- Connect steps.
- Configure agent nodes.
- Configure conditions.
- Validate graph structure.
- Save workflow drafts.
- Display execution status.

The frontend is a workflow editing interface, not the workflow execution engine.

The backend validates and executes the published workflow definition.

Avoid exposing framework-specific graph structures to the frontend. Use a stable platform workflow schema.

# 17. Execution Console

The execution console should provide:

- Execution summary.
- Status.
- Initiating user.
- Agent and workflow references.
- Timeline.
- Agent invocation details.
- LLM call metadata.
- Tool call details.
- Approval events.
- Result and artifact references.
- Token usage.
- Estimated cost.
- Error details where authorized.

The console should present structured explanations and evidence references, not hidden chain-of-thought.

Sensitive input and output data must be redacted according to the user's authorization and data classification.

# 18. Dashboard Architecture

The dashboard provides a platform overview.

Initial widgets:

- Total agents.
- Published agents.
- Active executions.
- Failed executions.
- Pending approvals.
- Model usage.
- Estimated cost.
- Recent executions.
- Integration health.

All dashboard metrics must be sourced from authorized backend APIs.

Avoid embedding complex business calculations in frontend components.

# 19. Error Handling and User Feedback

## 19.1 Error categories

| Category | Frontend Behavior |
|---|---|
| Validation | Show field-level errors |
| Authentication | Redirect or request reauthentication |
| Authorization | Display access-denied state |
| Not found | Display resource-not-found page |
| Conflict | Explain version or state conflict |
| Rate limit | Display retry guidance |
| Dependency unavailable | Display temporary service issue |
| Unexpected error | Display safe error message and correlation ID |

## 19.2 Global error handling

Implement:

- React error boundaries.
- API error normalization.
- Query error handling.
- Form validation handling.
- Global notification mechanism.
- Retry controls where safe.

Do not automatically retry non-idempotent mutations.

# 20. Accessibility and Responsive Design

Target WCAG 2.2 AA as the design and testing objective, subject to formal accessibility review.

Requirements:

- Keyboard navigation.
- Visible focus states.
- Accessible labels.
- Semantic HTML.
- Appropriate contrast.
- Screen-reader-compatible status updates.
- Accessible dialogs and menus.
- Reduced-motion support.
- Accessible tables and charts.
- Responsive layouts.

Operational dashboards and workflow designers may require specialized responsive behavior, but essential operations must remain accessible.

# 21. Frontend Security

Mandatory controls:

- Avoid unsafe HTML injection.
- Sanitize untrusted rendered content.
- Use secure session handling.
- Apply appropriate Content Security Policy.
- Avoid storing secrets in browser storage.
- Validate redirect destinations.
- Protect sensitive actions against CSRF where cookie authentication is used.
- Restrict third-party scripts.
- Do not expose internal service endpoints.
- Do not log sensitive payloads.
- Avoid leaking data through browser error messages.
- Apply authorization checks to route loaders and data access.

Treat agent definitions, retrieved documents, tool outputs, and generated artifacts as untrusted content when rendering them.

Markdown rendering must disable unsafe HTML or sanitize it with a well-maintained library.

# 22. Frontend Observability

Instrument the frontend for:

- Application errors.
- Route loading failures.
- API latency.
- API error rates.
- Authentication failures.
- Execution event connection failures.
- Important user interactions.

Use correlation IDs to connect frontend errors with backend traces.

Avoid collecting sensitive form data or raw execution content in telemetry.

Frontend telemetry must respect tenant privacy and applicable retention rules.

# 23. Testing Strategy

## 23.1 Unit tests

Use Vitest for:

- Utility functions.
- Permission helpers.
- Validation schemas.
- State transformations.
- Event processing.
- Cost display calculations where appropriate.

## 23.2 Component tests

Use React Testing Library for:

- Forms.
- Tables.
- Dialogs.
- Permission-aware actions.
- Empty states.
- Error states.
- Loading behavior.

## 23.3 Feature tests

Test:

- Agent creation and editing.
- Agent publication flow.
- Execution submission.
- Execution timeline updates.
- Approval decisions.
- Workflow validation.
- Integration configuration.

## 23.4 End-to-end tests

Use Playwright for complete user journeys.

Initial critical journey:

1. User authenticates.
2. Selects an authorized tenant.
3. Creates an agent.
4. Configures its model profile.
5. Publishes the agent.
6. Submits an execution.
7. Monitors execution progress.
8. Reviews the result.
9. Inspects usage and cost.

Additional security journeys:

- Unauthorized user cannot publish an agent.
- Tenant A cannot inspect Tenant B executions.
- User cannot approve an operation outside their authority.
- Expired approval is rejected.
- Changed operation cannot reuse an earlier approval.

# 24. Frontend Build and Development Standards

## 24.1 TypeScript

Enable strict mode.

Avoid:

- Unnecessary `any`.
- Implicit API response types.
- Unsafe type assertions.
- Duplicated API contracts.

Use generated API types where available.

## 24.2 Naming conventions

| Element | Convention |
|---|---|
| React component | PascalCase |
| Component file | kebab-case |
| Hook | `use-*` |
| Utility | kebab-case |
| Feature directory | kebab-case |
| Type | PascalCase |
| Constant | UPPER_SNAKE_CASE |

## 24.3 Suggested scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "typecheck": "tsc -b --pretty",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

The exact scripts should be aligned with the selected linting and TypeScript configuration.

# 25. Frontend Implementation Sequence

| ID | Feature | Deliverable |
|---|---|---|
| FE-01 | Project initialization | React, TypeScript, Vite |
| FE-02 | Application providers | Query, theme and auth providers |
| FE-03 | Application shell | Sidebar, header and layout |
| FE-04 | Design system | Shared UI primitives |
| FE-05 | Routing | Protected feature routes |
| FE-06 | Dashboard | Initial overview |
| FE-07 | Agent list | Search, filters and table |
| FE-08 | Agent details | Details and versions |
| FE-09 | Agent editor | Create and edit forms |
| FE-10 | Model management | Model profiles |
| FE-11 | Workflow list | Workflow management |
| FE-12 | Workflow designer | Visual workflow editing |
| FE-13 | Execution list | Execution management |
| FE-14 | Execution details | Timeline and results |
| FE-15 | Approval inbox | Human approval |
| FE-16 | Integration management | Connector administration |
| FE-17 | Observability | Trace explorer |
| FE-18 | FinOps | Usage and cost dashboard |
| FE-19 | Administration | Users, roles and settings |
| FE-20 | Production hardening | Accessibility, security and performance |

# 26. Definition of Done

A frontend feature is complete when:

- Its route and navigation are defined.
- Its feature ownership is clear.
- Components follow the design system.
- API integration uses typed contracts.
- Loading, empty, error and permission states exist.
- Forms have validation.
- Authorization-aware rendering is implemented.
- Backend authorization is not assumed to be replaced by frontend controls.
- Accessibility requirements are addressed.
- Responsive behavior is validated.
- Unit and component tests pass.
- Relevant end-to-end tests pass.
- Sensitive information is not exposed in telemetry.
- Documentation is updated.

# 27. Open Architecture Decisions

| ID | Decision | Initial Recommendation |
|---|---|---|
| ADR-FE-01 | Feature architecture | Feature-oriented |
| ADR-FE-02 | UI foundation | shadcn/ui |
| ADR-FE-03 | Styling | Tailwind CSS |
| ADR-FE-04 | Server state | TanStack Query |
| ADR-FE-05 | Local state | Zustand |
| ADR-FE-06 | Forms | React Hook Form + Zod |
| ADR-FE-07 | Workflow designer | React Flow |
| ADR-FE-08 | Data tables | TanStack Table |
| ADR-FE-09 | Live updates | SSE initially |
| ADR-FE-10 | API types | OpenAPI-generated TypeScript |
| ADR-FE-11 | Authentication model | Secure OIDC session architecture |
| ADR-FE-12 | Error monitoring | OpenTelemetry-compatible integration |

# 28. Final Architecture Decision

The Agent Harness frontend will use a feature-oriented React and TypeScript architecture with:

- React Router for navigation.
- TanStack Query for server state.
- Zustand for shared local state.
- React Hook Form and Zod for forms.
- Tailwind CSS and shadcn/ui for the design system.
- React Flow for workflow editing.
- TanStack Table for data grids.
- OpenAPI-generated types for API contracts.
- SSE for live execution updates.

Each feature owns its user experience and API integration while shared infrastructure provides consistent behavior.

The frontend remains a presentation and interaction layer. All business rules, authorization decisions, execution orchestration, tool permissions, and governance enforcement remain authoritative in the backend.

**The frontend must make the platform understandable and operable without becoming a second implementation of the platform's business logic.**
