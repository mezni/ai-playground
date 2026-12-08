Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004` | Owner: [TBD] | Last reviewed: 2026-12-04

workflow-spec.md defines the canonical YAML/JSON schema, versioning rules, and migration policy for malga-flow. The visual canvas (@xyflow/react), FastAPI control plane, and Temporal execution engine all validate against and serialize to this specification (US-B7, FR-7).

---

## 1. Document Structure & Top-Level Fields

A workflow document is serialized as canonical YAML or JSON (spec_version: "1.0"). All identifiers use glossary.md terms (workflow, workflow_version, trigger, node, agent, crew, credential via credential_ref, and approval via approval_request).

Webhook `trigger.config.path` is tenant-relative (for example `/support-ticket`); the public ingress is `/webhooks/{tenant_slug}{path}` (api-spec.md §4.2).

### Top-Level Schema

| Field | Type | Required | Description |
|---|---|---|---|
| `spec_version` | string | Yes | Schema version identifier (e.g., "1.0"). |
| `workflow` | object | Yes | Workflow metadata (id, slug, name, description, tags). |
| `version` | object | Yes | Immutable version metadata (number, created_at, created_by, changelog). |
| `policies` | object | Yes | Run-level limits (max_steps, max_duration_sec, max_cost_usd, concurrency, on_error). |
| `trigger` | object | null | Single entry-point trigger for top-level workflows; null only for sub-workflows (US-B11). |
| `nodes` | array\<NodeSpec\> | Yes | Ordered or graph-addressed list of node definitions (minItems: 1). |
| `edges` | array\<EdgeSpec\> | Yes | Directed typed connections (source, source_port, target, target_port, condition). |
| `layout` | object | No | Visual canvas coordinates/zoom/grouping metadata (@xyflow/react), ignored by engine execution. |

### Canonical Example (YAML)

```yaml
spec_version: "1.0"

workflow:
  id: "wf_01J8X9K2M4P6Q8R0S2T4V6W8"
  slug: "support-refund-triage"
  name: "Support Ticket & Refund Triage"
  description: "Classifies support tickets, investigates orders via an agent, and routes high-value refunds for approval."
  tags: ["support", "mvp-use-case-1"]

version:
  number: 3
  created_at: "2026-12-04T20:00:00Z"
  created_by: "usr_builder_01"
  changelog: "Added approval checkpoint above $100 USD"

policies:
  max_steps: 40
  max_duration_sec: 900
  max_cost_usd: 2.50
  concurrency:
    max_concurrent_runs: 25
    queue_overflow: "reject_429"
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
    rate_limit:
      requests_per_minute: 120

