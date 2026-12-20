# Agent Harness Frontend Authentication, Authorization & Multi-Tenant Context Implementation

**Document ID:** DOC-133  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Identity and Access Management

---

# 1. Purpose

This document defines the frontend implementation of authentication, authorization, and multi-tenant context management for the Agent Harness platform.

It establishes:

- Authentication architecture.
- OIDC integration.
- Session lifecycle.
- Login and logout flows.
- Access token handling.
- Tenant selection and switching.
- Environment selection.
- Permission-aware navigation.
- Authorization-aware components.
- Session expiration handling.
- Cache isolation.
- Realtime subscription isolation.
- Security and privacy requirements.
- Testing and implementation standards.

The objective is to provide a secure and predictable identity experience while supporting multiple tenants and environments.

# 2. Architectural Principles

The frontend identity architecture must follow these principles:

1. **Backend-authoritative authorization:** frontend permission checks are for presentation only.
2. **Least privilege:** expose only the actions and data appropriate to the current user.
3. **Tenant isolation:** prevent data from one tenant being displayed in another tenant context.
4. **Secure session management:** avoid exposing credentials to JavaScript unnecessarily.
5. **Explicit context:** tenant and environment selection must be visible and unambiguous.
6. **Fail securely:** authentication or context failures must not expose protected resources.
7. **Auditable operations:** privileged actions must be traceable to an authenticated user.
8. **Consistent lifecycle:** logout, session expiry, and tenant switching must clean up relevant client state.

# 3. Identity Architecture

## 3.1 Identity actors

The platform distinguishes the following identities:

| Identity | Responsibility |
|---|---|
| Human user | Interacts with the platform |
| Tenant | Business or organizational security boundary |
| Agent identity | Represents an agent during execution |
| Workload identity | Represents platform services and workers |
| Connector identity | Represents controlled access to external systems |

The frontend primarily manages the human user's interactive session and tenant context.

It does not manage agent, workload, or connector credentials.

## 3.2 Authentication architecture

Recommended initial architecture:

- External or enterprise Identity Provider.
- OpenID Connect (OIDC).
- Backend-for-Frontend (BFF) or equivalent secure session gateway.
- Secure, HttpOnly session cookie.
- Backend session validation.
- Backend authorization using RBAC and ABAC.

```mermaid
flowchart TD
    U[User Browser] --> FE[React Frontend]
    FE --> BFF[Platform BFF / Session API]
    BFF --> IDP[OIDC Identity Provider]
    IDP --> BFF
    BFF --> FE

    FE --> API[Agent Harness API]
    API --> IAM[Identity and Access Service]
    IAM --> POLICY[Policy Decision Point]
    API --> DB[(Platform Database)]

    IAM --> DB
```

The preferred approach is to keep provider tokens outside browser JavaScript and use a secure session cookie.

If a direct SPA-to-OIDC architecture is selected instead, use Authorization Code Flow with PKCE and a carefully reviewed token lifecycle. Do not store long-lived access or refresh tokens in localStorage.

# 4. Authentication Lifecycle

## 4.1 Login flow

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant BFF as Session Gateway
    participant IDP as Identity Provider
    participant API as Platform API

    User->>FE: Open application
    FE->>BFF: Request session
    BFF-->>FE: Unauthenticated
    FE->>BFF: Initiate login
    BFF->>IDP: OIDC authorization request
    IDP-->>User: Authentication
    User->>IDP: Authenticate
    IDP->>BFF: Authorization response
    BFF->>IDP: Validate and exchange response
    IDP-->>BFF: Identity tokens
    BFF->>BFF: Establish application session
    BFF-->>FE: Redirect to application
    FE->>BFF: Retrieve current session
    BFF-->>FE: User and session context
    FE->>API: Load authorized application context
    API-->>FE: Accessible tenants and permissions
```

The application must validate OIDC state, nonce, issuer, audience, signature, and other required protocol parameters at the trusted authentication boundary.

## 4.2 Session endpoint

Recommended endpoint:

```http
GET /api/v1/auth/session
```

Example response:

```json
{
  "authenticated": true,
  "user": {
    "id": "usr_123",
    "display_name": "Platform User",
    "email": "user@example.com"
  },
  "session": {
    "expires_at": "2026-12-19T23:00:00Z"
  }
}
```

This response must not expose access tokens or refresh tokens.

## 4.3 Session states

```typescript
export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "expired"
  | "error";
