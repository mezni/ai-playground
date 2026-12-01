# ADR-029-04: RBAC and Resource-Level Authorization

## Status

Proposed

## Date

2026-11-29

## Recorded Governance Decisions

- `ADR-029-05`: RBAC with resource-level authorization.
- `ADR-029-06`: PostgreSQL as the authorization source of truth.
- `ADR-029-09`: Application-level authorization.
- `ADR-029-10`: Default-deny authorization.

## Context

Administrative access is multi-tenant. A user may have different roles in different organizations, and a permission in one organization must not grant access to resources in another.

Hardcoded role checks scatter policy, are hard to audit, and cannot express resource ownership. HTTP middleware is the right place to establish identity, but it is the wrong place for business policy such as model restrictions or provider credential rules.

New routes are frequently added during feature work. If authorization is opt-in, a forgotten check can expose administrative or cross-tenant data.

## Decision

### RBAC and Resource Policy

1. Permissions are defined independently of roles.
2. Roles group permissions.
3. Memberships assign roles within an organization.
4. Multiple roles per membership are permitted.
5. Each protected use case calls `AuthorizationService::require` with a `Permission` and `Resource`.
6. Resource organization ownership is resolved from trusted persistence.
7. Attribute-based conditions may extend RBAC, not replace it.

### PostgreSQL Source of Truth

PostgreSQL is authoritative for users, memberships, roles, permissions, role assignments, API key metadata, and resource ownership. Redis holds derived cache data only. Security-sensitive checks must use sufficiently fresh data or fail closed.

### Application-Level Enforcement

1. Axum middleware extracts credentials and delegates validation to application ports.
2. Middleware inserts a trusted principal into request extensions.
3. Application use cases perform authorization before reading or mutating protected state.
4. Domain types express `Permission`, `Resource`, `Principal`, and policy invariants.
5. Infrastructure implements repositories and caches behind application-defined ports.

### Default Deny

1. Every `/admin/v1` endpoint has an explicit permission requirement.
2. Unlisted routes are denied.
3. A new route is not reachable until authentication and authorization are wired.
4. Missing, suspended, or removed membership denies access.
5. Cross-tenant reads return `404 resource_not_found` where revealing existence would leak information.
6. Authentication and authorization failures use stable gateway-owned codes.

## Alternatives Considered

### Hardcoded role checks

- Pros: Fast to write.
- Cons: Scattered policy, poor auditability, no resource scope.
- Rejected: Cannot satisfy tenant isolation requirements.

### Middleware-only authorization

- Pros: Centralized route checks.
- Cons: Cannot express resource ownership or use-case-specific policy.
- Rejected: Business security rules must remain independent of Axum.

### Redis as primary authorization store

- Pros: Very fast reads.
- Cons: Ephemeral, weaker transactionality, harder auditability.
- Rejected: Authorization state must be durable and transactional.

### Default-allow routes

- Pros: Faster prototyping.
- Cons: Silent exposure of newly added routes.
- Rejected: Unacceptable for administrative APIs.

## Consequences

- A permission catalog and endpoint permission map must be maintained.
- PostgreSQL unavailability fails closed for authorization.
- Membership and role changes must invalidate authorization caches.
- Code review checklists must verify new routes and use cases.
- Tests must cover missing permissions, cross-tenant access, and stale cache scenarios.

## Related

- [`docs/29-security/authorization-architecture.md`](../../29-security/authorization-architecture.md)
- [`docs/29-security/rbac-model.md`](../../29-security/rbac-model.md)
- [`docs/29-security/tenant-isolation.md`](../../29-security/tenant-isolation.md)
- [`docs/29-security/production-security.md`](../../29-security/production-security.md)
