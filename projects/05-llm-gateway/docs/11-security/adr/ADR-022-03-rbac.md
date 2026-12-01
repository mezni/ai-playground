# ADR-022-03: RBAC and Resource-Scoped Authorization

## 1. Status

Proposed — 2026-11-29

## 2. Context

Role names alone are insufficient for multi-tenant administration. Authorization must consider identity, permission, resource, ownership, and scope.

## 3. Decision

Use resource-oriented RBAC:

1. Permissions are explicit, such as `api_key.revoke` and `configuration.publish`.
2. Roles map to permissions.
3. Roles are assigned at platform, organization, tenant, or project scope.
4. Every use case calls an authorization service.
5. Authorization considers resource ownership and tenant scope.
6. Frontend visibility is not authorization.
7. Failures deny access.

## 4. Consequences

### Positive

1. Fine-grained access control.
2. Clear audit and review model.
3. Tenant-scoped administration.
4. Separation of duties support.

### Negative

1. More policy complexity.
2. Tests must cover scope combinations.
3. Permission changes require careful rollout.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Role-name checks only | Cannot express resource ownership |
| ABAC-only policy engine | Higher complexity than needed initially |
| Frontend-only authorization | Not enforceable |

## 6. Security Trade-offs

Explicit permissions increase design work but reduce ambiguous privilege escalation paths.

## 7. Related Documents

- `docs/11-security/authorization-and-rbac.md`
- `docs/08-admin-control-plane/rbac-and-permissions.md`
