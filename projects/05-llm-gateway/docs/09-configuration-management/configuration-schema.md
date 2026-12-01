# Configuration Schema

## 1. Purpose

Define PostgreSQL persistence for configuration scopes, immutable revisions, publication attempts, and instance synchronization state.

## 2. `configurations`

Represents a configuration scope.

| Column | Type | Purpose |
|---|---|---|
| `id` | `UUID` | Configuration id |
| `scope_type` | `VARCHAR` | `platform`, `organization`, or `tenant` |
| `scope_id` | `UUID` | Scope owner |
| `name` | `VARCHAR` | Configuration name |
| `active_version` | `BIGINT` | Active revision |
| `created_at` | `TIMESTAMPTZ` | Creation time |
| `updated_at` | `TIMESTAMPTZ` | Update time |

Constraints:

1. `scope_type` and `scope_id` are consistent with tenant ownership rules.
2. `active_version` references an existing version.
3. Configuration names are unique within a scope.

## 3. `configuration_versions`

Stores immutable revisions.

| Column | Type | Purpose |
|---|---|---|
| `id` | `UUID` | Revision id |
| `configuration_id` | `UUID` | Parent configuration |
| `version` | `BIGINT` | Revision number |
| `snapshot` | `JSONB` | Complete snapshot |
| `checksum` | `VARCHAR` | Integrity verification |
| `created_by` | `UUID` | Administrator |
| `created_at` | `TIMESTAMPTZ` | Creation time |
| `change_summary` | `TEXT` | Description |

Unique constraint:

```sql
UNIQUE (configuration_id, version)
```

Rules:

1. Rows are insert-only after publication.
2. `snapshot` contains references, never secret values.
3. `checksum` is computed over the canonical serialized snapshot.
4. Rollback inserts a new row with a new version.

## 4. `configuration_publications`

Tracks publication attempts.

| Column | Type | Purpose |
|---|---|---|
| `id` | `UUID` | Publication id |
| `configuration_version_id` | `UUID` | Revision |
| `status` | `VARCHAR` | `pending`, `published`, `failed`, `succeeded` |
| `started_at` | `TIMESTAMPTZ` | Start |
| `completed_at` | `TIMESTAMPTZ` | Completion |
| `error_message` | `TEXT` | Sanitized failure reason |

`error_message` never contains secrets or raw provider responses.

## 5. `configuration_instance_states`

Tracks instance synchronization.

| Column | Type | Purpose |
|---|---|---|
| `instance_id` | `UUID` | Gateway instance |
| `configuration_id` | `UUID` | Scope |
| `applied_version` | `BIGINT` | Applied revision |
| `last_seen_at` | `TIMESTAMPTZ` | Last heartbeat |
| `status` | `VARCHAR` | `synchronized`, `pending`, `stale`, `failed`, `removed` |

## 6. Indexes

| Table | Index purpose |
|---|---|
| `configurations` | Lookup by `(scope_type, scope_id)` |
| `configuration_versions` | Unique lookup by `(configuration_id, version)` |
| `configuration_versions` | Latest version by `(configuration_id, version DESC)` |
| `configuration_publications` | Pending publications by `(status, started_at)` |
| `configuration_instance_states` | Instance status by `(configuration_id, status)` |
| `configuration_instance_states` | Stale detection by `last_seen_at` |

## 7. Transaction Rule

Use a single database transaction to:

1. Lock or compare the expected configuration version.
2. Insert the new revision.
3. Insert the publication record.
4. Insert the outbox event.
5. Commit all changes together.

This prevents a revision from existing without durable publication intent.

## 8. Snapshot Storage

`snapshot` is a runtime representation, not a direct serialization of database tables.

1. Build it from validated domain state.
2. Serialize canonically for checksum stability.
3. Include only effective runtime fields.
4. Exclude secrets, prompt data, and operational counters.
5. Validate schema version on load.

## 9. Tenant Isolation

1. Tenant-scoped rows carry `tenant_id` through `scope_id`.
2. Repositories require scope parameters.
3. PostgreSQL RLS is defense in depth.
4. Cross-tenant reads and writes are denied in the application layer first.

## 10. Testing

| Level | Requirement |
|---|---|
| Migration | Constraints and indexes applied cleanly |
| Integration | Revision and outbox commit atomically |
| Concurrency | Conflicting expected versions cannot both succeed |
| Security | Cross-tenant configuration rows are inaccessible |
| Integrity | Checksum mismatch is rejected |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-01 | Centralized configuration management | Proposed |
| ADR-020-02 | Immutable configuration versions | Proposed |
| ADR-020-04 | Transactional Outbox | Proposed |

## 12. Related Documents

- `configuration-domain-model.md`
- `configuration-versioning.md`
- `configuration-publication.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/17-data-architecture/consistency-and-transactions.md`
