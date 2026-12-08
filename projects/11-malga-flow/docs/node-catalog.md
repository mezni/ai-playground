Status: Draft v0.1 (Generated Schema Reference) | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

node-catalog.md catalogs every node type defined in workflow-spec.md and node-spec.md for malga-flow. In production, this reference is generated directly from each NodePlugin module's manifest, config_schema, input_schema, output_schema, and error declarations so documentation never drifts from code (node-spec.md Section 5).

---

## 1. Catalog Conventions & Status Legend

### Side Effects (side_effect_level)

| Status | Definition |
|---|---|
| **none** | Pure computation, routing, or read-only retrieval with no external state mutation. |
| **read** | Queries external systems or indexes without mutating remote state. |
| **write** | Mutates external state, sends external messages, executes arbitrary code/tools, or alters workflow control flow; requires idempotency (build_idempotency_key) and approval checks (US-B14, US-B19). |

### Milestones

| Milestone | Scope |
|---|---|
| **M1** | Engine, triggers, branching, loops, sub-workflows, HTTP action node |
| **M2** | Agent/crew nodes, action nodes (db_query, email, Slack, vector_query), LLM nodes |
| **M3** | Editor integration: schema-driven inspector, expression autocomplete, live run view |
| **M4** | Approvals & ops: approval nodes, expiry, signed links, run replay, alerts |
| **M5** | Hardening & sandbox: code sandbox, PII redaction, concurrency limits, tenant isolation |
| **Post-v1** | Hierarchical/parallel crews, built-in RAG ingestion, long-term agent memory |

> **Note:** Post-v1 nodes (e.g., crew hierarchical/parallel) are noted as out-of-scope for 1.0.

---

## 2. Trigger Nodes (trigger.*)

Top-level workflows require exactly one trigger; sub-workflows (action.sub_workflow) use `trigger: null`.

### trigger.webhook

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Starts a run on an authenticated, deduplicated HTTP webhook request (US-B8, US-S1). |
| **Key Config** | path, method, auth (hmac_sha256 + secret_credential_ref), deduplication (header, window_sec), rate_limit. |
| **Output Port (out)** | { headers, query, body, delivery_id }. |
| **Side Effects** | read. |
| **Primary Failure Modes** | Invalid HMAC (401), duplicate delivery_id (ignored), rate limit exceeded (429), malformed payload. |

### trigger.schedule

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Starts a run on a cron schedule in a configured time zone (US-B8). |
| **Key Config** | cron, timezone, default_payload. |
| **Output Port (out)** | { scheduled_at, timezone, payload }. |
| **Side Effects** | read. |
| **Primary Failure Modes** | Invalid cron syntax at save/validation time; missed run tracking on engine downtime. |

### trigger.manual

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Starts a run on demand via API, CLI, or editor test/run action (US-B8). |
| **Key Config** | input_schema (optional sample/run input shape). |
| **Output Port (out)** | { triggered_by, input }. |
| **Side Effects** | read. |
| **Primary Failure Modes** | Invalid manual payload against declared trigger input_schema. |

### trigger.chat

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Starts a run from a chat message payload, supporting streaming responses (US-B8, US-B21). |
| **Key Config** | session_key_expr, history_limit (optional). |
| **Output Port (out)** | { message, session_id, sender, metadata }. |
| **Side Effects** | read. |
| **Primary Failure Modes** | Missing required message field; session context lookup error. |

---

## 3. Action Nodes (action.*)

Action nodes interact with external APIs, databases, messaging services, knowledge indexes, sub-workflows, or sandboxed code.

### action.http

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Calls an external REST/HTTP endpoint with expression-mapped inputs and retries (US-B12, US-B29). |
| **Inputs** | { url, method, headers, query, body }. |
| **Output Port (out)** | { status_code, headers, body }. |
| **Config Highlights** | method, url, credential_ref (optional), idempotency_key_expr, timeout_sec, retry. |
| **Side Effects & Failure Modes** | **write** (for POST/PUT/PATCH/DELETE) or **read** (GET). Failures: TRANSIENT_NETWORK_ERROR (429/5xx/timeout), PERMISSION_OR_AUTH_ERROR (401/403), OUTPUT_VALIDATION_ERROR. |

