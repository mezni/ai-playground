# Backup and Restore

## 1. Purpose

Define backup scope, protection, and restoration testing.

## 2. Backup Scope

1. PostgreSQL database.
2. Configuration and tenant data.
3. API key metadata.
4. Audit records.
5. Required operational metadata.
6. Observability dashboard definitions where applicable.

Provider credentials are recovered through the secrets manager’s own backup and recovery mechanisms, not copied into ordinary database dumps.

## 3. Redis Data

Classify Redis data:

| Data | Treatment |
|---|---|
| Cache entries | Often disposable |
| Rate-limit counters | Policy-driven recovery |
| Distributed locks | Short-lived, recreated |
| Coordination state | Deliberate recovery behavior |

## 4. Backup Security

1. Encrypted backups.
2. Restricted restore permissions.
3. Separate backup credentials.
4. Versioned backup storage.
5. No secrets in dumps.
6. Access to backups audited.

## 5. Restore Testing

Schedule restore drills for:

1. Point-in-time PostgreSQL restore.
2. Configuration recovery.
3. Audit record recovery.
4. Usage record verification.
5. Secret recovery procedure.

## 6. Restore Record

Each drill records:

1. Date.
2. Operator.
3. Target RPO and RTO.
4. Actual recovery time.
5. Data loss measured.
6. Issues found.
7. Follow-up actions.

## 7. Related Documents

- `disaster-recovery.md`
- `docs/11-security/encryption-and-key-management.md`
