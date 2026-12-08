Status: Draft v0.1 | Based on: `node-spec.md` v0.1, `node-catalog.md` v0.1, `workflow-spec.md` v0.1, `agent-and-crew-spec.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `api-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

integration-guide.md explains how to extend malga-flow with a new **node** or **tool**. A node is a step in a workflow; a tool is a capability an agent can call. Both are schema-first: declare the contract, implement execution, register it, and test it. The canonical contracts are `node-spec.md` (nodes) and `agent-and-crew-spec.md` §1 (tools); this guide is the implementation walkthrough with templates.

---

## 1. Choose the Extension Type

| You want to… | Build | Contract |
|---|---|---|
| Add a reusable workflow step (API call, transform, integration) | **Node** (`NodePlugin`) | `node-spec.md` |
| Give agents a callable capability with permission/approval rules | **Tool** | `agent-and-crew-spec.md` §1 |
| Reuse a graph as a step | **Sub-workflow** (`action.sub_workflow`) | `workflow-spec.md` §2 |
| Run arbitrary user code | **Code node** (`action.code_sandbox`) | Sandbox policy, ADR-003 |

A node is visible in the palette and inspector. A tool is visible to agents through `allowed_tools`; it is not a canvas node. Some integrations need both (for example a "create refund" node and a "create refund" tool), but do not duplicate logic—share a service module.

**Rule:** a node must be one self-contained module. Adding it requires **zero frontend changes** (`node-spec.md` §5, `product.md` §10).

---

## 2. NodePlugin Contract

| Member | Purpose |
|---|---|
| `manifest` | Type, category, version, display name, description, ports, `side_effect_level`, `sandbox_required`. |
| `config_schema` | JSON Schema for static config; drives the inspector form. |
| `input_schema` | JSON Schema for resolved runtime inputs. |
| `output_schema` | JSON Schema (or resolver) for emitted ports. |
| `validate_config(config)` | Cross-field/semantic checks beyond JSON Schema. |
| `build_idempotency_key(ctx)` | Deterministic key for write nodes. |
| `execute(ctx)` | Runs the logic and returns a `NodeResult`. |

### 2.1 Side-Effect Levels

| Level | Meaning | Requirements |
|---|---|---|
| `none` | Pure computation/routing | No idempotency key needed. |
| `read` | Reads external state, no mutation | Timeout, auth, bounded output. |
| `write` | Mutates external state, sends messages, executes code | Idempotency key, approval checks, audit. |

### 2.2 Ports

Ports are typed named channels (`port_id`, `direction`, `data_type`, `schema`, `required`, `cardinality`). The default output port is `out`; branches use names like `true`, `false`, `approved`, `rejected`, or switch case IDs.

Compatibility rules:

- **Compatible:** target input schema accepts the source output.
- **Incompatible:** explicit type conflict or missing required fields → connection blocked.
- **Dynamic/unknown:** untyped JSON → warning, connection allowed (`UNKNOWN_UPSTREAM_SCHEMA`).

---

## 3. Step-by-Step: Add a Node

1. **Create the module** at `packages/nodes/src/malga_nodes/<category>/<name>.py`.
2. **Declare the manifest** (type, category, ports, side effects).
3. **Write the schemas** (`config_schema`, `input_schema`, `output_schema`).
4. **Implement `validate_config`** for semantic checks.
5. **Implement `build_idempotency_key`** for `write`.
6. **Implement `execute`** with timeouts, credential resolution, and structured errors.
7. **Register** the plugin in the node registry (entry point).
8. **Add tests** (unit, contract, integration) and **eval cases** if it uses an LLM.
9. **Regenerate the catalog** (`node-catalog.md`) and OpenAPI/registry docs.
10. **Open a PR** with the checklist in §9.

---

## 4. Node Template

The imports below are illustrative; use the actual `malga_nodes` protocol package in the repository. Keep all contract fields explicit.

