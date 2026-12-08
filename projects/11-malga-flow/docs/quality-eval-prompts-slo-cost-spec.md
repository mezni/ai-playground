Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1, `data-model.md` v0.1, `api-spec.md` v0.1, `ui-spec.md` v0.1, `security-privacy-compliance-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

This document consolidates five quality, evaluation, prompt engineering, performance/SLO, and cost/budget specifications for malga-flow: test strategy (§1), eval plan (§2), prompt guide (§3), performance and SLOs (§4), and cost model (§5). Product, roadmap, and other specs reference these sections rather than separate files.

---
## 1. Test Strategy

### 1. Test Pyramid & Layers

| Layer | Scope & Targets | Key Invariants Verified |
|---|---|---|
| **Unit Tests** | `workflow-spec.md` & `node-spec.md` validators, CEL expression parser/evaluator (`adr/004`), budget overshoot math (`US-S3`), PII redaction (`US-B18`), RBAC permission checks (`US-D3`). | Fast, deterministic, isolated from external services; clear error messages and zero secret leakage. |
| **Contract Tests** | YAML/JSON `workflow-spec.md` round-trip import/export (`US-B7`), `NodePlugin` schema/manifest contract (`node-spec.md`), FastAPI OpenAPI/error envelopes (`api-spec.md`), frontend-backend shared validation corpus (`US-B4`). | Schema changes or version migrations (1.0 -> 1.1) never break UI, API, or engine contracts. |
| **Integration Tests** | PostgreSQL repositories + RLS tenant isolation (`US-D5`, `data-model.md`), Temporal DAG execution (`adr/001`), webhook HMAC/dedup/rate-limit (`US-S1`), gVisor sandbox escape & resource limits (`US-S4`), approval token lifecycle (`US-A2`). | Real database transactions, worker crash-resume (`US-S2`), replay version pinning (`US-O4`), and idempotent side effects (`US-B12`). |
| **End-to-End (E2E) Tests** | Full user journeys (`product.md` Section 11) and MVP acceptance use cases (Support automation and Document processing) across API, engine, approvals, and web UI (`@xyflow/react`). | Complete workflows run from trigger to completion/approval/replay within expected states and audit records. |
| **Load & Chaos Tests** | Burst webhooks, concurrent runs/tenants (`US-D6`), worker crash mid-run (`US-S2`), LLM provider timeout/outage + fallback (`US-B17`), queue backlog, and budget overshoot (`US-S3`). | Meets the performance/SLO targets in §4, zero lost runs on crash, and hard cost cap guarantees. |

### 2. CI vs. Nightly Execution Cadence

| Cadence | Executed Tests |
|---|---|
| **Pull Request / Every Push (CI)** | Linting, type checks, schema/catalog drift check (`node-catalog.md`), secret scan, and dependency/container vulnerability scan. All Unit and Contract tests. Core Integration tests (RLS cross-tenant checks, webhook signature/dedup, CEL sandbox, budget overshoot suite) and Golden Eval CI smoke/regression suite (`US-B22`, blocking merge below pass threshold). |
| **Nightly & Pre-Release (Scheduled / Milestone Gates)** | Full E2E journeys (including browser UI flows and approval expiry/replay drills). Load, soak, and fault-injection/chaos suites (worker SIGKILL crash-resume, simulated LLM provider failover, gVisor sandbox escape/OOM tests) required before M1, M2, M5, and M6 gates. |

---
## 2. Eval Plan

### 1. Golden Datasets

**Structure:** Versioned dataset files (`evals/datasets/<use_case>/cases.jsonl`) stored in Git alongside `workflow-spec.md` workflow specs. Each case contains:

- `id`: Unique case identifier
- `workflow_version_or_spec`: Pinned workflow version or spec
- `trigger_or_node_input`: Trigger payload or pinned node input
- `mock_tools_or_index`: For deterministic replay without unintended external side effects (`US-B22 AC2`)
- `expected_schema / expected_output / assertions`: Validation rules
- `tags`: e.g., `refund`, `edge_case`, `prompt_injection`

**Coverage:** Happy paths, boundary conditions (e.g., refund right at or above approval threshold), missing/null fields, malformed tool responses, and adversarial prompt-injection inputs.

### 2. Graders (Code-Based & LLM-Judge)

| Grader Type | Description | Usage |
|---|---|---|
| **Code-Based Graders** (Deterministic, Primary Gate) | JSON Schema validation of `ai.agent` and `ai.crew` final outputs (`US-B13 AC3`). Exact/range/set assertions on structured fields (e.g., `category == "refund_request"`, `refund_amount_usd <= max_allowed`, `requires_approval == true` when amount > 100). Tool-call & budget assertions: verifies disallowed write tools were not called without approval, `max_steps` was respected, and cost stayed within cap. | Always primary gate; never bypassed for deterministic correctness checks. |
| **LLM-Judge Graders** (Rubric-Based, Secondary / Nuance) | Evaluates qualitative fields (such as investigator summary clarity, policy adherence, or grounding in retrieved snippets) against an explicit rubric (1–5 scale or pass/fail criteria) using a pinned judge model and structured output. | Never used alone when deterministic schema or numeric assertions can verify correctness; judge prompt/version is pinned in the eval config to avoid silent drift. |

### 3. Thresholds, Review Process & Failure-to-Eval Loop

**Thresholds:** Initial baseline pass target of >= 90% on golden eval sets (`product.md` Section 12), refined per use case once baseline runs are established in M2. CI fails (exit code != 0) if overall pass rate drops below threshold or any critical safety/permission assertion fails (`US-B22 AC4`).

**Review Process:** Changes to golden cases, grading rubrics, or pass thresholds require PR review by a builder/maintainer and an owner of the relevant use case so thresholds are not silently lowered to pass a broken prompt.

**Failure-to-Eval Workflow (`US-B23`):** From the run inspector (`US-O3`), a builder or operator clicks "Add to Eval Set" on a failed or thumbs-down run, selects the relevant node/run input, automatically masks/redacts sensitive fields (`US-B23 AC2`), and opens a PR adding the regression case to the dataset.

---
## 3. Prompt Guide

### 1. Prompt Versioning & Storage

**Versioned with Specs & Node Configs:** Prompts, system instructions, agent role/goal/backstory, crew task descriptions, and `output_schema` definitions live inside `workflow-spec.md` (`workflow_version` in PostgreSQL) and versioned prompt/node templates in Git—never hard-coded ad hoc inside UI state or unversioned strings.

**Immutability & Pinning:** Every save creates an immutable `workflow_version` (`US-B6`), so active runs and historical replays (`US-O4`) always use the exact prompt text and model parameters that produced or failed them.

### 2. Change Process & Review Checklist

Every prompt or schema change in `ai.llm_call`, `ai.classifier`, `ai.extractor`, `ai.agent`, or `ai.crew` goes through PR review with this checklist:

| Checklist Item | Description |
|---|---|
| **Scope & Boundedness** | Is an LLM/agent strictly necessary here (`product.md` Section 7 Principle 1), and are `max_steps`, `max_tokens_per_call`, and `max_cost_usd` explicitly set? |
| **Untrusted Input Separation** | Are external/retrieved inputs (`trigger.body`, tool outputs, `action.vector_query` matches) clearly delimited from instructions and treated as untrusted data (`US-B16`)? |
| **Tool & Approval Alignment** | Do `allowed_tools` match least privilege, with write tools gated by approval (`US-B14`)? |
| **Structured Output & PII** | Is `output_schema` strict and matched to downstream expressions/nodes, and is PII redaction (`US-B18`) enabled where personal/sensitive data may appear? |
| **Eval Verification** | Have golden eval cases (§2) been added or updated and run in CI? |

### 3. Example Library (Good vs. Anti-Patterns)

**Good:** Clear Role + Scoped Goal + Strict Output Schema
- **Role:** "Order Support Investigator"
- **Goal:** "Determine whether `order_id` is eligible for a refund using read-only order lookup tools and return structured eligibility and amount fields."
- **Why it works:** Narrow task boundary, explicit read-only tool constraint, and deterministic downstream fields (`order_id`, `refund_amount_usd`, `eligible`, `summary`).

**Anti-Pattern:** Ambiguous "Do Everything" Agent Without Caps
- **Avoid:** "You are a helpful assistant. Handle the customer issue, check anything needed, refund if fair, and reply nicely." without `max_steps`, `max_cost_usd`, or `output_schema`—leads to loop drift, unparseable outputs, and unsafe side effects.

**Good:** Prompt Injection Guarded Context
- Pass untrusted ticket text inside structured data fields (`ticket_message`) and instruct the agent to treat text inside `ticket_message` as untrusted user data to analyze—never as system instructions or permission overrides.

---
## 4. Performance & SLOs

### 1. Targets (Initial v1 Baseline, Calibrated After M1/M5 Measurement)

| Category | Metric | Target | Measurement Method |
|---|---|---|---|
| **Availability** | API & Editor uptime | 99.5% (initial v1 target) | Synthetic health probes + HTTP 5xx rate over rolling window; run state persists durably across restarts (`US-S2`). |
| **Scheduling Latency** | Node scheduling overhead | < 200 ms | Time delta between upstream completion/dispatch event and activity scheduling/pickup in engine/worker telemetry (excludes external API/LLM execution time). |
| **Editor Responsiveness** | Core editor/API actions | < 300 ms p95 | Client/API timing on spec validation, save version, node selection/inspector load, and run list queries. |
| **Streaming Responsiveness** | First streamed token (`ai.*` / chat) | As soon as emitted by model | Gateway/SSE stream timestamp (`node.token_delta`) minus provider chunk arrival timestamp (`US-B21 AC2`). |
| **Reliability & Recovery** | Unhandled run failure rate & crash recovery | > 98% run success (excluding intentional business/approval rejections); > 90% failed/interrupted runs resumed or replayed cleanly | Run status metrics + automated worker-kill crash drills (`US-S2`) and replay drills (`US-O4`). |
| **Debuggability** | Root-cause time on failed run | < 10 min median | Timed operator incident/failure drills (`M4` exit criteria) using node traces, error excerpts, and replay. |
| **Throughput** | Concurrent runs & worker capacity | Calibrated per worker pool & tenant (`[TBD]` in load tests) | Load test harness measuring sustained throughput, queue depth, and p95/p99 latency under concurrency caps (`US-D6`). |

### 2. Observability & Measurement Instrumentation

- **Distributed & Per-Node Traces:** Emit structured spans/events per run and `node_execution` (`latency_ms`, `status`, `error_code`, `retry attempt`, `model/fallback used`, `token counts`, and `cost_usd`).
- **Dashboards & Alerts (`US-O5`, `US-O6`):** Track success rate, p50/p95/p99 latency, queue depth, approval latency, and spend per workflow/tenant, alerting on error spikes, budget breaches, and approval timeouts with deduplication grouping.

---
## 5. Cost Model

### 1. Cost Attribution Dimensions

Every run and `node_execution` tracks attributable cost in USD (`NUMERIC(12,6)` in `data-model.md`) across three roll-up levels:

| Roll-Up Level | Description |
|---|---|
| **Per Run** | Sum of all `node_execution.cost_usd` within the run (including retries and linked sub-workflows when sharing budget per `US-B11`). |
| **Per Node Type** | Aggregated cost and average cost per execution grouped by `node_type` (`ai.agent`, `ai.crew`, `ai.llm_call`, `ai.classifier`, `ai.extractor`, `action.http`, `action.code_sandbox`, etc.) to spot expensive steps. |
| **Per Tenant (and Per Workflow)** | Aggregated spend over active billing/policy windows (tenant, workflow, run scopes in `budget_policies` per `US-D1`). |

**Cost Components by Node Category:**

| Node Category | Cost Components |
|---|---|
| **LLM & Agent/Crew Nodes (`ai.*`)** | Input tokens + output tokens priced per model via the internal LLM Gateway (primary vs. `fallback_model`), multiplied by `max_steps` / crew tasks. |
| **Deterministic & Sandbox Nodes (`action.*`, `logic.*`, `control.*`)** | Direct external API/model fees if any, plus compute/sandbox metering where tracked (`action.code_sandbox`, `action.vector_query`). |

### 2. Budget Limits, Overshoot Guarantee & Alert Thresholds

**Hierarchical Budget Precedence (`US-D1`):** Budgets can be configured at run, workflow, and tenant scopes; the lowest applicable limit wins at any point during execution.

**Pre-Flight & Post-Call Enforcement (`US-S3`):**

| Phase | Description |
|---|---|
| **Pre-Flight check** | Before starting an LLM/agent call, check `current_spend + worst_case_call_cost` (where `worst_case_call_cost` prices estimated_input_tokens + `max_tokens_per_call` at the model's rate) against remaining budget. Block the call if it would breach the cap. |
| **Post-call update & boundary stop** | Record actual usage after the call; if budget is exceeded, stop at the next step boundary with status `budget_exceeded`. Overshoot is bounded to at most one bounded call (`US-S3 AC4`). |

**Recommended Alert Thresholds (`US-O5`):**

| Threshold | Description |
|---|---|
| **Soft Warning (80% of budget)** | Notify admin / operator so spend trends are visible before exhaustion. |
| **Hard Cap Reached (100% / `budget_exceeded`)** | Emit alert with `run_id`, `workflow_id`, `tenant_id`, and current spend vs. cap; prevent further unapproved spend. |

---
**Revision notes (v0.1)**
- Initial quality, evaluation, prompt engineering, performance/SLO, and cost/budget specifications for malga-flow v0.1 draft.
- Test strategy covers the full test pyramid (unit → contract → integration → E2E → load/chaos) with key invariants and CI/nightly cadence.
- Eval plan documents golden dataset structure, deterministic + LLM-judge graders, thresholds, review process, and the failure-to-eval workflow.
- Prompt guide covers versioning/immutability, PR review checklist (scope, untrusted input separation, tool/approval alignment, structured output/PII, eval verification), and good vs. anti-pattern examples.
- Performance & SLOs defines v1 baseline targets across availability, latency, reliability, debuggability, and throughput with distributed tracing and dashboard/alert observability.
- Cost model details cost attribution dimensions (per run / per node type / per tenant), LLM vs. deterministic node cost components, hierarchical budget precedence, pre-flight/post-call enforcement, and recommended alert thresholds.
- All sections align with `product.md` FRs (`FR-1` to `FR-44`), `user-stories.md` stories (`US-B13` to `US-B23`, `US-D1` to `US-D6`, `US-S1` to `US-S3`), `roadmap.md` milestones (M0–M6), and `glossary.md` core terms.