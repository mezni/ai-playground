# Backup and Recovery

## 1. Status

Proposed — 2026-11-29

## 2. Purpose

Define backup scope, frequency, retention, restore testing, and reconciliation for `llm-gateway`. PostgreSQL is the durable source of truth; Redis is operational and ephemeral. Recovery procedures must preserve tenant scoping, credential safety, and billing accuracy.

## 3. Recovery Objectives as Policy Inputs

| Input | Definition | Governance |
|---|---|---|
| RPO | Maximum acceptable data loss measured in time | Policy input to be approved per environment |
| RTO | Maximum acceptable time to restore service | Policy input to be approved per environment |

No concrete RPO or RTO values are asserted here. Backup frequency, backup retention, cross-region copy policy, and restore drill cadence are derived from the values approved for each environment.

## 4. Backup Frequency and Retention

1. Base backup cadence is set per environment from the approved RPO, change rate, and platform capacity.
2. PostgreSQL WAL archiving is continuous so a restore can target a point within the approved retention window.
3. Backup retention covers the approved RPO, the data-retention policy in [`data-retention.md`](data-retention.md), the audit window, and the usage reconciliation window.
4. The backup catalog records base backups, WAL ranges, checksums, encryption metadata, region copies, and restore status.
5. Backup access and restore actions are restricted, audited, and separated from ordinary runtime credentials.
6. Restore drilling is scheduled per environment with a cadence approved by the data owner and operations owner.

## 5. PostgreSQL Protection

1. Managed high availability or replicas do not replace backups; they protect against different failure classes.
2. Take encrypted base backups of the full durable database, including all bounded-context schemas.
3. Archive WAL continuously to encrypted storage and verify archive completeness.
4. Use point-in-time recovery to restore to an approved target before running application migrations or reconciliation.
5. Copy encrypted backups and WAL archives to an approved cross-region location with equivalent encryption, integrity, and access controls.
6. Store API key metadata as `key_prefix` and `verifier` only. Provider credentials remain external; the database stores `security.provider_credentials.secret_ref` and metadata only.
7. Verify every backup set through a restore drill; a backup is not proven until it is restored.

## 6. Redis Datasets by Role

| Role | Persistence posture | Recovery source |
|---|---|---|
| Cache | Disposable; no authoritative persistence | PostgreSQL or published configuration |
| Rate counters | Ephemeral admission state | Authoritative usage and durable limits; rebuild or reconcile |
| Locks | Short-lived and recreated with fencing | New lease under owner verification |
| Temporary idempotency state | Best-effort acceleration | Durable idempotency records in PostgreSQL |
| Coordination | Short-lived notifications and hints | Configuration versions or PostgreSQL state |

Redis is never authoritative for usage, billing, tenant configuration, or financial limits. Optional Redis snapshots or append-only files are role-specific optimizations, not a source of truth. Never restore Redis data into authoritative usage, billing, tenant configuration, or financial-limit records.

## 7. Object Storage Archives

1. Store approved archives from [`data-retention.md`](data-retention.md) in versioned, encrypted object storage with tenant-scoped paths.
2. Verify manifest checksums, counts, schema versions, and read-back before a source partition is eligible for removal.
3. Apply least-privilege access controls, audit all reads, and use immutability controls where required by policy.
4. For restore, copy the selected object set into an isolated location, verify checksums, and confirm tenant scope.
5. Load verified data into a non-production target first, reconcile counts, then promote through the approved restore procedure.
6. Record archive restore, reconciliation results, and any exceptions in the operational trail.

## 8. Usage Record Reconciliation After Restore

1. Restore the authoritative usage ledger and pricing versions from PostgreSQL point-in-time recovery; use archives only for approved gaps.
2. Recheck integration outbox and inbox state so committed usage events are neither lost nor duplicated.
3. Compare gateway usage against provider billing exports where available.
4. Match by durable request identifiers, provider request identity, and idempotency keys; do not invent authoritative values for gaps.
5. Preserve source labels such as provider-reported and estimated, and retain per-1k token pricing references used at calculation time.
6. Corrections are immutable adjustment records; historical calculated cost is not rewritten.
7. Produce a reconciliation report with tenant scope, mismatches, unresolved gaps, and approved follow-up actions.

## 9. Restore Drill Checklist

- [ ] Scope, owner, target environment, and approved RPO and RTO inputs are recorded.
- [ ] Restore target is isolated from production traffic and credentials.
- [ ] Base backup, WAL range, and cross-region copy are selected and verified.
- [ ] Point-in-time PostgreSQL restore completes at the approved target.
- [ ] Application schema version compatibility is verified.
- [ ] Configuration versions and checksums are verified.
- [ ] Audit records are present and append-only properties hold.
- [ ] Provider credential references resolve through the secrets manager; no secret values are copied into dumps.
- [ ] API key metadata contains only `key_prefix` and `verifier`.
- [ ] Redis datasets are rebuilt by role without treating them as authoritative.
- [ ] Object storage archives restore with verified manifests and tenant scope.
- [ ] Usage records are reconciled and unresolved gaps are documented.
- [ ] Tenant-scoped repository queries return only the intended tenant data.
- [ ] Actual recovery time and measured data loss are compared with approved inputs.
- [ ] Date, operator, issues, and follow-up actions are recorded in [`../../18-operations/runbook.md`](../18-operations/runbook.md).

## 10. Related Documents

- [`data-retention.md`](data-retention.md)
- [`adr/ADR-028-001-postgresql-primary-database.md`](adr/ADR-028-001-postgresql-primary-database.md)
- [`adr/ADR-028-005-redis-vs-postgresql.md`](adr/ADR-028-005-redis-vs-postgresql.md)
- [`../../12-deployment/backup-and-restore.md`](../12-deployment/backup-and-restore.md)
- [`../../12-deployment/disaster-recovery.md`](../12-deployment/disaster-recovery.md)
- [`../../13-reliability/database-resilience.md`](../13-reliability/database-resilience.md)
- [`../../13-reliability/redis-resilience.md`](../13-reliability/redis-resilience.md)
- [`../../11-security/encryption-and-key-management.md`](../11-security/encryption-and-key-management.md)
- [`../../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
