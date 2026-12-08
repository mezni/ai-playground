# adr/004-expression-engine.md

Title: Use CEL (Common Expression Language) via cel-python for Safe Node Data Mapping

Status: Accepted (Draft v0.1) | Date: 2026-12-04 | Deciders: [TBD]

## Context

Builders need to map upstream node outputs and trigger payloads into downstream node inputs using {{ expression }} syntax (US-B3, FR-6). Because expressions are authored by users (and occasionally influenced by dynamic payloads), the engine must guarantee non-Turing-complete, side-effect-free, memory- and time-bounded evaluation—ruling out Python eval(), exec(), or unrestricted Jinja2 templates (US-B3 AC3).

## Options

**CEL (Common Expression Language — cel-python):** Purpose-built by Google for safe, non-Turing-complete policy and data expressions; supports typed validation against schemas, bounded execution (no unbounded loops), rich string/list/map/timestamp functions, and clear syntax error diagnostics.

**JMESPath:** Very safe and deterministic for JSON querying, but lacks expressive string manipulation, arithmetic, and conditional logic needed for real workflow routing (If/else, Switch) without custom extensions.

**Restricted Jinja2 (SandboxedEnvironment):** Familiar {{ }} syntax, but harder to statically type-check against upstream JSON schemas and historically prone to sandbox escape vectors if objects/methods leak into context.

## Choice

Use CEL wrapped in {{ ... }} template delimiters ({{ trigger.body.amount > 100 }} or {{ classify_node.output.category }}), exposing only explicit upstream node outputs, run metadata, and a documented allowlist of pure helper functions.

## Consequences

**Positive:** Prevents arbitrary code execution by design (US-B3 AC3); enables static type/field validation in the editor and backend spec validator (US-B4) before a run ever starts; produces clear error messages naming the failing expression and input data (US-B3 AC2).

**Negative:** Builders accustomed to JavaScript or Jinja2 templates must learn CEL's strict typing (e.g., explicit type conversions and safe field-presence checks like has(node.output.field)).

**Mitigation:** Document CEL idioms in expression-language.md, provide editor autocomplete from upstream output schemas (US-B3 AC1), and surface clear validation hints when optional fields are accessed without has().