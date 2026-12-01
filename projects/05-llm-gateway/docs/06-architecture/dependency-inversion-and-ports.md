# Dependency Inversion and Ports

## 1. Purpose

Define how `llm-gateway` application use cases depend on abstractions and how infrastructure adapters implement them.

The dependency rule is:

> Application and domain code depends on ports, not on adapters. Infrastructure implements application-owned contracts.

## 2. Dependency Direction

```text
API / Presentation
        |
        v
Application (use cases + ports)
        |
        v
Domain (aggregates + domain services)

Infrastructure adapters ---> application ports
Infrastructure adapters ---> domain types
```

The domain layer must not depend on:

- SQLx or PostgreSQL.
- Redis.
- Axum.
- Reqwest.
- OpenAI or Anthropic SDKs.
- Message broker clients.

The application layer defines the contracts it needs. Infrastructure supplies implementations.

### Inbound Adapter Boundary

The HTTP API is an inbound adapter. It translates public DTOs into application commands and application results back into HTTP responses.

- Public DTOs are owned by the API layer.
- Domain aggregates are not serialized as API request or response bodies.
- Provider-native request and response types do not enter the API layer.
- The OpenAI-compatible contract is external to the domain model (DEC-016-03).

The endpoint layout and middleware pipeline are defined in `docs/04-api/api-architecture.md`. The public contract is described in `docs/04-api/openai-compatibility.md`.

## 3. Port Catalog

| Port | Owner | Purpose |
|---|---|---|
| `InferenceRepository` | Application | Load and save inference aggregates |
| `ProviderAttemptRepository` | Application | Load and save provider attempts |
| `RoutingPolicyRepository` | Application | Load and save routing policies |
| `ProviderRepository` | Application | Load provider configuration |
| `ModelCatalogPort` | Application | Resolve model descriptors |
| `ProviderSelector` | Application | Request an eligible routing candidate |
| `LlmProvider` | Application | Execute a provider request |
| `PolicyPort` | Application | Evaluate authorization and quota policies |
| `ApiKeyAuthenticator` | Application | Authenticate presented client credentials |
| `AuthorizationService` | Application | Authorize principal, permission, and resource |
| `SecretStore` | Application | Resolve provider credentials |
| `AdmissionPolicy` | Application | Enforce rate limits, quotas, and concurrency |
| `TransactionProvider` | Application | Begin a transaction-scoped context |
| `OutboxWriter` | Application | Append integration events to the outbox |
| `EventDispatcher` | Application | Dispatch in-process domain events |

Ports are defined at the application boundary. Their implementations live in infrastructure.

Repository responsibilities are documented in `docs/03-domain-modeling/repository-boundaries.md`.

## 4. Rust Port Contracts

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

```rust
#[async_trait::async_trait]
pub trait LlmProvider: Send + Sync {
    async fn execute(
        &self,
        request: ProviderRequest,
    ) -> Result<ProviderExecution, ProviderPortError>;

    fn capabilities(&self) -> ProviderCapabilities;
}
```

```rust
#[async_trait::async_trait]
pub trait ProviderSelector: Send + Sync {
    async fn select(
        &self,
        request: &RoutingRequest,
    ) -> Result<SelectedProvider, RoutingError>;
}
```

```rust
#[async_trait::async_trait]
pub trait TransactionProvider: Send + Sync {
    async fn begin(&self) -> Result<TransactionContext, TransactionError>;
}
```

```rust
#[async_trait::async_trait]
pub trait OutboxWriter<E>: Send + Sync {
    async fn append_with(
        &self,
        tx: &TransactionContext,
        event: E,
    ) -> Result<(), OutboxError>;
}
```

The use case skeleton in `docs/05-application/use-cases.md` simplifies the generic `OutboxWriter` parameter.

These contracts are proposed. Native async traits, boxed futures, and exact lifetimes must be validated against the Rust toolchain and repository implementation.

## 5. Adapter Responsibilities

| Adapter | Implements | Must not do |
|---|---|---|
| PostgreSQL repository | Repository ports | Make business decisions |
| Unit of work adapter | `TransactionProvider` | Leak SQLx types into use cases |
| OpenAI adapter | `LlmProvider` | Define gateway domain rules |
| Anthropic adapter | `LlmProvider` | Expose provider SDK error types |
| Routing service adapter | `ProviderSelector` | Call provider APIs directly |
| Policy adapter | `PolicyPort` | Own authorization business rules |
| Outbox adapter | `OutboxWriter` | Publish to a broker directly |
| Redis adapter | Cache or rate-limit ports | Own quota policy |

Provider-specific translation belongs in an anti-corruption layer. See `docs/02-domain-discovery/anti-corruption-layers.md`.

The outbox worker publishes after commit; the application use case only appends the event. See `docs/03-domain-modeling/event-delivery-and-outbox.md`.

## 6. Port Design Rules

1. Define ports from the use case's needs, not from an SDK's API.
2. Keep ports narrow and explicit.
3. Use gateway-owned request, response, and error types.
4. Do not expose SQLx rows, HTTP responses, or provider SDK enums.
5. Make failure cases explicit in the port error type.
6. Do not add business policy to an adapter.
7. Do not make the domain import application ports.
8. Prefer testable traits with `Send + Sync` bounds for async use cases.
9. Avoid a generic `Service` port that hides multiple responsibilities.
10. Document which port calls must occur inside or outside a transaction.

## 7. Error Ownership

Each port owns its error contract.

The canonical `ProviderPortError` variants are defined in `docs/06-architecture/error-handling.md`. Provider adapters map provider-specific failures into that type; routing and application policy decide retry and fallback behavior.

Infrastructure adapters translate technical errors into port errors. Application use cases translate port and domain errors into application errors. See `docs/06-architecture/provider-error-mapping.md`.

## 8. Testing with Test Doubles

Ports allow use cases to be tested without real infrastructure.

| Port | Test double behavior |
|---|---|
| `InferenceRepository` | Return configured aggregate or not found |
| `ProviderSelector` | Return configured candidate or routing error |
| `LlmProvider` | Return configured response, stream, or failure |
| `TransactionProvider` | Record commit and rollback calls |
| `OutboxWriter` | Capture appended events |
| `PolicyPort` | Return configured decisions |

Test doubles should preserve the port contract. A fake that returns provider SDK errors or SQLx errors hides boundary violations instead of detecting them.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-04 | Application depends on ports, not adapters | Proposed |
| DEC-017-01 | Use an application-owned `LlmProvider` port | Proposed |

## 10. Related Documents

- `docs/05-application/application-layer.md`
- `docs/05-application/use-cases.md`
- `docs/06-architecture/transaction-management.md`
- `docs/03-domain-modeling/repository-boundaries.md`
- `docs/02-domain-discovery/anti-corruption-layers.md`
- `docs/06-architecture/error-handling.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/04-api/api-architecture.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/chat-completions-api.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/06-architecture/provider-testing-strategy.md`
