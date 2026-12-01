# Event-Driven Communication

## 1. Purpose

Define how `llm-gateway` bounded contexts communicate through domain events and integration events without depending on one another's internal domain models.

The architecture follows Domain-Driven Design, Clean Architecture, and Hexagonal Architecture.

The objective is reliable asynchronous communication between contexts while keeping the client-facing inference path independent of downstream processing.

## 2. Architectural Principles

1. A domain event is an internal business fact owned by one bounded context.
2. An integration event is a versioned contract for committed facts crossing a context boundary.
3. Not every domain event is published externally.
4. The publishing context owns the contract; consumers own their local models.
5. Commands request actions; events report occurrences.
6. Business state and outbox records commit in one transaction.
7. Delivery is at-least-once; consumers are idempotent.
8. Application and domain code depends on abstractions, not on a message broker.
9. Event metadata supports tracing, correlation, causation, and replay.
10. Downstream failures must not roll back a committed inference result.

## 3. The Problem

An inference request passes through several bounded contexts:

```text
Client
  |
  v
Gateway API
  |
  v
Inference
  |
  v
Routing
  |
  v
OpenAI / Anthropic
  |
  v
Inference Completed
  |
  v
Usage Recorded
```

A tightly coupled implementation would look like this:

```rust
inference_service.complete(request)?;

usage_service.record_usage(request)?;
billing_service.update_balance(request)?;
analytics_service.record_event(request)?;
```

This creates several problems:

- Inference depends on other application services.
- A failure in billing can affect inference completion.
- Every new consumer requires changes to existing orchestration.
- Partial failures are difficult to recover from.
- Cross-context dependencies increase.

The solution is domain events, integration events, and reliable asynchronous delivery through a transactional outbox.

## 4. Proposed Communication Map

| Publisher | Event | Consumer | Responsibility |
|---|---|---|---|
| Inference | `InferenceCompleted` | Usage & Billing | Record usage |
| Inference | `InferenceFailed` | Analytics | Track failed inference |
| Routing | `ProviderAttemptFailed` | Observability | Track provider failures |
| Routing | `ProviderAttemptFailed` | Provider Management | Update health evidence |
| Usage & Billing | `UsageRecorded` | Analytics | Track usage |
| Provider Management | `ProviderHealthChanged` | Routing | Update provider eligibility |

The consumer is free to maintain its own model and make its own decisions.

The `ProviderAttempt*` ownership assignment conflicts with the current aggregate model and is an open decision. See `docs/07-domain/domain-events.md`.

## 5. Commands versus Events

| Command | Event |
|---|---|
| `ExecuteInference` | `InferenceRequested` |
| `RecordUsage` | `UsageRecorded` |
| `UpdateProviderHealth` | `ProviderHealthChanged` |
| `StartProviderAttempt` | `ProviderAttemptStarted` |

A command requests an action. An event reports an occurrence.

Do not use an event to request that another context perform an action when a command or application interface is more appropriate.

## 6. Successful Inference Flow

```mermaid
sequenceDiagram
    participant Client as API Client
    participant API as Gateway API
    participant Inference as Inference
    participant Routing as Routing
    participant Provider as Provider
    participant DB as PostgreSQL
    participant Worker as Outbox Worker
    participant Broker as Message Transport
    participant Usage as Usage & Billing

    Client->>API: Submit inference request
    API->>Inference: Execute inference
    Inference->>Routing: Select candidate
    Routing->>Inference: Routing decision
    Inference->>Provider: Provider request
    Provider->>Inference: Successful response
    Inference->>DB: Save completion + outbox event
    DB->>Inference: Commit
    Inference->>API: Completion result
    API->>Client: Inference response

    Worker->>DB: Claim pending event
    Worker->>Broker: Publish InferenceCompleted
    Broker->>Worker: Acknowledgement
    Worker->>DB: Mark published
    Broker->>Usage: Deliver InferenceCompleted
    Usage->>Usage: Deduplicate and record usage
```

The client-facing inference result does not wait for analytics processing.

Usage recording may be asynchronous, subject to the gateway's billing and quota consistency requirements. Hard budget admission remains synchronous; see `docs/03-domain-modeling/event-delivery-and-outbox.md`.

## 7. Dispatching and Handlers

Domain events are dispatched inside the owning bounded context. Integration events are published through the outbox.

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

```text
Application Use Case
        |
        v
Integration Event Mapping
        |
        v
Outbox Repository
        |
        v
Outbox Worker
        |
        v
Message Transport
```

These are separate responsibilities.

A handler receives an event, executes one defined responsibility, does not modify the original event, handles failures explicitly, and does not assume exactly-once delivery.

Do not put complex business workflows inside event handlers. Use application use cases to coordinate complex operations.

## 8. Context Independence

Consumers must not depend on publisher aggregates or internal types.

| Rule | Reason |
|---|---|
| Consumers use stable contracts | Publisher internals can evolve |
| Consumers keep local representations | No shared domain model coupling |
| Contracts contain only needed data | Reduces privacy and coupling risk |
| Outbox decouples commit from delivery | Downstream failure cannot lose the fact |
| Idempotent consumers | At-least-once delivery can duplicate events |

Cross-context communication through integration contracts allows a context to be extracted into a separate service later without rewriting its domain model.

## 9. Observability and Event Tracing

Events must be observable throughout their lifecycle.

We need to answer:

- Who published the event?
- When was it created?
- How many times was it delivered?
- Which consumers processed it?
- How long did processing take?
- Did it fail, retry, or reach a dead-letter state?

### 9.1 Event Metadata

Every integration event carries:

