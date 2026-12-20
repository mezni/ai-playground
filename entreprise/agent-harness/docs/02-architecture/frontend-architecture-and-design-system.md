# Frontend Architecture & Design System

**Document ID:** DOC-57  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the frontend architecture, design system, application structure, and implementation standards for the Agent Harness platform.

The frontend provides the user interface for managing and operating the Agent Harness.

It must support:

- Platform monitoring.
- Agent management.
- Workflow design and management.
- Execution monitoring.
- Human approvals.
- Integration management.
- Security and policy administration.
- Observability and explainability.
- Evaluation and continuous improvement.
- Cost management and FinOps.
- Tenant administration.

The frontend must be modular, maintainable, secure, accessible, responsive, and capable of evolving with the platform.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Feature-based architecture | Organize the application around business capabilities. |
| Type safety | Use TypeScript and validated API contracts. |
| API-driven | Communicate with the backend through documented APIs. |
| Backend authorization | The backend remains the authorization authority. |
| Reusable components | Build consistent shared UI components. |
| Consistent design system | Centralize tokens, components, and interaction patterns. |
| Server state separation | Separate remote API state from local UI state. |
| Progressive complexity | Start with a simple application shell and add capabilities incrementally. |
| Observable UI | Provide clear loading, error, empty, and execution states. |
| Accessibility | Support keyboard navigation and accessible interactions. |
| Security by design | Protect sensitive data and avoid exposing secrets in the browser. |

## 3. Technology Stack

| Area | Technology | Responsibility |
|---|---|---|
| Framework | React | UI component model |
| Language | TypeScript | Static typing |
| Build tool | Vite | Development and production builds |
| Styling | Tailwind CSS | Utility-based styling |
| Component library | shadcn/ui | Reusable UI primitives |
| Icons | Lucide | Iconography |
| Routing | React Router | Navigation |
| Server state | TanStack Query | API data fetching and caching |
| Local state | Zustand | Client-side state |
| Forms | React Hook Form | Form handling |
| Validation | Zod | Runtime schema validation |
| API client | Typed fetch client or generated OpenAPI client | Backend communication |
| Diagrams | React Flow | Workflow and graph visualization |
| Charts | Recharts | Metrics and FinOps visualization |
| Tables | TanStack Table | Data tables |
| Notifications | Sonner | Toast notifications |
| Testing | Vitest | Unit and component testing |
| Browser testing | Playwright | End-to-end testing |

Versions should be pinned and upgraded through controlled dependency maintenance.

## 4. High-Level Frontend Architecture

```mermaid
flowchart TB
    USER["Platform User"]

    subgraph FRONTEND["React Frontend"]
        SHELL["Application Shell"]
        ROUTER["Router and Route Guards"]
        FEATURES["Feature Modules"]
        SHARED["Shared UI Components"]
        STATE["State Management"]
        API["API Client"]
        REALTIME["Real-Time Event Client"]
    end

    subgraph FEATURES_DETAIL["Feature Modules"]
        DASH["Dashboard"]
        AGENTS["Agent Management"]
        WF["Workflow Management"]
        EXEC["Execution Console"]
        APPROVAL["Human Approval"]
        INT["Integrations"]
        SEC["Security and Policies"]
        OBS["Observability"]
        EVAL["Evaluation Center"]
        FIN["Cost and FinOps"]
        ADMIN["Administration"]
    end

    subgraph BACKEND["Backend Platform"]
        GATEWAY["FastAPI API"]
        IAM["IAM and Authorization"]
        SERVICES["Domain Services"]
        SSE["SSE Event Endpoint"]
    end

    USER --> SHELL
    SHELL --> ROUTER
    ROUTER --> FEATURES
    FEATURES --> SHARED
    FEATURES --> STATE
    STATE --> API
    FEATURES --> REALTIME

    FEATURES --> FEATURES_DETAIL
    API --> GATEWAY
    REALTIME --> SSE

    GATEWAY --> IAM
    GATEWAY --> SERVICES
```

The frontend must not directly access:

- Agent framework internals.
- LangGraph or future framework APIs.
- LLM provider APIs.
- Enterprise system credentials.
- Internal worker services.
- Database connections.
- Message broker connections.

All platform operations must pass through controlled backend APIs.

## 5. Application Structure

