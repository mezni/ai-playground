Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1, `data-model.md` v0.1, `api-spec.md` v0.1, `ui-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

This document consolidates six security, privacy, compliance, and tenancy specifications for malga-flow: threat model (§1), security policy (§2), credential management (§3), privacy and data policy (§4), compliance notes (§5), and tenancy and isolation (§6). Product, roadmap, and other specs reference these sections rather than separate files.

---
## 1. Threat Model

### 1. System Scope & Trust Boundaries

**Untrusted Inputs:**
- External webhook payloads, chat messages, retrieved knowledge (`action.vector_query`), external API responses
- User-authored workflow specs/expressions (`{{ ... }}`)
- User-submitted code in `action.code_sandbox`

**Trust Boundaries:**
- **Edge / Ingress** (FastAPI API & webhook handlers) -> Application & Temporal workers
- **Application / Agent runtime** -> Internal LLM Gateway & external APIs/databases
- **Agent / Code worker** -> Sandboxed execution runtime (gVisor / runsc target, ADR-003 pending M0 confirmation)
- **Application / API** -> PostgreSQL (tenant_id + RLS, adr/002) and encrypted credentials

### 2. Threats, Impact & Mitigations

| Threat | Attack Vector | Impact | Mitigations |
|---|---|---|---|
| **Prompt Injection** | Malicious instructions embedded inside tickets, emails, HTTP tool outputs, or retrieved vector documents (`US-B16`) trick an `ai.agent` or `ai.crew` into exfiltrating data or invoking write tools. | Unauthorized external actions, data leakage, or corrupted workflow outputs. | Treat all tool outputs and retrieved text as untrusted data; separate system/role instructions from untrusted content; enforce `write` tool `requires_approval: true` by default (`US-B14`) and schema-validate final outputs (`US-B13`). |
| **Malicious Code Nodes** | Builder or compromised account authors `action.code_sandbox` code attempting container breakout, reverse shells, CPU/memory exhaustion, or disk fills (`US-S4`). | Host compromise, noisy-neighbor DoS, or cross-tenant impact. | Execute in isolated gVisor (`runsc`) sandboxes (ADR-003 target, pending M0 confirmation) with read-only rootfs, dropped capabilities, strict CPU/memory/PID/wall-clock limits, and default-deny network egress; test escapes and resource exhaustion in CI (`US-S4 AC3`). |
| **SSRF via HTTP Nodes** | `action.http` or tool calls target internal metadata services (e.g., `169.254.169.254`), private RFC1918/loopback ranges, or internal admin endpoints via user-supplied URLs or expressions. | Credential/metadata theft or internal service probing. | Block loopback, link-local/cloud metadata, and private IP ranges by default; validate resolved IP addresses after DNS lookup (preventing DNS rebinding); enforce explicit host allowlists and outbound proxy controls. |
| **Credential Leakage** | Plaintext secrets exposed in workflow YAML/JSON exports, CEL expression context, UI inspector, `node_execution` traces, or application/container logs (`US-D2`). | Account takeover or unauthorized access to third-party APIs/databases. | Store encrypted credentials in `credential` rows referenced only by `credential_ref` (`cred_*`); inject secrets at runtime inside protected execution boundaries; strip/redact secrets from traces, exports, error excerpts, and logs (`US-O3 AC3`). |
| **Cross-Tenant Access** | Missing `tenant_id` filter, broken RLS session context, forged tenant header, or guessed IDs across tenants (`US-D5`). | Severe confidentiality/integrity breach across customers. | Enforce non-null `tenant_id` on every domain table, composite foreign keys, `FORCE ROW LEVEL SECURITY` in PostgreSQL, explicit tenant derivation from authenticated identity, and automated cross-tenant negative tests in CI (`US-D5 AC2`). |
| **DoS & Runaway Cost** | Unbounded `for-each` loops, recursive sub-workflows, agent tool loops, webhook floods, or high-token LLM calls (`US-S1`, `US-S3`). | Severe LLM/compute bill shock or queue/worker exhaustion. | Enforce mandatory `max_iterations` on `logic.for_each`, sub-workflow cycle detection + depth cap (default 3), agent `max_steps` and `max_tokens_per_call`, pre-flight + post-call cost caps (`US-S3`), webhook signature/dedup/rate limits (`US-S1`), and concurrency caps (`US-D6`). |

---
## 2. Security Policy

### 1. Authentication & Authorization (`US-D3`)

**Authentication:**
- All control/query API endpoints require verified bearer credentials (JWT via OIDC/SSO or scoped service API keys).
- Webhook endpoints require valid HMAC signatures (`US-S1`).
- External approval links (`US-A2`) use signed, single-use, short-lived tokens bound to a verified approver identity.

**RBAC Matrix (`admin`, `builder`, `operator`, `approver`):**

| Capability | admin | builder | operator | approver |
|---|---|---|---|---|
| Create/edit/version/export/import workflows & specs | Yes | Yes | No | No |
| Trigger manual runs & test single nodes | Yes | Yes | Yes | No |
| View run history, traces & live run stream | Yes | Yes | Yes | Limited (linked runs) |
| Cancel runs & replay from failed node | Yes | No | Yes | No |
| Decide on approval_request records (approve/reject/edit) | Yes | No | No | Yes |
| Manage credentials (create/rotate/revoke/ACL) | Yes | No | No | No |
| Configure budgets, roles & inspect audit_log | Yes | No | Read budgets | No |

### 2. Secrets, Sandbox & Audit Rules

**Secrets Handling:**
- Secrets live in encrypted storage (`credential`), are never written to `workflow_version` or client responses, and are masked in logs and traces.

**Sandbox Rules:**
- All `action.code_sandbox` and untrusted tool executions run under gVisor (`runsc`, the ADR-003 target pending M0 confirmation) with default-deny egress, explicit allowlists, non-root execution, read-only root filesystem, and cgroup/timeout limits (`US-S4`).

**Dependency & Vulnerability Process:**
- Pin dependencies via `uv` lockfiles; run static analysis, secret scanning, dependency vulnerability checks, and container image scans in CI (`product.md` Section 10).
- Triage critical/high vulnerabilities on defined SLAs before release (M5 gate G3).

**Audit Logging (`US-D4`):**
- Record `actor_id`, `actor_type`, `action`, `resource_type`, `resource_id`, `tenant_id`, `timestamp`, and sanitized metadata for:
  - logins/auth failures
  - credential create/rotate/revoke/use
  - approval decisions (including field edits)
  - workflow version changes
  - role changes
  - budget changes
  - run cancellations
- Enforce append-only storage (`REVOKE UPDATE, DELETE` on `audit_log`).

---
## 3. Credential Management

### 1. Vault Integration & Storage

**Encrypted Storage:**
- Credentials are stored in PostgreSQL `credential` (`ciphertext BYTEA`, `key_version TEXT`) encrypted with envelope encryption using a dedicated KMS/vault master key or strong application KEK (`AES-256-GCM`) injected via environment/secrets manager—never committed to Git or `.env` templates.

**Runtime-Only Resolution:**
- Workflows, `workflow_version`, and YAML/JSON exports reference only `credential_ref` (`cred_*`).
- Secret material is decrypted/resolved inside the execution worker/tool boundary only when needed for an authorized call, and cleared from memory promptly after use.

### 2. Rotation, Revocation & Access Control (`US-D2`)

**Rotation:**
- Admins rotate secrets via `POST /api/v1/credentials/{credential_ref}/rotate`, storing new ciphertext under a new `key_version` and updating `rotated_at` without breaking in-flight workflow_version rows that reference `credential_ref`.

**Revocation:**
- Revoking a credential (`revoked_at`) immediately blocks new executions from resolving that secret, failing affected nodes cleanly with `PERMISSION_OR_AUTH_ERROR`.

**Scoped Usage (`allowed_roles`, `allowed_workflow_ids`):**
- Admins restrict which RBAC roles and which workflow IDs can bind a `credential_ref`.
- Attempting to save or run a workflow using an unauthorized `credential_ref` is blocked and audited.

### 3. What Is Never Logged or Exposed

- Raw API keys, bearer tokens, database passwords, webhook HMAC secrets, or decrypted ciphertext bytes.
- Secret values inside `node_execution.input`, `output`, `trace_events`, `error_detail` (including `EXPRESSION_ERROR` `context_excerpt`), SSE/WebSocket streams, exported YAML/JSON specs, or application/worker `stdout/stderr` logs.

---
## 4. Privacy and Data Policy

### 1. PII Handling & Redaction (`US-B18`, product.md Section 10)

**Configurable Pre-Model Redaction:**
- Builders can enable pattern-based PII redaction (email, phone, `card_number`, and custom patterns) on LLM, classifier, extractor, agent, and crew nodes (`US-B18`).

**Placeholder Substitution & Restoration:**
- Matching PII values are replaced with deterministic placeholders (e.g., `[REDACTED_EMAIL_1]`) before sending prompts to the LLM Gateway; `trace_events` record the redacted prompt.
- Where enabled (`US-B18 AC3`), placeholders in model outputs can be restored from the run's in-memory mapping without leaking unredacted data into logs.

**Eval Capture Sanitization (`US-B23`):**
- Converting a run into a golden evaluation dataset masks or redacts sensitive fields before persisting test cases.

### 2. What Is Sent to LLM Providers

- Only the prompt, system/role instructions, schema/tool definitions, and mapped context for that specific step—never unrelated tenant records, full run histories, or credential secrets.
- Provider routing goes through the centralized LLM Gateway (`architecture.md`) so model selection, fallback behavior, and data-sharing settings remain governed in one place.

### 3. Retention, Deletion & Data Residency

**Retention (`data-model.md` Section 7):**
- Runs (90 days default hot), node_execution (30–90 days default), approval_request and audit_log (365 days default or tenant policy), and webhook_delivery (replay window).

**Deletion Controls:**
- Soft-deleted workflows follow a configurable grace period before purge.
- Tenant deletion/erasure workflows purge tenant-scoped workflows, `workflow_version`, runs, `node_execution`, approval_request, and credential rows while preserving required compliance audit records per policy.

**Data Residency:**
- For v1 single-tenant or regional deployments, PostgreSQL, Temporal state, sandbox workers, and approved LLM Gateway endpoints reside in the designated region/jurisdiction (`[TBD]` per tenant/deployment).

---
## 5. Compliance Notes

**Note:** malga-flow v1 provides technical controls that support compliance programs, but compliance posture depends on deployment configuration, approved sub-processors, and organizational governance (`[TBD]` per deployment).

| Framework / Requirement | Relevant malga-flow Controls & Artifacts | Deployment / Operational Dependencies (`[TBD]`) |
|---|---|---|
| **GDPR** (Lawfulness, Data Minimization, Storage Limitation, Right to Erasure, International Transfers) | `tenant_id` isolation (`US-D5`), configurable PII redaction (`US-B18`), defined retention & deletion lifecycle (`data-model.md` Section 7), minimal context sent to LLM steps. | Confirm lawful basis, regional hosting/data residency, and Data Processing Agreements (`DPAs`) with LLM/sub-processor vendors (`product.md` Section 13). |
| **SOC 2** (Security, Availability, Confidentiality, Processing Integrity) | RBAC (`US-D3`), encrypted credentials (`US-D2`), append-only audit_log (`US-D4`), human approval checkpoints (`US-B19–US-A4`), durable crash recovery (`US-S2`), CI/container vulnerability scans & threat model (M5). | Formalize change management, access reviews, incident response runbooks (M6), and uptime/SLO monitoring (M6). |
| **HIPAA** (If PHI is processed in v1/future) | Encryption at rest/in transit, access controls, audit logging, and segregated execution environments. | Requires signed Business Associate Agreements (`BAAs`) with all cloud, Temporal/database, and LLM providers, plus BAA-eligible models and strict PHI redaction/handling rules before processing any PHI. |
| **Provider Agreements (`DPAs`)** | Centralized LLM Gateway (`architecture.md`) enables per-provider routing and policy enforcement. | Execute `DPAs` (and `BAAs` if applicable) with every model provider, verify zero-data-retention / non-training terms where required, and pin approved model versions (`product.md` Section 14). |

---
## 6. Tenancy and Isolation

malga-flow launches single-tenant (or per-organization) in v1 while building multi-tenant separation into the data and execution layers from day one (`roadmap.md` Section 2, `US-D5`).

| Layer | Isolation Mechanism | Enforcement & Failure Behavior |
|---|---|---|
| **Data (PostgreSQL)** | Non-null `tenant_id` on all domain tables, composite tenant-scoped keys, and `FORCE ROW LEVEL SECURITY` (`adr/002`, `data-model.md`). | Every query runs within a tenant-bound transaction context (`SET LOCAL app.current_tenant_id`); cross-tenant queries return empty/denied and fail CI cross-tenant test suites (`US-D5 AC2`). |
| **Queues & Durable Engine (Temporal)** | Tenant-tagged workflow/run metadata, namespace/task-queue partitioning or tenant-scoped workflow IDs, and tenant lookup checks on signals/replays. | Workers validate `tenant_id` before persisting `node_execution` or applying approval/cancel/replay commands so one tenant cannot inspect or mutate another tenant's run. |
| **Sandboxes (gVisor)** | Ephemeral per-execution gVisor (`runsc`, ADR-003 target pending M0 confirmation) sandboxes with non-root user, read-only rootfs, no shared writable host volume across tenants, and default-deny network egress. | Sandbox escape attempts or resource exhaustion terminate the sandbox immediately (`SANDBOX_VIOLATION`) without affecting adjacent runs or tenants (`US-S4`). |
| **Limits, Budgets & Concurrency** | Per-tenant concurrency caps (`US-D6`), per-tenant cost budgets (`US-D1`), and per-webhook rate limits (`US-S1`). | Enforced at ingress and before/after model calls (`US-S3`); noisy or high-spend tenants hit `429` or `budget_exceeded` rather than starving other tenants (`US-D5 AC3`). |

---
**Revision notes (v0.1)**
- Initial security, privacy, compliance, and tenancy specifications for malga-flow v0.1 draft.
- All sections align with `product.md` FRs (`FR-39` to `FR-44`), `user-stories.md` stories (`US-B13` to `US-B18`, `US-D1` to `US-D6`, `US-S1` to `US-S4`), `roadmap.md` milestones (M0–M5), and `glossary.md` core terms.
- Threat model covers untrusted inputs, prompt injection, malicious code, SSRF, credential leakage, cross-tenant access, and DoS/runaway cost with defense-in-depth mitigations.
- Security policy documents RBAC matrix, secrets handling, sandbox rules, dependency/vulnerability process, and append-only audit logging.
- Credential management covers vault integration, runtime-only resolution, rotation/revocation, scoped usage, and what is never logged.
- Privacy policy governs configurable PII redaction, LLM provider data minimization, and retention/deletion/residency controls.
- Compliance notes map GDPR, SOC 2, HIPAA, and provider DPA/BAA requirements to malga-flow controls.
- Tenancy and isolation documents multi-tenant data, queue, sandbox, and budget isolation built into v1 foundations while launching single-tenant.