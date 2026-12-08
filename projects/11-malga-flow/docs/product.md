Status: Draft v0.2 | Owner: [TBD] | Last reviewed: 2026-12-04
CLI: `malga` | Repo: `malga-flow`
Items marked **[TBD]** need your decision. Defaults are suggested so you can start.
v0.2 applies the v0.1 review: contradictions resolved, v1 scope reduced, approval, budget, webhook and sub-workflow behavior specified (see section 19).

---

## 1. Summary

malga-flow is a platform for building, running and operating **automated workflows that combine deterministic steps and AI agents**. Technical builders design workflows on a visual canvas (like n8n) where a step can be an API call, a condition, a human approval, or an **AI agent or crew of agents** (like CrewAI). The platform runs them reliably in production with limits, approvals, observability and cost control.

**One-line pitch:** *n8n's reliability and integrations, plus CrewAI's role-based agents, in one visual, production-ready system.*

## 2. Problem

| Today | Pain |
|---|---|
| Workflow tools (n8n, Zapier) are strong at triggers, integrations and control flow | Weak at open-ended reasoning; AI nodes are thin wrappers around a single LLM call |
| Agent frameworks (CrewAI, LangGraph) are strong at reasoning and delegation | Code-only, no triggers, no operations layer, no visual debugging, hard to hand to non-developers |
| Teams glue both together with custom code | Brittle, unobserved, no cost caps, no approvals, no audit trail, hard to test |

**Result:** AI automations get stuck at demo stage because they are unsafe, unpredictable in cost, and impossible to debug at 2 a.m.

## 3. Vision and goals

**Vision:** a technical team can turn a business process into a safe, observable, AI-assisted workflow in hours, and trust it in production.

**Goals (v1):**
1. Build a workflow visually and run it from a trigger (webhook, schedule, manual, chat).
2. Mix deterministic nodes and agent/crew nodes in the same workflow.
3. Guarantee bounded behavior: step limits, cost limits, timeouts, approvals for risky actions.
4. Make every run inspectable: inputs, outputs, tool calls, cost and latency per node.
5. Recover from failures: retries, resume from the last completed node, error handlers.
6. Make quality measurable: workflow-level evals that run in CI.

## 4. Non-goals (v1)

- Not a general no-code app builder or website builder.
- Not a marketplace of hundreds of integrations (ship a small, solid core set; make adding more easy).
- Not fully autonomous, unbounded agents. Autonomy is limited and explicit.
- Not model training or fine-tuning.
- No built-in document ingestion or indexing pipeline (RAG ingestion). Retrieval reads an existing index.
- No hierarchical or parallel crew processes in v1 (sequential only).
- No long-term agent memory across runs.
- No mobile app. Responsive web only.
- No multi-region active-active deployment.

## 5. Target users and personas

**Decision:** v1 is built for **technical builders**. The canvas, expression syntax and schema-driven inspector all assume comfort with JSON data. Business users take part as approvers and operators, not as workflow authors.

| Persona | Description | Main needs |
|---|---|---|
| **Builder** (primary) | Developer or technical operator who designs workflows | Fast canvas, typed data between nodes, test-a-node, version history |
| **Operator** | Runs and monitors workflows in production | Run history, alerts, replay from failure, cost visibility |
| **Approver** | Business user who approves risky actions | Clear approval inbox, enough context to decide, audit trail |
| **Admin** | Manages access, credentials, budgets | RBAC, credential vault, tenant limits, audit log |

## 6. Core use cases

1. **Support automation:** classify an incoming ticket, an agent investigates the order, drafts a reply, a human approves refunds over a threshold, then the refund API is called.
2. **Document processing:** an upload arrives, extract fields, validate against rules, route exceptions to a person, write to a database.
3. **Research and reporting:** a scheduled workflow where a sequential crew gathers sources, summarizes, reviews and posts a digest to Slack or email.
4. **Internal assistant:** a chat-triggered workflow that queries an existing knowledge index and calls internal tools, with approval for write actions.
5. **Monitoring and triage:** an event triggers an agent that analyses it, enriches it via APIs, and escalates or auto-resolves.

