# Configuration Consistency

## 1. Purpose

Define the consistency model for configuration persistence, distribution, and runtime application.

## 2. Model

| Area | Consistency |
|---|---|
| Configuration persistence | Strong consistency in PostgreSQL |
| Snapshot application within one instance | Atomic |
| Distribution across instances | Eventually consistent |
| Runtime reads | Immutable snapshot |
| Synchronization status | Explicit and observable |

Atomic snapshot replacement within an instance does not guarantee that all instances switch at the same instant.

## 3. Example Drift

After publication of version 6:

| Instance | Applied version |
|---|---|
| Gateway 1 | 6 |
| Gateway 2 | 6 |
| Gateway 3 | 5 |

Gateway 3 is temporarily behind. This is expected.

## 4. Status Endpoint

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

Do not report a publication as fully synchronized until required instances acknowledge the new version.

## 5. Version Ordering Rules

An instance rejects:

1. An older version than its active version.
2. An invalid snapshot.
3. A snapshot with an invalid checksum.
4. A snapshot from an unauthorized configuration scope.

Duplicate notifications of the current version are ignored.

## 6. Instance Policy

| Instance state | Policy |
|---|---|
| `synchronized` | Applied target version |
| `pending` | Reachable and applying |
| `stale` | Missed heartbeat beyond threshold |
| `failed` | Rejected version or runtime preparation failure |
| `removed` | No longer part of deployment |

Define deployment policies for required instances before declaring full synchronization.

## 7. Reconciliation

1. Instances periodically compare active version with latest published version.
2. Mismatch triggers snapshot fetch.
3. Reconciliation never bypasses validation.
4. Stale instances recover when reachable.
5. Removed instances are excluded by deployment policy.

## 8. Request Consistency

Each request uses one immutable snapshot for its lifetime. No request sees a partially updated configuration.

## 9. Staged Rollout

High-risk changes may use deployment groups:

```text
Draft
  |
  v
Validated
  |
  v
Canary instance or group
  |
  v
Observe metrics
  |
  v
Full publication
```

Staged rollout requires explicit deployment groups and orchestration. Redis Pub/Sub alone does not provide it.

## 10. Testing

| Level | Requirement |
|---|---|
| Integration | Status endpoint reflects applied versions |
| Reliability | Stale instance reconciles |
| Consumer | Older version rejected |
| Operational | Full synchronization requires required instances |
| Contract | Notification does not carry authoritative state |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-07 | Eventual consistency across instances | Proposed |
| ADR-020-10 | Staged configuration rollout | Proposed |

## 12. Related Documents

- `configuration-synchronization.md`
- `zero-downtime-updates.md`
- `configuration-publication.md`
- `docs/08-admin-control-plane/health-and-monitoring.md`
