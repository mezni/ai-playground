Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1, `api-spec.md` v0.1, `expression-language.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

data-model.md defines the canonical PostgreSQL schema, entity relationships, multi-tenant partitioning/isolation rules (tenant_id + Row-Level Security from day one per adr/002), indexing strategy, and data retention/lifecycle policy for malga-flow before writing initial migrations.

---

## 1. Conventions

| Concern | Rule |
|---|---|
| **Database** | PostgreSQL 16+; one primary relational store for v1 (adr/002). |
| **Naming** | Singular `snake_case` tables and columns. Canonical terms from glossary.md (`workflow`, `workflow_version`, `trigger`, `run`, `node_execution`, `approval_request`, `credential_ref`). |
| **Tenancy** | `tenant_id UUID NOT NULL` on every domain table, including join and trace tables. No global domain rows. |
| **Primary keys** | Prefixed ULIDs stored as `TEXT` (`wf_`, `wfv_`, `trg_`, `run_`, `nex_`, `apr_`, `apt_`, `cred_`, `bpol_`, `eds_`, `ecs_`, `evr_`). Sequence-backed `BIGSERIAL` only for append-only event/ledger tables where ordering matters. |
| **Timestamps** | `TIMESTAMPTZ` in UTC. All tables have `created_at`; mutable tables have `updated_at`. |
| **JSON** | `JSONB` with `jsonb` GIN indexes only where query patterns require them. Canonical workflow specs are stored as JSONB, not YAML. |
| **Money** | `NUMERIC(12,6)` USD; never floating point. Token counts are `BIGINT`. |
| **Soft delete** | `deleted_at TIMESTAMPTZ` on `workflow` and `credential`; hard delete only through the retention/erasure job. |
| **Secrets** | Only ciphertext in `credential`. Secrets never appear in `workflow_version.spec`, `node_execution`, `run_event`, `audit_log`, or exports. |
| **Migrations** | Alembic with expand/contract; RLS policies and indexes are part of the same migration as the table. |
| **RLS** | `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` on every table with `tenant_id`; see §5. |

### 1.1 Embedded `agent` and `crew` Entities

`agent` and `crew` are first-class glossary terms but are **defined inside the ai.agent / ai.crew node configuration** in `workflow_version.spec` in v1. They are not standalone tables:

| Logical entity | Storage in v1 | Identifier |
|---|---|---|
| **agent** | `workflow_version.spec.nodes[].config` where `type = "ai.agent"` (and inside `ai.crew.agents[]`) | author-defined `agent_id` such as `agt_investigator` |
| **crew** | `workflow_version.spec.nodes[].config` where `type = "ai.crew"` | author-defined `crew_id` such as `crew_research` |
| **Agent/crew runtime trace** | `node_execution.trace_events` for the owning node, plus `run_event` for live streaming | `node_execution_id` |

A future “agent library” can promote these to reusable versioned assets without changing the run/node_execution contracts.

---

## 2. Entity Map & ERD

```plaintext
tenant 1──* app_user 1──* user_role
   │
   ├──1──* workflow 1──* workflow_version 1──0..1 trigger
   │            │                 │
   │            │                 └──1──* run (pinned workflow_version)
   │            │                              │
   │            │                              ├──1──* node_execution
   │            │                              ├──1──* run_event
   │            │                              ├──1──* approval_request 1──* approval_token
   │            │                              └──1──* budget_ledger
   │            │
   │            ├──1──* credential (credential_ref)
   │            ├──1──* budget_policy
   │            └──1──* eval_dataset 1──* eval_case
   │
   └──1──* audit_log