### action.db_query

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Runs a parameterized SQL/database query against a configured connection (US-B29). |
| **Inputs** | { params, statement }. |
| **Output Port (out)** | { rows, row_count }. |
| **Config Highlights** | connection_credential_ref, read_only (bool), idempotency_key_expr, timeout_sec. |
| **Side Effects & Failure Modes** | **write** unless `read_only: true`. Failures: SQL syntax/constraint error, connection timeout, PERMISSION_OR_AUTH_ERROR. |

### action.email

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Sends a transactional email message (US-B29). |
| **Inputs** | { to, cc, subject, body_text, body_html }. |
| **Output Port (out)** | { message_id, accepted }. |
| **Config Highlights** | sender_credential_ref, idempotency_key_expr. |
| **Side Effects & Failure Modes** | **write**. Failures: invalid recipient address, provider rate limit/outage (PROVIDER_ERROR / TRANSIENT_NETWORK_ERROR). |

### action.slack

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Posts a message or notification to a Slack channel or user (US-B29). |
| **Inputs** | { channel, text, blocks, thread_ts }. |
| **Output Port (out)** | { ts, channel_id, ok }. |
| **Config Highlights** | bot_credential_ref, idempotency_key_expr. |
| **Side Effects & Failure Modes** | **write**. Failures: missing channel/scope (PERMISSION_OR_AUTH_ERROR), Slack rate limit (429), network error. |

### action.vector_query

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Queries an existing external vector index with optional metadata filters and source citations (US-B16). |
| **Inputs** | { query, top_k, filter }. |
| **Output Port (out)** | { matches: [{ id, score, text, source, metadata }] }. |
| **Config Highlights** | index_credential_ref, default_top_k, include_metadata. |
| **Side Effects & Failure Modes** | **read** (retrieved text is always treated as untrusted data). Failures: index auth/timeout error, invalid filter syntax. |

### action.sub_workflow

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Invokes another workflow (trigger: null) synchronously, sharing budgets and enforcing depth limits (US-B11). |
| **Inputs** | { workflow_id, version, input }. |
| **Output Port (out)** | { run_id, status, output }. |
| **Config Highlights** | inherit_budget (true), max_subworkflow_depth (default 3). |
| **Side Effects & Failure Modes** | **write** (inherits downstream node side effects). Failures: cycle detected at save, max nesting depth exceeded, child run failed or timed out. |

### action.code_sandbox

| Field | Details |
|---|---|
| **Milestone** | M5 |
| **Purpose** | Executes user-authored code in an isolated gVisor sandbox with strict resource and egress limits (US-B30, US-S4). |
| **Inputs** | { code, language, input }. |
| **Output Port (out)** | { result, stdout_excerpt }. |
| **Config Highlights** | language ("python"), timeout_sec, memory_mb, allowed_egress_hosts (empty by default). |
| **Side Effects & Failure Modes** | **write**. Failures: SANDBOX_VIOLATION (OOM, timeout, disallowed network/fs access), OUTPUT_VALIDATION_ERROR, runtime exception. |

---

## 4. Logic Nodes (logic.*)

Logic nodes control branching, fan-out/fan-in, bounded iteration, and durable delays.

### logic.if_else

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Evaluates a boolean CEL condition and routes execution to one of two branches (US-B25). |
| **Inputs** | { value, context }. |
| **Output Ports** | true, false. |
| **Config Highlights** | condition (CEL expression evaluating to boolean). |
| **Side Effects & Failure Modes** | none. Failures: EXPRESSION_ERROR if expression is invalid or non-boolean. |

