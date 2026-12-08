Status: Draft v0.1 | Based on: `product.md` v0.2, `ui-spec.md` v0.1, `workflow-spec.md` v0.1, `execution-model.md` v0.1, `api-spec.md` v0.1, `expression-language.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

user-guide.md is the day-to-day guide for Builders, Operators, Approvers, and Admins using malga-flow. It covers the editor, versions, triggers, running and debugging, approvals, credentials, budgets, audit, and import/export. For a first workflow, start with `getting-started.md`; for agent design, use `agent-building-guide.md`.

> **Status:** Target v1 behavior. This guide is written against the specifications and should be verified during M3/M4 as the UI is built.

---

## 1. Roles and What They Can Do

| Capability | admin | builder | operator | approver |
|---|---|---|---|---|
| Create/edit/version/export/import workflows | Yes | Yes | No | No |
| Trigger manual runs and test nodes | Yes | Yes | Yes | No |
| View run history, traces, live stream | Yes | Yes | Yes | Linked runs only |
| Cancel runs and replay from a failed node | Yes | No | Yes | No |
| Decide approvals | Yes | No | No | Yes |
| Manage credentials | Yes | No | No | No |
| Configure budgets/roles/audit | Yes | No | Read budgets | No |

Roles are enforced server-side; the UI hides actions you cannot perform (`api-spec.md` §1.3). You may hold more than one role.

---

## 2. Core Concepts

| Term | Meaning in daily use |
|---|---|
| **Workflow** | The saved graph of nodes and edges. Editing creates a new version. |
| **Workflow version** | An immutable snapshot. Runs are pinned to one version. |
| **Trigger** | How a run starts: webhook, schedule, manual, or chat. Exactly one per top-level workflow. |
| **Node** | A step: trigger, action, logic, AI, or control. |
| **Run** | One execution of a version. A run has node executions, status, cost, and logs. |
| **Approval** | A human decision that pauses a run. Never auto-approves. |
| **Credential** | An encrypted secret referenced by `credential_ref`; never displayed after creation. |

Use these exact terms in tickets and docs (`glossary.md`).

---

## 3. The Editor

### 3.1 Navigation

| Area | What it is for |
|---|---|
| **Workflows** | Canvas and workflow list. |
| **Runs** | Run history and node trace inspector. |
| **Approvals** | Decision inbox. |
| **Credentials & Budgets** | Admin governance. |
| **Audit Log** | Admin-only security and change history. |

The header shows the active tenant, the pinned version badge, and the draft/active state.

### 3.2 Canvas

- Drag nodes from the palette; connect output ports to compatible input ports.
- **Incompatible** edges are blocked with a tooltip naming the mismatch. **Dynamic/unknown** schemas show an amber warning but allow the connection (`node-spec.md` §2).
- Undo/redo covers canvas actions (not schema changes). Delete asks for confirmation.
- Pan/zoom is saved per version; older versions remain immutable.
- Keyboard: `Tab` to move focus, arrow keys to move selection, `Delete`/`Backspace` to remove with confirmation.

### 3.3 Palette Rules

- A top-level workflow accepts exactly one trigger; a second trigger shows an inline error.
- Sub-workflows have `trigger: null`; trigger nodes are greyed out and a "sub-workflow: no trigger" badge appears.
- Search by node type, category, or keyword.

### 3.4 Inspector

Selecting a node opens a right-hand inspector generated from the node's `config_schema` and `input_schema`. Fields are typed (string, number, integer, boolean, enum, JSON), required fields are marked, defaults are shown, and validation errors name the exact field.

**Credential fields** tagged `x-ui.secret_ref` render a credential picker (`cred_*`). The UI never shows the secret. Create, rotate, and revoke are admin-only.

**Expression fields** (`inputs.*`, `condition`, `idempotency_key_expr`) support autocomplete from `trigger`, `run`, and guaranteed upstream `<node_id>.output.*` schemas. Use `has(node.output.field)` before reading optional fields.

### 3.5 Testing a Single Node

1. Select the node and open **Test Node**.
2. Pin a JSON sample input.
3. Run. Side effects are **disabled by default**; enable "Allow side effects" only when intentional.
4. Review output, logs, latency, and cost.

Testing a node does not create a production run and does not count against workflow budgets in the same way; it still uses the configured model/tool credentials.

---

## 4. Versions and Saving

- **Save** validates the whole document and creates a new immutable version (`1, 2, 3, ...`) with `created_at`, `created_by`, and a changelog entry.
- A save never mutates an existing version or an in-flight run.
- **Activate** enables the trigger for that version; **Deactivate** stops new runs but does not cancel in-flight runs.
- **Export** writes canonical YAML or JSON. **Import** validates and creates a new workflow/version; round-trip must preserve trigger, nodes, edges, policies, and semantic config.
- A concurrent save based on an old version returns `409 CONFLICT`; reload and merge.

**Version diff and rollback** are P1 (planned for v1.1). Until then, compare exports or re-import the desired version as a new version.

---

## 5. Triggers

| Trigger | Use it for | Key settings |
|---|---|---|
| **Webhook** | External systems starting a run | Path, HMAC secret, dedupe header/window, rate limit, payload limit. |
| **Schedule** | Cron-like recurring work | Cron expression, timezone, payload. |
| **Manual** | A person or API starting a run | Allowed roles, optional input schema. |
| **Chat** | A chat message starting a run | Channel/session mapping, sender identity, input limits. |

### 5.1 Webhook Details

- The public URL is `/webhooks/{tenant_slug}{path}`; `path` is tenant-relative.
- Sign the **raw body**: `HMAC-SHA256(secret, timestamp + "." + raw_body)`.
- Send `X-Malga-Signature: t=<unix>,v1=<hex>` and a unique `X-Malga-Delivery-Id`.
- Requests are rejected if the timestamp is outside ±300 seconds, the signature is wrong, the payload exceeds 1 MiB, or the trigger is inactive.
- Duplicate delivery IDs within the window return `200 {duplicate: true}` and start no run.
- Rotate the secret with the rotate-secret action; coordinate with the producer so old signatures fail closed.

### 5.2 Schedule Details

- Timezone is explicit; the engine uses the schedule's `scheduled_at`, not the host clock.
- A schedule trigger does not backfill missed runs by default; catch-up behavior is a per-trigger setting.
- Long-running schedules can overlap; set concurrency limits to avoid pile-up.

---

## 6. Running and the Live View

1. Start a run from a trigger, **Run now**, or `POST /workflows/{id}/runs`.
2. Open the run to see the live canvas. Nodes update as they execute; AI nodes stream text as `node.token_delta` events arrive.
3. Status badges: `queued`, `running`, `waiting`, `succeeded`, `failed`, `skipped`, `cancelled`.
4. The run header shows the pinned version, total cost/tokens, duration, and trigger.
5. If the stream disconnects, the client reconnects with `Last-Event-ID` and catches up without duplicating events.

**Parallel branches** run concurrently; the run waits for all required branches. A `for_each` node collects results in order and applies its failure policy (`fail_fast` or `continue_and_collect_errors`) within `max_iterations`.

**Cancel** stops the run at the next safe boundary. Side-effect nodes may have already completed; check idempotency and external logs before replaying.

---

## 7. Debugging a Run

### 7.1 Trace Inspector

Click a node execution to see:

- Input and output (redacted, schema-validated).
- Logs and the structured error code.
- Latency, cost, tokens, retry attempt, model and fallback used.
- For agents: prompts after PII redaction, tool calls, arguments, results, and step count.
- For approvals: context snapshot, editable fields, decision, note, and audit link.

Secrets and credential values never appear.

### 7.2 Common Error Codes

| Code | Retryable | Meaning | Typical fix |
|---|---|---|---|
| `EXPRESSION_ERROR` | No | Bad CEL, wrong type, missing required path | Fix the expression; use `has()` for optional fields. |
| `INPUT_VALIDATION_ERROR` | No | Resolved input fails the schema | Correct the mapping or upstream output. |
| `OUTPUT_VALIDATION_ERROR` | Yes | Node/agent output fails the schema | Tighten prompt/schema; retries may repair. |
| `TRANSIENT_NETWORK_ERROR` | Yes | 429/5xx/timeout/temporary lock | Check the dependency; let backoff run. |
| `PROVIDER_ERROR` | Yes then fallback | LLM provider outage/rate limit | Wait, or rely on `fallback_model`. |
| `PERMISSION_OR_AUTH_ERROR` | No | Revoked/invalid credential or insufficient scope | Rotate/repair the credential. |
| `BUDGET_EXCEEDED` | No | A run/workflow/tenant/agent cap was hit | Raise the cap or reduce work. |
| `SANDBOX_VIOLATION` | No | Code/tool exceeded CPU/memory/time/filesystem/network limits | Fix the code or limits. |
| `APPROVAL_REJECTED_OR_TIMED_OUT` | No | Rejected or expired with `fail_run` | Follow the business path or replay. |

### 7.3 Replay from a Failed Node

1. Open a failed run and select the failed `node_execution`.
2. Choose **Replay from Here**.
3. The replay is pinned to the original version and reuses completed upstream outputs without re-running completed side-effect nodes.
4. If upstream schemas changed, the UI warns; running against the latest version is an explicit "fork and rerun" action.
5. Confirm the cause is fixed first. Replaying a deterministic bug just reproduces it.

---

## 8. Approvals

### 8.1 For Approvers

1. Open **Approvals** or a signed email/Slack link.
2. Review the workflow, version, run, payload snapshot, agent summary, amount, and age/expiry.
3. Edit only fields listed in `editable_fields`; edits are schema-validated.
4. Add a note (max 2,000 characters) and approve or reject.
5. The run resumes immediately. Original and edited values are audited.

### 8.2 Expiry and Escalation

| `on_timeout` | Behavior |
|---|---|
| `reject` (default) | Routes to the rejected/timed-out path and notifies. |
| `fail_run` | Fails the run with `APPROVAL_REJECTED_OR_TIMED_OUT`. |
| `escalate` | Reassigns to `escalation_approvers`, records `escalated`, and starts a new expiry window. |

An approval never auto-approves. If a request is escalated, the previous approver's view becomes read-only; only the escalation target may decide. A used, expired, or tampered link returns `410 GONE` and a non-actionable page.

### 8.3 Conflicts

- `409 CONFLICT` means another approver already decided, the request expired, or it was cancelled. Reload; do not submit again.
- If you cannot see a request, confirm you are in the assigned role/group; approvers only see their own assignments (admins see all).

---

## 9. Credentials

- Credentials are encrypted at rest and referenced by `credential_ref` in workflow config. Raw secrets are forbidden in specs and are never returned by the API or shown in the UI.
- **Create:** admin provides name, provider, secret, allowed roles, and optionally allowed workflows. The response returns the `credential_ref`, never the secret.
- **Rotate:** replaces the secret under a new key version. New resolutions use the new secret; in-flight authorized calls may finish.
- **Revoke:** immediately blocks new executions. Expect failures until references are updated.
- **Usage:** shows which workflows/runs reference the credential before you revoke it.
- Scope credentials as narrowly as possible and rotate on the schedule in `deployment.md` §3.

**Credential leaks:** revoke/rotate first, then follow `runbook.md` §6. Do not paste the secret into a ticket or chat.

---

## 10. Budgets and Limits

Budgets can be set at **tenant**, **workflow**, or **run** scope. The lowest applicable limit wins. A run snapshots its run-scope policy at creation.

| Control | What it bounds |
|---|---|
| `max_cost_usd` | Spend in USD. |
| `max_steps` | Node/agent steps in the run. |
| `max_duration_sec` | Wall-clock duration. |
| `max_concurrent_runs` | Parallel runs for a workflow/tenant. |
| `max_tokens_per_call` | Per-call output, the bound on overshoot. |
| `max_iterations` | `for_each` loop cap. |
| `max_subworkflow_depth` | Nested sub-workflow depth (default 3). |

Enforcement is layered: a pre-flight worst-case check, bounded per-call tokens, and a post-call check that stops at the next step boundary. Overshoot is never more than one bounded call. Alerts fire at 80% and 100% of a budget.

If a run stops with `BUDGET_EXCEEDED`, inspect which node/model consumed the spend, then raise the cap or reduce steps/tokens. Do not disable enforcement to "get it through".

---

## 11. Audit Log

Admins can filter by actor, action, resource type/id, time range, and request ID, and export CSV/JSON.

The audit log records logins, credential use/changes, workflow changes, approvals (including edits and notes), budget changes, and administrative actions. It is append-only: `PATCH` and `DELETE` are not available. Exports never include secrets, and metadata is sanitized.

Use the audit log for investigations, not for routine debugging; run traces are the debugging tool.

---

## 12. Import, Export, and Collaboration

- **Export** a version as YAML or JSON for review, backup, or reuse.
- **Import** validates the document and creates a workflow/version; unknown `spec_version` values are rejected with a list of supported versions.
- **Duplicate** a workflow to start a variant; it gets a new ID and its own version history.
- **Archive/delete** a workflow when it is no longer used. Deletion is soft and does not erase audit history.
- Collaboration (comments, shared editing) is post-v1; use PRs and exports for review today.

---

## 13. Accessibility and Keyboard Use

- Core screens meet WCAG 2.1 AA: focus order, visible focus rings, contrast, labels, and skip links.
- The canvas is keyboard-navigable; every drag action has a keyboard equivalent.
- Status is never conveyed by color alone; badges include text/icons.
- Live streaming text is announced politely; errors are announced assertively with a link to the failing node.

---

## 14. Troubleshooting Quick Reference

| Problem | Check |
|---|---|
| Cannot save | Validation drawer lists every field error; fix all blocking errors. |
| Cannot activate | Exactly one trigger, reachable nodes, no path collision. |
| Webhook `401` | Signature over exact raw body; timestamp within ±300s; correct secret. |
| Webhook `404` | Version active? Tenant slug/path correct? |
| Run stuck in `waiting` | Approval pending, wait node, or expiry not reached. |
| Approval link dead | Expired/used/tampered (`410`); open the in-app inbox or request a resend. |
| Costs higher than expected | Check retries, fallback, `max_steps`, `for_each` iterations, and sub-workflow inheritance. |
| Agent output invalid | Tighten `output_schema`/prompt; check the trace for repair attempts. |
| Cross-tenant `404` | Expected: the API returns `404` for other tenants' IDs. |

For incidents and outages, use `runbook.md`; do not debug production by editing workflow specs.

---

## Revision Notes (v0.1)

- Initial user guide covering roles, concepts, editor, palette, inspector, node testing, versions, triggers, live runs, debugging/replay, approvals, credentials, budgets, audit, import/export, accessibility, and troubleshooting.
- Uses canonical glossary terms and the contracts in `workflow-spec.md`, `execution-model.md`, `api-spec.md`, `expression-language.md`, and `ui-spec.md`.
- Marked as target v1 behavior to verify as the editor and operations features are built.