Use a feature-based structure.

Recommended layout:

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   ├── providers/
│   │   │   ├── AppProviders.tsx
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── AuthProvider.tsx
│   │   ├── layouts/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── AuthLayout.tsx
│   │   │   └── PublicLayout.tsx
│   │   └── config/
│   │       └── navigation.ts
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── charts/
│   │   ├── diagrams/
│   │   └── feedback/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── integrations/
│   │   ├── security/
│   │   ├── observability/
│   │   ├── evaluation/
│   │   ├── finops/
│   │   ├── tenants/
│   │   └── administration/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── errors/
│   │   ├── realtime/
│   │   ├── validation/
│   │   └── utils/
│   │
│   ├── stores/
│   ├── styles/
│   │   ├── globals.css
│   │   └── tokens.css
│   │
│   ├── types/
│   ├── test/
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### 5.1 Feature Module Convention

Each feature should follow a consistent structure:

```text
features/
└── agents/
    ├── api/
    │   └── agents.api.ts
    ├── components/
    │   ├── AgentCard.tsx
    │   ├── AgentTable.tsx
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

Feature modules own their business-specific UI, hooks, schemas, and API functions.

Shared components must not contain feature-specific business logic.

## 6. Application Navigation

The application should provide a consistent enterprise navigation structure.

### 6.1 Primary Navigation

| Module | Purpose |
|---|---|
| Overview | Platform dashboard |
| Agents | Agent catalog and lifecycle |
| Workflows | Workflow definitions and designer |
| Executions | Execution monitoring and control |
| Approvals | Pending human decisions |
| Integrations | Enterprise connectors |
| Observability | Traces, logs, and explainability |
| Evaluation | Quality and continuous improvement |
| Cost & FinOps | Usage, budgets, and cost |
| Security | Policies and guardrails |
| Administration | Users, tenants, and platform configuration |

Navigation visibility may depend on user permissions.

However, hiding a menu item is not authorization. Every backend operation must independently enforce access.

### 6.2 Application Shell

The main application shell includes:

- Sidebar navigation.
- Header.
- Tenant selector.
- Breadcrumbs.
- User profile menu.
- Notification center.
- Main content area.
- Optional contextual side panel.

The layout should support desktop-first operational workflows while remaining responsive on smaller screens.

## 7. Design System

The platform should use a consistent enterprise design system.

### 7.1 Design Goals

- Professional.
- Clean.
- Technical.
- Information-dense without becoming cluttered.
- Consistent across modules.
- Accessible.
- Easy to extend.

### 7.2 Design Tokens

Centralize:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Elevation.
- Breakpoints.
- Component dimensions.
- Motion and transition rules.

Example token categories:

```css
:root {
  --color-background: ...;
  --color-foreground: ...;
  --color-primary: ...;
  --color-secondary: ...;
  --color-muted: ...;
  --color-border: ...;
  --color-success: ...;
  --color-warning: ...;
  --color-destructive: ...;

  --radius-sm: ...;
  --radius-md: ...;
  --radius-lg: ...;

  --spacing-page: ...;
  --spacing-section: ...;
}
```

The actual values should be established during the visual design implementation.

### 7.3 Theme Support

Support:

- Light mode.
- Dark mode.
- System preference.

Theme selection should be centralized in the application provider.

### 7.4 Component Standards

Build reusable components for:

- Buttons.
- Inputs.
- Selects.
- Dialogs.
- Dropdowns.
- Tabs.
- Cards.
- Tables.
- Badges.
- Tooltips.
- Alerts.
- Notifications.
- Empty states.
- Loading skeletons.
- Confirmation dialogs.

Use shadcn/ui primitives as a foundation and extend them consistently.

### 7.5 Status Visualization

Use consistent status semantics.

| Status | Meaning |
|---|---|
| Draft | Not published |
| Active | Available |
| Running | Currently executing |
| Completed | Successfully completed |
| Failed | Execution failed |
| Cancelled | Cancelled |
| Pending Approval | Awaiting human decision |
| Suspended | Temporarily unavailable |
| Disabled | Not available |

Color must not be the only indicator of status. Provide readable text and accessible labels.

## 8. State Management

The frontend must distinguish between server state and local UI state.

### 8.1 Server State

Use TanStack Query for:

- Agents.
- Workflows.
- Executions.
- Approvals.
- Integrations.
- Policies.
- Evaluation results.
- Cost records.
- Tenant configuration.

Responsibilities:

- Fetching.
- Caching.
- Refetching.
- Invalidation.
- Mutation lifecycle.
- Error handling.
- Loading states.

### 8.2 Local State

Use Zustand for appropriate client-side state:

- Sidebar state.
- Active tenant selection.
- UI preferences.
- Temporary workflow designer state.
- Execution console display preferences.
- Cross-page non-sensitive UI state.

Avoid duplicating server data in Zustand.

### 8.3 Form State

Use React Hook Form and Zod for:

- Validation.
- Form lifecycle.
- Error presentation.
- Structured input.
- Client-side schema checks.

Backend validation remains authoritative.

## 9. API Integration

The frontend communicates with FastAPI through a centralized API client.

Responsibilities:

- Base URL configuration.
- Authentication handling.
- Request cancellation.
- Response parsing.
- Error normalization.
- Correlation identifiers.
- API version handling.
- Safe retry behavior.

### 9.1 API Contracts

Use the backend OpenAPI specification to generate or validate TypeScript API types.

Avoid independently duplicating complex API contracts in frontend and backend code.

### 9.2 Error Handling

Provide consistent handling for:

- Authentication failures.
- Authorization failures.
- Validation errors.
- Not found.
- Conflict.
- Rate limiting.
- Server failures.
- Network failures.
- Execution-specific errors.

Do not expose stack traces, internal service details, or secrets to users.

### 9.3 Mutations

Operations such as publishing agents, cancelling executions, approving actions, and changing policies must provide:

- Clear confirmation where appropriate.
- Loading state.
- Success or failure feedback.
- Updated server state.
- Appropriate audit correlation.

Do not optimistically display success for high-risk operations before the backend confirms the action.

## 10. Authentication and Authorization

Authentication is handled through the configured OIDC identity provider.

The frontend must support:

- Login.
- Logout.
- Session handling.
- Token renewal according to the identity provider flow.
- Tenant selection.
- User profile.
- Session expiration.

### 10.1 Token Security

Prefer an architecture that avoids exposing long-lived credentials to JavaScript.

An HttpOnly, Secure, appropriately configured SameSite cookie-based backend session or BFF pattern should be evaluated.

If browser-held access tokens are used, keep them short-lived and follow the approved identity provider security model.

Never store provider API keys or enterprise connector secrets in frontend code, local storage, or browser configuration.

### 10.2 Authorization-Aware UI

The frontend may use permission information to:

- Hide unavailable actions.
- Disable unauthorized controls.
- Display access explanations.
- Adapt navigation.

However, the backend must independently enforce every permission.

## 11. Real-Time Execution Updates

The frontend needs real-time visibility into agent and workflow execution.

Initial approach: Server-Sent Events (SSE).

### 11.1 Event Types

Examples:

- execution.created
- execution.queued
- execution.started
- agent.started
- agent.completed
- llm.request.started
- llm.request.completed
- tool.started
- tool.completed
- workflow.step.started
- workflow.step.completed
- approval.required
- execution.failed
- execution.completed
- execution.cancelled

Events should have a versioned schema and include execution and correlation identifiers.

### 11.2 SSE Lifecycle

```mermaid
sequenceDiagram
    participant UI as React UI
    participant API as FastAPI
    participant EVENTS as Event Service
    participant WORKER as Execution Worker

    UI->>API: POST /executions
    API-->>UI: execution_id
    UI->>API: GET /executions/{id}/events
    API->>EVENTS: Subscribe to execution events
    WORKER->>EVENTS: Publish execution event
    EVENTS-->>API: Event
    API-->>UI: SSE event
    UI->>UI: Update execution view