```

Key cardinalities:

- A **workflow** has many immutable **workflow_versions**; exactly one may be active at a time.
- A **workflow_version** has zero or one **trigger** (top-level workflows: one; sub-workflows: zero).
- A **run** is pinned to exactly one **workflow_version** and may have a parent run (sub-workflow) or a replay link.
- A **run** has many **node_executions**, one per attempt (and per for-each item).
- An **approval_request** belongs to one run and one node_execution; it may issue many one-time **approval_tokens**.
- **budget_policy** rows are hierarchical (tenant → workflow → run); **budget_ledger** rows are the immutable spend record.
- **audit_log** is append-only and intentionally does not foreign-key to mutable rows.

---

## 3. Table Specifications

### 3.1 `tenant`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `UUID` | PK | Internal tenant ID used by RLS. |
| `slug` | `CITEXT` | UNIQUE, NOT NULL | URL/tenant host segment (e.g., `acme`). |
| `name` | `TEXT` | NOT NULL | Display name. |
| `status` | `TEXT` | NOT NULL, CHECK IN (`active`,`suspended`,`deleted`) | |
| `region` | `TEXT` | NULL | Data-residency region code. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

### 3.2 `app_user` and `user_role`

`app_user`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `usr_` ULID. |
| `tenant_id` | `UUID` | NOT NULL, FK `tenant(id)` | |
| `external_subject` | `TEXT` | NOT NULL | OIDC `sub`. |
| `email` | `CITEXT` | NOT NULL | |
| `display_name` | `TEXT` | NOT NULL | |
| `status` | `TEXT` | NOT NULL, CHECK IN (`active`,`disabled`) | |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (tenant_id, external_subject)`, `UNIQUE (tenant_id, email)`.

`user_role`

| Column | Type | Constraints |
|---|---|---|
| `user_id` | `TEXT` | FK `app_user(id)` ON DELETE CASCADE |
| `role` | `TEXT` | CHECK IN (`admin`,`builder`,`operator`,`approver`) |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() |
| — | — | PK `(user_id, role)` |

### 3.3 `workflow`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `wf_` ULID. |
| `tenant_id` | `UUID` | NOT NULL, FK `tenant(id)` | |
| `slug` | `TEXT` | NOT NULL, CHECK `^[a-z0-9-]{3,64}$` | Unique per tenant. |
| `name` | `TEXT` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `status` | `TEXT` | NOT NULL, CHECK IN (`draft`,`active`,`archived`,`deleted`) | |
| `current_version_id` | `TEXT` | NULL, FK `workflow_version(id)` DEFERRABLE | Latest saved version. |
| `active_version_id` | `TEXT` | NULL, FK `workflow_version(id)` DEFERRABLE | Version whose trigger is live. |
| `created_by` | `TEXT` | NOT NULL, FK `app_user(id)` | |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | Soft delete. |

Constraints: `UNIQUE (tenant_id, slug)`, `UNIQUE (tenant_id, id)` (for composite FKs). `active_version_id` must belong to the same workflow; enforce in the service layer and with a deferred composite FK `(tenant_id, active_version_id)` → `workflow_version(tenant_id, id)`.