```

The frontend should not render protected routes until the session state is resolved.

## 4.4 Logout

Logout must:

1. Invoke the backend session termination endpoint.
2. Clear the application session.
3. Cancel pending protected requests.
4. Close realtime connections.
5. Clear sensitive client-side state.
6. Clear tenant-scoped query caches.
7. Navigate to the unauthenticated route.

If the identity provider supports federated logout and the product requires it, the backend should coordinate the provider logout flow.

The frontend must not assume that clearing local UI state terminates the server-side session.

# 5. Frontend Authentication Architecture

Recommended structure:

```text
src/
├── features/
│   └── auth/
│       ├── api/
│       │   └── auth-api.ts
│       ├── components/
│       │   ├── LoginPage.tsx
│       │   └── SessionExpiredDialog.tsx
│       ├── hooks/
│       │   ├── useSession.ts
│       │   └── useLogout.ts
│       ├── types/
│       │   └── auth.types.ts
│       └── index.ts
│
├── lib/
│   └── auth/
│       ├── auth-client.ts
│       ├── auth-events.ts
│       └── auth-errors.ts
│
└── app/
    └── providers/
        └── AuthProvider.tsx
```

Authentication implementation details should remain isolated from business features.

Feature components should consume a stable session interface rather than depending directly on OIDC provider implementation details.

# 6. Authentication Types

```typescript
export interface AuthenticatedUser {
  id: string;
  display_name: string;
  email?: string;
}

export interface UserSession {
  authenticated: boolean;
  user?: AuthenticatedUser;
  expires_at?: string;
}

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}
```

The frontend should only expose the minimum user information needed for the application.

# 7. Tenant Context Architecture

## 7.1 Tenant definition

A tenant represents an organizational security and resource boundary.

Examples:

- Enterprise organization.
- Business unit.
- Customer organization.
- Isolated platform workspace.

A user may have access to multiple tenants.

## 7.2 Tenant context model

```typescript
export interface TenantSummary {
  id: string;
  name: string;
  slug?: string;
}

export interface TenantContext {
  activeTenant: TenantSummary | null;
  availableTenants: TenantSummary[];
  isLoading: boolean;
}
```

Tenant context is application state, not proof of authorization.

The backend must validate tenant membership and permissions on every protected operation.

## 7.3 Tenant discovery

Recommended endpoint:

```http
GET /api/v1/tenants
```

The backend returns only tenants accessible to the authenticated user.

Do not populate tenant options from untrusted browser storage or arbitrary URL parameters.

## 7.4 Active tenant selection

Recommended endpoint:

```http
PUT /api/v1/context/tenant
Content-Type: application/json
```

Example request:

```json
{
  "tenant_id": "tenant_123"
}
```

The backend must validate access before changing the active context.

The endpoint is illustrative; the final session/context contract must be consistent with the selected BFF architecture.

# 8. Tenant Switching Lifecycle

Tenant switching is a security-sensitive context transition.

The frontend must not simply change a tenant ID in a global store while leaving previous tenant data available.

## 8.1 Required sequence

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant Query as Query Cache
    participant RT as Realtime Service
    participant API as Backend API

    User->>FE: Select another tenant
    FE->>RT: Close current subscriptions
    FE->>Query: Cancel in-flight queries
    FE->>FE: Enter context transition state
    FE->>API: Validate and switch tenant
    API-->>FE: New authorized context
    FE->>Query: Remove old tenant-scoped cache
    FE->>FE: Apply new tenant context
    FE->>API: Load new tenant resources
    API-->>FE: Authorized data
    FE->>RT: Open new tenant-scoped subscriptions
    FE-->>User: Display new tenant workspace
```

## 8.2 Isolation requirements

On tenant switch:

- Cancel old tenant requests.
- Close old SSE connections.
- Clear old tenant-sensitive query data.
- Clear selected tenant-specific resources.
- Reset tenant-specific transient state.
- Reload permissions and accessible environments.
- Revalidate the active tenant.
- Prevent stale responses from updating the new tenant UI.

