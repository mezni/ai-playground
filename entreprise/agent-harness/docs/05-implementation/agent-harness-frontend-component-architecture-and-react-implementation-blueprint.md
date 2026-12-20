# Agent Harness Frontend Component Architecture & React Implementation Blueprint

**Document ID:** DOC-131  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Application Architecture

---

# 1. Purpose

This document defines the React implementation blueprint for the Agent Harness frontend.

It establishes:

- Frontend application structure.
- Component hierarchy.
- Feature module boundaries.
- Page and component responsibilities.
- State management strategy.
- API integration architecture.
- Routing and authorization integration.
- Form and validation architecture.
- Real-time event handling.
- Error handling.
- Testing strategy.
- Implementation sequence.

The objective is to create a maintainable frontend that can evolve as the Agent Harness platform grows.

# 2. Technology Baseline

| Concern | Technology |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Routing | React Router |
| UI components | shadcn/ui |
| Styling | Tailwind CSS |
| Icons | Lucide |
| Server state | TanStack Query |
| Client state | Zustand, selectively |
| Forms | React Hook Form |
| Validation | Zod |
| Workflow designer | React Flow |
| Tables | TanStack Table |
| Charts | Recharts |
| HTTP | Fetch API through shared client |
| Real-time updates | Server-Sent Events |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| E2E testing | Playwright |

All frontend dependencies must be pinned and managed through the repository's chosen package manager.

# 3. Architectural Principles

## 3.1 Feature-oriented architecture

Organize the application around business capabilities rather than technical file types alone.

Examples:

- Agents.
- Workflows.
- Executions.
- Approvals.
- Dashboard.

Each feature owns its screens, components, API adapters, hooks, schemas, and tests.

## 3.2 Explicit dependency direction

The dependency direction should be:

```text
Application
    |
    v
Feature Modules
    |
    v
Shared Components and Platform Libraries
    |
    v
Browser and External Platform APIs
```

Shared modules must not depend on feature modules.

Features should not import implementation details from unrelated features. Cross-feature interaction should use stable contracts or shared domain types.

## 3.3 Separate presentation and business logic

Components should primarily render UI and handle user interaction.

Business operations should be implemented in feature hooks, services, or API adapters.

Avoid:

- API requests directly inside large page components.
- Business rules embedded in visual components.
- Global state used for every form.
- Duplicated API request logic.
- Feature-specific logic inside generic UI components.

## 3.4 Backend remains authoritative

The frontend may provide immediate validation and permission-aware presentation.

The backend remains authoritative for:

- Authorization.
- Tenant isolation.
- Policy enforcement.
- Workflow validation.
- Agent publication.
- Execution lifecycle.
- Approval decisions.
- Cost calculation.

# 4. High-Level Component Architecture

```mermaid
flowchart TD
    A[Browser Entry Point] --> B[Application Providers]
    B --> C[Router]
    C --> D[Authenticated Application Shell]

    D --> E[Dashboard Feature]
    D --> F[Agent Feature]
    D --> G[Workflow Feature]
    D --> H[Execution Feature]
    D --> I[Approval Feature]

    E --> J[Shared UI Components]
    F --> J
    G --> J
    H --> J
    I --> J

    E --> K[Feature API Adapters]
    F --> K
    G --> K
    H --> K
    I --> K

    K --> L[Shared API Client]
    L --> M[Backend APIs]

    H --> N[Realtime Event Service]
    N --> M
```

# 5. Recommended Project Structure

