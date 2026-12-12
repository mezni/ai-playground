# Frontend Architecture

**Document:** `docs/ux-ui/frontend-architecture.md`  
**Project:** Wasl  
**Status:** Proposed  
**Architecture style:** Feature-oriented React application  
**Frontend stack:** React, TypeScript, Vite, MUI

---

## 1. Purpose

This document defines the technical architecture of the Wasl frontend application.

It establishes the structural and implementation standards developers must follow when building the frontend.

The objectives are to:

- Organize frontend code around business capabilities.
- Separate presentation, application logic, and infrastructure concerns.
- Establish clear feature boundaries.
- Minimize unnecessary coupling.
- Standardize API communication.
- Define state ownership.
- Support incremental development.
- Improve testability and maintainability.
- Keep the frontend aligned with the backend's DDD bounded contexts.

This document complements:

- `development-rules.md`
- `design-system.md`
- `information-architecture.md`
- `screen-specifications.md`
- `component-library.md`
- `design-patterns.md`
- `accessibility-and-responsive-design.md`
- `design-review-checklist.md`
- `implementation-roadmap.md`

## 2. Architectural Principles

The frontend must follow these principles.

| Principle | Description |
|---|---|
| Feature-oriented architecture | Organize code around business capabilities. |
| Separation of concerns | Separate UI, application logic, and API communication. |
| Explicit ownership | Every component and module has a clear owner. |
| Low coupling | Features communicate through explicit contracts. |
| High cohesion | Related functionality stays together. |
| Reusability | Shared components are independent of individual features. |
| Type safety | Use TypeScript for application contracts and data structures. |
| Server-state ownership | Server data is managed through TanStack Query. |
| Predictability | Follow consistent patterns for navigation, forms, and mutations. |
| Testability | Design modules so their behavior can be tested independently. |

## 3. High-Level Architecture

The Wasl frontend is a feature-oriented React application.

It communicates with the FastAPI backend through versioned REST APIs.

```mermaid
flowchart TD
    U["User"] --> APP["React Application"]

    APP --> ROUTER["Routing Layer"]
    ROUTER --> LAYOUT["Application Layout"]
    LAYOUT --> FEATURES["Feature Modules"]

    FEATURES --> SHARED["Shared UI Components"]
    FEATURES --> APPLOGIC["Feature Application Logic"]

    APPLOGIC --> QUERIES["TanStack Query"]
    QUERIES --> API["API Client"]

    API --> BACKEND["FastAPI Backend"]

    APP --> CLIENTSTATE["Client State - Zustand"]
    APP --> LOCALSTATE["Local React State"]

    BACKEND --> DB["PostgreSQL"]
```

### Architectural responsibilities

| Layer | Responsibility |
|---|---|
| Application | Bootstrap, providers, configuration. |
| Routing | Route definitions, protected routes, navigation. |
| Layout | Application shell and page composition. |
| Features | Business-capability-specific frontend functionality. |
| Shared | Reusable UI, utilities, hooks, and infrastructure. |
| State management | Server state and shared client state. |
| API infrastructure | HTTP communication and error handling. |

## 4. Frontend and Backend Alignment

The frontend should reflect the backend's business capabilities without duplicating backend domain logic.

Wasl's frontend feature modules correspond broadly to backend bounded contexts.

| Frontend feature | Backend bounded context |
|---|---|
| Identity | Identity and Access Management |
| Projects | Project Management |
| Requirements | Requirements Management |
| Assessment | Architecture Assessment |
| Rules | Rules Engine |
| Recommendations | Architecture Recommendations |
| Architecture | Architecture Design |
| Security | Security Assessment |
| Governance | Governance and Compliance |
| Costing | Cost Estimation |
| Diagrams | Diagram Generation |
| Documents | Document Generation |
| Artifacts | Artifact Management |
| Reviews | Review and Approval |
| Administration | Administration and Catalog Management |

### Important boundary rule

Frontend modules may represent multiple backend bounded contexts or combine information from several contexts for presentation.

However:

- The frontend must not become the source of business rules.
- The frontend must not duplicate authoritative backend calculations.
- The frontend must not directly access the database.
- Backend APIs remain responsible for authorization and domain invariants.
- Cross-feature data must be accessed through explicit APIs and typed contracts.

## 5. Recommended Folder Structure

Use a feature-oriented structure with separate application, shared, and feature modules.

