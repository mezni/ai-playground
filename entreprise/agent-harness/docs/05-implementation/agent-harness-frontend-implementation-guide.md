# Agent Harness Frontend Implementation Guide

**Document ID:** DOC-102  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering

---

# 1. Purpose

This document defines the implementation standards for the Agent Harness frontend.

It translates the frontend architecture into a practical development blueprint covering:

- Frontend project initialization.
- React application structure.
- TypeScript standards.
- Application shell and navigation.
- Routing and layouts.
- Authentication and authorization.
- Tenant context.
- API client architecture.
- Server and local state management.
- Forms and validation.
- Agent management.
- Workflow management.
- Execution monitoring.
- Human approval.
- Observability and explainability.
- Integration management.
- Security and policies.
- Evaluation.
- Cost and FinOps.
- Artifact and knowledge management.
- Error handling.
- Accessibility.
- Testing.
- Build and deployment.

The frontend must provide a consistent enterprise experience while remaining independent of the underlying agent framework.

# 2. Frontend Technology Stack

| Area | Technology |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Routing | React Router |
| Server state | TanStack Query |
| Local state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| API client | OpenAPI-generated client or typed fetch wrapper |
| Diagrams | React Flow |
| Charts | Recharts |
| Icons | Lucide |
| Testing | Vitest, React Testing Library |
| E2E testing | Playwright |

Use a consistent dependency policy and lockfile.

Avoid introducing multiple libraries for the same responsibility.

# 3. Frontend Architecture Principles

1. Feature-oriented organization.
2. Reusable shared components.
3. Strict TypeScript.
4. API contracts drive frontend types.
5. Server state remains separate from local UI state.
6. Business logic does not belong in presentation components.
7. Authorization is enforced by the backend.
8. Tenant context is explicit.
9. Loading, empty, error, and success states are mandatory.
10. Long-running executions are monitored asynchronously.
11. Sensitive information is not persisted unnecessarily in the browser.
12. Accessibility is part of implementation, not a final enhancement.
13. Every feature must be testable independently.
14. The frontend must not depend directly on LangGraph or model-provider APIs.

# 4. High-Level Frontend Architecture

```mermaid
flowchart TB
    USER["User"]
    APP["React Application"]

    subgraph APP_LAYER["Application Layer"]
        SHELL["Application Shell"]
        ROUTER["Router"]
        AUTH["Authentication"]
        TENANT["Tenant Context"]
    end

    subgraph FEATURES["Feature Modules"]
        DASH["Dashboard"]
        AGENTS["Agent Management"]
        WF["Workflow Designer"]
        EXEC["Execution Console"]
        APPROVAL["Approval Inbox"]
        OBS["Observability"]
        COST["FinOps"]
        ADMIN["Administration"]
    end

    subgraph SHARED["Shared Frontend Services"]
        API["API Client"]
        QUERY["TanStack Query"]
        STORE["Zustand"]
        UI["Shared UI Components"]
    end

    BACKEND["FastAPI Backend"]

    USER --> APP
    APP --> SHELL
    SHELL --> ROUTER
    ROUTER --> AUTH
    ROUTER --> TENANT
    ROUTER --> FEATURES

    FEATURES --> API
    FEATURES --> QUERY
    FEATURES --> STORE
    FEATURES --> UI

    API --> BACKEND
```

# 5. Project Initialization

Use Vite with React and TypeScript.

```bash
npm create vite@latest frontend -- --template react-ts

cd frontend

npm install

npm install react-router-dom
npm install @tanstack/react-query
npm install zustand
npm install react-hook-form zod @hookform/resolvers
npm install lucide-react
npm install recharts
npm install @xyflow/react

npm install -D tailwindcss @tailwindcss/vite
npm install -D vitest @testing-library/react
npm install -D @testing-library/jest-dom
npm install -D @testing-library/user-event
npm install -D playwright
```

Initialize the chosen shadcn/ui configuration using its official setup process and commit the generated configuration.

Run the frontend:

```bash
npm run dev
```

