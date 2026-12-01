# Configuration Failure Recovery

## 1. Purpose

Define expected behavior when configuration infrastructure or application components fail.

## 2. Failure Matrix

| Failure | Expected behavior |
|---|---|
| PostgreSQL unavailable | Reject configuration writes |
| Redis unavailable | Keep active configuration and retry notification |
| Outbox publisher crashes | Resume pending events |
| Gateway misses notification | Periodic reconciliation |
| Invalid snapshot | Reject update and preserve active snapshot |
| Runtime initialization fails | Preserve previous snapshot |
| Gateway restarts | Load latest valid published snapshot |
| Instance disconnects | Mark synchronization state stale |
| Duplicate event | Ignore already applied version |
| Older event | Reject stale version |
| Secret unavailable | Reject affected configuration or retain safe previous state |

## 3. Instance State

Each gateway instance maintains:

1. Active in-memory configuration.
2. Last successfully applied version.
3. Last known valid snapshot or a reliable way to retrieve it.
4. Configuration synchronization status.

## 4. Startup Flow

```mermaid
flowchart TD
    Start[Gateway startup] --> Load[Load latest published snapshot]
    Load --> Validate[Validate snapshot]
    Validate --> Init[Initialize runtime dependencies]
    Init --> Apply[Apply snapshot]
    Apply --> Ready[Start inference traffic]
    Validate -- Failed --> Fail[Fail readiness]
    Init -- Failed --> Fail
    Load -- Unavailable --> Fallback{Verified cached snapshot available?}
    Fallback -- Yes --> Validate
    Fallback -- No --> Fail
```

If the latest published snapshot cannot be loaded, the gateway must not silently start with an empty or incomplete configuration.

## 5. Startup Policy

1. Prefer latest valid published snapshot.
2. Use previously verified snapshot only if safety and freshness requirements are satisfied.
3. Otherwise fail readiness and prevent inference traffic.
4. Report startup configuration version.

## 6. Runtime Failure Policy

1. Keep current snapshot active on any failed preparation step.
2. Report failed application with sanitized category.
3. Do not mark synchronized.
4. Retry according to reconciliation policy.
5. Escalate repeated failures.

## 7. Publication Failure Policy

1. Outbox remains pending until published.
2. Backlog is observable.
3. Duplicate publishes are safe.
4. Never report instances synchronized from publication success alone.

## 8. Secret Failure Policy

1. Validate credential references before publication.
2. At runtime, resolve secrets through `SecretStore`.
3. Missing secret rejects the affected configuration application.
4. Never expose secret values in errors.

## 9. Operator Runbook

Operators must be able to:

1. Inspect target and applied versions.
2. Identify stale or failed instances.
3. Trigger reconciliation.
4. Inspect outbox backlog.
5. Roll back through a new version.
6. Verify audit events.

## 10. Testing

| Level | Requirement |
|---|---|
| Reliability | Broker unavailable |
| Reliability | Publisher crash recovery |
| Reliability | Missed notification recovery |
| Failure | Invalid snapshot preserves active config |
| Startup | No valid snapshot fails readiness |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-04 | Transactional Outbox | Proposed |
| ADR-020-07 | Eventual consistency | Proposed |
| ADR-020-09 | Configuration rollback | Proposed |

## 12. Related Documents

- `configuration-publication.md`
- `configuration-synchronization.md`
- `configuration-rollback.md`
- `docs/18-operations/runbook.md`
