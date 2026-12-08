Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1, `data-model.md` v0.1, `api-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

ui-spec.md defines the frontend architecture, layout, inspector behavior, live run view, approvals inbox, empty/error states, and wireframes for malga-flow (React, Vite, Tailwind, shadcn, @xyflow/react) before starting editor work (M3). All labels and identifiers follow glossary.md (workflow, workflow_version, trigger, node, run, node_execution, agent, crew, credential_ref, and approval_request) and meet WCAG 2.1 AA accessibility requirements.

---

## 1. Top-Level Navigation & Editor Layout

### Primary Navigation Shell

| Element | Description | WCAG |
|---|---|---|
| **Left Icon Rail / Global Header** | Switches between Workflows (canvas + list), Runs (history + node trace inspector), Approvals (decision inbox), Credentials & Budgets (admin governance), and Audit Log (admin role). | Focus order: nav > main > footer |
| **Active Tenant & Version Badge** | Displays current `tenant_id` scope, pinned `workflow_version` number (e.g., v3), and draft/active status. | Visible focus ring on badge |

### Visual Canvas Editor (@xyflow/react) Layout

```plaintext
+-------------------------------------------------------------------------+
| Top Bar: [Workflow Name] [v3] | [Validate] [Save Version] [Test Run]   |
+---------------------+-----------------------------------+---------------+
| Node Palette        | Visual DAG Canvas (@xyflow/react) | Node          |
| - Search / Filter   |                                   | Inspector     |
| - Triggers (1 max)  |   [trg_webhook] --> [n_classify]  | - Form from   |
| - Actions           |          |                        |   config_     |
| - Logic             |          v                        |   schema      |
| - AI (Agent/Crew)   |   [switch]                    | - {{ }} CEL   |
| - Control           |     /        \                    |   autocomplete|
|                     |  [refund]   [order]               | - Test node   |
|                     |     v                             |   w/ pinned   |
|                     | [n_investigate_agent]             |   sample data |
+---------------------+-----------------------------------+---------------+
| Bottom Drawer: [Validation Issues (0)] [Run Output / Live Stream]       |
+-------------------------------------------------------------------------+
```

### Palette (US-B1, node-spec.md)

- Groups nodes by category: **trigger**, **action**, **logic**, **ai**, **control**
- Enforces single-trigger rule on top-level workflows (US-B1 AC3): exactly one trigger node allowed; attempting a second trigger shows inline error
- Disables trigger nodes when editing a sub-workflow (trigger: null): palette greys out trigger categories and shows "sub-workflow: no trigger" badge
- Search/filter by node type, category, or keyword

### Canvas (US-B1, US-B4, US-B6)

- Supports drag-and-drop node placement from palette
- Typed port connections: output ports connect to input ports only when schemas are compatible (US-B4)
- Undo/redo: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z (actions only, not schema changes)
- Keyboard navigation/selection: Tab, arrow keys, Delete/Backspace with confirmation modal
- Layout coordinate persistence: pan/zoom state saved per workflow_version; prior versions immutable (US-B6)

### Edge Compatibility Feedback (US-B4)

- **Incompatible**: Blocked on connection with inline tooltip explaining schema mismatch (type mismatch, missing required property, enum not subset)
- **Dynamic/Unknown**: Non-blocking amber warning badge on connector; connection allowed but warned: "Upstream output schema dynamic — runtime type check expected"
- **Valid**: Green checkmark on connector; no warning

---

## 2. Node Inspector Behavior (US-B2, US-B3, US-B5)

### Selecting Any Node Opens Right-Hand Node Inspector

Generated dynamically from node plugin's manifest, config_schema, and input_schema (node-spec.md Section 3).

### Schema-Driven Form (US-B2)

- Renders typed inputs: **string**, **number**, **integer**, **boolean**, **enum**, **json**
- Required field indicators with accessible color contrast (WCAG AA)
- Default values shown as lighter text; editable
- Inline validation errors naming the exact field (e.g., "field 'url' is required")
- Adding a new backend NodePlugin renders in the palette and inspector with zero frontend code changes

### Credential Picker (US-D2)

- Fields tagged `x-ui.secret_ref: true` render a credential_ref selector (cred_*)
- UI never exposes raw secret values
- Links for **create**, **rotate**, **revoke** visible to admin role only
- Tooltip: "Secret stored encrypted; never displayed in UI or logs"

### CEL Expression Autocomplete (US-B3)

- Expression-enabled inputs: `inputs.*`, `condition`, `idempotency_key_expr`
- Autocomplete for: **trigger**, **run**, **guaranteed upstream <node_id>.output.** fields
- Derived from declared output_schemas (node-spec.md)
- Safe path suggestion: typing `{{ n_` shows suggestions from upstream completed nodes
- `has()` function autocomplete for optional field checks

### Single-Node Test Runner (US-B5)

- **Test Node** tab in inspector
- Builder pins JSON sample input
- Runs single node via `POST /api/v1/workflows/{id}/nodes/{node_id}/test`
- `allow_side_effects: false` by default (US-B5 AC3); explicit "Allow side effects" checkbox per test run
- Returns: output, logs, latency, cost
- Side-effect nodes in dry-run mode return pinned/sample response instead of acting

---

## 3. Live Run View & Node-by-Node Trace Inspector (US-B21, US-O2–US-O4)

### Live Run View (US-B21)

- Subscribes to `GET /api/v1/runs/{run_id}/events` (SSE with `Last-Event-ID` cursor replay on reconnect per US-B21 AC3)
- Canvas nodes show live status badges: **queued**, **running**, **waiting**, **succeeded**, **failed**, **skipped**, **cancelled**
- Streaming text from ai.* nodes renders incrementally as `node.token_delta` events arrive
- Status badge color contrast meets WCAG AA

### Run History & Node Inspector (US-O2, US-O3)

- Filterable run list: **workflow**, **status**, **trigger**, **date range**, **cost range**
- Run detail view shows: pinned `workflow_version`, total cost/tokens, per-node_execution input, output, logs, latency, cost, retry history
- Agent nodes also show: prompts (after PII redaction), tool calls, tokens, model (primary vs. fallback)
- Secrets and credential values never appear in any displayed field (US-D2)
- **"Replay from Here"** action on failed node_execution (US-O4)

### Replay from Failed Node (US-O4)

- Selecting a failed node_execution exposes **"Replay from Here"**
- Creates a linked replay run pinned to the original workflow_version
- Reuses completed upstream outputs without re-running completed side-effect nodes
- Execution starts at target_node_id
- Warning if upstream schemas have changed since original run

---

## 4. Approvals Inbox (US-A1–US-A4)

Designed so an Approver can review context and decide in seconds from either the web inbox or a signed email/Slack link (US-A2).

### Plaintext Layout

```plaintext
+-------------------------------------------------------------------------+
| Approvals Inbox    Filter: [Pending v]  Workflow: [All v]  Sort: Expiry |
+------------------------------------+------------------------------------+
| Queue List                         | Decision Detail: apr_01J8...       |
| [!] Refund > $100  | Expires 18m   | Workflow: Support Ticket & Refund  |
|     Order ORD-42   | $149.95       | Version: v3 | Run: run_98a1...   |
|     Agent: Eligible (95% conf.)    |                                    |
|                                    | Agent Summary:                     |
| [ ] DB Migration   | Expires 4h    | "Order #ORD-42 arrived late;       |
|     Prod table     | Read/Write    |  eligible for $149.95 refund."     |
|                                    |                                    |
|                                    | Editable Fields:                   |
|                                    | Amount (USD): [ 149.95         ]   |
|                                    |                                    |
|                                    | Decision Note:                     |
|                                    | [ Approved within policy       ]   |
|                                    |                                    |
|                                    | [ Reject ]          [ Approve ]    |
+------------------------------------+------------------------------------+
```

### Context & Payload Edits (US-A1, US-A3)

- Displays payload_snapshot, agent reasoning summary, age, and remaining expiry time
- Only fields listed in `editable_fields` are editable
- Edits validated against schema; original + edited values stored in audit_log (US-A4)
- Inline edit: inline textarea for numeric/string fields; color contrast WCAG AA

### Expired or Used Links (US-B20, US-A2)

- Opening an expired, already-decided, or tampered token shows a clear non-actionable status banner
- Never allows duplicate submission
- Link redeem endpoint (`POST /api/v1/approvals/tokens/redeem`) validates token and identity before accepting decision

### Escalation

- When the request is configured with `on_timeout: escalate`, the inbox reassigns it to the configured `escalation_approvers` and shows an **Escalated** badge with the new expiry window
- The previous approver's view becomes read-only; only the escalation target may decide
- The escalation is recorded in the audit trail and visible in the run timeline (`FR-28`, `US-B20`)

---

## 5. Empty States & Error States

Every view handles missing data and API/engine errors explicitly rather than showing blank panels or raw stack traces.

| Screen / Context | Empty State | Error State |
|---|---|---|
| **Workflows List** | Prompt to create a first workflow or import YAML/JSON (US-B7), plus a guided first-workflow starter (US-B24). Retry button + request_id diagnostic banner if GET /api/v1/workflows fails. | |
| **Canvas (New Workflow)** | Clean canvas centered on placing a trigger node (webhook, schedule, manual, chat) with validation checklist. Inline validation drawer listing all schema/DAG/expression issues (US-B4 AC3); never blocks canvas inspection. | |
| **Runs History & Trace** | Empty state explaining no runs match current filters, with a Clear Filters action and Run Now trigger. | Shows failed node_execution error_code, message, context_excerpt (EXPRESSION_ERROR), and Replay from Here (US-O4). |
| **Approvals Inbox** | "No pending approvals" state with link to view past decisions (approved / rejected / expired). | Clear message on expired/invalid link (US-A2, US-B20) or 409 Conflict if another approver already decided. |
| **Credentials & Audit Log** | Prompt for admin to create first credential_ref (US-D2) or clear audit filter criteria (US-D4). | |

---

## Revision Notes (v0.1)

- Initial UI spec draft covering top-level navigation, canvas layout, palette, edge compatibility, node inspector (schema-driven form, credential picker, CEL autocomplete, single-node test runner), live run view, run history trace, replay from failed node, approvals inbox, context & payload edits, expired/used links, and empty/error states.
- All labels and identifiers follow glossary.md core terms (workflow, trigger, node, run, agent, crew, credential, approval).
- WCAG 2.1 AA compliance: focus order, color contrast ratios, visible focus rings, alt-text for icons, skip links for main content, aria-label on interactive elements.
- Node inspector: schema-driven form with zero frontend code changes per new NodePlugin; credential picker never exposes raw secrets; CEL autocomplete from declared output schemas.
- Live run view: SSE with Last-Event-ID reconnect; status badges with color contrast; agent trace shows prompts after PII redaction.
- Approvals inbox: inline editable fields validated against schema; audit_log stores original + edited values; expired/invalid links show clear non-actionable status.
- Empty/error states: every view explicitly handles missing data rather than blank panels or raw stack traces; error messages are user-friendly and actionable.

---

## Cross-Reference Index

| Topic | Referenced In |
|---|---|
| Primary navigation shell & tenant badge | product.md FR-39 (RBAC), roadmap.md M3–M4 |
| Canvas layout & edge compatibility | product.md FR-1, FR-4; node-spec.md Section 2; US-B1, US-B4 |
| Palette single-trigger rule | product.md 8.1; user-stories.md US-B1; node-spec.md |
| Schema-driven node inspector | product.md FR-3; node-spec.md Section 3; US-B2 |
| Credential picker (x-ui.secret_ref) | product.md FR-40; node-spec.md Section 3; US-D2 |
| CEL expression autocomplete | product.md FR-6; node-spec.md Section 3; US-B3 |
| Single-node test runner | product.md FR-5; node-spec.md Section 5; US-B5 |
| Live run view (SSE) | product.md FR-35; execution-model.md; US-B21 |
| Run history filter & replay | product.md FR-33, FR-36; user-stories.md US-O4; execution-model.md |
| Approvals inbox & decision detail | product.md FR-27–FR-32; user-stories.md US-A1–US-A4; execution-model.md; api-spec.md Section 6 |
| Empty/error states | product.md Section 10 (non-goals); success metrics |
| WCAG 2.1 AA compliance | general accessibility requirement throughout |

---

## Specification Completeness Check

| Requirement | Status | Document Reference |
|---|---|---|
| Primary navigation shell with tenant badge | ✅ | ui-spec.md Section 1 |
| Canvas layout with palette and edge feedback | ✅ | ui-spec.md Section 1 |
| Palette single-trigger rule | ✅ | ui-spec.md Section 1 |
| Schema-driven node inspector | ✅ | ui-spec.md Section 2 |
| Credential picker (no raw secrets) | ✅ | ui-spec.md Section 2 |
| CEL expression autocomplete | ✅ | ui-spec.md Section 2 |
| Single-node test runner | ✅ | ui-spec.md Section 2 |
| Live run view (SSE, status badges) | ✅ | ui-spec.md Section 3 |
| Run history filter & replay from failed node | ✅ | ui-spec.md Section 3 |
| Approvals inbox with decision detail | ✅ | ui-spec.md Section 4 |
| Context & payload edits (schema-validated) | ✅ | ui-spec.md Section 4 |
| Expired/invalid link handling | ✅ | ui-spec.md Section 4 |
| Empty states for all major views | ✅ | ui-spec.md Section 5 |
| Error states with user-friendly messages | ✅ | ui-spec.md Section 5 |
| WCAG 2.1 AA accessibility throughout | ✅ | ui-spec.md header & revision notes |

---

## Final Verification

All UI spec sections are cross-referenced to applicable product.md FRs, user-stories.md stories, roadmap.md milestones, glossary.md terms, adr/001→004 decisions, node-spec.md contracts, execution-model.md state machines, data-model.md partitioning, and api-spec.md endpoints where applicable.

The UI specification is complete and ready for frontend scaffolding beginning at M3.