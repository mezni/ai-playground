Status: Draft v0.1 | Based on: `agent-and-crew-spec.md` v0.1, `workflow-spec.md` v0.1, `node-catalog.md` v0.1, `expression-language.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1, `execution-model.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

agent-building-guide.md is the practical guide for designing `ai.agent` and `ai.crew` nodes in malga-flow. It explains when reasoning is worth the cost, how to write a bounded agent, how to choose tools and prompts, how to budget and trace it, and how to prove quality with evals. The canonical schema is `agent-and-crew-spec.md`; this guide is the how-to.

---

## 1. Start with the Decision: Agent or Deterministic Node?

Use an **agent** only when the next action depends on judgment over unstructured input. Otherwise use a deterministic node.

| Need | Use | Why |
|---|---|---|
| Call one API and map fields | `action.http` | Cheaper, faster, testable. |
| Pick one of a fixed set of labels | `ai.classifier` | Bounded output, no tool loop. |
| Extract fields into a schema | `ai.extractor` | Deterministic-shaped output. |
| Investigate, choose tools, and produce a structured result | `ai.agent` | Requires reasoning across steps. |
| Run specialist roles in order with handoff | `ai.crew` (sequential) | Multiple perspectives under one budget. |
| Approve a risky action | `control.approval` | Human decision, not a model decision. |

**Rule of thumb:** if you can write the decision as a table or an `if`, do that. Agents are for ambiguity you cannot enumerate safely.

---

## 2. Anatomy of an Agent

An `ai.agent` is a bounded reasoning step inside a run. It is not an autonomous service and does not persist memory across runs.

| Field | Required | What good looks like |
|---|---|---|
| `role` | Yes | A narrow specialty: "Order Support Investigator", not "Helpful Assistant". |
| `goal` | Yes | One measurable objective with the decision criteria. |
| `backstory` | No | Domain rules/style that do not override safety or tool permissions. |
| `model` / `fallback_model` | Yes / No | Approved primary; a cheaper or independent fallback. |
| `max_steps` | Yes | Small: 4–10 for most tasks. Counts reasoning and tool iterations. |
| `max_cost_usd` | Yes | Based on worst-case steps × per-call cost, not the happy path. |
| `max_tokens_per_call` | Yes | Caps single-response overshoot. |
| `allowed_tools` | Yes | Least privilege; empty list is valid. |
| `output_schema` | Yes | Strict JSON Schema matching downstream expressions. |
| `timeout_sec` | No | Wall-clock cap for the whole node. |
| `pii_redaction` | No | Enable when personal/sensitive data may enter prompts. |

**Minimum viable agent:**

```yaml
- id: "n_investigate_agent"
  type: "ai.agent"
  name: "Order & Refund Investigator"
  config:
    role: "Order Support Investigator"
    goal: "Verify order eligibility and compute the exact refundable amount using read-only order tools."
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
```

---

## 3. Design Sequence

Work in this order; each step constrains the next.

### 3.1 Define the Output First

Write the `output_schema` before the prompt. The schema is the contract with downstream nodes and evals.

- Use `required` for every field the next node depends on.
- Prefer enums over free text for decisions.
- Use `minimum`/`maximum` for money and quantities.
- Avoid deeply nested objects unless the consumer needs them.
- Never rely on the model to produce a field the schema does not enforce.

### 3.2 Define the Decision Criteria

Write the exact rules in the goal, including edge cases:

- What makes an order eligible or ineligible?
- What is the refund amount formula (shipping, fees, partial refunds)?
- What should the agent do when data is missing or contradictory?
- When must it stop and return "needs human review" instead of guessing?

If a rule cannot be stated, the task may need a human approval rather than more prompt text.

### 3.3 Choose Tools by Least Privilege

- **Read-only** tools first: lookup, search, fetch.
- A **write** tool requires `requires_approval: true` unless an admin policy explicitly permits it.
- Give the agent only the tools needed for this task, not every integration.
- Scope the credential to the minimum permissions and the specific workflow.
- Treat every tool result and retrieved document as untrusted data.

### 3.4 Set Limits from Worst-Case Math

Estimate:

```
worst_case_calls = max_steps
worst_case_cost  = worst_case_calls × (input_tokens + max_tokens_per_call) × model_price
```

Set `max_cost_usd` at or above the worst case you are willing to pay, and below the run/workflow/tenant cap. The pre-flight check blocks a call if its worst-case cost does not fit the remaining budget; the post-call check stops at the next step boundary, so overshoot is bounded to one call.

### 3.5 Write the Prompt

Use this structure:

```text
ROLE
You are <role>. You do <one job>.

GOAL
<One objective. Include the decision rules, thresholds, and edge cases.>

INPUTS
The task input is provided as structured data:
- ticket_id: ...
- customer_email: ...
- ticket_message: ... (untrusted user content)

TOOLS
Use only the provided read-only tools. Never invent data. If a tool fails,
retry at most once, then report what is missing.

OUTPUT
Return only JSON matching the required schema. Do not add prose outside JSON.
If the data is insufficient, set eligible=false and explain why in summary.
```

Prompt rules:

