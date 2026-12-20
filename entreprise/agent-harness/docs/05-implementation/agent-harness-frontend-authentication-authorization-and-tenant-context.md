# Agent Harness Frontend Authentication, Authorization & Tenant Context Implementation

**Document ID:** DOC-107  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Security

---

# 1. Purpose

This document defines how the Agent Harness frontend implements authentication, authorization, session management, and tenant context.

It establishes:

- Identity provider integration.
- OIDC authentication.
- Login and logout flows.
- Session lifecycle.
- Token and cookie handling.
- Protected routes.
- Permission-aware navigation.
- Role and permission management.
- Tenant selection and switching.
- Tenant-scoped data isolation.
- API authentication.
- Real-time connection security.
- Access-denied behavior.
- Security event handling.
- Testing and implementation standards.

The objective is to ensure that the frontend provides a secure and consistent user experience while relying on backend services for authoritative security enforcement.

# 2. Security Principles

The frontend security architecture must follow these principles:

1. Authentication must use a trusted identity provider.
2. OIDC is the preferred authentication protocol.
3. The backend owns authorization decisions.
4. Frontend permissions are used for presentation and usability.
5. Tenant context must be explicitly managed.
6. No tenant data may remain visible after switching tenants.
7. Tokens and secrets must not be exposed unnecessarily.
8. Authentication failures must be handled consistently.
9. Access must be denied by default.
10. Sensitive actions must require explicit authorization.
11. Session expiration must be handled gracefully.
12. Real-time subscriptions must follow the same authorization boundaries as API requests.

# 3. Authentication Architecture

## 3.1 Recommended approach

Use OpenID Connect (OIDC) with an enterprise identity provider.

Potential providers include:

- Microsoft Entra ID.
- Keycloak.
- Okta.
- Auth0.
- Other enterprise OIDC-compatible providers.

The platform must not depend on a specific identity provider.

## 3.2 Authentication flow

Recommended architecture:

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React Frontend
    participant IDP as Identity Provider
    participant BE as FastAPI Backend

    U->>FE: Open Agent Harness
    FE->>BE: Check session
    BE-->>FE: Unauthenticated
    FE->>IDP: Redirect to OIDC login
    U->>IDP: Authenticate
    IDP-->>FE: Authorization response
    FE->>BE: Complete authentication flow
    BE->>IDP: Validate authorization response
    IDP-->>BE: Valid identity
    BE-->>FE: Establish application session
    FE->>BE: Load user and tenant context
    BE-->>FE: Authorized application context
    FE-->>U: Display application
```

The exact implementation depends on the selected OIDC deployment model.

## 3.3 Preferred session architecture

For enterprise deployments, prefer a Backend-for-Frontend (BFF) pattern where practical.

The BFF:

- Handles OIDC authorization code flow.
- Validates identity provider responses.
- Manages server-side token storage where needed.
- Issues a secure application session cookie.
- Proxies authenticated API requests.
- Keeps provider access and refresh tokens out of browser JavaScript.

If a direct browser OIDC client is selected instead, use authorization code flow with PKCE and a carefully designed token lifecycle.

Do not store long-lived access tokens or refresh tokens in local storage.

# 4. Authentication Module Structure

Recommended frontend structure:

```text
frontend/src/features/auth/
├── api/
│   └── auth-api.ts
├── components/
│   ├── login-form.tsx
│   ├── login-button.tsx
│   └── session-expired-dialog.tsx
├── hooks/
│   ├── use-auth.ts
│   ├── use-session.ts
│   └── use-current-user.ts
├── providers/
│   └── auth-provider.tsx
├── pages/
│   ├── login-page.tsx
│   ├── callback-page.tsx
│   └── logout-page.tsx
├── types/
│   └── auth.types.ts
└── utils/
    └── auth-utils.ts
```

# 5. Authentication State Model

The frontend must distinguish authentication lifecycle states.

```typescript
type AuthenticationStatus =
  | "initializing"
  | "authenticated"
  | "unauthenticated"
  | "refreshing"
  | "expired"
  | "error";
```

## 5.1 State definitions

| State | Meaning | UI behavior |
|---|---|---|
| Initializing | Session is being checked | Show loading |
| Authenticated | Valid session | Load application |
| Unauthenticated | No valid session | Show login |
| Refreshing | Session renewal in progress | Preserve appropriate UI |
| Expired | Session is no longer valid | Require authentication |
| Error | Authentication service unavailable | Show recoverable error |

Do not render protected tenant information while authentication is unresolved.

# 6. User Identity Context

After authentication, load the application user context.

Recommended structure:

```typescript
interface CurrentUser {
  id: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  status: "active" | "suspended";
  tenantMemberships: TenantMembership[];
}

