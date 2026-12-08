Status: Draft v0.1 | Based on: `product.md` v0.2, `workflow-spec.md` v0.1, `node-catalog.md` v0.1, `expression-language.md` v0.1, `api-spec.md` v0.1, `ui-spec.md` v0.1, `user-stories.md` v0.2 (US-B24) | Owner: [TBD] | Last reviewed: 2026-12-04

getting-started.md walks a new **Builder** from an empty canvas to a working, signed-webhook workflow in about ten minutes. It uses the support-ticket use case from `product.md` §6 and the sample spec in `workflow-spec.md`.

> **Status:** This is the target v1 walkthrough, written before the editor and engine are built. Steps map to milestone M3/M4 and user story US-B24. Validate and update this guide during the M3 usability test; screenshots and exact labels may change.

---

## 1. What You Will Build

A workflow that:

1. Receives a support ticket over a signed webhook.
2. Classifies it as a refund request, order-status question, or general question.
3. Routes refund requests to a human approval when the amount is over $100.
4. Calls an HTTP endpoint to issue the refund after approval.

You will use five nodes: `trigger.webhook` → `ai.classifier` → `logic.switch` → `control.approval` → `action.http`.

**Time:** about 10 minutes. **Role needed:** `builder` (an `admin` also works).

---

## 2. Before You Start

| Requirement | Why |
|---|---|
| A `builder` or `admin` account | Only these roles can create workflows and versions (`api-spec.md` §1.3). |
| One HTTP credential (optional for the first run) | The refund call needs a `credential_ref`; you can test with a mock URL first. |
| A way to send an HTTP request (`curl`, Postman, or the trigger test button) | To send a signed webhook. |
| A public staging URL or the local editor | Webhook ingress must be reachable by the sender. |

You do **not** need to write code. You do need to be comfortable with JSON, because node inputs and outputs are JSON and expressions read fields from them.

### 2.1 Canonical terms used here

Workflow, Trigger, Node, Run, Agent, Crew, Credential, Approval. Use these exact labels in the UI and docs (`glossary.md`). A **Node** is a step in the graph; a **Run** is one execution of a saved workflow version.

---

## 3. Step 1 — Create the Workflow (1 minute)

1. Open **Workflows** and choose **New workflow**.
2. Name it `Support Refund Triage`; slug `support-refund-triage`.
3. Choose the **Webhook** trigger from the palette.
4. Set the trigger path to `/support-ticket`. The public URL becomes `/webhooks/{tenant_slug}/support-ticket`; the path is tenant-relative (`workflow-spec.md` §1).
5. Leave signature mode as `hmac_sha256` and create or select a webhook secret credential.

The canvas now has exactly one trigger. A top-level workflow must have one trigger; the editor blocks a second one (`ui-spec.md` §1).

> **Tip:** The first save creates version 1. Every later save creates a new immutable version; existing runs stay pinned to the version they started on.

---

## 4. Step 2 — Add the Classifier (2 minutes)

1. Drag **AI Classifier** (`ai.classifier`) onto the canvas and connect the trigger's `out` port to its `in` port.
2. In the inspector, set:
   - **Model:** an approved small model (for example `gpt-4o-mini`; use whatever your admin has approved).
   - **Categories:** `refund_request`, `order_status`, `general_question`.
   - **Max tokens:** `512`.
   - **Max cost:** `0.05` USD.
3. Map the input:
   ```text
   text = {{ trigger.body.message }}
   ```
4. Enable PII redaction if tickets may contain email addresses, phone numbers, or card numbers.
5. Leave retries at the default (3 attempts, exponential backoff) and timeout at 30 seconds.

**Why a classifier instead of an agent?** The task is a bounded label choice. Deterministic, cheap nodes are the default; agents are for steps that need reasoning (`product.md` §7).

---

## 5. Step 3 — Route with a Switch (1 minute)

1. Add **Switch** (`logic.switch`) and connect the classifier's `out` port to it.
2. Add three cases:
   ```text
   case_refund:  {{ n_classify.output.category == "refund_request" }}
   case_order:   {{ n_classify.output.category == "order_status" }}
   default_port: general
   ```
