Status: Draft v0.1 | Based on: `deployment.md` v0.1, `data-model.md` v0.1, `architecture.md` v0.1, `runbook.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `roadmap.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

disaster-recovery.md defines what malga-flow backs up, how often, how restores are tested, and the recovery objectives for data loss, corruption, and region failure. It complements `deployment.md` (normal release and rollback) and `runbook.md` (incident procedures). A backup is not considered real until a restore has been tested.

---

## 1. Scope and Objectives

### 1.1 In Scope

- PostgreSQL: workflows, versions, runs, node executions, approvals, credentials (ciphertext), budgets, audit log, idempotency records.
- Temporal: workflow histories, namespaces, task queues, and visibility data (provider-managed or self-hosted persistence).
- Secrets/KMS: credential encryption keys, approval signing keys, webhook secrets, provider keys.
- Object storage: exports, eval datasets/artifacts, SBOMs, and backup copies.
- Infrastructure and configuration: IaC, environment config, feature flags, alert/dashboard definitions.

### 1.2 Objectives (Draft, Confirm in M6)

| Asset | RPO | RTO | Basis |
|---|---|---|---|
| PostgreSQL (primary) | ≤ 5 minutes | ≤ 2 hours | Continuous WAL/PITR; restore to a new instance. |
| Temporal persistence | ≤ 15 minutes | ≤ 4 hours | Provider SLA or self-hosted backup cadence. |
| Secrets/KMS | 0 (synchronous replication) | ≤ 1 hour | Key material is replicated; restore via provider. |
| Object storage | ≤ 24 hours | ≤ 4 hours | Versioned bucket + cross-region copy. |
| Full region loss | ≤ 15 minutes | ≤ 8 hours | Cross-region backups; rebuild in the secondary region. |

These targets are planning defaults. They are validated by the restore tests in §4 and reviewed at the M6 launch gate. If a target cannot be met, the gap is documented and accepted by the incident commander and product owner before launch.

### 1.3 Out of Scope (v1)

- Active-active multi-region serving (explicit non-goal in `product.md` §4).
- Zero-data-loss guarantees across regions.
- Customer-managed keys or self-hosted deployment, unless separately contracted.
- Restoring individual tenant data by hand without a documented request and legal/privacy review.

---

## 2. Backup Schedule

| Asset | Method | Frequency | Retention | Encryption | Verification |
|---|---|---|---|---|---|
| PostgreSQL | Managed automated backups + continuous WAL/PITR | Continuous; daily full snapshot | 35 days PITR; daily snapshots 35 days; monthly archive 12 months | KMS-managed at rest + TLS in transit | Weekly restore to a scratch instance; checksum and row-count checks. |
| Temporal | Provider backup or self-hosted persistence snapshot | Per provider policy; at least daily | 30 days | Provider-managed | Monthly restore of history/visibility into a test namespace. |
| Secrets/KMS | Provider replication + encrypted export where supported | Continuous; export on key rotation | Life of key + 1 year | KMS/HSM | Quarterly key-restore and decrypt test with a synthetic credential. |
| Object storage (exports/artifacts) | Bucket versioning + cross-region replication | Continuous; lifecycle snapshots daily | 90 days versions; 1 year monthly | SSE-KMS | Quarterly sample restore and checksum. |
| IaC/config | Git + signed release artifacts | Every change | Forever (Git history) | Repo access controls; no secrets in Git | Quarterly clean-room apply to a scratch environment. |
| Backup catalog | Inventory of backup IDs, timestamps, checksums, expiry | Every backup | 2 years | Encrypted store | Compared against provider inventory weekly. |

Backups are stored in a separate account/project and region from production where the provider supports it. Production credentials cannot delete backup storage; deletion requires a break-glass role with approval.

### 2.1 What Is Not Backed Up

- Ephemeral sandbox filesystems and worker scratch space.
- In-memory agent scratchpads and stream buffers.
- Raw provider request/response payloads beyond what is retained in redacted traces.
- CI logs beyond their retention window.

---

## 3. Restore Procedures

All restores require an incident or approved change, an incident commander/release owner, and a recorded restore point. Never restore over the production primary in place.

### 3.1 PostgreSQL Point-in-Time Restore

1. Declare the incident and record the target restore timestamp (just before the damaging event).
2. Stop or drain writers; deactivate triggers if new runs would write conflicting data.
3. Provision a new PostgreSQL instance from the latest base backup.
4. Apply WAL to the target timestamp; verify the recovery target and timeline.
5. Run integrity checks: migrations at the expected revision, RLS enabled on tenant tables, row counts for `workflow`, `workflow_version`, `run`, `node_execution`, `approval_request`, `audit_log`, and `credential`.
6. Validate a sample workflow/run and tenant isolation.
7. Switch the application DSN to the restored instance; keep the old instance read-only for forensics.
8. Re-enable triggers gradually; monitor errors, queue depth, and duplicate side effects.
9. Reconcile runs that were in flight at the restore point: cancel or replay after checking idempotency keys.
10. Record the restore point, duration, data loss window, and verification evidence.

**Do not** run down-migrations, re-run destructive migrations, or delete the old instance until the post-incident review closes.

### 3.2 Temporal Restore

