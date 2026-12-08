Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `node-catalog.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

execution-model.md defines how malga-flow executes a pinned workflow_version as a durable Run using Temporal (adr/001) and PostgreSQL (adr/002). It specifies state machines for run and node_execution, DAG scheduling and parallelism, retries and error routing, durable suspend/resume (control.approval, logic.wait), idempotency keys, crash recovery, replay, and cancellation.

---

## 1. Temporal Mapping & Determinism Boundary

### Generic DAG Workflow (MalgaRunWorkflow)

One deterministic Temporal workflow definition interprets any validated workflow_version snapshot. Graph structure (nodes, edges, policies) is read from the pinned workflow_version record—never mutated mid-run (US-B6).

### Strict Determinism in Workflow Code

MalgaRunWorkflow only coordinates graph traversal, timers, signals, budget/step counters, and activity/child-workflow dispatch. It never calls external APIs, LLMs, databases, datetime.now(), random generators, or CEL evaluators directly.

### Activities for Side Effects & Computation

All CEL evaluation (adr/004), schema validation, action.* calls, ai.* agent/crew steps, and sandboxed execution (adr/003) run inside Temporal Activities with explicit timeouts, heartbeats, and retry policies.

---

## 2. Run & Node Execution State Machines

### run States

| State | Meaning | Allowed Next States |
|---|---|---|
| **queued** | Created in PostgreSQL and dispatched to Temporal; awaiting worker start. | running, cancelled, failed |
| **running** | Actively scheduling or executing nodes within policy limits. | waiting_approval, waiting_external, completed, failed, cancelled, budget_exceeded |
| **waiting_approval** | Paused at control.approval (or write-tool approval gate) without holding a worker slot (US-B19). | running, cancelled, failed |
| **waiting_external** | Paused at logic.wait (timer or signal) without holding a worker slot (US-B26). | running, cancelled, failed |
| **completed** | All reachable terminal branches finished with valid outputs. | Terminal |
| **failed** | Unhandled node/agent/sub-workflow failure after retries/error handlers exhausted. | Terminal (new run created on replay) |
| **budget_exceeded** | Stopped due to run, workflow, tenant, or agent cost/step/duration cap (US-S3). | Terminal |
| **cancelled** | Stopped by operator/API request (US-O1); in-flight nodes settle before finalization. | Terminal |

### node_execution States

Each node activation within a run creates a tracked node_execution record:

| State Transition | Description |
|---|---|
| `pending` -> `queued` -> `running` -> (`waiting` if approval/wait) -> `succeeded` | Normal successful execution. |
| `pending` -> `queued` -> `running` -> `failed` | Execution failed after retries exhausted or non-retryable error. |
| If an error handler catches a failure (US-B12), the failing node_execution records `failed` (with error details) and the downstream control.error_handler node_execution runs to `succeeded` or `failed`. |
| `skipped` | Branch was not evaluated (e.g., logic.if_else false branch, logic.switch no case matched). |
| `cancelled` | Node execution was cancelled via US-O1. |

`waiting` is a durable suspension for `control.approval` or `logic.wait`; `waiting_reason` is `approval` or `external`. No worker thread is held while a node_execution is in `waiting`.

---

## 3. DAG Scheduling, Parallelism, Loops & Sub-Workflows

### Trigger & Root Activation

Starting from trigger (or entry input for trigger: null sub-workflows), the scheduler evaluates outgoing edges whose port matches the emitted output port and whose CEL condition (if present) evaluates to true.

### Parallel Branches (US-B9)

When multiple downstream nodes become eligible simultaneously, MalgaRunWorkflow schedules their activities concurrently. A logic.merge node waits for incoming branches according to mode (wait_all or wait_any) and combines payloads per combine_strategy.

### Bounded Loops (US-B10)

logic.for_each checks that input is a list and len(items) <= max_iterations before fan-out.

- **fail_fast**: The first item error halts remaining items and fails the loop.
- **continue_and_collect_errors**: All items complete and { results, errors } is returned in input order.

### Sub-Workflows (US-B11)

action.sub_workflow starts a linked child run (enforcing static cycle checks at save time and runtime depth <= max_subworkflow_depth, default 3), propagates remaining budget/step limits when inherit_budget: true, and awaits child completion.

---

## 4. Retries, Budgets, Error Handlers & Idempotency

### Per-Node Retries & Backoff (US-B12)

Retryable errors (TRANSIENT_NETWORK_ERROR, PROVIDER_ERROR, OUTPUT_VALIDATION_ERROR) retry up to node.retry.max_attempts using fixed or exponential backoff (initial_interval_sec). Non-retryable errors (EXPRESSION_ERROR, INPUT_VALIDATION_ERROR, PERMISSION_OR_AUTH_ERROR, SANDBOX_VIOLATION) do not retry.

### Model Fallback (US-B17)

On ai.* nodes, if the primary model fails after configured retries/timeout, the gateway/activity invokes fallback_model and records the fallback reason in the trace.

### Budget Enforcement (US-S3)

Before each model/agent call, the runtime checks worst-case cost (estimated_input_tokens + max_tokens priced at model rate) against remaining run, workflow, and tenant budgets. After completion, actual token cost is recorded; if exceeded, the run stops at the next step boundary with budget_exceeded.

### Idempotency Keys (US-B12, US-S2)

Every node with side_effect_level == "write" derives a deterministic idempotency_key (via build_idempotency_key or idempotency_key_expr, default run_id:node_id:attempt_or_scope matching node-spec.md §4, where scope is item_index for loops or another caller-defined scope) and forwards it to downstream APIs/workers so retries, crash recovery, and replays do not duplicate side effects.

---

## 5. Suspend/Resume, Crash Recovery, Replay & Cancellation

### Durable Suspend & Resume (US-B19, US-B20, US-B26)

control.approval and logic.wait register a Temporal timer (for expiry/duration) and wait on a Temporal signal/update. No worker thread stays blocked while waiting.

- On approval signal, optional editable_fields changes are schema-validated, both original and edited values are persisted with an audit_log entry, and the run resumes on the approved port.
- On rejection, timeout, or escalation, it routes to rejected/timed_out, reassigns to `escalation_approvers`, or fails per `on_timeout` (FR-28, US-B20).

### Crash Recovery (US-S2)

Because Temporal persists workflow event history and malga-flow persists each completed node_execution output in PostgreSQL, killing a worker mid-run allows another worker to pick up pending activities and resume from the last completed node without re-executing completed side-effect nodes.

### Replay from a Failed Node (US-O4)

Replaying from target_node_id on a failed run creates a new run linked via parent_run_id / replayed_from_run_id, pinned to the original run's workflow_version. Completed upstream node_execution outputs are copied/reused without re-running upstream side-effect nodes, and execution starts at target_node_id.

### Cancellation (US-O1)

Cancelling a run transitions it toward cancelled, prevents new nodes from starting, sends cancellation to in-flight activities so they finish or time out cleanly with recorded state, closes pending approval_request records, and writes an immutable audit_log entry with the acting user ID.

---

## Revision Notes (v0.1)

- Initial execution-model.md draft covering Temporal mapping & determinism boundary, run & node execution state machines, DAG scheduling/parallelism/loops/sub-workflows, retries/budgets/error handlers & idempotency, and suspend/resume/crash recovery/replay/cancellation.
- All state transitions and error codes map to product.md FRs (FR-6, FR-11, FR-12, FR-13, FR-17, FR-19, FR-20, FR-26, FR-27, FR-28, FR-31, FR-36, FR-43) and user-stories.md stories (US-B6, US-S2, US-B12, US-B19, US-B20, US-B26, US-O1, US-O4).
- Run states (queued/running/waiting_approval/waiting_external/completed/failed/budget_exceeded/cancelled) implement US-B6 version pinning and US-O1 cancellation.
- node_execution states (pending/queued/running/waiting/succeeded/failed/skipped/cancelled) with error handler routing implement US-B12 retry/error handler semantics; `waiting` uses `waiting_reason` (`approval` or `external`).
- DAG scheduling rules (parallel branches, bounded loops, sub-workflows) implement US-B9, US-B10, US-B11 from product.md section 8.1 and user-stories.md epics 2 and 3.
- Budget enforcement (US-S3) pre-flight/check post-call semantics implement FR-43.
- Idempotency keys (US-B12, US-S2) derive from build_idempotency_key / idempotency_key_expr as defined in node-spec.md Section 4.
- Durable suspend/resume (US-B19, US-B20, US-B26) implements control.approval and logic.wait Temporal timer/signal pattern, including `on_timeout` behavior (`reject`, `fail_run`, `escalate`).
- Crash recovery (US-S2) leverages Temporal event history + PostgreSQL node_execution persistence.
- Replay from failed node (US-O4) pins to original workflow_version and reuses completed upstream outputs.
- Cancellation (US-O1) transitions run toward cancelled, settles in-flight nodes, closes approval records, and writes audit_log entry.