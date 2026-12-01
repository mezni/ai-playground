# Cache Invalidation

## 1. Purpose

Define cache authority when configuration changes are published.

## 2. Affected Caches

1. Model alias cache.
2. Provider configuration cache.
3. Routing policy cache.
4. Tenant policy cache.
5. Rate-limit policy cache.
6. Credential metadata cache.

## 3. Authority Rule

Avoid independent cache updates that can produce inconsistent runtime behavior.

The configuration snapshot is the authoritative source for effective runtime policy.

```text
Configuration version 6
├── Provider configuration
├── Model registry
├── Alias registry
├── Routing policies
├── Rate-limit policies
└── Quota policies
```

When version 6 is applied, the gateway switches to the complete snapshot.

## 4. Invalidation Flow

1. New snapshot is fetched from PostgreSQL.
2. Snapshot is validated.
3. Runtime objects are built in a separate structure.
4. Credential metadata references are resolved.
5. Complete snapshot is swapped atomically.
6. Old snapshot is released when in-flight requests finish.

## 5. Redis Safety

Do not indiscriminately flush Redis.

| Data | Rule |
|---|---|
| Configuration notifications | Safe to redeliver |
| Rate-limit counters | Must not be lost on config change |
| Quota consumption | Must not be lost on config change |
| Session state | Not managed by configuration snapshots |
| Provider health cache | Operational state, not configuration |

## 6. Mutable Distributed State

Rate-limit counters and quota consumption use separate storage and synchronization mechanisms.

1. Counters are keyed by scope, policy, and time window.
2. Counter keys include policy identity, not snapshot version.
3. Changing a limit does not reset consumption unless explicitly intended.
4. Removing a policy follows a separate retention rule.

## 7. Credential Metadata Cache

1. Cache by `SecretReference` and version.
2. Rotation creates a new version.
3. Revoked references are rejected on resolution.
4. Secret values are never cached in configuration snapshots.

## 8. Failure Behavior

| Failure | Behavior |
|---|---|
| Snapshot validation fails | Keep current caches and snapshot |
| Resource preparation fails | Keep current caches and snapshot |
| Broker notification missed | Reconcile by version |
| Redis flush attempted | Reject for counter keyspaces |

## 9. Testing

| Level | Requirement |
|---|---|
| Integration | Snapshot switch invalidates effective policy coherently |
| Reliability | Counters survive configuration change |
| Security | Secret values absent from caches owned by configuration |
| Concurrency | Old snapshot remains usable by in-flight requests |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-03 | Configuration snapshots | Proposed |
| ADR-020-06 | `ArcSwap` runtime configuration | Proposed |

## 11. Related Documents

- `configuration-snapshots.md`
- `dynamic-reloading.md`
- `configuration-synchronization.md`
- `docs/11-security/foundations/secrets-management.md`
