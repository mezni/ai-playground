Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1, `data-model.md` v0.1, `expression-language.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

api-spec.md defines the HTTP/REST, webhook ingress, and Server-Sent Events (SSE) / WebSocket streaming contract for malga-flow (FastAPI control & query plane) prior to building the frontend (M3) or completing the engine (M1). All resource names and identifiers align with glossary.md (workflow, workflow_version, trigger, node, run, node_execution, agent, crew, credential_ref, and approval_request) and data-model.md (tenant_id scoping and RLS).

---

## 1. API Conventions

### 1.1 Base URL & Versioning

| Item | Contract |
|---|---|
| **Base URL** | `https://{host}/api/v1` for control/query; `wss://{host}/ws/v1` for WebSocket streaming. |
| **API version** | The path segment (`v1`) versions the HTTP contract. Additive fields are non-breaking; removals or semantic changes require `v2`. |
| **Workflow spec version** | Independent of the API version; carried as `spec_version` in the workflow document (workflow-spec.md). |
| **Deprecation** | Deprecated endpoints/fields return `Deprecation` and `Sunset` headers and remain available for at least one minor release. |
| **OpenAPI** | `GET /api/v1/openapi.json`; generated from FastAPI models and checked in CI for breaking changes. |
| **Content types** | `application/json` for APIs; `application/yaml` or `application/json` for workflow import/export; `text/event-stream` for SSE. |

### 1.2 Authentication & Tenant Scope

| Caller | Mechanism | Notes |
|---|---|---|
| **Web UI / human users** | OIDC/OAuth 2.0 bearer JWT (`Authorization: Bearer <jwt>`) | Issuer, audience, signature, expiry, and `sub` are verified on every request. |
| **Service / CI** | Scoped service API key (`Authorization: Bearer mfk_...`) | Keys are tenant-bound, role-scoped, rotatable, and never exposed in browser code. |
| **Webhook triggers** | HMAC-SHA256 signature (see §4.2) | Webhooks do not use bearer auth; they are bound to one active trigger. |
| **Approval links** | Signed single-use token (see §6.3) | Token is verified and redeemed before a decision is accepted. |

- **Tenant derivation:** `tenant_id` is derived from the authenticated principal (JWT claim or API key record). Clients never supply `tenant_id` in a path, query, or body. Cross-tenant IDs return `404` (not `403`) to avoid resource enumeration.
- **RLS context:** The API sets `SET LOCAL app.current_tenant_id = :tenant_id` on the transaction before any repository call (data-model.md §5).
- **Approver scope:** An approver may read only approval_requests assigned to them, their roles, or their groups.

### 1.3 Authorization

Roles are `admin`, `builder`, `operator`, and `approver` (security-privacy-compliance-spec.md §2). A user may hold multiple roles. The API enforces the RBAC matrix server-side; the UI merely hides unavailable actions.

| Capability | admin | builder | operator | approver |
|---|---|---|---|---|
| Create/edit/version/export/import workflows | Yes | Yes | No | No |
| Trigger manual runs and test nodes | Yes | Yes | Yes | No |
| View run history, traces, live stream | Yes | Yes | Yes | Limited (linked runs) |
| Cancel runs and replay from a failed node | Yes | No | Yes | No |
| Decide approval_requests | Yes | No | No | Yes |
| Manage credentials | Yes | No | No | No |
| Configure budgets, roles, audit log | Yes | No | Read budgets | No |

### 1.4 Request & Response Format

- **Request bodies:** JSON object at the top level. Unknown fields are rejected with `VALIDATION_FAILED` unless the endpoint explicitly accepts extension metadata.
- **Response envelope:** Single resources are returned as the resource object. Collections use `{ "data": [...], "next_cursor": "...", "has_more": false }`.
- **Nulls:** Optional absent fields may be omitted; explicit `null` means "no value". `PATCH` uses JSON Merge Patch semantics; `null` clears a field.
- **Canonical workflow document:** `workflow-spec.md` JSON is the source of truth; YAML is a serialization. The API never stores comments or formatting.
- **Field naming:** `snake_case` in JSON, matching database and spec identifiers.
- **Request IDs:** Every response carries `X-Request-ID`; clients may send one and it is echoed. Errors include `request_id`.

### 1.5 Error Envelope