# 6. Recommended Project Structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   ├── providers/
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── AuthProvider.tsx
│   │   │   └── ThemeProvider.tsx
│   │   └── layouts/
│   │       ├── AppLayout.tsx
│   │       ├── AuthLayout.tsx
│   │       └── FullscreenLayout.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   ├── navigation/
│   │   ├── feedback/
│   │   ├── forms/
│   │   └── data-display/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── integrations/
│   │   ├── policies/
│   │   ├── observability/
│   │   ├── evaluation/
│   │   ├── finops/
│   │   ├── artifacts/
│   │   ├── knowledge/
│   │   └── administration/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── auth/
│   │   └── telemetry/
│   │
│   ├── hooks/
│   ├── stores/
│   ├── lib/
│   ├── types/
│   ├── config/
│   └── main.tsx
│
├── tests/
├── .env.example
├── package.json
└── vite.config.ts
```

Each feature should contain its own components, hooks, API functions, schemas, types, and tests.

Example:

```text
features/agents/
├── api/
│   └── agents.api.ts
├── components/
│   ├── AgentList.tsx
│   ├── AgentCard.tsx
│   ├── AgentForm.tsx
│   └── AgentStatusBadge.tsx
├── hooks/
│   └── useAgents.ts
├── pages/
│   ├── AgentsPage.tsx
│   ├── AgentDetailsPage.tsx
│   └── AgentEditorPage.tsx
├── schemas/
│   └── agent.schema.ts
├── types/
│   └── agent.types.ts
└── index.ts
```

# 7. Application Shell and Navigation

The application shell provides the consistent platform layout.

## 7.1 Main layout

Recommended layout:

```text
┌───────────────────────────────────────────────────────────┐
│ Header: Logo | Tenant | Search | Notifications | Profile │
├───────────────┬───────────────────────────────────────────┤
│               │                                           │
│ Sidebar       │ Main Content                              │
│               │                                           │
│ Dashboard     │ Page Title                                │
│ Agents        │ Breadcrumbs                               │
│ Workflows     │                                           │
│ Executions    │ Page-specific content                     │
│ Approvals     │                                           │
│ Integrations  │                                           │
│ Observability │                                           │
│ Evaluation    │                                           │
│ FinOps        │                                           │
│ Knowledge     │                                           │
│ Artifacts     │                                           │
│ Administration│                                           │
│               │                                           │
└───────────────┴───────────────────────────────────────────┘
```

## 7.2 Navigation requirements

- Responsive sidebar.
- Collapsible navigation.
- Active route indication.
- Breadcrumbs.
- Tenant selector.
- User profile menu.
- Notification center.
- Global search.
- Permission-aware navigation.

Hiding a navigation item is a user-experience feature, not an authorization control. The backend must enforce permissions independently.

# 8. Routing

Use React Router.

Recommended route structure:

```text
/login

/app
/app/dashboard

/app/agents
/app/agents/new
/app/agents/:agentId
/app/agents/:agentId/edit

/app/workflows
/app/workflows/new
/app/workflows/:workflowId
/app/workflows/:workflowId/designer

/app/executions
/app/executions/:executionId

/app/approvals

/app/integrations
/app/integrations/:integrationId

/app/policies
/app/policies/:policyId

/app/observability/traces
/app/observability/traces/:traceId

/app/evaluation
/app/evaluation/datasets
/app/evaluation/runs

/app/finops
/app/finops/budgets
/app/finops/usage

/app/artifacts
/app/knowledge

/app/administration
/app/administration/users
/app/administration/tenants
/app/administration/audit
```

## 8.1 Route protection

Protected routes must require a valid authenticated session.

Example conceptual route:

```tsx
<Route
  element={<ProtectedRoute />}
>
  <Route
    path="/app"
    element={<AppLayout />}
  >
    <Route
      path="dashboard"
      element={<DashboardPage />}
    />
  </Route>
