# ADR-028-002: Bounded-Context Schemas

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-002` from the Step 28 data architecture decision list.

## 3. Context

The gateway spans multiple bounded contexts with different owners, lifecycles, and retention rules. A flat schema obscures ownership and invites accidental coupling. Separate databases would add operational cost and cross-database transaction complexity without being required for the initial modular architecture.

## 4. Decision

1. Use one PostgreSQL database with explicit schemas owned by bounded contexts: `identity`, `security`, `provider`, `routing`, `governance`, `billing`, `configuration`, `audit`, `integration`, and `operations`.
2. Assign every table to exactly one owning schema and record ownership in migrations and repository contracts.
3. Keep tenant-owned records scoped by `tenant_id` regardless of schema, as required by [`ADR-028-003`](ADR-028-003-tenant-isolation.md).
4. Access tables through owning repositories and application services; avoid ad hoc cross-schema joins in domain logic.
5. The schema namespace is not a security boundary; it is an organizational boundary only.
6. Reconcile earlier illustrative schema sketches with this canonical set during migration review.
7. Preserve separate retention and archive rules per data class in [`../data-retention.md`](../data-retention.md).

## 5. Consequences

### Positive

1. Ownership and migration responsibility are visible in the database structure.
2. Context boundaries are reinforced by repository contracts.
3. A shared database keeps transactional outbox and cross-context consistency practical.
4. Retention and backup policies can be applied by class and schema.

### Negative

1. Cross-context queries require explicit read models or service calls.
2. Migration ordering must respect schema ownership and dependencies.
3. Teams must resist treating schema separation as isolation.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Single `public` schema | Hides ownership and increases unintended coupling |
| Separate database per bounded context | Adds failover, backup, and transaction complexity without a current requirement |

## 7. Related Documents

- [`ADR-028-001-postgresql-primary-database.md`](ADR-028-001-postgresql-primary-database.md)
- [`ADR-028-003-tenant-isolation.md`](ADR-028-003-tenant-isolation.md)
- [`../data-retention.md`](../data-retention.md)
- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
- [`../../06-architecture/repository-pattern.md`](../../06-architecture/repository-pattern.md)
- [`../../02-domain-discovery/context-map.md`](../../02-domain-discovery/context-map.md)