All non-2xx responses use one envelope:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Workflow spec failed validation",
    "details": [
      { "path": "nodes[2].config.max_steps", "code": "MIN_VALUE", "message": "must be >= 1" }
    ],
    "request_id": "req_01J8X9K2M4P6Q8R0S2T4V6W8"
  }
}
```

| HTTP | Error code | Meaning |
|---|---|---|
| 400 | `VALIDATION_FAILED` | Malformed body or spec validation failure; `details` lists every field error. |
| 401 | `UNAUTHORIZED` | Missing/invalid credentials, webhook signature, or approval token. |
| 403 | `FORBIDDEN` | Authenticated but lacking the required role/scope. |
| 404 | `NOT_FOUND` | Resource does not exist in the caller's tenant. |
| 405 | `METHOD_NOT_ALLOWED` | Wrong HTTP method for the resource. |
| 409 | `CONFLICT` | Version/state conflict (e.g., stale `If-Match`, approval already decided). |
| 409 | `IDEMPOTENCY_CONFLICT` | Same `Idempotency-Key` reused with a different request body. |
| 410 | `GONE` | Approval link expired, used, or revoked. |
| 413 | `PAYLOAD_TOO_LARGE` | Webhook or upload exceeds the configured limit. |
| 422 | `SPEC_VERSION_UNSUPPORTED` | Unknown `spec_version`; details name supported versions. |
| 429 | `RATE_LIMITED` | Per-tenant, per-principal, or per-webhook rate limit exceeded. |
| 500 | `INTERNAL` | Unexpected server error; no stack trace or secret is returned. |
| 503 | `UNAVAILABLE` | Dependency (PostgreSQL, Temporal, LLM Gateway) unavailable; retryable. |

Node-level runtime errors use the error codes in node-spec.md §4 (`EXPRESSION_ERROR`, `INPUT_VALIDATION_ERROR`, `OUTPUT_VALIDATION_ERROR`, `TRANSIENT_NETWORK_ERROR`, `PROVIDER_ERROR`, `PERMISSION_OR_AUTH_ERROR`, `BUDGET_EXCEEDED`, `SANDBOX_VIOLATION`, `APPROVAL_REJECTED_OR_TIMED_OUT`). They appear in run/node responses, not as the HTTP error for the API request that created the run.

### 1.6 Pagination, Filtering & Sorting

- **Cursor pagination:** `?limit=50&cursor=<opaque>`; `limit` defaults to 50 and is capped at 200. Cursors encode `(created_at, id)` and are opaque to clients.
- **Filtering:** Documented per endpoint; repeated query parameters are OR, different parameters are AND.
- **Sorting:** `?sort=-created_at` (descending) or `?sort=created_at`; allowed fields are documented per endpoint.
- **Time filters:** ISO 8601 with timezone (`2026-12-04T00:00:00Z`); ranges are inclusive of `from` and exclusive of `to`.
- **Cost filters:** Decimal USD strings (`"0.25"`), never floats in query strings.

### 1.7 Idempotency & Concurrency

| Concern | Contract |
|---|---|
| **Idempotent creates** | `POST /workflows`, `POST /workflows/{id}/versions`, `POST /workflows/{id}/runs`, and `POST /runs/{id}/replay` accept `Idempotency-Key`. Replaying the same key and body returns the original response with `Idempotent-Replayed: true`; a different body returns `409 IDEMPOTENCY_CONFLICT`. Keys are scoped by tenant + endpoint and expire after 24 hours. |
| **Optimistic concurrency** | `PATCH /workflows/{id}` and activation endpoints require `If-Match: <etag>` when the workflow has changed since read; mismatch returns `409 CONFLICT`. |
| **Run idempotency** | Side-effect nodes derive their own idempotency key (node-spec.md §4, execution-model.md §4); the API key prevents duplicate run creation. |
| **Immutable versions** | `POST /workflows/{id}/versions` never mutates an existing version. A concurrent save that would reuse a version number returns `409 CONFLICT` with the current version. |

### 1.8 Rate Limits & Quotas

- Responses include `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `Retry-After` on `429`.
- Limits are enforced per tenant, per principal, and per webhook (workflow-spec.md `rate_limit`).
- Concurrency limits are enforced per workflow and per tenant (`US-D6`); excess runs are queued or rejected with `429` according to `policies.concurrency.queue_overflow` (`reject_429` or `queue`).

### 1.9 Identifiers, Timestamps & Money

| Value | Format |
|---|---|
| **IDs** | Prefixed ULIDs: `usr_`, `wf_`, `wfv_`, `trg_`, `whd_`, `run_`, `nex_`, `apr_`, `apt_`, `cred_`, `bpol_`, `aud_`, `eds_`, `ecs_`, `evr_`. Node IDs inside a spec are author-defined strings (`n_classify`). |
| **Timestamps** | RFC 3339 UTC with milliseconds (`2026-12-04T20:00:00.000Z`); durations are integer seconds unless a field says otherwise. |
| **Money** | Decimal USD strings with up to 6 fractional digits (`"0.012500"`); never JSON floats. |
| **Tokens** | Non-negative integers; `tokens_input` and `tokens_output` reported separately. |
| **Hashes** | Hex-encoded SHA-256 unless a field says otherwise. |

