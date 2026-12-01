# Configuration Synchronization

## 1. Purpose

Define how each gateway instance receives, validates, applies, and reports configuration versions.

## 2. Gateway Config Manager Responsibilities

1. Subscribe to configuration notifications.
2. Identify the new version.
3. Fetch the authoritative snapshot.
4. Validate the snapshot.
5. Prepare runtime resources.
6. Apply the configuration atomically.
7. Report the applied version.

## 3. Synchronization Sequence

```mermaid
sequenceDiagram
    participant Admin as Admin API
    participant PG as PostgreSQL
    participant Publisher as Outbox Publisher
    participant Bus as Redis / Event Bus
    participant G1 as Gateway 1
    participant G2 as Gateway 2

    Admin->>PG: Save version 5 and outbox
    PG-->>Admin: Commit successful
    Publisher->>PG: Read unpublished event
    Publisher->>Bus: Publish version 5 notification
    Bus-->>G1: Configuration changed
    Bus-->>G2: Configuration changed
    G1->>PG: Fetch snapshot version 5
    G2->>PG: Fetch snapshot version 5
    G1->>G1: Validate and prepare
    G2->>G2: Validate and prepare
    G1->>G1: Atomic apply version 5
    G2->>G2: Atomic apply version 5
    G1->>PG: Report applied version
    G2->>PG: Report applied version
```

## 4. Missed Notifications

Notifications are not sufficient by themselves.

Every instance periodically reconciles its active version with the latest published version.

```text
Gateway 1: active version 5
Gateway 2: active version 4
Gateway 3: active version 5

Latest published version: 5

Gateway 2 detects mismatch and fetches version 5.
```

## 5. Instance State

| Field | Meaning |
|---|---|
| `instance_id` | Gateway instance identity |
| `configuration_id` | Scope |
| `applied_version` | Last successfully applied version |
| `last_seen_at` | Heartbeat freshness |
| `status` | `synchronized`, `pending`, `stale`, `failed`, `removed` |

## 6. Status Endpoint

`GET /admin/v1/configurations/{id}/status` reports target and applied versions.

```json
{
  "configuration_id": "cfg-001",
  "target_version": 6,
  "instances": [
    {
      "instance_id": "gateway-1",
      "applied_version": 6,
      "status": "synchronized"
    },
    {
      "instance_id": "gateway-2",
      "applied_version": 6,
      "status": "synchronized"
    },
    {
      "instance_id": "gateway-3",
      "applied_version": 5,
      "status": "pending"
    }
  ]
}
```

## 7. Idempotency and Ordering

1. Duplicate notification for current version: do nothing.
2. Older version: reject stale version.
3. Invalid checksum: reject snapshot.
4. Unauthorized scope: reject and alert.
5. Failed preparation: keep current version and report failure.

## 8. Reconciliation Trigger

`POST /admin/v1/configurations/{id}/reconcile` instructs instances to compare active and latest versions.

1. Trigger is advisory; instances remain responsible for safe application.
2. Reconcile does not bypass validation.
3. Reconcile result is reflected in instance state.
4. Unavailable instances remain stale until they return.

## 9. Removed and Unavailable Instances

1. Instances missing beyond the staleness threshold are marked `stale`.
2. Removed instances are marked `removed` after deployment reconciliation.
3. Synchronization policies define required instances for full success.
4. A single stale instance does not block other instances from applying.

## 10. Testing

| Level | Requirement |
|---|---|
| Integration | Notification triggers snapshot fetch |
| Reliability | Missed notification recovered by reconciliation |
| Reliability | Duplicate events ignored |
| Consumer | Stale version rejected |
| Operational | Status reflects real applied versions |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-05 | Redis or message broker notifications | Proposed |
| ADR-020-07 | Eventual consistency across instances | Proposed |

## 12. Related Documents

- `configuration-publication.md`
- `configuration-consistency.md`
- `failure-recovery.md`
- `docs/08-admin-control-plane/health-and-monitoring.md`
