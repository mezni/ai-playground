# ADR-019-05: Configuration Publication

- Status: Proposed
- Date: 2026-11-28
- Governance decision IDs: ADR-019-09, ADR-019-10

## Context

Administrative changes must reach multiple inference instances safely. Direct mutation of in-memory routing state would be unversioned, unaudited, and inconsistent across instances. Redis notifications can be missed and cannot be the source of truth.

## Decision

Use versioned configuration stored in PostgreSQL and published through a transactional outbox.

- Configuration version is committed with the domain change.
- Outbox event is committed in the same database transaction.
- Redis Pub/Sub or an event bus notifies instances.
- Instances fetch, validate, and apply the committed version.
- Missed notifications are recovered by fetching the latest version.
- Stale or invalid versions are rejected.
- Rollback creates a new version rather than rewriting history.
- Applied versions are reported for drift monitoring.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Direct in-memory mutation | Inconsistent, unaudited, unsafe during failures |
| Redis as source of truth | Volatile or non-transactional notification semantics |
| Unversioned database rows | No safe rollback or stale-event rejection |
| Polling only | Higher latency; still requires versioning |

## Consequences

Positive:

- Durable, auditable, and replayable configuration changes.
- Reliable publication even when notifications are missed.
- Safe rollback and stale-version protection.

Negative:

- More complex write path and operational monitoring.
- Instances temporarily run different versions.
- Outbox backlog and apply failures require runbooks.

## Related

- `../configuration-publication.md`
- `../routing-management.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