---

## 2. Resource Overview

| Resource | Primary endpoints | Glossary term |
|---|---|---|
| Workflow | `/workflows` | workflow |
| Workflow version | `/workflows/{workflow_id}/versions` | workflow_version |
| Trigger | `/workflows/{workflow_id}/triggers`, `/webhooks/{tenant_slug}{trigger_path}` | trigger |
| Node type | `/node-types` | node |
| Run | `/workflows/{workflow_id}/runs`, `/runs` | run |
| Node execution | `/runs/{run_id}/nodes` | node_execution |
| Run event stream | `/runs/{run_id}/events`, `/ws/v1/runs/{run_id}` | run / node_execution |
| Approval | `/approvals` | approval_request |
| Credential | `/credentials` | credential_ref |
| Budget | `/budget-policies` | budget policy / limit |
| Audit | `/audit-log` | audit log |
| Eval dataset | `/eval-datasets` | eval dataset / case |

---

## 3. Workflow & Version API

### 3.1 Endpoint Summary

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/workflows` | builder, admin | Create a workflow and its first draft version. |
| `GET` | `/workflows` | all authenticated | List workflows visible to the tenant. |
| `GET` | `/workflows/{workflow_id}` | all authenticated | Get workflow metadata and current version pointer. |
| `PATCH` | `/workflows/{workflow_id}` | builder, admin | Update name, description, tags, or archive state. |
| `DELETE` | `/workflows/{workflow_id}` | builder, admin | Soft-delete a workflow. |
| `POST` | `/workflows/{workflow_id}/versions` | builder, admin | Save a new immutable workflow_version. |
| `GET` | `/workflows/{workflow_id}/versions` | all authenticated | List versions. |
| `GET` | `/workflows/{workflow_id}/versions/{version_number}` | all authenticated | Get one version. |
| `POST` | `/workflows/{workflow_id}/validate` | builder, admin | Validate a candidate spec without saving. |
| `GET` | `/workflows/{workflow_id}/versions/{version_number}/export` | builder, admin | Export YAML/JSON. |
| `POST` | `/workflows/import` | builder, admin | Import YAML/JSON as a new workflow/version. |
| `POST` | `/workflows/{workflow_id}/versions/{version_number}/activate` | builder, admin | Activate the version's trigger. |
| `POST` | `/workflows/{workflow_id}/versions/{version_number}/deactivate` | builder, admin | Deactivate the version's trigger. |
| `GET` | `/workflows/{workflow_id}/versions/{from}/diff/{to}` | builder, admin | Version diff (P1). |
| `POST` | `/workflows/{workflow_id}/nodes/{node_id}/test` | builder, operator, admin | Test one node with pinned input. |
| `GET` | `/node-types` | all authenticated | List registered node manifests. |
| `GET` | `/node-types/{type}` | all authenticated | Get one node manifest and schemas. |

### 3.2 Create a Workflow

`POST /workflows`

```json
{
  "slug": "support-refund-triage",
  "name": "Support Ticket & Refund Triage",
  "description": "Classifies tickets and routes high-value refunds for approval.",
  "tags": ["support", "mvp-use-case-1"]
}
```

- Creates `workflow` plus an immutable draft `workflow_version` (version `1`) containing a minimal valid spec with `trigger: null` and no nodes.
- `slug` is unique per tenant, lowercase, 3–64 characters, `[a-z0-9-]`.
- Response `201` includes `{ workflow, version }`.

### 3.3 Save an Immutable Version

`POST /workflows/{workflow_id}/versions`

```json
{
  "spec": { "spec_version": "1.0", "workflow": { "...": "..." }, "version": { "...": "..." }, "nodes": [], "edges": [] },
  "spec_format": "json",
  "changelog": "Added approval checkpoint above $100 USD",
  "base_version": 3
}
```

- The server validates the whole document (workflow-spec.md §3), assigns `version.number = current + 1`, and stores a full snapshot.
- `base_version` enables optimistic concurrency: if the workflow's current version is no longer `base_version`, return `409 CONFLICT`.
- The payload may alternatively be raw YAML (`Content-Type: application/yaml`) with the same response shape.
- Response `201` returns the version metadata; a validation failure returns `400 VALIDATION_FAILED` with every error in `details`.
- Saving never mutates runs pinned to older versions (`US-B6 AC2`).

### 3.4 Validate a Spec

`POST /workflows/{workflow_id}/validate`

```json
{ "spec": { "...": "..." }, "mode": "save" }
```

`mode` is `save` (blocking errors only) or `activate` (also enforces exactly one trigger and reachability). Response:

```json
{
  "valid": false,
  "errors": [
    { "path": "nodes[1].config.max_steps", "code": "MIN_VALUE", "message": "must be >= 1", "severity": "error" }
  ],
  "warnings": [
    { "path": "edges[3]", "code": "UNKNOWN_UPSTREAM_SCHEMA", "message": "Upstream output schema is dynamic", "severity": "warning" }
  ]
}
```

The validator returns all field-level errors, not only the first (workflow-spec.md §3).

### 3.5 List & Get Versions

- `GET /workflows/{workflow_id}/versions?limit=50&cursor=...&sort=-version_number`
- `GET /workflows/{workflow_id}/versions/{version_number}` returns metadata plus `spec` and `spec_sha256`.
- Version metadata: `id`, `workflow_id`, `version_number`, `spec_version`, `created_at`, `created_by`, `changelog`, `spec_sha256`, `is_active`.

### 3.6 Export & Import

- `GET /workflows/{workflow_id}/versions/{version_number}/export?format=yaml|json` returns the canonical document with `Content-Disposition: attachment`.
- `POST /workflows/import` accepts `application/yaml` or `application/json` and optional `?workflow_id=` to append a version to an existing workflow. Without `workflow_id`, a new workflow is created.
- Import uses the same validator as save. Unsupported `spec_version` returns `422 SPEC_VERSION_UNSUPPORTED` naming the supported versions.
- Round-trip export → import preserves all semantic fields (`US-B7`).

### 3.7 Activate & Deactivate

`POST /workflows/{workflow_id}/versions/{version_number}/activate`

- Requires the version to be valid in `activate` mode and to have exactly one trigger.
- Atomically sets `workflow.active_version_id`, materializes the trigger row, and enables webhook/schedule ingress.
- A second active version replaces the first; in-flight runs stay pinned to their original version.
- Response includes the active `trigger` and its public URL.

`POST .../deactivate` disables ingress for that version. Existing runs are not cancelled.

### 3.8 Version Diff (P1)

`GET /workflows/{workflow_id}/versions/{from}/diff/{to}` returns a structured diff:

```json
{
  "from": 2,
  "to": 3,
  "changes": [
    { "path": "nodes[4]", "kind": "added", "summary": "control.approval" },
    { "path": "nodes[2].config.model", "kind": "changed", "before": "gpt-4o-mini", "after": "gpt-4o" }
  ]
}
```

### 3.9 Node Type Registry

- `GET /node-types?category=ai&cursor=...` returns `{ type, category, display_name, description, version, config_schema, input_schema, output_schema, ports, side_effect_level, sandbox_required }`.
- `GET /node-types/{type}` returns one manifest. The UI palette and inspector are generated from this response (node-spec.md §1, §3).
- The registry is populated from backend `NodePlugin` modules at startup; adding a node requires no frontend change.

### 3.10 Test a Single Node

`POST /workflows/{workflow_id}/nodes/{node_id}/test`

```json
{
  "version": 3,
  "input": { "text": "My order arrived late" },
  "config_override": { "max_tokens": 256 },
  "allow_side_effects": false
}
```

- Runs only the selected node against pinned input, without creating a production run.
- `allow_side_effects: false` (default) forces write nodes into dry-run mode and returns a pinned/sample response (`US-B5 AC3`).
- Response: `{ output, logs, latency_ms, cost_usd, tokens, dry_run }`.
- Requires `builder`, `operator`, or `admin`.

---

## 4. Trigger & Webhook Ingress

### 4.1 Trigger Endpoints

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/workflows/{workflow_id}/triggers` | all authenticated | List triggers for the active version. |
| `GET` | `/workflows/{workflow_id}/triggers/{trigger_id}` | all authenticated | Get trigger config and status. |
| `POST` | `/workflows/{workflow_id}/triggers/{trigger_id}/rotate-secret` | builder, admin | Rotate the webhook HMAC credential reference. |
| `POST` | `/workflows/{workflow_id}/triggers/{trigger_id}/test` | builder, operator, admin | Send a signed test delivery (non-production). |

