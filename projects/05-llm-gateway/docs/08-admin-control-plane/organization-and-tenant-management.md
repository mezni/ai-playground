# Organization and Tenant Management

## 1. Purpose

Define the administrative ownership model for organizations, tenants, and users, and the isolation rules that prevent cross-tenant access.

## 2. Concepts

| Concept | Definition | Owner |
|---|---|---|
| Organization | Customer or business entity | Platform |
| Tenant | Isolated operational environment within an organization | Organization |
| User | Individual accessing the administration platform | Organization or platform identity provider |
| Administrator session | Authenticated control-plane session for a user | BFF |

Example:

```text
Organization: Acme Corporation
├── Tenant: Production
│   ├── API keys
│   ├── Rate limits
│   ├── Budgets
│   └── Routing policies
├── Tenant: Staging
│   ├── API keys
│   ├── Rate limits
│   ├── Budgets
│   └── Routing policies
└── Tenant: Development
    ├── API keys
    ├── Rate limits
    ├── Budgets
    └── Routing policies
```

## 3. Resource Ownership

| Resource | Ownership |
|---|---|
| Organization | Platform |
| Tenant | Organization |
| API key | Tenant |
| Budget | Tenant |
| Rate limit | Tenant |
| Usage | Tenant |
| Routing policy | Tenant or platform |
| Provider configuration | Platform or tenant |
| Provider credentials | Platform or tenant |

Platform-owned resources may provide defaults that tenant-owned resources override.

## 4. Invariants

1. A tenant belongs to exactly one organization.
2. A user session has one active organization and zero or more authorized tenant scopes.
3. A tenant-owned resource must carry `organization_id` and `tenant_id`.
4. Cross-tenant access requires an explicit platform permission and produces an audit event.
5. Suspending an organization blocks administrative writes but must not corrupt existing inference configuration.
6. Deleting or suspending a tenant requires explicit impact review for keys, budgets, and routing policies.

## 5. Lifecycle

| Resource | States |
|---|---|
| Organization | `active`, `suspended` |
| Tenant | `active`, `suspended` |
| Membership | `active`, `revoked` |

State transitions are permission-gated and audited.

## 6. API Mapping

| Operation | Endpoint |
|---|---|
| List organizations | `GET /admin/v1/organizations` |
| Create organization | `POST /admin/v1/organizations` |
| Get organization | `GET /admin/v1/organizations/{id}` |
| Update organization | `PATCH /admin/v1/organizations/{id}` |
| Suspend organization | `POST /admin/v1/organizations/{id}/suspend` |
| List tenants | `GET /admin/v1/tenants` |
| Create tenant | `POST /admin/v1/tenants` |
| Get tenant | `GET /admin/v1/tenants/{id}` |
| Update tenant | `PATCH /admin/v1/tenants/{id}` |

## 7. Enforcement

1. Application services resolve the authenticated actor, organization membership, tenant scope, permission, and resource ownership before loading or mutating data.
2. Repositories require tenant scope as a parameter; unscoped administrative queries are rejected.
3. PostgreSQL Row-Level Security is additional defense in depth, not the primary authorization mechanism.
4. Frontend tenant selectors are convenience only and never determine access.
5. Audit records include actor, organization, tenant, action, resource, outcome, and correlation id.

## 8. Administrative Scopes

| Scope | Can manage |
|---|---|
| Platform administration | All organizations, global providers, platform models, global routing defaults, platform policies, infrastructure health |
| Organization administration | Own tenants, tenant API keys, tenant budgets, tenant usage, permitted tenant routing, organization members and roles |

Platform administrators accessing tenant-owned resources are audited explicitly.

## 9. Audit Events

| Action | Resource type |
|---|---|
| `organization.created` | `organization` |
| `organization.updated` | `organization` |
| `organization.suspended` | `organization` |
| `tenant.created` | `tenant` |
| `tenant.updated` | `tenant` |
| `membership.role_assigned` | `member` |
| `access.cross_tenant_denied` | `tenant` |

## 10. Terminology Reconciliation

Earlier discovery documents use `Project` as the sub-scope of an Organization. The admin control plane uses `Tenant`. Before implementation, existing `Project` references must be mapped to `Tenant` or explicitly deprecated.

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-12 | Tenant isolation | Proposed |
| DEC-015-18 | Apply tenant scoping in application and persistence layers | Proposed |
| DEC-015-19 | Use PostgreSQL RLS as defense in depth | Proposed |

## 12. Related Documents

- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/06-architecture/persistence-strategy.md`
- `rbac-and-permissions.md`
- `audit-logging.md`
