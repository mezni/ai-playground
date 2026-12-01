# Application Layer

## 1. Purpose

Define the responsibilities and boundaries of the `llm-gateway` application layer.

The application layer executes use cases. It orchestrates domain behavior, calls application ports, manages transaction boundaries, and returns results to the API. It does not implement business rules or infrastructure details.

## 2. The Problem

A request to `POST /v1/chat/completions` requires authentication, validation, model resolution, policy checks, provider selection, provider execution, retry and fallback handling, response normalization, usage recording, and an OpenAI-compatible response.

Putting all of that into one service creates a type with too many responsibilities, too many dependencies, and difficult tests.

```rust
pub struct InferenceService;
```

The solution is to separate domain behavior from application orchestration and keep infrastructure behind ports.

## 3. Layer Responsibilities

| Layer | Responsibility | Must not contain |
|---|---|---|
| API / presentation | HTTP handlers, DTOs, OpenAI-compatible responses | Business rules, persistence, provider SDK calls |
| Application | Use cases, commands, queries, orchestration, transaction coordination | Domain invariants, HTTP types, provider SDK types |
| Domain | Aggregates, entities, value objects, domain services, domain events | Repositories, transactions, brokers, HTTP clients |
| Infrastructure | Implementations of application ports | Business decisions |

Infrastructure implements application ports. It does not define the use case.

## 4. Dependency Direction

```text
API / Presentation Layer
    HTTP handlers · DTOs · OpenAI-compatible API
             |
             v
Application Layer
    Use cases · Commands · Queries · Orchestration
             |
             v
Domain Layer
    Aggregates · Entities · Value Objects · Domain Services · Domain Events

Infrastructure ---> application ports
Infrastructure ---> domain types
```

The domain layer must not import the application, API, or infrastructure layers.

See `docs/06-architecture/dependency-inversion-and-ports.md`.

## 5. Domain Services and Application Services

| Concern | Domain service | Application service |
|---|---|---|
| Main purpose | Business rules | Use-case orchestration |
| Business knowledge | Yes | Coordinates domain behavior |
| Repository access | Generally no | Through ports |
| External API calls | No | Through ports |
| Transaction coordination | No | Yes |
| Infrastructure dependencies | No | Abstract ports only |
| Example | Provider eligibility | Execute inference |

An application service is not automatically a domain service because it contains business-related code.

Domain service design is documented in `docs/07-domain/domain-services.md`.

## 6. Use Cases, Commands, and Queries

A use case represents one application capability with an explicit input, output, responsibility, dependency set, and failure model.

Use cases are documented in `docs/05-application/use-cases.md`.

Command–Query Separation is documented in `docs/05-application/commands-and-queries.md`.

CQS separates state-changing operations from reads. It does not require separate databases or a full CQRS architecture.

## 7. Ports, Transactions, and Events

| Concern | Document |
|---|---|
| Port and adapter contracts | `docs/06-architecture/dependency-inversion-and-ports.md` |
| Transaction boundaries and Unit of Work | `docs/06-architecture/transaction-management.md` |
| Repository ports | `docs/03-domain-modeling/repository-boundaries.md` |
| Application errors | `docs/06-architecture/error-handling.md` |
| Domain and integration events | `docs/07-domain/domain-events.md` |
| Outbox publication | `docs/03-domain-modeling/event-delivery-and-outbox.md` |

Application use cases map selected committed facts to integration events and write them through an outbox port. They do not serialize events for a broker.

## 8. Candidate Application Services

| Use case | Type | Responsibility |
|---|---|---|
| `CreateInference` | Command | Accept and register an inference request |
| `ExecuteInference` | Command | Execute an accepted inference |
| `SelectProvider` | Command or internal step | Coordinate provider selection |
| `RecordUsage` | Command | Record calculated usage |
| `UpdateProviderHealth` | Command | Update provider health state |
| `CreateApiKey` | Command | Create an API credential |
| `RevokeApiKey` | Command | Revoke an API credential |
| `UpdateRoutingPolicy` | Command | Change routing configuration |
| `GetInference` | Query | Retrieve inference state |
| `GetProvider` | Query | Retrieve provider details |
| `ListModels` | Query | List available models |
| `GetUsageSummary` | Query | Retrieve usage totals |

This is a proposed catalog. A capability should become a use case when it has a clearly identifiable caller and outcome.

## 9. Orchestration Rules

1. A use case receives a command or query, not an HTTP request.
2. It loads only the aggregates and read models it needs.
3. It invokes domain behavior for business decisions.
4. It calls ports for persistence, provider execution, policy checks, and event storage.
5. It owns the transaction boundary.
6. It returns a gateway-owned result or application error.
7. It does not duplicate aggregate invariants.
8. It does not hold a database transaction open during a slow provider request.
9. It does not depend on another use case's implementation.
10. It documents consistency behavior for multi-transaction workflows.

Complex workflows should be modeled with explicit lifecycle states and recovery steps, not hidden inside one large service method.

## 10. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Use case orchestration with fake ports |
| Unit | Command and query construction |
| Unit | Application error mapping |
| Integration | Repository and unit-of-work behavior |
| Integration | Outbox writes inside the correct transaction |
| Integration | Provider failures and retry/fallback coordination |
| Integration | Aggregate invariants |
| Contract | API DTO to command mapping |
| Security | Authorization and tenant context propagation |

Application tests must not require PostgreSQL, Redis, or real provider APIs. Domain rules are tested independently in domain tests.

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-01 | Application services orchestrate use cases | Proposed |
| DEC-013-02 | Domain services contain domain rules | Proposed |
| DEC-013-03 | Use cases have explicit command/query contracts | Proposed |
| DEC-013-04 | Application depends on ports, not adapters | Proposed |
| DEC-013-05 | Aggregates protect their own invariants | Proposed |

## 12. Related Documents

- `docs/05-application/use-cases.md`
- `docs/05-application/commands-and-queries.md`
- `docs/06-architecture/transaction-management.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/07-domain/domain-services.md`
- `docs/07-domain/domain-events.md`
- `docs/06-architecture/error-handling.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/03-domain-modeling/repository-boundaries.md`
