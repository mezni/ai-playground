# ADR-020-03: Transactional Outbox

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-04

## Context

Publishing directly to Redis or a broker can lose notifications when the notification system is unavailable, or publish notifications for transactions that later fail.

## Decision

Use the Transactional Outbox pattern.

- Persist configuration version, publication record, and outbox event in one PostgreSQL transaction.
- Publisher reads unpublished events and emits notifications.
- Delivery is at least once.
- Consumers are idempotent.
- Publisher retries and reports backlog.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Save then publish directly | Notification loss window |
| Publish then save | Phantom notification window |
| Polling only | Higher latency; still needs durable versions |

## Consequences

Positive:

- Durable publication intent.
- No lost publication after commit.
- Retryable and observable publication path.

Negative:

- At-least-once delivery requires idempotent consumers.
- Requires outbox cleanup and backlog monitoring.
- Publication success is not equivalent to instance synchronization.

## Related

- `../configuration-publication.md`
- `../configuration-synchronization.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
