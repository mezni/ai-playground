# Authorization and RBAC

## 1. Purpose

Define resource-scoped authorization for authenticated identities.

Authorization decides whether an identity can perform a specific action on a specific resource.

## 2. Proposed Roles

| Role | Scope | Example permissions |
|---|---|---|
| Platform Super Admin | Platform | Manage platform configuration and organizations |
| Platform Operator | Platform, restricted | Monitor operations and manage incidents |
| Organization Owner | Organization | Manage organization settings and members |
| Organization Admin | Organization | Manage tenants, users, and resources |
| Tenant Admin | Tenant | Manage tenant configuration and API keys |
| Developer | Tenant | Use permitted models and view allowed usage |
| Billing Manager | Organization or tenant | View usage, budgets, and billing data |
| Read Only | Assigned scope | View authorized resources |

## 3. Permission Model

Permissions are explicit and resource-oriented:

```text
tenant.read
tenant.update
api_key.create
api_key.read
api_key.revoke
provider.read
provider.create
provider.update
provider_credential.rotate
provider_credential.delete
routing_rule.read
routing_rule.create
routing_rule.update
usage.read
budget.read
budget.update
audit_log.read
configuration.publish
configuration.rollback
```

## 4. Scope Hierarchy

```text
Organization: org_123
  └── Tenant: tenant_456
       ├── User: user_789
       │    └── Role: tenant_admin
       └── API key: gw_live_...
```

## 5. Authorization Decision Inputs

1. Authenticated identity.
2. Requested permission.
3. Resource identifier.
4. Resource tenant and organization ownership.
5. Identity scope.
6. Resource state and applicable policy.

Never authorize solely from a client-supplied `tenant_id`.

## 6. Authorization Port

```rust
use async_trait::async_trait;

#[async_trait]
pub trait AuthorizationService: Send + Sync {
    async fn authorize(
        &self,
        identity: &AuthenticatedIdentity,
        permission: &Permission,
        resource: &ResourceContext,
    ) -> Result<(), AuthorizationError>;
}
```

## 7. Enforcement Rule

Every application use case calls authorization before:

1. Reading protected data.
2. Mutating protected data.
3. Publishing configuration.
4. Retrieving secret references.
5. Exporting usage or audit data.

Hiding a frontend control is not an authorization mechanism.

## 8. Error Categories

| Error | Meaning |
|---|---|
| `PermissionDenied` | Permission missing |
| `TenantScopeViolation` | Resource outside allowed tenant |
| `ResourceAccessDenied` | Ownership or state check failed |

## 9. Testing

1. Missing permission denied.
2. Wrong scope denied.
3. Cross-tenant access denied.
4. Revoked role denied.
5. Platform role does not automatically grant secret retrieval.

## 10. Related Documents

- `security-principles.md`
- `tenant-isolation.md`
- `docs/08-admin-control-plane/rbac-and-permissions.md`