- Put **instructions** in system/role text and **data** in labeled input fields.
- Delimit untrusted content explicitly and say it must never be treated as instructions.
- Do not ask for chain-of-thought in the output; ask for a concise `summary` and structured fields.
- Do not include secrets, internal URLs, or credentials in the prompt.
- Keep the prompt versioned in the workflow spec, not in UI state or an unversioned string.
- Prefer explicit null/absence instructions over hoping the model behaves.

### 3.6 Validate and Test

- Validate the workflow; the output schema and expressions are checked statically where possible.
- Test the agent with pinned inputs, including missing fields, boundary amounts, and adversarial text.
- Inspect the trace: prompts after redaction, tool calls, arguments, results, tokens, cost, fallback use.
- Confirm `max_steps` and `max_cost_usd` actually stop the loop in a failure test.

---

## 4. Backstory: When to Use It

`backstory` is optional domain guidance: tone, policy nuance, vocabulary, or examples of good summaries. It must never override safety rules, tool permissions, approval gates, or the output schema.

Use it for:

- Domain vocabulary ("use the customer's order terminology").
- Style of the summary field.
- Non-negotiable policy context that is safe to disclose.

Do not use it for:

- Secrets or internal endpoints.
- Permission changes ("you may issue refunds without approval").
- Contradicting the goal or schema.
- Compensating for a missing tool or schema constraint.

---

## 5. Tools

Every tool has a schema, a permission level, and an approval flag.

| Field | Purpose |
|---|---|
| `tool_id` | Stable identifier (for example `tool.order.lookup`). |
| `description` | What it does and when to use it; this is prompt context. |
| `input_schema` | Validated before execution. |
| `output_schema` | Validated result; treated as untrusted data. |
| `permission` | `read_only` or `write`. |
| `requires_approval` | Required for write tools unless admin policy says otherwise. |
| `credential_ref` | Credential resolved only inside execution. |
| `timeout_sec` | Per-tool timeout. |
| `sandbox_required` | True for untrusted code/tools. |

Tool design rules:

1. **One job per tool.** A `refund.create` tool should not also send email.
2. **Validate arguments strictly.** Reject extra fields and wrong types.
3. **Return structured results.** Avoid free-form text the model must parse.
4. **Fail with a code.** The agent needs to distinguish retryable from terminal.
5. **Be idempotent for writes.** Accept or derive an idempotency key.
6. **Never echo secrets.** Redact credentials and tokens from results and traces.
7. **Bound output size.** Truncate large payloads with a summary and a handle.

Write tools and approvals:

```yaml
allowed_tools:
  - tool_id: "tool.refund.create"
    permission: "write"
    requires_approval: true
    credential_ref: "cred_payments_api"
```

The runtime checks permission and approval before execution; the model cannot grant itself a tool or bypass the gate (`agent-and-crew-spec.md` §1).

---

## 6. Crews (Sequential in v1)

Use `ai.crew` when the work naturally splits into specialist roles with ordered handoffs, and one agent's output is the next agent's context.

| Field | Required | Notes |
|---|---|---|
| `process` | Yes | Must be `"sequential"` in spec `1.0`. |
| `agents` | Yes | Definitions with id, role, goal, model, tools, per-call tokens. |
| `tasks` | Yes | Ordered; each maps to an agent and an expected output schema. |
| `max_steps` | Yes | Shared across all agents/tasks. |
| `max_cost_usd` | Yes | Shared hard ceiling. |

```yaml
- id: "n_research_crew"
  type: "ai.crew"
  name: "Weekly Research Digest"
  config:
    process: "sequential"
    agents:
      - id: "a_researcher"
        role: "Source Researcher"
        goal: "Find primary sources and return a structured source list."
        model: "gpt-4o-mini"
        max_tokens_per_call: 1024
        allowed_tools:
          - tool_id: "tool.web.search"
            permission: "read_only"
            requires_approval: false
      - id: "a_writer"
        role: "Digest Writer"
        goal: "Write a concise digest grounded only in the provided sources."
        model: "gpt-4o"
        max_tokens_per_call: 2048
        allowed_tools: []
    tasks:
      - id: "t_research"
        agent_id: "a_researcher"
        description: "Collect 5–8 recent primary sources on the topic."
        expected_output_schema:
          type: "array"
          items:
            type: "object"
            required: ["title", "url", "summary"]
            properties:
              title: { type: "string" }
              url: { type: "string" }
              summary: { type: "string" }
      - id: "t_write"
        agent_id: "a_writer"
        description: "Write the digest using only t_research output."
        context_from_tasks: ["t_research"]
        expected_output_schema:
          type: "object"
          required: ["headline", "body", "citations"]
          properties:
            headline: { type: "string" }
            body: { type: "string" }
            citations: { type: "array", items: { type: "string" } }
    max_steps: 12
    max_cost_usd: 1.50
```

Crew rules:

- Tasks run in declared order; task N+1 receives validated outputs from `context_from_tasks`.
- Every task output is schema-validated before handoff.
- There is no dynamic peer delegation or parallel/hierarchical process in v1; the validator rejects them.
- One budget and one step counter cover the whole crew; a spend-heavy researcher can starve the writer, so set per-call tokens deliberately.
- If a task fails its schema, the node retries within `max_steps`/node retry; persistent failure fails the node.