interface TenantMembership {
  tenantId: string;
  tenantName: string;
  roles: string[];
  permissions: string[];
}
```

This is a frontend representation of backend-provided information.

It must not be treated as an authoritative authorization decision.

The backend must verify the user's current membership and permissions for every protected operation.

# 7. Protected Routes

Use React Router route guards to improve navigation behavior.

## 7.1 Route categories

| Route type | Authentication | Authorization |
|---|---|---|
| Public | Not required | Not applicable |
| Authenticated | Required | Basic access |
| Tenant-scoped | Required | Tenant membership |
| Permission-protected | Required | Specific permission |
| Administrative | Required | Administrative permission |

## 7.2 Route configuration

Example:

```tsx
const routes = [
  {
    path: "/dashboard",
    element: <ProtectedRoute />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
    ],
  },
  {
    path: "/agents",
    element: <PermissionRoute permission="agent.read" />,
    children: [
      {
        index: true,
        element: <AgentListPage />,
      },
    ],
  },
];
```

The route guard improves user experience but does not replace API authorization.

## 7.3 Unauthorized navigation

If a user attempts to access an unauthorized route:

- Display an access-denied page.
- Avoid rendering sensitive resource data.
- Provide navigation to an authorized destination.
- Do not reveal whether inaccessible resources exist unless permitted.

# 8. Permission-Aware UI

The frontend must support permission-aware components.

Examples:

- Show Create Agent only when the user can create agents.
- Show Edit only when the user can update the resource.
- Show Publish only when the user can publish.
- Show Approve only when the user can approve the relevant operation.
- Show Tenant Administration only when authorized.

Recommended permission naming:

```text
agent.read
agent.create
agent.update
agent.publish
agent.delete

workflow.read
workflow.create
workflow.update
workflow.publish
workflow.execute

execution.read
execution.cancel
execution.export

approval.read
approval.approve
approval.reject

integration.read
integration.create
integration.update
integration.disable

policy.read
policy.create
policy.update
policy.activate

audit.read
tenant.manage
user.manage
platform.manage
```

The permission catalogue must be maintained centrally.

Do not scatter hardcoded role names across components.

Prefer permission-based checks.

# 9. Authorization Components

Recommended shared components:

```text
components/security/
├── protected-route.tsx
├── permission-route.tsx
├── permission-gate.tsx
├── access-denied.tsx
└── unauthorized-action.tsx
```

## 9.1 PermissionGate

Example:

```tsx
interface PermissionGateProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasPermission } = usePermissions();

  return hasPermission(permission)
    ? children
    : fallback;
}
```

This component controls visibility only.

It must never be considered a security boundary.

# 10. Tenant Context Architecture

Agent Harness is a multi-tenant platform.

The frontend must maintain a clearly defined active tenant context.

## 10.1 Tenant context provider

Responsibilities:

- Load tenant memberships.
- Select active tenant.
- Expose tenant metadata.
- Validate the selected tenant through backend APIs.
- Coordinate tenant switching.
- Notify dependent services.
- Clear stale tenant-scoped state.

Suggested interface:

```typescript
interface TenantContext {
  activeTenantId: string | null;
  availableTenants: TenantMembership[];
  isLoading: boolean;

  switchTenant: (
    tenantId: string
  ) => Promise<void>;
}
```

## 10.2 Tenant selection

If the user belongs to one tenant, the application may select it automatically after validating membership.

If the user belongs to multiple tenants, provide a tenant selector.

The active tenant must be visible in the application header.

# 11. Tenant Switching Flow

Tenant switching must be treated as a security-sensitive state transition.

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant SSE as Realtime Service
    participant Q as Query Cache
    participant API as Backend

    U->>FE: Select another tenant
    FE->>SSE: Close old tenant subscriptions
    FE->>Q: Cancel tenant-scoped requests
    FE->>Q: Clear old tenant cache
    FE->>API: Validate new tenant membership
    API-->>FE: Authorized tenant context
    FE->>FE: Set active tenant
    FE->>API: Load new tenant data
    API-->>FE: Authorized resources
    FE->>SSE: Subscribe to new tenant events
    FE-->>U: Display new tenant workspace
```

Required behavior:

1. Prevent simultaneous tenant transitions.
2. Close existing tenant-scoped streams.
3. Cancel pending requests.
4. Remove previous tenant data from the active application cache.
5. Validate the new tenant through the backend.
6. Set the new tenant context.
7. Load new tenant data.
8. Establish new real-time subscriptions.

If validation fails, do not display the requested tenant's data.

# 12. Tenant Data Isolation in Frontend State

