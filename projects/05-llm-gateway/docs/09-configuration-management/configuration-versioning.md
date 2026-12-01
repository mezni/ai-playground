# Configuration Versioning

## 1. Purpose

Define monotonic, immutable configuration versions within each configuration scope.

## 2. Version Rules

1. Every successful publication receives a monotonically increasing version.
2. Versions are scoped to a `Configuration`, not globally unique across the platform.
3. A published version is immutable.
4. Corrections create a new version.
5. Historical versions are retained for audit, rollback, and diagnostics.

Example:

```text
Configuration: Production
├── Version 1: Initial configuration
├── Version 2: Added Anthropic provider
├── Version 3: Updated fast-chat routing
└── Version 4: Updated fallback policy
```

Correcting version 4 creates version 5. Version 4 is never modified.

## 3. Version Record

| Field | Rule |
|---|---|
| `version` | Monotonic integer within configuration |
| `snapshot` | Complete immutable runtime configuration |
| `checksum` | Integrity value over canonical snapshot |
| `created_by` | Administrator or system actor |
| `change_summary` | Human-readable reason |
| `created_at` | Immutable timestamp |

## 4. Version Transition

```text
Version N active
    |
    v
Create draft from Version N
    |
    v
Validate Version N+1
    |
    v
Persist Version N+1 + publication + outbox
    |
    v
Publish Version N+1
    |
    v
Instances apply Version N+1
```

## 5. Immutability Enforcement

1. Repository exposes insert-only methods for versions.
2. Update and delete operations are not part of the application API.
3. Checksum verifies stored snapshot integrity.
4. Audit events reference version ids.
5. Rollback inserts a new version.

## 6. Optimistic Concurrency

Clients must send the expected version when updating or publishing.

```http
PUT /admin/v1/configurations/cfg-001
If-Match: "5"
```

If current version differs:

```json
{
  "error": {
    "code": "configuration_version_conflict",
    "message": "The configuration has changed.",
    "expected_version": 5,
    "current_version": 6
  }
}
```

Use a row lock or conditional update in a transaction.

## 7. Expected Version on Publish

```json
{
  "version": 6,
  "expected_active_version": 5,
  "reason": "Updated provider routing"
}
```

Publication succeeds only when `expected_active_version` matches the stored active version.

## 8. Version Ordering at Consumers

An instance rejects:

1. An older version than its active version.
2. An invalid snapshot.
3. A snapshot with an invalid checksum.
4. A snapshot from an unauthorized scope.

Duplicate notifications of the current version are ignored.

## 9. Rollback Versioning

Rollback creates a new version containing the effective configuration of an earlier version.

```text
Version 4: Changed fallback strategy
Version 5: Rollback to version 3
```

Version 5 has its own metadata, checksum, publication, and audit event.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Next version computation |
| Integration | Unique constraint on `(configuration_id, version)` |
| Concurrency | Simultaneous publishers cannot both succeed |
| Consumer | Stale version rejection |
| Rollback | Historical version unchanged |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-02 | Immutable configuration versions | Proposed |
| ADR-020-08 | Optimistic concurrency control | Proposed |
| ADR-020-09 | Configuration rollback | Proposed |

## 12. Related Documents

- `configuration-schema.md`
- `configuration-rollback.md`
- `configuration-consistency.md`
- `adr/ADR-020-optimistic-concurrency.md`
