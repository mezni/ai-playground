# ADR-028-009: Data Retention and Archival

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-009` from the Step 28 data architecture decision list.

## 3. Context

The gateway stores data with different value and risk profiles: durable usage and cost records, append-only audit events, outbox and inbox delivery state, configuration history, and operational telemetry. A single retention window cannot satisfy accounting, security, privacy, and operational needs at once. PostgreSQL hot storage becomes expensive as history grows, but premature deletion can destroy evidence or violate contractual obligations.

## 4. Decision

1. Define retention by data classification rather than by one global duration. Classes include usage and cost accounting, audit events, outbox and inbox records, configuration history, identity metadata, and operational telemetry. Approved legal, contractual, and policy requirements supply the durations; this ADR does not invent them.
2. Keep active records in PostgreSQL, the durable source of truth. Move expired-but-required history to object storage archives. An archive is a governed copy for audit, recovery, or compliance; it does not become the active serving store.
3. Apply a legal hold before any deletion or partition detach. A hold suspends retention actions for the affected scope and is released only through an authorized workflow with a recorded owner and reason.
4. Protect archives with encryption in transit and at rest, versioning or immutability where available, checksums or digests, and a manifest that records source table, time range, record count, creation time, and tenant scope. Archive access uses least-privilege identities separate from application credentials and is itself audited. Archives must not contain credential values, prompt text, completion text, or raw provider responses.
5. Use a verified partition detach workflow for candidates approved in [`ADR-028-007`](ADR-028-007-table-partitioning.md): identify a closed partition, confirm every record is outside its retention window, confirm no legal hold exists, freeze late writes to that period, export it, verify the manifest and checksums, perform a restore or sample validation, detach the partition, update the archive catalog, and record the operation. Do not detach solely to reclaim space.
6. Route late or corrected events for an archived period through a governed correction workflow. Do not silently recreate a detached partition or bypass archive verification for convenience.
7. Coordinate outbox and inbox retention with delivery guarantees. Published outbox records are retained while needed for audit or replay; inbox entries are retained at least as long as the documented maximum duplicate-delivery window. Both durations come from policy, and neither may be shortened below what the delivery design requires.
8. Keep telemetry retention separate from accounting retention. Sampling or deletion of logs, metrics, and traces must never be used to satisfy usage-record retention or to erase the authoritative usage trail.
9. Delete or archive tenant data through an authorized workflow that preserves tenant isolation and records the action in audit storage. Backup expiry follows its own policy and does not authorize earlier deletion from live or archive stores.
10. Monitor jobs for unverified archives, partitions near a retention boundary, failed checksum validation, unexpected late writes, and unauthorized archive access.

## 5. Consequences

### Positive

1. Retention matches the risk and obligation of each data class.
2. Verified archives preserve accounting and audit history outside hot tables.
3. Partition detach becomes a controlled, auditable operation.
4. Legal holds and tenant deletion have explicit paths.

### Negative

1. Multiple retention classes require policy ownership and periodic review.
2. Archive verification and restore validation add storage and compute cost.
3. Late events and corrections need a separate governed path.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| One retention period for every table | Conflicts with accounting, audit, delivery, and telemetry needs |
| Delete old rows without archives | Risks irreversible loss of required evidence |
| Treat object storage as the live source of truth | Weak query, transaction, and consistency fit for active records |
| Detach partitions before checksum verification | Removes data before the archive is proven usable |
| Derive retained usage from telemetry | Sampling and short retention make it unreliable |

## 7. Related Documents

- [`../../11-security/data-classification.md`](../../11-security/data-classification.md)
- [`../../11-security/adr/ADR-022-09-data-privacy.md`](../../11-security/adr/ADR-022-09-data-privacy.md)
- [`../../11-security/encryption-and-key-management.md`](../../11-security/encryption-and-key-management.md)
- [`../../10-observability/telemetry-data-architecture.md`](../../10-observability/telemetry-data-architecture.md)
- [`../../08-admin-control-plane/audit-logging.md`](../../08-admin-control-plane/audit-logging.md)
- [`ADR-028-006: Usage Accounting and Pricing History`](ADR-028-006-usage-accounting.md)
- [`ADR-028-007: Table Partitioning`](ADR-028-007-table-partitioning.md)
- [`ADR-028-008: Transactional Outbox and Inbox`](ADR-028-008-transactional-outbox.md)
- [`ADR-028-010: Backup and Disaster Recovery`](ADR-028-010-backup-recovery.md)
- [`../../12-deployment/backup-and-restore.md`](../../12-deployment/backup-and-restore.md)
- [`../../18-operations/runbook.md`](../../18-operations/runbook.md)
