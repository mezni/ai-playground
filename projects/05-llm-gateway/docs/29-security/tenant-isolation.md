# Tenant Isolation and IDOR Prevention

## 1. Objective

Prevent principals from accessing resources outside their organization and project scope.

IDOR (Insecure Direct Object Reference) occurs when an attacker changes a resource identifier, for example:

```http
GET /admin/v1/projects/project-b1
```

An authenticated user from Organization A must not gain access to Organization B's project by changing the UUID.

## 2. Ownership Hierarchy

```text
Organization A
  |
  +-- Project A1
  |     |
  |     +-- API keys, models, routing policies
  |
  +-- Project A2

Organization B
  |
  +-- Project B1
```

The organization is the tenant and membership boundary. The project is the runtime scope for API keys, model policy, routing policy, and usage.

## 3. Required Protections

1. Resolve resources from trusted persistence.
2. Resolve organization ownership server-side.
3. Validate active membership.
4. Evaluate permissions at the appropriate scope.
5. Never trust client-supplied organization IDs as proof of ownership.
6. Apply tenant-scoped database queries.
7. Use PostgreSQL Row-Level Security as defense in depth where appropriate.
8. Avoid leaking resource existence across tenant boundaries.

## 4. Tenant-Scoped Queries

Instead of:

```sql
SELECT *
FROM projects
WHERE id = $1;
```

Prefer:

```sql
SELECT *
FROM projects
WHERE id = $1
  AND organization_id = $2;
```

The second parameter must come from an authenticated and validated security context, not from request JSON or query parameters.

For runtime inference data, scope by `project_id` from `ApiKeyPrincipal`:

```sql
SELECT *
FROM model_policies
WHERE project_id = $1
  AND model_name = $2;
```

## 5. PostgreSQL Row-Level Security

For sensitive multi-tenant tables:

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY project_tenant_isolation
ON projects
USING (
    organization_id = current_setting('app.organization_id')::uuid
);
```

Set the organization context transaction-locally using a trusted application value:

```sql
SET LOCAL app.organization_id = '<trusted-organization-id>';
```

Rules:

1. Never allow an untrusted request parameter to set the security context directly.
2. Use an appropriately restricted database role.
3. Table owners and roles with `BYPASSRLS` bypass ordinary RLS policies.
4. Consider `FORCE ROW LEVEL SECURITY`.
5. RLS is defense in depth, not a replacement for application authorization.

## 6. Membership Enforcement

A user must never access an organization without an active membership.

Authorization must reject when:

1. No membership row exists.
2. Membership status is `pending`, `suspended`, or `removed`.
3. The session is invalid or expired.
4. The resource organization does not match an active membership organization.

## 7. Cache Isolation

Suggested cache keys:

```text
authz:membership:{user_id}:{organization_id}
authz:permissions:{membership_id}
authz:api-key:{public_id}
authz:project-policy:{project_id}
```

Cache keys are derived from trusted context. Never build a cache key from an unvalidated tenant parameter that can be swapped by the caller.

## 8. Critical Invariant

For every resource `R`:

```text
IF principal.organization_id != R.organization_id
THEN authorization must never succeed
```

For project-scoped resources, also require:

```text
IF principal.project_id != R.project_id
THEN runtime access must never succeed
```

## 9. Testing

1. Cross-tenant project access denied.
2. Cross-tenant provider access denied.
3. API key from Project A accessing Project B denied.
4. Suspended membership with stale cache denied.
5. Client-supplied organization ID cannot widen scope.
6. Audit log export is organization-scoped.

## 10. Related Documents

- [`authorization-architecture.md`](authorization-architecture.md)
- [`rbac-model.md`](rbac-model.md)
- [`security-testing.md`](security-testing.md)
- `../11-security/tenant-isolation.md`
- `../17-data-architecture/database-schema.md`
- [`../design/decisions/ADR-029-04-rbac-authorization.md`](../design/decisions/ADR-029-04-rbac-authorization.md)
