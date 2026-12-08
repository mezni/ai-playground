Status: Draft v0.1 (Design Preview) | Based on: `product.md` v0.2, `workflow-spec.md` v0.1, `node-catalog.md` v0.1, `agent-and-crew-spec.md` v0.1, `roadmap.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

template-library.md describes the workflow templates malga-flow will offer for people to copy. The template library is **post-v1** (`product.md` §8.2; `roadmap.md` §7, v2). This document is a design preview, not a shipped feature: the examples below are reference workflow shapes that already validate against the v1 spec, and they will become one-click templates once the library exists.

---

## 1. What a Template Is

A template is a versioned workflow spec plus:

| Part | Purpose |
|---|---|
| **Workflow spec** | A validated `spec_version: "1.0"` YAML/JSON document (trigger, nodes, edges, policies, layout). |
| **Setup guide** | Required credentials, external services, and the decisions the user must make. |
| **Sample input** | A safe, synthetic payload for testing the trigger and nodes. |
| **Eval cases** | Golden cases that prove the template behaves as described after customization. |
| **Assumptions and limits** | What the template does not do, known edge cases, and cost expectations. |
| **Changelog** | Template version and the spec/platform versions it targets. |

### 1.1 How Templates Will Be Used

1. Browse or search by use case, trigger, node types, and required integrations.
2. Preview the graph, credentials, and sample input.
3. **Copy to my tenant** creates a new workflow with new IDs (`wf_...`, node IDs preserved within the workflow), a fresh version 1, and no shared state with the source.
4. Map credentials by `credential_ref`; the template never contains real secrets.
5. Run the sample input, review the eval cases, then customize.
6. The copied workflow is independent; template updates are not auto-applied.

### 1.2 Non-Goals

- No marketplace of paid or third-party templates in v1/v2 planning.
- No automatic installation of integrations or creation of credentials.
- No hidden production data, secrets, or tenant identifiers in a template.
- No "magic" defaults that bypass approvals, budgets, or sandboxing.

---

## 2. Template Quality Bar

Every published template must:

- Validate with zero errors and zero warnings at the targeted `spec_version`.
- Have exactly one trigger (or `trigger: null` for a sub-workflow template).
- Declare limits (`max_steps`, `max_duration_sec`, `max_cost_usd`) and per-node timeouts.
- Use `credential_ref` placeholders for every secret; no raw keys.
- Mark write nodes/tools with idempotency keys and approval gates where appropriate.
- Include a synthetic sample input and at least one eval case for the happy path, one boundary case, and one failure case.
- Avoid prompt-injection-prone instructions; untrusted input stays in labeled data fields.
- Document expected cost range and the approvals a user must configure.
- Be reviewed by a builder and a use-case owner; changes are versioned and changelogged.

---

## 3. Templates

### 3.1 Support Ticket & Refund Triage

**Use case:** Classify an incoming ticket, investigate the order, approve high-value refunds, then issue the refund. This is the walkthrough in `getting-started.md`.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.webhook` at `/support-ticket` (HMAC, dedupe, rate limit). |
| **Nodes** | `ai.classifier` → `logic.switch` → `ai.agent` (order investigation) → `control.approval` → `action.http` (refund). |
| **Credentials** | `cred_wh_hmac_secret`, `cred_oms_readonly`, `cred_payments_api`. |
| **Approval** | Refund > $100; editable `amount_usd`; `on_timeout: reject` or `escalate`. |
| **Limits** | `max_steps: 40`, `max_duration_sec: 900`, `max_cost_usd: 2.50`; agent `max_steps: 8`, `max_cost_usd: 0.75`. |
| **Evals** | Refund exactly at $100, above $100, ineligible order, missing order, prompt injection in message, payment API timeout. |
| **Customize** | Threshold, approval roles, refund endpoint, categories, tone of the summary. |

**Why it is a good template:** it demonstrates the core product thesis—deterministic routing, bounded reasoning, human approval, and an idempotent write—without requiring a complex integration.