### logic.switch

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Evaluates ordered CEL cases and routes to the first matching port or default port (US-B25). |
| **Inputs** | { value, context }. |
| **Output Ports** | <case.port>..., default. |
| **Config Highlights** | cases: [{ expression, port }], default_port. |
| **Side Effects & Failure Modes** | none. Failures: EXPRESSION_ERROR on malformed expression or missing default_port when no case matches. |

### logic.merge

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Joins parallel upstream branches according to a wait/merge policy (US-B9). |
| **Inputs** | { branch_inputs }. |
| **Output Ports** | out. |
| **Config Highlights** | outmode (`"wait_all"` / `"wait_any"`), combine_strategy (`"object"` / `"array"`). |
| **Side Effects & Failure Modes** | none. |

### logic.for_each

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Iterates over a list with a mandatory max iteration cap and configurable failure policy (US-B10). |
| **Inputs** | { items }. |
| **Output Port** | out ({ results, errors }). |
| **Config Highlights** | max_iterations (required positive int), on_item_error (`"fail_fast"` / `"continue_and_collect_errors"`), concurrency. |
| **Side Effects & Failure Modes** | none. |

### logic.wait

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Pauses a run durably until a timer duration elapses or an external signal arrives without holding a worker (US-B26, US-S2). |
| **Inputs** | { resume_payload }. |
| **Output Ports** | out. |
| **Config Highlights** | duration_sec or signal_name, timeout_sec. |
| **Side Effects & Failure Modes** | none. Failures: wait timeout exceeded (if configured to fail) or cancelled run (US-O1). |

---

## 5. AI Nodes (ai.*)

All AI nodes route through the LLM Gateway (architecture.md), enforce max_tokens and cost/step budgets (US-S3), support model fallback (US-B17), and validate outputs against schemas (US-B13, US-B20).

### ai.llm_call

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Single structured or text LLM completion with optional PII redaction and model fallback (US-B17, US-B18, US-B28). |
| **Inputs** | { prompt, system_prompt, context }. |
| **Output Port (out)** | { content, structured_output, usage }. |
| **Config Highlights** | model, fallback_model, max_tokens, max_cost_usd, output_schema (optional), pii_redaction. |
| **Side Effects & Failure Modes** | none (external model call logged in trace/cost ledger). Failures: BUDGET_EXCEEDED, PROVIDER_ERROR, OUTPUT_VALIDATION_ERROR (LLM output failed schema validation). |

### ai.classifier

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Classifies input text/data into one of a declared set of categories with confidence/rationale (US-B28). |
| **Inputs** | { text, context }. |
| **Output Port (out)** | { category, confidence, reason, usage }. |
| **Config Highlights** | categories (non-empty string list), model, fallback_model, max_tokens, max_cost_usd, pii_redaction. |
| **Side Effects & Failure Modes** | none. Failures: BUDGET_EXCEEDED, PROVIDER_ERROR, OUTPUT_VALIDATION_ERROR (category not in allowed set). |

### ai.extractor

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Extracts structured fields matching a target JSON Schema from unstructured text or documents (US-B28). |
| **Inputs** | { document_text, schema_hint }. |
| **Output Port (out)** | { extracted, usage }. |
| **Config Highlights** | output_schema (required JSON Schema), model, fallback_model, max_tokens, max_cost_usd, pii_redaction. |
| **Side Effects & Failure Modes** | none. Failures: BUDGET_EXCEEDED, PROVIDER_ERROR, OUTPUT_VALIDATION_ERROR. |

### ai.agent

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Bounded reasoning agent with role, goal, allowed tools, step/cost limits, and schema-validated output (US-B13, US-B14). |
| **Inputs** | { task_input, context }. |
| **Output Port (out)** | { output, steps_used, tool_calls, usage }. |
| **Config Highlights** | role, goal, model, fallback_model, max_steps, max_cost_usd, max_tokens_per_call, allowed_tools, output_schema. |
| **Side Effects & Failure Modes** | **write** if any allowed tool has permission: "write" (enforces approval gate). Failures: BUDGET_EXCEEDED / step cap reached, tool permission/sandbox error, OUTPUT_VALIDATION_ERROR, PROVIDER_ERROR. |