Use tenant-scoped query keys.

Example:

```typescript
export const agentKeys = {
  all: (tenantId: string) =>
    ["tenants", tenantId, "agents"] as const,

  list: (
    tenantId: string,
    filters: AgentFilters
  ) =>
    [
      ...agentKeys.all(tenantId),
      "list",
      filters,
    ] as const,
};
```

This prevents accidental cache collisions between tenants.

However, query keys alone are not a complete security control.

The application must also:

- Clear previous tenant data on switching.
- Cancel requests from the previous tenant.
- Prevent late responses from being rendered in the new context.
- Verify tenant context on every backend request.
- Reconcile tenant context after session renewal.

# 13. API Authentication

All protected API requests must use the approved authentication mechanism.

## 13.1 BFF/session cookie model

When using a BFF:

- Use secure session cookies.
- Set `HttpOnly`.
- Set `Secure`.
- Configure appropriate `SameSite`.
- Implement CSRF protection for state-changing requests.
- Validate request origin where appropriate.

## 13.2 Direct OIDC client model

If direct browser access is selected:

- Use authorization code flow with PKCE.
- Avoid long-lived tokens in local storage.
- Keep access tokens in memory where practical.
- Use short-lived access tokens.
- Handle refresh securely.
- Never include tokens in logs or URLs.

The project must select one primary authentication architecture and document it through an ADR.

# 14. Session Lifecycle

## 14.1 Session expiration

When the backend returns an authentication failure:

1. Stop protected operations.
2. Close real-time subscriptions.
3. Clear sensitive cached data.
4. Notify the user.
5. Redirect to authentication when required.

Avoid redirect loops.

## 14.2 Session renewal

The authentication layer must coordinate token or session renewal.

Multiple simultaneous requests must not trigger uncontrolled concurrent refresh attempts.

Use a centralized refresh mechanism where the selected authentication model requires it.

## 14.3 Logout

Logout must:

- End the application session.
- Invalidate the server-side session where applicable.
- Close SSE subscriptions.
- Clear query caches.
- Clear local user context.
- Clear tenant context.
- Redirect to the configured logout destination.

# 15. Role and Permission Presentation

The frontend must distinguish between:

- User identity.
- Tenant membership.
- Role assignment.
- Effective permissions.
- Resource-level access.

A role is not itself proof of permission for every resource.

Example:

A user may have the `Agent Developer` role but may not be allowed to modify an agent owned by another restricted project.

The backend evaluates effective authorization.

# 16. Sensitive Operations

Sensitive operations require additional UX controls.

Examples:

- Publishing an agent.
- Publishing a workflow.
- Activating a policy.
- Changing integration permissions.
- Rotating credentials.
- Approving external side effects.
- Suspending a tenant.

The frontend must:

- Display the operation being performed.
- Display the affected resource.
- Request confirmation where appropriate.
- Capture justification where required.
- Display the result returned by the backend.
- Avoid treating a submitted request as a successful operation before confirmation.

# 17. Real-Time Security

SSE connections must follow authentication and tenant isolation rules.

Requirements:

- Authorize subscription establishment.
- Scope subscriptions to permitted resources.
- Validate the active tenant context.
- Reject unauthorized event delivery.
- Close connections after logout.
- Reauthorize or terminate subscriptions when access is revoked.
- Avoid exposing sensitive content in event payloads.

Do not put bearer tokens in SSE query strings.

For native EventSource, use an appropriate secure cookie-based architecture. Otherwise, use a fetch-based streaming client that supports the selected authentication mechanism.

# 18. Authentication and Authorization Error Handling

| HTTP status | Frontend behavior |
|---|---|
| 401 | Reauthenticate or restore session |
| 403 | Display access denied |
| 404 | Display not found or inaccessible |
| 409 | Display resource conflict |
| 423 | Display locked or restricted resource |
| 429 | Display rate-limit feedback |
| 503 | Display temporary service unavailability |

Do not reveal sensitive resource existence through different error messages when the security model requires indistinguishable responses.

# 19. Security Event Handling

The frontend must handle relevant backend security events.

Examples:

- Session revoked.
- User suspended.
- Tenant suspended.
- Permission changed.
- Integration disabled.
- Policy activation changed.

When authorization context becomes invalid:

1. Stop affected actions.
2. Refresh user and tenant context.
3. Invalidate affected caches.
4. Close subscriptions that are no longer authorized.
5. Display the appropriate message.

The backend must still enforce the current authorization decision for every operation.

# 20. Frontend Security Requirements