</Route>
```

Route guards improve navigation behavior but do not replace backend authorization.

# 9. Authentication and Tenant Context

## 9.1 Authentication

Integrate with the approved OIDC identity provider.

Responsibilities:

- Login.
- Logout.
- Session restoration.
- Token renewal.
- Authentication failure handling.
- Session expiration handling.

Prefer a secure backend-for-frontend or same-origin session architecture where appropriate. If browser-held access tokens are required, use short-lived tokens and an approved storage strategy.

Avoid persistent storage of long-lived bearer tokens in localStorage.

## 9.2 Tenant context

The application should maintain an active tenant context.

Tenant switching must:

1. Verify the user can access the selected tenant.
2. Update the active context.
3. Invalidate tenant-scoped cached data.
4. Reload relevant permissions.
5. Navigate to an appropriate tenant landing page.

Never reuse cached data across tenant boundaries.

The backend must independently validate tenant membership and access.

# 10. API Client Architecture

All API calls should use a centralized API client.

Recommended responsibilities:

- Base URL configuration.
- Authentication integration.
- Request serialization.
- Response parsing.
- Error normalization.
- Correlation IDs.
- Request cancellation.
- Retry rules for safe operations.

Example:

```typescript
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL;

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    },
  );

  if (!response.ok) {
    throw await normalizeApiError(response);
  }

  return response.json() as Promise<T>;
}
```

This is a simplified example. Authentication headers or CSRF protections must be integrated according to the selected identity architecture.

Do not automatically retry non-idempotent mutations without an idempotency key and explicit retry policy.

## 10.1 API type generation

Generate TypeScript API types from the backend OpenAPI contract where practical.

The generated contract should be the source of truth for:

- Request schemas.
- Response schemas.
- Enumerations.
- Endpoint parameters.
- Error responses.

Avoid manually maintaining duplicate API definitions.

# 11. State Management

Use TanStack Query for server state and Zustand for local application state.

## 11.1 TanStack Query

Use for:

- Agent lists.
- Agent details.
- Workflow definitions.
- Execution records.
- Approval inbox.
- Integration configuration.
- Evaluation results.
- Cost summaries.

Example:

```typescript
export function useAgents() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: getAgents,
  });
}
```

Query keys for tenant-owned data must include the active tenant context or otherwise be reliably isolated through the query lifecycle.

On tenant switch, clear or invalidate tenant-specific queries.

## 11.2 Zustand

Use for local UI state such as:

- Sidebar state.
- Selected dashboard filters.
- Workflow designer selection.
- Open panels.
- Temporary UI preferences.

Avoid duplicating server data in Zustand.

# 12. Forms and Validation

Use React Hook Form and Zod.

Example:

```typescript
import { z } from "zod";

export const agentSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
});

export type AgentFormValues =
  z.infer<typeof agentSchema>;