```python
"""Read-only order lookup node.

One module, one responsibility. The palette, inspector, validator, and docs
are generated from this contract; no frontend code is required.
"""

from __future__ import annotations

from typing import Any

from malga_nodes.protocol import (
    ExecutionContext,
    NodeManifest,
    NodePlugin,
    NodeResult,
    Port,
    SideEffectLevel,
)


class OrderLookupNode(NodePlugin):
    """Look up one order from the order service (read-only)."""

    manifest = NodeManifest(
        type="action.order_lookup",
        category="action",
        version="1.0.0",
        display_name="Order Lookup",
        description="Fetches an order by ID from the order service.",
        side_effect_level=SideEffectLevel.READ,
        sandbox_required=False,
        ports=[
            Port(port_id="in", direction="input", data_type="object"),
            Port(port_id="out", direction="output", data_type="object"),
            Port(port_id="not_found", direction="output", data_type="object"),
        ],
    )

    config_schema: dict[str, Any] = {
        "type": "object",
        "additionalProperties": False,
        "required": ["credential_ref"],
        "properties": {
            "credential_ref": {
                "type": "string",
                "pattern": "^cred_[A-Za-z0-9]+$",
                "x-ui.secret_ref": True,
            },
            "timeout_sec": {"type": "integer", "minimum": 1, "maximum": 60, "default": 10},
            "include_lines": {"type": "boolean", "default": True},
        },
    }

    input_schema: dict[str, Any] = {
        "type": "object",
        "additionalProperties": False,
        "required": ["order_id"],
        "properties": {
            "order_id": {"type": "string", "minLength": 1},
            "customer_email": {"type": "string", "format": "email"},
        },
    }

    output_schema: dict[str, Any] = {
        "type": "object",
        "required": ["order_id", "status", "total_usd"],
        "properties": {
            "order_id": {"type": "string"},
            "status": {"type": "string", "enum": ["open", "shipped", "delivered", "cancelled"]},
            "total_usd": {"type": "number", "minimum": 0},
            "lines": {
                "type": "array",
                "items": {
                    "type": "object",
                    "required": ["sku", "quantity"],
                    "properties": {
                        "sku": {"type": "string"},
                        "quantity": {"type": "integer", "minimum": 1},
                    },
                },
            },
        },
    }

    def validate_config(self, config: dict[str, Any]) -> list[str]:
        errors: list[str] = []
        if config.get("timeout_sec", 10) > 30:
            errors.append("timeout_sec above 30s is not allowed for interactive lookups")
        return errors

    def build_idempotency_key(self, ctx: ExecutionContext) -> str | None:
        # Read-only node: no idempotency key required.
        return None

    def execute(self, ctx: ExecutionContext) -> NodeResult:
        order_id = ctx.inputs["order_id"]
        credential = ctx.resolve_credential(self.config["credential_ref"])
        timeout = self.config.get("timeout_sec", 10)

        try:
            response = ctx.http.get(
                f"{credential.base_url}/orders/{order_id}",
                headers={"Authorization": f"Bearer {credential.secret}"},
                timeout=timeout,
            )
        except ctx.errors.TransientNetworkError as exc:
            # Retryable: 429/5xx/timeout.
            return NodeResult.error("TRANSIENT_NETWORK_ERROR", str(exc), retryable=True)
        except ctx.errors.PermissionError as exc:
            return NodeResult.error("PERMISSION_OR_AUTH_ERROR", str(exc), retryable=False)

        if response.status_code == 404:
            return NodeResult.emit("not_found", {"order_id": order_id})

        if response.status_code >= 400:
            retryable = response.status_code not in (401, 403)
            return NodeResult.error(
                "PERMISSION_OR_AUTH_ERROR" if not retryable else "TRANSIENT_NETWORK_ERROR",
                f"order service returned {response.status_code}",
                retryable=retryable,
            )

        data = response.json()
        output = {
            "order_id": data["id"],
            "status": data["status"],
            "total_usd": data["total"],
        }
        if self.config.get("include_lines", True):
            output["lines"] = [
                {"sku": line["sku"], "quantity": line["quantity"]}
                for line in data.get("lines", [])
            ]

        # The runtime validates output against output_schema before routing.
        return NodeResult.emit("out", output)


PLUGIN = OrderLookupNode
```

### 4.1 Config UI Hints

