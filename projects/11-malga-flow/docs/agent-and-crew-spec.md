Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

agent-and-crew-spec.md defines the canonical schema, execution semantics, delegation rules, limits, and memory boundaries for ai.agent and ai.crew nodes in malga-flow (US-B13–US-B18, US-B22, US-B23, US-S3). It applies before implementing the M2 agent/crew runtime while aligning v1 scope (spec_version: "1.0") with post-v1 extensions.

---

## 1. Agent Specification (ai.agent)

An ai.agent node is a bounded reasoning step inside a run (glossary.md). Unlike unbounded autonomous loops, an agent operates strictly within its node step count, timeout, token/cost budget, tool permission set, and declared output_schema.

### Required & Optional Fields

| Field | Type | Required v1 (1.0) / Scope | Description |
|---|---|---|---|
| `role` | string | Yes v1 (P0) | Concise persona/specialty defining what the agent does (e.g., "Order Support Investigator"). |
| `goal` | string | Yes v1 (P0) | Specific objective the agent must complete to produce a valid output. |
| `backstory` | string | No (optional, P0) | Optional domain instructions or style guidance; never overrides safety or tool permission policies. |
| `model` | string | Yes v1 (P0) | Primary model identifier routed through the internal LLM Gateway. |
| `fallback_model` | string | No (optional, P0) | Backup model used after primary retries/timeout fail (US-B17). |
| `max_steps` | integer | Yes v1 (P0) | Maximum reasoning/tool iterations (>= 1). Reaching this cap stops the loop cleanly. |
| `max_cost_usd` | number | Yes v1 (P0) | Hard per-node spend cap in USD (> 0), subject to run/workflow/tenant limits (US-S3). |
| `max_tokens_per_call` | integer | Yes v1 (P0) | Output token cap (max_tokens) passed on every model call for bounded worst-case cost math (US-S3). |
| `timeout_sec` | integer | No (optional, P0) | Wall-clock limit for the entire agent node execution (execution-model.md). |
| `allowed_tools` | array\<ToolRef\> | Yes v1 (P0) | Explicit allowlist of tools the agent may invoke (minItems: 0). |
| `output_schema` | object | Yes v1 (P0) | JSON Schema validated against the agent's final response before emitting on port out. |
| `pii_redaction` | object | No (optional, P1, M5) | Pattern-based redaction rules (email, phone, card_number, etc.) applied before LLM calls (US-B18). |
| `memory` | object | No (optional); per-run working state is P0 via durable run state, cross-run is post-v1 | Scoped working/short-term state per run; cross-run workflow memory is deferred to v1.3 (roadmap.md). |

### Agent Loop & Tool Execution Rules

**Bounded Loop:** Each iteration builds the model prompt from role, goal, backstory (if set), resolved node inputs, prior steps within the current node_execution, and available tool schemas—respecting max_steps and remaining max_cost_usd.

**Tool Schema & Permission Check (US-B14):** Before executing a tool call, the runtime validates arguments against the tool's input_schema, verifies permission ("read_only" or "write"), and enforces requires_approval. Any write tool requires requires_approval: true unless explicitly permitted by admin policy.

**Untrusted Content Isolation (US-B16):** Tool outputs and retrieved text (action.vector_query or retrieval tools) are wrapped as untrusted data and cannot alter system instructions, tool permissions, or budget caps.

**Final Schema Validation (US-B13 AC3):** When the agent emits a final answer, it is validated against output_schema. Invalid outputs trigger schema-repair retries within max_steps and node.retry; if still invalid, the node fails with OUTPUT_VALIDATION_ERROR and routes to error_handler or fails the run.

---

## 2. Crew Specification (ai.crew) & Processes

An ai.crew node coordinates multiple specialist agents across ordered tasks under a shared step and cost budget (US-B15).

### Crew Fields