| Field | Purpose |
|---|---|
| `event_id` | Unique event identity |
| `event_type` | Event classification |
| `event_version` | Contract version |
| `producer` | Publishing bounded context |
| `occurred_at` | Business occurrence timestamp |
| `published_at` | Publication timestamp |
| `correlation_id` | Connect related operations |
| `causation_id` | Identify the cause of this event |
| `aggregate_id` | Originating aggregate |
| `aggregate_version` | Aggregate sequence |

### 9.2 Distributed Tracing

Use OpenTelemetry-compatible tracing.

Recommended spans:

```text
inference.request
    |
    +-- routing.execute
    |      |
    |      +-- provider.attempt
    |
    +-- database.persist
    |
    +-- outbox.publish
    |
    +-- usage.consume
           |
           +-- usage.record
```

Propagate trace context through the message transport.

The event's correlation and causation identifiers complement trace context; they do not replace it.

### 9.3 Metrics and Alerts

Metrics:

| Metric | Description |
|---|---|
| `outbox_pending_events` | Events waiting to be published |
| `outbox_publish_failures_total` | Failed publication attempts |
| `outbox_publish_duration_seconds` | Publication duration |
| `event_consumer_failures_total` | Consumer failures |
| `event_processing_duration_seconds` | Consumer processing duration |
| `event_duplicate_deliveries_total` | Duplicate deliveries |
| `event_dlq_messages` | Dead-lettered events |

Metric labels must use bounded values. Do not use request IDs, inference IDs, or event IDs as metric labels because they create high cardinality. The full metric catalog is in `docs/18-operations/metrics-catalog.md`.

Alerts:

- Outbox backlog exceeds threshold.
- Event publication repeatedly fails.
- Consumer processing latency increases.
- Dead-letter queue receives unexpected volume.
- Usage events are delayed beyond the billing SLA.

Alert routing, severity, and multi-window policy are defined in `docs/18-operations/alerting-strategy.md`.

### 9.4 Security and Audit

Integration events are cross-context contracts and must not become a path for sensitive data leakage.

- Never include credentials, authorization headers, or raw provider secrets.
- Avoid raw prompts and completion contents in event payloads.
- Include tenant identifiers for tenant-scoped events.
- Sanitize error information before publishing it.
- Protect outbox and inbox storage with access controls and retention policies.
- Record security-relevant actions in the audit trail rather than relying on application logs.

See `docs/11-security/foundations/data-protection-and-audit.md` and `docs/11-security/foundations/secrets-management.md`.

## 10. Technology Decisions

Do not introduce a message broker prematurely.

For the first implementation, PostgreSQL serves as:

- The business-state database.
- The transactional outbox.
- The initial event delivery queue.

An outbox worker polls and publishes events.

| Technology | Potential role | Recommendation |
|---|---|---|
| PostgreSQL | Outbox and event storage | Start here |
| Redis Streams | Lightweight event transport | Optional |
| RabbitMQ | Message routing and delivery | Future option |
| Apache Kafka | High-throughput event streaming | Future option |
| NATS JetStream | Lightweight durable messaging | Future option |
| OpenTelemetry | Tracing and observability | Adopt |

Application and domain code must depend on event and messaging abstractions, not directly on Kafka, RabbitMQ, or Redis.

## 11. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Event creation and naming |
| Unit | Event ownership and schema |
| Unit | Domain event dispatch |
| Unit | Event serialization |
| Integration | Transactional Outbox |
| Integration | Outbox worker recovery |
| Integration | Duplicate delivery |
| Integration | Consumer inbox transaction |
| Integration | Event version compatibility |
| Integration | Cross-context communication |
| Security | Sensitive payload protection |
| Observability | Correlation and trace propagation |

Important failure scenarios:

1. Database commits but outbox publisher is unavailable.
2. Transport accepts event but worker crashes before marking it published.
3. Consumer processes event but crashes before acknowledging it.
4. Consumer receives the same event twice.
5. Consumer receives an unsupported event version.
6. Events arrive out of order.
7. One consumer fails while other consumers succeed.

## 12. Architecture Decisions

| ID | Decision | Rationale | Status |
|---|---|---|---|
| DEC-012-01 | Separate domain and integration events | Protect domain boundaries | Proposed |
| DEC-012-02 | Events use past-tense naming | Represent completed facts | Proposed |
| DEC-012-03 | Bounded contexts own their events | Prevent shared-domain coupling | Proposed |
| DEC-012-04 | Use typed Rust event structures | Type safety | Proposed |
| DEC-012-05 | Use an event envelope | Consistent metadata | Proposed |
| DEC-012-06 | Use Transactional Outbox | Prevent dual-write inconsistency | Proposed |
| DEC-012-07 | Use at-least-once delivery | Reliable delivery | Proposed |
| DEC-012-08 | Use consumer inbox deduplication | Idempotent processing | Proposed |
| DEC-012-09 | Version integration contracts | Compatibility | Proposed |
| DEC-012-10 | Start with PostgreSQL outbox | Minimize infrastructure complexity | Proposed |
| DEC-012-11 | Use OpenTelemetry | Distributed observability | Proposed |
| DEC-012-12 | Resolve `ProviderAttempt*` ownership between Inference and Routing | Align events with aggregate ownership | Open |

These decisions are candidates for Architecture Decision Records. They must be validated against implementation and operational requirements.

## 13. Related Documents

- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/integration-events.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/02-domain-discovery/communication-strategy.md`
- `docs/02-domain-discovery/context-map.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/02-domain-discovery/integration-contracts.md`
- `docs/06-architecture/error-handling.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/runbook.md`