---

### 3.2 Document Extraction and Validation

**Use case:** A document arrives, fields are extracted, rules are validated, exceptions go to a person, and valid records are written to a database.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.webhook` (upload event) or `trigger.manual` for testing. |
| **Nodes** | `action.http` (fetch file) → `ai.extractor` → `logic.if_else` (validation rules) → `control.approval` (exceptions) → `action.db_query` (insert) or `action.email` (reject). |
| **Credentials** | Storage credential, database credential, notification credential. |
| **Approval** | Low-confidence extraction or failed validation; editable extracted fields. |
| **Limits** | Per-document token cap; `max_iterations` for batch processing; write idempotency on the record ID. |
| **Evals** | Clean document, missing field, conflicting totals, malformed file, low-confidence extraction. |
| **Customize** | Extraction schema, validation rules, confidence threshold, destination table. |

**Note:** v1 does not include RAG ingestion or indexing; the file is fetched from an existing store and extraction is a bounded AI step.

---

### 3.3 Weekly Research Digest (Sequential Crew)

**Use case:** A scheduled crew gathers sources, summarizes them, reviews for grounding, and posts a digest to Slack or email.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.schedule` (weekly, explicit timezone). |
| **Nodes** | `trigger.schedule` → `ai.crew` (researcher → writer → reviewer) → `logic.if_else` (quality gate) → `action.slack` or `action.email`. |
| **Credentials** | Search/retrieval credential, Slack/email credential. |
| **Crew** | `process: "sequential"`, shared `max_steps: 12`, `max_cost_usd: 1.50`, validated task handoffs. |
| **Approval** | Optional: require approval before posting to an external audience. |
| **Evals** | Grounded citations, no invented sources, empty search results, provider fallback, budget exhaustion. |
| **Customize** | Topic, sources, cadence, audience, length, citation style. |

**Why sequential:** v1 supports sequential crews only; hierarchical/parallel processes are post-v1 (`agent-and-crew-spec.md` §2).

---

### 3.4 Internal Knowledge Assistant (Chat + Retrieval)

**Use case:** An employee asks a question in chat; the workflow retrieves from an existing knowledge index, answers with citations, and escalates write actions for approval.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.chat` (message, sender, session). |
| **Nodes** | `trigger.chat` → `ai.agent` with `action.vector_query`/retrieval tool → `logic.if_else` (needs action?) → `control.approval` → `action.http` (write). |
| **Credentials** | Vector index credential, internal API credential. |
| **Approval** | Any write action; the agent may only read without approval. |
| **Limits** | Small `max_steps`, per-call tokens, PII redaction on. |
| **Evals** | Answerable question, unanswerable question, citation grounding, prompt injection in retrieved text, attempted unapproved write. |
| **Customize** | Index, answer style, allowed tools, escalation channel. |

**Security focus:** retrieved text and chat messages are untrusted; they cannot change tools, permissions, budgets, or system instructions.

---

### 3.5 Monitoring and Triage

**Use case:** An event triggers an agent that analyzes it, enriches it via APIs, and either auto-resolves or escalates with context.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.webhook` from the monitoring system (signed, deduplicated). |
| **Nodes** | `trigger.webhook` → `ai.classifier` (severity) → `logic.switch` → `ai.agent` (enrichment) → `logic.if_else` → `action.slack` / `control.approval` / `action.http` (resolve). |
| **Credentials** | Monitoring webhook secret, enrichment API credentials, chat credential. |
| **Approval** | Auto-resolve only for low severity and explicitly allowed actions; everything else escalates. |
| **Limits** | Bounded enrichment calls; dedupe window; per-run cost cap. |
| **Evals** | Known incident, novel incident, duplicate event, enrichment timeout, unsafe auto-resolve attempt. |
| **Customize** | Severity mapping, enrichment sources, escalation target, auto-resolve policy. |

