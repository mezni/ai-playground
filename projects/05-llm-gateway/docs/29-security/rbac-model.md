# RBAC Model

## 1. Objective

Define role-based access control for authenticated administrators.

RBAC controls what an administrator may do. It does not authenticate the administrator and does not replace resource-level authorization.

## 2. Initial Organization-Level Roles

| Role | Responsibility |
|---|---|
| Owner | Full organization administration |
| Admin | Organization management |
| Developer | Projects, keys, and inference configuration |
| Billing Manager | Usage and billing |
| Viewer | Read-only access |

Provider credential access has additional restrictions. An organization Admin may configure a provider integration without being allowed to reveal its secret.

## 3. Permission Catalog

Permissions are defined independently of roles.

| Resource | Permission |
|---|---|
| Organization | `organization.read` |
| Organization | `organization.update` |
| Members | `member.invite` |
| Members | `member.remove` |
| Projects | `project.create` |
| Projects | `project.read` |
| Projects | `project.update` |
| Projects | `project.delete` |
| API Keys | `api_key.create` |
| API Keys | `api_key.read` |
| API Keys | `api_key.revoke` |
| Providers | `provider.create` |
| Providers | `provider.read` |
| Providers | `provider.update` |
| Credentials | `credential.configure` |
| Credentials | `credential.rotate` |
| Credentials | `credential.delete` |
| Models | `model.read` |
| Routing | `routing.read` |
| Routing | `routing.update` |
| Usage | `usage.read` |
| Billing | `billing.read` |
| Audit | `audit.read` |

Default-deny applies to every permission not explicitly granted and to every route not explicitly mapped.

## 4. Membership Model

A user can belong to multiple organizations with different roles:

| User | Organization | Role |
|---|---|---|
| User A | Organization A | Owner |
| User A | Organization B | Viewer |
| User B | Organization A | Developer |
| User C | Organization B | Admin |

Membership lifecycle:

1. Invitation pending.
2. Active.
3. Suspended.
4. Removed.

A revoked, removed, or suspended membership must not continue authorizing requests, even if a permission cache still contains an old entry.

## 5. Database Model

```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY,
    code VARCHAR(120) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id),
    permission_id UUID NOT NULL REFERENCES permissions(id),
    PRIMARY KEY(role_id, permission_id)
);

CREATE TABLE membership_roles (
    membership_id UUID NOT NULL
        REFERENCES organization_memberships(id),
    role_id UUID NOT NULL REFERENCES roles(id),
    PRIMARY KEY(membership_id, role_id)
);
```

This model permits multiple roles per membership.

## 6. Permission Evaluation

The authorization service evaluates:

1. Principal identity and session validity.
2. Active membership in the resource's organization.
3. Roles assigned to that membership.
4. Permissions attached to those roles.
5. Resource organization ownership from trusted persistence.
6. Any additional resource-state or attribute conditions.

A permission alone does not grant access to every resource. A Developer in Organization A with `project.read` must not gain access to a project in Organization B.

## 7. Caching

Suggested Redis keys:

```text
authz:membership:{user_id}:{organization_id}
authz:permissions:{membership_id}
```

Use versioned caches for role permissions and short TTLs for membership status. Invalidate on:

- `MembershipRevoked`
- `RolePermissionsChanged`
- `RoleAssigned`
- `ProjectPolicyUpdated`

## 8. Open Decisions

1. Whether organization owners can create custom roles.
2. Whether project-level role assignments are required in addition to organization roles.

Until these are decided, implementation must use the fixed organization-level roles above and enforce project scope through resource policies and API key restrictions.

## 9. Related Documents

- [`authorization-architecture.md`](authorization-architecture.md)
- [`tenant-isolation.md`](tenant-isolation.md)
- [`provider-credential-security.md`](provider-credential-security.md)
- `../08-admin-control-plane/rbac-and-permissions.md`
- [`../design/decisions/ADR-029-04-rbac-authorization.md`](../design/decisions/ADR-029-04-rbac-authorization.md)
