# ADR-029-01: Separate Control Plane and Data Plane Authentication

## Status

Proposed

## Date

2026-11-29

## Recorded Governance Decision

- `ADR-029-01`: Separate control plane and data plane authentication.

## Context

`llm-gateway` serves two different classes of caller:

1. External applications consuming inference through `/v1`.
2. Administrators managing organizations, projects, providers, and policies through `admin-web` and `/admin/v1`.

A shared principal or shared authentication middleware would allow credential confusion. A runtime API key could be accepted on an administrative route, or a browser session could be treated as an inference credential. The blast radius of a leaked credential would be much larger than intended.

## Decision

Use two independent security boundaries:

| Plane | Credential | Principal | Authorization |
|---|---|---|---|
| Data plane | Project API key | `ApiKeyPrincipal` | Runtime capability + project policy |
| Control plane | OIDC + server session | `AdminPrincipal` | RBAC + resource policy |

Internal service communication uses a distinct `ServicePrincipal` with explicit permissions.

Critical rules:

1. Runtime API keys never grant administrative access.
2. Admin sessions are never accepted as inference credentials.
3. The two planes share contracts, not middleware stacks.
4. Identity types are not interchangeable.

## Alternatives Considered

### One shared authenticated user model

- Pros: Simpler types and a single middleware.
- Cons: Privilege escalation risk, unclear credential semantics, and broad blast radius.
- Rejected: Violates least privilege and makes boundary enforcement ambiguous.

### API keys for both planes

- Pros: Simple for machine clients.
- Cons: Poor fit for browser administrators; no natural logout or MFA; high theft impact.
- Rejected: Administrative authentication must be delegated to an IdP.

## Consequences

- Two middleware stacks must be implemented and tested.
- Principal types remain distinct in the domain and application layers.
- Every route must declare which plane it belongs to.
- Security tests must verify that neither credential crosses the boundary.

## Related

- [`docs/29-security/authentication-architecture.md`](../../29-security/authentication-architecture.md)
- [`docs/29-security/README.md`](../../29-security/README.md)