```text
frontend/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── providers/
│   │   │   ├── AppProviders.tsx
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── AuthProvider.tsx
│   │   │
│   │   ├── router/
│   │   │   ├── AppRouter.tsx
│   │   │   ├── routes.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   │
│   │   └── config/
│   │       └── environment.ts
│   │
│   ├── layouts/
│   │   ├── AppLayout/
│   │   ├── PublicLayout/
│   │   └── ProjectLayout/
│   │
│   ├── features/
│   │   ├── identity/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── requirements/
│   │   ├── assessment/
│   │   ├── rules/
│   │   ├── recommendations/
│   │   ├── architecture/
│   │   ├── security/
│   │   ├── governance/
│   │   ├── costing/
│   │   ├── diagrams/
│   │   ├── documents/
│   │   ├── artifacts/
│   │   ├── reviews/
│   │   └── administration/
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   ├── utilities/
│   │   ├── types/
│   │   ├── constants/
│   │   └── errors/
│   │
│   ├── stores/
│   │
│   ├── styles/
│   │
│   └── main.tsx
│
├── tests/
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 6. Feature Module Structure

Every substantial feature should follow a consistent structure.

Example: Projects.

```text
features/
└── projects/
    ├── api/
    │   ├── project-api.ts
    │   └── project-queries.ts
    │
    ├── components/
    │   ├── ProjectCard.tsx
    │   ├── ProjectForm.tsx
    │   ├── ProjectFilters.tsx
    │   └── ProjectStatusBadge.tsx
    │
    ├── hooks/
    │   ├── useProjects.ts
    │   ├── useProject.ts
    │   └── useCreateProject.ts
    │
    ├── pages/
    │   ├── ProjectsPage.tsx
    │   ├── CreateProjectPage.tsx
    │   └── ProjectOverviewPage.tsx
    │
    ├── schemas/
    │   └── project-schema.ts
    │
    ├── types/
    │   └── project-types.ts
    │
    ├── utilities/
    │
    └── index.ts
```

### Responsibilities

| Folder | Responsibility |
|---|---|
| `api/` | API functions and query key definitions. |
| `components/` | Feature-specific UI components. |
| `hooks/` | Reusable feature hooks. |
| `pages/` | Route-level screens. |
| `schemas/` | Zod validation schemas. |
| `types/` | Feature-specific TypeScript types. |
| `utilities/` | Feature-specific helper functions. |
| `index.ts` | Public feature exports. |

Small features may use a simpler structure. Do not create empty folders merely to satisfy a template.

## 7. Dependency Rules

Frontend dependencies must follow a controlled direction.

```mermaid
flowchart TD
    PAGE["Pages"] --> COMPONENTS["Feature Components"]
    PAGE --> HOOKS["Feature Hooks"]

    COMPONENTS --> SHARED["Shared Components"]
    HOOKS --> API["Feature API"]
    HOOKS --> SHAREDHOOKS["Shared Hooks"]

    API --> CLIENT["Shared API Client"]

    SHAREDHOOKS --> CLIENT

    SHARED --> MUI["MUI"]
    CLIENT --> HTTP["HTTP Layer"]
```

### Rules

1. Application modules may import feature public APIs.
2. Features may import shared modules.
3. Features must not directly import another feature's internal implementation.
4. Shared modules must not depend on feature modules.
5. Feature components must not directly perform arbitrary HTTP requests.
6. Pages should coordinate features, not contain large amounts of business logic.
7. Application bootstrap must not contain feature-specific business behavior.

### Cross-feature communication

If a feature needs information from another feature:

- Prefer a backend API designed for the use case.
- Reuse a shared, stable type where appropriate.
- Use a feature's public exports for supported functionality.
- Avoid importing private components or hooks.
- Avoid creating circular dependencies.

For example, the architecture feature can display project requirements using a supported requirements API contract without importing internal requirement page components.

## 8. Application Bootstrap and Providers

All global providers should be registered centrally.

### Provider structure

```tsx
function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          {children}
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
```

The actual implementation should also include the appropriate MUI theme and CSS baseline.

### Responsibilities

| Provider | Responsibility |
|---|---|
| ThemeProvider | MUI theme and design tokens. |
| QueryProvider | TanStack Query client. |
| AuthProvider | Authentication and current-user state. |
| NotificationProvider | Global feedback messages. |
| RouterProvider | Application routing. |

Do not introduce a provider for every individual feature.

## 9. Routing Architecture

Use React Router with centralized route definitions.

### Route organization

```text
routes
├── Public Routes
│   ├── /login
│   ├── /register
│   └── /password-recovery
│
├── Application Routes
│   ├── /dashboard
│   ├── /projects
│   ├── /profile
│   └── /administration
│
└── Project Routes
    └── /projects/:projectId
        ├── /overview
        ├── /discovery/business-context
        ├── /requirements
        ├── /assessment
        ├── /architecture
        ├── /recommendations
        ├── /security
        ├── /governance
        ├── /costing
        ├── /diagrams
        ├── /documents
        ├── /artifacts
        └── /reviews
