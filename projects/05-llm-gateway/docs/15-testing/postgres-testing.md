# PostgreSQL Testing

## 1. Purpose

Define real PostgreSQL tests for migrations, repository queries, constraints, transactions, concurrency, and the transactional outbox.

Mocks cannot prove SQL, indexes, constraints, or transaction behavior. Repository integration tests use a real database started through Testcontainers.

## 2. Harness

| Element | Requirement |
|---|---|
| Instance | Pinned PostgreSQL image started per test run |
| Schema | Isolated schema or database with migrations applied from scratch |
| Connection | Test-scoped pool with bounded acquisition and statement timeouts |
| Data | Unique tenant identifiers and non-shared rows |
| Lifecycle | Explicit readiness wait and teardown on success or failure |
| Upgrade check | Migrations from the previous schema version also pass |

Migration rules are defined in `../16-infrastructure/database-migrations-and-testing.md`.

## 3. Compact Example

```rust
#[tokio::test]
async fn duplicate_usage_key_does_not_duplicate_outbox_event() {
    let container = Postgres::default().start().await.unwrap();
    let pool = container.pool().await.unwrap();
    migrate(&pool).await.unwrap();

    let repo = PostgresUsageRepository::new(pool.clone());
    let key = IdempotencyKey::new("tenant-test", "inference", "key-1").unwrap();

    repo.record(&key, &usage()).await.unwrap();
    let err = repo.record(&key, &usage()).await.unwrap_err();

    assert!(err.is_unique_violation());
    assert_eq!(repo.outbox_count_for(&key).await.unwrap(), 1);
}
```

Use synthetic values only; no real key, prompt, completion, or credential belongs in the fixture.

## 4. Test Matrix

| Area | Scenario | Assertion |
|---|---|---|
| Migrations | Fresh schema and previous-version upgrade | All migrations apply; schema matches expected version |
| Repository queries | Save and load an aggregate by tenant and identifier | Mapping preserves identifier, status, and version |
| Foreign keys | Insert row with missing parent | Database rejects the write with the expected constraint |
| Unique constraints | Reuse a tenant-scoped idempotency key | Second insert fails; first record unchanged |
| Transactions | Multi-repository write followed by error | All writes roll back; no partial state remains |
| Optimistic locking | Two readers load version `n`; first commits | Second update conflicts and does not overwrite newer state |
| Tenant scoping | Query with another tenant's identifier | No cross-tenant row is returned |
| Pagination | Keyset page after `(created_at, id)` | Stable ordered page without duplicates or offset drift |
| Concurrent updates | Parallel claims on the same row | Exactly one claim succeeds under the documented isolation level |
| Transactional outbox | Business state and event appended in one transaction | Commit persists both; rollback persists neither |

## 5. Concurrency Rules

1. Start concurrent transactions from a known version and observe all outcomes.
2. Assert conflict detection rather than relying on sleep timing.
3. Retry a serialization failure only in a fresh transaction with a bounded attempt count.
4. Do not hold a transaction open while waiting on Redis, a provider, or a client.
5. Verify tenant-leading indexes with `EXPLAIN` on representative data volume.

Transaction boundaries are defined in `../06-architecture/transaction-management.md` and `../13-reliability/database-resilience.md`.

## 6. Query Checks

| Check | Requirement |
|---|---|
| Point lookup | Uses the tenant-scoped index |
| Keyset pagination | Uses `(tenant_id, created_at, id)` ordering |
| N+1 detection | Fixed query count for a bounded batch |
| Projection | Only required columns returned |
| Outbox claim | Uses the pending-event index with bounded batch size |

Query shape and freshness contracts belong to `../14-performance/database-performance.md`.

## 7. CI Gates

| Gate | Requirement |
|---|---|
| Pull request | Migration and repository test suite with a pinned image |
| Merge check | Constraint, transaction, tenant-scope, and outbox tests pass |
| Nightly | Concurrent update and upgrade-path tests pass |
| Release | Migration duration checked against representative data volume |

Failures report migration version, schema state, and safe constraint names; credentials are never logged.

## 8. Related Documents

- `../03-domain-modeling/`
- `../05-application/`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/`
- `../13-reliability/fault-injection-testing.md`
- `../17-data-architecture/database-schema.md`
- `../17-data-architecture/consistency-and-transactions.md`
- `../16-infrastructure/`