Do not expose the new tenant workspace until its context is validated.

## 8.3 Query cache isolation

Use tenant-aware query keys.

```typescript
export const tenantKeys = {
  all: ["tenant"] as const,

  agents: (tenantId: string) =>
    [...tenantKeys.all, tenantId, "agents"] as const,

  workflows: (tenantId: string) =>
    [...tenantKeys.all, tenantId, "workflows"] as const,

  executions: (tenantId: string) =>
    [...tenantKeys.all, tenantId, "executions"] as const,
};
```

The cache should also be cleared or replaced when the authenticated user changes.

Tenant identifiers in cache keys are organizational context identifiers, not authorization credentials.

# 9. Environment Context

## 9.1 Environment types

```typescript
export type EnvironmentType =
  | "development"
  | "staging"
  | "production";

export interface EnvironmentSummary {
  id: string;
  name: string;
  type: EnvironmentType;
}
```

## 9.2 Environment selection

Recommended endpoint:

```http
GET /api/v1/tenants/{tenant_id}/environments
```

The backend must return only environments accessible to the user.

## 9.3 Environment-specific behavior

Environment context can influence:

- Available workflows.
- Agent versions.
- Integration connections.
- Deployment configuration.
- Execution quotas.
- Policy enforcement.
- Observability filters.

Environment selection must never be interpreted as authorization to perform production operations.

## 9.4 Production environment safeguards

Production operations should use additional controls:

- Explicit environment labeling.
- Clear confirmation for high-impact operations.
- Stronger authorization.
- Approval requirements where policy demands them.
- Audit events.
- Exact operation and resource binding.

A visual warning is not a security control. Backend policy must enforce the restriction.

# 10. Authorization Architecture

## 10.1 RBAC and ABAC

The platform should use both Role-Based Access Control and Attribute-Based Access Control.

RBAC defines broad responsibilities.

ABAC evaluates contextual attributes such as:

- Tenant.
- Environment.
- Project.
- Resource ownership.
- Resource classification.
- Operation.
- User attributes.
- Agent or workload identity.
- Policy context.

## 10.2 Example roles

| Role | Responsibility |
|---|---|
| Platform Administrator | Platform-level administration |
| Tenant Administrator | Tenant configuration and user administration |
| Architect | Agent and workflow design |
| Operator | Execution monitoring and operational actions |
| Approver | Review and approval of protected operations |
| Viewer | Read-only access |

Roles are examples, not a fixed authorization model.

Actual permissions should be assigned through backend-managed policies.

## 10.3 Permission model

Example permission names:

```typescript
export type Permission =
  | "agent:read"
  | "agent:create"
  | "agent:update"
  | "agent:publish"
  | "workflow:read"
  | "workflow:create"
  | "workflow:update"
  | "workflow:publish"
  | "execution:read"
  | "execution:create"
  | "execution:cancel"
  | "approval:read"
  | "approval:decide"
  | "tenant:manage"
  | "policy:manage";
```

The actual permission catalogue must be generated from the backend authorization model or maintained as a validated shared contract.

## 10.4 Permission context

```typescript
export interface AuthorizationContext {
  permissions: Permission[];
  roles: string[];
  tenant_id: string;
}
```

This context supports UI decisions.

It does not grant access to backend resources.

## 10.5 Permission checks

Example:

```typescript
export function hasPermission(
  permissions: Permission[],
  required: Permission,
): boolean {
  return permissions.includes(required);
}
```

For more complex ABAC decisions, the frontend should consume an explicit backend capability or authorization result rather than trying to reproduce policy logic locally.

# 11. Permission-Aware Navigation

Navigation items should be filtered according to the current authorization context.

Example:

```typescript
interface NavigationItem {
  label: string;
  path: string;
  requiredPermission?: Permission;
}

export const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    path: "/app/dashboard",
  },
  {
    label: "Agents",
    path: "/app/agents",
    requiredPermission: "agent:read",
  },
  {
    label: "Workflows",
    path: "/app/workflows",
    requiredPermission: "workflow:read",
  },
  {
    label: "Executions",
    path: "/app/executions",
    requiredPermission: "execution:read",
  },
  {
    label: "Approvals",
    path: "/app/approvals",
    requiredPermission: "approval:read",
  },
];
```

