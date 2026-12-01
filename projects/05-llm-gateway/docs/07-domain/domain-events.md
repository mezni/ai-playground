# Domain Events

## 1. Purpose

Define what a domain event means in `llm-gateway`, how it is named, who owns it, and how it is handled inside a bounded context.

A domain event is an immutable business fact that already happened inside one bounded context. It is part of the domain model, not a messaging technology.

The key architectural decision is:

> Domain events communicate important facts within a bounded context. Integration events communicate committed business facts across bounded contexts or external systems.

Not every domain event becomes an integration event.

## 2. Domain Events versus Integration Events

| Dimension | Domain event | Integration event |
|---|---|---|
| Scope | One bounded context | Cross-context |
| Purpose | Internal domain communication | External business communication |
| Ownership | Domain model | Publishing bounded context |
| Contract stability | Internal evolution | Versioned contract |
| Transport | In-process | Outbox and message transport |
| Serialization | Not required | Required |
| Consumers | Internal handlers | Other contexts or services |

A domain event must not depend on HTTP, Kafka, RabbitMQ, Redis, or a database client.

An integration event is an explicit, versioned projection of a committed fact. Its contract is defined in `docs/03-domain-modeling/integration-events.md`.

Rule: never expose an aggregate's internal domain event structure directly as a public integration contract.

## 3. Naming Conventions

Events describe facts that have already occurred. Use past-tense, singular, business-language names.

- PascalCase for Rust types.
- Past tense: `InferenceCompleted`, not `CompleteInference`.
- Singular: `ProviderAttemptFailed`, not `ProviderAttemptsFailed`.
- Explicit ownership: the name must make sense inside the owning bounded context.
- Versioned integration contracts use explicit schema versions.

Recommended names:

| Event | Meaning |
|---|---|
| `InferenceRequested` | An inference request was accepted |
| `InferenceCompleted` | Inference execution completed successfully |
| `InferenceFailed` | Inference execution failed |
| `ProviderAttemptStarted` | A provider attempt began |
| `ProviderAttemptFailed` | A provider attempt failed |
| `ProviderAttemptSucceeded` | A provider attempt succeeded |
| `UsageCalculated` | Usage was calculated |
| `UsageRecorded` | Usage was recorded |
| `ProviderHealthStatusChanged` | Provider health status changed |
| `ProviderHealthChanged` | A provider health change was published |

Commands describe what should happen. Events describe what has happened.

| Avoid | Prefer |
|---|---|
| `ProcessInference` | `InferenceRequested` |
| `StartProvider` | `ProviderAttemptStarted` |
| `UpdateUsage` | `UsageRecorded` |
| `HandleFailure` | `InferenceFailed` |

Use `ExecuteInference`, `RecordUsage`, `UpdateProviderHealth`, and `StartProviderAttempt` for commands, not events.

## 4. Event Ownership

Each bounded context owns the events that describe its business facts. A context must not publish events on behalf of another context.

### 4.1 Domain Event Ownership Matrix

| Bounded context | Domain event |
|---|---|
| Inference | `InferenceAccepted` |
| Inference | `InferenceCompleted` |
| Inference | `InferenceFailed` |
| Routing | `ProviderAttemptStarted` |
| Routing | `ProviderAttemptFailed` |
| Routing | `ProviderAttemptSucceeded` |
| Usage & Billing | `UsageCalculated` |
| Provider Management | `ProviderHealthStatusChanged` |

The existing aggregate model places `ProviderAttempt` inside the Inference context (`docs/03-domain-modeling/aggregate-design.md`), while the event catalog assigns `ProviderAttempt*` facts to Routing. This conflict must be resolved before implementation and recorded as an ADR. Until it is resolved, treat the ownership assignment above as a proposed decision, not an implemented fact.

### 4.2 Ownership Rules

1. The publishing context owns the event definition.
2. Consumers cannot modify published events.
3. Consumers must not depend on publisher aggregates.
4. Integration events contain only required information.
5. Consumers maintain their own local representations.
6. Cross-context communication uses integration contracts.

The fact that an internal event and an integration event may share a name is intentional. They are different types with different responsibilities.

## 5. Rust Domain Event Model

Domain events live in the domain layer. They capture business facts, not infrastructure metadata such as broker partitions or HTTP status codes.

