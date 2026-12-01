# ADR-028-003: Tenant Isolation Strategy

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-003` from the Step 28 data architecture decision list.

## 3. Context

Multiple tenants share the gateway while sensitive configuration, usage, audit, and credential metadata must remain separated. Tenant identity must come from authenticated context, not from request JSON or a key prefix. A shared PostgreSQL database with bounded-context schemas is the chosen persistence topology; isolation must therefore be enforced in repository contracts and may be reinforced in the database.

## 4. Decision

1. Derive `tenant_id` from the authenticated request context and carry it through application use cases and background jobs.
2. Include `tenant_id` on every tenant-owned record in every schema.
3. Repository queries include tenant scope for every tenant-owned read, write, update, delete, count, and existence check.
4. Expose unscoped repository operations only for explicitly authorized platform administration, with separate authorization and audit events.
5. Treat PostgreSQL Row-Level Security as optional defense in depth. When enabled, set tenant context per transaction, clear it at transaction end, and verify no context leaks between pooled connections.
6. Do not treat schema namespace as a security boundary; schema ownership is not tenant isolation.
7. Include tenant scope in Redis keys and object-storage paths, and validate ownership before reads or signed access.
8. Treat `key_prefix` as a non-secret lookup hint only; it never establishes tenant identity or authorization.
9. Verify tenant isolation with automated cross-tenant tests in [`../../15-testing/multi-tenant-isolation-testing.md`](../../15-testing/multi-tenant-isolation-testing.md).

## 5. Consequences

### Positive

1. Isolation is enforced at the data-access boundary used by every use case.
2. Optional RLS provides a second layer without becoming the only control.
3. Tenant context remains consistent across jobs, caches, archives, and audit events.
4. Cross-tenant defects are testable with explicit repository contracts.

### Negative

1. Every new repository method must be reviewed for tenant scope.
2. RLS context management adds complexity with connection pooling.
3. Platform-admin queries need careful authorization and auditing.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Application-only trust without repository contracts | A single missed predicate could expose another tenant's data |
| Database per tenant | High operational, migration, backup, and failover cost for the current stage |

## 7. Related Documents

- [`ADR-028-002-bounded-context-schemas.md`](ADR-028-002-bounded-context-schemas.md)
- [`ADR-028-004-credential-storage.md`](ADR-028-004-credential-storage.md)
- [`../../11-security/tenant-isolation.md`](../../11-security/tenant-isolation.md)
- [`../../11-security/authorization-and-rbac.md`](../../11-security/authorization-and-rbac.md)
- [`../../06-architecture/repository-pattern.md`](../../06-architecture/repository-pattern.md)
- [`../../15-testing/multi-tenant-isolation-testing.md`](../../15-testing/multi-tenant-isolation-testing.md)
