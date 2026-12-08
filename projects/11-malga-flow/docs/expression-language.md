Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1, `adr/004-expression-engine.md`, `workflow-spec.md` v0.1, `node-spec.md` v0.1, `execution-model.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

expression-language.md defines the exact syntax, context namespaces, type rules, allowed functions, sandboxing limits, and error diagnostics for `{{ ... }}` templates in malga-flow (US-B3, FR-6). Both static validation (editor autocomplete and save-time spec checks) and runtime evaluation (Temporal activities) execute against this specification using Common Expression Language (CEL) (adr/004).

---

## 1. Purpose & Design Constraints

Expressions map data between nodes: trigger payloads, run metadata, and completed upstream node outputs are read and transformed into downstream node inputs or control-flow conditions.

| Constraint | Requirement |
|---|---|
| **Safe** | No arbitrary code execution, imports, reflection, network, filesystem, environment, random, or clock access (US-B3 AC3). |
| **Deterministic** | The same context and expression always produce the same value. Time is supplied by the run context, never read from the host clock. |
| **Pure** | No assignment, mutation, I/O, or observable side effects. |
| **Typed** | Statically type-checked against declared output schemas where known; runtime-validated against actual values. |
| **Bounded** | Hard limits on expression size, AST size, collection size, string size, regex size, and evaluation time (DoS prevention). |
| **Explainable** | Errors name the expression, the failing path, the expected/actual type, and a redacted context excerpt (US-B3 AC2). |

The evaluator is CEL (`cel-python`) wrapped by the malga-flow template and context layer. CEL's standard library is restricted to the allowlist in §5; anything not listed is rejected at parse/validation time.

---

## 2. Template Syntax

### 2.1 Delimiters

| Form | Meaning |
|---|---|
| `{{ expression }}` | Evaluate a CEL expression. |
| `\{{` | Literal `{{` (escape). |
| `\}}` | Literal `}}` (escape). |

- Expressions may contain nested braces only inside string literals (`"{{"`); a `}}` outside a string literal closes the expression.
- Leading/trailing whitespace inside the delimiters is ignored.
- An empty expression (`{{ }}`) is a syntax error.
- Templates are evaluated left-to-right; the first error fails the node (no partial result).

### 2.2 Whole-Value vs. Interpolated Templates

| Field value | Result type | Example |
|---|---|---|
| Exactly one `{{ ... }}` and no other text | **Native type preserved** (object, array, number, boolean, null) | `"{{ n_agent.output }}"` → object |
| Text mixed with one or more expressions | **String** | `"Order {{ n_lookup.output.order_id }} is {{ n_lookup.output.eligible }}"` |
| No delimiters | Literal value (no evaluation) | `"refund_request"` |

Interpolation stringification:

| Value | Rendered as |
|---|---|
| `string` | The string itself (no quotes). |
| `null` | Empty string. |
| `bool`, `int`, `double` | JSON scalar (`true`, `42`, `1.5`). |
| `list`, `map` | Compact JSON (`{"a":1}`). |
| `timestamp`, `duration` | RFC 3339 / ISO 8601 duration string. |

Numbers are rendered without locale separators. Objects are rendered with sorted keys for deterministic output.

### 2.3 Examples

```text
{{ trigger.body.ticket_id }}
{{ n_classify.output.category == "refund_request" }}
{{ default(n_agent.output.summary, "No summary") }}
{{ has(n_approval.output.edited_fields.amount_usd) ? n_approval.output.edited_fields.amount_usd : n_agent.output.refund_amount_usd }}
{{ run.id + ":" + n_refund_api.id }}
```

---

## 3. Evaluation Context

### 3.1 Namespaces

| Namespace | Available in | Description |
|---|---|---|
| `trigger` | All nodes downstream of a trigger; chat/agent context where applicable | Trigger payload and metadata. |
| `run` | All nodes | Immutable run metadata. |
| `<node_id>` | Nodes downstream of that node only | Completed upstream `node_execution` output and metadata. |
| `item` / `index` | Inside `logic.for_each` child scope | Current list item and zero-based index. |
| `env` | **Never** | Not exposed. |

`agent` and `crew` are not expression namespaces; their outputs are read through the owning node ID (`n_investigate_agent.output`).

### 3.2 `trigger`

The shape depends on the trigger type (node-catalog.md):

| Trigger | Fields |
|---|---|
| `trigger.webhook` | `headers` (map<string,string>), `query` (map<string,string>), `body` (any), `delivery_id` (string), `received_at` (timestamp) |
| `trigger.schedule` | `scheduled_at` (timestamp), `timezone` (string), `payload` (any) |
| `trigger.manual` | `triggered_by` (string), `input` (any) |
| `trigger.chat` | `message` (string), `session_id` (string), `sender` (map), `metadata` (map) |

`trigger.body` is untrusted data. It is readable but cannot alter permissions, tool allowlists, budgets, or system instructions (US-B16).

### 3.3 `run`

| Field | Type | Notes |
|---|---|---|
| `run.id` | string | `run_...` |
| `run.workflow_id` | string | `wf_...` |
| `run.workflow_version` | int | Pinned version number. |
| `run.trigger_type` | string | `webhook`, `schedule`, `manual`, `chat`, `replay`, `sub_workflow`. |
| `run.started_at` | timestamp | Fixed at run start. |
| `run.created_at` | timestamp | Fixed at creation. |
| `run.parent_run_id` | string or null | Sub-workflow parent. |
| `run.replayed_from_run_id` | string or null | Replay/fork lineage. |
| `run.tenant_id` | string | Read-only; never sent to external systems automatically. |

There is no `run.now` or `now()`; use `run.started_at`, a schedule's `trigger.scheduled_at`, or a `logic.wait` node for time-dependent behavior.

### 3.4 Upstream Node Outputs

For each completed upstream node:

| Field | Type | Notes |
|---|---|---|
| `<node_id>.id` | string | Author-defined node ID. |
| `<node_id>.type` | string | Node type (e.g., `ai.agent`). |
| `<node_id>.status` | string | `succeeded` (only completed nodes are exposed). |
| `<node_id>.output` | any | Validated output payload emitted on the node's output port. |

- `<node_id>` must be an upstream ancestor in the pinned DAG. Referencing a downstream, sibling, or unknown node is a validation error.
- Optional/missing fields resolve to `null`; use `has()` to test presence and `default()` for fallbacks (US-B3 AC4).
- Branch ports (e.g., `approved`, `rejected`, `true`, `false`) are not separate namespaces in v1; the node's `output` contains the emitted payload, and edge routing is handled by the graph.

### 3.5 `item` and `index`

Inside a `logic.for_each` body:

| Field | Type | Notes |
|---|---|---|
| `item` | any | Current list element. |
| `index` | int | Zero-based position. |

`item` shadows no other namespace; a node ID named `item` is rejected by the validator.

### 3.6 Forbidden Context

The following are never available: credentials/secrets, raw environment variables, database connections, filesystem paths, HTTP clients, process information, tenant-wide data, other runs, other tenants, or host time/randomness.

---

## 4. Type System

### 4.1 JSON → CEL Types

| JSON value | CEL type | Notes |
|---|---|---|
| `null` | `null_type` | |
| boolean | `bool` | |
| integer (no decimal, within int64) | `int` | 64-bit signed. |
| number with decimal/exponent | `double` | IEEE-754; do not use for money. |
| string | `string` | UTF-8. |
| array | `list<T>` | Homogeneous where statically known; heterogeneous lists are `list<dyn>`. |
| object | `map<string, T>` | Keys are strings. |
| RFC 3339 string passed to `timestamp()` | `timestamp` | |
| ISO 8601 string passed to `duration()` | `duration` | |

Money-like values should be stored as integer minor units or decimal strings and converted explicitly; binary floating point is not acceptable for billing arithmetic.

### 4.2 Null, Absence, and Optional Fields

- Reading a missing optional field or a `null` value yields `null` (US-B3 AC4). This is the template layer's null-safe access rule, applied consistently by the evaluator.
- Accessing a field on `null` yields `null` (safe navigation), not an error.
- Passing `null` to a function that requires a concrete value fails the node with `EXPRESSION_ERROR`/`NULL_ARGUMENT`, naming the expression.
- `has(x.y)` returns `false` when `x` or `y` is absent/null; it does not error.
- `default(value, fallback)` returns `fallback` when `value` is `null` (including absent), otherwise `value`.
- Indexing a list out of bounds is an error (`INDEX_OUT_OF_RANGE`), not `null`; guard with `size(list) > i`.

### 4.3 Operators

| Category | Operators | Rules |
|---|---|---|
| Logical | `&&`, `\|\|`, `!` | Operands must be `bool`; short-circuit. |
| Comparison | `==`, `!=`, `<`, `<=`, `>`, `>=` | Numeric cross-type (`int`/`double`) compares numerically; strings compare lexicographically; timestamps/durations compare chronologically; lists/maps compare only with `==`/`!=` (deep equality). |
| Arithmetic | `+`, `-`, `*`, `/`, `%` | Numeric only. `int`/`int` stays `int` except `/` (integer division is CEL's `int` division; use `double()` for fractional math). Division/modulo by zero is an error. String `+` concatenates. |
| Membership | `in` | `x in list`, `key in map`, `substring in string`. |
| Ternary | `cond ? a : b` | `cond` must be `bool`; only the selected branch is evaluated. |
| Indexing | `list[i]`, `map["key"]` | `i` must be `int`; out-of-range is an error. |
| Field access | `a.b` | Null-safe per §4.2. |

No assignment (`=`), no compound assignment, no increment/decrement, no `new`, no casts beyond the functions in §5, no bitwise operators, no regex literals.

### 4.4 Comprehensions & Loops

CEL comprehension macros (`all`, `exists`, `exists_one`, `map`, `filter`) are **disabled in v1** to preserve the no-loops guarantee (US-B3 AC3). Use `logic.for_each` for iteration. Allowed list/map operations are `size`, `contains`, `in`, and indexing.

### 4.5 Condition Requirements

Fields that control branching (`logic.if_else.condition`, `logic.switch.cases[].expression`, `control.approval.condition`, edge conditions) must evaluate to `bool`. A non-boolean result is `EXPRESSION_ERROR`/`TYPE_MISMATCH` with the expression and actual type.

---

## 5. Allowed Functions

Only the following functions and macros are available. Any other identifier is a validation error.

### 5.1 Presence, Null & Defaults

| Function | Signature | Semantics |
|---|---|---|
| `has` | `has(field) -> bool` | CEL presence macro; `false` for absent/null paths. |
| `default` | `default(value, fallback) -> T` | Returns `fallback` if `value` is `null`/absent, else `value`. Both branches type-check; `fallback` must be assignable to the result type. |

### 5.2 Strings

| Function | Signature | Notes |
|---|---|---|
| `size` | `size(string) -> int` | Character count (Unicode code points). |
| `contains` | `string.contains(sub) -> bool` | |
| `startsWith` | `string.startsWith(prefix) -> bool` | |
| `endsWith` | `string.endsWith(suffix) -> bool` | |
| `matches` | `string.matches(regex) -> bool` | RE2 syntax; no backreferences; regex length capped. |
| `lowerAscii` | `string.lowerAscii() -> string` | ASCII-only case folding. |
| `upperAscii` | `string.upperAscii() -> string` | ASCII-only case folding. |
| `trim` | `string.trim() -> string` | Unicode whitespace. |
| `split` | `string.split(sep) -> list<string>` | Empty separator is an error. |
| `join` | `list<string>.join(sep) -> string` | Elements must be strings. |
| `replace` | `string.replace(old, new) -> string` | Literal replacement; no regex. |
| `substring` | `string.substring(start, end?) -> string` | Code-point indexes; out-of-range is an error. |

### 5.3 Numbers

| Function | Signature | Notes |
|---|---|---|
| `abs` | `abs(int\|double) -> same` | |
| `ceil` | `ceil(double) -> double` | |
| `floor` | `floor(double) -> double` | |
| `round` | `round(double) -> double` | Half away from zero. |
| `min` | `min(a, b) -> same` | Numeric only. |
| `max` | `max(a, b) -> same` | Numeric only. |
| `int` | `int(number\|string) -> int` | String must be a base-10 integer; truncation of doubles is explicit. |
| `double` | `double(number\|string) -> double` | String must be numeric. |
| `string` | `string(any) -> string` | Canonical rendering per §2.2. |

### 5.4 Lists & Maps

| Function | Signature | Notes |
|---|---|---|
| `size` | `size(list\|map\|string) -> int` | |
| `contains` | `list.contains(value) -> bool` | Deep equality. |
| `in` | `value in list\|map\|string` | Operator, not a function. |
| Indexing | `list[i]`, `map[key]` | Bounds/absence rules in §4.2. |

### 5.5 Time

| Function | Signature | Notes |
|---|---|---|
| `timestamp` | `timestamp(rfc3339_string) -> timestamp` | Requires timezone (`Z` or offset). |
| `duration` | `duration(iso8601_string) -> duration` | e.g., `"PT15M"`. |
| Timestamp fields | `ts.getFullYear()`, `ts.getMonth()`, `ts.getDayOfMonth()`, `ts.getHours()`, `ts.getMinutes()`, `ts.getSeconds()`, `ts.getDayOfWeek()` | UTC unless a future timezone-aware helper is added. |

No `now()`, `today()`, `random()`, or UUID generation. Use `run.started_at`, `trigger.scheduled_at`, or a `logic.wait` node.

### 5.6 Explicitly Disallowed

`eval`, `exec`, `import`, `require`, reflection, `type()`, `dyn()`, `optional` types, `env`, `os`, `sys`, `open`, `read`, `write`, HTTP clients, database clients, assignment, comprehension macros, and any function not listed above.

---

## 6. Static Validation & Autocomplete

The Validator Service (workflow-spec.md §3) runs the same static analysis on import, save, activation, and editor keystrokes.

### 6.1 Field Resolution

1. Resolve `<node_id>` against the pinned DAG; it must be an upstream ancestor of the field's node.
2. Resolve `.output` against the node's declared `output_schema` (node-spec.md §1).
3. Resolve nested fields against JSON Schema `properties`, `items`, `additionalProperties`, and `required`.
4. Report unknown node IDs, downstream references, self-references, and unknown fields as errors.
5. If an upstream schema is dynamic (`additionalProperties: true` with no static type), emit `EXPRESSION_UNKNOWN_SCHEMA` as a **warning**, not a hard error (US-B4 AC2); runtime validation still applies.

### 6.2 Type Checking

- Infer the expression type and check function/operator signatures.
- `condition`/branch fields must be `bool`.
- `default(a, b)` requires compatible types; `int`/`double` are compatible via numeric promotion.
- Nullability is tracked; a possibly-null value passed to a strict function is an error unless guarded by `default` or `has`.
- Report all type errors in one pass where possible.

### 6.3 Autocomplete Contract

The validator exposes, for each expression position:

- Namespaces: `trigger`, `run`, and guaranteed upstream `<node_id>`.
- Fields with types and required/optional status.
- `has()` and `default()` snippets.
- Function signatures from §5.
- Branch/port hints where the node declares them.

The editor uses this contract; it never hard-codes node-specific fields (ui-spec.md §2).

### 6.4 Save vs. Activation

| Mode | Behavior |
|---|---|
| **Save** | Blocks syntax errors, unknown nodes/fields, and type errors. Dynamic-schema warnings do not block. |
| **Activate** | Additionally requires conditions to be boolean and all referenced upstream nodes to be reachable from the trigger. |
| **Import** | Same as save; unsupported `spec_version` is rejected separately. |

---

## 7. Runtime Evaluation

### 7.1 Evaluation Order

1. A node becomes eligible when its dependencies are satisfied.
2. Its config/inputs are scanned for `{{ ... }}` templates.
3. Each expression is evaluated against the context available at that moment.
4. Resolved inputs are validated against `input_schema`.
5. Any expression error fails the node with `EXPRESSION_ERROR`; the node's retry/error-handler policy applies (node-spec.md §4). Expressions are **not** retried for syntax/type errors; only transient failures elsewhere are retried.

### 7.2 Determinism

Given the same pinned workflow_version, trigger payload, and completed upstream outputs, evaluation is deterministic. Time comes from context; no random, no environment, no wall clock. Retries re-evaluate against the same context and produce the same result.

### 7.3 Sandboxing & Resource Limits

| Limit | Default | On exceed |
|---|---|---|
| Template length | 8 KiB | `EXPRESSION_LIMIT_EXCEEDED` |
| AST nodes | 500 | `EXPRESSION_LIMIT_EXCEEDED` |
| Evaluation time | 50 ms | `EXPRESSION_EVAL_TIMEOUT` |
| Result size | 1 MiB canonical JSON | `EXPRESSION_LIMIT_EXCEEDED` |
| String length | 1 MiB | `EXPRESSION_LIMIT_EXCEEDED` |
| List length | 10,000 | `EXPRESSION_LIMIT_EXCEEDED` |
| Map keys | 1,000 | `EXPRESSION_LIMIT_EXCEEDED` |
| Regex length | 4 KiB | `EXPRESSION_LIMIT_EXCEEDED` |
| Regex engine | RE2 (linear time) | No catastrophic backtracking. |
| Memory | 16 MiB per evaluation | `EXPRESSION_LIMIT_EXCEEDED` |
| Concurrent evaluations per worker | Bounded by worker concurrency | Queue/backpressure, never unbounded. |

The evaluator runs inside the normal worker process (not the gVisor sandbox) because it is pure and bounded. It has no host bindings and cannot access the network, filesystem, environment, database, or secrets.

### 7.4 Secrets & Redaction

- Credentials are resolved only after expressions are evaluated; `credential_ref` fields are literal references, not expression inputs.
- Context excerpts in errors are passed through the same PII/secret redaction as traces (security-privacy-compliance-spec.md §3, §4).
- Expressions cannot read another tenant's data because the context is built from the run's RLS-scoped records only.

---

## 8. Error Diagnostics

### 8.1 Envelope

```json
{
  "code": "EXPRESSION_ERROR",
  "subcode": "TYPE_MISMATCH",
  "message": "Expression requires bool but produced string",
  "expression": "{{ n_classify.output.category }}",
  "node_id": "n_switch",
  "field_path": "config.cases[0].expression",
  "location": { "start": 3, "end": 42 },
  "expected_type": "bool",
  "actual_type": "string",
  "context_excerpt": { "n_classify": { "output": { "category": "refund_request" } } },
  "request_id": "req_..."
}
```

`context_excerpt` is redacted, size-capped, and contains only the namespaces the expression referenced.

### 8.2 Error Codes

| Subcode | When |
|---|---|
| `SYNTAX` | Invalid CEL syntax, empty expression, unbalanced delimiters. |
| `UNKNOWN_NODE` | Referenced node ID does not exist in the pinned version. |
| `NOT_UPSTREAM` | Referenced node is not an ancestor of the current node. |
| `UNKNOWN_FIELD` | Field does not exist on the declared schema and is not dynamic. |
| `TYPE_MISMATCH` | Operator/function/condition type error. |
| `NULL_ARGUMENT` | `null` passed to a function that requires a value. |
| `INDEX_OUT_OF_RANGE` | List index outside `[0, size)`. |
| `DIVISION_BY_ZERO` | `/` or `%` by zero. |
| `UNKNOWN_FUNCTION` | Function is not in the allowlist. |
| `LIMIT_EXCEEDED` | Size/AST/memory/result limit exceeded. |
| `EVAL_TIMEOUT` | 50 ms evaluation budget exceeded. |
| `EVAL_ERROR` | Any other runtime evaluator failure. |

All map to the node-level `EXPRESSION_ERROR` in node-spec.md §4; the subcode is retained in `error_detail` for debugging.

### 8.3 Examples

```text
{{ n_classify.output.category == "refund_request" }}          # valid bool
{{ n_classify.output.category }}                              # TYPE_MISMATCH in a condition
{{ n_missing.output }}                                        # UNKNOWN_NODE
{{ n_downstream.output }}                                     # NOT_UPSTREAM
{{ n_agent.output.items[99] }}                                # INDEX_OUT_OF_RANGE
{{ default(n_agent.output.summary, "n/a") }}                  # valid fallback
```

---

## 9. Security & Threat Model

| Threat | Mitigation |
|---|---|
| Arbitrary code execution | CEL is non-Turing-complete; no imports/eval/reflection; allowlisted functions only (adr/004). |
| Prompt injection via context | Expressions only read data; tool/retrieved content is untrusted and cannot alter instructions, permissions, budgets, or the allowlist (US-B16). |
| DoS via huge/deep expressions | Size/AST/time/memory/collection limits; RE2 regex; per-worker concurrency caps. |
| Secret leakage in errors | Context excerpts are redacted; credentials are never in the namespace; error payloads are sanitized before persistence/streaming. |
| Cross-tenant reads | Context is built from the run's tenant-scoped records under RLS; no global queries. |
| Nondeterminism/replay drift | Time comes from run context; no random/env; replay uses the pinned context and version (US-O4). |
| Unexpected type behavior | Static typing + runtime validation; no truthiness, no implicit string↔number coercion. |

---

## 10. Versioning & Compatibility

| Item | Rule |
|---|---|
| **Language version** | `cel-v1` for `spec_version: "1.0"`. Stored with the workflow_version so historical runs evaluate with the original grammar/function set. |
| **Additive changes** | New functions or optional syntax may be added in a MINOR spec version if existing expressions remain valid and semantics are unchanged. |
| **Breaking changes** | Function removal, signature change, or semantic change requires a MAJOR spec version and a deterministic migration (`migrate_spec`). |
| **Deprecation** | Deprecated functions emit save-time warnings for one MINOR cycle, then become errors. |
| **Engine compatibility** | Older workflow_versions keep their `expression_language_version`; the evaluator dispatches version-aware behavior (workflow-spec.md §5). |

---

## 11. Worked Examples

### 11.1 Map Trigger Data

```yaml
inputs:
  ticket_id: "{{ trigger.body.ticket_id }}"
  customer_email: "{{ default(trigger.body.customer_email, 'unknown@example.com') }}"
