# Tenant Isolation

## 1. Purpose

Define isolation across domain, application, persistence, cache, jobs, and telemetry layers.

## 2. Tenant Resolution

```text
Extract API key
      |
Authenticate API key
      |
Load API key record
      |
Resolve tenant identity
      |
Build authenticated request context
      |
Authorize requested operation
```

Tenant identity comes from the authenticated key, never from arbitrary request JSON.

## 3. Trusted Context

```rust
pub struct RequestContext {
    pub request_id: RequestId,
    pub tenant_id: TenantId,
    pub api_key_id: ApiKeyId,
    pub permissions: Vec<Permission>,
}
```

## 4. Persistence Strategy

Initial approach: shared PostgreSQL tables with mandatory `tenant_id` on tenant-owned records.

```sql
SELECT *
FROM security.api_keys
WHERE id = $1
  AND tenant_id = $2;
```

Every tenant-owned query includes tenant scope.

## 5. Row-Level Security

PostgreSQL Row-Level Security may be used as defense in depth.

If connection pooling is used:

1. Set tenant context per transaction.
2. Clear context at transaction end.
3. Verify context cannot leak between reused connections.
4. Prefer a separate least-privilege role for application access.

## 6. Redis Isolation

1. Include tenant scope in keys where appropriate.
2. Validate ownership before cache reads.
3. Do not accept tenant ID from untrusted key material.
4. Prevent cache injection across tenants.

## 7. Background Jobs

1. Carry trusted tenant context in the job payload.
2. Re-authorize before sensitive actions.
3. Scope all repository access.
4. Preserve tenant scope in audit events.

## 8. Observability

1. Logs and traces include tenant ID only in tenant-safe contexts.
2. Admin queries apply tenant scope in the backend.
3. Usage and cost queries are tenant-scoped.
4. Cross-tenant searches are denied.

## 9. Object Storage

1. Paths include tenant identity.
2. Signed URLs are scoped and short-lived.
3. Tenant ownership is checked before issuing access.
4. No guessable cross-tenant object references.

## 10. Admin Endpoints

A tenant ID in a URL is a resource selector, not proof of authorization. Every admin endpoint must:

1. Authenticate the actor.
2. Verify permission.
3. Resolve allowed scope.
4. Verify target resource ownership.

## 11. Testing

| Test | Expected |
|---|---|
| Tenant A reads Tenant B | Denied |
| Tenant A updates Tenant B | Denied |
| Cache key collision | Prevented |
| Job with foreign tenant context | Rejected or re-authorized |
| Admin URL tampering | Denied |

## 12. Related Documents

- `authorization-and-rbac.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/17-data-architecture/adr/ADR-028-003-tenant-isolation.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/10-observability/tenant-observability.md`
