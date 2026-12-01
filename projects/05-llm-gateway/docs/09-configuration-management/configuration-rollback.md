# Configuration Rollback

## 1. Purpose

Define safe restoration of an earlier configuration revision.

## 2. Principle

Rollback creates a new immutable revision. It does not modify or reactivate historical records.

```text
Version 1: Initial configuration
Version 2: Added Anthropic
Version 3: Updated routing
Version 4: Changed fallback strategy
Version 5: Rollback to version 3
```

Version 5 contains the effective configuration of version 3 with its own metadata, checksum, publication, and audit event.

## 3. Endpoint

`POST /admin/v1/configurations/{id}/rollback`

Request:

```json
{
  "target_version": 3,
  "reason": "New routing policy caused elevated errors."
}
```

## 4. Process

1. Administrator selects an earlier version.
2. System loads that snapshot.
3. Snapshot is validated against current rules.
4. Dependencies and credential references are checked.
5. A new revision is created.
6. The new version is published.
7. Instances apply it.
8. Synchronization status is updated.
9. Audit event is recorded.

## 5. Revalidation Is Mandatory

Do not assume an old snapshot is automatically safe.

Recheck:

1. Credentials may have been revoked.
2. Providers may have been disabled.
3. Models may have been removed.
4. Tenant ownership may have changed.
5. Validation rules may have changed.
6. Provider adapters may no longer support required capabilities.

## 6. Safety Rules

1. Failed validation prevents rollback version creation.
2. Rollback requires publish permission.
3. Rollback uses expected-version concurrency control.
4. Rollback creates a new outbox event.
5. Rollback never rewrites history.

## 7. Audit Event

```json
{
  "event_type": "configuration.rolled_back",
  "configuration_id": "cfg-001",
  "version": 5,
  "previous_version": 4,
  "target_version": 3,
  "actor_id": "admin-001",
  "reason": "New routing policy caused elevated errors.",
  "timestamp": "2026-11-28T22:00:00Z"
}
```

Configuration audit records are separate from the technical outbox.

## 8. Testing

| Level | Requirement |
|---|---|
| Unit | Rollback creates new version |
| Domain | Historical versions unchanged |
| Integration | Rollback publication uses outbox |
| Security | Publish permission required |
| Reliability | Invalid old snapshot rejected |

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-09 | Configuration rollback | Proposed |
| ADR-020-02 | Immutable configuration versions | Proposed |

## 10. Related Documents

- `configuration-versioning.md`
- `configuration-validation.md`
- `configuration-publication.md`
- `configuration-consistency.md`
