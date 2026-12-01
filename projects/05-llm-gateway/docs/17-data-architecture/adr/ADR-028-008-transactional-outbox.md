# ADR-028-008: Transactional Outbox and Inbox

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-008` from the Step 28 data architecture decision list.

## 3. Context

A committed business change can lose its integration event if the database write and transport publish are handled as two independent operations. The reverse failure is also unsafe: an event can describe a state that was never committed. A durable delivery mechanism must survive publisher crashes, consumer crashes, network ambiguity, and duplicate delivery without making external providers part of a local database transaction.

## 4. Decision

1. Write the business update and the outbox insert for that change in one PostgreSQL transaction. Commit only when both succeed; roll back both on failure. Redis or a message transport must not be part of this atomic boundary.
2. Store committed integration events in `integration.outbox_events` with event identity, type, version, producer, tenant and aggregate context, correlation identity, safe payload, occurrence time, delivery state, attempt count, and lease fields. The schema remains compatible with the monthly partitioning caveat in [`ADR-028-007`](ADR-028-007-table-partitioning.md).

```sql
CREATE TABLE integration.outbox_events (
    event_id UUID NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    event_version INTEGER NOT NULL,
    producer VARCHAR(100) NOT NULL,
    tenant_id VARCHAR(255),
    aggregate_id VARCHAR(255),
    correlation_id VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMPTZ,
    claimed_by VARCHAR(100),
    claim_expires_at TIMESTAMPTZ,
    last_error_code VARCHAR(100),
    PRIMARY KEY (event_id, occurred_at)
);

CREATE TABLE integration.inbox_events (
    consumer_name VARCHAR(150) NOT NULL,
    event_id UUID NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (consumer_name, event_id)
);
```

3. Use a background publisher that claims bounded batches with a lease, publishes to the transport, waits for the required acknowledgment, and then marks records published. Transient failures increment attempts and schedule bounded retries; permanent failures move to quarantine with a safe error code and an operator-controlled replay procedure. Replay preserves the original event identity for the same business occurrence.
4. Accept at-least-once delivery. A crash after transport acceptance but before the published-state update can resend the same event. Do not claim globally exactly-once execution.
5. Make every consumer idempotent. The inbox insert keyed by `consumer_name` and `event_id` and the consumer business update must occur in the same PostgreSQL transaction. Concurrent duplicate deliveries rely on the `PRIMARY KEY (consumer_name, event_id)` for conflict handling; a check outside the transaction is not sufficient. Acknowledge the transport only after commit.
6. Tolerate duplicates and delayed events in consumer logic. Use aggregate version or state checks where stale delivery could overwrite newer state. External side effects require downstream idempotency or a separate durable workflow.
7. Keep payloads free of credentials, raw authorization headers, prompt text, completion text, and raw provider responses. Carry references and safe metadata instead. Tenant scope must be explicit in event context and consumer authorization.
8. Treat PostgreSQL as the delivery ledger. Redis may support short-lived leases, caches, or coordination, but it must never be the sole record of outbox state or inbox deduplication.

## 5. Consequences

### Positive

1. A committed business change cannot silently lose its event.
2. Crashes and transport ambiguity produce retries rather than missing events.
3. Consumer duplicates are contained by a durable, transactional inbox.
4. Delivery state is auditable and independently replayable.

### Negative

1. Duplicate delivery is expected and every consumer must handle it.
2. Lease, retry, quarantine, and replay mechanics add operational complexity.
3. Outbox payload discipline is required to avoid leaking sensitive content.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Publish directly after database commit | A crash between operations loses committed events |
| Publish before database commit | Events can describe uncommitted or rolled-back state |
| Two-phase commit with the transport | Adds coupling and is unavailable for the intended transport set |
| Redis-only queue | Ephemeral state cannot be the delivery ledger |
| Exactly-once delivery claim | Cannot be guaranteed across acknowledgment loss and external side effects |

## 7. Related Documents

- [`../../03-domain-modeling/event-delivery-and-outbox.md`](../../03-domain-modeling/event-delivery-and-outbox.md)
- [`../../06-architecture/transaction-management.md`](../../06-architecture/transaction-management.md)
- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
- [`../../13-reliability/idempotency-and-deduplication.md`](../../13-reliability/idempotency-and-deduplication.md)
- [`../../11-security/foundations/data-protection-and-audit.md`](../../11-security/foundations/data-protection-and-audit.md)
- [`ADR-028-007: Table Partitioning`](ADR-028-007-table-partitioning.md)
- [`ADR-028-009: Data Retention and Archival`](ADR-028-009-data-retention.md)
- [`../../15-testing/postgres-testing.md`](../../15-testing/postgres-testing.md)
