# Repository Pattern

## 1. Purpose

Define repository responsibilities, ports, adapters, and aggregate ownership for `llm-gateway`.

A repository provides a collection-like interface for loading and persisting aggregates. It hides SQL, connection handling, and transaction mechanics from the application and domain layers.

The domain defines what the application needs to persist. Infrastructure determines how persistence happens.

## 2. Dependency Direction

```text
Application use case
        |
        v
Repository port (Rust trait)
        |
        v
Infrastructure adapter (PostgreSQL)
        |
        v
Tables · SQL · Transactions
```

The application knows the repository contract but not the PostgreSQL implementation.

The domain layer must not contain SQL, SQLx types, connection pools, or transaction objects.

## 3. Repository Interface

```rust
#[async_trait::async_trait]
pub trait InferenceRepository: Send + Sync {
    async fn find_by_id(
        &self,
        id: &LogicalRequestId,
    ) -> Result<Option<LogicalRequest>, RepositoryError>;

    async fn save(
        &self,
        inference: &LogicalRequest,
    ) -> Result<(), RepositoryError>;
}
```

This expresses domain-oriented operations.

A repository must not expose persistence implementation details:

```rust
async fn execute_sql(&self, query: &str) -> Result<(), SqlxError>;
```

That would turn the repository into a general-purpose SQL utility and couple use cases to the database.

## 4. Responsibilities

A repository should:

- Load an aggregate.
- Persist an aggregate.
- Reconstitute domain objects from persisted records.
- Preserve aggregate consistency.
- Translate persistence failures into application-owned errors.

A repository should not:

- Implement HTTP endpoints.
- Execute provider requests.
- Decide routing policies.
- Calculate business pricing.
- Publish integration events.
- Commit part of a multi-repository business operation.

Repository boundaries are derived from aggregates, not tables. See `docs/03-domain-modeling/aggregate-design.md`.

## 5. Aggregate Persistence Boundaries

| Aggregate root | Repository |
|---|---|
| `LogicalRequest` | `InferenceRepository` |
| `ProviderAttempt` | `ProviderAttemptRepository` |
| `Organization` | `OrganizationRepository` |
| `Tenant` | `TenantRepository` |
| `Provider` | `ProviderRepository` |
| `RoutingPolicy` | `RoutingPolicyRepository` |
| `ApiKey` | `ApiKeyRepository` |
| `UsageRecord` | `UsageRepository` |

This is a proposed starting point. The final list must follow confirmed aggregate boundaries.

`ProviderAttempt` is currently a separate aggregate in the Inference context. The `ProviderAttempt*` event ownership conflict is recorded as DEC-012-12 in `docs/07-domain/domain-events.md`.

Not every table needs a repository:

- `inference_requests` may be an internal persistence table.
- `provider_credentials` should be accessed through a secret-management port.
- `integration_outbox` and `integration_inbox` belong to event delivery.
- `inference_attempts` may be persisted through the owning aggregate repository if the aggregate boundary changes.

## 6. Rust Adapter Example

```rust
pub struct PostgresInferenceRepository {
    pool: sqlx::PgPool,
}

impl PostgresInferenceRepository {
    pub fn new(pool: sqlx::PgPool) -> Self {
        Self { pool }
    }
}

#[async_trait::async_trait]
impl InferenceRepository for PostgresInferenceRepository {
    async fn find_by_id(
        &self,
        id: &LogicalRequestId,
    ) -> Result<Option<LogicalRequest>, RepositoryError> {
        todo!()
    }

    async fn save(
        &self,
        inference: &LogicalRequest,
    ) -> Result<(), RepositoryError> {
        todo!()
    }
}
```

SQLx appears in the infrastructure adapter, not in the domain interface.

Dependencies expected for the eventual implementation:

- `sqlx` for asynchronous PostgreSQL access.
- `async-trait` where async trait definitions need it.
- `uuid` for identifiers.
- `chrono` for timestamps.
- `serde` for serialization where required.

## 7. Domain Models, Persistence Models, DTOs, and Events

