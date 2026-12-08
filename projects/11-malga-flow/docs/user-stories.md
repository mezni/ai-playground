Status: Draft v0.2 | Based on: `product.md` v0.2 | Owner: [TBD] | Last reviewed: 2026-12-04
All FR numbers refer to `product.md` v0.2 (FR-1 to FR-44) and were checked against it.
Each story links to the functional requirements (FR) it satisfies, a priority (P0 must have for MVP, P1 should have) and a target milestone (M0 to M6, see product.md section 16).

---

## How to read this document

**Format:** *As a [persona], I want [capability], so that [benefit].* Followed by acceptance criteria (AC) written as testable statements.

**Personas** (from product.md section 5)

| Code | Persona | Role in v1 |
|---|---|---|
| **B** | Builder | Technical user who designs workflows |
| **O** | Operator | Runs and monitors workflows in production |
| **A** | Approver | Decides on risky actions |
| **D** | Admin | Manages access, credentials, budgets |
| **S** | System | Platform behavior no single user triggers (security, reliability) |

**Story ID:** `US-<persona><number>`, for example `US-B3`.

**Definition of done (applies to every story)**
- Acceptance criteria pass in automated tests (unit, integration or e2e as appropriate).
- Behavior is traced and logged; no secrets appear in logs.
- Failure states have clear user-facing messages.
- Relevant docs are updated (generated docs regenerated).
- Where the story touches agent behavior, golden eval cases exist and pass.

---

## Epic 1: Authoring workflows (Builder)

### US-B1: Create a workflow on the canvas
**As a** builder, **I want** to create a workflow by dragging nodes onto a canvas and connecting them, **so that** I can design a process visually.
- AC1: I can create, rename, duplicate and delete a workflow.
- AC2: I can add nodes from a palette grouped by type (trigger, action, logic, AI, control) and connect them with edges.
- AC3: A draft or sub-workflow may be saved without a trigger (a sub-workflow declares an input in its place); activating or scheduling a workflow requires exactly one trigger, and activation without one shows a clear error.
- AC4: The canvas supports undo and redo, and keyboard navigation for core actions.

*FR-1, FR-2 | P0 | M3*

### US-B2: Configure a node with a generated form
**As a** builder, **I want** each node's settings shown as a form generated from its schema, **so that** I never need custom UI or guesswork to configure it.
- AC1: Selecting a node opens an inspector with fields, types, defaults and inline validation.
- AC2: Required fields are marked, and invalid values block saving with a message naming the field.
- AC3: A newly registered node type appears in the palette and inspector with no frontend code changes or rebuild. Node packages are loaded at backend start in production and hot-reload in development.

*FR-3 | P0 | M3*

### US-B3: Map data between nodes with expressions
**As a** builder, **I want** to reference upstream outputs with `{{ node.field }}` expressions, **so that** I can pass data between steps.
- AC1: The editor autocompletes fields from the declared output schema of upstream nodes.
- AC2: An expression error fails that node with a message naming the expression and the data it saw.
- AC3: The expression language (specified in `expression-language.md`) allows only field access, comparisons, boolean logic, and a documented list of string, array, number and date helpers. No loops, assignment, imports, network or file access.
- AC4: Referencing a missing optional field or a `null` value yields `null`; passing `null` to a helper that needs a value fails the node with a message naming the expression. A `default(value, fallback)` helper is available.

*FR-6 | P0 | M1 (engine), M3 (autocomplete)*

### US-B4: Get immediate feedback on invalid connections
**As a** builder, **I want** incompatible connections blocked or flagged, **so that** type mistakes surface while I design, not in production.
- AC1: Connecting two nodes whose declared schemas are incompatible is blocked with an explanation. Incompatible means the upstream output schema is not assignable to the downstream input schema under the documented JSON Schema subset rules (type mismatch, missing required property, enum that is not a subset).
- AC2: Connecting nodes whose schemas are unknown shows a warning, not a block.
- AC3: Saving a workflow with unreachable nodes or missing required inputs lists every problem.
- AC4: The editor and the backend spec validation (US-B7) use the same validator, so a workflow accepted by one is accepted by the other.

*FR-2 | P0 | M3*

