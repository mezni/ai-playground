# Event Delivery and Transactional Outbox

## 1. Purpose

Define how `llm-gateway` persists, publishes, consumes, retries, and deduplicates integration events.

The primary reliability objective is to prevent committed business changes from losing their corresponding integration events.

Event contracts are defined in `docs/03-domain-modeling/integration-events.md`. Domain event concepts are defined in `docs/07-domain/domain-events.md`.

## 2. The Dual-Write Problem

Consider an inference that completes.

The gateway performs two operations:

1. Save inference status to PostgreSQL.
2. Publish `InferenceCompleted` to a message transport.

Without a transactional outbox, these operations can fail independently.

| Database write | Event publish | Result |
|---|---|---|
| Success | Success | Consistent |
| Success | Failure | Event is missing |
| Failure | Success | Event describes uncommitted state |
| Failure | Failure | No committed change |

A failure in Usage & Billing must not affect inference completion, and a completed inference must not silently lose its usage event.

## 3. Transactional Outbox

Write the aggregate change and its outbox record in the same database transaction.

```text
                 PostgreSQL
                      |
             Database Transaction
                      |
              +-------+-------+
              |               |
              v               v
        Inference Table   Outbox Table
              |               |
              +-------+-------+
                      |
                 COMMIT
                      |
                      v
                Outbox Worker
                      |
                      v
              Message Transport
                      |
             +--------+--------+
             |                 |
             v                 v
       Usage & Billing     Analytics
```

```text
BEGIN TRANSACTION

1. Update LogicalRequest state.
2. Build the integration event.
3. Insert the event into integration_outbox.

COMMIT
```

The transaction boundary is controlled by the application unit of work and implemented by infrastructure.

The outbox is a reliability mechanism, not a replacement for domain events.

The outbox and inbox tables belong to the `messaging` schema described in `docs/06-architecture/persistence-strategy.md`.

## 4. Outbox Schema

Recommended initial schema:

```sql
CREATE TABLE integration_outbox (
    event_id UUID PRIMARY KEY,

    event_type VARCHAR(255) NOT NULL,
    event_version INTEGER NOT NULL,

    producer VARCHAR(100) NOT NULL,

    tenant_id VARCHAR(255),
    aggregate_id VARCHAR(255),
    aggregate_version BIGINT,

    correlation_id VARCHAR(255) NOT NULL,
    causation_id VARCHAR(255),

    payload JSONB NOT NULL,

    occurred_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    published_at TIMESTAMPTZ,

    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMPTZ,

    status VARCHAR(30) NOT NULL DEFAULT 'pending',

    claimed_by VARCHAR(100),
    claim_expires_at TIMESTAMPTZ,

    last_error_code VARCHAR(100)
);

CREATE INDEX idx_outbox_pending
    ON integration_outbox (
        status,
        next_attempt_at,
        created_at
    );
```

Suggested status values: `pending`, `in_flight`, `published`, `failed`, `dead_letter`.

Additional production policies must define:

- Claim ownership and lease expiration.
- Maximum retry count and backoff strategy.
- Cleanup and archival policy.
- Database retention policy.
- Operator-controlled replay procedure.

Do not store raw secrets or unnecessary sensitive inference content in outbox payloads.

## 5. Transaction Flow

Conceptual Rust application flow:

```rust
pub async fn complete_inference(
    request: CompletionRequest,
    tx: &mut Transaction<'_, Postgres>,
) -> Result<(), ApplicationError> {
    let state = persist_completion(tx, request).await?;
    let event = build_inference_completed_v1(&state)?;
    insert_into_outbox(tx, event).await?;

    Ok(())
}
```

The commit happens outside this function, in the application unit of work.

Both the business state and outbox insertion must use the same transaction.

## 6. Outbox Publisher Workflow

A background worker:

1. Finds eligible `pending` or expired `in_flight` records.
2. Claims a bounded batch safely using a lease.
3. Publishes each event to the transport.
4. Waits for the transport's required acknowledgment.
5. Marks acknowledged records as published.
6. On transient failure, increments attempts and schedules a retry.
7. Moves permanently failing events to an operational dead-letter state.
8. Retains or archives published records according to the retention policy.

Multiple workers must be safe. Use database locking or an explicit lease so workers do not continuously process the same records.

Publishing to the transport and updating PostgreSQL are not one atomic transaction.

If the transport accepts an event but the worker crashes before marking it published, the event can be published again. The outbox therefore provides reliable at-least-once delivery, not exactly-once delivery.

Consumers must be idempotent.

## 7. Consumer Inbox and Idempotency

Use a persistent inbox table.

```sql
CREATE TABLE integration_inbox (
    consumer_name VARCHAR(150) NOT NULL,
    event_id UUID NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (consumer_name, event_id)
);
```

Consumer flow:

```text
Receive Event
     |
     v
Check Inbox
     |
     +---- Already Processed ----> Acknowledge
     |
     v
Begin Database Transaction
     |
     v
Insert Event ID into Inbox
     |
     v
Execute Business Operation
     |
     v
Commit Transaction
     |
     v
Acknowledge Transport Message
```

