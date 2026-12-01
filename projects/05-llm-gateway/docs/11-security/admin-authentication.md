# Admin Authentication

## 1. Purpose

Define authentication for the Admin Web Application and Admin Management API.

## 2. Identity Provider

Use an established OIDC provider rather than implementing passwords or identity management from scratch.

Required capabilities:

1. OIDC authentication.
2. OAuth 2.0 authorization flows where needed.
3. MFA through the provider.
4. Short-lived tokens.
5. Group or role claims.
6. Account disablement and session revocation support.

## 3. Browser Flow

```mermaid
sequenceDiagram
    participant Browser
    participant AdminApp
    participant IdP
    participant AdminAPI

    Browser->>AdminApp: Open admin console
    AdminApp->>IdP: OIDC authorization request
    IdP->>Browser: Authenticate and MFA
    Browser->>AdminApp: Authorization code
    AdminApp->>AdminAPI: Establish server session
    AdminAPI->>Browser: Secure session cookie
    Browser->>AdminAPI: Requests with cookie
```

## 4. Session Requirements

1. `HttpOnly` cookie.
2. `Secure` cookie in production.
3. `SameSite` policy appropriate to deployment.
4. Idle and absolute expiration.
5. Server-side revocation.
6. Re-authentication for sensitive operations.
7. No long-lived access tokens in browser storage.

## 5. CSRF Protection

1. CSRF token for cookie-authenticated state-changing requests.
2. Reject unsafe methods without valid token.
3. Do not rely on `Origin` alone.
4. Apply same policy to `/admin/v1` mutations.

## 6. Claim Handling

1. Validate issuer, audience, signature, and expiry.
2. Map claims to identities and roles carefully.
3. Do not trust arbitrary client-supplied role data.
4. Re-resolve permissions server-side.

## 7. Admin API Rules

1. Require authenticated session on every endpoint.
2. Require explicit permission per operation.
3. Verify resource ownership.
4. Emit audit events for sensitive actions.
5. Return safe errors without identity disclosure.

## 8. Failure Behavior

| Failure | Result |
|---|---|
| Missing session | Authentication required |
| Expired session | Authentication required |
| Revoked session | Authentication required |
| CSRF failure | Request rejected |
| IdP unavailable | Admin login fails closed |

## 9. Related Documents

- `authentication-architecture.md`
- `authorization-and-rbac.md`
- `docs/08-admin-control-plane/authentication-and-sessions.md`
