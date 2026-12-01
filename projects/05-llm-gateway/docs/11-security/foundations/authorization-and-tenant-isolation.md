# Authorization and Tenant Isolation

## 1. Purpose

Define authorization and organization-level tenant isolation for `llm-gateway`.

Authentication answers: who is making this request?

Authorization answers: is this identity allowed to perform this operation on this resource?

## 2. Proposed Roles

| Role | Responsibility |
|---|---|
| `platform_admin` | Manage the gateway platform |
| `organization_admin` | Manage one organization |
| `developer` | Manage permitted organization resources |
| `viewer` | Read permitted resources |
| `service_account` | Execute explicitly granted API operations |

This is an initial role proposal. Do not assume every role is implemented in the first release.

## 3. Permissions

Permissions are defined separately from roles.

```text
inference:create
inference:read
inference:list

provider:read
provider:manage

model:read
model:manage

api_key:create
api_key:revoke
api_key:list

usage:read
routing_policy:manage
organization:manage
```

A role is a collection of permissions.

```text
organization_admin
├── inference:read
├── inference:list
├── provider:read
├── model:read
├── api_key:create
├── api_key:revoke
├── usage:read
└── routing_policy:manage
```

## 4. Authorization Port

```rust
pub struct AuthorizationRequest {
    pub principal: AuthenticatedPrincipal,
    pub permission: Permission,
    pub resource: ResourceReference,
}

#[async_trait::async_trait]
pub trait AuthorizationService: Send + Sync {
    async fn authorize(
        &self,
        request: AuthorizationRequest,
    ) -> Result<AuthorizationDecision, AuthorizationError>;
}
```

Define authorization as a separate application concern. Infrastructure or an application policy adapter implements it.

A permission check alone is insufficient for tenant isolation. Authorization must also validate the relationship between the principal, organization, and target resource.

## 5. Tenant-Scoped Access

Every organization-owned resource must be accessed within an organization context.

Avoid:

```sql
SELECT *
FROM operations.logical_requests
WHERE id = $1;
```

Prefer:

```sql
SELECT *
FROM operations.logical_requests
WHERE id = $1
  AND organization_id = $2;
```

The organization identifier comes from the authenticated principal, not from an untrusted request-body field.

`Inference` in generic examples corresponds to the `LogicalRequest` aggregate in this repository.

## 6. Tenant-Scoped Repository Contract

```rust
#[async_trait::async_trait]
pub trait InferenceRepository: Send + Sync {
    async fn find_for_organization(
        &self,
        organization_id: &OrganizationId,
        inference_id: &LogicalRequestId,
    ) -> Result<Option<LogicalRequest>, RepositoryError>;
}
```

This makes tenant scope explicit in the repository contract.

## 7. Defense in Depth

1. Application-level tenant authorization.
2. Tenant-scoped repository methods.
3. Database constraints and indexes.
4. PostgreSQL Row-Level Security where appropriate.
5. Cross-tenant authorization tests.

## 8. PostgreSQL Row-Level Security

RLS provides another isolation layer.

```sql
ALTER TABLE operations.logical_requests
ENABLE ROW LEVEL SECURITY;

CREATE POLICY inference_tenant_isolation
ON operations.logical_requests
USING (
    organization_id =
    current_setting('app.organization_id', true)::uuid
);
```

For this to be safe:

- Set tenant context inside each transaction.
- Use transaction-local settings, not connection-wide settings that can leak through pooling.
- Ensure the application database role cannot bypass RLS.
- Test behavior when tenant context is missing.
- Do not rely on RLS as a replacement for application authorization.

## 9. Enforcement Flow

```text
Authenticated request
        |
        v
Resolve principal and organization
        |
        v
Check permission for action
        |
        v
Validate resource belongs to organization
        |
        v
Check policy limits and quotas
        |
        v
Execute use case with tenant-scoped ports
```

Administrative and client APIs share the same authorization principles even though their authentication mechanisms may differ.

## 10. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Role-to-permission mapping |
| Unit | Authorization decision logic |
| Integration | Tenant-scoped repository queries |
| Integration | RLS policy with and without tenant context |
| Integration | Resource from another organization is not returned |
| Security | Organization cannot be supplied from request body |
| Security | Privilege escalation attempts are denied |
| Audit | Denied authorization attempts are recorded |

Cross-tenant access tests are mandatory for every organization-owned resource.

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-04 | Enforce organization-level tenant isolation | Proposed |
| DEC-015-05 | Use tenant-scoped repository operations | Proposed |
| DEC-015-06 | Use PostgreSQL RLS as additional defense where appropriate | Proposed |
| DEC-015-12 | Use RBAC with explicit permissions initially | Proposed |
| ADR-019-06 | Use permission-based RBAC for admin control plane | Proposed |
| ADR-019-12 | Enforce tenant isolation across admin control plane | Proposed |

## 12. Related Documents

Detailed design: `docs/11-security/authorization-and-rbac.md` and `docs/11-security/tenant-isolation.md`.

- `docs/11-security/authorization-and-rbac.md`
- `docs/11-security/tenant-isolation.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/11-security/foundations/threat-model.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/repository-pattern.md`
- `docs/02-domain-discovery/context-map.md`
- `docs/08-admin-control-plane/rbac-and-permissions.md`
- `docs/08-admin-control-plane/organization-and-tenant-management.md`
- `docs/08-admin-control-plane/authentication-and-sessions.md`
