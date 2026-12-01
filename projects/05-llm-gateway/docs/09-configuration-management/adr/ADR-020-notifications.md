# ADR-020: Redis or Message Broker Notifications

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-05

## Context

Gateway instances need to learn about new configuration versions quickly. PostgreSQL holds authoritative state, but instances should not poll at high frequency for every change.

## Decision

Use Redis Pub/Sub or a message broker as a notification mechanism.

- Notification carries configuration id, version, event id, and timestamp.
- Notification does not carry authoritative configuration state.
- Instances fetch the snapshot from PostgreSQL.
- Missed notifications are recovered by periodic reconciliation.
- Duplicate notifications are safe.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Redis as source of truth | Not durable or transactional enough |
| High-frequency polling only | Wasteful and slower notification |
| Event payload containing full snapshot | Couples consumers to stale or unsafe payloads |

## Consequences

Positive:

- Fast change notification.
- PostgreSQL remains authoritative.
- Broker can be replaced without changing runtime semantics.

Negative:

- Notifications can be missed or duplicated.
- Requires reconciliation and idempotent consumers.
- Broker availability affects propagation latency, not correctness.

## Related

- `../configuration-publication.md`
- `../configuration-synchronization.md`
- `ADR-020-03-transactional-outbox.md`
