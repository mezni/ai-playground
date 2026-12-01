# ADR-029-02: OIDC Authentication and Server-Managed Sessions

## Status

Proposed

## Date

2026-11-29

## Recorded Governance Decisions

- `ADR-029-02`: OIDC for administrator authentication.
- `ADR-029-03`: Server-managed admin sessions.

## Context

Administrators need secure control-plane access with MFA and centralized account lifecycle management. Building local password authentication would duplicate capabilities already provided by established identity providers.

At the same time, the browser must not hold long-lived access or refresh tokens. JavaScript-held tokens increase XSS exposure and make logout and revocation difficult.

The gateway must support external IdPs such as Keycloak, Microsoft Entra ID, Auth0, or Okta without coupling application logic to a specific SDK.

## Decision

### OIDC Authentication

Use OpenID Connect Authorization Code Flow with PKCE for administrator authentication.

1. Validate `state` and `nonce`.
2. Validate signature, allowed algorithm, issuer, audience, expiration, `nbf`, `iat`, `kid` against trusted JWKS, token purpose, and expected claims.
3. Never accept unsigned tokens or attacker-controlled algorithm selection.
4. Resolve or provision a local `User` from verified issuer and subject claims.
5. Define `IdentityProviderPort` in the application layer and implement it in infrastructure.

### Server-Managed Sessions

Create an opaque, server-managed session after successful OIDC authentication:

```http
Set-Cookie: __Host-gateway_session=<opaque-session-id>;
HttpOnly;
Secure;
SameSite=Lax;
Path=/
```

1. Rotate the session identifier after authentication.
2. Enforce idle and absolute expiration.
3. Support session revocation.
4. Validate CSRF tokens for state-changing requests.
5. Never store IdP tokens in browser local storage.
6. Require TLS for all session traffic.

## Alternatives Considered

### Local username and password authentication

- Pros: No external dependency.
- Cons: Gateway owns password storage, MFA, reset flows, and account lifecycle.
- Rejected: Unnecessary risk and duplicated identity functionality.

### Accept any validly signed JWT

- Pros: Simple verification path.
- Cons: Ignores issuer, audience, purpose, algorithm policy, and token freshness.
- Rejected: Algorithm and audience confusion vulnerabilities.

### Browser-held JWT access tokens

- Pros: Stateless API calls.
- Cons: Accessible to JavaScript, harder to revoke, logout is mostly client-side.
- Rejected: Admin Web uses opaque server-managed sessions instead.

## Consequences

- IdP choice and session storage remain open decisions until implementation.
- Infrastructure must maintain trusted JWKS and issuer configuration.
- Application code consumes `IdentityProviderPort`, not a concrete SDK.
- Every authenticated admin request requires session resolution.
- Local users still require explicit membership and RBAC checks.

## Related

- [`docs/29-security/admin-authentication-oidc.md`](../../29-security/admin-authentication-oidc.md)
- [`docs/29-security/session-management.md`](../../29-security/session-management.md)