```text
frontend/
├── public/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── router/
│   │   │   ├── index.tsx
│   │   │   ├── routes.ts
│   │   │   ├── route-guards.tsx
│   │   │   └── route-error.tsx
│   │   ├── providers/
│   │   │   ├── AppProviders.tsx
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── AuthProvider.tsx
│   │   │   └── ThemeProvider.tsx
│   │   └── layouts/
│   │       ├── AppLayout.tsx
│   │       ├── AuthLayout.tsx
│   │       └── components/
│   │           ├── AppSidebar.tsx
│   │           ├── AppHeader.tsx
│   │           ├── Breadcrumbs.tsx
│   │           └── UserMenu.tsx
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── agents/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── schemas/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── workflows/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── designer/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── schemas/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── executions/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── realtime/
│   │   │   ├── pages/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   └── approvals/
│   │       ├── api/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── pages/
│   │       ├── schemas/
│   │       ├── types/
│   │       └── index.ts
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── feedback/
│   │   ├── data-display/
│   │   ├── forms/
│   │   └── layout/
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── errors.ts
│   │   │   ├── headers.ts
│   │   │   └── types.ts
│   │   ├── auth/
│   │   ├── permissions/
│   │   ├── realtime/
│   │   ├── telemetry/
│   │   ├── validation/
│   │   └── utils/
│   │
│   ├── stores/
│   │   ├── app-store.ts
│   │   └── ui-store.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   └── test/
│       ├── setup.ts
│       ├── mocks/
│       └── fixtures/
│
├── e2e/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

This is the initial structure, not a requirement to create every directory before it is needed.

# 6. Application Initialization

## 6.1 Entry point

`src/main.tsx` should:

1. Initialize global styles.
2. Initialize telemetry.
3. Mount the React application.
4. Apply the application provider hierarchy.

## 6.2 Provider hierarchy

Recommended composition:

```tsx
<React.StrictMode>
  <AppProviders>
    <App />
  </AppProviders>
</React.StrictMode>
```

`AppProviders` should compose:

- QueryClientProvider.
- Authentication/session provider.
- Theme provider.
- Global notification provider.
- Other platform-level providers when required.

Avoid unnecessary provider nesting and duplicated global state.

## 6.3 Query client

The QueryClient should centralize:

- Query defaults.
- Mutation defaults.
- Error handling integration.
- Retry policy.
- Cache behavior.
- Query cancellation.

Do not retry every failed request automatically. Retry decisions must consider operation type, error classification, and idempotency.

# 7. Routing Architecture

## 7.1 Route definition

Use centralized route definitions.

```tsx
export const routes = {
  login: "/login",
  dashboard: "/app/dashboard",
  agents: "/app/agents",
  agentDetails: (id: string) => `/app/agents/${id}`,
  workflows: "/app/workflows",
  workflowDetails: (id: string) => `/app/workflows/${id}`,
  executions: "/app/executions",
  executionDetails: (id: string) => `/app/executions/${id}`,
  approvals: "/app/approvals",
  approvalDetails: (id: string) => `/app/approvals/${id}`,
} as const;
```

Avoid constructing route strings independently across the application.

## 7.2 Route protection

Protected routes must verify session state before rendering protected content.

Example conceptual structure:

```tsx
<Routes>
  <Route element={<AuthLayout />}>
    <Route path="/login" element={<LoginPage />} />
  </Route>

  <Route element={<RequireAuth />}>
    <Route element={<AppLayout />}>
      <Route
        path="/app/dashboard"
        element={<DashboardPage />}
      />
      <Route
        path="/app/agents"
        element={<AgentListPage />}
      />
    </Route>
  </Route>
