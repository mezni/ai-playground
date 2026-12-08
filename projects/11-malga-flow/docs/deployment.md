Status: Draft v0.1 | Based on: `architecture.md` v0.1, `data-model.md` v0.1, `api-spec.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1, `roadmap.md` v0.1, `adr/001–adr/004` | Owner: [TBD] | Last reviewed: 2026-12-04

deployment.md defines the environments, configuration and secret handling, database migration rules, release procedure, and rollback strategy for malga-flow. It is the source of truth for how a build moves from CI to staging and production; pipeline gates live in `ci-cd.md`, incident handling in `runbook.md`, and recovery in `disaster-recovery.md`.

---

## 1. Environments

| Environment | Purpose | Data | Deploy Trigger | Access |
|---|---|---|---|---|
| **Local** | Developer workstation and debugging | Synthetic fixtures only | Manual | Developer |
| **CI ephemeral** | Per-pull-request validation; disposable services | Fixtures and seeded test data | Every PR/push | CI service identity |
| **Staging** | Production-like verification, demos, load/chaos drills, restore rehearsals | Masked or synthetic data; no real customer secrets | Automatic on merge to `main` | Engineering, product, security |
| **Production** | Real tenant workloads | Real tenant data and credentials | Manual promotion after staging verification | On-call, release owner, break-glass admins |

Production is a **single-tenant (or isolated organization) deployment** in v1, in one cloud region/VPC (`architecture.md` §3). The same artifacts and migrations are used for a future multi-tenant SaaS deployment; tenancy is a configuration and policy change, not a fork.

### 1.1 Environment Matrix

| Concern | Staging | Production |
|---|---|---|
| **Database** | Managed PostgreSQL with RLS; restore-from-snapshot allowed | Managed PostgreSQL with RLS, PITR, encrypted backups; no ad-hoc writes |
| **Temporal** | Temporal Cloud namespace or self-hosted test cluster | Production namespace/cluster with persistence backups |
| **LLM providers** | Test keys, low-cost models, mocked provider for fault tests | Approved providers/models only; fallback configured |
| **Webhooks** | Public staging URL; test HMAC secrets | Public production URL; per-trigger HMAC secrets in `credential` rows |
| **Approval links** | Test notification channels | Production email/Slack plus signed single-use links |
| **Secrets** | Staging vault/KMS namespace | Production vault/KMS with least-privilege access and audit |
| **Data retention** | Short retention; resettable | Tenant policy per `data-model.md` §7; legal hold supported |
| **Rollback** | Rehearsed on every release | Rehearsed before launch and after material changes |

No production credentials, production data, or production webhook secrets may be copied into staging or local environments.

---

## 2. Configuration

### 2.1 Configuration Sources and Precedence

Configuration is externalized from images and follows 12-factor rules:

1. Built-in safe defaults (non-secret).
2. Environment configuration (committed, non-secret).
3. Process environment variables.
4. Secret manager/vault values resolved at deploy or runtime.

Later sources override earlier ones. `.env.example` documents variable **names** and safe placeholders only; it never contains real secrets. Local `.env` files are git-ignored.

### 2.2 Required Configuration Groups

| Group | Examples (names only) | Notes |
|---|---|---|
| **Application** | `MALGA_ENV`, `MALGA_PUBLIC_URL`, `MALGA_LOG_LEVEL`, `MALGA_BUILD_SHA` | `MALGA_BUILD_SHA` is exposed by `GET /version` (`api-spec.md` §11). |
| **Database** | `MALGA_DB_DSN`, `MALGA_DB_POOL_SIZE`, `MALGA_DB_STATEMENT_TIMEOUT_MS` | DSN is a secret; use PgBouncer transaction pooling. |
| **Temporal** | `MALGA_TEMPORAL_ADDRESS`, `MALGA_TEMPORAL_NAMESPACE`, `MALGA_TASK_QUEUE`, `MALGA_TEMPORAL_TLS_*` | Namespace/task queue are tenant-tagged in multi-tenant deployments. |
| **LLM Gateway** | `MALGA_LLM_BASE_URL`, `MALGA_LLM_TIMEOUT_SEC`, `MALGA_LLM_FALLBACK_MODEL` | Provider keys stay in the gateway/vault, not worker config. |
| **Auth** | `MALGA_OIDC_ISSUER`, `MALGA_OIDC_AUDIENCE`, `MALGA_OIDC_CLIENT_ID`, `MALGA_SERVICE_KEY_PEPPER` | JWT issuer/audience verified on every request (`api-spec.md` §1.2). |
| **Encryption** | `MALGA_CREDENTIAL_KEK_ID`, `MALGA_APPROVAL_SIGNING_KEY_ID` | Key material lives in KMS/vault; only key IDs are configured. |
| **Limits** | `MALGA_MAX_WEBHOOK_BYTES`, `MALGA_MAX_IMPORT_BYTES`, `MALGA_DEFAULT_RUN_TIMEOUT_SEC` | Platform maximums bound tenant overrides. |
| **Notifications** | `MALGA_SMTP_*`, `MALGA_SLACK_CLIENT_ID`, `MALGA_SLACK_CLIENT_SECRET` | Secrets are vault-resolved; notification failure never blocks a run. |
| **Observability** | `MALGA_OTEL_EXPORTER_OTLP_ENDPOINT`, `MALGA_METRICS_ENABLED` | Telemetry must never include secrets or unredacted PII (`observability.md`). |

### 2.3 Feature Flags

Feature flags are environment-scoped and audited. They may enable rollout cohorts, disable non-essential features during an incident, or gate a new node type. Flags never bypass security controls (authentication, RBAC, tenant isolation, sandboxing, budget enforcement). Flag changes during an incident are recorded in the incident timeline.

---

## 3. Secrets and Credentials

### 3.1 Secret Inventory

| Secret | Storage | Rotation | Notes |
|---|---|---|---|
| **Database credentials** | Vault/KMS-backed secret manager | 90 days or on suspicion | Separate API, worker, migration, and read-only roles. |
| **Temporal credentials/TLS** | Vault/KMS | Per provider policy | mTLS certificates are short-lived where supported. |
| **LLM provider keys** | LLM Gateway secret store | 90 days or per provider | Never available to node code or expressions. |
| **Credential encryption KEK** | KMS/vault | Annual or on compromise | Envelope encryption of `credential.ciphertext`; key IDs are versioned. |
| **Approval-link signing key** | KMS/vault | 90 days; old keys verify until expiry | Single-use, short-lived, identity-bound tokens (`api-spec.md` §6.4). |
| **Webhook HMAC secrets** | `credential` table (encrypted) | Per trigger, via rotate endpoint | Stored as `credential_ref`; never returned by API. |
| **OIDC client secret** | Vault | Per identity provider policy | Only the API needs it. |
| **Notification credentials** | Vault | Per provider policy | Failure is non-fatal to runs. |

### 3.2 Rules

- Secrets are injected at deploy/runtime inside the trust boundary; they are never baked into images, committed to Git, or written to `.env.example`.
- Application, worker, and sandbox logs, traces, error excerpts, and exports are scrubbed of secrets (`security-privacy-compliance-spec.md` §3).
- A secret suspected of exposure is revoked and rotated before normal operation resumes (`runbook.md` §6).
- Production secret access is logged and reviewed; break-glass access requires an incident or approved change.
- Credentials referenced by workflows are resolved only inside the execution boundary and are never placed in the CEL context (`expression-language.md` §3.6).

---

## 4. Build Artifacts

| Artifact | Contents | Rules |
|---|---|---|
| **`malga-api`** | FastAPI control/query plane and webhook ingress | Immutable digest; non-root; read-only rootfs. |
| **`malga-worker`** | Temporal worker, deterministic/AI activities, expression evaluation | Separate pools for fast I/O and heavy agent/crew work. |
| **`malga-sandbox`** | gVisor/runsc sandbox runtime for code and untrusted tools | No host mounts; default-deny egress; ephemeral. |
| **`malga-web`** | React editor and run UI | Static assets; environment config injected at runtime. |
| **`malga-migrate`** | Alembic migration job | Runs once per release under an advisory lock. |

- Images are built once in CI, tagged with the release version and Git SHA, and **promoted by digest** from staging to production. Rebuilding between environments is prohibited.
- Every image has an SBOM and provenance attestation; images are scanned before promotion (`ci-cd.md` §3.6).
- The deployed `MALGA_BUILD_SHA` must match the promoted digest.

---

## 5. Database Migrations

Migrations follow the expand/contract policy in `data-model.md` §8.

### 5.1 Rules

1. **Expand first:** add nullable columns, new tables, or new indexes in a backward-compatible migration before application code depends on them.
2. **Backfill in batches:** backfills run with tenant context, progress metrics, and a resume point; they are never unbounded single transactions.
3. **Contract later:** drop old columns or tighten constraints only after every deployed version no longer uses them.
4. **RLS travels with the table:** every new tenant-scoped table ships with `ENABLE`/`FORCE ROW LEVEL SECURITY` and its policy in the same migration.
5. **Concurrent indexes:** use `CREATE INDEX CONCURRENTLY` on large tables to avoid blocking writes.
6. **Single runner:** the migration job takes a PostgreSQL advisory lock; concurrent deploys cannot race.
7. **Backup before destructive change:** a verified backup or PITR marker exists before any contract/destructive migration.
8. **No plaintext secrets:** migrations never contain credentials or tenant data.

### 5.2 Pre-Deploy and Post-Deploy Migrations

| Phase | Examples | Timing |
|---|---|---|
| **Pre-deploy (expand)** | Add table/column/index; add RLS policy; backfill | Before new application images roll out; must be compatible with the previous image. |
| **Post-deploy (contract)** | Drop unused column; rename with a compatibility view; tighten constraint | A later release, after all old instances are gone. |

A failed migration stops the release. The previous application version must continue to run against the expanded schema.

---

## 6. Release Procedure

### 6.1 Preconditions

- Change is approved and the PR is merged to `main`.
- CI gates pass (`ci-cd.md` §4), including tests, eval smoke, migration check, and security scans.
- Release notes and `CHANGELOG.md` entries are prepared.
- A rollback owner and on-call coverage are assigned.
- The migration plan (expand/contract) and expected duration are documented.

### 6.2 Steps

| Step | Action | Verification |
|---|---|---|
| 1 | Confirm staging is green at the candidate digest and smoke tests passed. | Staging `/version` matches the candidate SHA. |
| 2 | Confirm backup/PITR marker for any migration that changes data. | Backup timestamp and restore point recorded. |
| 3 | Run the pre-deploy migration job. | Job exits 0; RLS and indexes verified; no long locks. |
| 4 | Deploy the API. | `/healthz` and `/readyz` pass; 5xx rate normal. |
| 5 | Deploy workers and sandbox pool. | Heartbeats present; queue depth normal; crash-resume drill unaffected. |
| 6 | Deploy the web UI. | Editor loads; `/version` shows the release. |
| 7 | Run post-deploy smoke tests. | Validate a sample workflow, a signed test webhook, an approval decision, and a replay in staging; production uses a synthetic canary where possible. |
| 8 | Monitor for 30 minutes. | Error rate, latency, queue depth, budget alerts, and approval timers within SLO (`observability.md`). |
| 9 | Announce the release and close the deployment record. | Release notes published; on-call informed. |

Deploy order is chosen so the previous and new versions can coexist on the expanded schema. If a step fails, stop and follow §7 rather than deploying the remaining components.

### 6.3 Change Freeze

Production deploys are frozen during a SEV1/SEV2 incident, an active DR event, or a declared holiday freeze, except for the fix itself. Emergency changes require incident commander and release-owner approval and are recorded in the incident timeline.

---

## 7. Rollback

### 7.1 Application Rollback

1. Stop the rollout and declare an incident if user impact is present.
2. Re-deploy the previous known-good image digest for the affected component(s).
3. Disable the feature flag or new code path if it can be isolated.
4. Keep the expanded database schema in place; the previous image is expected to be compatible with it.
5. Verify `/healthz`, `/readyz`, error rate, queue depth, and a sample run.
6. Record the rollback reason and digest in the deployment record.

### 7.2 Database Rollback

- **Do not run down-migrations in production.** Roll back the application, then apply a corrective forward migration.
- Restoring a database from backup is a disaster-recovery action (`disaster-recovery.md`), requires incident commander approval, and loses writes after the restore point.
- If a migration is the cause, stop the migration job, keep the schema expanded, and ship a compatibility fix.

### 7.3 In-Flight Runs

- Rolling back the application does not cancel existing runs. Runs pinned to a workflow_version continue on the engine.
- If the new version changed execution semantics, drain or cancel affected runs and use replay from a failed node (`api-spec.md` §5.6).
- Idempotency keys prevent duplicate side effects during retries, crash recovery, and replay (`execution-model.md` §4).

---

## 8. Access and Change Control

- Production access is least-privilege and role-based. Direct database writes are prohibited outside approved migrations and break-glass procedures.
- Break-glass access is time-bound, audited, and reviewed after use.
- Every production deploy records the approver, digest, migration state, and verification result.
- Access reviews occur quarterly and after any security incident.
- Infrastructure-as-code changes follow the same PR and CI gates as application changes.

---

## 9. Operations Handoff

A release is not complete until:

- Dashboards and alerts cover the new surface (`observability.md`).
- The runbook and on-call escalation path reflect any new failure mode (`runbook.md`, `on-call.md`).
- The rollback and restore procedures were rehearsed or explicitly waived with a documented reason.
- `CHANGELOG.md` is updated and `release-process.md` versioning rules were followed.

---

## Revision Notes (v0.1)

- Initial deployment specification covering local/CI/staging/production environments, the environment matrix, configuration precedence, required config groups, feature flags, the secret inventory and rotation rules, immutable build artifacts, expand/contract migrations, the release procedure, application and database rollback, in-flight run handling, access control, and the operations handoff.
- Aligns with `architecture.md` deployment topology, `data-model.md` RLS and migration rules, `security-privacy-compliance-spec.md` secrets policy, `api-spec.md` health endpoints, and `roadmap.md` M0/M6 exit criteria.
- Production is single-tenant/isolated in v1; the same artifacts support multi-tenant readiness without a fork.
- Rollback keeps the expanded schema and fixes forward; database restore is reserved for disaster recovery.