| Model | Responsibility | Example |
|---|---|---|
| Domain model | Business behavior and invariants | `LogicalRequest` |
| Persistence model | Database representation | `InferenceRow` |
| API DTO | HTTP request or response representation | `ChatCompletionRequest` |
| Integration event | Cross-context contract | `InferenceCompletedV1` |

These models must not be casually merged.

```rust
#[derive(sqlx::FromRow)]
pub struct InferenceRow {
    pub id: uuid::Uuid,
    pub organization_id: uuid::Uuid,
    pub model_id: uuid::Uuid,
    pub status: String,
    pub version: i64,
}
```

The domain model must not derive `sqlx::FromRow` or depend on HTTP serialization just to avoid mapping functions.

API DTO boundaries are documented in `docs/04-api/error-responses.md`. Integration contracts are documented in `docs/03-domain-modeling/integration-events.md`.

## 8. Data Mapping

Mapping from a persistence record to a domain object:

```rust
impl TryFrom<InferenceRow> for LogicalRequest {
    type Error = RepositoryError;

    fn try_from(row: InferenceRow) -> Result<Self, Self::Error> {
        let status = InferenceStatus::try_from(row.status.as_str())?;

        LogicalRequest::reconstitute(
            LogicalRequestId::from(row.id),
            ModelId::from(row.model_id),
            status,
            row.version,
        )
        .map_err(RepositoryError::Mapping)
    }
}
```

Reverse mapping:

```rust
impl From<&LogicalRequest> for InferenceRow {
    fn from(inference: &LogicalRequest) -> Self {
        Self {
            id: inference.id().into(),
            organization_id: inference.organization_id().into(),
            model_id: inference.model_id().into(),
            status: inference.status().to_string(),
            version: inference.version(),
        }
    }
}
```

`reconstitute` is a conceptual domain factory. It restores persisted state while validating structural invariants. It must not replay creation-time side effects.

Mapping code belongs in infrastructure, close to the database adapter. It should be explicit and testable.

## 9. Repository Errors

```rust
#[derive(Debug, thiserror::Error)]
pub enum RepositoryError {
    #[error("Aggregate not found")]
    NotFound,

    #[error("Aggregate was modified concurrently")]
    ConcurrencyConflict,

    #[error("Persisted data could not be mapped to the domain model")]
    Mapping,

    #[error("Persistence operation failed")]
    PersistenceFailure,
}
```

SQLx and constraint errors are translated here. Application use cases handle these gateway-owned errors. See `docs/06-architecture/error-handling.md`.

## 10. Transaction-Scoped Repositories

A repository holding only a `PgPool` is not sufficient when multiple repositories must participate in one business transaction.

```rust
pub struct PostgresUnitOfWork {
    pool: sqlx::PgPool,
}
```

Application use cases can receive a transaction-scoped context and pass it to repositories:

```rust
#[async_trait::async_trait]
pub trait InferenceRepository: Send + Sync {
    async fn save_with(
        &self,
        tx: &TransactionContext,
        inference: &LogicalRequest,
    ) -> Result<(), RepositoryError>;
}
```

The application defines the business transaction boundary. Infrastructure owns the SQL transaction.

Never allow a repository to silently commit part of a multi-repository business operation. See `docs/06-architecture/transaction-management.md`.

## 11. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Domain-to-record and record-to-domain mapping |
| Unit | Error translation |
| Integration | Save and load an aggregate |
| Integration | Invalid persisted status values |
| Integration | Unique idempotency keys |
| Integration | Optimistic concurrency conflicts |
| Integration | Multi-repository rollback |
| Integration | Outbox records commit with state changes |
| Application test | Repository ports replaced with test doubles |

Repository integration tests should use a real PostgreSQL test instance. See `docs/16-infrastructure/database-migrations-and-testing.md`.

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-014-01 | Repository abstraction uses Rust traits | Proposed |
| DEC-014-03 | Database access uses SQLx | Proposed |
| DEC-014-04 | One repository per aggregate root | Proposed |
| DEC-014-05 | Persistence mapping is explicit | Proposed |
| DEC-014-10 | Domain has no SQLx or SQL dependencies | Proposed |

## 13. Related Documents

- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/05-application/application-layer.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