</Routes>
```

Route guards are a UX mechanism, not an authorization boundary.

Backend APIs must independently authorize every request.

## 7.3 Lazy loading

Use route-level code splitting for:

- Workflow designer.
- Trace explorer.
- Administrative screens.
- Other large feature modules.

Keep the initial application shell lightweight.

# 8. Feature Module Architecture

Each feature should expose a controlled public interface.

Example:

```text
features/agents/
├── api/
│   ├── agent-api.ts
│   └── agent-queries.ts
├── components/
│   ├── AgentTable.tsx
│   ├── AgentForm.tsx
│   ├── AgentStatusBadge.tsx
│   └── AgentVersionList.tsx
├── hooks/
│   ├── useAgents.ts
│   ├── useAgent.ts
│   ├── useCreateAgent.ts
│   └── usePublishAgent.ts
├── pages/
│   ├── AgentListPage.tsx
│   ├── AgentCreatePage.tsx
│   ├── AgentDetailsPage.tsx
│   └── AgentEditPage.tsx
├── schemas/
│   └── agent-schema.ts
├── types/
│   └── agent.types.ts
└── index.ts
```

## 8.1 Page components

Page components should:

- Read route parameters.
- Compose feature components.
- Coordinate page-level actions.
- Handle page-level state.
- Provide page layout.

Avoid putting all form, table, API, and business logic into a page component.

## 8.2 Feature components

Feature components implement domain-specific UI.

Examples:

- AgentForm.
- WorkflowCanvas.
- ExecutionTimeline.
- TraceTree.
- ApprovalDecisionPanel.

## 8.3 Shared UI components

Shared components must remain domain-neutral.

Examples:

- Button.
- Input.
- Dialog.
- Badge.
- DataTable.
- EmptyState.
- ErrorState.
- ConfirmDialog.

A shared component should not know what an agent, workflow, execution, or approval is.

# 9. State Management Strategy

Use different state mechanisms according to state ownership and lifecycle.

| State type | Preferred mechanism |
|---|---|
| Server resources | TanStack Query |
| Form values | React Hook Form |
| Local component state | React useState |
| URL filters and pagination | URL search parameters |
| Global UI preferences | Zustand |
| Tenant and environment context | Dedicated context/store with controlled lifecycle |
| Workflow canvas draft | Feature-local state |
| Execution events | Realtime feature state plus server reconciliation |

## 9.1 Server state

TanStack Query manages:

- Agent lists and details.
- Workflow lists and details.
- Execution summaries and status.
- Approval inbox and details.
- Dashboard data.
- Version history.

Server state must not be duplicated unnecessarily in Zustand.

## 9.2 Client state

Zustand is appropriate for:

- Sidebar collapsed state.
- Theme preference.
- Non-sensitive UI preferences.
- Cross-component transient interface state.

Do not store access tokens, credentials, or sensitive business records in a global client store without a justified security design.

## 9.3 Tenant context

Tenant switching must:

1. Verify the user has access to the selected tenant.
2. Update the trusted application context.
3. Cancel or invalidate old tenant requests.
4. Close old tenant-scoped realtime subscriptions.
5. Clear tenant-sensitive cached data.
6. Load the new tenant context.

Cache keys must include tenant context where resource identity is tenant-dependent.

# 10. API Integration Architecture

## 10.1 Shared API client

All HTTP requests must use a shared API client.

Responsibilities:

- Base URL management.
- Request headers.
- Session propagation.
- Correlation identifiers.
- Timeout handling.
- Abort signals.
- Response parsing.
- Standardized error handling.
- Telemetry integration.

Feature API adapters should use this client.

## 10.2 Feature API adapters

Example:

```tsx
export const agentApi = {
  list: (params: AgentListParams) =>
    apiClient.get<AgentListResponse>("/agents", {
      params,
    }),

  get: (agentId: string) =>
    apiClient.get<AgentDetail>(`/agents/${agentId}`),

  create: (input: CreateAgentInput) =>
    apiClient.post<AgentDetail>("/agents", input),

  update: (
    agentId: string,
    input: UpdateAgentInput,
  ) =>
    apiClient.put<AgentDetail>(
      `/agents/${agentId}`,
      input,
    ),

  publish: (agentId: string) =>
    apiClient.post<AgentVersion>(
      `/agents/${agentId}/publish`,
    ),
};
```

The exact endpoint paths and HTTP methods must follow the approved OpenAPI contract.

The example is illustrative and must not be treated as an independently approved API contract.

## 10.3 API response handling

Normalize responses and errors consistently.

The API client should support:

- Successful responses.
- Empty responses.
- Validation failures.
- Authentication failures.
- Authorization failures.
- Not-found responses.
- Conflict responses.
- Rate limits.
- Service unavailable responses.
- Network failures.

Use RFC 9457 Problem Details or the approved equivalent backend error contract.

## 10.4 Idempotent operations

Sensitive mutations must follow backend idempotency requirements.

Examples:

- Execution submission.
- Approval decision.
- External tool operation.
- Resource publication where repeated requests could create duplicate side effects.

A client timeout does not establish whether the operation failed. Reconcile with backend state before retrying.

# 11. TanStack Query Conventions

## 11.1 Query keys

Use centralized, structured query keys.

```tsx
export const agentKeys = {
  all: ["agents"] as const,

  lists: () =>
    [...agentKeys.all, "list"] as const,

  list: (params: AgentListParams) =>
    [...agentKeys.lists(), params] as const,

  details: () =>
    [...agentKeys.all, "detail"] as const,

  detail: (agentId: string) =>
    [...agentKeys.details(), agentId] as const,
};
```

In a multi-tenant application, include the tenant context in the key or ensure an equivalent strict cache isolation strategy.

## 11.2 Query hooks

Example:

```tsx
export function useAgent(agentId: string) {
  return useQuery({
    queryKey: agentKeys.detail(agentId),
    queryFn: () => agentApi.get(agentId),
    enabled: Boolean(agentId),
  });
}
```

## 11.3 Mutation hooks

Mutation hooks should own:

- API invocation.
- Idempotency where applicable.
- Success and failure handling.
- Cache invalidation.
- Optimistic updates only where safe.

Avoid optimistic updates for sensitive operations whose outcomes must be authoritative.

# 12. Forms and Validation

## 12.1 Standard form stack

Use:

- React Hook Form.
- Zod.
- Shared field components.
- Backend validation.

## 12.2 Validation layers

Three validation layers are required:

1. **Client-side:** immediate user feedback.
2. **API contract validation:** ensure payload conforms to expected request structure.
3. **Backend domain validation:** authoritative business and security validation.

## 12.3 Agent form

The agent form should be divided into reusable sections:

```text
AgentForm
├── GeneralInformationSection
├── RoleInstructionsSection
├── ModelProfileSection
├── ToolCapabilitiesSection
├── ExecutionLimitsSection
└── ContractsSection
```

## 12.4 Workflow node forms

Each node type should have its own property editor.

```text
NodePropertiesPanel
├── StartNodeProperties
├── AgentNodeProperties
├── ConditionNodeProperties
├── ApprovalNodeProperties
├── ToolNodeProperties
└── EndNodeProperties
```

Avoid one large conditional form containing every possible node property.

# 13. Workflow Designer Architecture

The workflow designer is a specialized feature with more complex state requirements.

## 13.1 Component hierarchy

```text
WorkflowDesignerPage
└── WorkflowDesigner
    ├── DesignerToolbar
    ├── NodePalette
    ├── WorkflowCanvas
    │   ├── StartNode
    │   ├── AgentNode
    │   ├── ConditionNode
    │   ├── ApprovalNode
    │   └── EndNode
    ├── NodePropertiesPanel
    ├── ValidationPanel
    └── UnsavedChangesDialog