### ai.crew

| Field | Details |
|---|---|
| **Milestone** | M2 |
| **Purpose** | Executes a sequential pipeline of specialist agents and ordered tasks under a shared step and cost cap (US-B15). |
| **Inputs** | { input, context }. |
| **Output Port (out)** | { final_output, task_outputs, steps_used, usage }. |
| **Config Highlights** | process: "sequential", agents, tasks, max_steps, max_cost_usd. |
| **Side Effects & Failure Modes** | **write** if any agent tool is write. Failures: BUDGET_EXCEEDED, task schema validation failure, PROVIDER_ERROR (hierarchical/parallel processes rejected in 1.0). |

---

## 6. Control Nodes (control.*)

Control nodes govern human-in-the-loop checkpoints and error recovery branches.

### control.approval

| Field | Details |
|---|---|
| **Milestone** | M4 |
| **Purpose** | Suspends a run durably until an approver approves, edits permitted fields, or rejects—or until expiry (US-B19, US-B20, US-A1–US-A4). |
| **Inputs** | { payload, context }. |
| **Output Ports** | approved, rejected, timed_out (optional). |
| **Config Highlights** | condition (optional CEL), approvers (users, roles, groups), context_fields, editable_fields, timeout_sec, on_timeout (`"reject"` / `"fail_run"` / `"escalate"`), escalation_approvers (required for `escalate`). |
| **Side Effects & Failure Modes** | none (unless configured with a downstream action node). Failures: downstream recovery step failure. |

### control.error_handler

| Field | Details |
|---|---|
| **Milestone** | M1 |
| **Purpose** | Captures structured error metadata from a failed upstream node or branch to log, notify, or recover (US-B12). |
| **Inputs** | { error, failed_node_id, input, attempt } |
| **Output Port** | out. |
| **Config Highlights** | include_raw_input (bool, redacts secrets), notify_channel (optional). |
| **Side Effects & Failure Modes** | none (unless configured with a downstream action node). Failures: downstream recovery step failure. |

---

## 7. Schema-to-Catalog Generation Contract

To keep node-catalog.md accurate as nodes are built across M1–M5:

| Aspect | Detail |
|---|---|
| **Source of Truth** | Every entry above maps to NodePlugin.manifest, config_schema, input_schema, output_schema, and declared error codes in packages/nodes. |
| **Automated Sync** | A CLI/CI check (`uv run malga-nodes catalog --check`) regenerates or verifies node-catalog.md whenever a node's schema or manifest changes, failing CI if docs drift. |
| **Definition of Done** | From user-stories.md: Acceptance criteria pass in automated tests; behavior is traced and logged; no secrets appear in logs; relevant docs are updated (generated docs regenerated); where the story touches agent behavior, golden eval cases exist and pass. |

---

## Revision Notes (v0.1)

- Initial catalog draft covering all 5 node categories (trigger, action, logic, AI, control) with milestone assignments, purpose, inputs, output ports, config highlights, and side-effect/failure classifications.
- Side-effect levels (none/read/write) and milestone boundaries match node-spec.md Section 5 and product.md Section 10 maintainability principles.
- Failure mode taxonomies map to product.md error codes (FR-12, FR-13, FR-19, FR-21, FR-22, FR-23, FR-24, FR-25, FR-43) and user-stories.md stories (US-B12, US-B13, US-S2, US-O3, US-O4).
- Port compatibility rules (Compatible / Incompatible / Dynamic/Warning) implement US-B4 AC1–AC2 from node-spec.md.
- Config schema UI hints (`x-ui`) enable US-B2 auto-generated inspector forms with zero per-node frontend code.
- Schema-to-catalog generation contract implements the automated sync requirement so node-catalog.md never drifts from NodePlugin module manifests.