```

### Example

```tsx
<Route element={<ProtectedRoute />}>
  <Route element={<AppLayout />}>
    <Route path="/dashboard" element={<DashboardPage />} />

    <Route path="/projects" element={<ProjectsPage />} />

    <Route
      path="/projects/:projectId"
      element={<ProjectLayout />}
    >
      <Route
        path="overview"
        element={<ProjectOverviewPage />}
      />

      <Route
        path="requirements"
        element={<RequirementsPage />}
      />

      <Route
        path="architecture"
        element={<ArchitecturePage />}
      />
    </Route>
  </Route>
</Route>
```

This is an illustrative route structure. Implement all routes using the centralized route configuration.

### Routing rules

- Use stable resource identifiers.
- Keep route names predictable.
- Protect authenticated routes.
- Validate authorization through backend APIs.
- Provide not-found and forbidden pages.
- Support direct navigation to project resources.
- Avoid deeply nested route definitions when they reduce readability.
- Lazy-load large feature modules where useful.

## 10. State Management Architecture

Use different state-management mechanisms for different kinds of state.

Do not place all application state into Zustand.

### State ownership

| State type | Owner | Technology |
|---|---|---|
| Server data | Query cache | TanStack Query |
| Authentication session state | Authentication layer | React context or dedicated auth hooks |
| Form state | Individual form | React Hook Form |
| Component state | Component | React `useState` |
| Shared UI state | Application or feature | Zustand, when justified |
| URL state | Router | URL parameters and search parameters |
| Editor state | Artifact or diagram editor | Local state or dedicated editor store |

### 10.1 Server state

Examples:

- Projects.
- Requirements.
- Recommendations.
- Architecture decisions.
- Security controls.
- Artifacts.
- Artifact versions.

Use TanStack Query.

### 10.2 Client state

Examples:

- Sidebar collapsed state.
- Global UI preferences.
- Active workspace panel.
- Temporary cross-component selections.

Use Zustand only when multiple unrelated components genuinely need the same client-side state.

### 10.3 Form state

Use React Hook Form.

Avoid maintaining duplicate form state in React state or Zustand.

### 10.4 URL state

Use URL parameters for state that users should be able to bookmark or share.

Examples:

- Project ID.
- Selected artifact ID.
- Search query.
- List filters.
- Pagination.
- Selected tab, where appropriate.

## 11. API Communication Architecture

All HTTP communication must go through a centralized API client.

### Structure

```text
shared/
└── api/
    ├── api-client.ts
    ├── api-error.ts
    ├── api-types.ts
    └── query-client.ts
```

### API client responsibilities

- Base URL configuration.
- Credentials handling.
- CSRF handling.
- Request and response processing.
- Standardized error handling.
- Request correlation headers where required.
- Consistent timeout policy.
- Content-type handling.

### Example

```tsx
import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
```

The authentication implementation must follow the backend's server-managed session design.

Session credentials must not be copied into JavaScript-accessible storage.

### API versioning

Use the backend's versioned API base path:

```text
/api/v1
```

The base URL and version prefix should be configured centrally rather than repeated in individual feature modules.

### API function example

```tsx
export async function getProject(projectId: string) {
  const response = await apiClient.get(
    `/projects/${projectId}`
  );

  return response.data;
}
```

### Rules

- Do not call `fetch` or Axios directly inside UI components.
- Keep API functions focused on HTTP communication.
- Use typed request and response contracts.
- Use centralized error normalization.
- Keep query keys stable.
- Invalidate affected queries after mutations.
- Respect backend concurrency and versioning behavior.

## 12. TypeScript Contract Architecture

Separate frontend types by responsibility.

### Type categories

| Type | Purpose |
|---|---|
| API types | Request and response contracts. |
| Domain-facing types | Frontend representations of business concepts. |
| Form types | Form input and validation structures. |
| UI types | Component-specific properties. |
| Shared types | Stable types used by multiple features. |

### Example

```tsx
export type ProjectCategory =
  | "traditional_solution"
  | "ai_enhancement"
  | "ai_solution"
  | "agentic_ai";

export type ProjectStatus =
  | "draft"
  | "active"
  | "on_hold"
  | "completed"
  | "archived";

export interface Project {
  id: string;
  name: string;
  description?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  ownerId: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}