```

## 13.2 State ownership

The designer owns:

- Current draft graph.
- Selected node.
- Selected edge.
- Canvas viewport.
- Unsaved-change status.
- Local validation feedback.

The backend owns:

- Persisted workflow draft.
- Version identifiers.
- Authoritative validation.
- Publication status.
- Dependency resolution.

## 13.3 Graph persistence

Persist a canonical workflow graph representation.

Do not persist arbitrary React component state.

The graph model should contain:

- Stable node IDs.
- Node type.
- Node configuration.
- Edges.
- Source and target handles.
- Workflow metadata.
- Schema version.

## 13.4 Concurrency

Use optimistic concurrency with a version or ETag.

When a conflict occurs:

- Preserve the user's local changes.
- Explain that the server version changed.
- Offer a comparison or reload path.
- Never silently overwrite another user's work.

# 14. Execution Realtime Architecture

## 14.1 Realtime responsibilities

The execution feature owns:

- Subscription lifecycle.
- Event parsing.
- Event ordering.
- Duplicate detection.
- Reconnection.
- State reconciliation.

## 14.2 Event flow

```mermaid
sequenceDiagram
    participant UI as Execution UI
    participant RT as Realtime Service
    participant API as Backend API
    participant Query as Query Cache

    UI->>RT: Subscribe to execution
    RT->>API: Open authorized event stream
    API-->>RT: Execution event
    RT->>RT: Validate and order event
    RT->>Query: Update or invalidate execution state
    Query-->>UI: Updated execution view

    Note over RT,API: Connection interrupted
    RT->>API: Reconnect from last known cursor
    API-->>RT: Replay available events
    RT->>API: Reconcile current execution state