```

### 11.2 Branch on a Classifier

```yaml
config:
  condition: "{{ n_classify.output.category == 'refund_request' }}"
```

### 11.3 Prefer an Approval Edit

```yaml
inputs:
  amount_usd: "{{ has(n_approval.output.edited_fields.amount_usd) ? n_approval.output.edited_fields.amount_usd : n_agent.output.refund_amount_usd }}"
```

### 11.4 Stable Idempotency Key

```yaml
config:
  idempotency_key_expr: "{{ run.id + ':' + n_refund_api.id }}"
```

### 11.5 Loop Item

```yaml
# Inside logic.for_each
inputs:
  order_id: "{{ item.order_id }}"
  position: "{{ index }}"
```

### 11.6 Time Comparison

```yaml
config:
  condition: "{{ timestamp(trigger.body.due_at) < run.started_at }}"
```

---

## Revision Notes (v0.1)

- Initial expression-language.md draft covering template syntax (whole-value vs. interpolation, escaping), context namespaces (`trigger`, `run`, upstream `<node_id>.output`, `item`/`index`), JSON→CEL types, null/absence semantics, operators, the allowlisted function set, condition typing, static validation/autocomplete, runtime determinism, sandbox/resource limits, error diagnostics, security threats, versioning, and worked examples.
- Uses CEL per adr/004; comprehension macros are disabled in v1 to preserve the no-loops guarantee in US-B3 AC3; iteration belongs to `logic.for_each`.
- Implements US-B3 (expressions, autocomplete, null/default behavior, clear errors), US-B4 (schema-aware validation and dynamic-schema warnings), and US-B16 (untrusted retrieved/tool content cannot alter behavior).
- Error subcodes extend the node-level `EXPRESSION_ERROR` taxonomy in node-spec.md §4; context excerpts are redacted per security-privacy-compliance-spec.md §3–§4.
- Limits (8 KiB template, 500 AST nodes, 50 ms, 1 MiB result, RE2 regex) are conservative v1 defaults and are configurable per deployment within platform maximums.
- Versioned as `cel-v1` for `spec_version: "1.0"`; future grammar/function changes follow the MINOR/MAJOR policy in workflow-spec.md §5.