| Field | Type | Required v1 (1.0) / Status | Description |
|---|---|---|---|
| `process` | string | Yes v1 (1.0) | `"sequential"` (v1 default and only supported mode in spec_version: "1.0"). |
| `agents` | array | Yes v1 (P0) | List of agent definitions (id, role, goal, backstory, model, fallback_model, max_tokens_per_call, allowed_tools). |
| `tasks` | array | Yes v1 (P0) | Ordered list of tasks (id, agent_id, description, context_from_tasks, expected_output_schema). |
| `max_steps` | integer | Yes v1 (P0) | Shared maximum total steps across all agents and tasks in the crew (>= 1). |
| `max_cost_usd` | number | Yes v1 (P0) | Shared hard spend ceiling across the entire crew execution (> 0). |

### Crew Process Modes

| Process Mode | v1 (1.0) Status | Execution & Context Flow | Budget & Trace Behavior |
|---|---|---|---|
| **sequential** | Supported (P0, M2) | Tasks run one after another in declared order. Each task receives its assigned agent's role/goal, static task instructions, and validated outputs from prior/referenced tasks (context_from_tasks). | Shares one max_steps counter and one max_cost_usd budget across all tasks; every agent step and tool call is traced under the crew node_execution. |
| **hierarchical** | Post-v1 (v1.2) | A manager/coordinator agent decomposes work, assigns tasks to specialist worker agents, and reviews intermediate outputs before synthesizing the final result. Manager + worker steps draw from the same crew max_steps and max_cost_usd envelope; delegation tree is recorded in the trace. |
| **parallel** | Post-v1 (v1.2) | Independent tasks assigned to distinct agents execute concurrently, then converge into a synthesis/merge step before emitting the crew output. Concurrent branches share one crew max_cost_usd pool with atomic budget checks (US-S3) to prevent race-condition overspend. |

---

## 3. Delegation Rules (v1 vs. Post-v1)

### v1 (1.0) Rule — No Dynamic Peer Delegation

In v1, an ai.agent executes only its declared allowed_tools and returns its result directly to the caller (node or ai.crew sequential runner). Agents cannot dynamically spawn arbitrary sub-agents or rewire graph edges at runtime.

### Crew Task Handoff in v1

Task-to-task handoff in sequential crews is deterministic: task N+1 receives task N's validated output as structured context, rather than an agent negotiating delegation freely.

### Post-v1 (v1.2) Hierarchical Delegation Guardrails

When process: "hierarchical" is enabled:

- Only designated manager roles may delegate to explicitly listed worker agents (allowed_workers).
- max_delegation_depth (default 2) prevents recursive agent-to-agent loops.
- Every delegated task inherits remaining crew step and cost budget and is subject to the same tool permission and approval gates (US-B14, US-B19).

---

## 4. Limits, Budgets & Traceability

### Layered Limits (US-D1, US-S3)

Every agent or crew call is bounded by four layers—whichever limit is lowest wins:

- **Per-call max_tokens_per_call**: Prevents unbounded single-response token bills.
- **Per-node/crew max_steps and max_cost_usd**: Hard caps on steps and spend.
- **Parent workflow / run limits**: (max_steps, max_duration_sec, max_cost_usd), including inherited limits in action.sub_workflow (US-B11).
- **Tenant/platform budgets and concurrency caps**: (US-D1, US-D5).

### Pre-Flight & Post-Call Accounting (US-S3)

- **Pre-Flight**: Before each LLM call, the runtime estimates worst-case cost (input_tokens + max_tokens_per_call at model pricing) against remaining budget. The call does not start if it doesn't fit.
- **Post-Call**: Actual token usage and USD cost are recorded in the trace and budget ledger; exceeding the cap stops execution at the next step boundary with budget_exceeded.

### Full Traceability (US-O3, US-B17)

Every agent step and crew task records:

- Prompt (after PII redaction if enabled)
- Selected model (primary vs. fallback_model and fallback reason)
- Tool name
- Validated tool arguments
- Tool result summary
- Token counts
- Cost
- Latency

Raw credentials and unredacted secrets are strictly excluded.

---

## 5. Memory Model & Scope Boundaries