```

### Rules

- Avoid unnecessary use of `any`.
- Prefer explicit API contracts.
- Avoid duplicating shared types across features.
- Do not treat frontend types as backend validation.
- Handle nullable API fields explicitly.
- Use discriminated unions for complex states.
- Validate external data at runtime when appropriate.

## 13. Error Handling Architecture

Use a centralized API error model.

### Suggested structure

```text
shared/
├── errors/
│   ├── AppError.ts
│   ├── ApiError.ts
│   ├── ErrorBoundary.tsx
│   └── error-mapper.ts
│
└── components/
    └── ErrorState/
```

### Error flow

```mermaid
flowchart TD
    API["API Request"] --> RESPONSE["HTTP Response"]

    RESPONSE --> SUCCESS{"Successful?"}

    SUCCESS -->|Yes| DATA["Return Data"]

    SUCCESS -->|No| NORMALIZE["Normalize API Error"]

    NORMALIZE --> MAP["Map Error Code"]

    MAP --> UI["Display Appropriate UI"]

    UI --> RECOVERY["Retry or User Action"]
```

### Rules

- Handle validation errors at field level.
- Handle authorization errors consistently.
- Handle conflicts explicitly.
- Handle network errors separately from server errors.
- Do not expose stack traces.
- Provide recovery actions when appropriate.
- Use an Error Boundary for unexpected React rendering failures.

## 14. Authentication Architecture

Authentication uses server-managed opaque sessions.

The backend is authoritative for authentication and authorization.

### Authentication flow

```mermaid
sequenceDiagram
    actor User
    participant UI as React Application
    participant API as FastAPI
    participant Session as Session Store

    User->>UI: Submit login credentials
    UI->>API: POST /api/v1/auth/login
    API->>Session: Create session
    Session-->>API: Session created
    API-->>UI: Set secure session cookie
    UI->>API: GET /api/v1/auth/me
    API-->>UI: Current user and permissions
    UI-->>User: Display application
```

### Rules

- Use Secure, HttpOnly, SameSite cookies as specified by the authentication design.
- Implement CSRF protection for applicable state-changing requests.
- Do not store session identifiers in local storage.
- Do not assume a user is authenticated based only on client state.
- Refresh the current-user state through the backend.
- Handle session expiration.
- Clear relevant client state after logout.
- Enforce permissions on the backend.

## 15. Forms and Validation Architecture

Use:

- React Hook Form for form state.
- Zod for validation schemas.
- MUI for form controls.

### Structure

```text
features/projects/
├── schemas/
│   └── project-schema.ts
├── components/
│   └── ProjectForm.tsx
└── pages/
    └── CreateProjectPage.tsx
```

### Responsibilities

| Element | Responsibility |
|---|---|
| Schema | Validate input structure. |
| Form component | Display and manage fields. |
| Page | Coordinate form submission and navigation. |
| API function | Send request to backend. |
| Mutation hook | Manage server operation and cache updates. |

Keep business invariants on the backend.

## 16. Shared Component Architecture

Shared components must be independent of specific business features.

### Shared components

```text
shared/components/
├── AppButton/
├── PageHeader/
├── StatusBadge/
├── DataTable/
├── SearchInput/
├── FilterBar/
├── EmptyState/
├── LoadingState/
├── ErrorState/
├── ConfirmDialog/
├── UnsavedChangesDialog/
└── FormField/
```

### Feature components

```text
features/
├── projects/components/
├── requirements/components/
├── recommendations/components/
├── artifacts/components/
└── diagrams/components/
```

### Rules

A component belongs in `shared` when:

- It has a reusable responsibility.
- It does not depend on one feature's internal domain logic.
- Its API is stable enough for reuse.

A component belongs in a feature when:

- It represents a feature-specific business concept.
- It depends on feature-specific data.
- It implements feature-specific interactions.

Do not move every component into shared simply because it could theoretically be reused.

## 17. Artifact Editor Architecture

Artifact editing requires explicit state ownership because Wasl must protect user changes.

### Editor responsibilities

- Load the current artifact version.
- Maintain the current editing buffer.
- Track dirty state.
- Save changes through the backend.
- Handle concurrent modifications.
- Preserve local content after recoverable failures.
- Display source references and version information.

### State model

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Clean
    Clean --> Dirty: User edits
    Dirty --> Saving: Save
    Saving --> Clean: Save succeeds
    Saving --> Dirty: Save fails
    Clean --> Conflict: Server version changes
    Dirty --> Conflict: Concurrent modification
    Conflict --> Dirty: Reconcile changes
    Conflict --> Clean: Reload latest version
```

### Rules

