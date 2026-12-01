# ADR-028-010: Backup and Disaster Recovery

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-010` from the Step 28 data architecture decision list.

## 3. Context

Failures can damage a PostgreSQL instance, a storage volume, a region, or an operator's ability to access production data. Usage and audit history must survive such events with verified recoverability. Redis holds operational and ephemeral values with different recovery semantics; treating it as a durable source of truth would make recovery unreliable. Recovery objectives must come from approved business and policy inputs rather than from architecture documentation.

## 4. Decision

1. Treat RPO and RTO as policy inputs. Approved values are recorded in the deployment recovery policy and runbook; this ADR does not set concrete values. Backup cadence, WAL retention, copy placement, and drill frequency are sized to satisfy those inputs, and any gap is escalated as a policy exception.
2. Keep PostgreSQL as the durable source of truth for business state, accounting, audit, configuration, and delivery records. Redis is operational and ephemeral only.
3. Protect PostgreSQL with regular base backups and continuous WAL archiving. The WAL archive window covers the approved point-in-time recovery requirement, and backup catalogs record timestamps, checksums, retention class, and restore dependencies.
4. Support PITR into an isolated instance. Validate schema state, tenant metadata, usage records, audit records, and outbox or inbox consistency before any cutover. Do not perform an in-place restore over a live primary; follow the controlled procedure in [`../../12-deployment/disaster-recovery.md`](../../12-deployment/disaster-recovery.md).
5. Encrypt backups and WAL archives in transit and at rest. Use separate, least-privilege backup and restore credentials that are distinct from application runtime credentials, with audited access and no credential values in dumps. Provider credentials are recovered through the secrets manager's own approved mechanism.
6. Make cross-region backup copies when required by policy, residency, or the approved recovery stage. Verify copy integrity and restore accessibility; a copy that cannot be restored is not recovery capability.
7. Run scheduled restore drills for PITR, configuration recovery, audit recovery, usage record verification, archive verification, and secret recovery dependencies. Each drill records the policy target, actual measurements, observed data loss, issues, owner, and follow-up actions. A backup is not considered proven until restoration succeeds.
8. Recover Redis by role rather than by restoring a single snapshot. Caches are rebuilt, short-lived locks are recreated, rate-limit counters follow their declared policy, and coordination values are reconstructed from PostgreSQL where required. Never use a global flush as generic recovery. Redis state must never be the only source for accounting, inbox deduplication, or authorization decisions.
9. Reconcile usage after restore. Compare restored `billing.usage_records` and `billing.usage_costs` against provider reports and durable delivery state, reopen unresolved gaps, and create reviewed adjustments rather than reconstructing accounting from sampled telemetry.
10. Integrate recovery steps with [`../../18-operations/runbook.md`](../../18-operations/runbook.md), including authorization for restore, communication during an incident, and post-restore verification.

## 5. Consequences

### Positive

1. Recovery capability is tied to approved RPO and RTO inputs.
2. PITR and isolated restores reduce the risk of compounding an incident.
3. Encrypted backups and separate credentials limit recovery-path abuse.
4. Role-based Redis recovery preserves the boundary between ephemeral state and durable truth.

### Negative

1. Continuous WAL archiving, cross-region copies, and drills add cost.
2. Recovery correctness depends on tested credential and key availability.
3. Usage reconciliation after a restore requires provider data and operator review.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Database dumps only | Cannot satisfy point-in-time recovery needs |
| Restoring Redis as the primary source | Redis is operational and ephemeral, not authoritative |
| In-place restore over the live primary | Risks overwriting newer committed state |
| Inventing RPO and RTO values in this ADR | Recovery objectives are policy inputs |
| Unencrypted backups using application credentials | Violates least-privilege and backup protection requirements |

## 7. Related Documents

- [`../../12-deployment/backup-and-restore.md`](../../12-deployment/backup-and-restore.md)
- [`../../12-deployment/disaster-recovery.md`](../../12-deployment/disaster-recovery.md)
- [`../../13-reliability/database-resilience.md`](../../13-reliability/database-resilience.md)
- [`../../13-reliability/redis-resilience.md`](../../13-reliability/redis-resilience.md)
- [`../../13-reliability/multi-region-reliability.md`](../../13-reliability/multi-region-reliability.md)
- [`../../11-security/encryption-and-key-management.md`](../../11-security/encryption-and-key-management.md)
- [`../../10-observability/token-and-cost-tracking.md`](../../10-observability/token-and-cost-tracking.md)
- [`ADR-028-006: Usage Accounting and Pricing History`](ADR-028-006-usage-accounting.md)
- [`ADR-028-009: Data Retention and Archival`](ADR-028-009-data-retention.md)
- [`../../18-operations/runbook.md`](../../18-operations/runbook.md)