**[TBD]** Pick the 1 or 2 use cases that define the MVP (suggested: 1 and 2). They become the acceptance tests for v1.

## 7. Product principles

1. **Workflow first, agent where needed.** Deterministic steps by default; agents only for steps that need reasoning.
2. **Bounded by design.** Every agent, loop, sub-workflow and run has limits (steps, time, cost).
3. **Safe by default.** Write actions require approval unless explicitly allowed; credentials are never exposed.
4. **Observable by default.** If it ran, you can see exactly what happened and what it cost.
5. **One source of truth.** The canvas, API and engine all use the same versioned workflow spec (YAML/JSON).
6. **Extensible.** A new node or tool is one file implementing a documented interface.

## 8. Scope

### 8.1 MVP (v0.1 to v1.0)

| Area | Included |
|---|---|
| **Triggers** | Webhook (signed, deduplicated), manual, schedule (cron), chat |
| **Nodes: actions** | HTTP request, database query, email, Slack, sandboxed code, sub-workflow, vector query (reads an existing index) |
| **Nodes: logic** | If/else, switch, merge, for-each loop, wait |
| **Nodes: AI** | LLM call (structured output), classifier/extractor, **agent**, **crew (sequential)** |
| **Nodes: control** | Human approval, error handler |
| **Engine** | Durable run state, retries with backoff, parallel branches, suspend/resume, cancellation, idempotency keys. **Adopt Temporal (ADR-001, accepted).** |
| **Spec** | Versioned workflow spec; YAML/JSON import and export |
| **Editor** | Canvas, node palette, schema-driven inspector, run a single node with sample data, live run view |
| **Runs** | History, per-node input/output/logs, cost and latency, replay from failed node |
| **Security** | Auth, RBAC (admin, builder, operator, approver), credential vault, audit log, sandboxed code and tools |
| **Governance** | Per-run, per-workflow and per-tenant budgets and limits |
| **Quality** | Workflow versioning, golden-run evals in CI |

### 8.2 Later (post-v1)

- Hierarchical and parallel crew processes
- Built-in RAG ingestion and indexing
- Long-term agent memory across runs
- Template library
- Event/queue triggers
- More integrations, SSO/SAML, advanced analytics
- Scheduled production evals and drift alerts
- Collaboration (comments, shared editing), environment promotion (dev to prod) in the UI

## 9. Functional requirements

Priority: **P0** must have for MVP, **P1** should have, **P2** later.

**Typing model.** Nodes declare JSON Schema for inputs and outputs. The editor checks edge compatibility statically where schemas are known and warns otherwise. The engine validates every node output against its schema at runtime. Expressions (`{{ node.field }}`) are evaluated at runtime; an expression error fails that node with a clear message that names the expression and the data it saw. Editor autocomplete uses the declared schemas.

### 9.1 Workflow authoring

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Create, edit, duplicate, delete workflows on a visual canvas | P0 |
| FR-2 | Connect nodes with typed edges; edges whose declared schemas are incompatible are blocked, and unknown types produce a warning | P0 |
| FR-3 | Node configuration forms are generated from each node type's schema | P0 |
| FR-4 | Every save creates a new immutable version; runs are pinned to a version | P0 |
| FR-5 | Run a single node or the whole workflow with pinned sample data | P0 |
| FR-6 | Reference upstream data with safe expressions (`{{ node.field }}`) | P0 |
| FR-7 | Export and import a workflow as YAML/JSON; the canvas and the file stay in sync | P0 |
| FR-8 | Version diff and rollback | P1 |

### 9.2 Execution

