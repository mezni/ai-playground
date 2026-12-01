# ADR-023-06: Database Migration Strategy

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-06` from the Step 23 deployment decision list.

## 3. Context

Rolling deployments allow old and new application versions to coexist. Schema changes must not break either version during the transition.

## 4. Decision

Use expand-and-contract migrations:

1. Add new schema structures without removing old ones.
2. Deploy application code compatible with both structures.
3. Backfill controlled batches where needed.
4. Switch reads and writes to the new structure.
5. Remove old structures in a later release.
6. Run migrations as a controlled job, not from every application replica.

## 5. Consequences

### Positive

1. Safer rolling deployments.
2. Reduced downtime.
3. Clear path for backward compatibility.
4. Easier staged validation.

### Negative

1. More releases per schema change.
2. Temporary duplication of schema elements.
3. Application code must support compatibility windows.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Startup migrations on every replica | Race conditions and unsafe rollout |
| Immediate destructive rename | Breaks old replicas |
| Schema rollback as default | Often unsafe after writes |
| Manual production SQL | Weak audit and repeatability |

## 7. Related Documents

- `docs/12-deployment/database-migration-strategy.md`
- `docs/12-deployment/artifact-versioning.md`
- `docs/06-architecture/persistence-strategy.md`
