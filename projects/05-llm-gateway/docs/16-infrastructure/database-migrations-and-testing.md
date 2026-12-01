# Database Migrations and Persistence Testing

## 1. Purpose

Define migration practices and repository integration testing for `llm-gateway` PostgreSQL persistence.

Schema changes are version-controlled application changes, not manual database operations.

## 2. Migration Structure

Proposed structure:

```text
migrations/
├── 0001_create_identity_schema.sql
├── 0002_create_catalog_schema.sql
├── 0003_create_routing_schema.sql
├── 0004_create_inference_schema.sql
├── 0005_create_usage_schema.sql
└── 0006_create_messaging_schema.sql
```

Use SQLx migrations initially. The migration directory may live in the infrastructure crate, with a top-level `migrations/` directory retained if that matches the workspace layout.

See `docs/06-architecture/persistence-strategy.md` for the schema design.

## 3. Migration Rules

1. Every migration has a unique ordered identifier.
2. Applied migrations are immutable.
3. Schema changes are reviewed alongside application changes.
4. Destructive changes are separated from compatibility migrations.
5. Rollback strategies are documented.
6. Production migrations are tested against a representative PostgreSQL version.
7. Migration execution is controlled during deployment.
8. Migrations never contain secrets or tenant-specific data.

Do not edit an applied migration to fix a mistake. Add a new migration.

## 4. Expand and Contract

For a breaking schema change:

```text
1. Expand
   Add the new column or table.

2. Migrate
   Backfill existing data.

3. Transition
   Deploy application code using the new structure.

4. Contract
   Remove the old structure after all consumers have migrated.
```

This supports deployments where multiple application versions may run simultaneously.

Renaming a column is treated as an expand-migrate-contract change, not a direct rename.

## 5. Deployment Considerations

- Run migrations before application code that requires the new schema.
- Keep compatibility with the previous application version during rollout.
- Test migration duration against representative data volume.
- Avoid long exclusive locks on hot tables.
- Separate data backfills from schema changes when practical.
- Define an operator-controlled failure and recovery procedure.
- Record applied migration versions in the database.

Large backfills should be batched and observable.

## 6. Testing Levels

| Test type | Tests | Database required |
|---|---|---|
| Domain unit tests | Invariants and domain behavior | No |
| Repository integration tests | SQL, mapping, constraints, transactions | Yes |
| Application use-case tests | Workflow and orchestration with test doubles | No |
| Migration tests | Schema creation and upgrades | Yes |

Domain tests and application tests must not depend on a live database.

Repository integration tests must use a real PostgreSQL instance. Mocks cannot prove that SQL, constraints, indexes, or transaction behavior are correct.

## 7. Repository Integration Test Scenarios

- Saving and loading an aggregate.
- Mapping invalid persisted status values.
- Enforcing unique idempotency keys.
- Rejecting invalid token counts.
- Detecting optimistic concurrency conflicts.
- Rolling back multi-repository transactions.
- Persisting outbox records atomically with business state.
- Handling database constraint violations.
- Enforcing tenant scoping where required.

Example outline:

```rust
#[sqlx::test]
async fn saves_and_loads_inference(
    pool: sqlx::PgPool,
) -> Result<(), Box<dyn std::error::Error>> {
    let repository = PostgresInferenceRepository::new(pool);

    let inference = valid_logical_request();
    repository.save(&inference).await?;

    let loaded = repository
        .find_by_id(&inference.id())
        .await?
        .expect("inference should exist");

    assert_eq!(loaded.id(), inference.id());
    assert_eq!(loaded.status(), inference.status());

    Ok(())
}
```

This is a test outline. Complete it when the repository adapter is implemented.

## 8. Test Isolation

Each integration test should:

- Start from a known schema state.
- Use isolated data or a rolled-back transaction.
- Avoid depending on execution order.
- Avoid shared mutable fixtures.
- Clean up or reset database state.
- Use deterministic identifiers where possible.

Testcontainers can be introduced when local and CI environments need isolated PostgreSQL instances.

## 9. CI Considerations

- Run SQLx migrations against the CI database before integration tests.
- Pin the PostgreSQL version used in CI.
- Run migration upgrade paths from the previous schema version.
- Report migration and test failures with actionable logs.
- Keep credentials out of logs and repository files.
- Separate fast unit tests from database-backed integration tests.
- Run security checks for sensitive values in schema and migration files.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-014-08 | Use SQLx migrations | Proposed |
| DEC-014-09 | Test repositories with PostgreSQL integration tests | Proposed |

## 11. Related Documents

- `docs/06-architecture/repository-pattern.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/12-deployment/database-migration-strategy.md`
- `docs/13-reliability/database-resilience.md`
- `docs/15-testing/postgres-testing.md`
- `docs/15-testing/redis-testing.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/17-data-architecture/indexing-and-partitioning.md`
- `docs/17-data-architecture/consistency-and-transactions.md`