| ID | Requirement | Priority |
|---|---|---|
| FR-9 | Start runs from webhook, schedule, manual and chat triggers | P0 |
| FR-10 | Run independent branches in parallel; respect dependencies | P0 |
| FR-11 | Persist each node result; resume a crashed run from the last completed node | P0 |
| FR-12 | Per-node timeout, retry policy and error handler | P0 |
| FR-13 | Idempotency keys for nodes with side effects | P0 |
| FR-14 | Cancel a running workflow | P0 |
| FR-15 | Concurrency limits per workflow and per tenant | P1 |
| FR-16 | For-each aggregation: results are collected as an ordered array; the failure policy is configurable (`fail_fast` or `continue_and_collect_errors`); every loop has a max iteration count | P0 |
| FR-17 | Sub-workflows share the parent run's cost and step budget by default; maximum nesting depth (default 3); circular references are rejected when saving | P0 |
| FR-18 | Webhook triggers verify signatures (HMAC), deduplicate by delivery id within a replay window, and enforce per-webhook rate limits | P0 |

### 9.3 Agents and crews

| ID | Requirement | Priority |
|---|---|---|
| FR-19 | Agent node: role, goal, model, tools, step limit, cost limit, output schema | P0 |
| FR-20 | Crew node: multiple agents and tasks with a **sequential** process; each task's output is context for the next | P0 |
| FR-21 | Tools have schemas, a permission level (read-only or write) and an approval flag | P0 |
| FR-22 | Agent output is validated against a schema before passing downstream | P0 |
| FR-23 | Agent and crew steps are fully traced (prompts, tool calls, results, tokens) | P0 |
| FR-24 | Fallback model and retry on provider failure | P0 |
| FR-25 | Per-run working state for agents (carried by durable run state, no separate memory store) | P0 |
| FR-26 | PII redaction rules (pattern-based) applied before data is sent to an LLM, configurable per node | P1 |

### 9.4 Human approval

| ID | Requirement | Priority |
|---|---|---|
| FR-27 | A human approval node pauses the run and resumes on a decision | P0 |
| FR-28 | Expiry behavior is configured per node: `reject` (default; routes to the reject branch and notifies), `fail_run`, or `escalate` to another approver | P0 |
| FR-29 | Approval links and Slack/email actions use signed, single-use, short-lived tokens bound to the approver's identity; external users must verify identity before deciding | P0 |
| FR-30 | The approvals inbox shows the request, the agent's reasoning summary, the proposed action and its amount | P0 |
| FR-31 | Every decision is recorded in the audit trail (who, when, decision, note, any edits) | P0 |
| FR-32 | A node may declare which payload fields an approver can edit before approving; edits are validated against the schema and audited | P1 |

### 9.5 Operations and visibility

| ID | Requirement | Priority |
|---|---|---|
| FR-33 | Run history with filters (status, workflow, date, cost) | P0 |
| FR-34 | Per-node input, output, logs, latency and cost | P0 |
| FR-35 | Live run view in the editor (nodes update as they execute) | P0 |
| FR-36 | Replay a run from a failed node | P0 |
| FR-37 | Alerts on failure, budget breach and approval timeout | P1 |
| FR-38 | Dashboards: success rate, latency, cost, queue depth | P1 |

### 9.6 Security and administration

| ID | Requirement | Priority |
|---|---|---|
| FR-39 | Authentication and role-based access control | P0 |
| FR-40 | Credentials stored encrypted, referenced by id, never shown in logs or the UI | P0 |
| FR-41 | Code nodes and tools run in a sandbox with no network by default | P0 |
| FR-42 | Audit log for logins, credential use, approvals and workflow changes | P0 |
| FR-43 | Budgets (per run, per workflow, per tenant) enforced by the LLM gateway with the semantics below | P0 |
| FR-44 | Tenant isolation for data, runs and credentials | P0 if multi-tenant |