### US-B5: Test a single node with sample data
**As a** builder, **I want** to run one node using pinned sample input, **so that** I can check my work step by step without running the whole workflow.
- AC1: I can pin sample input on any node and run that node alone.
- AC2: The output, logs, latency and cost of the test run are shown in the inspector.
- AC3: Side-effect nodes (for example an HTTP POST or a Slack message) run in dry-run mode by default during tests, returning their pinned or recorded sample response instead of acting. Testing such a node directly requires an explicit "allow side effects" confirmation, asked per test run and off by default.
- AC4: I can run the whole workflow with pinned inputs instead of a real trigger.

*FR-5 | P0 | M3*

### US-B6: Version my workflows
**As a** builder, **I want** every save to create an immutable version, **so that** running workflows don't change under me and I can go back.
- AC1: Each save produces a new version number with author and timestamp.
- AC2: An active run keeps executing the version it started on, even if I save a new one.
- AC3: I can see the version list, and (P1) diff two versions and roll back.

*FR-4, FR-8 | P0 (versions) / P1 (diff, rollback) | M0 to M3*

### US-B7: Export and import workflows as YAML/JSON
**As a** builder, **I want** to export and import a workflow as a file, **so that** I can review it in Git, share it, and run CI checks on it.
- AC1: Export produces a document that conforms to the versioned workflow spec.
- AC2: Importing a valid file recreates the same canvas; importing an invalid file lists every schema error.
- AC3: Editing the file and re-importing, or editing the canvas and re-exporting, round-trips without data loss.
- AC4: An unsupported `spec_version` is rejected with a clear message.

*FR-7 | P0 | M0*

---

## Epic 2: Triggers and execution (Builder, System)

### US-B8: Start a workflow from a trigger
**As a** builder, **I want** to start workflows from a webhook, a schedule, a manual button or a chat message, **so that** automation fits how work arrives.
- AC1: Each trigger type can be configured in the editor and activated or deactivated.
- AC2: A webhook has a unique URL; a schedule accepts a cron expression and a time zone.
- AC3: Every started run records which trigger started it and the trigger payload.

*FR-9 | P0 | M1*

### US-S1: Reject forged and duplicate webhooks
**As the** system, **I must** verify and deduplicate incoming webhooks, **so that** attackers and retries cannot cause unintended runs.
- AC1: Requests without a valid HMAC signature are rejected with 401 and no run is created.
- AC2: A repeated delivery id inside the replay window is acknowledged but does not start a second run.
- AC3: Requests above the per-webhook rate limit receive 429.
- AC4: Rejections are logged (without payload secrets) and counted in metrics.

*FR-18 | P0 | M1*

### US-B9: Run branches in parallel and combine results
**As a** builder, **I want** independent branches to run in parallel and merge afterwards, **so that** workflows finish faster.
- AC1: Nodes with no dependency on each other start at the same time.
- AC2: A merge node waits for all incoming branches (or the configured subset) before running.
- AC3: A failure in one branch follows that branch's error handler and does not silently drop the others.

*FR-10 | P0 | M1*

### US-B10: Loop over a list safely
**As a** builder, **I want** a for-each node with a defined failure policy and a hard limit, **so that** I can process lists without surprises.
- AC1: Results are collected into an ordered array matching the input order.
- AC2: I choose `fail_fast` or `continue_and_collect_errors`; the output includes per-item errors in the latter case.
- AC3: A max iteration count is required; exceeding it fails the node with a clear message.

*FR-16 | P0 | M1*

### US-B11: Reuse workflows as sub-workflows
**As a** builder, **I want** to call one workflow from another, **so that** I can reuse logic without copying it.
- AC1: The child run shares the parent's cost and step budget by default.
- AC2: Nesting beyond the configured maximum depth (default 3) fails with a clear message.
- AC3: Saving a workflow that would create a circular call is rejected and names the cycle.
- AC4: The child run appears linked to the parent in run history.

*FR-17 | P0 | M1*

### US-B12: Handle errors and retries
**As a** builder, **I want** per-node timeouts, retry policies and error handlers, **so that** transient failures recover and permanent ones get a defined path.
- AC1: I can set timeout, max retries and backoff (fixed or exponential) per node.
- AC2: After retries are exhausted, the configured error handler runs; with none, the run fails with the node's error.
- AC3: Nodes with side effects use idempotency keys so a retry never repeats the action.

*FR-12, FR-13 | P0 | M1*

