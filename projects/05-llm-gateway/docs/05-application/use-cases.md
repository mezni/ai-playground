# Application Use Cases

## 1. Purpose

Define the use cases that coordinate `llm-gateway` workflows and describe how they interact with aggregates, domain services, application ports, and transactions.

A use case is one application capability. It has an explicit input, output, responsibility, dependencies, and failure model.

## 2. Use Case Catalog

| Use case | Responsibility |
|---|---|
| `CreateInference` | Accept and register an inference request |
| `ExecuteInference` | Execute an accepted inference |
| `SelectProvider` | Coordinate provider selection |
| `RecordUsage` | Record calculated usage |
| `UpdateProviderHealth` | Update provider health state |
| `CreateApiKey` | Create an API credential |
| `RevokeApiKey` | Revoke an API credential |
| `UpdateRoutingPolicy` | Change routing configuration |

Read-side capabilities are defined in `docs/05-application/commands-and-queries.md`.

This repository uses `LogicalRequestId` as the canonical identifier for one inference request. Generic examples that use `InferenceId` refer to the same concept.

## 3. Use Case Contract

Every use case should define:

| Element | Requirement |
|---|---|
| Input | Explicit command or query type |
| Output | Explicit result type or unit |
| Responsibility | One application capability |
| Dependencies | Application ports only |
| Failure model | Gateway-owned application errors |
| Consistency | Documented transaction and event behavior |

Conceptual `ExecuteInference` contract:

```text
INPUT
ExecuteInferenceCommand

EXECUTION
- Load inference context.
- Resolve model and routing policy.
- Select provider.
- Execute inference.
- Normalize response.
- Persist outcome.
- Record or publish usage information.

OUTPUT
ExecuteInferenceResult
```

## 4. ExecuteInference Workflow

1. Load the accepted `LogicalRequest` aggregate.
2. Verify the aggregate can execute.
3. Resolve the model and applicable routing policy through ports.
4. Ask the routing context for an eligible provider candidate.
5. Execute the request through the application-owned `LlmProvider` port.
6. Apply retry or fallback decisions according to routing rules.
7. Normalize the provider response into a gateway-owned result.
8. Transition the aggregate to its completed or failed state.
9. Persist the outcome and integration events in one transaction.
10. Return the normalized result.

Authentication, structural request validation, and tenant context resolution happen before the use case is invoked. Application-level authorization and quota checks use application ports; the domain remains free of infrastructure dependencies.

Retry and fallback decisions belong to Routing. The use case coordinates those decisions but does not implement retry policies inside an aggregate or repository.

## 5. Rust Use Case Skeleton

```rust
use std::sync::Arc;

#[derive(Debug, Clone)]
pub struct ExecuteInferenceCommand {
    pub logical_request_id: LogicalRequestId,
    pub correlation_id: String,
    pub idempotency_key: String,
}

#[derive(Debug, Clone)]
pub struct ExecuteInferenceResult {
    pub logical_request_id: LogicalRequestId,
    pub provider_id: ProviderId,
    pub content: NormalizedCompletion,
    pub usage: UsageSnapshot,
}

pub struct ExecuteInferenceUseCase {
    inference_repository: Arc<dyn InferenceRepository>,
    provider_selector: Arc<dyn ProviderSelector>,
    llm_provider: Arc<dyn LlmProvider>,
    transaction_provider: Arc<dyn TransactionProvider>,
    outbox: Arc<dyn OutboxWriter>,
}

impl ExecuteInferenceUseCase {
    pub async fn execute(
        &self,
        command: ExecuteInferenceCommand,
    ) -> Result<ExecuteInferenceResult, ApplicationError> {
        let inference = self
            .inference_repository
            .find_by_id(&command.logical_request_id)
            .await?
            .ok_or(ApplicationError::InferenceNotFound)?;

        let routing_request = inference.to_routing_request();
        let selected_provider = self
            .provider_selector
            .select(&routing_request)
            .await?;

        let provider_request = inference.to_provider_request(&selected_provider);
        let provider_response = self
            .llm_provider
            .execute(provider_request)
            .await?;

        let result = ExecuteInferenceResult::from(provider_response);
        let work = self.transaction_provider.begin().await?;

        self.inference_repository
            .save_with(&work, inference.complete(&result)?)
            .await?;

        self.outbox
            .append_with(&work, inference_completed_event(&result)?)
            .await?;

        work.commit().await?;

        Ok(result)
    }
}
```