3. Connect the `refund` port to the approval node you will add next. Connect `order` and `general` to whatever handles those paths; for this walkthrough, leave them unconnected and the run ends after the switch.

**Common mistake:** using `=` instead of `==`. CEL uses `==` for comparison; `=` is not assignment and is rejected by the validator (`expression-language.md` §6).

---

## 6. Step 4 — Add an Approval Gate (2 minutes)

1. Add **Approval** (`control.approval`) and connect the switch's `refund` port to it.
2. Configure:
   - **Condition:** optional; this branch is already limited to refund requests by the switch.
   - **Approvers:** role `approver`.
   - **Context fields:**
     ```text
     order_id  = {{ trigger.body.order_id }}
     amount_usd = {{ trigger.body.amount_usd }}
     rationale = {{ trigger.body.message }}
     ```
   - **Editable fields:** `amount_usd` (optional; lets an approver correct the amount).
   - **Expiry:** `86400` seconds (24 hours) and **on timeout:** `reject`.
   - **Notifications:** In-app and Slack (if configured).
3. Connect the approval's `approved` port to the HTTP node. Connect `rejected` and `timed_out` to an end/notification path if you have one.

Approval never auto-approves. On timeout, `reject` routes to the rejected/timed-out path; `fail_run` fails the run; `escalate` reassigns to `escalation_approvers` and starts a new expiry window (`workflow-spec.md` §2, `FR-28`).

---

## 7. Step 5 — Add the Refund Action (1 minute)

1. Add **HTTP Request** (`action.http`) and connect the approval's `approved` port to it.
2. Configure:
   - **Method:** `POST`
   - **URL:** your test endpoint, or `https://api.internal.example/v1/refunds`
   - **Credential:** select the payments credential (never paste a raw key into config).
   - **Idempotency key expression:**
     ```text
     {{ run.id + ":" + n_refund_http.id }}
     ```
3. Map inputs:
   ```text
   order_id   = {{ trigger.body.order_id }}
   amount_usd = {{ has(n_approval_refund.output.edited_fields.amount_usd) ? n_approval_refund.output.edited_fields.amount_usd : trigger.body.amount_usd }}
   ```
4. Set timeout `20` seconds and retries to 3 with exponential backoff.

The idempotency key prevents a retry or crash-resume from issuing the same refund twice (`node-spec.md` §4).

---

## 8. Step 6 — Test Each Node (1 minute)

1. Select the trigger and open the **Test Node** tab.
2. Pin this sample input:
   ```json
   {
     "ticket_id": "T-1042",
     "order_id": "ORD-42",
     "amount_usd": 149.95,
     "message": "My order arrived late and I want a refund."
   }
   ```
3. Run the classifier with the sample input. Confirm it returns `category: "refund_request"` and check the latency and cost.
4. Test the switch and confirm it routes to `refund`.
5. Test the HTTP node in dry-run mode first. **Side effects are disabled by default**; enable "Allow side effects" only when you are ready to call the real endpoint (`ui-spec.md` §2).

If a node fails, read the error code and the redacted context excerpt. `EXPRESSION_ERROR` names the expression and the failing path; `INPUT_VALIDATION_ERROR` names the field (`node-spec.md` §4).

---

## 9. Step 7 — Save a Version and Activate (1 minute)

1. Click **Save**. The editor validates the whole document and creates a new immutable version. Fix every blocking error before saving.
2. Open **Versions** and confirm the new version number and changelog entry.
3. Click **Activate** to enable the trigger.
4. Copy the public webhook URL. Activation rejects a path collision with `409 CONFLICT`.

Saving and activating are separate actions. You can save a draft without exposing a public webhook.

---

## 10. Step 8 — Send a Signed Webhook (1 minute)

Webhook requests use HMAC-SHA256 over `timestamp + "." + raw_body`. The exact body bytes matter.