1. Confirm the namespace, task queues, and retention settings.
2. Restore persistence/history to a test namespace first; verify workflow histories and visibility.
3. Point workers at the restored namespace only after the database is consistent with it.
4. Expect in-flight activities to retry; verify idempotency prevents duplicate external effects.
5. Reconcile runs whose history is incomplete; cancel and replay from the last known-good node if necessary.

### 3.3 Secrets/KMS Restore

1. Confirm the key ID/version required by existing `credential` rows.
2. Restore or re-enable the key in the provider; never re-encrypt data with an untested key.
3. Verify decrypt with a synthetic credential before restoring traffic.
4. If a key is unrecoverable, rotate to a new key and re-encrypt affected credentials; invalidate old ciphertext.
5. Rotate approval-signing keys and invalidate outstanding links if that key was lost.

### 3.4 Object Storage Restore

1. Identify the bucket, prefix, version, and object set.
2. Restore to a scratch bucket; verify checksums and expected counts.
3. Copy only the verified objects back, or repoint the application after validation.
4. Confirm exports/eval artifacts do not contain secrets or unredacted PII.

### 3.5 Full Region Rebuild

1. Declare SEV1 and activate the DR plan; assign IC and communications lead.
2. Confirm the secondary region has current backups and the required keys.
3. Provision infrastructure from IaC, then restore PostgreSQL, Temporal, secrets, and object storage.
4. Deploy the last known-good image digests (`deployment.md` §4).
5. Run the post-restore validation in §5.
6. Switch DNS/traffic only after validation passes; keep the old region isolated.
7. Communicate the RPO/RTO actually achieved and any data loss.

---

## 4. Restore Testing

| Test | Cadence | Owner | Pass Criteria |
|---|---|---|---|
| PostgreSQL PITR to scratch | Weekly (automated) + quarterly (manual, full app) | Database owner | Restore within RTO; migrations/RLS/row counts pass; sample run works. |
| Temporal namespace restore | Monthly | Platform owner | Histories/visibility restored; worker can resume a test workflow. |
| KMS key restore/decrypt | Quarterly | Security owner | Synthetic credential decrypts; old key versions still verify. |
| Object storage sample restore | Quarterly | Platform owner | Checksums match; no secret/PII exposure. |
| Clean-room IaC apply | Quarterly | Platform owner | Environment builds from Git with no manual steps. |
| Full DR exercise (region/zone) | Before launch and annually | IC + all owners | Meets RTO/RPO or documented gap accepted. |
| Backup deletion protection | Quarterly | Security owner | Production role cannot delete backups; break-glass is audited. |

Test results are recorded with date, restore point, duration, data-loss window, failures, and follow-up actions. A failed test is an incident-level risk, not a paperwork item.

### 4.1 Pre-Launch Requirement

Before M6 launch:

- At least one successful full PostgreSQL restore with the current schema and RLS.
- At least one Temporal restore drill.
- At least one KMS decrypt/rotation drill.
- A rollback rehearsal in staging and production (`roadmap.md` M6 exit criteria).
- A documented decision on the achieved RTO/RPO versus targets.

---

## 5. Post-Restore Validation

- [ ] `/healthz` and `/readyz` pass; `/version` matches the intended digest.
- [ ] Migrations are at the expected revision; no pending or failed migration.
- [ ] RLS is enabled and forced on every tenant table; cross-tenant query test returns no rows.
- [ ] A sample workflow validates, runs, and produces the expected output.
- [ ] A signed webhook is accepted, deduplicated, and starts exactly one run.
- [ ] An approval can be decided and resumes the run; expired/used links fail closed.
- [ ] A credential resolves for an authorized workflow and not for an unauthorized one.
- [ ] Audit log writes succeed and contain the restore/test actions.
- [ ] Budgets and idempotency records are present and consistent.
- [ ] Dashboards, alerts, and traces receive telemetry.
- [ ] No duplicate side effects from replayed/restored runs.

---

## 6. Roles and Decision Authority

| Decision | Authority |
|---|---|
| Declare DR event / restore | Incident commander (SEV1), with engineering lead |
| Choose restore point | IC + database owner; security if corruption/leak |
| Approve data-loss window | IC + product owner; legal/privacy if personal data |
| Switch traffic to restored environment | IC + release owner |
| Delete old environment/backups | IC + security, after review |
| Accept an RTO/RPO gap | Engineering lead + product owner; document in review |

Break-glass access is time-bound, audited, and reviewed after use (`deployment.md` §8).

---

## 7. Communication During Recovery

- Use the incident channel and status page; state impact, restore point, expected RTO, and next update.
- Do not promise a recovery time that has not been validated by the restore test.
- For data loss or exposure, follow the breach process in `security-privacy-compliance-spec.md` §4–§5 and legal guidance.
- After recovery, publish a resolution update and a post-incident summary (`on-call.md` §8).

---

## 8. Revision Notes (v0.1)

- Initial disaster-recovery specification covering scope, draft RTO/RPO targets, backup schedule and retention, PostgreSQL/Temporal/KMS/object/region restore procedures, restore-testing cadence, post-restore validation, roles, and communication.
- Targets are planning defaults to be confirmed by M6 restore drills; single-region serving is intentional for v1.
- Aligns with `deployment.md` release/rollback rules, `data-model.md` retention and migration policy, `runbook.md` incident procedures, and `on-call.md` severity/escalation.