### 3.4 `workflow_version`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `wfv_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `workflow_id` | `TEXT` | NOT NULL, FK `workflow(id)` | |
| `version_number` | `INTEGER` | NOT NULL, CHECK `> 0` | Immutable sequence per workflow. |
| `spec_version` | `TEXT` | NOT NULL | e.g., `"1.0"`. |
| `spec` | `JSONB` | NOT NULL | Canonical workflow document. |
| `spec_sha256` | `BYTEA` | NOT NULL | Hash of canonical JSON for drift detection. |
| `changelog` | `TEXT` | NULL | Author-provided. |
| `created_by` | `TEXT` | NOT NULL, FK `app_user(id)` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (workflow_id, version_number)`, `UNIQUE (tenant_id, id)`, `UNIQUE (tenant_id, workflow_id, id)`. Rows are never updated after insert.

### 3.5 `trigger`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `trg_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `workflow_id` | `TEXT` | NOT NULL, FK `workflow(id)` | |
| `workflow_version_id` | `TEXT` | NOT NULL, FK `workflow_version(id)` | |
| `type` | `TEXT` | NOT NULL, CHECK IN (`webhook`,`schedule`,`manual`,`chat`) | |
| `path` | `TEXT` | NULL | Tenant-relative webhook path (e.g., `/support-ticket`). |
| `config` | `JSONB` | NOT NULL | Trigger config from the spec (auth, dedupe, rate limit, cron, etc.). |
| `secret_credential_ref` | `TEXT` | NULL, FK `credential(credential_ref)` | HMAC secret for webhook triggers. |
| `active` | `BOOLEAN` | NOT NULL DEFAULT false | Materialized activation state. |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (workflow_version_id)` (at most one trigger per version); `UNIQUE (tenant_id, id)`; partial `UNIQUE (tenant_id, path) WHERE path IS NOT NULL`; partial `UNIQUE (workflow_id) WHERE active` (at most one active trigger per workflow).

### 3.6 `webhook_delivery`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `whd_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `trigger_id` | `TEXT` | NOT NULL, FK `trigger(id)` | |
| `delivery_id` | `TEXT` | NOT NULL | Producer delivery ID. |
| `received_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |
| `status` | `TEXT` | NOT NULL, CHECK IN (`accepted`,`duplicate`,`rejected`) | |
| `run_id` | `TEXT` | NULL, FK `run(id)` | Set when accepted. |
| `request_sha256` | `BYTEA` | NULL | Body hash for diagnostics; no payload stored. |

Constraints: `UNIQUE (tenant_id, trigger_id, delivery_id)`. Rows older than the replay window are purged (§7).

### 3.7 `run`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `run_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `workflow_id` | `TEXT` | NOT NULL, FK `workflow(id)` | |
| `workflow_version_id` | `TEXT` | NOT NULL, FK `workflow_version(id)` | Pinned at creation. |
| `workflow_version_number` | `INTEGER` | NOT NULL | Denormalized for filtering. |
| `trigger_id` | `TEXT` | NULL, FK `trigger(id)` | Null for replays/sub-workflows. |
| `trigger_type` | `TEXT` | NOT NULL, CHECK IN (`webhook`,`schedule`,`manual`,`chat`,`replay`,`sub_workflow`) | |
| `parent_run_id` | `TEXT` | NULL, FK `run(id)` | Sub-workflow parent. |
| `replayed_from_run_id` | `TEXT` | NULL, FK `run(id)` | Replay/fork lineage. |
| `replay_target_node_id` | `TEXT` | NULL | Node where replay starts. |
| `status` | `TEXT` | NOT NULL, CHECK IN (`queued`,`running`,`waiting_approval`,`waiting_external`,`completed`,`failed`,`budget_exceeded`,`cancelled`) | |
| `input` | `JSONB` | NOT NULL DEFAULT `'{}'` | Trigger or manual input. |
| `trigger_payload` | `JSONB` | NULL | Raw trigger payload after redaction rules. |
| `output` | `JSONB` | NULL | Final output. |
| `error_code` | `TEXT` | NULL | |
| `error_detail` | `JSONB` | NULL | Sanitized. |
| `idempotency_key` | `TEXT` | NULL | API-level dedupe. |
| `steps_used` | `INTEGER` | NOT NULL DEFAULT 0 | |
| `cost_usd` | `NUMERIC(12,6)` | NOT NULL DEFAULT 0 | |
| `tokens_input`, `tokens_output` | `BIGINT` | NOT NULL DEFAULT 0 | |
| `started_at` | `TIMESTAMPTZ` | NULL | |
| `completed_at` | `TIMESTAMPTZ` | NULL | |
| `cancelled_by` | `TEXT` | NULL, FK `app_user(id)` | |
| `cancel_reason` | `TEXT` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (tenant_id, id)`; partial `UNIQUE (tenant_id, workflow_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.

### 3.8 `node_execution`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `nex_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `run_id` | `TEXT` | NOT NULL, FK `run(id)` | |
| `node_id` | `TEXT` | NOT NULL | Author-defined spec node ID. |
| `node_type` | `TEXT` | NOT NULL | e.g., `ai.agent`. |
| `attempt` | `INTEGER` | NOT NULL DEFAULT 1, CHECK `> 0` | Retry attempt. |
| `item_index` | `INTEGER` | NOT NULL DEFAULT -1 | for-each item; `-1` outside loops. |
| `state` | `TEXT` | NOT NULL, CHECK IN (`pending`,`queued`,`running`,`waiting`,`succeeded`,`failed`,`skipped`,`cancelled`) | |
| `waiting_reason` | `TEXT` | NULL, CHECK IN (`approval`,`external`) | Set only when `state = 'waiting'`. |
| `input` | `JSONB` | NULL | Resolved inputs after expression evaluation. |
| `output` | `JSONB` | NULL | Validated output. |
| `error_code` | `TEXT` | NULL | node-spec.md §4 taxonomy. |
| `error_detail` | `JSONB` | NULL | Sanitized message/context excerpt. |
| `trace_events` | `JSONB` | NOT NULL DEFAULT `'[]'` | Logs, prompts, tool calls, model/fallback, token usage. Size-capped. |
| `idempotency_key` | `TEXT` | NULL | Derived per node-spec.md §4. |
| `cost_usd` | `NUMERIC(12,6)` | NOT NULL DEFAULT 0 | |
| `tokens_input`, `tokens_output` | `BIGINT` | NOT NULL DEFAULT 0 | |
| `latency_ms` | `INTEGER` | NULL | |
| `started_at`, `ended_at` | `TIMESTAMPTZ` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (run_id, node_id, attempt, item_index)`; `UNIQUE (tenant_id, id)`; partial `UNIQUE (tenant_id, run_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.

### 3.9 `run_event`

Durable event log backing SSE/WebSocket replay.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK (with `created_at` if partitioned) | Global append order. |
| `tenant_id` | `UUID` | NOT NULL | |
| `run_id` | `TEXT` | NOT NULL, FK `run(id)` | |
| `seq` | `BIGINT` | NOT NULL | Monotonic per run; SSE `id`. |
| `event_type` | `TEXT` | NOT NULL | `run.status`, `node.status`, `node.token_delta`, etc. |
| `payload` | `JSONB` | NOT NULL | Envelope from api-spec.md §5.7. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `UNIQUE (run_id, seq)`. Partitioned by `RANGE (created_at)` monthly in high-volume deployments; PK becomes `(id, created_at)`.

### 3.10 `approval_request`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `apr_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `run_id` | `TEXT` | NOT NULL, FK `run(id)` | |
| `node_execution_id` | `TEXT` | NOT NULL, FK `node_execution(id)` | |
| `status` | `TEXT` | NOT NULL, CHECK IN (`pending`,`approved`,`rejected`,`expired`,`escalated`,`cancelled`) | |
| `context_fields` | `JSONB` | NOT NULL | Values shown to the approver. |
| `payload_snapshot` | `JSONB` | NOT NULL | Proposed action snapshot. |
| `editable_fields` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `approver_roles` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `approver_users` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `escalation_approvers` | `JSONB` | NULL | Roles/users/groups for `on_timeout: escalate`. |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | |
| `on_timeout` | `TEXT` | NOT NULL, CHECK IN (`reject`,`fail_run`,`escalate`) | Default `reject`. |
| `decided_by` | `TEXT` | NULL, FK `app_user(id)` | |
| `decision_note` | `TEXT` | NULL | |
| `edits` | `JSONB` | NULL | Original + edited values are also in `audit_log`. |
| `decided_at` | `TIMESTAMPTZ` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: partial `UNIQUE (node_execution_id) WHERE status = 'pending'`; `UNIQUE (tenant_id, id)`.

### 3.11 `approval_token`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `apt_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `approval_request_id` | `TEXT` | NOT NULL, FK `approval_request(id)` | |
| `token_hash` | `BYTEA` | NOT NULL, UNIQUE | SHA-256 of the signed token; raw token never stored. |
| `channel` | `TEXT` | NOT NULL, CHECK IN (`in_app`,`email`,`slack`) | |
| `identity_binding` | `TEXT` | NOT NULL | User ID/email the token is bound to. |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Short-lived. |
| `used_at` | `TIMESTAMPTZ` | NULL | Single use. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

### 3.12 `credential`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `credential_ref` | `TEXT` | PK | Opaque `cred_` reference used in workflow specs. |
| `tenant_id` | `UUID` | NOT NULL | |
| `name` | `TEXT` | NOT NULL | Human label. |
| `provider` | `TEXT` | NOT NULL | `http`, `openai`, `slack`, etc. |
| `ciphertext` | `BYTEA` | NOT NULL | AES-256-GCM envelope ciphertext. |
| `key_version` | `TEXT` | NOT NULL | KMS/vault key version. |
| `algorithm` | `TEXT` | NOT NULL DEFAULT `'AES-256-GCM'` | |
| `allowed_roles` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `allowed_workflow_ids` | `TEXT[]` | NOT NULL DEFAULT `'{}'` | |
| `created_by` | `TEXT` | NOT NULL, FK `app_user(id)` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |
| `rotated_at` | `TIMESTAMPTZ` | NULL | |
| `revoked_at` | `TIMESTAMPTZ` | NULL | |

Constraints: `UNIQUE (tenant_id, name)`. Secret material is never returned by a query outside the execution boundary.

### 3.13 `budget_policy` and `budget_ledger`

`budget_policy`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | PK | `bpol_` ULID. |
| `tenant_id` | `UUID` | NOT NULL | |
| `scope` | `TEXT` | NOT NULL, CHECK IN (`tenant`,`workflow`,`run`) | |
| `workflow_id` | `TEXT` | NULL, FK `workflow(id)` | Required for `workflow`. |
| `run_id` | `TEXT` | NULL, FK `run(id)` | Required for `run`. |
| `max_cost_usd` | `NUMERIC(12,6)` | NULL, CHECK `>= 0` | |
| `max_steps` | `INTEGER` | NULL, CHECK `>= 0` | |
| `max_duration_sec` | `INTEGER` | NULL, CHECK `>= 0` | |
| `max_concurrent_runs` | `INTEGER` | NULL, CHECK `>= 0` | |
| `window` | `TEXT` | NOT NULL DEFAULT `'per_run'`, CHECK IN (`per_run`,`per_day`,`per_month`) | |
| `created_by` | `TEXT` | NOT NULL, FK `app_user(id)` | |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Constraints: `CHECK ((scope = 'workflow') = (workflow_id IS NOT NULL))`, `CHECK ((scope = 'run') = (run_id IS NOT NULL))`; partial unique indexes per scope target.

`budget_ledger`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | Append-only. |
| `tenant_id` | `UUID` | NOT NULL | |
| `run_id` | `TEXT` | NOT NULL, FK `run(id)` | |
| `node_execution_id` | `TEXT` | NULL, FK `node_execution(id)` | |
| `budget_policy_id` | `TEXT` | NULL, FK `budget_policy(id)` | |
| `amount_usd` | `NUMERIC(12,6)` | NOT NULL | Actual spend. |
| `tokens_input`, `tokens_output` | `BIGINT` | NOT NULL DEFAULT 0 | |
| `model` | `TEXT` | NULL | Primary/fallback model. |
| `recorded_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

### 3.14 `audit_log`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK (with `created_at` if partitioned) | |
| `tenant_id` | `UUID` | NOT NULL | |
| `actor_id` | `TEXT` | NULL | User/service/system ID. |
| `actor_type` | `TEXT` | NOT NULL, CHECK IN (`user`,`service`,`system`) | |
| `action` | `TEXT` | NOT NULL | e.g., `approval.decided`. |
| `resource_type` | `TEXT` | NOT NULL | e.g., `approval_request`. |
| `resource_id` | `TEXT` | NULL | |
| `metadata` | `JSONB` | NOT NULL DEFAULT `'{}'` | Sanitized; never secrets. |
| `request_id` | `TEXT` | NULL | Correlates API requests. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |

Append-only: `REVOKE UPDATE, DELETE` from application roles; insert-only policy. Partitioned by `RANGE (created_at)` monthly in high-volume deployments.

### 3.15 `idempotency_key`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `tenant_id` | `UUID` | NOT NULL | |
| `key` | `TEXT` | NOT NULL | Client `Idempotency-Key`. |
| `endpoint` | `TEXT` | NOT NULL | Method + route template. |
| `request_sha256` | `BYTEA` | NOT NULL | Detect body mismatch. |
| `response_status` | `INTEGER` | NOT NULL | |
| `response_body` | `JSONB` | NOT NULL | Replayed response. |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT now() | |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | 24 hours after creation. |

PK `(tenant_id, key)`; index on `expires_at` for cleanup.

### 3.16 Evaluation Tables (M2+)

| Table | Key columns | Notes |
|---|---|---|
| `eval_dataset` | `id` (`eds_`), `tenant_id`, `name`, `description`, `created_by`, `created_at` | Versioned in Git via export; DB is the working copy. |
| `eval_case` | `id` (`ecs_`), `eval_dataset_id`, `case` JSONB (input, expected output/assertions, mocks, tags), `created_at` | Case payload is sanitized before persistence (`US-B23 AC2`). |
| `eval_run` | `id` (`evr_`), `eval_dataset_id`, `workflow_version_id`, `status`, `pass_rate`, `cost_usd`, `started_at`, `completed_at` | One run of a dataset against a pinned version. |
| `eval_case_result` | `eval_run_id`, `eval_case_id`, `status`, `actual_output` JSONB, `assertions` JSONB, `cost_usd`, `latency_ms` | Per-case result; partitioned by `eval_run_id` only if needed. |

---

## 4. Relationships & Invariants

| Invariant | Enforcement |
|---|---|
| Every domain row belongs to exactly one tenant | `tenant_id NOT NULL` + composite FK + RLS. |
| Workflow versions are immutable | `workflow_version` has no update path; service rejects updates; `spec_sha256` detects drift. |
| A run is pinned to one workflow_version | `run.workflow_version_id NOT NULL`; no updates after insert. |
| A version has at most one trigger | `UNIQUE (workflow_version_id)` on `trigger`. |
| A workflow has at most one active version/trigger | Partial unique indexes plus transactional activation. |
| One pending approval per node_execution | Partial unique index on `approval_request(node_execution_id) WHERE status = 'pending'`. |
| Approval tokens are single-use | `used_at` checked and set in the same transaction as the decision. |
| Side effects are idempotent | `node_execution.idempotency_key` + unique index; external calls receive the key. |
| Budget spend is append-only | `budget_ledger` insert-only; run/node totals are derived or maintained transactionally. |
| Audit entries cannot be changed | `REVOKE UPDATE, DELETE`; insert-only policy. |
| Deletes respect retention/legal hold | Soft delete + retention job; audit records preserved per policy. |

---

## 5. Multi-Tenancy & Row-Level Security

### 5.1 RLS Policy Template

Every tenant-scoped table gets:

```sql
ALTER TABLE run ENABLE ROW LEVEL SECURITY;
ALTER TABLE run FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON run
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);
```

The API/worker opens a transaction and runs:

```sql
SET LOCAL app.current_tenant_id = '...';
```

- `FORCE ROW LEVEL SECURITY` ensures table owners are also constrained.
- Missing/invalid `app.current_tenant_id` yields zero rows, not an error, preventing accidental cross-tenant reads.
- Platform-admin maintenance uses a separate role with an explicit, audited `app.is_platform_admin` setting; it is never used by request handlers.
- Background jobs (retention, eval) iterate tenants and set the tenant context per transaction.

### 5.2 Composite Foreign Keys

Child tables use `(tenant_id, parent_id)` foreign keys, not just `parent_id`, so a row cannot reference another tenant's parent even if RLS is misconfigured:

```sql
FOREIGN KEY (tenant_id, workflow_id)
  REFERENCES workflow (tenant_id, id)
```

Parent tables therefore declare `UNIQUE (tenant_id, id)` (and `UNIQUE (tenant_id, workflow_id, id)` where needed).

### 5.3 Tenant-Aware Uniqueness

- `workflow`: `UNIQUE (tenant_id, slug)`.
- `credential`: `UNIQUE (tenant_id, name)`.
- `trigger`: `UNIQUE (tenant_id, path)` where path is not null.
- `webhook_delivery`: `UNIQUE (tenant_id, trigger_id, delivery_id)`.
- `idempotency_key`: `PRIMARY KEY (tenant_id, key)`.

### 5.4 Execution-Layer Isolation

Temporal workflow IDs and task queues are tenant-tagged; workers validate `tenant_id` before writing `node_execution`, `run_event`, or approval/cancel signals (security-privacy-compliance-spec.md §6). Sandboxes are ephemeral per execution and never share writable volumes across tenants.

---

## 6. Indexes & Partitioning

### 6.1 Required Indexes

| Table | Index | Purpose |
|---|---|---|
| `workflow` | `(tenant_id, status, updated_at DESC)` | Workflow list. |
| `workflow` | `(tenant_id, slug)` unique | Lookup by slug. |
| `workflow_version` | `(tenant_id, workflow_id, version_number DESC)` | Version list/diff. |
| `trigger` | `(tenant_id, path) WHERE path IS NOT NULL` unique | Webhook routing. |
| `trigger` | `(workflow_id) WHERE active` unique | One active trigger. |
| `run` | `(tenant_id, workflow_id, created_at DESC)` | Run history by workflow. |
| `run` | `(tenant_id, status, created_at DESC)` | Status filters. |
| `run` | `(tenant_id, trigger_id, created_at DESC)` | Trigger analytics. |
| `run` | `(tenant_id, replayed_from_run_id)` | Replay lineage. |
| `node_execution` | `(tenant_id, run_id, node_id)` | Run detail. |
| `node_execution` | `(tenant_id, node_type, created_at DESC)` | Cost/quality rollups. |
| `run_event` | `(run_id, seq)` unique | SSE replay cursor. |
| `approval_request` | `(tenant_id, status, expires_at)` | Approvals inbox/expiry sweeper. |
| `approval_token` | `(token_hash)` unique | Redemption. |
| `credential` | `(tenant_id, name)` unique | Admin list. |
| `budget_ledger` | `(tenant_id, recorded_at DESC)` | Spend reporting. |
| `audit_log` | `(tenant_id, created_at DESC)` | Audit list. |
| `audit_log` | `(tenant_id, resource_type, resource_id)` | Resource history. |
| `webhook_delivery` | `(tenant_id, trigger_id, received_at DESC)` | Dedupe/cleanup. |

### 6.2 GIN / JSONB Indexes

Add GIN indexes only for proven query patterns:

- `workflow_version.spec` GIN (`jsonb_path_ops`) for admin search by node type/tag.
- `node_execution.trace_events` GIN (`jsonb_path_ops`) for trace search; omit if write amplification is too high.
- `run.input` / `run.output` are not indexed in v1.

### 6.3 Partitioning

| Table | Strategy | Notes |
|---|---|---|
| `run_event` | `RANGE (created_at)` monthly | Drop/archive old partitions after the replay window. |
| `audit_log` | `RANGE (created_at)` monthly | Retention is compliance-driven; detach old partitions. |
| `node_execution` | Unpartitioned in v1; partition-ready by `created_at` | Partition when write amplification or table size requires it. |
| `budget_ledger` | Unpartitioned in v1; partition by month later | Keep 13 months for reporting. |

Partitioned tables include the partition key in the primary key (`PRIMARY KEY (id, created_at)`), and all unique constraints include it.

### 6.4 Connection & Write Patterns

- Use PgBouncer transaction pooling for stateless API workers; `SET LOCAL` is safe with transaction pooling.
- Batch `node_execution` trace updates; cap `trace_events` at a configurable size (default 256 KiB) and spill larger logs to object storage with a reference.
- Use `READ COMMITTED` for most operations; approval decisions and budget ledger inserts use explicit row locks / `SERIALIZABLE` where needed.

---

## 7. Data Lifecycle, Retention & Deletion

### 7.1 Retention Defaults

| Data | Default hot retention | After retention |
|---|---|---|
| `run` | 90 days | Archive summary; purge payloads per tenant policy. |
| `node_execution` | 30–90 days (configurable) | Purge; keep run summary and cost. |
| `run_event` | 30 days | Drop partitions. |
| `approval_request` / `approval_token` | 365 days | Purge tokens; keep decision audit. |
| `audit_log` | 365 days or tenant policy | Detach partitions; retain per compliance/legal hold. |
| `webhook_delivery` | Replay window (default 24 h; max 7 days) | Purge. |
| `budget_ledger` | 13 months | Aggregate then purge. |
| `idempotency_key` | 24 hours | Purge. |
| `eval_dataset` / `eval_case` | Until deleted | Soft delete + purge on request. |

Retention is tenant-configurable within platform maximums and is enforced by a scheduled job that sets tenant context per transaction.

### 7.2 Soft Delete & Purge

- `workflow.deleted_at` and `credential.revoked_at`/soft delete prevent new use immediately.
- A workflow soft-deleted by a user is purged after a configurable grace period (default 30 days), including its versions, triggers, and non-audit runtime data.
- Purge jobs are idempotent, audited, and never delete `audit_log` entries outside the compliance policy.

### 7.3 Tenant Erasure

Tenant deletion/erasure purges tenant-scoped workflows, versions, triggers, runs, node_executions, run_events, approval_requests, credentials, budgets, and eval data, while preserving the minimum audit records required by law/contract. The job records a completion audit entry.

### 7.4 PII & Redaction

- PII redaction happens before persistence where configured (security-privacy-compliance-spec.md §4, Privacy and Data Policy).
- `trace_events` and `error_detail` store redacted prompts and sanitized context excerpts only.
- Exports contain workflow definitions, never run payloads or secrets.

### 7.5 Backups & Recovery

- PostgreSQL automated backups + point-in-time recovery (PITR), encrypted at rest.
- Restore drills verify RLS policies and tenant scoping after restore.
- Temporal persistence is backed up according to the chosen deployment (Cloud or self-hosted) and tested with the same recovery objective.

---

## 8. Migrations & Schema Evolution

1. **Expand/contract:** add nullable columns/new tables first, backfill in batches, switch reads/writes, then drop old structures in a later release.
2. **RLS is part of the table migration:** every new tenant-scoped table ships with `ENABLE`/`FORCE ROW LEVEL SECURITY` and its policy in the same change.
3. **Indexes concurrently:** use `CREATE INDEX CONCURRENTLY` for large tables; avoid blocking DDL during peak traffic.
4. **Partition management:** create future monthly partitions ahead of time; detach/drop expired partitions in the retention job.
5. **Backfills:** run with tenant context, in batches, with progress metrics and a resume point.
6. **Compatibility:** API and engine must tolerate the previous schema during rolling deploys; destructive changes require a deprecation window.
7. **Secrets:** never store plaintext in a migration; rotating the encryption key is a credential-job, not a schema migration.

---

## Revision Notes (v0.1)

- Initial data-model.md draft covering conventions, entity map/ERD, all core tables (tenant, app_user/user_role, workflow, workflow_version, trigger, webhook_delivery, run, node_execution, run_event, approval_request, approval_token, credential, budget_policy, budget_ledger, audit_log, idempotency_key, eval tables), relationships/invariants, tenant RLS and composite FKs, indexing/partitioning, retention/erasure, and migration policy.
- Embeds `agent` and `crew` inside `workflow_version.spec` for v1 and records their runtime trace in `node_execution.trace_events`/`run_event`; documents the future extraction path to reusable assets.
- Aligns table names and identifiers with glossary.md and api-spec.md; aligns run/node states with execution-model.md; aligns retention with security-privacy-compliance-spec.md.
- RLS (`tenant_id` + `FORCE ROW LEVEL SECURITY` + `SET LOCAL app.current_tenant_id`) and composite tenant foreign keys implement adr/002 and US-D5.
- Retention defaults cover run, node_execution, run_event, approval, audit, webhook delivery, budget ledger, idempotency, and eval data; erasure and legal-hold behavior are explicit.
- `run_event` is the durable cursor source for SSE/WebSocket `Last-Event-ID` replay in api-spec.md §5.7.