```

### 11.3 Reliability

The frontend should support:

- Reconnection.
- Last-Event-ID where supported.
- Duplicate event handling.
- Event ordering.
- Stale connection detection.
- Fallback to polling.
- Execution state refresh after reconnection.

The backend must retain sufficient event history to support recovery. SSE is a delivery mechanism, not the durable source of execution truth.

## 12. Core Feature UI Architecture

### 12.1 Dashboard

Display:

- Active executions.
- Recent executions.
- Agent activity.
- Workflow health.
- Pending approvals.
- Cost overview.
- Security alerts.
- Evaluation summary.

### 12.2 Agent Management

Support:

- Agent catalog.
- Agent details.
- Definition editor.
- Version management.
- Configuration validation.
- Publish and deactivate.
- Agent capabilities and tool visibility.
- Execution history.

### 12.3 Workflow Management

Support:

- Workflow catalog.
- Workflow designer.
- Node and edge configuration.
- Validation.
- Version management.
- Publish.
- Execution history.

Use React Flow for visual workflow representation.

The visual designer must map to a versioned backend workflow definition. The browser graph itself is not the authoritative workflow runtime.

### 12.4 Execution Console

Display:

- Execution status.
- Workflow progress.
- Agent activity.
- Tool calls.
- Model calls.
- Structured decision explanations.
- Usage and cost.
- Errors.
- Trace navigation.

Never display hidden chain-of-thought. Show structured decision records, evidence references, policy results, and observable actions.

### 12.5 Human Approval

Support:

- Pending approval queue.
- Approval details.
- Requested operation.
- Target resource.
- Relevant evidence.
- Approval or rejection.
- Expiration.
- Audit history.

The backend must bind approval to the exact operation and resource version.

### 12.6 Integrations

Support:

- Connector catalog.
- Connector instances.
- Connection status.
- Configuration.
- Credential reference management.
- Allowed operations.
- Test connection.
- Audit history.

Never display stored credentials.

### 12.7 Security and Policies

Support:

- Guardrail configuration.
- Policy catalog.
- Policy versions.
- Validation.
- Activation.
- Policy evaluation history.
- Security events.

### 12.8 Observability

Support:

- Trace explorer.
- Execution timeline.
- Span details.
- Tool-call inspection.
- Model-call inspection.
- Structured decision explanations.
- Audit event explorer.

### 12.9 Evaluation Center

Support:

- Evaluation datasets.
- Evaluation runs.
- Metric comparison.
- Regression results.
- Candidate versions.
- Release gates.
- Human review.

### 12.10 Cost and FinOps

Support:

- Usage dashboards.
- Cost breakdown.
- Execution-level costs.
- Budgets.
- Quotas.
- Alerts.
- Optimization recommendations.
- Reports.

### 12.11 Administration

Support:

- Tenant administration.
- User and role management.
- Platform configuration.
- Feature availability.
- Operational settings.
- Audit access.

## 13. Security Requirements

Frontend security controls include:

- Content Security Policy.
- Secure transport.
- Strict handling of authentication sessions.
- Dependency vulnerability scanning.
- XSS prevention.
- Safe rendering of untrusted agent output.
- Input validation.
- No secrets in browser bundles.
- No sensitive payloads in client-side logs.
- Controlled file uploads.
- Secure download handling.
- Permission-aware navigation.

Agent-generated Markdown, HTML, code, and external content must be treated as untrusted.

Use safe rendering and sanitization where HTML rendering is required.

## 14. Accessibility and Responsiveness

Target WCAG 2.2 AA as the design objective, subject to validation.

Requirements:

- Keyboard navigation.
- Visible focus indicators.
- Accessible form labels.
- Screen-reader support.
- Sufficient contrast.
- Accessible dialogs.
- Non-color status indicators.
- Responsive layouts.
- Accessible charts and tables.

Complex execution timelines and workflow graphs should provide alternative textual representations where practical.

## 15. Performance Requirements

Frontend performance objectives should include:

- Efficient initial loading.
- Lazy loading of feature routes.
- Code splitting.
- Pagination for large datasets.
- Virtualized tables where needed.
- Debounced search.
- Query caching.
- Controlled event subscriptions.
- Efficient graph rendering.
- Limited unnecessary re-renders.

Initial proposed targets:

| Metric | Proposed target |
|---|---|
| Initial application shell | Under 3 seconds on representative enterprise hardware and network |
| Route transition | Under 1 second for typical cached routes |
| Interaction responsiveness | Follow Core Web Vitals guidance |
| Large table rendering | Use pagination or virtualization |
| Event updates | Reflect received events promptly |

These are proposed targets, not measured performance commitments.

## 16. Frontend Testing Strategy

### Unit Tests

Validate:

- Utility functions.
- Data transformations.
- Validation schemas.
- State management.
- Permission display logic.

### Component Tests

Validate:

- Forms.
- Dialogs.
- Tables.
- Status components.
- Loading and error states.
- Feature components.

### Integration Tests

Validate:

- API client behavior.
- Authentication flows.
- Query invalidation.
- Tenant switching.
- SSE reconnection.
- Error handling.

### End-to-End Tests

Critical scenarios:

1. User signs in.
2. User selects an authorized tenant.
3. User creates an agent.
4. User publishes an agent version.
5. User creates a workflow.
6. User starts an execution.
7. User observes execution events.
8. User reviews an approval request.
9. User inspects the execution trace.
10. User views execution cost.
11. User changes tenant and verifies that previous tenant data is not displayed.

Security tests must include unauthorized access attempts, cross-tenant data leakage, and unsafe content rendering.

## 17. Frontend Environment Configuration

Frontend environment variables should contain only non-secret public configuration.

Example:

```text
VITE_API_BASE_URL=/api/v1
VITE_APP_NAME=Agent Harness
VITE_APP_ENVIRONMENT=development
```

Never place private API keys, database credentials, LLM credentials, or connector secrets in Vite environment variables.

Vite variables prefixed with `VITE_` are exposed to the browser bundle.

## 18. Development Standards

Mandatory standards:

- Strict TypeScript configuration.
- ESLint.
- Prettier.
- Consistent naming conventions.
- Feature-based modules.
- Reusable UI components.
- No direct API calls from arbitrary components.
- No duplicated API contracts.
- No secrets in frontend code.
- No business authorization logic enforced only by UI.
- Tests for critical business behavior.
- Consistent loading, error, and empty states.

Recommended scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "typecheck": "tsc -b --pretty",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

## 19. Implementation Roadmap

### Phase 1 — Frontend Foundation

- Initialize React, TypeScript, and Vite.
- Configure Tailwind CSS.
- Integrate shadcn/ui.
- Configure React Router.
- Configure TanStack Query.
- Configure Zustand.
- Configure ESLint and Prettier.
- Establish application shell.
- Define design tokens.

### Phase 2 — Authentication and Tenant Context

- Integrate OIDC.
- Implement application session handling.
- Implement tenant selector.
- Implement permission-aware navigation.
- Establish API client.
- Add error handling.

### Phase 3 — Core Platform Modules

- Dashboard.
- Agent Management.
- Workflow Management.
- Execution Console.
- Human Approval.

### Phase 4 — Operational Modules

- Integrations.
- Observability.
- Security and Policies.
- Administration.

### Phase 5 — Advanced Modules

- Evaluation Center.
- Cost and FinOps.
- Advanced workflow designer.
- Advanced execution visualization.
- Advanced reporting.

### Phase 6 — Production Hardening

- Accessibility validation.
- Security testing.
- Performance testing.
- Browser compatibility.
- End-to-end testing.
- Deployment optimization.

## 20. Definition of Done

The frontend foundation is ready when:

- React and TypeScript are configured.
- Feature-based structure is established.
- Shared design system is available.
- Routing and application shell are implemented.
- Authentication integration is established.
- Tenant context is supported.
- API client is centralized.
- Server and local state are separated.
- Error and loading states are standardized.
- Real-time execution events are supported.
- Critical security requirements are implemented.
- Unit, component, and E2E test infrastructure is operational.
- Production builds and quality checks pass.

## 21. Open Architecture Decisions

| Decision | Status |
|---|---|
| Final visual theme | To define during UI implementation |
| OIDC provider | To select |
| BFF versus browser token architecture | To validate |
| API client generation strategy | To select |
| SSE event retention | Backend architecture decision |
| Frontend error monitoring provider | To select |
| UI component customization strategy | To establish |
| Accessibility validation tooling | To select |
| Deployment and CDN strategy | To define |

---

**Architecture decision:** The Agent Harness frontend will use React, TypeScript, and Vite with a feature-based architecture. Tailwind CSS and shadcn/ui will provide the design system foundation. TanStack Query will manage server state, Zustand will manage local UI state, and SSE will provide real-time execution updates. The frontend will communicate exclusively through governed platform APIs, while all security and authorization decisions remain enforced by the backend.