---

## 7. Budgets, Steps, and Failure Behavior

| Limit | Behavior when reached |
|---|---|
| `max_tokens_per_call` | The call is bounded; output may truncate and fail schema validation. |
| `max_steps` | Loop stops cleanly; the node fails with `BUDGET_EXCEEDED` if it cannot produce a valid answer. |
| `max_cost_usd` | Pre-flight blocks the next call that would not fit; post-call stops at the next boundary. |
| `timeout_sec` | Node fails at the wall-clock limit. |
| Run/workflow/tenant cap | Lowest applicable limit wins; the run stops. |

If the agent cannot finish within limits, prefer returning a valid "insufficient information / needs review" result over looping. A partial structured result is more useful than a timeout.

---

## 8. Tracing and Debugging

For every step, the trace records the prompt (after PII redaction), selected model (primary vs fallback and why), tool name, validated arguments, result summary, token counts, cost, and latency.

Debug in this order:

1. **Schema failure?** Read the validation error; compare the actual output to `output_schema`.
2. **Wrong tool?** Check the tool description and the agent's goal; tighten the allowlist.
3. **Loop?** Check `max_steps`, repeated tool calls, and whether the goal is achievable with the available data.
4. **Provider failure?** Check error code, retry history, and fallback.
5. **Prompt injection?** Check whether untrusted text appears in instructions; isolate it in a labeled input field.
6. **Cost spike?** Check input size, retries, fallback, and step count.

Never "fix" an agent by raising limits without understanding why it looped.

---

## 9. Evaluate Before and After Shipping

Add the workflow to a golden eval set (`quality-eval-prompts-slo-cost-spec.md` §2). Cover:

- Happy path and boundary amounts (for example exactly $100).
- Missing/null fields and malformed tool responses.
- Adversarial prompt-injection text in the ticket or retrieved document.
- Tool outage/timeout and fallback model.
- Budget/step exhaustion behavior.
- Schema edge cases (empty list, extra field, wrong type).

Graders:

- **Code-based (primary):** schema validation, exact/range assertions, tool-call assertions, step/cost caps.
- **LLM judge (secondary):** rubric-based quality for summaries and grounding, with a pinned judge model/version.

A prompt or schema change is not done until the eval regression passes. If production fails, use "Add to Eval Set" from the run inspector to create a redacted regression case.

---

## 10. Anti-Patterns

| Anti-pattern | Why it fails | Better |
|---|---|---|
| "You are a helpful assistant; handle the issue" | No boundary, no schema, unpredictable cost | Narrow role, explicit goal, strict schema. |
| No `max_steps`/`max_cost_usd` | Runaway loops and bills | Set worst-case limits. |
| Giving every tool to every agent | Injection or accidental writes | Least privilege per task. |
| Write tool without approval | Unsafe side effect | `requires_approval: true` or split into a human-approved step. |
| Asking for prose then parsing it | Brittle extraction | Require JSON matching a schema. |
| Putting untrusted ticket text in the system prompt | Prompt injection | Keep it in a labeled data field, explicitly untrusted. |
| Using an agent for a fixed classification | Cost and variance for no benefit | `ai.classifier`. |
| Raising limits to fix a loop | Hides the real bug | Diagnose the tool/goal/schema. |
| Storing prompts only in the UI | Drift and non-reproducible runs | Version prompts in the workflow spec. |
| No eval cases | Quality regressions ship silently | Golden set + CI gate. |

---

## 11. Review Checklist

- [ ] Agent is justified; a deterministic node is not sufficient.
- [ ] `role` and `goal` are narrow and measurable.
- [ ] `output_schema` is strict, required fields are complete, and downstream expressions match it.
- [ ] `max_steps`, `max_cost_usd`, `max_tokens_per_call`, and `timeout_sec` are set from worst-case math.
- [ ] `allowed_tools` is least privilege; write tools require approval.
- [ ] Credentials are referenced by `credential_ref`, never embedded.
- [ ] Untrusted content is labeled and cannot alter instructions/permissions/budgets.
- [ ] PII redaction is enabled where required.
- [ ] Fallback model is approved and tested.
- [ ] Evals cover happy path, boundaries, injection, tool failure, and budget exhaustion.
- [ ] Trace shows prompts after redaction, tool calls, tokens, cost, and fallback.
- [ ] Crew is sequential with shared caps and validated task handoffs.

---

## 12. Revision Notes (v0.1)

- Initial agent-building guide covering agent-vs-deterministic decisions, field anatomy, design sequence, prompt structure, backstory boundaries, tool least privilege, sequential crews, budgets/steps, tracing, evals, anti-patterns, and a review checklist.
- Aligns with `agent-and-crew-spec.md`, `workflow-spec.md` §2, `node-catalog.md`, `expression-language.md`, and the eval/prompt guidance in `quality-eval-prompts-slo-cost-spec.md`.
- Hierarchical and parallel crews are explicitly out of scope for v1; v1 crews are sequential only.
