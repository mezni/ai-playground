# ADR-022-02: Admin Authentication Using OIDC

## 1. Status

Proposed — 2026-11-29

## 2. Context

Administrative access can change credentials, routing, budgets, and configuration. The gateway should not implement its own password and identity system.

## 3. Decision

Use OpenID Connect through an established identity provider:

1. Delegate passwords and MFA to the provider.
2. Validate issuer, audience, signature, and expiry.
3. Use short-lived tokens or server-managed sessions.
4. Use `HttpOnly`, `Secure`, `SameSite` cookies.
5. Protect state-changing requests with CSRF tokens.
6. Support session expiration and revocation.
7. Do not store long-lived tokens in browser local storage.

## 4. Consequences

### Positive

1. Mature identity controls.
2. MFA support.
3. Centralized account lifecycle.
4. Reduced custom security code.

### Negative

1. Identity provider dependency.
2. Claim mapping requires care.
3. Session and CSRF design must be tested.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Custom password system | High risk and maintenance burden |
| Static admin credentials | No rotation, MFA, or accountability |
| Local storage bearer tokens | XSS exposure |

## 6. Security Trade-offs

Identity provider outages block admin login. This is acceptable because admin availability must not be achieved by bypassing authentication.

## 7. Related Documents

- `docs/11-security/admin-authentication.md`
- `docs/08-admin-control-plane/authentication-and-sessions.md`