nodes:
  - id: "n_classify"
    type: "ai.classifier"
    name: "Classify Ticket"
    config:
      model: "gpt-4o-mini"
      fallback_model: "claude-3-5-haiku-latest"
      max_tokens: 512
      max_cost_usd: 0.05
      pii_redaction:
        enabled: true
        patterns: ["email", "phone", "card_number"]
      categories: ["refund_request", "order_status", "general_question"]
    inputs:
      text: "{{ trigger.body.message }}"
    retry:
      max_attempts: 3
      backoff: "exponential"
      initial_interval_sec: 1
    timeout_sec: 30

  - id: "n_switch"
    type: "logic.switch"
    name: "Route by Category"
    config:
      cases:
        - id: "case_refund"
          expression: "{{ n_classify.output.category == 'refund_request' }}"
          port: "refund"
        - id: "case_order"
          expression: "{{ n_classify.output.category == 'order_status' }}"
          port: "order"
      default_port: "general"

  - id: "n_investigate_agent"
    type: "ai.agent"
    name: "Order & Refund Investigator"
    config:
      role: "Order Support Investigator"
      goal: "Verify order eligibility and compute exact refundable amount using read-only order tools."
      model: "gpt-4o"
      fallback_model: "claude-3-5-sonnet-latest"
      max_steps: 8
      max_cost_usd: 0.75
      max_tokens_per_call: 2048
      allowed_tools:
        - tool_id: "tool.order.lookup"
          permission: "read_only"
          requires_approval: false
          credential_ref: "cred_oms_readonly"
      output_schema:
        type: "object"
        required: ["order_id", "refund_amount_usd", "eligible", "summary"]
        properties:
          order_id: { type: "string" }
          refund_amount_usd: { type: "number", minimum: 0 }
          eligible: { type: "boolean" }
          summary: { type: "string" }
    inputs:
      ticket_id: "{{ trigger.body.ticket_id }}"
      customer_email: "{{ trigger.body.customer_email }}"
    timeout_sec: 120

  - id: "n_approval_refund"
    type: "control.approval"
    name: "Approve Refund > $100"
    config:
      condition: "{{ n_investigate_agent.output.refund_amount_usd > 100 }}"
      approvers:
        roles: ["approver"]
      context_fields:
        order_id: "{{ n_investigate_agent.output.order_id }}"
        amount_usd: "{{ n_investigate_agent.output.refund_amount_usd }}"
        rationale: "{{ n_investigate_agent.output.summary }}"
      editable_fields: ["amount_usd"]
      timeout_sec: 86400
      on_timeout: "reject"
      notification_channels: ["in_app", "slack"]

  - id: "n_refund_api"
    type: "action.http"
    name: "Issue Refund"
    config:
      method: "POST"
      url: "https://api.internal.example/v1/refunds"
      credential_ref: "cred_payments_api"
      idempotency_key_expr: "{{ run.id + ':' + n_refund_api.id }}"
    inputs:
      order_id: "{{ n_investigate_agent.output.order_id }}"
      amount_usd: "{{ has(n_approval_refund.output.edited_fields.amount_usd) ? n_approval_refund.output.edited_fields.amount_usd : n_investigate_agent.output.refund_amount_usd }}"
    retry:
      max_attempts: 3
      backoff: "exponential"
      initial_interval_sec: 2
    timeout_sec: 20

edges:
  - id: "e_1"
    source: "trg_webhook_1"
    source_port: "out"
    target: "n_classify"
    target_port: "in"
  - id: "e_2"
    source: "n_classify"
    source_port: "out"
    target: "n_switch"
    target_port: "in"
  - id: "e_3"
    source: "n_switch"
    source_port: "refund"
    target: "n_investigate_agent"
    target_port: "in"
  - id: "e_4"
    source: "n_investigate_agent"
    source_port: "out"
    target: "n_approval_refund"
    target_port: "in"
  - id: "e_5"
    source: "n_approval_refund"
    source_port: "approved"
    target: "n_refund_api"
    target_port: "in"