### US-B25: Route work with if/else and switch
**As a** builder, **I want** if/else and switch nodes, **so that** a workflow can take different paths based on data.
- AC1: if/else evaluates one boolean expression and exposes `true` and `false` branches; switch evaluates one expression and exposes a branch per case plus a required `default`.
- AC2: Exactly one branch runs per evaluation; the others are marked `skipped` in the run view.
- AC3: A condition that errors, or that is not boolean in an if/else, fails the node with a message naming the expression instead of choosing a branch silently.
- AC4: Nodes downstream of a skipped branch do not run unless a merge node explicitly accepts the branch that ran.

*FR-10 and product.md 8.1 (logic nodes) | P0 | M1*

### US-B26: Pause with a wait node
**As a** builder, **I want** a wait node, **so that** a workflow can delay a step until a time or duration has passed.
- AC1: I can wait for a duration or until an absolute time (with time zone).
- AC2: Waiting does not hold a worker and survives restarts (see US-S2).
- AC3: A platform maximum wait applies and is configurable by admins; cancelling the run cancels the wait.

*FR-11, FR-14 | P0 | M1*

### US-B27: Handle failures with an error handler node
**As a** builder, **I want** error handler nodes, **so that** each failure leads to a defined outcome.
- AC1: I can attach a handler to a node or set a workflow default; it receives the error, the failed node id, its input and the attempt count.
- AC2: A handler can supply a recovered value and continue, route to an alternate path, notify someone, or fail the run with a custom message.
- AC3: An error inside a handler does not re-enter the same handler; it fails the run and is recorded.
- AC4: Handlers appear on the canvas as distinct edges.

*FR-12 | P0 | M1*

### US-B29: Connect to external systems (HTTP, database, email, Slack)
**As a** builder, **I want** action nodes for common systems, **so that** workflows can read and change data outside the platform.
- AC1: Each action node declares input and output schemas, a credential reference, and whether it has side effects.
- AC2: Side-effect nodes support idempotency keys (US-B12) and dry-run mode (US-B5).
- AC3: The HTTP node blocks requests to private and internal addresses unless allow-listed, and enforces timeouts and a response size limit.
- AC4: The database node uses parameterized queries; expression values are never concatenated into SQL.

*FR-13, FR-40, FR-41 | P0 | M1 (HTTP), M2 to M4 (others)*

### US-B30: Run custom code in a sandbox
**As a** builder, **I want** a code node, **so that** I can transform data in ways the built-in nodes don't cover.
- AC1: The code node takes typed input and returns output validated against its output schema.
- AC2: It runs inside the sandbox of US-S4: no network by default, with CPU, memory and time limits.
- AC3: Logs are captured in the run view; secrets are available only when passed through a credential reference.

*FR-41 | P0 | M5 (needs the sandbox of US-S4)*

### US-S2: Survive crashes without losing work
**As the** system, **I must** persist each node's result as it completes, **so that** a crashed worker resumes instead of restarting.
- AC1: Killing a worker mid-run, then restarting, resumes from the last completed node.
- AC2: No completed side-effect node executes twice after recovery.
- AC3: Runs that were waiting for approval or a timer survive restarts and resume correctly.

*FR-11 | P0 | M1*

### US-O1: Cancel a running workflow
**As an** operator, **I want** to cancel a run, **so that** I can stop a mistake before it causes more harm.
- AC1: Cancelling stops new nodes from starting and marks the run `cancelled`.
- AC2: Nodes already in flight finish or time out, and their results are recorded.
- AC3: Pending approvals for the run are closed.
- AC4: The cancellation is recorded in the audit log with the user's id.

*FR-14, FR-42 | P0 | M1*

---

## Epic 3: Agents and crews (Builder)

### US-B13: Add an agent with tools and limits
**As a** builder, **I want** an agent node with a role, goal, model, tools and limits, **so that** a step can reason and act within safe boundaries.
- AC1: I configure role, goal, model, tool list, step limit, cost limit and output schema.
- AC2: The agent stops when it reaches its step or cost limit and returns a clear partial result or failure.
- AC3: Its output is validated against the output schema before moving downstream; invalid output follows the node's retry and error policy.
- AC4: Tool inputs are validated against each tool's schema before the tool runs.

*FR-19, FR-21, FR-22 | P0 | M2*

### US-B14: Define tools with permissions
**As a** builder, **I want** each tool to declare schema, permission level and approval requirement, **so that** risky actions are controlled by default.
- AC1: A write tool cannot be saved without an approval requirement unless an admin has explicitly allowed it.
- AC2: A read-only tool cannot call write operations (enforced by credentials and the sandbox, not only by convention).
- AC3: The tool catalog lists every tool with its schema, permission and approval setting.