```rust
use std::fmt::Debug;

pub trait DomainEvent: Debug + Send + Sync {
    fn event_name(&self) -> &'static str;
}
```

Strongly typed identifiers should be used consistently:

```rust
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct LogicalRequestId(String);

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct ProviderAttemptId(String);

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct ProviderId(String);

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct ModelId(String);
```

Example domain events:

```rust
#[derive(Debug, Clone)]
pub struct InferenceCompleted {
    pub logical_request_id: LogicalRequestId,
    pub model_id: ModelId,
}

impl DomainEvent for InferenceCompleted {
    fn event_name(&self) -> &'static str {
        "InferenceCompleted"
    }
}

#[derive(Debug, Clone)]
pub struct ProviderAttemptFailed {
    pub attempt_id: ProviderAttemptId,
    pub provider_id: ProviderId,
    pub failure_category: FailureCategory,
}
```

Aggregates record facts as they occur and expose them for dispatch:

```rust
#[derive(Debug)]
pub struct LogicalRequest {
    events: Vec<InferenceEvent>,
}

impl LogicalRequest {
    pub fn take_events(&mut self) -> Vec<InferenceEvent> {
        std::mem::take(&mut self.events)
    }
}
```

Events are immutable after creation. Modifying an event to represent a new fact is incorrect; emit a new event instead.

## 6. Dispatching and Handlers

Domain events are dispatched inside the owning bounded context. Integration events are published through the outbox. These are separate responsibilities.

```text
Application Use Case
        |
        v
Domain Aggregate
        |
        v
Domain Event Collection
        |
        v
Domain Event Dispatcher
        |
        v
Internal Event Handlers
```

A dispatcher abstraction:

```rust
pub trait DomainEventDispatcher {
    async fn dispatch(
        &self,
        events: Vec<InferenceEvent>,
    ) -> Result<(), DomainEventDispatchError>;
}
```

An internal handler:

```rust
pub struct InferenceCompletedHandler;

impl InferenceCompletedHandler {
    pub async fn handle(
        &self,
        event: &InferenceCompleted,
    ) -> Result<(), HandlerError> {
        Ok(())
    }
}
```

For production, prefer a typed dispatcher or event registry so handlers receive concrete event types without excessive downcasting.

A handler should:

- Receive an event and execute one clearly defined responsibility.
- Avoid modifying the original event.
- Handle failures explicitly.
- Avoid assuming events arrive exactly once.
- Delegate complex workflows to application use cases.

Do not place cross-context publication inside a domain handler. The application layer maps selected committed facts to integration events and writes them to the outbox.

## 7. Event Lifecycle

1. A domain method enforcing an invariant produces a domain event.
2. The aggregate keeps the event in its local collection.
3. The application use case persists the aggregate state and collects its events.
4. Internal handlers receive domain events through the dispatcher.
5. Selected committed facts are mapped to integration events.
6. The integration events are written to the outbox in the same transaction as the state change.
7. The outbox publisher delivers them asynchronously.

Steps 1-4 are in-process. Steps 5-7 are described in `docs/03-domain-modeling/event-delivery-and-outbox.md`.

## 8. Boundary Rules

The domain layer must not contain:

- SQLx repositories or transactions.
- Axum request or response types.
- Reqwest clients or provider SDK types.
- Redis clients or message broker clients.
- Serialization attributes for transport-specific formats.

The application layer owns transaction boundaries, event mapping, and outbox insertion through ports.

## 9. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Event creation and past-tense names |
| Unit | Event ownership and event type mapping |
| Unit | Domain event dispatch to registered handlers |
| Unit | Immutability of event data |
| Integration | Aggregate state change records the expected events |
| Integration | Domain events do not trigger direct cross-context dependencies |
| Integration | Dispatcher failure handling |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-012-01 | Separate domain and integration events | Proposed |
| DEC-012-02 | Events use past-tense naming | Proposed |
| DEC-012-03 | Bounded contexts own their events | Proposed |
| DEC-012-04 | Use typed Rust event structures | Proposed |
| DEC-012-12 | Resolve `ProviderAttempt*` ownership between Inference and Routing | Open |

## 11. Related Documents

- `docs/03-domain-modeling/integration-events.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/03-domain-modeling/inference-domain-model.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/02-domain-discovery/bounded-contexts.md`
