# Authentication and Sessions

## 1. Purpose

Define administrator authentication, identity-provider integration, session handling, and the Backend-for-Frontend boundary for the admin web application.

## 2. Decision

Use OpenID Connect (OIDC) with a standards-compliant identity provider.

Possible implementations:

| Provider | Notes |
|---|---|
| Keycloak | Self-hosted or managed deployment |
| Auth0 | Managed identity service |
| Microsoft Entra ID | Enterprise directory integration |
| Other OIDC provider | Must support authorization code flow with PKCE |

This resolves the earlier open question `OQ-002` as a proposed architecture decision.

## 3. Authentication Flow

```mermaid
sequenceDiagram
    participant Admin as Admin user
    participant Web as Admin web
    participant BFF as Admin BFF
    participant IdP as OIDC provider

    Admin->>Web: Open admin application
    Web->>BFF: Check session
    BFF-->>Web: Unauthenticated
    Web->>IdP: Authorization code request with PKCE
    IdP-->>Admin: Authenticate with MFA
    Admin->>IdP: Approve
    IdP-->>BFF: Authorization code via callback
    BFF->>IdP: Exchange code server-side
    IdP-->>BFF: Tokens and identity claims
    BFF-->>Web: Secure session cookie
    Web->>BFF: Management request with cookie
    BFF->>AdminAPI: Forward request with server-held token
```

## 4. BFF Requirements

1. The browser uses a secure session cookie.
2. The BFF handles OAuth tokens server-side.
3. Do not persist privileged access tokens in browser local storage.
4. The BFF validates state, nonce, PKCE, and issuer.
5. Token refresh happens server-side.
6. Session cookie attributes: `HttpOnly`, `Secure`, `SameSite`, path-scoped.
7. CSRF protection is required for unsafe methods.

## 5. Security Requirements

1. MFA for privileged accounts.
2. Session expiration.
3. Session revocation.
4. Login throttling.
5. Secure logout.
6. OIDC-based SSO.
7. Short-lived access tokens where applicable.
8. Authorization code flow with PKCE.
9. Deny-by-default account status checks.

## 6. Session Lifecycle

| Stage | Behavior |
|---|---|
| Login | Authenticate through IdP and create BFF session |
| Active | Cookie identifies server session; tokens refresh server-side |
| Expired | Session rejected; redirect to login |
| Revoked | All BFF sessions for user invalidated |
| Logout | Revoke session, clear cookie, end IdP session where supported |

## 7. Authorization Handoff

Authentication establishes identity. Authorization uses `rbac-and-permissions.md`.

Every management request still checks:

1. Identity.
2. Active account status.
3. Permission.
4. Organization membership.
5. Tenant scope.
6. Resource ownership.

## 8. Identity Claims

The BFF maps IdP claims into a gateway authorization context. Claims are validated against issuer and audience. Unrecognized roles do not grant permissions.

## 9. Audit Events

| Action | Result |
|---|---|
| `auth.login` | Audited |
| `auth.logout` | Audited |
| `auth.failed` | Audited |
| `auth.session_revoked` | Audited |

Audit records never contain tokens or credentials.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Claim mapping and session validation |
| Integration | Login callback and refresh |
| Security | No tokens in local storage or logs |
| E2E | Login, expiry, logout, revocation |
| Audit | Authentication events recorded |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-05 | OIDC authentication | Proposed |
| DEC-015-17 | Separate admin and client authentication mechanisms | Proposed |
| ADR-019-06 | Permission-based RBAC | Proposed |

## 12. Related Documents

- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `rbac-and-permissions.md`
- `audit-logging.md`