*FR-21, FR-41 | P0 | M2*

### US-B15: Run a sequential crew
**As a** builder, **I want** to group agents and tasks into a crew that runs tasks in order, **so that** a multi-step reasoning job is handled by specialists.
- AC1: I define agents (role, goal, tools) and tasks (assigned agent, expected output schema).
- AC2: Each task's output is passed as context to the next task.
- AC3: The crew shares one budget and step limit across all its agents.
- AC4: A failed task follows the crew's error policy and the failure is visible in the trace.

*FR-20 | P0 | M2*

### US-B16: Query an existing knowledge index
**As a** builder, **I want** a vector query node that reads an existing index, **so that** agents can use company knowledge without the platform ingesting it.
- AC1: I choose the index connection (by credential reference), the query, top-k and metadata filters.
- AC2: Results include source references so agents and outputs can cite them.
- AC3: Retrieved text is treated as untrusted content and cannot change the agent's permissions or tools.

*(v1 scope, product.md 8.1) | P0 | M2*

### US-B17: Fall back when a model provider fails
**As a** builder, **I want** automatic retries and a fallback model, **so that** a provider outage doesn't fail my workflow.
- AC1: I configure a primary and fallback model per node (or via a default).
- AC2: On timeout or provider error, the node retries with backoff, then uses the fallback.
- AC3: The trace shows which model answered and why the fallback was used.

*FR-24 | P0 | M2*

### US-B18: Redact PII before it reaches a model
**As a** builder, **I want** pattern-based redaction rules per node, **so that** sensitive data is not sent to the LLM provider.
- AC1: I enable redaction rules (for example email, phone, card number patterns) on an LLM or agent node.
- AC2: Redacted values are replaced with placeholders in the prompt; the trace shows the redacted prompt.
- AC3: Optionally, placeholders in the model's output are restored from the original values.

*FR-26 | P1 | M5*

### US-B28: Get structured answers from a model (LLM call, classifier, extractor)
**As a** builder, **I want** LLM, classifier and extractor nodes, **so that** a step can interpret text and return data downstream nodes can rely on.
- AC1: The LLM call node takes a model, a prompt (inline or a versioned reference), variables from expressions, and an output schema.
- AC2: The classifier returns exactly one label from a configured set; the extractor returns fields matching its schema.
- AC3: Output that fails the schema follows the node's retry policy, then its error handler (US-B12, US-B27).
- AC4: The trace shows model, prompt version, tokens and cost for every call.
- AC5: Calls respect node and run budgets (US-S3) and the fallback model (US-B17).

*FR-22, FR-23, FR-24, FR-43 | P0 | M2*

### US-B31: Keep an agent's working state within a run
**As a** builder, **I want** an agent's intermediate state kept safely for the length of a run, **so that** it can resume after a failure or an approval pause without starting over.
- AC1: Conversation turns, tool results and intermediate outputs are stored in the durable run state, not in worker memory.
- AC2: After a worker crash or an approval pause, the agent continues with its state intact (see US-S2).
- AC3: State is scoped to one run; no other run or tenant can read it, and it follows the run's retention policy.

*FR-25 | P0 | M2*

---

## Epic 4: Human approval

### US-B19: Require approval before a risky step
**As a** builder, **I want** an approval node that pauses the workflow until a person decides, **so that** high-impact actions have a human check.
- AC1: I set the approver (user, role or group), a condition for when approval is needed, and the expiry behavior.
- AC2: The run pauses without holding a worker, and resumes on approve or reject.
- AC3: The approve and reject branches are separate edges on the canvas.
- AC4: The approval request includes the context I configure (for example amount, proposed action, agent summary).

*FR-27 | P0 | M4*

### US-B20: Choose what happens when approval expires
**As a** builder, **I want** to set what happens if nobody responds, **so that** runs never hang forever.
- AC1: Options are `reject` (default, routes to the reject branch and notifies), `fail_run`, and `escalate` to another approver.
- AC2: The expiry time is configurable per node.
- AC3: An expired request can no longer be approved, and the link shows a clear "expired" message.
- AC4: An expired request is recorded as outcome `expired` (distinguishable from an explicit rejection) in the run and the audit log. An approval never auto-approves on timeout.