The navigation layer should hide irrelevant destinations.

Direct navigation must still be protected by route-level checks and backend authorization.

# 12. Permission-Aware Components

Provide a reusable component:

```tsx
interface CanProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function Can({
  permission,
  children,
  fallback = null,
}: CanProps) {
  const { permissions } = useAuthorization();

  return hasPermission(permissions, permission)
    ? <>{children}</>
    : <>{fallback}</>;
}
```

Usage:

```tsx
<Can permission="agent:create">
  <CreateAgentButton />
</Can>
```

For sensitive actions, backend authorization must be evaluated at execution time, even if the UI displayed the action as available moments earlier.

# 13. Session Expiration and Recovery

## 13.1 Session expiration detection

The frontend should detect:

- Explicit session expiry.
- Unauthorized API responses.
- Failed session refresh.
- Revoked sessions.
- Authentication provider errors.

## 13.2 Recovery flow

```mermaid
flowchart TD
    A[API Request] --> B{Session Valid?}
    B -->|Yes| C[Continue]
    B -->|No| D[Stop Protected Requests]
    D --> E[Close Realtime Connections]
    E --> F[Clear Sensitive Client State]
    F --> G[Attempt Approved Session Recovery]
    G --> H{Recovery Successful?}
    H -->|Yes| I[Reload Session and Context]
    H -->|No| J[Redirect to Login]
```

Do not automatically replay non-idempotent mutations after authentication recovery.

The frontend must reconcile the outcome of a sensitive operation before considering another submission.

## 13.3 Session expiration UX

Provide:

- Clear explanation that the session expired.
- A login recovery action.
- Preservation of non-sensitive unsaved form data only where safe.
- Explicit warning when a sensitive operation outcome is unknown.

Never store sensitive form content merely to preserve it through logout.

# 14. API Integration

Authentication-related API methods should be isolated.

```typescript
export const authApi = {
  getSession: () =>
    apiClient.get<UserSession>("/auth/session"),

  logout: () =>
    apiClient.post<void>("/auth/logout"),

  getTenants: () =>
    apiClient.get<TenantSummary[]>("/tenants"),

  getEnvironments: (tenantId: string) =>
    apiClient.get<EnvironmentSummary[]>(
      `/tenants/${tenantId}/environments`,
    ),

  switchTenant: (tenantId: string) =>
    apiClient.put("/context/tenant", {
      tenant_id: tenantId,
    }),
};
```

The endpoint definitions are illustrative and must be aligned with the approved backend OpenAPI contract.

# 15. Frontend Context Architecture

Recommended providers:

```text
AppProviders
├── QueryProvider
├── AuthProvider
├── TenantProvider
├── EnvironmentProvider
├── AuthorizationProvider
└── ThemeProvider
```

Avoid unnecessary independent providers when their state can be composed into a smaller context boundary.

The lifecycle dependencies should be explicit:

```text
Authentication
    |
    v
Tenant Context
    |
    v
Environment Context
    |
    v
Authorization and Feature Access
```

Authorization must be refreshed whenever relevant identity or context attributes change.

# 16. Security Requirements

## 16.1 Browser session security

- Prefer Secure, HttpOnly, SameSite cookies for BFF-managed sessions.
- Apply CSRF protection to state-changing requests.
- Use TLS.
- Avoid storing long-lived tokens in localStorage.
- Avoid exposing provider credentials to application components.
- Use short, controlled session lifetimes.
- Support server-side session revocation.

## 16.2 Tenant security

- Derive tenant identity from trusted server-side context.
- Enforce object-level authorization.
- Isolate query caches.
- Isolate realtime connections.
- Prevent cross-tenant resource references.
- Audit tenant context changes.
- Never trust browser-selected tenant IDs as proof of membership.

## 16.3 Authorization security

- Default deny.
- Least privilege.
- Backend enforcement.
- Revalidation before sensitive operations.
- Separation of duties for high-risk approvals.
- No reliance on hidden or disabled UI controls.