```

## 14.3 Reliability requirements

- Handle duplicate events.
- Detect event sequence gaps.
- Reconnect with bounded backoff.
- Reconcile current state after reconnect.
- Stop subscriptions when the resource is no longer active.
- Close old subscriptions when tenant context changes.
- Do not treat an event stream as the only source of truth.

## 14.4 Event state

Realtime events should be processed as incremental information.

The authoritative execution resource remains the source of truth.

# 15. Error Handling Architecture

## 15.1 Shared error model

Normalize API failures into a stable frontend error structure.

Example:

```tsx
export interface AppError {
  code: string;
  message: string;
  status?: number;
  correlationId?: string;
  retryable: boolean;
  details?: unknown;
}
```

Avoid rendering arbitrary backend exception messages directly.

## 15.2 Error presentation

| Error category | Presentation |
|---|---|
| Validation | Field-level feedback |
| Authentication | Login/session recovery |
| Authorization | Access denied |
| Not found | Resource not found |
| Conflict | Reload or reconcile |
| Rate limited | Retry guidance |
| Network | Connection recovery |
| Server | Safe error with correlation ID |

## 15.3 Error boundaries

Use React Error Boundaries around application and feature areas.

A failure in the trace explorer should not necessarily make the entire application unusable.

# 16. Permission-Aware Components

Provide reusable permission-aware UI helpers.

Example conceptual API:

```tsx
<Can permission="agent:create">
  <CreateAgentButton />