```

Forms must support:

- Client-side validation.
- Server-side validation errors.
- Required field indicators.
- Accessible labels.
- Loading states.
- Submission feedback.
- Unsaved-change warnings where appropriate.

Client-side validation improves usability but does not replace backend validation.

# 13. Dashboard Module

The dashboard provides an overview of platform activity.

Recommended widgets:

- Total agents.
- Active workflows.
- Running executions.
- Successful executions.
- Failed executions.
- Pending approvals.
- Recent activity.
- Model usage.
- Execution cost.
- Operational alerts.

Dashboard data must be tenant-scoped.

Do not calculate authoritative financial or operational metrics solely from frontend data.

# 14. Agent Management Module

Responsibilities:

- Browse agents.
- Search and filter agents.
- Create agents.
- Edit drafts.
- View agent details.
- Manage versions.
- Validate definitions.
- Publish versions.
- View execution history.

Recommended screens:

```text
Agents
├── Agent List
├── Agent Details
├── Agent Editor
├── Version History
├── Validation Results
└── Execution History
```

Agent definitions should support structured Markdown/YAML editing with syntax validation and helpful errors.

Published versions should be read-only.

# 15. Workflow Designer Module

Use React Flow for visual workflow design.

Responsibilities:

- Create workflow.
- Add nodes.
- Connect nodes.
- Configure node properties.
- Define transitions.
- Configure conditions.
- Configure agent references.
- Validate graph.
- Save draft.
- Publish version.

Recommended node categories:

- Agent invocation.
- Tool operation.
- Conditional branch.
- Parallel execution.
- Human approval.
- Knowledge retrieval.
- Input/output transformation.
- Workflow completion.

The visual graph must map to a versioned backend workflow definition.

Do not execute workflows directly in the browser.

The backend validates workflow semantics, permissions, and policy constraints before publication and execution.

# 16. Execution Console

The execution console is a primary platform capability.

It should display:

- Execution status.
- Workflow progress.
- Current activity.
- Agent invocations.
- Tool operations.
- Execution timeline.
- Token usage.
- Estimated cost.
- Duration.
- Errors.
- Approval waits.
- Produced artifacts.

## 16.1 Execution lifecycle

Support explicit states such as:

```text
QUEUED
SCHEDULED
RUNNING
WAITING_FOR_APPROVAL
CANCELLATION_REQUESTED
CANCELLING
COMPLETED
FAILED
CANCELLED
TIMED_OUT
```

The frontend must render the states defined by the backend contract, not invent its own lifecycle.

## 16.2 Live events

Use SSE to receive execution updates.

The frontend should:

1. Load execution status.
2. Connect to the authorized event stream.
3. Process incoming events.
4. Update relevant cached state.
5. Handle disconnection.
6. Reconnect using supported event identifiers.
7. Fetch authoritative status after reconnecting.

Do not assume an event stream is complete or uninterrupted.

# 17. Human Approval Module

The Approval Inbox should provide:

- Pending approval count.
- Assigned tasks.
- Approval details.
- Requested operation.
- Relevant evidence.
- Resource version.
- Risk classification.
- Policy context.
- Expiration.
- Approval and rejection actions.

Before submitting a decision, show the exact operation being approved.

The backend remains responsible for validating approver authority and approval validity.

# 18. Observability and Explainability Module

The Trace Explorer should provide:

- Trace hierarchy.
- Execution timeline.
- Agent invocation spans.
- LLM calls.
- Tool calls.
- Retrieval operations.
- Policy decisions.
- Approval events.
- Token consumption.
- Cost attribution.
- Errors and retries.

Display structured explanations and evidence references.

Never present hidden chain-of-thought as an observable trace or explanation.

Access to detailed prompts, outputs, and sensitive telemetry must be governed by backend permissions.

# 19. Integration Management

Responsibilities:

- Connector registry.
- Integration status.
- Configuration.
- Connection testing.
- Credential reference management.
- Capability discovery.
- Integration health.
- Usage and rate-limit visibility.

Secret values must never be displayed after submission.

Show credential status and references, not credential contents.

# 20. Security and Policy Management

Responsibilities:

- View policies.
- Manage draft versions.
- Review policy changes.
- Validate policy configurations.
- Publish approved versions.
- View policy evaluation evidence.
- Inspect guardrail violations.

Policy changes must follow the platform release and approval process.

Do not implement policy enforcement solely in the frontend.

# 21. Evaluation Center

Responsibilities:

- Manage evaluation datasets.
- Configure evaluation runs.
- Start asynchronous evaluation.
- View evaluation results.
- Compare agent versions.
- Inspect regressions.
- Review candidate recommendations.

Present quality, security, reliability, and efficiency as separate dimensions.

Do not allow a high aggregate quality score to hide a critical security failure.

# 22. Cost and FinOps Module

Responsibilities:

- Cost overview.
- Usage by tenant.
- Usage by project.
- Cost by agent.
- Cost by workflow.
- Model usage.
- Budget status.
- Quota consumption.
- Optimization recommendations.

Distinguish estimated provider cost from reconciled billing data.

The backend owns authoritative cost calculations.

# 23. Artifact and Knowledge Management

## 23.1 Artifact management

Support:

- Artifact listing.
- Metadata.
- Preview.
- Version history.
- Provenance.
- Authorized download.
- Retention information.

## 23.2 Knowledge management

Support:

- Knowledge sources.
- Ingestion status.
- Index status.
- Source revision.
- Retrieval configuration.
- Access-control status.
- Evaluation evidence.

The frontend must not expose retrieved content without the backend's authorization decision.

# 24. Shared UI Components

Establish reusable components.

```text
components/
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   ├── Dialog.tsx
│   └── Table.tsx
├── common/
│   ├── PageHeader.tsx
│   ├── ConfirmDialog.tsx
│   ├── SearchInput.tsx
│   ├── EmptyState.tsx
│   └── ErrorState.tsx
├── feedback/
│   ├── LoadingState.tsx
│   ├── ErrorBoundary.tsx
│   ├── ToastProvider.tsx
│   └── StatusBadge.tsx
└── navigation/
    ├── Sidebar.tsx
    ├── Header.tsx
    ├── Breadcrumbs.tsx
    └── TenantSelector.tsx
