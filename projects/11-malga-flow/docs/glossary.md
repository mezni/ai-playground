Status: Draft v0.1 | Based on: product.md v0.2, user-stories.md v0.2 | Owner: [TBD] | Last reviewed: 2026-12-04
Canonical domain terms for malga-flow. All specifications (workflow-spec.md, node-spec.md, execution-model.md, api-spec.md), UI labels, and codebase identifiers must use these exact terms and boundaries to prevent naming drift.

---

## Core Terms

| Term | Canonical Definition | Boundaries & Non-Synonyms |
|---|---|---|
| **Workflow** | A versioned directed acyclic graph (DAG) of connected nodes and typed edges that defines an automated business process combining deterministic logic and bounded AI steps. Always stored as an immutable version upon save (workflow_version). Not a live execution instance (see Run). | Do not use `flow`, `pipeline`, or `process` in place of Workflow. |
| **Trigger** | The entry-point node of a workflow that listens for an external event or manual invocation (webhook, schedule, manual action, or chat message) and initiates a Run with an initial payload. Every activatable top-level workflow has exactly one trigger; sub-workflows have zero triggers and are invoked by a parent node. | — |
| **Node** | A discrete, single-responsibility unit of work inside a workflow—categorized as trigger, action, logic, AI, or control—defined by an input schema, configuration schema, and output schema. Nodes are stateless definitions in the workflow spec; their per-execution state and results are recorded per Run (see Step in Supporting Terms). | Do not use `step` as a synonym for Node in the workflow graph. |
| **Run** | A single, durable execution instance of a specific immutable Workflow version, initiated by a Trigger (or parent workflow) and tracked through persisted node states, logs, cost, and final status. A run is pinned to the workflow version active when it started; saving edits creates a new workflow version without mutating in-flight runs. | Do not use `job`, `task` (except inside a Crew), or `instance` in place of Run. |
| **Agent** | A bounded AI node configured with a role, goal, LLM model, allowed tools, output schema, and hard execution limits (max steps, timeout, and cost cap) that reasons iteratively to fulfill a single task. Never unbounded or autonomous across workflows; operates strictly within one node's step and budget envelope. | — |
| **Crew** | A structured multi-agent node that coordinates two or more specialist Agents across ordered tasks, passing each task's validated output to the next under a shared budget and step limit. Scoped to sequential execution in v1; not a free-form swarm or an entire multi-branch Workflow (hierarchical/parallel crews are post-v1). | — |
| **Credential** | An encrypted secret (API key, token, or connection string) stored in the platform vault and referenced in workflow specs solely by an opaque identifier, injected into nodes or tools only at runtime. Never embedded in workflow YAML/JSON exports, logs, traces, or UI displays; distinct from user authentication sessions. | — |
| **Approval** | A control checkpoint (either a dedicated control node or a write-tool gate) that suspends a Run without holding a worker until an authorized Approver approves, edits permitted fields, or rejects within a configured expiry window. Distinct from RBAC permissions (which govern who can configure or run workflows); an approval is a runtime human-in-the-loop decision on a specific run payload. | — |

## Supporting & Disambiguating Terms

Use these secondary terms consistently when authoring specs and schemas so they do not collide with the eight core terms above:

| Term | Definition |
|---|---|
| **Step (or Node Execution)** | One execution attempt of a Node within a Run (including retries), or one internal tool-call iteration inside an Agent loop. Avoid using step as a synonym for node in the workflow graph. |
| **Edge** | A directed connection carrying data and control flow from one Node's output port to a downstream Node's input port, validated against both nodes' declared schemas. |
| **Tool** | A schema-defined capability (classified as read-only or write) exposed to an Agent, executing inside a sandbox with explicit permission and Approval rules. |
| **Sub-workflow** | A reusable Workflow (with zero Triggers) invoked synchronously as a node inside a parent Run, inheriting the parent's remaining cost and step budgets. |
| **Policy / Limit** | A platform-enforced constraint—such as token/cost budget, step count, timeout, or rate limit—that bounds a Run, Workflow, Agent, or tenant. |

## Naming Rules for Specs & Code

| Category | Rule |
|---|---|
| **Database & API identifiers** | Use `workflow`, `workflow_version`, `run`, `node_execution` (for runtime node state), `agent`, `crew`, `trigger`, `credential_ref`, and `approval_request`. |
| **Avoid ambiguous aliases** | Do not use `flow`, `pipeline`, or `process` in place of Workflow; do not use `job`, `task` (except inside a Crew), or `instance` in place of Run; do not use `secret` in user-facing UI where Credential is meant. |
| **UI labels** | Mirror the canonical terms exactly: "Workflow", "Trigger", "Node", "Run", "Agent", "Crew", "Credential", "Approval". |
| **Codebase identifiers** | Follow the database & API identifier rules; prefix internal types with their domain (e.g., `workflow_`, `run_`, `node_`, `agent_`). |

---

**Revision notes (v0.1)**
- Initial glossary draft covering core and supporting terms.
- All spec files, UI strings, and API responses must align with these definitions to prevent naming drift as the project evolves.