**Budget enforcement semantics (FR-43).** An in-flight model call cannot be stopped mid-token, so enforcement is layered:
1. **Pre-flight check:** before each call, the estimated worst-case cost (input tokens plus the configured `max_tokens` at the model's price) must fit in the remaining budget; otherwise the call does not start.
2. **Bounded calls:** every call has a `max_tokens` limit, which caps how far one call can overshoot.
3. **Post-call check:** after each call, the actual cost is recorded; if the budget is exceeded, the run stops at the next step boundary.
4. **Guarantee:** overshoot is never more than the cost of one bounded call.

**[TBD]** Single-tenant (one organization) or multi-tenant (SaaS)? This changes FR-44, the data model and isolation work significantly. Suggested default: **design for multi-tenant, launch single-tenant.**

## 10. Non-functional requirements

| Category | Target (initial, refine after measurement) |
|---|---|
| **Availability** | 99.5% for API and editor; runs are durable across restarts |
| **Latency** | Node scheduling overhead < 200 ms; editor actions < 300 ms p95; streamed output shown as soon as the model emits it |
| **Throughput** | [TBD] concurrent runs per worker pool; scale by adding workers |
| **Reliability** | No lost runs on worker crash; at-least-once execution with idempotency for side effects |
| **Security** | Secrets never in logs; dependency and container scanning in CI; sandboxed execution; webhook signature verification; threat model reviewed before launch |
| **Privacy** | Redaction rules before LLM calls (FR-26); retention and deletion controls; provider data agreements documented |
| **Cost** | Budget caps with bounded overshoot (FR-43); cost shown per node and per run |
| **Accessibility** | Keyboard-navigable editor and WCAG 2.1 AA for core screens |
| **Maintainability** | A new node type is one module implementing the node interface, with no editor changes |

## 11. Key user journeys

**Builder: first workflow in 30 minutes**
1. Creates a workflow and picks the webhook trigger.
2. Adds an LLM classifier, a switch and an HTTP node; maps fields with expressions.
3. Pins sample input and runs each node, checking outputs.
4. Adds an agent node with two tools and sets step and cost limits.
5. Saves a version, activates the webhook, sends a real signed request, and watches it run live.

**Approver: decide quickly**
1. Gets a notification and opens the approvals inbox (or a signed link).
2. Sees the request, the agent's reasoning summary, the proposed action and its amount.
3. Approves or rejects with a note; the workflow resumes immediately. If nobody responds, the configured expiry behavior applies.

**Operator: debug a failure**
1. An alert fires for a failed run.
2. Opens the run, sees the failed node, its input, error and retry history.
3. Fixes the cause, then replays from the failed node.

## 12. Success metrics

| Metric | Definition | v1 target |
|---|---|---|
| **Time to first working workflow** | New builder to first successful run | < 30 minutes |
| **Run success rate** | Runs completed without unhandled failure | > 98% |
| **Agent task success** | Pass rate on the golden eval set | ≥ 90% [TBD per use case] |
| **Cost predictability** | Runs whose cost exceeds budget by more than one bounded call | 0 |
| **Recovery** | Failed runs resumed or replayed successfully | > 90% |
| **Debuggability** | Median time to find the root cause of a failed run | < 10 minutes |
| **Approval latency** | Request to decision | tracked; target [TBD] |
| **Adoption** | Active workflows per builder per month | [TBD] |

## 13. Constraints and assumptions

**Assumptions**
- Builders are technical enough to write expressions and understand JSON data.
- LLM providers are accessed through a single internal gateway (routing, retries, caching, budget enforcement).
- Python backend, React/ReactFlow frontend, Postgres, a queue, and a vector store for retrieval.
- Knowledge indexes are built outside the platform in v1.

**Constraints**
- [TBD] Budget and team size
- [TBD] Target launch date
- [TBD] Compliance requirements (GDPR, SOC 2, HIPAA, data residency)
- [TBD] Approved LLM providers and models

## 14. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Prompt injection through tool or retrieved content | Data leak or unsafe action | Treat tool output as untrusted; policy check and approval before side effects; sandboxing |
| Runaway agent loops or cost | Surprise bill | Step, time and cost caps; layered budget enforcement with bounded overshoot (FR-43) |
| Scope creep (rebuilding all of n8n) | Never ships | Small core node set; strict MVP; hierarchical crews and RAG ingestion deferred; extension interface instead of many integrations |
| Non-deterministic agent output breaks downstream nodes | Failed runs | Schema-validate every node output; retries; fallback paths |
| Credential or tenant data leakage | Severe | Vault, least privilege, tenant isolation tests, audit log |
| Hard-to-debug failures | Low trust | Full per-node tracing and replay from day one |
| Provider outage or model change | Degraded quality | Fallback model, pinned model versions, scheduled evals |
| Durable execution complexity | Delays | Adopt an existing engine instead of building one |
| Forged or replayed webhooks and approval links | Unauthorized runs or approvals | HMAC verification, dedupe window, signed single-use approval tokens |
| Recursive or runaway sub-workflows | Cost and load spikes | Shared budget, depth limit, cycle detection at save |

## 15. Build-versus-adopt decisions

| Decision | Options | Status |
|---|---|---|
| Durable execution | Custom (queue + state table) vs Temporal or Inngest | **Accepted: Temporal (ADR-001).** It provides state, timers and retries, which cuts M1 to M4 effort; Inngest and a custom PG queue were evaluated and rejected in ADR-001. |
| Visual editor | ReactFlow (build the UI) vs embed an existing tool | Suggested: ReactFlow |
| Workflow core | Build the engine vs embed n8n and add agent/crew nodes | [TBD]: depends on whether workflows are the product |
| Sandbox | Containers vs gVisor/Firecracker | gVisor (ADR-003, proposed; confirm in M0) |

## 16. Release plan

| Milestone | Content | Exit criteria |
|---|---|---|
| **M0: Foundations** | Workflow spec (with YAML/JSON import/export), node interface, validation, ADR-001 (durable execution), docs | Spec reviewed; sample workflows validate; ADR-001 accepted |
| **M1: Engine** | Sequential and branching execution on the chosen durable engine, persisted results, API, 4 core nodes, signed webhooks | Example workflow runs end to end; crash-resume proven |
| **M2: Agents** | Agent node with bounded tool loop; sequential crew; tracing; budget enforcement | Agent evals pass the threshold; limits enforced; overshoot bounded |
| **M3: Editor** | Canvas, inspector, node test, live run view | A new builder completes the first-workflow journey |
| **M4: Approvals and ops** | Human approval (expiry, signed links), run history, replay, alerts | Approval and replay journeys pass |
| **M5: Hardening** | Sandbox, vault, RBAC, load and failure tests, threat-model fixes | Security review and failure drills passed |
| **M6: Launch** | Gradual rollout, runbook, on-call | Rollback rehearsed; SLOs monitored |

## 17. Open questions

1. Single-tenant or multi-tenant at launch?
2. Which 1 or 2 use cases define the MVP?
3. **Resolved:** adopt Temporal as the durable-execution engine (ADR-001); no longer open.
4. Confirm deferring hierarchical crews and built-in RAG ingestion past v1.
5. Which LLM providers and compliance constraints apply?
6. Cloud-hosted only, or also self-hosted?
7. Default approval expiry behavior: is `reject` right for your use cases?
8. Pricing or licensing model, if this will be offered to others?

## 18. Related documents

`workflow-spec.md` · `node-spec.md` · `execution-model.md` · `architecture.md` · `adr/001-durable-execution-engine.md` · `security-privacy-compliance-spec.md` (§1 threat model) · `quality-eval-prompts-slo-cost-spec.md` (§2 eval plan) · `data-model.md` · `expression-language.md` · `api-spec.md` · `ui-spec.md`

## 19. Revision notes (v0.1 to v0.2)

- **Renamed** to malga-flow.
- **Contradictions resolved:** YAML/JSON import and export is P0 in v1 (the template library stays post-v1); long-term agent memory is post-v1 (per-run state is covered by durable execution); the primary persona is committed to technical builders.
- **v1 scope reduced:** crews are sequential only; RAG ingestion is out (a vector query node reads an existing index).
- **Build versus adopt:** Temporal is accepted as the durable-execution engine (ADR-001); Inngest and a custom PG + queue were rejected.
- **Specified:** approval expiry, payload edits and link authentication; the typing model and for-each aggregation; budget behavior mid-call; webhook signatures, dedupe and rate limits; sub-workflow budget inheritance, depth limit and cycle detection; a PII redaction requirement (P1).
- **Requirement IDs renumbered** (FR-1 to FR-44).