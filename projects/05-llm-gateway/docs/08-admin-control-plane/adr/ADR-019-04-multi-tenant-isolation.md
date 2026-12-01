# ADR-019-04: Multi-Tenant Isolation and Permission-Based RBAC

- Status: Proposed
- Date: 2026-11-28
- Governance decision IDs: ADR-019-06, ADR-019-12

## Context

The control plane manages tenant-owned keys, credentials, budgets, routing, usage, and audit data. Authorization errors could expose another tenant's configuration or allow unauthorized cost-generating changes.

## Decision

Use permission-based authorization with deny-by-default evaluation.

- Roles are named bundles of permissions, not authorization logic.
- Administrative scope is Organization -> Tenant -> User.
- Application services enforce organization membership, tenant scope, resource ownership, and required permission.
- Repositories require tenant scope parameters.
- PostgreSQL Row-Level Security is defense in depth.
- Frontend filtering is never an authorization control.
- Cross-tenant platform access requires explicit permission and produces an audit event.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Hardcoded role-name checks | Inflexible and error-prone as permissions grow |
| Frontend-only tenant filtering | Trivially bypassed |
| Single-tenant model | Does not meet multi-tenant requirements |
| RLS-only authorization | Insufficient at application and domain boundaries |

## Consequences

Positive:

- Fine-grained authorization and explicit tenant boundaries.
- Roles can evolve without changing handler logic.
- Defense in depth across application and persistence.

Negative:

- Every scoped query must carry tenant context.
- Cross-tenant support operations require explicit policy and audit.
- Permission catalog requires ongoing governance.

## Related

- `../rbac-and-permissions.md`
- `../organization-and-tenant-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