## 16.4 Sensitive data

The frontend must not persist:

- Access tokens.
- Refresh tokens.
- Connector credentials.
- API secrets.
- Unredacted sensitive trace payloads.
- Sensitive approval artifacts beyond authorized access and required lifecycle.

# 17. Audit and Telemetry

The platform should record relevant security events:

- Successful authentication.
- Failed authentication where available.
- Logout.
- Session revocation.
- Tenant switch.
- Environment switch.
- Permission-denied operation.
- Privileged operation attempt.
- Approval decision.
- Administrative configuration change.

Audit events must be generated by trusted backend services.

Frontend telemetry can provide supplementary UX information but must not be the authoritative audit record.

# 18. Testing Strategy

## 18.1 Authentication tests

- Unauthenticated user is redirected.
- Authenticated user can access permitted routes.
- Session expiry is handled.
- Logout clears protected state.
- Revoked session prevents protected access.
- Authentication errors do not expose sensitive details.

## 18.2 Tenant isolation tests

- User sees only accessible tenants.
- Tenant switching clears previous tenant cache.
- Old requests cannot populate new tenant views.
- Old SSE subscriptions are closed.
- Cross-tenant resource IDs are rejected by backend.
- Tenant switching reloads authorization context.

## 18.3 Authorization tests

- Navigation reflects permission context.
- Restricted components are not rendered.
- Direct navigation is handled safely.
- Backend rejects unauthorized operations.
- Stale permission state cannot authorize a mutation.

## 18.4 Environment tests

- User sees only authorized environments.
- Production environment is clearly identified.
- Environment switching updates data context.
- Production restrictions are enforced by backend policy.

# 19. Implementation Roadmap

| Step | Deliverable |
|---|---|
| IAM-FE-01 | Define authentication integration contract |
| IAM-FE-02 | Implement session API adapter |
| IAM-FE-03 | Implement AuthProvider |
| IAM-FE-04 | Implement login and logout |
| IAM-FE-05 | Implement protected routing |
| IAM-FE-06 | Implement tenant discovery |
| IAM-FE-07 | Implement tenant selector |
| IAM-FE-08 | Implement tenant switching lifecycle |
| IAM-FE-09 | Implement environment selection |
| IAM-FE-10 | Implement authorization context |
| IAM-FE-11 | Implement permission-aware navigation |
| IAM-FE-12 | Implement permission-aware components |
| IAM-FE-13 | Implement session expiry recovery |
| IAM-FE-14 | Implement security and isolation tests |

# 20. Definition of Done

The implementation is complete when:

- OIDC integration follows the approved architecture.
- Browser session handling is secure.
- Login and logout work correctly.
- Protected routes require a valid session.
- Tenant discovery is backend-authorized.
- Tenant switching cleans up previous context.
- Query cache isolation is verified.
- Realtime subscriptions are tenant-scoped.
- Environment context is explicit.
- Navigation and components respect current permission context.
- Backend authorization remains authoritative.
- Session expiry and recovery are tested.
- Security and cross-tenant isolation tests pass.
- Audit events are generated by backend services.

# 21. Open Architecture Decisions

1. Final BFF versus direct SPA OIDC integration.
2. Identity provider and supported federation protocols.
3. Session duration and inactivity timeout.
4. Session refresh and revocation strategy.
5. Whether tenant context is session-bound or request-scoped.
6. Whether environment context is session-bound or request-scoped.
7. Permission discovery API format.
8. Whether frontend capabilities are returned as a separate API resource.
9. Whether tenant switching requires additional authentication for selected operations.
10. Whether privileged production operations require step-up authentication.

# 22. Final Architecture Decision

The Agent Harness frontend will use OIDC-backed authentication, a secure session architecture, and explicit tenant and environment context.

The frontend will provide permission-aware navigation and components, but backend services remain responsible for authorization and policy enforcement.

Tenant switching is treated as a controlled security-context transition, requiring cleanup of old cached data, in-flight requests, and realtime connections.

This design supports multi-tenant enterprise use while preserving the platform's security boundaries and operational integrity.
