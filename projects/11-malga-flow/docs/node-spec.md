Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/001–adr/004`, `workflow-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

node-spec.md defines the canonical contract for every Node in malga-flow. A new node type is implemented as one self-contained module that declares its metadata, JSON Schemas for configuration, input ports, and output ports, execution behavior, side-effect/idempotency rules, and error semantics—enabling schema-driven UI forms (US-B2), edge type checking (US-B4), single-node testing (US-B5), and deterministic execution in Temporal (adr/001).

---

## 1. Node Protocol & Lifecycle

### Registered Node Type implements NodePlugin

A new node type is implemented as one backend module (e.g., `malga_nodes/logic/switch.py`) defining:

| Attribute | Purpose | Used By |
|---|---|---|
| `manifest (NodeManifest)` | Declares type, category, version, display_name, description, ports, side_effect_level, sandbox_required | Palette, validator, registry, docs generator |
| `config_schema (JSON Schema)` | Defines static configuration options (config) and defaults | Inspector form (US-B2), spec validator, UI auto-generation |
| `input_schema (JSON Schema)` | Defines expected runtime inputs (inputs) after `{{ ... }}` CEL expression evaluation | Inspector/validator, edge checker (US-B4), pre-execution check |
| `output_schema` | Describes emitted port payloads (output); static or schema-resolver function from config | Edge compatibility (US-B4), expression autocomplete (US-B3) |
| `validate_config(config)` | Semantic/cross-field checks beyond JSON Schema (e.g., valid cron string, non-empty allowed tools, write tool approval rule) | Import/save validator, inspector inline errors |
| `build_idempotency_key(ctx)` | Computes deterministic key when side_effect_level == "write" | Retries (US-B12), crash-resume (US-S2), replay (US-O4) |
| `execute(ctx)` | Runs the node's logic against resolved inputs and config, returning NodeResult | Temporal execution / control workers |

### Execution Phases of a Single Node

| Phase | Description |
|---|---|
| **Eligibility & Budget Gate** | Upstream dependencies satisfy port/branch conditions; run/workflow/agent step, duration, and budget caps (US-S3) allow execution. |
| **Expression Resolution** | CEL expressions (`{{ ... }}`) in inputs (and conditional node fields) evaluate against trigger, run, and completed upstream node_execution outputs (adr/004). |
| **Input Validation** | Resolved inputs validate against input_schema; invalid data produces a structured INPUT_VALIDATION_ERROR. |
| **Execution or Control Suspension** | - Standard/AI nodes execute (with credential resolution by credential_ref at runtime only, never in logs/traces, US-D2).<br>- `control.approval` or `logic.wait` transitions the run into a durable wait/signal state without holding a worker slot (US-B19, US-S2). |
| **Output Validation & Port Routing** | Emitted port payloads validate against output_schema; matching downstream edges activate on the emitted port ("out" by default, or branch ports such as "approved", "rejected", "true", "false", or switch case ports). |

## 2. Port Typing & Compatibility Rules

### Port Definition

Ports are typed named channels with attributes:

| Attribute | Type | Description |
|---|---|---|
| `port_id` | string | Unique identifier within the node (e.g., "out", "in", "true", "false"). |
| `direction` | "input" | "output" | Direction of data flow. |
| `data_type` | string | Primitive or structured type hint (e.g., "string", "object", "array"). |
| `schema` | JSON Schema | Full JSON Schema for payload validation. |
| `required` | boolean | Whether a value must be present. |
| `cardinality` | "single" | "multiple" | How many values the port can carry. |

### Port Types and Compatibility

| Compatibility | Condition | UI/Validator Action |
|---|---|---|
| **Compatible (Allowed)** | Target input port JSON Schema accepts payloads produced by source output port JSON Schema (matching primitive/object/array types and satisfying required fields). | Connection allowed. |
| **Incompatible (Blocked)** | Explicit type conflict (e.g., source emits number or boolean, target requires object or string) or missing required target fields that no upstream mapping satisfies. | Blocked with a message naming both nodes, ports, and the mismatch. |
| **Dynamic / Unknown Schema (Warning)** | When a source node emits dynamic/untyped JSON (such as a raw HTTP response or unconfigured schema). | Non-blocking warning (UNKNOWN_UPSTREAM_SCHEMA) rather than preventing connection (US-B4 AC2). |

## 3. Config Schema Rules

Every node's `config_schema` must follow strict conventions so the UI inspector (US-B2) can render forms automatically without custom frontend code per node:

- **JSON Schema Draft-07 / 2020-12 Subset**: Declare `type`, `properties`, `required`, `default`, `enum`, `minimum`/`maximum`, `minLength`/`maxLength`, and `pattern` cleanly.
- **UI Metadata Hints (`x-ui`)**: Optional non-executing hints guide form rendering:
  - `x-ui.widget`: "textarea", "code_cel", "select", "credential_select", "key_value", "toggle".
  - `x-ui.secret_ref: true`: Marks a string field as a `cred_*` reference so the UI renders a credential picker instead of raw text; secret values never displayed (US-D2).
  - `x-ui.advanced: true`: Collapses secondary options (such as custom retry overrides) under an Advanced section.