```bash
BASE="https://your-staging-host"
SECRET="your-webhook-secret"          # from the credential, never commit it
TS=$(date +%s)
BODY='{"ticket_id":"T-1042","order_id":"ORD-42","amount_usd":149.95,"message":"My order arrived late and I want a refund."}'
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$SECRET" | awk '{print $2}')

curl -sS -X POST "$BASE/webhooks/acme/support-ticket" \
  -H "Content-Type: application/json" \
  -H "X-Malga-Signature: t=$TS,v1=$SIG" \
  -H "X-Malga-Delivery-Id: $(uuidgen)" \
  --data "$BODY"
```

Expected response:

```json
{ "run_id": "run_...", "delivery_id": "..." }
```

| Response | Meaning | Action |
|---|---|---|
| `202` | Run accepted | Open the run. |
| `200` with `duplicate: true` | Delivery ID already seen in the window | Use a new delivery ID. |
| `401` | Signature/timestamp invalid | Recompute over the exact body; check the secret and clock. |
| `404` | No active trigger at that path | Activate the version; check the tenant slug and path. |
| `429` | Rate limit | Wait for `Retry-After`. |

For local testing, use the trigger's **Send test delivery** action instead of `curl` (`api-spec.md` §4.1).

---

## 11. Step 9 — Watch the Run and Decide (1 minute)

1. Open **Runs** and select the new run. The canvas shows live status badges: `queued`, `running`, `waiting`, `succeeded`, `failed`, `skipped`, `cancelled`.
2. Click each node to see input, output, logs, latency, cost, and retry history.
3. When the run reaches `waiting`, open **Approvals**. You should see the request with the order, amount, and rationale.
4. Approve or reject with a note. If you have permission to edit `amount_usd`, change it and confirm the audit records both values.
5. The run resumes immediately after the decision.

If you are the builder and not an approver, ask an approver to decide, or use an admin account for this walkthrough.

---

## 12. What You Just Learned

| Concept | Where it lives |
|---|---|
| Immutable versions and run pinning | `workflow-spec.md` §4 |
| Typed inputs/outputs and expressions | `expression-language.md`, `node-spec.md` §2 |
| Side-effect idempotency | `execution-model.md` §4 |
| Approval expiry and escalation | `workflow-spec.md` §2, `execution-model.md` §5 |
| Live run events | `api-spec.md` §5.7, `ui-spec.md` §3 |

---

## 13. Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| "Second trigger not allowed" | Top-level workflows have exactly one trigger | Delete the extra trigger; use a sub-workflow for reuse. |
| Edge will not connect | Output/input schemas are incompatible | Check the port types; dynamic schemas show a warning, not a block (`node-spec.md` §2). |
| `EXPRESSION_ERROR` | Typo, wrong namespace, or missing field | Use `{{ upstream_node.output.field }}`; guard optional fields with `has()`. |
| `INPUT_VALIDATION_ERROR` | Mapping produced the wrong type or a required field is missing | Compare the node's input schema with the actual upstream output. |
| `OUTPUT_VALIDATION_ERROR` | The model returned malformed JSON | Tighten the schema/prompt; retries may repair it. |
| `PERMISSION_OR_AUTH_ERROR` | Credential revoked, insufficient scope, or wrong provider | Ask an admin to check/rotate the credential. |
| `BUDGET_EXCEEDED` | Run/workflow/tenant cap reached | Raise the budget or reduce steps/tokens. |
| Run waits forever | Approval not decided and expiry not reached | Check the approver and `on_timeout`; escalate if configured. |
| Webhook `401` | Body bytes changed or timestamp outside ±300s | Sign the exact raw body; check the server clock. |

---

## 14. Next Steps

- Read `user-guide.md` for the full editor, run, approval, credential, and budget workflows.
- Read `agent-building-guide.md` before adding an `ai.agent` or `ai.crew`.
- Read `integration-guide.md` to add a new node or tool.
- Copy a starting point from `template-library.md` (design preview; available post-v1).

---

## Revision Notes (v0.1)

- Initial ten-minute getting-started guide: webhook → classifier → switch → approval → HTTP, with sample payload, signed `curl` example, node testing, versioning, live run, and troubleshooting.
- Uses canonical glossary terms and the approval/idempotency/expression contracts from the specs.
- Marked as a target walkthrough to validate during the M3 usability test (US-B24).