*FR-28 | P0 | M4*

### US-A1: See an approval request and decide quickly
**As an** approver, **I want** one place to see what needs my decision, with enough context, **so that** I can approve or reject confidently.
- AC1: The inbox lists pending requests with workflow name, requester, age and time left.
- AC2: A request shows the proposed action, key values (such as amount), the agent's reasoning summary and relevant source data.
- AC3: I can approve or reject with a note; the workflow resumes within seconds.
- AC4: Notifications reach me by the configured channel (in-app, email or Slack).

*FR-27, FR-30 | P0 | M4*

### US-A2: Approve safely from email or Slack
**As an** approver, **I want** to decide from a link or Slack action without a full login, **so that** it is fast, while staying secure.
- AC1: Links and actions use signed, single-use, short-lived tokens bound to my identity.
- AC2: If I am not logged in, I must verify my identity before the decision is accepted.
- AC3: A reused, expired or tampered token is rejected and logged.

*FR-29 | P0 | M4*

### US-A3: Correct a value before approving
**As an** approver, **I want** to edit permitted fields before approving, **so that** a small fix doesn't force a full rejection and rerun.
- AC1: Only fields the builder marked editable can be changed.
- AC2: Edits are validated against the schema; invalid edits are refused with a message.
- AC3: Both the original and edited values are stored in the audit trail.

*FR-32 | P1 | M4*

### US-A4: Have my decisions recorded
**As an** approver, **I want** a record of every decision, **so that** there is an audit trail of who approved what.
- AC1: Each decision stores approver, timestamp, decision, note, and any edits.
- AC2: The record is immutable and visible from the run and in the audit log.

*FR-31, FR-42 | P0 | M4*

---

## Epic 5: Operating workflows (Operator)

### US-O2: Browse and filter run history
**As an** operator, **I want** a searchable history of runs, **so that** I can find any execution quickly.
- AC1: I can filter by workflow, status, trigger, date range and cost range.
- AC2: Each row shows status, duration, cost and the workflow version.
- AC3: I can open a run from the list in one click.

*FR-33 | P0 | M4*

### US-O3: Inspect a run node by node
**As an** operator, **I want** to see each node's input, output, logs, latency and cost, **so that** I can find the root cause of a failure in minutes.
- AC1: The run view shows the graph with each node's status.
- AC2: Selecting a node shows its input, output, error, retry history, latency and cost; agent nodes also show prompts, tool calls and tokens.
- AC3: Secrets and credential values never appear in any displayed field.

*FR-34, FR-23 | P0 | M2 to M4*

### US-B21: Watch a run live
**As a** builder, **I want** nodes to light up as they run in the editor, **so that** I can see progress and spot problems immediately.
- AC1: Node status (queued, running, succeeded, failed, waiting) updates without refreshing the page.
- AC2: Streaming output from LLM and agent nodes appears as it is produced.
- AC3: Reconnecting after a dropped connection catches up to the current state.

*FR-35 | P0 | M3*

### US-O4: Replay from a failed node
**As an** operator, **I want** to replay a failed run from the failing node, **so that** I don't redo steps that already succeeded.
- AC1: I can choose "replay from here" on a failed node.
- AC2: Completed upstream results are reused; side-effect nodes upstream do not run again.
- AC3: The replay is linked to the original run and records who started it.
- AC4: A replay is pinned to the workflow version of the original run, so edits made since do not affect it. Running against the latest version is an explicit "fork and rerun" action that warns when upstream outputs no longer match the new schemas.

*FR-36 | P0 | M4*

### US-O5: Get alerted when something goes wrong
**As an** operator, **I want** alerts on failures, budget breaches and approval timeouts, **so that** I act before users notice.
- AC1: I configure alert channels and thresholds per workflow.
- AC2: An alert includes workflow, run link, failing node and error summary.
- AC3: Repeated identical failures are grouped to avoid alert floods.

*FR-37 | P1 | M4*

### US-O6: Watch health and cost on a dashboard
**As an** operator, **I want** dashboards for success rate, latency, cost and queue depth, **so that** I spot trends and regressions.
- AC1: I can filter by workflow, time range and (if multi-tenant) tenant.
- AC2: Cost is broken down by workflow and node type.
- AC3: A drop in success rate or a rise in cost beyond a threshold is visible without manual digging.

*FR-38 | P1 | M5*