```

Shared components should be generic and reusable.

Business-specific logic belongs in feature modules.

# 25. Loading, Empty and Error States

Every data-driven page must implement:

- Initial loading.
- Background refresh.
- Empty state.
- API error.
- Permission denied.
- Not found.
- Stale data.
- Mutation success.
- Mutation failure.

Avoid blank pages or indefinite loading indicators.

Provide clear recovery actions where possible.

# 26. Frontend Security

Mandatory controls:

- Secure authentication integration.
- No secrets in source code.
- No sensitive tokens in URLs.
- Strict content security policy where deployment permits.
- Safe rendering of untrusted content.
- No unsafe HTML rendering without sanitization.
- Dependency scanning.
- Secure file preview.
- Tenant cache isolation.
- CSRF protection where cookie-based authentication is used.
- Secure session expiration.
- Authorization-aware user experience.

The browser is an untrusted environment. Never rely on frontend checks to enforce access control.

# 27. Accessibility and Usability

Target WCAG 2.2 AA as the design and validation objective.

Requirements:

- Keyboard navigation.
- Visible focus indicators.
- Semantic HTML.
- Accessible form labels.
- Sufficient contrast.
- Screen-reader-friendly status changes.
- Accessible dialogs.
- Reduced-motion support.
- Responsive layouts.

Complex workflow graphs and execution timelines must have accessible alternatives where practical.

# 28. Testing Strategy

## 28.1 Unit tests

Use Vitest and React Testing Library.

Test:

- Components.
- Hooks.
- Form validation.
- State management.
- Error rendering.
- Utility functions.

## 28.2 Integration tests

Test:

- API integration.
- Authentication state.
- Tenant switching.
- Query invalidation.
- Form submissions.
- SSE event handling.
- Permission-dependent UI behavior.

## 28.3 End-to-end tests

Use Playwright.

Critical journeys:

1. Login.
2. Select tenant.
3. Create agent.
4. Validate and publish agent.
5. Create workflow.
6. Submit execution.
7. Monitor execution.
8. Review approval.
9. Inspect trace.
10. Review execution cost.

## 28.4 Security tests

Validate:

- Unauthorized navigation.
- Cross-tenant cache leakage.
- Sensitive data rendering.
- XSS protection.
- Session expiration.
- Unauthorized artifact access.
- CSRF protections where applicable.

# 29. Performance Standards

Optimize:

- Route-level code splitting.
- Lazy loading.
- Table pagination.
- Large trace rendering.
- Workflow graph rendering.
- Chart data loading.
- API request deduplication.
- Query caching.

Do not load complete execution histories or large artifact contents into a single page.

Use virtualization when large lists justify it.

Performance targets should be defined and validated through browser testing rather than assumed from local development.

# 30. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| FE-01 | Project initialization | React + TypeScript + Vite |
| FE-02 | Design system | Tailwind and shared components |
| FE-03 | Application shell | Header, sidebar, layout |
| FE-04 | Routing | Protected routes |
| FE-05 | Authentication | OIDC integration |
| FE-06 | Tenant context | Tenant selector and isolation |
| FE-07 | API client | Typed API integration |
| FE-08 | State management | TanStack Query and Zustand |
| FE-09 | Dashboard | Platform overview |
| FE-10 | Agent management | Agent screens |
| FE-11 | Workflow designer | React Flow |
| FE-12 | Execution console | Live execution monitoring |
| FE-13 | Approval inbox | Human approval UI |
| FE-14 | Integrations | Connector administration |
| FE-15 | Security and policies | Governance screens |
| FE-16 | Observability | Trace Explorer |
| FE-17 | Evaluation | Evaluation Center |
| FE-18 | FinOps | Cost dashboards |
| FE-19 | Artifacts and knowledge | Content management |
| FE-20 | Quality and accessibility | Automated quality gates |

# 31. Definition of Done

The frontend foundation is complete when:

- React and TypeScript project is initialized.
- Feature-oriented architecture is established.
- Shared design system is implemented.
- Routing is configured.
- Authentication is integrated.
- Tenant context is supported.
- API client is centralized.
- Server state uses TanStack Query.
- Local state uses Zustand appropriately.
- Forms use React Hook Form and Zod.
- Loading, empty, and error states are standardized.
- Execution monitoring supports SSE.
- Sensitive information is protected.
- Accessibility requirements are validated.
- Unit, integration, and E2E tests run in CI.
- Frontend types remain aligned with the OpenAPI contract.

# 32. Final Architecture Decision

The Agent Harness frontend will use React, TypeScript, and Vite, organized around business capabilities.

TanStack Query manages server state, Zustand manages local UI state, and React Flow supports visual workflow design.

The frontend communicates with the platform through versioned FastAPI APIs and authorized SSE streams.

**The frontend is the platform's control and observability interface. It does not own agent execution, authorization enforcement, or workflow orchestration.**