- Keep editor content separate from server cache until saved.
- Do not automatically replace a dirty editing buffer with refreshed server data.
- Use backend version identifiers or optimistic concurrency tokens.
- Preserve local content on version conflict.
- Provide explicit reconciliation.
- Save new artifact versions according to backend lifecycle rules.

## 18. Diagram Editor Architecture

The diagram feature uses Mermaid source as the editable representation.

### Responsibilities

```text
features/diagrams/
├── api/
├── components/
│   ├── DiagramEditor.tsx
│   ├── DiagramPreview.tsx
│   ├── DiagramToolbar.tsx
│   └── DiagramValidation.tsx
├── hooks/
├── pages/
├── schemas/
└── types/
```

### Rules

- Separate Mermaid source from rendered preview.
- Keep editor state explicit.
- Validate source before rendering or exporting.
- Preserve invalid source.
- Handle rendering failures gracefully.
- Do not silently modify user-authored Mermaid code.
- Save changes through artifact lifecycle rules.

## 19. Performance Architecture

Optimize performance without introducing unnecessary complexity.

### Required practices

- Lazy-load large feature modules.
- Avoid unnecessary component re-renders.
- Use stable query keys.
- Configure appropriate query caching.
- Paginate large datasets on the server.
- Avoid loading entire artifact histories unnecessarily.
- Use memoization when profiling identifies a need.
- Keep large diagram and editor dependencies out of unrelated application bundles.

### Suggested monitoring indicators

- Initial application load time.
- Route transition time.
- API request duration.
- Large table rendering performance.
- Diagram rendering performance.
- Editor responsiveness.

Performance targets should be defined and validated during implementation.

## 20. Security Architecture

Frontend security is part of the application architecture.

### Requirements

- Session cookies must follow the authentication design.
- CSRF protection must be implemented.
- Backend authorization must remain authoritative.
- User-provided content must be rendered safely.
- Markdown rendering must prevent unsafe HTML execution.
- Avoid exposing secrets in frontend environment variables.
- Never include private API credentials in the browser bundle.
- Avoid sensitive information in browser logs.
- Validate external links and URLs where applicable.
- Handle authentication expiration safely.

Frontend environment variables must contain only values intended to be public.

## 21. Testing Architecture

Tests should be organized around features and shared modules.

### Suggested structure

```text
src/
├── features/
│   └── projects/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── __tests__/
│
└── shared/
    └── components/
        └── __tests__/

tests/
├── integration/
└── e2e/
```

### Testing responsibilities

| Test type | Purpose |
|---|---|
| Unit | Utilities, schemas, transformations. |
| Component | UI interactions and rendering. |
| Hook | Query and mutation behavior. |
| Integration | API and feature interactions. |
| E2E | Complete user workflows. |
| Accessibility | Keyboard and accessibility checks. |

### Critical E2E workflows

1. Register and authenticate.
2. Create a project.
3. Add requirements.
4. Complete an assessment.
5. Review architecture recommendations.
6. Create architecture decisions.
7. Generate diagrams and documents.
8. Edit an artifact.
9. Generate a regeneration proposal.
10. Accept or reject a proposal.
11. Complete architecture review and approval.

## 22. Architecture Governance Rules

The following rules apply to all frontend contributions.

| Rule | Requirement |
|---|---|
| Feature ownership | Feature code stays within its feature module. |
| Shared dependencies | Shared modules cannot import features. |
| API access | UI components cannot make arbitrary HTTP requests. |
| State ownership | Server state belongs to TanStack Query. |
| Form ownership | Forms use React Hook Form. |
| Validation | Use Zod for appropriate runtime validation. |
| Authentication | Use the server-managed session design. |
| Authorization | Backend remains authoritative. |
| Artifact editing | Preserve user content and version history. |
| Regeneration | Require explicit proposal acceptance. |
| Styling | Use the centralized design system. |
| Testing | Add tests for relevant feature behavior. |

Exceptions must be documented with a reason and an agreed alternative.

## 23. Definition of Done

The frontend architecture is considered established when:

- The application structure is implemented.
- Feature boundaries are documented.
- Shared modules are implemented.
- Routing is centralized.
- Providers are configured.
- API communication is centralized.
- Authentication follows the approved design.
- State ownership is clear.
- Error handling is standardized.
- Testing conventions are established.
- Architecture dependency rules are enforced or reviewed.
- A representative feature demonstrates the patterns.

---

**Final principle:** The Wasl frontend must remain a maintainable, feature-oriented application. Each feature should own its presentation and application behavior while relying on shared infrastructure and authoritative backend business rules.