| Hint | Effect |
|---|---|
| `x-ui.widget` | `textarea`, `code_cel`, `select`, `credential_select`, `key_value`, `toggle`. |
| `x-ui.secret_ref` | Renders a credential picker; never displays the secret. |
| `x-ui.advanced` | Collapses secondary options. |

Every optional config field gets a deterministic default so exports are explicit and reproducible.

### 4.2 Error Mapping

Return the canonical codes from `node-spec.md` §4:

| Code | Retryable | Use when |
|---|---|---|
| `EXPRESSION_ERROR` | No | Expression evaluation fails (usually upstream of the node). |
| `INPUT_VALIDATION_ERROR` | No | Resolved inputs fail `input_schema`. |
| `OUTPUT_VALIDATION_ERROR` | Yes | Emitted output fails `output_schema`; LLM JSON repair. |
| `TRANSIENT_NETWORK_ERROR` | Yes | 429/5xx/timeout/temporary lock. |
| `PROVIDER_ERROR` | Yes then fallback | LLM/provider outage or rate limit. |
| `PERMISSION_OR_AUTH_ERROR` | No | Bad/revoked credential or insufficient scope. |
| `BUDGET_EXCEEDED` | No | Any applicable cap reached. |
| `SANDBOX_VIOLATION` | No | Sandbox CPU/memory/time/filesystem/network limit. |
| `APPROVAL_REJECTED_OR_TIMED_OUT` | No | Rejection or `fail_run` expiry. |

Do not invent error codes for node-local conditions; map them to the taxonomy or return a normal output port (for example `not_found`).

---

## 5. Idempotency for Write Nodes

Any `write` node must compute a deterministic key. Default to:

```
run_id:node_id:attempt_or_scope
```

or a user-provided `idempotency_key_expr`. Pass the key to the external call so retries, crash-resume, and replay do not duplicate effects.

```python
def build_idempotency_key(self, ctx: ExecutionContext) -> str | None:
    if self.manifest.side_effect_level != SideEffectLevel.WRITE:
        return None
    return f"{ctx.run.id}:{ctx.node.id}:{ctx.attempt_or_scope}"
```

Rules:

- The key must be stable across retries of the same logical operation.
- Do not include timestamps, random values, or model output.
- Validate that the external API honors the key; document it if it does not.
- A write tool used by an agent follows the same rule and records the key in the trace.

---

## 6. Credentials and Security

- Declare credential fields with `x-ui.secret_ref: true` and a `cred_*` pattern.
- Resolve secrets only at execution time through `ctx.resolve_credential`; never log, trace, or return them.
- Set `sandbox_required: true` for arbitrary code or untrusted tools.
- Default-deny network egress; allowlist only the required hosts.
- Treat external responses as untrusted; bound size and validate shape.
- Do not put tenant data or secrets in metric labels, span names, or error messages.
- Add the new trust boundary to the threat model if it introduces a new external dependency (`security-privacy-compliance-spec.md` §1).

---

## 7. Tools

A tool is a schema-defined capability exposed to agents. It is not a palette node. The target tool contract has the same schema-first shape as a node:

```python
from malga_tools.protocol import ToolManifest, ToolPlugin, ToolResult, ToolContext

class RefundCreateTool(ToolPlugin):
    manifest = ToolManifest(
        tool_id="tool.refund.create",
        version="1.0.0",
        description="Create one refund for an order. Write operation; requires approval.",
        permission="write",
        requires_approval=True,
        sandbox_required=False,
        input_schema={
            "type": "object",
            "additionalProperties": False,
            "required": ["order_id", "amount_usd", "reason"],
            "properties": {
                "order_id": {"type": "string"},
                "amount_usd": {"type": "number", "minimum": 0},
                "reason": {"type": "string", "maxLength": 500},
            },
        },
        output_schema={
            "type": "object",
            "required": ["refund_id", "status"],
            "properties": {
                "refund_id": {"type": "string"},
                "status": {"type": "string", "enum": ["created", "pending"]},
            },
        },
    )

    def build_idempotency_key(self, ctx: ToolContext) -> str:
        return f"{ctx.run_id}:{ctx.node_id}:{ctx.tool_call_id}"

    def execute(self, ctx: ToolContext) -> ToolResult:
        # Validate args (runtime also validates), resolve credential, call API.
        credential = ctx.resolve_credential(ctx.config["credential_ref"])
        response = ctx.http.post(
            f"{credential.base_url}/refunds",
            json=ctx.arguments,
            headers={
                "Authorization": f"Bearer {credential.secret}",
                "Idempotency-Key": self.build_idempotency_key(ctx),
            },
            timeout=ctx.config.get("timeout_sec", 20),
        )
        if response.status_code >= 400:
            return ToolResult.error("TRANSIENT_NETWORK_ERROR", f"refund API {response.status_code}")
        body = response.json()
        return ToolResult.ok({"refund_id": body["id"], "status": body["status"]})


TOOL = RefundCreateTool
```