```

## 2. Node, Agent, Crew, and Edge Contracts

### Node Categories (node.type prefix)

| Prefix | Category | Description |
|---|---|---|
| `trigger.*` | Trigger | trigger.webhook, trigger.schedule, trigger.manual, trigger.chat |
| `action.*` | Action | action.http, action.db_query, action.email, action.slack, action.code_sandbox, action.vector_query, action.sub_workflow |
| `logic.*` | Logic | logic.if_else, logic.switch, logic.merge, logic.for_each, logic.wait |
| `ai.*` | AI | ai.llm_call, ai.classifier, ai.extractor, ai.agent, ai.crew |
| `control.*` | Control | control.approval, control.error_handler |

### Bounded ai.agent and ai.crew Rules

**ai.agent:** Must declare role, goal, model, max_steps (positive integer), max_cost_usd (positive number), max_tokens_per_call, allowed_tools (each with explicit permission: "read_only" \| "write" and requires_approval: boolean), and output_schema (JSON Schema object). Any write tool requires requires_approval: true unless explicitly overridden by an admin policy (US-B14).

**ai.crew (v1 Sequential):** Must declare process: "sequential", agents (list of agent definitions), tasks (ordered list mapping each task to an agent_id, expected_output_schema, and upstream context bindings), and shared max_steps and max_cost_usd caps across the crew (US-B15). Hierarchical and parallel crew processes are rejected by the v1 validator (spec_version: "1.0").

### Approval Expiry & Escalation

`control.approval.config.on_timeout` must be one of:

- `reject` (default): routes to the `rejected`/`timed_out` path and notifies.
- `fail_run`: fails the run with `APPROVAL_REJECTED_OR_TIMED_OUT`.
- `escalate`: reassigns the request to `escalation_approvers` (roles, users, or groups), records outcome `escalated`, and starts a new expiry window.

`escalation_approvers` is required when `on_timeout: "escalate"`. An approval never auto-approves on timeout (FR-28, US-B20).

### Edges & Graph Invariants

- Every edge references valid source and target IDs and compatible output/input ports (US-B4).
- The graph of nodes and edges must be a DAG (no cycles) for execution flow; iterative loops must use explicit logic.for_each nodes with a required max_iterations cap (US-B10).
- Sub-workflow calls (action.sub_workflow) are validated against static cycles in the workflow graph and capped at runtime by max_subworkflow_depth (default 3, US-B11).

## 3. Validation Rules & Expression Contract

The Validator Service runs identically in three places: on YAML/JSON import (US-B7), before creating a new immutable workflow_version (US-B6), and in the editor canvas/inspector (US-B4).

### Schema & Spec Version Validation

- Rejects unknown spec_version values with a structured error naming the supported versions (US-B7 AC4).
- Returns a complete list of field-level validation errors rather than failing on the first error (US-B4 AC3, US-B7 AC2).

### Trigger & Reachability Checks

- Top-level workflows must have trigger defined (1 trigger); sub-workflows must have trigger: null.
- Every non-trigger node must be reachable from the trigger (or entry input for sub-workflows); unreachable nodes produce a validation warning or block activation per policy.

### Edge Type Compatibility

- Compares the target node's input port JSON Schema against the source node's declared output port schema (US-B4 AC1).
- If a source node declares dynamic/unknown output fields (additionalProperties: true with no static type), the validator emits a warning rather than a hard block (US-B4 AC2).

### CEL Expression Validation (adr/004)

- Expressions inside {{ ... }} are parsed and type-checked using CEL against available context namespaces (trigger, run, and upstream node_id.output schemas).
- Arbitrary code execution, imports, or mutating calls are rejected (US-B3 AC3).

## 4. Versioning Rules

### Immutability on Save (US-B6)

- Every saved change to a workflow increments version.number (1, 2, 3, ...), records created_at and created_by, and stores a full snapshot workflow_version row in PostgreSQL.
- Existing workflow_version records are never mutated in place.

### Run Version Pinning

- Every run records its exact workflow_version_id and version.number at creation time.
- Editing or publishing a newer version does not alter in-flight runs (US-B6 AC2).

### Replay Version Pinning (US-O4)

- Replaying a failed run from a specific node pins to the original run's workflow_version by default so historical side effects and schemas remain consistent.

### Round-Trip Serialization (US-B7)

- Exporting a workflow_version to YAML or JSON and re-importing it must preserve all semantic execution fields (trigger, nodes, edges, policies) without data loss.

## 5. Migration Policy

### When spec_version advances (for example, from "1.0" to "1.1" or "2.0"):

**Backward-Compatible Schema Evolution (MINOR, e.g., 1.0 -> 1.1):**
- New optional fields must include explicit default values or safe null handling so existing "1.0" documents validate without modification.
- Existing workflow_version rows keep their original spec_version snapshot; the engine dispatches version-aware adapters when executing older versions.

**Breaking Schema Changes (MAJOR, e.g., 1.x -> 2.0):**
- Breaking changes (such as renaming required fields or introducing hierarchical/parallel crew schemas) require a deterministic upgrader (migrate_spec(doc, target_version="2.0")).
- Historical runs stay pinned to their original workflow_version and spec_version.

**Draft & Export Migration:**
- Importing an older spec_version can either run in compatibility mode or upgrade to the latest spec_version on save, recording a migrated_from_spec_version entry in version.changelog and audit_log.

**Deprecation & Rejection:**
- Unsupported or retired spec_version strings are rejected cleanly at parse time with an actionable upgrade hint (US-B7 AC4).