---

## Epic 6: Cost and governance (Admin, System)

### US-D1: Set budgets at several levels
**As an** admin, **I want** budgets per run, per workflow and per tenant, **so that** no automation can create a surprise bill.
- AC1: I can set and change each budget; the lowest applicable limit wins.
- AC2: Current spend against each budget is visible.
- AC3: Budget changes are recorded in the audit log.

*FR-43, FR-42 | P0 | M2*

### US-S3: Enforce budgets with bounded overshoot
**As the** system, **I must** enforce budgets before and after each model call, **so that** spend never exceeds the limit by more than one bounded call.
- AC1: Before a call, the worst-case cost (input estimate plus `max_tokens` at the model's price) must fit the remaining budget; otherwise the call does not start.
- AC2: Every call has a `max_tokens` limit; streaming calls are aborted client-side when the limit is reached.
- AC3: When a call completes, the provider's reported usage (not the estimate) is recorded. If the budget is exceeded, the run stops at the next step boundary with a clear "budget exceeded" status, and the next step's pre-flight check uses the recorded actuals.
- AC4: A test suite, including providers that report usage differently or overrun a token limit, proves overshoot stays within the cost of one bounded call plus the measured provider accounting difference.

*FR-43 | P0 | M2*

### US-D2: Manage credentials without exposing them
**As an** admin, **I want** credentials stored encrypted and referenced by id, **so that** builders can use them without ever seeing the secret.
- AC1: I can create, rotate and revoke credentials; values cannot be read back.
- AC2: A node references a credential by name; the secret is fetched at execution time only.
- AC3: Credentials never appear in logs, traces, exports or run views.
- AC4: I can restrict which roles or workflows may use each credential.

*FR-40 | P0 | M5*

### US-D3: Control who can do what
**As an** admin, **I want** role-based access control, **so that** people only have the permissions their role needs.
- AC1: Roles are admin, builder, operator and approver, with a documented permission matrix. They stay separate for least privilege, and one user may hold several roles (for example builder and operator on a small team).
- AC2: Unauthorized actions return 403 and are logged.
- AC3: I can assign and change roles, and changes are audited.

*FR-39 | P0 | M5*

### US-D4: Review an audit log
**As an** admin, **I want** an audit log of sensitive actions, **so that** I can investigate incidents and meet compliance needs.
- AC1: The log records logins, credential use, approvals, workflow changes, role changes and budget changes.
- AC2: Entries show who, what, when and the affected object, and cannot be edited or deleted by users.
- AC3: I can filter and export the log.

*FR-42 | P0 | M5*

### US-D5: Keep tenants separate
**As an** admin of a multi-tenant deployment, **I want** strict isolation between tenants, **so that** no tenant can see or affect another's data.
- AC1: Workflows, runs, credentials and approvals are scoped to a tenant at every layer (API, database, queue, sandbox).
- AC2: Automated tests attempt cross-tenant access and must all fail.
- AC3: Per-tenant concurrency and budget limits prevent one tenant from starving others.

*FR-44 | P0 if multi-tenant | M5*

### US-D6: Limit concurrency so load stays predictable
**As an** admin, **I want** concurrency limits per workflow and per tenant, **so that** a burst of triggers cannot overload the system or starve other users.
- AC1: I can set a maximum number of simultaneous runs per workflow and per tenant.
- AC2: Runs above the limit wait in a queue (with a configurable queue timeout) instead of failing immediately.
- AC3: Queue depth and wait time are visible to operators (see US-O6).

*FR-15 | P1 | M5*

### US-S4: Sandbox untrusted code and tools
**As the** system, **I must** run code nodes and tools in a sandbox, **so that** a mistake or attack cannot reach the host or other tenants.
- AC1: Sandboxed execution has no network access by default; allowed destinations are explicit.
- AC2: CPU, memory, time and file-system limits are enforced.
- AC3: Sandbox escape and resource-exhaustion tests are part of the security suite.

*FR-41 | P0 | M5*

---

## Epic 7: Quality and evaluation (Builder)

### US-B22: Evaluate a workflow against golden cases
**As a** builder, **I want** to replay recorded or hand-written inputs and check the outputs, **so that** I know a change didn't make things worse.
- AC1: I can define a dataset of cases (input and expected output or grading rule).
- AC2: Cases run with external side effects mocked or sandboxed.
- AC3: Results show pass rate, cost and latency per case and overall.
- AC4: The CLI exits non-zero when the pass rate falls below the configured threshold, so CI can block the merge.

*(product.md goals, section 3 item 6) | P0 | M2*

### US-B23: Turn a real failure into a test case
**As a** builder, **I want** to add a failed or thumbs-down run to the eval dataset in one click, **so that** production problems become permanent regression tests.
- AC1: From a run view, I can "add to eval set", choosing which node input to keep.
- AC2: Sensitive values are redacted or masked before saving.

*(supports eval loop) | P1 | M5*

---

## Epic 8: Getting started (Builder)

### US-B24: Build a first workflow in 30 minutes
**As a** new builder, **I want** a guided path to my first successful run, **so that** I trust the product quickly.
- AC1: A new user can complete the journey (trigger, classifier, switch, HTTP call, agent, activate, see a live run) using only in-product guidance and docs.
- AC2: In usability tests, at least 8 of 10 new builders finish within 30 minutes.
- AC3: Error messages during the journey tell the user what to fix.

*(success metric: time to first workflow) | P0 | M3*

---

## Traceability

| Epic | Stories | Main FRs | Milestones |
|---|---|---|---|
| 1. Authoring | US-B1 to US-B7 | FR-1 to FR-8 | M0, M3 |
| 2. Triggers and execution | US-B8 to US-B12, US-B25 to US-B27, US-B29, US-B30, US-S1, US-S2, US-O1 | FR-9 to FR-18 | M1 |
| 3. Agents and crews | US-B13 to US-B18, US-B28, US-B31 | FR-19 to FR-26 | M2, M5 |
| 4. Human approval | US-B19, US-B20, US-A1 to US-A4 | FR-27 to FR-32 | M4 |
| 5. Operating | US-O2 to US-O6, US-B21 | FR-33 to FR-38 | M2 to M5 |
| 6. Cost and governance | US-D1 to US-D6, US-S3, US-S4 | FR-39 to FR-44 | M2, M5 |
| 7. Quality | US-B22, US-B23 | eval goals | M2, M5 |
| 8. Getting started | US-B24 | success metrics | M3 |

## MVP acceptance journeys

The two use cases chosen as the MVP in `product.md` section 6 [TBD] are validated end to end. Suggested defaults (support automation and document processing) map to these stories:

| Use case | Stories exercised |
|---|---|
| **Support automation:** classify ticket, agent investigates order, human approves refund, refund API call | US-B8, US-B28, US-B25, US-B13, US-B14, US-B19, US-A1, US-A2, US-B12, US-S3, US-O3 |
| **Document processing:** upload arrives, extract fields, validate, route exceptions to a person, write to DB | US-B8, US-B28, US-B25, US-B10, US-B16, US-B19, US-A1, US-B12, US-O4 |

## Out of scope for v1 (no stories written)

Hierarchical and parallel crews, built-in RAG ingestion, long-term agent memory, template library, event/queue triggers, collaborative editing, dev-to-prod promotion in the UI, SSO/SAML. See `product.md` section 8.2.

## Open items

1. Assign an owner (the header owner field is still [TBD]) and set a review cadence.
2. Confirm the two MVP use cases so their journeys become formal e2e acceptance tests.
3. Confirm the approval expiry default (`reject`) with real approvers.
4. Add stories for third-party node and tool authoring once the integration guide exists.

## Revision notes (v0.1 to v0.2)

- **Added stories** for the core nodes that had none: if/else and switch (US-B25), wait (US-B26), error handler (US-B27), LLM/classifier/extractor (US-B28), action nodes (US-B29) and the code node (US-B30). Two requirements that had no story now have one: per-run agent state (US-B31, FR-25) and concurrency limits (US-D6, FR-15). New stories keep IDs after the existing ones so references don't change.
- **Sharpened criteria:** triggers are required to activate, not to save (US-B1); node loading (US-B2); expression syntax and null handling (US-B3); a precise definition of schema incompatibility with one shared validator (US-B4); dry-run by default for side-effect nodes in tests (US-B5); replay pinned to the original workflow version (US-O4); budget accounting uses provider-reported usage and covers streaming (US-S3).
- **Resolved:** Operator and Builder stay separate roles, and one user may hold several (US-D3); expiry is recorded as `expired` and never auto-approves (US-B20).
- **FR references** were checked against `product.md` v0.2; all resolve.