This is an architectural skeleton, not a complete production implementation. The real workflow must handle provider failures, retry and fallback outcomes, state transitions, usage recording, concurrency conflicts, and observability.

The port signatures shown here are proposed. See `docs/06-architecture/dependency-inversion-and-ports.md`.

## 6. Coordinating Aggregates

```text
ExecuteInference
    |
    +--> LogicalRequest Aggregate
    |
    +--> Organization Aggregate
    |
    +--> Routing Policy Aggregate
    |
    +--> Provider Aggregate
    |
    +--> Usage Aggregate
```

Do not turn these into one giant aggregate.

| Aggregate | Owns |
|---|---|
| `LogicalRequest` | Inference lifecycle and outcome |
| `Organization` | Organization-level configuration |
| `RoutingPolicy` | Routing rules and constraints |
| `Provider` | Provider configuration and lifecycle |
| `UsageRecord` | Usage records and accounting state |

The application layer coordinates them through repositories and domain services. Each aggregate protects its own invariants.

## 7. Transactions and Events

A simplified successful path:

```mermaid
sequenceDiagram
    participant API as API
    participant UseCase as ExecuteInference
    participant Repo as InferenceRepository
    participant Selector as ProviderSelector
    participant Gateway as LlmProvider
    participant DB as Database
    participant Outbox as Outbox

    API->>UseCase: ExecuteInferenceCommand
    UseCase->>Repo: Load inference
    Repo->>UseCase: LogicalRequest
    UseCase->>Selector: Select provider
    Selector->>UseCase: SelectedProvider
    UseCase->>Gateway: Execute request
    Gateway->>UseCase: ProviderResponse
    UseCase->>DB: Save completed inference
    UseCase->>Outbox: Append integration event
    DB->>UseCase: Commit
    UseCase->>API: ExecuteInferenceResult
```

The diagram is a simplified successful path.

The provider request happens outside the database transaction. The inference outcome and outbox record commit together.

Transaction design is documented in `docs/06-architecture/transaction-management.md`.

## 8. Failure Model

| Scenario | Expected behavior |
|---|---|
| Inference missing | Return `InferenceNotFound` |
| Inference in invalid state | Return domain state error |
| No eligible provider | Return routing failure |
| Provider failure | Apply defined retry or fallback policy |
| Provider timeout | Apply routing deadline policy |
| Repository failure | Return application error |
| Concurrency conflict | Return conflict and do not overwrite state |
| Duplicate command | Apply idempotency policy |
| Usage recording failure | Follow the documented consistency policy |

Errors are translated at boundaries. Provider SDK errors and SQLx errors must not leak into the domain or public API. See `docs/06-architecture/error-handling.md`.

## 9. Testing Strategy

Use test doubles for application ports.

| Scenario | Expected behavior |
|---|---|
| Inference exists | Continue execution |
| Inference missing | Return `InferenceNotFound` |
| No eligible provider | Return routing failure |
| Provider succeeds | Return normalized result |
| Provider fails | Apply defined failure and retry policy |
| Repository fails | Return application error |
| Duplicate command | Apply idempotency policy |
| Usage recording fails | Follow documented consistency policy |
| Commit fails | Do not return success |

Test domain rules independently. Application tests prove orchestration, not every aggregate invariant.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-01 | Application services orchestrate use cases | Proposed |
| DEC-013-03 | Use cases have explicit command/query contracts | Proposed |
| DEC-013-05 | Aggregates protect their own invariants | Proposed |
| DEC-013-07 | Provider network calls occur outside DB transactions | Proposed |
| DEC-013-09 | Application use cases are tested using test doubles | Proposed |

## 11. Related Documents

- `docs/05-application/application-layer.md`
- `docs/05-application/commands-and-queries.md`
- `docs/06-architecture/transaction-management.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/07-domain/domain-services.md`
- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/03-domain-modeling/inference-domain-model.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