| Memory Layer | Scope | v1 (1.0) Support | Storage & Lifecycle |
|---|---|---|---|
| **In-Step / Scratchpad Context** | Single ai.agent or ai.crew execution | Yes (P0, M2) | Held within the active node_execution / Temporal activity state; discarded when the node finishes (persisted only in trace/output). |
| **Run-Scoped Working State** | Single run across nodes | Yes (P0, M2) | Passed via explicit node outputs and {{ node.output.* }} expressions; immutable per completed node_execution for crash recovery and replay (US-S2, US-O4). |
| **Cross-Run Workflow Memory** | Across multiple runs of a workflow | Post-v1 (v1.3) Deferred to v1.3 (roadmap.md Section 7). When introduced, must be explicitly scoped by tenant_id and workflow_id, inspectable, and TTL/retention-controlled. |

---

## Revision Notes (v0.1)

- Initial agent-and-crew-spec.md draft covering Agent Specification (ai.agent) with required/optional fields, loop & tool execution rules, schema validation, untrusted content isolation; Crew Specification (ai.crew) with fields, process modes (sequential/hierarchical/parallel), task handoff rules; Delegation Rules (v1 vs. post-v1); Limits, Budgets & Traceability (layered limits, pre-flight/post-call accounting, full traceability); Memory Model & Scope Boundaries (in-step/scratchpad, run-scoped, cross-run deferred to v1.3).
- All field requirements and priorities map to product.md FRs (FR-19, FR-20, FR-21, FR-22, FR-23, FR-24, FR-25, FR-26) and user-stories.md stories (US-B13, US-B14, US-B15, US-B16, US-B17, US-B18, US-B22, US-B23, US-S3).
- Agent loop rules implement bounded step/cost limits; tool permission and approval gates implement US-B14; untrusted content isolation implements US-B16; final schema validation implements US-B13 AC3.
- Crew process modes (sequential/hierarchical/parallel) align with roadmap.md M2 scope and post-v1 v1.2 plans; v1 defaults to sequential only.
- Delegation rules distinguish v1 (no dynamic peer delegation) from post-v1 (hierarchical with guardrails: designated managers, allowed_workers, max_delegation_depth default 2).
- Layered limits (US-D1, US-S3) ensure per-call, per-node, per-workflow, and tenant/platform caps; pre-flight/check post-call accounting (US-S3) implements FR-43's bounded overshoot guarantee.
- Full traceability (US-O3, US-B17) records prompt (after PII redaction), model selected, tool name/arguments/results, token counts, cost, latency; raw credentials and unredacted secrets excluded.
- Memory model boundaries (in-step/scratchpad, run-scoped working state as P0 per FR-25/US-B31, cross-run deferred to v1.3) match product.md non-goals and roadmap.md v1.3 timeline.

---

## Cross-Reference Index

| Topic | Referenced In |
|---|---|
| Agent required fields (role, goal, model, max_steps, max_cost_usd, max_tokens_per_call, allowed_tools, output_schema) | product.md FR-19, FR-20, FR-21, FR-22; user-stories.md US-B13, US-B14; execution-model.md |
| Crew process modes (sequential/hierarchical/parallel) | product.md FR-20; roadmap.md M2/M3/M5; user-stories.md US-B15 |
| Layered limits (per-call, per-node, per-workflow, tenant) | product.md FR-43, FR-44; user-stories.md US-D1, US-D5; execution-model.md US-S3 |
| PII redaction (pattern-based, configurable per node) | product.md FR-26; user-stories.md US-B18; execution-model.md |
| Model fallback (primary → fallback on timeout/outage) | product.md FR-24; user-stories.md US-B17; execution-model.md |
| Schema validation of agent output | product.md FR-13 AC3, FR-22; user-stories.md US-B13 AC3; execution-model.md |
| Error categories for agents (BUDGET_EXCEEDED, PROVIDER_ERROR, OUTPUT_VALIDATION_ERROR, SANDBOX_VIOLATION) | product.md error taxonomy; user-stories.md; execution-model.md |
| Memory model (in-step, run-scoped, cross-run deferred) | product.md non-goals; roadmap.md Section 7; user-stories.md |
| Tool permission & approval enforcement (requires_approval, read_only/write) | product.md FR-21, FR-27, FR-28, FR-32; user-stories.md US-B14, US-A1–US-A4; execution-model.md |
| Hierarchical/parallel crew processes (post-v1) | product.md non-goals Section 4; roadmap.md Section 7 (v1.2/v1.3); user-stories.md out-of-scope |