Trigger state is derived from the active workflow_version. Schedule and chat triggers are managed by the engine; webhook triggers are exposed at the public ingress.

### 4.2 Public Webhook Ingress

`POST /webhooks/{tenant_slug}{trigger_path}`

- `trigger_path` is the `config.path` from the workflow spec (for example `/support-ticket`); the full public URL is `/webhooks/acme/support-ticket`.
- The path is unique per tenant. Activation rejects a collision with `409 CONFLICT`.
- The trigger must be active; otherwise return `404 NOT_FOUND` (do not reveal inactive workflows).

**Signature headers**

| Header | Value |
|---|---|
| `X-Malga-Signature` | `t=<unix-seconds>,v1=<hex-hmac-sha256>` |
| `X-Malga-Delivery-Id` | Producer-generated unique delivery ID (also accepted from the spec's configured header). |
| `X-Malga-Timestamp` | Optional; if present it must match `t` within the replay window. |
| `Content-Type` | `application/json` (or the trigger's declared content type). |

**Verification**

1. Resolve the trigger by tenant + path without revealing whether it exists.
2. Reject if the timestamp is outside ±300 seconds.
3. Compute `HMAC-SHA256(secret, timestamp + "." + raw_body)` and compare in constant time.
4. Enforce the per-webhook rate limit (`429`).
5. Enforce the payload size limit (`413`, default 1 MiB).
6. Deduplicate on `(tenant_id, trigger_id, delivery_id)` within the configured `window_sec`. A duplicate is acknowledged but starts no run (`US-S1 AC2`).
7. Create the run with the raw body as `trigger.body` and enqueue it on the durable engine.

**Responses**

| HTTP | Body | Meaning |
|---|---|---|
| `202` | `{ "run_id": "run_...", "delivery_id": "..." }` | Run accepted. |
| `200` | `{ "duplicate": true, "run_id": "run_..." }` | Duplicate within the replay window. |
| `401` | Error envelope | Missing/invalid signature. |
| `404` | Error envelope | No active trigger. |
| `413` | Error envelope | Payload too large. |
| `429` | Error envelope + `Retry-After` | Rate limit exceeded. |

Webhook rejections are logged without payload secrets and counted in metrics (`US-S1 AC4`).

---

## 5. Run API

### 5.1 Endpoint Summary

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/workflows/{workflow_id}/runs` | builder, operator, admin | Start a manual/API run. |
| `GET` | `/runs` | all authenticated | List runs with filters. |
| `GET` | `/runs/{run_id}` | all authenticated | Get run detail. |
| `GET` | `/runs/{run_id}/nodes` | all authenticated | List node_executions. |
| `GET` | `/runs/{run_id}/nodes/{node_execution_id}` | all authenticated | Get one node_execution and trace. |
| `POST` | `/runs/{run_id}/cancel` | operator, admin | Cancel a run. |
| `POST` | `/runs/{run_id}/replay` | operator, admin | Replay from a failed node or fork. |
| `GET` | `/runs/{run_id}/events` | all authenticated | SSE live/replay stream. |
| `GET` | `/ws/v1/runs/{run_id}` | all authenticated | WebSocket equivalent (optional). |

### 5.2 Start a Run

`POST /workflows/{workflow_id}/runs`

```json
{
  "version": 3,
  "trigger_id": "trg_manual_1",
  "input": { "ticket_id": "T-1042" },
  "idempotency_key": "manual-2026-12-04-T-1042"
}
```

- `version` defaults to the active version; a builder may run a non-active version with `mode: "test"`.
- `trigger_id` is optional for manual runs and required for non-manual trigger emulation.
- `input` is validated against the trigger's input schema.
- Response `202`: `{ "run_id": "run_...", "status": "queued", "workflow_version": 3 }`.
- Runs record `trigger_payload`, `workflow_version_id`, `tenant_id`, and the initiating principal.

### 5.3 List & Get Runs

`GET /runs?status=failed&workflow_id=wf_...&trigger_type=webhook&from=...&to=...&min_cost=...&max_cost=...&sort=-created_at&limit=50&cursor=...`

- Filters: `workflow_id`, `status`, `trigger_type`, `from`, `to`, `min_cost`, `max_cost`, `parent_run_id`, `replayed_from_run_id`.
- Each row: `id`, `workflow_id`, `workflow_version`, `status`, `trigger_type`, `started_at`, `completed_at`, `duration_ms`, `cost_usd`, `steps_used`.
- `GET /runs/{run_id}` adds `input`, `output`, `error`, `node_executions` summary, `budget` snapshot, and replay linkage.

### 5.4 Node Executions

`GET /runs/{run_id}/nodes?state=failed&node_type=ai.agent`

- Returns each attempt as a separate `node_execution` with `node_id`, `node_type`, `attempt`, `state`, `waiting_reason`, `item_index`, `input`, `output`, `error_code`, `error_detail`, `latency_ms`, `cost_usd`, `tokens`, and `trace_events`.
- Agent/crew traces include prompts after PII redaction, model selection (primary/fallback), tool calls, token counts, and cost. Raw secrets are excluded (`US-D2`).
- `GET /runs/{run_id}/nodes/{node_execution_id}` returns the full trace and retry history.

### 5.5 Cancel a Run

`POST /runs/{run_id}/cancel`

```json
{ "reason": "Operator cancelled after upstream incident" }
```

- Transitions the run toward `cancelled`, stops new nodes, lets in-flight activities finish or time out, closes pending approval_requests, and writes an audit_log entry (`US-O1`).
- Returns `202` with the updated run; `409 CONFLICT` if the run is already terminal.

### 5.6 Replay & Fork

`POST /runs/{run_id}/replay`

```json
{
  "target_node_id": "n_refund_api",
  "mode": "replay",
  "idempotency_key": "replay-run_...-n_refund_api"
}
```

| Mode | Behavior |
|---|---|
| `replay` (default) | Creates a new run pinned to the original workflow_version, reuses completed upstream outputs, and starts at `target_node_id`. Upstream side-effect nodes are not re-executed (`US-O4`). |
| `fork` | Creates a new run against the latest active version, warns if upstream schemas changed, and does not reuse incompatible outputs. |

Response `202`: `{ "run_id": "run_...", "replayed_from_run_id": "run_...", "workflow_version": 3 }`. The new run is linked via `replayed_from_run_id` and records the initiating principal.

### 5.7 Run Event Stream (SSE)

`GET /runs/{run_id}/events`

- `Accept: text/event-stream`; response is `Cache-Control: no-cache`, `Connection: keep-alive`, `X-Accel-Buffering: no`.
- The server replays events after `Last-Event-ID` (or `?after=<seq>`) before streaming live events (`US-B21 AC3`).
- Heartbeat comment every 15 seconds (`: heartbeat`).
- Event envelope:

```text
id: 42
event: node.status
data: {"run_id":"run_...","node_execution_id":"nex_...","node_id":"n_classify","state":"running","attempt":1,"ts":"2026-12-04T20:00:01.000Z"}
```

| Event | Payload |
|---|---|
| `run.status` | `run_id`, `status`, `workflow_version`, `ts` |
| `node.status` | `run_id`, `node_execution_id`, `node_id`, `state`, `attempt`, `waiting_reason`, `ts` |
| `node.token_delta` | `run_id`, `node_execution_id`, `node_id`, `delta`, `sequence`, `ts` |
| `node.log` | `run_id`, `node_execution_id`, `level`, `message`, `ts` |
| `approval.requested` | `run_id`, `approval_request_id`, `expires_at`, `context_summary` |
| `budget.updated` | `run_id`, `cost_usd`, `remaining_usd`, `scope` |
| `run.completed` | `run_id`, `status`, `output_summary`, `cost_usd`, `ts` |
| `heartbeat` | `ts` (or an SSE comment) |

- Event `id` is the monotonically increasing `run_event.seq` for that run; clients reconnect with `Last-Event-ID: <seq>`.
- A stream ends after `run.completed`, `run.failed`, `run.cancelled`, or `run.budget_exceeded`.
- Authorization is re-checked on connect; an approver may stream only linked runs.
- For long streams, the server may close and the client reconnects with the last event ID; the replay window is at least 24 hours (configurable).

### 5.8 WebSocket Stream (Optional)

`GET /ws/v1/runs/{run_id}` with `Upgrade: websocket`.

- Same event envelope as SSE, plus `{ "type": "subscribe", "after": 42 }` and `{ "type": "unsubscribe" }` client messages.
- Used only when SSE is unavailable (for example, some corporate proxies). SSE is the primary transport.

---

## 6. Approval API

### 6.1 Endpoint Summary

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/approvals` | approver, admin | List pending/decided approval_requests. |
| `GET` | `/approvals/{approval_request_id}` | approver, admin | Get one request with context. |
| `POST` | `/approvals/{approval_request_id}/decision` | approver, admin | Approve, reject, or edit-then-approve. |
| `POST` | `/approvals/tokens/redeem` | public with token | Redeem a signed link into a short-lived approval session. |
| `POST` | `/approvals/{approval_request_id}/resend` | admin | Resend notifications. |

### 6.2 List & Get

`GET /approvals?status=pending&assignee=me&workflow_id=wf_...&sort=expires_at`

- An approver sees only requests assigned to their user, roles, or groups. Admin sees all in the tenant.
- Response includes `approval_request_id`, `run_id`, `workflow_id`, `workflow_version`, `node_id`, `status`, `expires_at`, `age_sec`, `context_fields` summary.
- `GET /approvals/{id}` adds `payload_snapshot`, `editable_fields`, `agent_summary`, `original_values`, and `decision` if resolved.

### 6.3 Decide

`POST /approvals/{approval_request_id}/decision`

```json
{
  "decision": "approve",
  "note": "Approved within policy",
  "edits": { "amount_usd": 139.95 }
}
```

| Field | Rules |
|---|---|
| `decision` | `approve` or `reject`. |
| `note` | Optional, max 2,000 characters; audited. |
| `edits` | Only keys in `editable_fields`; values validated against the node's schema; original + edited values audited (`US-A3`, `US-A4`). |

- `409 CONFLICT` if the request is already decided, expired, or cancelled.
- On approve/reject the engine resumes the run; on reject it routes to the `rejected` port.
- On timeout the configured `on_timeout` behavior applies: `reject` → `timed_out`/rejected path, `fail_run` → `failed`, or `escalate` → reassign to `escalation_approvers` and record outcome `escalated` (`FR-28`, `US-B20`).

### 6.4 Signed Link Redemption

`POST /approvals/tokens/redeem`

```json
{ "token": "eyJ...signed-single-use-token" }
```

- The token is verified (signature, expiry, single-use, identity binding) and exchanged for a short-lived approval session scoped to one `approval_request_id`.
- `410 GONE` for expired, used, tampered, or revoked tokens; the client shows a non-actionable status page (`US-A2`).
- If the approver is not logged in, the redeem response includes the OIDC redirect; the decision is accepted only after identity verification.
- Redemption and decisions are audited with the approver identity, channel, and request ID.

---

## 7. Credential API

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/credentials` | admin | List credential metadata (never secret values). |
| `POST` | `/credentials` | admin | Create a credential and return its `credential_ref`. |
| `POST` | `/credentials/{credential_ref}/rotate` | admin | Rotate the secret under a new key version. |
| `POST` | `/credentials/{credential_ref}/revoke` | admin | Revoke; new resolutions fail. |
| `GET` | `/credentials/{credential_ref}/usage` | admin | List workflows/runs that reference it. |

Create body:

```json
{
  "name": "Payments API",
  "provider": "http",
  "secret": "sk_live_...",
  "allowed_roles": ["builder"],
  "allowed_workflow_ids": ["wf_..."]
}
```

- Response `201`: `{ "credential_ref": "cred_...", "name": "...", "created_at": "...", "rotated_at": null, "revoked_at": null }`. The secret is never returned.
- Secrets are encrypted at rest and resolved only inside the execution boundary (security-privacy-compliance-spec.md §3).
- Revocation immediately blocks new executions; in-flight calls already authorized may complete and are audited.

---

## 8. Budget API

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/budget-policies` | admin, operator (read) | List tenant/workflow/run budgets. |
| `POST` | `/budget-policies` | admin | Create a budget policy. |
| `PATCH` | `/budget-policies/{budget_policy_id}` | admin | Update limits. |
| `DELETE` | `/budget-policies/{budget_policy_id}` | admin | Remove a policy (existing runs keep their snapshot). |
| `GET` | `/budget-policies/{budget_policy_id}/usage` | admin, operator | Current spend and remaining budget. |

Policy body:

```json
{
  "scope": "workflow",
  "workflow_id": "wf_...",
  "max_cost_usd": "25.000000",
  "max_steps": 500,
  "max_duration_sec": 3600,
  "max_concurrent_runs": 10,
  "window": "per_day"
}
```

- `scope` is `tenant`, `workflow`, or `run`; `run` policies are snapshotted onto the run at creation.
- The lowest applicable limit wins; budget changes are audited.
- Enforcement is pre-flight + post-call with bounded overshoot (execution-model.md §4).

---

## 9. Audit API

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/audit-log` | admin | Filter and page audit entries. |
| `GET` | `/audit-log/export` | admin | Export CSV/JSON for a time range. |

- Filters: `actor_id`, `action`, `resource_type`, `resource_id`, `from`, `to`, `request_id`.
- Entries are append-only and immutable; `PATCH`/`DELETE` return `405`.
- Exported secrets are never included; metadata is sanitized (`US-D4`).

---

## 10. Evaluation API (M2+)

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/eval-datasets` | builder, admin | List datasets. |
| `POST` | `/eval-datasets` | builder, admin | Create a dataset. |
| `POST` | `/eval-datasets/{dataset_id}/cases` | builder, admin | Add a case (input, expected output/assertions, mocks, tags). |
| `POST` | `/eval-datasets/{dataset_id}/runs` | builder, admin | Run the dataset against a workflow_version. |
| `GET` | `/eval-runs/{eval_run_id}` | builder, admin | Get pass rate, cost, latency, per-case results. |

- Eval runs use mocked/sandboxed side effects (`US-B22 AC2`).
- CI uses the CLI, not the API; the API backs the UI and “Add to Eval Set” flow (`US-B23`).

---

## 11. Health & Observability

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/healthz` | none | Liveness (process up). |
| `GET` | `/readyz` | none | Readiness (PostgreSQL, Temporal, LLM Gateway reachable). |
| `GET` | `/metrics` | internal only | Prometheus metrics; never public. |
| `GET` | `/version` | none | API version and build SHA. |

`readyz` returns `503` with dependency status when a required dependency is unavailable. It never includes credentials or tenant data.

---

## 12. Error Code Registry

| Code | HTTP | Retryable | Notes |
|---|---|---|---|
| `VALIDATION_FAILED` | 400 | No | Includes field-level `details`. |
| `UNAUTHORIZED` | 401 | No | Re-authenticate; webhook/signature/token failure. |
| `FORBIDDEN` | 403 | No | Role/scope missing. |
| `NOT_FOUND` | 404 | No | Also used for cross-tenant IDs. |
| `CONFLICT` | 409 | No | State/version conflict. |
| `IDEMPOTENCY_CONFLICT` | 409 | No | Key reused with a different body. |
| `GONE` | 410 | No | Approval token expired/used/revoked. |
| `PAYLOAD_TOO_LARGE` | 413 | No | Reduce payload. |
| `SPEC_VERSION_UNSUPPORTED` | 422 | No | Upgrade the document. |
| `RATE_LIMITED` | 429 | Yes | Honor `Retry-After`. |
| `INTERNAL` | 500 | Maybe | Contact support with `request_id`. |
| `UNAVAILABLE` | 503 | Yes | Dependency outage. |

---

## 13. Security & Compliance Notes

- **No secrets in responses:** credentials, HMAC secrets, bearer tokens, and decrypted payloads are never returned by any endpoint. Error excerpts are redacted (`US-D2`, `US-O3 AC3`).
- **Tenant isolation:** every query runs under RLS; cross-tenant access returns `404` and is audited (`US-D5`).
- **CSRF:** bearer-token APIs are not cookie-authenticated; approval-link flows use SameSite cookies plus token binding.
- **CORS:** allowed origins are explicit per deployment; credentials are not allowed from wildcard origins.
- **Request size limits:** workflow import 10 MiB; webhook 1 MiB; approval note 2,000 characters; expression fields follow expression-language.md limits.
- **Audit:** logins, credential use, approvals, workflow changes, role changes, budget changes, cancellations, and replay/fork actions are audited (`US-D4`).
- **PII:** API responses and traces exclude unredacted PII where redaction is enabled; exports include only workflow definitions, never run payloads or secrets.

---

## Revision Notes (v0.1)

- Initial api-spec.md draft covering conventions, authentication/tenant scope, RBAC, error envelope, pagination, idempotency/concurrency, workflows and immutable versions, validation/import/export, node registry and single-node tests, trigger and webhook ingress (HMAC, dedupe, rate limits), runs and node_executions, SSE/WebSocket streaming with `Last-Event-ID` replay, approvals including signed-link redemption and `escalate`, credentials, budgets, audit, evals, health, and the error-code registry.
- Aligns with `data-model.md` identifiers (`workflow`, `workflow_version`, `trigger`, `run`, `node_execution`, `approval_request`, `credential_ref`) and `tenant_id` RLS scoping.
- Aligns with `execution-model.md` run/node states, `workflow-spec.md` trigger/approval schemas, `node-spec.md` error taxonomy, and `expression-language.md` limits.
- Streaming contract uses SSE as primary and WebSocket as an optional fallback; both share the same event envelope and cursor.
- Webhook URL is tenant-scoped (`/webhooks/{tenant_slug}{trigger_path}`); `trigger_path` is the tenant-relative `config.path`.
- All FR/story references map to `product.md` v0.2 (`FR-5`, `FR-7`, `FR-9`, `FR-14`, `FR-18`, `FR-27`–`FR-32`, `FR-33`–`FR-36`, `FR-39`–`FR-44`) and `user-stories.md` v0.2 (`US-B5`, `US-B6`, `US-B7`, `US-B19`–`US-B21`, `US-A1`–`US-A4`, `US-O1`–`US-O4`, `US-D1`–`US-D6`, `US-S1`).