---

### 3.6 Approval-Gated Database Migration

**Use case:** A schema change is proposed, reviewed in a staging check, approved by an authorized person, and applied with an audit trail.

| Field | Detail |
|---|---|
| **Trigger** | `trigger.manual` (builder/operator with input schema). |
| **Nodes** | `trigger.manual` → `action.code_sandbox` or `action.db_query` (dry run) → `control.approval` (DBA/admin) → `action.db_query` (apply) → `action.slack` (result). |
| **Credentials** | Read-only and migration database credentials, notification credential. |
| **Approval** | Required for every apply; approver must be a DBA/admin; `on_timeout: reject`. |
| **Limits** | Short timeout, no retries on non-idempotent DDL, explicit database/table allowlist. |
| **Evals** | Dry-run success, failed dry run, rejected approval, expired approval, duplicate apply. |
| **Customize** | Migration runner, allowlist, approver role, notification channel. |

**Warning:** DDL is often non-idempotent. Prefer a migration tool that records applied revisions; never auto-approve. This template is a starting point for a review process, not a replacement for one.

---

## 4. Template Spec Skeleton

Every template exports the canonical document from `workflow-spec.md`:

```yaml
spec_version: "1.0"
workflow:
  id: "wf_template_placeholder"
  slug: "support-refund-triage"
  name: "Support Ticket & Refund Triage"
  description: "Classify, investigate, approve, and issue refunds."
  tags: ["support", "approval", "ai"]
version:
  number: 1
  created_at: "2026-12-04T00:00:00Z"
  created_by: "template-library"
  changelog: "Initial template"
policies:
  max_steps: 40
  max_duration_sec: 900
  max_cost_usd: 2.50
  on_error:
    strategy: "fail_run"
trigger:
  id: "trg_webhook_1"
  type: "webhook"
  config:
    path: "/support-ticket"
    method: "POST"
    auth:
      mode: "hmac_sha256"
      secret_credential_ref: "cred_wh_hmac_secret"
    deduplication:
      header: "X-Delivery-Id"
      window_sec: 86400
nodes: []
edges: []
```

The copy operation replaces tenant-bound IDs and credential placeholders, preserves node IDs for readability, and creates a new version 1. It never copies credentials or run history.

---

## 5. Contributing a Template

1. Start from a working workflow that passed its evals.
2. Remove all tenant IDs, real credentials, customer data, and internal hostnames.
3. Replace secrets with `cred_*` placeholders and document each one.
4. Add a synthetic sample input and at least three eval cases (happy, boundary, failure).
5. Declare limits and timeouts; add approval gates for write actions.
6. Write a short setup guide: prerequisites, decisions, cost range, and limitations.
7. Validate and export the spec; confirm round-trip import.
8. Submit for review by a builder and a use-case owner.
9. Add a changelog entry and pin the target platform/spec versions.

### 5.1 Review Checklist

- [ ] Valid, warning-free spec at the declared `spec_version`.
- [ ] One trigger; reachable nodes; typed edges.
- [ ] No secrets, real tenant IDs, or customer data.
- [ ] Limits, timeouts, retries, and idempotency set.
- [ ] Approvals for risky actions; no auto-approve.
- [ ] Untrusted input isolated; PII redaction considered.
- [ ] Sample input is synthetic and safe.
- [ ] Evals cover happy path, boundary, failure, and injection.
- [ ] Setup guide and cost expectations are accurate.
- [ ] Template version and changelog recorded.

---

## 6. Revision Notes (v0.1)

- Initial template-library design preview: definition, copy behavior, quality bar, six reference templates, spec skeleton, and contribution/review process.
- The library is post-v1 (roadmap v2); the workflow shapes are valid v1 reference designs, not a shipped feature.
- Aligns with `workflow-spec.md`, `node-catalog.md`, `agent-and-crew-spec.md`, and the eval/security guidance in the consolidated quality and security specs.
