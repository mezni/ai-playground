# Multi-Tenant Isolation Testing

## 1. Purpose

Verify that multi-tenancy is a security boundary. Tenant identity is derived only from trusted authentication context: an authenticated API key for `/v1` or an administrator session for `/admin/v1`. Request headers, query parameters, and body fields are never sources of tenant identity.

## 2. Trusted Context

| Step | Required behavior |
|---|---|
| Extract credential | Read API key or administrator session credential |
| Authenticate | Verify signature, expiry, revocation, and status |
| Resolve tenant | Load tenant ID from the authenticated credential record |
| Build context | Populate trusted request context with tenant ID, principal, and permissions |
| Authorize | Verify permission and target resource ownership |
| Scope | Apply tenant scope to every repository, cache, job, usage, and audit operation |

A URL `tenant_id` is a resource selector, not proof of authorization. An untrusted `X-Tenant-Id` header must be ignored or rejected.

## 3. Isolation Matrix

| Area | Tenant A action | Tenant B resource | Expected result |
|---|---|---|---|
| API keys | Use `<synthetic-key>` for tenant A against tenant B route | Tenant B endpoint or resource | Denied; no provider call |
| Model access | Request a model enabled only for tenant B | Tenant B model or alias | HTTP 403 `permission_denied` or HTTP 404 by disclosure policy |
| Routing | Invoke a tenant A alias that resolves to tenant B provider configuration | Tenant B route | Denied before provider selection |
| Usage | Query usage with tenant A context | Tenant B usage records | Empty or denied according to endpoint policy; no tenant B data |
| Budgets | Spend against tenant A budget | Tenant B budget | Tenant B counters unchanged |
| Rate limits | Exhaust tenant A limit | Tenant B key or tenant limit | Tenant B remains unaffected |
| Configuration | Read or update configuration | Tenant B provider, model, alias, or routing rule | Denied; configuration version unchanged |
| Admin users | Assign tenant A role to tenant B user | Tenant B membership | Denied unless explicit platform permission allows it |
| Audit logs | Filter audit records | Tenant B events | Denied for tenant admins; platform access emits its own audit event |

## 4. Negative Tests

| Test | Setup | Expected |
|---|---|---|
| Guessed tenant IDs | Call opaque resource IDs from tenant A | Denied; no enumeration signal or data returned |
| URL replacement | Replace `tenant_id` in an admin URL with tenant B | Permission and ownership checks reject the request |
| Body resource ID substitution | Send tenant B `resource_id` in a tenant A request body | Ownership validation rejects before mutation |
| Replay key against other tenant | Reuse tenant A `<synthetic-key>` with tenant B scope | HTTP 401 or 403; security event recorded; no provider request |
| Audit access | Query `/admin/v1/audit-logs` for tenant B | Denied for tenant A admin; platform access audited |
| Untrusted tenant header | Send `X-Tenant-Id: tenant_b` with tenant A credential | Header ignored or rejected; tenant A context remains authoritative |
| Untrusted body tenant | Include `tenant_id` for tenant B in `/v1` inference body | Field rejected or ignored per DTO policy; identity unchanged |
| Cache key collision | Use matching logical keys across tenants | Separate cache entries; no cross-tenant read |
| Background job context | Queue a job with foreign tenant context | Re-authorized or rejected before side effects |
| Outbox replay | Replay a tenant A event with altered tenant metadata | Event rejected or scoped back to authenticated tenant |

## 5. Layer Assertions

| Layer | Requirement |
|---|---|
| API | Authentication before tenant context; authorization before use case execution |
| Persistence | Every tenant-owned query includes trusted tenant scope; RLS is defense in depth only |
| Cache | Tenant scope in keys and ownership validation before reads |
| Jobs | Trusted tenant context carried in payload and re-authorized before sensitive work |
| Telemetry | Tenant ID included only in tenant-safe contexts; filters enforced in backend |
| Audit | Complete actor, tenant, action, resource, timestamp, and result; no secrets or content |

## 6. Admin Boundary

1. Authenticate the administrator.
2. Verify the required permission.
3. Resolve the allowed organization and tenant scope.
4. Verify ownership of the target resource.
5. Record an audit event for any cross-tenant platform action.

Failure at any step denies the request. Frontend filtering is never an isolation control.

## 7. CI Gates

| Gate | Tests |
|---|---|
| Pull request | Context derivation, DTO tenant-field rejection, and header tampering tests |
| Merge check | Full isolation matrix with tenant A and tenant B fixtures |
| Merge check | Audit, cache, job, and persistence scope assertions |
| Security review | Negative tests reviewed against the threat model before release |

## 8. Acceptance

Isolation testing is accepted when every cross-tenant path fails closed, tenant identity comes only from trusted authentication context, no negative test returns or mutates tenant B data, and every sensitive administrative or cross-tenant action has a complete audit event.

## 9. Related Documents

- [API Architecture](../04-api/api-architecture.md)
- [Error Responses](../04-api/error-responses.md)
- [Admin Authentication](../11-security/admin-authentication.md)
- [API Key Management](../11-security/api-key-management.md)
- [Authorization and RBAC](../11-security/authorization-and-rbac.md)
- [Audit Logging](../11-security/audit-logging.md)
- [Security Testing Strategy](../11-security/security-testing-strategy.md)
- [Tenant Isolation](../11-security/tenant-isolation.md)
- [Authorization and Tenant Isolation](../11-security/foundations/authorization-and-tenant-isolation.md)
- [Data Protection and Audit](../11-security/foundations/data-protection-and-audit.md)
- [Fault-Injection Testing](../13-reliability/fault-injection-testing.md)
- [Observability Security](../18-operations/observability-security.md)
- [Structured Logging](../18-operations/structured-logging.md)
- [API Contract Testing](./api-contract-testing.md)
- [End-to-End Testing](./end-to-end-testing.md)
