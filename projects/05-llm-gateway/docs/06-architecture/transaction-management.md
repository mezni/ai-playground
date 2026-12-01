# Transaction Management

## 1. Purpose

Define transaction boundaries and Unit of Work behavior for `llm-gateway` application use cases.

A transaction boundary determines which operations must commit or roll back together. It is a consistency decision, not an implementation detail to be hidden inside repositories.

## 2. Consistency Strategies

| Situation | Strategy |
|---|---|
| One aggregate state change | Local database transaction |
| Multiple aggregates sharing a database and requiring atomicity | Local transaction coordinated by the use case |
| Committed state must reliably produce an event | Transactional Outbox |
| External provider call | Outside any database transaction |
| Workflow spanning multiple transactions | Explicit lifecycle states and recovery |
| Analytics or read models | Eventual consistency where acceptable |

Do not use eventual consistency for a safety-critical authorization or hard budget decision without an explicit enforcement strategy.

## 3. Unit of Work

A Unit of Work coordinates persistence operations within a transaction.

```rust
#[async_trait::async_trait]
pub trait UnitOfWork: Send + Sync {
    async fn commit(&self) -> Result<(), TransactionError>;
    async fn rollback(&self) -> Result<(), TransactionError>;
}
```

This is a conceptual contract. In a production Rust implementation, repository interfaces may instead receive a transaction-scoped context.

```rust
#[async_trait::async_trait]
pub trait TransactionProvider: Send + Sync {
    async fn begin(&self) -> Result<TransactionContext, TransactionError>;
}
```

A repository that participates in that transaction can accept the context explicitly:

```rust
#[async_trait::async_trait]
pub trait InferenceRepository: Send + Sync {
    async fn find_by_id(
        &self,
        id: &LogicalRequestId,
    ) -> Result<Option<LogicalRequest>, RepositoryError>;

    async fn save_with(
        &self,
        tx: &TransactionContext,
        inference: &LogicalRequest,
    ) -> Result<(), RepositoryError>;
}
```

Lifetimes on `TransactionContext` are elided for clarity.

The transaction provider and context belong to the application boundary. PostgreSQL and SQLx types remain in infrastructure.

## 4. Inference Execution Transactions

Accepting and executing an inference is a multi-transaction workflow, not one large database transaction.

```text
Transaction 1:
  Create logical request
  Save idempotency record
  Commit

External operation:
  Call provider
  Handle retry and fallback

Transaction 2:
  Save inference result
  Save usage information or usage event
  Insert Outbox events
  Commit
```

Rules:

- Do not hold a database transaction open during a slow provider HTTP request.
- Persist accepted inference state before executing long-running work when durable acceptance is required.
- Persist the inference outcome and Outbox records atomically when they must be consistent.
- Use idempotency keys to prevent duplicate client submissions.
- Use compensation or explicit recovery states for workflows spanning multiple transactions.

## 5. Outbox Atomicity

Business state and its integration events are written in the same transaction.

```text
BEGIN TRANSACTION

1. Update LogicalRequest state.
2. Insert integration event into integration_outbox.

COMMIT
```

If the commit succeeds, the event will eventually be published. If the commit fails, neither the state nor the event is visible.

Publication itself is asynchronous and at-least-once. See `docs/03-domain-modeling/event-delivery-and-outbox.md`.

## 6. Concurrency

Aggregates use expected versions to protect against lost updates.

- A repository update based on version N succeeds only if the stored version is still N.
- A mismatch is a concurrency conflict, not a silent overwrite.
- The application returns an explicit error or applies a documented retry policy.

See `docs/03-domain-modeling/repository-boundaries.md`.

## 7. Failure Scenarios

| Scenario | Expected behavior |
|---|---|
| Provider call fails | No long-lived transaction remains open |
| Commit fails after provider success | Apply recovery policy; duplicate provider effects must be avoided |
| Outbox insert fails | Transaction rolls back; no committed fact without its event |
| Idempotency record conflicts | Return the original result or conflict per policy |
| Consumer fails downstream | Outbox retries; consumer must be idempotent |
| Process crashes between transactions | Explicit lifecycle state allows recovery |
| Concurrent aggregate updates | One succeeds; others receive a conflict |

A provider call can succeed while the subsequent local commit fails. This workflow needs idempotency, a recovery state, or a reconciliation procedure. It must not be treated as impossible.

## 8. Operational Rules

- Set database statement and transaction timeouts.
- Keep transactions short.
- Avoid network calls inside transactions.
- Define isolation requirements explicitly when concurrency matters.
- Do not rely on ambient transactions hidden in adapters.
- Make transaction ownership visible in the use case.
- Log transaction failures with correlation identifiers, not sensitive payloads.

## 9. SQLx Unit of Work

A PostgreSQL implementation can expose a transaction-scoped execution helper.

```rust
pub struct PostgresUnitOfWork {
    pool: sqlx::PgPool,
}

impl PostgresUnitOfWork {
    pub async fn execute<T, F>(
        &self,
        operation: F,
    ) -> Result<T, TransactionError>
    where
        F: for<'a> FnOnce(
            &'a mut sqlx::Transaction<'_, sqlx::Postgres>
        ) -> futures::future::BoxFuture<
            'a,
            Result<T, TransactionError>
        >,
    {
        todo!()
    }
}
```

This is a conceptual interface, not drop-in production Rust. The concrete implementation must handle transaction lifetimes and error conversion correctly.

A simpler alternative is to expose a transaction-scoped context to the application service and construct repositories around that context. Both designs keep transaction boundaries visible in the use case and SQL inside infrastructure.

## 10. Optimistic Concurrency Control

Multiple application instances may update the same aggregate concurrently:

- Worker A loads version 4.
- Worker B loads version 4.
- Worker A commits version 5.
- Worker B attempts to update using stale version 4.

Without concurrency control, Worker B could overwrite Worker A's changes.

Use a conditional update:

```sql
UPDATE operations.logical_requests
SET
    status = $1,
    updated_at = NOW(),
    version = version + 1
WHERE
    id = $2
    AND version = $3;
```

If zero rows are updated, the aggregate changed after it was read.

```rust
#[derive(Debug, thiserror::Error)]
pub enum RepositoryError {
    #[error("Aggregate not found")]
    NotFound,

    #[error("Aggregate was modified concurrently")]
    ConcurrencyConflict,

    #[error("Persistence operation failed")]
    PersistenceFailure,
}
```

The application decides whether to reload, retry, or return a conflict. Do not automatically retry every conflict; retry must respect idempotency and business semantics.

## 11. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Use case calls commit and rollback correctly |
| Integration | Aggregate state and outbox record commit together |
| Integration | Failed commit removes outbox record and state change |
| Integration | Provider call occurs outside the transaction |
| Integration | Idempotency record and state change commit together |
| Integration | Optimistic concurrency conflict is reported |
| Integration | Crash recovery uses explicit lifecycle states |
| Observability | Transaction failures and duration are observable |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-06 | Transactions are defined per consistency boundary | Proposed |
| DEC-013-07 | Provider network calls occur outside DB transactions | Proposed |
| DEC-013-08 | Long-running workflows use explicit lifecycle states | Proposed |
| DEC-014-06 | Application defines transaction boundary; infrastructure manages SQL transaction | Proposed |
| DEC-014-07 | Use optimistic versioning where concurrent updates are possible | Proposed |

## 13. Related Documents

- `docs/05-application/application-layer.md`
- `docs/05-application/use-cases.md`
- `docs/05-application/commands-and-queries.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/06-architecture/repository-pattern.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/03-domain-modeling/aggregate-design.md`