</Can>
```

The permission helper should only control presentation.

It must not be used as a substitute for backend authorization.

Do not expose privileged information merely because a component is hidden or disabled.

# 17. Observability and Telemetry

The frontend should emit privacy-safe telemetry for:

- Page navigation.
- User-visible failures.
- API latency.
- Critical user journey outcomes.
- Realtime connection health.
- UI performance.

Telemetry should include appropriate correlation identifiers.

Never collect:

- Access tokens.
- Credentials.
- Unredacted secrets.
- Sensitive prompts or outputs by default.
- Unnecessary personal information.

Frontend telemetry must align with the platform privacy and retention policies.

# 18. Testing Architecture

## 18.1 Unit tests

Test:

- Utility functions.
- Schema validation.
- Permission presentation logic.
- Event parsing.
- Query key construction.
- State transitions.

## 18.2 Component tests

Test:

- Forms.
- Tables.
- Dialogs.
- Workflow node editors.
- Trace components.
- Approval controls.

## 18.3 Integration tests

Test:

- Feature API adapters.
- Query and mutation behavior.
- Error normalization.
- Tenant context switching.
- Realtime reconciliation.

## 18.4 E2E tests

Critical journeys:

1. Login.
2. Create and publish agent.
3. Create and publish workflow.
4. Submit execution.
5. Monitor execution.
6. Inspect trace.
7. Process approval.

Use deterministic backend fixtures and controlled test environments.

# 19. Performance Architecture

- Lazy-load large feature modules.
- Use pagination for large datasets.
- Virtualize large tables where necessary.
- Avoid unnecessary React re-renders.
- Memoize expensive graph transformations.
- Avoid sending full execution histories when paginated access is sufficient.
- Keep trace and event processing efficient.
- Use appropriate query stale times.
- Cancel requests when navigation makes them irrelevant.

Performance must be measured against the standards defined in DOC-125.

# 20. Security Implementation Requirements

The frontend must:

- Avoid storing long-lived tokens in localStorage.
- Prefer secure session handling through the approved authentication architecture.
- Avoid unsafe HTML rendering.
- Validate URLs used for navigation.
- Avoid embedding credentials in configuration.
- Isolate tenant-scoped cached data.
- Apply safe file and artifact preview behavior.
- Redact sensitive telemetry.
- Protect sensitive mutations against accidental repeated submission.
- Avoid exposing hidden chain-of-thought.

The backend must enforce all actual security boundaries.

# 21. Development Conventions

## 21.1 Naming

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `AgentForm.tsx` |
| Hooks | camelCase with use | `useAgents.ts` |
| Utilities | camelCase | `formatDuration.ts` |
| Types | PascalCase | `AgentDefinition` |
| Constants | UPPER_SNAKE_CASE | `DEFAULT_PAGE_SIZE` |
| Test files | descriptive | `AgentForm.test.tsx` |

## 21.2 Component responsibilities

A component should have one clear responsibility.

Extract components when:

- They represent a reusable UI concept.
- They contain substantial independent behavior.
- They improve testability.
- They clarify feature structure.

Avoid creating abstractions for hypothetical future requirements.

## 21.3 TypeScript

- Strict mode enabled.
- Avoid `any`.
- Use discriminated unions for workflow node types and execution events.
- Prefer generated API contract types where available.
- Validate untrusted runtime data.
- Avoid unsafe type assertions.

# 22. Implementation Sequence

| Step | Work item | Deliverable |
|---|---|---|
| FE-01 | Application initialization | React/Vite baseline |
| FE-02 | Provider architecture | Query, auth, theme |
| FE-03 | Application shell | Header, sidebar, layout |
| FE-04 | Routing | Protected routes and error handling |
| FE-05 | API client | Shared API integration |
| FE-06 | Dashboard | Operational overview |
| FE-07 | Agent catalogue | List and details |
| FE-08 | Agent editor | Create and edit |
| FE-09 | Agent publication | Validation and versions |
| FE-10 | Workflow catalogue | List and details |
| FE-11 | Workflow designer | Canvas and node properties |
| FE-12 | Workflow publication | Validation and versions |
| FE-13 | Execution submission | Input and idempotency |
| FE-14 | Execution console | Status and details |
| FE-15 | Realtime events | SSE and reconciliation |
| FE-16 | Timeline | Execution event presentation |
| FE-17 | Trace explorer | Trace hierarchy and details |
| FE-18 | Approval inbox | Pending approval list |
| FE-19 | Approval details | Review and decision |
| FE-20 | Quality hardening | Security, accessibility, performance, E2E |

# 23. Definition of Done

The frontend implementation is complete when:

- Feature boundaries are respected.
- Shared components are domain-neutral.
- API integration uses the shared client.
- Server state is managed consistently.
- Tenant switching isolates cached and realtime data.
- Forms validate correctly.
- Sensitive mutations handle idempotency and unknown outcomes.
- Workflow editing supports concurrency control.
- Execution updates reconcile with authoritative backend state.
- Authorization behavior is verified.
- Critical user journeys pass E2E tests.
- Accessibility and performance requirements are satisfied.
- Security and dependency checks pass.
- Documentation reflects the implemented architecture.

# 24. Architecture Decisions

| ID | Decision |
|---|---|
| FE-ADR-001 | Feature-oriented frontend architecture |
| FE-ADR-002 | React and TypeScript |
| FE-ADR-003 | TanStack Query for server state |
| FE-ADR-004 | Zustand only for selective client state |
| FE-ADR-005 | React Hook Form and Zod |
| FE-ADR-006 | Centralized API client |
| FE-ADR-007 | React Flow for workflow designer |
| FE-ADR-008 | SSE for execution updates |
| FE-ADR-009 | Backend-authoritative validation and authorization |
| FE-ADR-010 | Tenant-aware cache and subscription isolation |

# 25. Final Architecture Decision

The Agent Harness frontend will use a feature-oriented React architecture with strict boundaries between:

- Application infrastructure.
- Business feature modules.
- Shared presentation components.
- API integration.
- State management.
- Realtime event processing.

This architecture provides a maintainable foundation for the MVP while allowing future modules such as FinOps, evaluation, knowledge management, governance, and platform administration to be added without restructuring the entire application.

**The frontend is an operational and governance interface to the Agent Harness platform. It does not implement the agent runtime, workflow engine, policy enforcement, or enterprise integration logic.**