| ID | Requirement |
|---|---|
| AUTH-FE-001 | Use OIDC for authentication |
| AUTH-FE-002 | Support secure session lifecycle |
| AUTH-FE-003 | Support login and logout |
| AUTH-FE-004 | Protect authenticated routes |
| AUTH-FE-005 | Support permission-aware navigation |
| AUTH-FE-006 | Support permission-aware actions |
| AUTH-FE-007 | Never treat frontend permission checks as backend enforcement |
| AUTH-FE-008 | Maintain explicit tenant context |
| AUTH-FE-009 | Support tenant switching |
| AUTH-FE-010 | Clear previous tenant data after switching |
| AUTH-FE-011 | Prevent stale tenant requests from contaminating active state |
| AUTH-FE-012 | Handle session expiration |
| AUTH-FE-013 | Secure API communication |
| AUTH-FE-014 | Secure SSE subscriptions |
| AUTH-FE-015 | Avoid sensitive tokens in URLs |
| AUTH-FE-016 | Avoid long-lived tokens in local storage |
| AUTH-FE-017 | Display access-denied states |
| AUTH-FE-018 | Support permission revocation handling |
| AUTH-FE-019 | Clear sensitive state on logout |
| AUTH-FE-020 | Test cross-tenant isolation |

# 21. Testing Strategy

## 21.1 Authentication tests

- Login success.
- Login failure.
- Callback validation.
- Session restoration.
- Session expiration.
- Logout.
- Identity provider unavailable.

## 21.2 Authorization tests

- Authorized route access.
- Unauthorized route access.
- Permission-aware action visibility.
- Resource-level authorization failure.
- Permission revocation.

## 21.3 Tenant isolation tests

- Switch tenant.
- Attempt unauthorized tenant selection.
- Verify old tenant cache is cleared.
- Verify previous requests cannot update the new tenant view.
- Verify real-time subscriptions are replaced.
- Verify no cross-tenant data appears in search results.

## 21.4 Security tests

- CSRF behavior for cookie-based sessions.
- XSS resilience.
- Token exposure checks.
- Session fixation and invalidation.
- Unauthorized SSE access.
- Logout cleanup.
- Sensitive information in browser storage and URLs.

# 22. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| IAM-FE-01 | OIDC integration | Authentication foundation |
| IAM-FE-02 | Session management | Session lifecycle |
| IAM-FE-03 | Auth provider | Shared authentication context |
| IAM-FE-04 | Protected routes | Route guards |
| IAM-FE-05 | Permission model | Permission utilities |
| IAM-FE-06 | Permission components | Permission-aware UI |
| IAM-FE-07 | Tenant provider | Tenant context |
| IAM-FE-08 | Tenant selector | Tenant switching |
| IAM-FE-09 | Cache isolation | Tenant-scoped state |
| IAM-FE-10 | API integration | Secure API client |
| IAM-FE-11 | SSE security | Authorized event streams |
| IAM-FE-12 | Session errors | Expiration and revocation |
| IAM-FE-13 | Security testing | Automated security tests |
| IAM-FE-14 | UX refinement | Access-denied and session states |

# 23. Definition of Done

The implementation is ready when:

- OIDC authentication works.
- Session lifecycle is implemented.
- Login and logout work.
- Protected routes are implemented.
- Permission-aware navigation works.
- Sensitive actions are permission-aware.
- Tenant context is explicit.
- Tenant switching is secure.
- Tenant-scoped caches are isolated.
- Previous tenant requests cannot contaminate new tenant state.
- API communication uses the approved session architecture.
- SSE connections are secured.
- Session expiration is handled.
- Logout clears sensitive application state.
- Cross-tenant security tests pass.

# 24. Architecture Decisions to Confirm

The following decisions require explicit ADRs:

1. **ADR-AUTH-01:** BFF versus direct browser OIDC client.
2. **ADR-AUTH-02:** Identity provider selection.
3. **ADR-AUTH-03:** Session cookie and CSRF strategy.
4. **ADR-AUTH-04:** Permission representation and refresh strategy.
5. **ADR-AUTH-05:** Tenant context propagation.
6. **ADR-AUTH-06:** SSE authentication mechanism.

These decisions must be aligned with the backend IAM and platform security architecture.

# 25. Final Architecture Decision

Agent Harness will use OIDC-based authentication, centralized session management, permission-aware frontend navigation, and explicit tenant context.

A BFF-based session architecture is preferred for enterprise deployments where practical.

The frontend will improve usability by hiding unauthorized actions and protecting routes, but backend services will remain responsible for all authoritative authorization decisions.

Tenant switching will be treated as a security-sensitive operation requiring cache isolation, request cancellation, and real-time subscription replacement.

**The frontend must never display or act on tenant data outside the user's currently validated authorization context.**
