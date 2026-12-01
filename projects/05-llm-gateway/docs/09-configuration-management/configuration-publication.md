# Configuration Publication

## 1. Purpose

Define durable publication of configuration versions from PostgreSQL to gateway instances.

## 2. Why Transactional Outbox

Direct publication is unsafe:

1. Save configuration in PostgreSQL.
2. Publish a Redis notification.
3. Redis is unavailable.

The configuration is saved but instances are not notified.

The reverse order is also unsafe: a notification can arrive for a transaction that fails.

The Transactional Outbox pattern persists the configuration and publication intent in the same database transaction.

## 3. Transaction

```text
BEGIN
  lock or compare expected version
  insert configuration version
  insert publication record
  insert outbox event
COMMIT
```

A configuration revision must never exist without durable publication intent.

## 4. Outbox Event

```json
{
  "event_id": "evt-001",
  "event_type": "configuration.version.created",
  "configuration_id": "cfg-001",
  "version": 5,
  "created_at": "2026-11-28T22:00:00Z"
}
```

## 5. Publisher Responsibilities

1. Read unpublished outbox events.
2. Publish notifications.
3. Mark events as published.
4. Retry failed publications with backoff.
5. Handle duplicate delivery.
6. Alert on backlog and repeated failures.

## 6. Delivery Guarantee

The outbox provides:

| Property | Guarantee |
|---|---|
| Durable publication intent | Yes |
| Delivery | At least once |
| Exactly-once delivery | No |
| Consumer idempotency | Required |

## 7. Notification Content

Notifications carry identity, not authoritative state:

| Field | Purpose |
|---|---|
| `configuration_id` | Scope lookup |
| `version` | Version comparison |
| `event_id` | Idempotency tracking |
| `occurred_at` | Freshness |

Instances fetch the snapshot from PostgreSQL after receiving a notification.

## 8. Publication Status

Successful publication has three distinct outcomes:

| Outcome | Meaning |
|---|---|
| Revision persisted | Version row committed |
| Publication accepted | Outbox event published |
| Instances synchronized | Required instances report applied version |

Do not report full synchronization until instances acknowledge the version.

## 9. Failure Handling

| Failure | Behavior |
|---|---|
| Outbox insert fails | Roll back configuration version |
| Publisher crashes | Resume pending events after restart |
| Broker unavailable | Keep version pending and retry |
| Duplicate publish | Consumers ignore already applied version |
| Version already superseded | Consumers fetch latest valid version |

## 10. Audit Boundary

Outbox records are technical delivery state. Configuration audit records are separate and have different retention and access requirements.

## 11. Testing

| Level | Requirement |
|---|---|
| Integration | Version and outbox commit atomically |
| Reliability | Publisher resumes after crash |
| Reliability | Duplicate events do not reapply |
| Contract | Notification contains ids only |
| Security | No secret values in event payload |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-04 | Transactional Outbox pattern | Proposed |
| ADR-020-05 | Redis or message broker notifications | Proposed |

## 13. Related Documents

- `configuration-schema.md`
- `configuration-synchronization.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/08-admin-control-plane/configuration-publication.md`
