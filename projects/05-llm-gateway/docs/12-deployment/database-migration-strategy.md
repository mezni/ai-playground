# Database Migration Strategy

## 1. Purpose

Define safe schema evolution during rolling deployments.

## 2. Strategy

Use expand-and-contract migrations:

1. Expand: add new structures without removing old ones.
2. Dual compatibility: application reads old and new forms and writes consistently.
3. Backfill: migrate existing records in controlled batches.
4. Switch: application reads and writes the new form.
5. Contract: remove old structures after all old versions are retired.

## 3. Column Rename Example

```text
1. Add new_column.
2. Deploy code that reads old_column and new_column.
3. Write to both where required.
4. Backfill new_column.
5. Deploy code that uses new_column.
6. Remove old_column in a later release.
```

## 4. Migration Rules

1. Run migrations as a controlled deployment job.
2. Never let every replica run production migrations at startup.
3. Use migration locking or a single executor.
4. Prefer additive changes.
5. Avoid long-running table locks.
6. Back up critical data before destructive migrations.
7. Test migration and rollback procedures.
8. Treat substantial data migrations separately from schema migrations.

## 5. Rolling Deployment Constraint

Old and new application versions may coexist temporarily. Every migration step must remain compatible with both versions until the old version is fully retired.

## 6. Rollback Warning

Rolling back application code does not necessarily roll back database schema safely. Schema rollback requires a separate design.

## 7. Validation

CI validates:

1. Migration syntax.
2. Migration ordering.
3. Compatibility with current schema.
4. Backfill batch behavior.
5. Rollback or forward-fix plan.

## 8. Related Documents

- `artifact-versioning.md`
- `release-management.md`
- `docs/06-architecture/persistence-strategy.md`
