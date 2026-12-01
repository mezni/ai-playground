# ADR-019-03: OIDC Authentication

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-019-05

## Context

Administrative users need standards-based authentication, SSO, MFA for privileged accounts, and revocable sessions. Earlier documentation left the admin authentication mechanism open in `OQ-002`.

## Decision

Use OpenID Connect (OIDC) with a standards-compliant identity provider such as Keycloak, Auth0, Microsoft Entra ID, or an equivalent provider.

Use a Backend-for-Frontend:

- Browser holds a secure, HttpOnly, SameSite cookie.
- BFF exchanges authorization codes and refreshes tokens server-side.
- Privileged tokens are not persisted in browser local storage.
- CSRF protection is required for unsafe methods.
- MFA is required for privileged accounts.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Local email and password | Reimplements identity management and weakens SSO |
| Basic authentication | No MFA, poor rotation, poor session control |
| Client API keys for admin | Wrong credential model and high blast radius |
| Tokens in browser storage | Increased exposure to XSS token theft |

## Consequences

Positive:

- SSO, MFA, and enterprise identity integration.
- Centralized account lifecycle and revocation.
- Reduced token exposure through BFF cookie sessions.

Negative:

- Requires identity provider configuration and availability.
- BFF becomes a stateful component.
- Login callback and refresh flows need thorough security testing.

## Related

- `../authentication-and-sessions.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
