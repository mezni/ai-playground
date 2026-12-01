# Commands and Queries

## 1. Purpose

Define Command–Query Separation (CQS) for `llm-gateway` application contracts.

CQS separates operations that change state from operations that return information. It is an application-layer contract discipline, not a requirement to introduce separate databases or a full CQRS architecture.

## 2. Commands

A command requests a state change.

| Command | Effect |
|---|---|
| `CreateInference` | Accept and register an inference request |
| `ExecuteInference` | Execute an accepted inference |
| `RecordUsage` | Record calculated usage |
| `UpdateProviderHealth` | Update provider health state |
| `RevokeApiKey` | Revoke an API credential |
| `UpdateRoutingPolicy` | Change routing configuration |

Command contracts:

- Named with an imperative verb.
- Contain only the data required to perform the use case.
- Carry correlation and idempotency information where appropriate.
- Return success, a result, or an explicit application error.
- Do not carry HTTP request or response types.

Example:

```rust
#[derive(Debug, Clone)]
pub struct UpdateProviderHealthCommand {
    pub provider_id: ProviderId,
    pub status: ProviderHealthStatus,
    pub observed_at: DateTime<Utc>,
    pub correlation_id: String,
}

#[async_trait::async_trait]
pub trait UpdateProviderHealthUseCase: Send + Sync {
    async fn execute(
        &self,
        command: UpdateProviderHealthCommand,
    ) -> Result<(), ApplicationError>;
}
```

## 3. Queries

A query retrieves information without changing domain state.

| Query | Result |
|---|---|
| `GetInference` | Inference state |
| `GetProvider` | Provider details |
| `ListModels` | Available models |
| `GetUsageSummary` | Usage totals |
| `GetRoutingPolicy` | Routing policy configuration |

Example:

```rust
#[derive(Debug, Clone)]
pub struct GetProviderQuery {
    pub provider_id: ProviderId,
}

#[derive(Debug, Clone)]
pub struct GetProviderResult {
    pub provider: ProviderDetails,
}

#[async_trait::async_trait]
pub trait GetProviderUseCase: Send + Sync {
    async fn execute(
        &self,
        query: GetProviderQuery,
    ) -> Result<GetProviderResult, ApplicationError>;
}
```

A query must not publish events, mutate aggregates, or write to the outbox.

## 4. Commands versus Events

Commands describe what should happen. Events describe what has happened.

| Command | Event |
|---|---|
| `ExecuteInference` | `InferenceRequested` |
| `RecordUsage` | `UsageRecorded` |
| `UpdateProviderHealth` | `ProviderHealthChanged` |
| `StartProviderAttempt` | `ProviderAttemptStarted` |

Event naming and ownership are documented in `docs/07-domain/domain-events.md`.

## 5. Validation and Authorization

| Concern | Owner |
|---|---|
| HTTP syntax and shape | API boundary |
| Command structure and required fields | Application use case |
| Business invariants | Aggregate or domain service |
| Authorization and tenant scope | Application policy port |
| Database constraints | Infrastructure |

The application layer must not trust that API validation covered business rules. Structural validation at the API boundary is not a substitute for domain invariants.

## 6. Idempotency and Correlation

Commands that may be retried after an uncertain failure must define an idempotency policy.

Recommended fields for such commands:

- `idempotency_key`: client or gateway-generated key.
- `correlation_id`: end-to-end operation identifier.
- `causation_id`: optional cause of the command.
- `tenant_id` or organization scope where applicable.

The idempotency record and the state change should be committed atomically when they must remain consistent. See `docs/06-architecture/transaction-management.md`.

## 7. Query Models

Not every read requires loading an aggregate.

Administrative dashboards and analytics can use dedicated read models or query services:

- Request history.
- Provider health dashboard.
- Token usage by project.
- Cost by provider and model.
- API key activity.
- Routing decision history.

These models may be denormalized and eventually consistent when the use case permits it.

Do not use a dashboard read model as the source of truth for security-sensitive authorization or hard budget enforcement.

## 8. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Command and query construction |
| Unit | Application use case called with expected input |
| Unit | Read model mapping to query results |
| Integration | Idempotency record and state change commit together |
| Integration | Queries do not mutate state |
| Contract | API DTO to command mapping |
| Security | Tenant scope is enforced for reads and writes |

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-03 | Use cases have explicit command/query contracts | Proposed |

## 10. Related Documents

- `docs/05-application/application-layer.md`
- `docs/05-application/use-cases.md`
- `docs/06-architecture/transaction-management.md`
- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/06-architecture/error-handling.md`