Tool rules:

- `description` is prompt context: state when to use it and when not to.
- Write tools require `requires_approval: true` unless an admin policy explicitly overrides.
- Validate arguments strictly and reject extras.
- Return structured results; truncate large data.
- Record the tool call, validated arguments, result summary, tokens/cost, and idempotency key in the trace.
- Never allow tool output to alter permissions, budgets, or system instructions.

---

## 8. Registration and Discovery

1. Register the plugin in the central node/tool registry (entry point or explicit list).
2. Confirm `GET /node-types` and `GET /node-types/{type}` include the manifest and schemas.
3. Confirm the palette and inspector render the module with no frontend changes.
4. Regenerate `node-catalog.md` from manifests; CI fails on drift.
5. Add the type to any relevant capability/role documentation.
6. If the type is experimental, gate it behind a flag; flags never bypass security controls.

---

## 9. Testing Checklist

| Test | What it proves |
|---|---|
| Unit: `validate_config` | Cross-field rules and clear messages. |
| Unit: input/output schema | Valid and invalid payloads; no coercion surprises. |
| Unit: `build_idempotency_key` | Stable across retries; changes with scope. |
| Contract: manifest | Type, category, ports, side effects, and schema shape match the registry. |
| Contract: round-trip | Exported specs with the node re-import without semantic loss. |
| Integration: execute | Real/mocked dependency, timeout, retry, credential resolution. |
| Integration: error mapping | Transient vs terminal codes and retry behavior. |
| Integration: idempotency | Duplicate calls/retries produce one external effect. |
| Integration: sandbox | Limits hold and egress is denied by default (if applicable). |
| Eval | Golden cases for LLM/agent/tool behavior and safety assertions. |
| Catalog drift | Regenerated docs match manifests. |

Test with the same fixtures the frontend uses so validation messages stay consistent (`quality-eval-prompts-slo-cost-spec.md` §1).

---

## 10. Review Checklist

- [ ] One module, one responsibility; no frontend changes required.
- [ ] Manifest type/category/version/ports/side effects are accurate.
- [ ] Config has deterministic defaults and `x-ui` hints.
- [ ] Credentials use `credential_ref` + `x-ui.secret_ref`; no raw secrets.
- [ ] Inputs/outputs have strict schemas and bounded sizes.
- [ ] Read/write classification is correct; write nodes have idempotency keys.
- [ ] Write tools require approval unless an approved policy says otherwise.
- [ ] Error codes map to the canonical taxonomy; retryability is correct.
- [ ] Timeouts, limits, and sandbox requirements are set.
- [ ] Secrets and PII never appear in logs, traces, errors, or metrics.
- [ ] Tests cover validation, execute, retries, idempotency, and isolation.
- [ ] Catalog/OpenAPI regenerated; docs and changelog updated.
- [ ] New trust boundary reviewed in the threat model.

---

## 11. Revision Notes (v0.1)

- Initial integration guide covering node-vs-tool choice, the NodePlugin contract, step-by-step node creation, a full Python template, config UI hints, error mapping, write-node idempotency, credential/security rules, a tool template, registration, tests, and review checklist.
- Aligns with `node-spec.md` §1–§5, `workflow-spec.md` port/edge rules, `agent-and-crew-spec.md` tool permissions, and the security/test requirements in `security-privacy-compliance-spec.md` and `quality-eval-prompts-slo-cost-spec.md`.
- The `malga_nodes`/`malga_tools` imports are illustrative; adapt to the repository's actual protocol package.
