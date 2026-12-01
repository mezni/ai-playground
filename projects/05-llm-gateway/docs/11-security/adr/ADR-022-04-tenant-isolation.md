# ADR-022-04: Tenant Isolation Strategy

## 1. Status

Proposed — 2026-11-29

## 2. Context

The gateway serves multiple tenants in shared infrastructure. A tenant identifier supplied by a client is not proof of authorization.

## 3. Decision

Enforce tenant isolation across layers:

1. Resolve tenant from authenticated API key or admin context.
2. Build a trusted `RequestContext`.
3. Scope every tenant-owned query by tenant ID.
4. Use shared PostgreSQL tables with mandatory `tenant_id` initially.
5. Consider Row-Level Security as defense in depth.
6. Scope Redis keys, cache lookups, background jobs, usage records, audit records, and telemetry queries.
7. Verify resource ownership in admin endpoints.

## 4. Consequences

### Positive

1. Consistent isolation model.
2. Simpler schema than per-tenant databases.
3. Testable authorization boundary.
4. Tenant-safe observability.

### Negative

1. Every query must include tenant scope.
2. RLS context must not leak across pooled connections.
3. Mixed workloads share infrastructure.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Separate database per tenant | High operational cost initially |
| Trust client tenant ID | Critical authorization flaw |
| Application checks only at HTTP layer | Insufficient for jobs and repositories |

## 6. Security Trade-offs

Shared tables improve operability but require disciplined query scoping and defense-in-depth testing.

## 7. Related Documents

- `docs/11-security/tenant-isolation.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