The inbox insertion and business operation must happen in the same database transaction. If processing fails, the rollback removes the inbox insertion.

An illustrative consumer contract:

```rust
pub trait IntegrationEventHandler<E> {
    async fn handle(
        &self,
        event: E,
    ) -> Result<(), EventHandlingError>;
}
```

The actual implementation must make the inbox check, insertion, and business operation transactionally safe. A check outside the transaction is not sufficient under concurrent duplicate delivery.

For external side effects, use downstream idempotency support or a separate durable workflow.

We aim for:

- At-least-once message delivery.
- Idempotent event processing.
- Atomic consumer-side business updates.

We do not claim globally exactly-once execution.

## 8. Retry and Poison Events

Use bounded retries with backoff and jitter.

Classify failures:

- Transient transport failure.
- Consumer temporarily unavailable.
- Invalid payload.
- Unsupported event version.
- Permanent business rejection.

Do not retry permanent failures indefinitely.

Move repeatedly failing events to a dead-letter or quarantine workflow with:

- Event identity.
- Failure category.
- Attempt history.
- Timestamp.
- Safe diagnostic details.
- An operator-controlled replay procedure.

Replay must preserve the original `event_id` if it represents the same business occurrence. Consumers should remain idempotent.

## 9. Event Ordering

Do not assume global event ordering.

Where ordering matters:

- Include aggregate identity and aggregate version in the envelope.
- Partition by aggregate identity where supported by the transport.
- Reject or defer stale versions when appropriate.
- Design consumers to tolerate delayed events.

For example, a consumer receiving provider configuration version 8 should not overwrite its current version 9 with stale version 7.

## 10. Observability

Monitor:

| Metric | Description |
|---|---|
| `outbox_pending_events` | Events waiting to be published |
| `outbox_publish_failures_total` | Failed publication attempts |
| `outbox_publish_duration_seconds` | Publication duration |
| `event_consumer_failures_total` | Consumer failures |
| `event_processing_duration_seconds` | Consumer processing duration |
| `event_duplicate_deliveries_total` | Duplicate deliveries |
| `event_dlq_messages` | Dead-lettered events |

Also track:

- Age of the oldest pending record.
- Publish success and failure rates.
- Retry counts.
- Event lag by consumer.

Metric labels must use bounded values. Do not use request IDs, inference IDs, or event IDs as metric labels because they create high cardinality.

Alert on:

- Outbox backlog exceeding a threshold.
- Repeated publication failures.
- Consumer processing latency increases.
- Unexpected dead-letter volume.
- Usage events delayed beyond the billing SLA.

## 11. Initial Architecture Decision

Start with:

- PostgreSQL-backed outbox and initial event storage.
- Background publisher polling the outbox.
- In-process integration event dispatch where suitable.
- Idempotent consumers with an inbox.
- No dedicated broker until justified by throughput, isolation, or operational needs.

Potential future transports: Redis Streams, RabbitMQ, Apache Kafka, NATS JetStream.

Application and domain code must depend on event and messaging abstractions, not directly on a broker client. A broker can be introduced later without changing the domain event model if contracts and application ports are designed properly.

## 12. Important Consistency Exception: Budget Enforcement

A `BudgetExceeded` event is useful for notifications, analytics, and asynchronous reporting.

It must not be the only mechanism preventing additional spending when hard budget enforcement is required.

Hard budget enforcement needs a synchronous admission, reservation, or quota decision using sufficiently current state. An asynchronously delivered event may arrive too late to prevent additional requests.

## 13. Testing Strategy

| Level | What to verify |
|---|---|
| Integration | Business state and outbox record commit together |
| Integration | Outbox worker recovery after crash |
| Integration | Broker accepts event but worker crashes before marking published |
| Integration | Consumer crashes after processing but before acknowledgment |
| Integration | Duplicate delivery is deduplicated |
| Integration | Inbox insertion and business update share a transaction |
| Integration | Unsupported event version is quarantined |
| Integration | Out-of-order events do not overwrite newer state |
| Integration | One consumer fails while other consumers succeed |
| Security | Sensitive payloads are excluded from the outbox |
| Observability | Correlation and trace propagation |

## 14. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-012-06 | Use Transactional Outbox | Proposed |
| DEC-012-07 | Use at-least-once delivery | Proposed |
| DEC-012-08 | Use consumer inbox deduplication | Proposed |
| DEC-012-10 | Start with PostgreSQL outbox | Proposed |

## 15. Future Decisions

The following are intentionally deferred:

- Broker selection.
- Outbox polling versus change-data capture.
- Event serialization format.
- Partitioning strategy.
- Event retention duration.
- Dead-letter replay tooling.
- Schema registry.
- Multi-region event delivery.

These choices belong in infrastructure and deployment design.

## 16. Related Documents

- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/integration-events.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/02-domain-discovery/communication-strategy.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/09-configuration-management/configuration-publication.md`
- `docs/09-configuration-management/adr/ADR-020-03-transactional-outbox.md`
- `docs/17-data-architecture/adr/ADR-028-008-transactional-outbox.md`
- `docs/17-data-architecture/database-schema.md`
