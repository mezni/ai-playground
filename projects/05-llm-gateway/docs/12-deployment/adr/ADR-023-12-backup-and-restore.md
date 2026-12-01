# ADR-023-12: Backup and Restore

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-12` from the Step 23 deployment decision list.

## 3. Context

Backups are only useful if restoration is tested and recovery expectations are documented.

## 4. Decision

Protect and test recovery for:

1. PostgreSQL with point-in-time recovery.
2. Tenant, API key, and configuration data.
3. Usage and audit records.
4. Required operational metadata.
5. Secrets through secrets-manager recovery mechanisms.
6. Observability definitions where needed.

Backups are encrypted, access-controlled, and audited. Restore drills are scheduled and recorded.

## 5. Consequences

### Positive

1. Proven recovery capability.
2. Reduced data-loss risk.
3. Clear operator procedures.
4. Better incident readiness.

### Negative

1. Backup storage cost.
2. Restore operations can be slow.
3. Drills require time and coordination.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Snapshots only | Insufficient without restore testing |
| Copying secrets into dumps | Unsafe secret exposure |
| Treating Redis as source of truth | Redis data may be disposable or policy-dependent |
| No restore drills | Unknown recovery behavior |

## 7. Related Documents

- `docs/12-deployment/backup-and-restore.md`
- `docs/12-deployment/disaster-recovery.md`
- `docs/11-security/encryption-and-key-management.md`
