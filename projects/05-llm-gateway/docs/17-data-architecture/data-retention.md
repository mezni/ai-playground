# Data Retention

## 1. Status

Proposed — 2026-11-29

## 2. Purpose

Define retention, archival, partition detach, and deletion rules for gateway data. PostgreSQL is the durable source of truth; Redis holds operational or ephemeral data only. Exact retention periods are policy inputs to be approved per environment; this document defines classes, drivers, and workflows rather than inventing periods.

## 3. Retention Drivers

1. Legal, tax, audit, and contractual obligations.
2. Billing accuracy, dispute handling, and historical cost reproducibility.
3. Security forensics, incident response, and accountability.
4. Reliable event delivery, replay, and duplicate suppression.
5. Configuration rollback and change attribution.
6. Privacy, data minimization, and deletion rights.
7. Storage cost, query performance, and operational recovery needs.

## 4. Classification and Retention Posture

| Data class | Authoritative home | Retention posture | Driver | Archive and deletion treatment |
|---|---|---|---|---|
| Usage ledger | PostgreSQL `billing` schema | Policy-defined; immutable financial records | Billing accuracy, disputes, audit | Archive by partition; never rewrite historical cost; deletion subject to legal and contractual review |
| Audit and security events | PostgreSQL `audit` schema, append-only | Policy-defined; independent of application logs | Forensics, accountability | Archive with integrity manifests and restricted access; delete only under approved policy |
| Outbox and inbox | PostgreSQL `integration` schema | Bounded by delivery and replay window | Reliable delivery, deduplication | Remove only after confirmed delivery and replay eligibility; archive metadata if required |
| Idempotency records | PostgreSQL `operations` schema | Bounded replay window | Duplicate suppression | Delete through tenant-scoped cleanup; never store key material or request content |
| Configuration versions | PostgreSQL `configuration` schema | Retain for rollback and audit lifetime | Reproducibility, change attribution | Immutable; archive after the active rollout window while checksums remain verifiable |
| Pricing versions | PostgreSQL `billing` schema | Retain while referenced by usage plus audit window | Historical cost reproducibility | Immutable; per-1k token fields only, such as `input_price_per_1k` |
| Traces | Observability backend | Short, sampled, downsampled over time | Debugging and latency analysis | Never authoritative for billing; redact sensitive content before expiry |
| Caches | Redis and process-local caches | Ephemeral | Latency and short-lived coordination | No archive; rebuild from PostgreSQL; never authoritative for durable state |

## 5. Archival to Object Storage

1. Archive only data whose class and retention policy permit it; exclude raw API keys, provider secret values, prompts, and completions unless a separately approved policy exists.
2. Write tenant-scoped objects to an approved, versioned bucket with least-privilege access and audited reads.
3. Encrypt archives at rest with managed keys and in transit with TLS; use separate archive credentials from runtime credentials.
4. Include a manifest with source schema, partition or time range, record count, schema version, checksum or digest, and creation timestamp.
5. Verify the manifest by read-back before marking the source eligible for removal.
6. Use object lock or equivalent immutability controls where contractual or audit retention requires them.
7. Treat object storage as a retention and recovery medium, not a request-path authority; restores follow the process in [`backup-and-recovery.md`](backup-and-recovery.md).

## 6. Partition Detach Workflow

1. Confirm partition age and class eligibility against the approved policy and check for legal holds.
2. Confirm the late-arrival window has closed; route late records through an audited correction path rather than rewriting detached data.
3. Ensure a valid PostgreSQL backup and WAL coverage exist before structural changes.
4. Detach the partition through the reviewed migration procedure in [`../../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md).
5. Export the detached data and verify checksums, counts, and read-back from object storage.
6. Update the retention catalog to mark the archive verified and the partition detached.
7. Keep the detached artifact available for the approved review or rollback window.
8. Only after policy and legal approval, expire or destroy source and archive copies according to their lifecycle and record the action in the audit trail.

## 7. Legal and Contractual Retention Warning

Approved legal holds, contractual billing windows, tax obligations, and regulator requests override ordinary expiry, partition detach, and deletion. Do not detach, drop, anonymize, or delete data while a hold applies. Escalate conflicts to the defined data owner and legal authority before any destructive action.

## 8. Deletion Request Handling

1. Verify requester authority and tenant ownership, then record the request with a durable identifier.
2. Resolve the tenant-owned data classes in scope using tenant-scoped repository queries.
3. Check legal holds and contractual obligations before acting; if blocked, retain the data and notify the requester with the reason.
4. Delete or anonymize mutable records within tenant scope. Immutable financial and audit records are corrected by approved append-only events unless policy explicitly permits removal.
5. Invalidate tenant-scoped Redis entries and rebuild from PostgreSQL where needed; cache deletion alone is never sufficient.
6. Apply deletion to object-storage archives through the approved archival lifecycle. Where rewrite is impossible, tombstone the objects and prevent restore from reintroducing deleted data.
7. Allow backups to expire on their approved lifecycle rather than rewriting them; record pending deletions so restored copies are reprocessed.
8. Emit an audit event, reconcile expected versus actual affected records, and notify the requester of completion and exceptions.

## 9. Related Documents

- [`adr/ADR-028-001-postgresql-primary-database.md`](adr/ADR-028-001-postgresql-primary-database.md)
- [`adr/ADR-028-005-redis-vs-postgresql.md`](adr/ADR-028-005-redis-vs-postgresql.md)
- [`backup-and-recovery.md`](backup-and-recovery.md)
- [`../../11-security/data-classification.md`](../11-security/data-classification.md)
- [`../../11-security/data-privacy-and-redaction.md`](../11-security/data-privacy-and-redaction.md)
- [`../../11-security/audit-logging.md`](../11-security/audit-logging.md)
- [`../../13-reliability/idempotency-and-deduplication.md`](../13-reliability/idempotency-and-deduplication.md)
- [`../../18-operations/runbook.md`](../18-operations/runbook.md)