- **Explicit Defaults & Required Fields**: Every optional field must specify a deterministic default in `config_schema` so exported specs (`workflow-spec.md`) are explicit and reproducible.
- **No Raw Secrets in Config**: Credentials are always referenced by `credential_ref` ID; raw API keys, passwords, or signing secrets are forbidden in config.

## 4. Error Semantics & Retry / Recovery Rules

### Error Categories

| Error Code | Retryable by Default? | Meaning & Typical Cause |
|---|---|---|
| EXPRESSION_ERROR | No | Invalid CEL syntax, runtime type error, or missing required path (US-B3 AC2). |
| INPUT_VALIDATION_ERROR | No | Resolved inputs failed input_schema validation. |
| OUTPUT_VALIDATION_ERROR | Yes (up to max_attempts) | Node or ai.agent output failed output_schema (common with malformed LLM JSON; US-B13 AC3). |
| TRANSIENT_NETWORK_ERROR | Yes | HTTP 429/5xx, connection timeout, or temporary DB lock. |
| PROVIDER_ERROR | Yes (then fallback) | Primary LLM provider outage, rate limit, or timeout (US-B17); triggers fallback model if configured. |
| PERMISSION_OR_AUTH_ERROR | No | Invalid/revoked credential_ref, insufficient scope, or 401/403 from downstream service. |
| BUDGET_EXCEEDED | No | Run, workflow, tenant, or agent step/cost limit reached (US-S3). |
| SANDBOX_VIOLATION | No | Code node or tool exceeded CPU/memory/time/filesystem/network limits (US-S4). |
| APPROVAL_REJECTED_OR_TIMED_OUT | No | Approver rejected or approval expired with fail_run (US-B20). |

### Retry, Idempotency, and Error Handler Precedence

- **Retry with Backoff (US-B12)**: Retryable errors retry up to `node.retry.max_attempts` using fixed or exponential backoff. Non-retryable errors skip retries unless an OUTPUT_VALIDATION_ERROR is being retried for model re-generation.
- **Idempotency for Side Effects (US-B12, US-S2)**: Any node with side_effect_level == "write" (or configured side effects) computes an idempotency_key (defaulting to run_id:node_id:attempt_or_scope or idempotency_key_expr) and passes it to external calls/workers so retries, crash recovery, and replays (US-O4) do not duplicate side effects.
- **Error Handler Routing (US-B12)**: Once retries are exhausted (or immediately on non-retryable failure), if an error edge or control.error_handler is wired for the node/branch, execution routes there with the structured error payload; otherwise the run transitions to failed with full per-node logs and trace data (US-O3).

## 5. How to Add a New Node (One-Module Contract)

Adding a built-in or extension node requires one backend module implementing NodePlugin and registering it in the node registry—with zero changes to the visual canvas or inspector code (US-B2 AC3, product.md Section 10):

1. **Create the Node Module**: Add `packages/nodes/src/malga_nodes/<category>/<name>.py` defining MANIFEST (NodeManifest), CONFIG_SCHEMA, INPUT_SCHEMA, OUTPUT_SCHEMA, and a NodePlugin class implementing validate_config, build_idempotency_key, and execute.

2. **Declare Security & Side Effects Accurately**: Set side_effect_level ("none", "read", or "write"), sandbox_required (True for arbitrary code or untrusted tools), and mark any secret reference with `x-ui.secret_ref: true`.

3. **Register via Entry Point / Registry**: Register the plugin class in the central node registry so the API schema endpoint, validator, worker pool, and UI palette/inspector discover it automatically.

4. **Add Tests & Evals**: Unit tests for validate_config, input_schema/output_schema validation, build_idempotency_key, and error paths. Integration/worker test verifying execution and trace emission. Golden eval cases in CI if the node uses an LLM, agent, or crew (US-B22).

---

## Revision Notes (v0.1)

- Initial node-spec.md draft covering NodePlugin contract, port typing & compatibility, config schema conventions, error semantics & retry/recovery rules, and the one-module contract for adding new nodes.
- All terminology aligned with glossary.md core terms (workflow, trigger, node, run, agent, crew, credential, approval).
- Error codes and retry/idempotency/handler precedence directly map to product.md FRs (FR-12, FR-13, FR-19, FR-21, FR-22, FR-23, FR-24, FR-25, FR-43) and user-stories.md stories (US-B12, US-B13, US-S2, US-O3, US-O4).
- Port compatibility rules (Compatible / Incompatible / Dynamic/Warning) implement US-B4 AC1–AC2.
- Config schema UI hints (`x-ui`) enable US-B2 auto-generated inspector forms with zero per-node frontend code.
- Node addition contract (5 steps) implements product.md Section 10 maintainability principle and US-B2 AC3.