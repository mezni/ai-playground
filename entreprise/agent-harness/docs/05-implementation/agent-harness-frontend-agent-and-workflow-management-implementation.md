# Agent Harness Frontend Agent & Workflow Management Implementation

**Document ID:** DOC-110  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Agent and Workflow Management

---

# 1. Purpose

This document defines the frontend implementation for Agent Management and Workflow Management.

The frontend must allow authorized users to:

- Browse and search registered agents.
- Create and edit agent definitions.
- Configure agent instructions and responsibilities.
- Select approved model profiles.
- Configure tools and capabilities.
- Define execution limits.
- Define input and output contracts.
- Validate agent definitions.
- Manage agent versions.
- Publish and retire agents.
- Create and edit workflows.
- Visualize workflow structures.
- Configure workflow nodes and transitions.
- Define conditional routing and parallel execution.
- Configure human approval steps.
- Validate workflows.
- Publish workflow versions.
- Execute workflows.
- Inspect workflow execution history.

The implementation must provide a visual, understandable experience without allowing the frontend to bypass backend governance and runtime controls.

# 2. Architectural Principles

1. Agent definitions are declarative and versioned.
2. Agent execution is controlled by the backend runtime.
3. Agent configuration must not contain executable backend code.
4. Workflow definitions are versioned independently of executions.
5. Published versions are immutable.
6. Editing a published asset creates a new draft version.
7. Model and tool selection must use approved catalogues.
8. Validation occurs on the backend.
9. The frontend must not directly invoke LLM providers or enterprise integrations.
10. Workflow execution is asynchronous.
11. Running executions remain pinned to their configuration versions.
12. Sensitive changes require appropriate authorization and approvals.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/
├── agents/
│   ├── api/
│   │   ├── agents-api.ts
│   │   └── agent-versions-api.ts
│   ├── components/
│   │   ├── agent-card.tsx
│   │   ├── agent-table.tsx
│   │   ├── agent-definition-editor.tsx
│   │   ├── agent-instructions-editor.tsx
│   │   ├── agent-model-selector.tsx
│   │   ├── agent-tool-selector.tsx
│   │   ├── agent-limits-form.tsx
│   │   ├── agent-contract-editor.tsx
│   │   ├── agent-version-history.tsx
│   │   └── agent-validation-panel.tsx
│   ├── hooks/
│   ├── pages/
│   │   ├── agent-list-page.tsx
│   │   ├── agent-details-page.tsx
│   │   ├── agent-create-page.tsx
│   │   └── agent-edit-page.tsx
│   ├── schemas/
│   ├── types/
│   └── utils/
│
└── workflows/
    ├── api/
    │   ├── workflows-api.ts
    │   └── workflow-versions-api.ts
    ├── components/
    │   ├── workflow-canvas.tsx
    │   ├── workflow-toolbar.tsx
    │   ├── workflow-node.tsx
    │   ├── workflow-edge.tsx
    │   ├── workflow-properties-panel.tsx
    │   ├── workflow-node-palette.tsx
    │   ├── workflow-validation-panel.tsx
    │   ├── workflow-version-history.tsx
    │   └── workflow-execution-panel.tsx
    ├── hooks/
    ├── pages/
    │   ├── workflow-list-page.tsx
    │   ├── workflow-details-page.tsx
    │   ├── workflow-designer-page.tsx
    │   └── workflow-execution-page.tsx
    ├── schemas/
    ├── types/
    └── utils/
```

# 4. Agent Management

## 4.1 Agent catalogue

The Agent List page provides a searchable catalogue of available agents.

Recommended columns:

| Column | Description |
|---|---|
| Name | Agent name |
| Description | Agent purpose |
| Version | Current published version |
| Status | Draft, published, deprecated |
| Model profile | Configured model profile |
| Tools | Number of configured tools |
| Last updated | Last modification |
| Owner | Responsible owner |
| Actions | View, edit, duplicate, retire |

Filters:

- Name.
- Status.
- Owner.
- Model profile.
- Capability.
- Environment.
- Version.

Support pagination and server-side filtering.

## 4.2 Agent status

Recommended lifecycle:

```text
DRAFT
  |
  v
VALIDATING
  |
  +----> VALIDATION_FAILED
  |
  v
VALIDATED
  |
  v
PENDING_APPROVAL
  |
  v
PUBLISHED
  |
  v
DEPRECATED
  |
  v
RETIRED
```

The exact lifecycle must be owned by the backend.

The frontend must display authoritative status rather than maintaining its own lifecycle.

## 4.3 Agent details

The Agent Details page should provide the following sections:

1. Overview.
2. Instructions.
3. Model configuration.
4. Tools and capabilities.
5. Execution limits.
6. Input contract.
7. Output contract.
8. Version history.
9. Validation results.
10. Usage and performance.
11. Related workflows.
12. Audit history.

The user must be able to identify which version is currently published and which version is being edited.

# 5. Agent Definition Editor

Agent definitions use Markdown with YAML frontmatter.

The frontend must provide a structured editor that produces a valid declarative definition.

Example:

```yaml
---
name: code-reviewer
version: "1.0.0"
description: Reviews software changes.
model: default
tools:
  - repository.read
  - pull_request.read
limits:
  max_iterations: 10
  max_tool_calls: 20
---

# Role

You are a software code review agent.

# Responsibilities

- Review code changes.
- Identify defects.
- Identify security issues.
- Validate coding standards.

# Constraints

- Do not approve or merge pull requests.
- Do not modify repository files.
- Escalate high-risk findings.
```

This is an illustrative definition, not an executable runtime script.

## 5.1 Editor modes

Provide two modes:

### Structured mode

Users configure:

- Name.
- Description.
- Version.
- Model profile.
- Tools.
- Limits.
- Input schema.
- Output schema.
- Instructions.

### Source mode

Advanced users can edit the complete Markdown and YAML definition.

Both modes must use the same canonical definition representation.

Avoid maintaining two independently editable representations that can silently diverge.

## 5.2 Editor capabilities

- Syntax highlighting.
- YAML validation.
- Markdown editing.
- Schema-aware validation.
- Autocomplete for approved tools and model profiles.
- Unsaved-change detection.
- Version comparison.
- Error navigation.
- Preview.
- Save draft.
- Validate.
- Publish, subject to permissions and policy.

## 5.3 Validation

The backend must perform:

1. YAML syntax validation.
2. Schema validation.
3. Required field validation.
4. Tool availability validation.
5. Model profile validation.
6. Execution limit validation.
7. Input/output contract validation.
8. Security policy validation.
9. Version compatibility validation.

The frontend may provide immediate local validation, but backend validation is authoritative.

# 6. Agent Model Configuration

Users select from approved model profiles.

The frontend must not allow arbitrary provider credentials.

Display:

- Model profile name.
- Provider.
- Model identifier.
- Capabilities.
- Context limits, where available.
- Supported modalities.
- Status.
- Availability by environment.

The actual provider configuration and secrets remain in the backend and LLM Gateway.

Do not assume every provider supports identical parameters.

Where model-specific settings are exposed, the backend catalogue must define the supported configuration schema.

# 7. Agent Tool Configuration

Users select tools from the authorized Tool Registry.

Display:

- Tool name.
- Description.
- Integration.
- Operation type.
- Read/write classification.
- Required permissions.
- Approval requirements.
- Availability.
- Version.

Tool selection does not itself grant access.

At execution time, the backend must evaluate:

- Tenant permissions.
- Agent capabilities.
- User authority.
- Tool permissions.
- Resource access.
- Policy decisions.
- Approval requirements.

The frontend must not allow arbitrary tool URLs or unrestricted MCP server registration through an agent definition.

# 8. Agent Execution Limits

Provide a structured limits editor.

Example fields:

| Setting | Description |
|---|---|
| Maximum iterations | Maximum agent reasoning/action iterations |
| Maximum tool calls | Maximum tool invocation count |
| Maximum duration | Maximum execution time |
| Maximum token budget | Maximum token consumption |
| Maximum cost | Maximum permitted estimated cost |
| Maximum retries | Retry limit |
| Allowed concurrency | Concurrent execution limit |

All values must be validated against platform and tenant policies.

The effective limit is determined by the backend.

An agent definition must not be able to override stricter platform or tenant restrictions.

# 9. Agent Input and Output Contracts

The frontend must support schema-based contracts.

Use JSON Schema-compatible definitions.

Example input:

```json
{
  "type": "object",
  "required": ["repository_url", "pull_request_id"],
  "properties": {
    "repository_url": {
      "type": "string",
      "format": "uri"
    },
    "pull_request_id": {
      "type": "integer"
    }
  }
}
```

Example output:

```json
{
  "type": "object",
  "required": ["summary", "findings"],
  "properties": {
    "summary": {
      "type": "string"
    },
    "findings": {
      "type": "array"
    }
  }
}
```

Provide:

- JSON editor.
- Schema validation.
- Required field visualization.
- Example payloads.
- Contract preview.

Do not accept arbitrary unvalidated schemas that can cause excessive resource consumption or unsafe processing.

# 10. Agent Version Management

Agent definitions must be versioned.

The frontend must support:

- Draft versions.
- Published versions.
- Version history.
- Version comparison.
- Change summaries.
- Validation results by version.
- Publishing history.
- Deprecation.
- Rollback through creation of a new release referencing an existing approved version, where supported.

Published versions must be immutable.

Editing a published version creates a new draft.

Running executions must retain the exact agent definition version they started with.

# 11. Workflow Management

Workflow Management provides a visual interface for defining multi-step agent execution.

Use React Flow for the workflow designer.

The backend remains responsible for workflow validation, orchestration, scheduling, persistence, and execution.

# 12. Workflow Catalogue

The Workflow List page must display:

| Column | Description |
|---|---|
| Name | Workflow name |
| Description | Workflow purpose |
| Version | Published version |
| Status | Draft, published, deprecated |
| Nodes | Number of nodes |
| Agents | Number of referenced agents |
| Last updated | Last modification |
| Owner | Responsible owner |
| Actions | View, edit, duplicate, retire |

Filters:

- Name.
- Status.
- Owner.
- Version.
- Agent.
- Environment.

# 13. Workflow Designer

The designer should contain:

1. Top toolbar.
2. Node palette.
3. Main canvas.
4. Properties panel.
5. Validation panel.
6. Version and publishing controls.

Conceptual layout:

```text
-----------------------------------------------------------
Workflow Name                 Save  Validate  Publish
-----------------------------------------------------------
Node Palette       | Workflow Canvas       | Properties
                   |                       |
Start              |  [Start]              | Node Name
Agent              |     |                 | Agent Version
Condition          |  [Agent A]            | Input Mapping
Parallel           |     |                 | Output Mapping
Approval           | [Condition]           | Retry Policy
Tool               |   /     \             | Timeout
End                | [Agent B] [Agent C]   |
                   |      \   /            |
                   |       [End]            |
-----------------------------------------------------------
Validation Results / Warnings / Errors
-----------------------------------------------------------
```

# 14. Workflow Node Types

The initial workflow designer must support these node types.

| Node type | Purpose |
|---|---|
| Start | Workflow entry point |
| End | Workflow completion |
| Agent | Invoke a registered agent |
| Condition | Evaluate a routing condition |
| Parallel | Execute independent branches |
| Join | Synchronize parallel branches |
| Approval | Request human approval |
| Tool | Execute an approved tool operation |
| Delay | Wait for a specified interval |
| Transform | Transform structured workflow data |

Node availability depends on backend workflow engine capabilities.

Do not expose node types that the runtime cannot execute.

# 15. Workflow Node Configuration

Each node must have a properties panel.

Common properties:

- Node name.
- Description.
- Node type.
- Input mapping.
- Output mapping.
- Timeout.
- Retry policy.
- Error handling.
- Execution conditions.

Specific configuration examples:

### Agent node

- Agent reference.
- Agent version or release reference.
- Input mapping.
- Output mapping.
- Execution constraints.

### Condition node

- Expression.
- Available variables.
- True branch.
- False branch.

### Approval node

- Approval policy.
- Required approver role.
- Approval timeout.
- Escalation policy.
- Rejection behavior.

### Tool node

- Tool reference.
- Tool version.
- Operation.
- Input mapping.
- Authorization requirements.

The backend must validate all references and expressions.

# 16. Workflow Connections and Routing

Connections define workflow transitions.

The frontend must support:

- Standard transitions.
- Conditional transitions.
- Parallel branches.
- Join operations.
- Error transitions.

Each connection should have a clear label when its meaning is not obvious.

Conditional routing must use a restricted, validated expression language.

Do not execute arbitrary JavaScript from workflow definitions.

# 17. Workflow Validation

Workflow validation must be available before publishing.

Validation categories:

1. Structural validation.
2. Node configuration validation.
3. Agent reference validation.
4. Tool reference validation.
5. Input/output mapping validation.
6. Routing validation.
7. Reachability validation.
8. Unreachable node detection.
9. Cycle detection according to supported workflow semantics.
10. Security validation.
11. Execution limit validation.
12. Human approval validation.
13. Environment compatibility.

The frontend should display errors with links to the relevant nodes.

Example:

```text
Validation failed

Error:
WF-VAL-001

Node:
Repository Update

Problem:
Referenced tool is not available in this environment.

Action:
Select an approved tool version or update the environment configuration.
```

# 18. Workflow Versioning and Publishing

Workflow definitions must be immutable after publication.

The frontend supports:

- Save draft.
- Validate.
- Compare versions.
- Submit for approval.
- Publish.
- Deprecate.
- View release history.

Publishing must be governed by the Configuration and Release Management architecture.

A workflow release must reference exact versions of its dependencies, including:

- Agent definitions.
- Tool configurations.
- Model profiles.
- Policies.
- Workflow definition.
- Relevant runtime configuration.

A published workflow must not silently change when a referenced agent or tool is updated.

# 19. Workflow Execution

Users with the appropriate permission can initiate workflow executions.

The execution form should support:

- Workflow version selection.
- Input payload.
- Execution environment.
- Project context.
- Optional execution metadata.

The backend must validate all submitted input and authorization.

## 19.1 Execution confirmation

Before submission, show:

- Workflow name and version.
- Environment.
- Expected resource scope.
- Relevant execution limits.
- Potential approval requirements.
- Any applicable cost estimate or budget warning.

The estimate must be clearly identified as an estimate.

## 19.2 Execution submission

The frontend submits an asynchronous request through the platform API.

Example:

```http
POST /api/v1/executions
Idempotency-Key: <unique-key>
Content-Type: application/json
```

Example payload:

```json
{
  "workflow_id": "workflow-123",
  "workflow_version": "1.0.0",
  "environment": "staging",
  "input": {
    "repository_url": "https://example.com/repository",
    "pull_request_id": 123
  }
}
```

The backend returns the execution identifier and initial state when the request is accepted.

The frontend then navigates to the Execution Monitor.

The frontend must handle unknown submission outcomes through the reconciliation strategy defined in DOC-108.

# 20. Workflow Execution Monitoring

The workflow execution view must display:

- Workflow diagram.
- Current execution state.
- Completed nodes.
- Active nodes.
- Pending nodes.
- Failed nodes.
- Approval waits.
- Retry attempts.
- Execution duration.
- Cost and token usage where available.

Node status must be driven by backend execution events and authoritative state.

Use the same workflow diagram component for design and execution views, but keep editing behavior separate from read-only execution visualization.

# 21. State Management

Use:

- TanStack Query for backend agent and workflow data.
- Zustand for local editor state.
- React Flow for canvas interaction.
- React Hook Form and Zod for structured forms.

The workflow editor's local state may include:

- Selected node.
- Selected connection.
- Canvas zoom.
- Canvas position.
- Unsaved changes.
- Active properties panel.

The backend owns the canonical persisted workflow definition.

## 21.1 Autosave

Autosave may be supported for draft editing.

Requirements:

- Debounce save operations.
- Use resource versioning.
- Show save status.
- Detect concurrent modifications.
- Preserve local changes after save failure.
- Avoid silently overwriting another user's changes.

Autosave must not publish or activate a workflow.

# 22. Accessibility and Usability

The workflow designer must not rely exclusively on drag-and-drop.

Provide:

- Keyboard-accessible node selection.
- Accessible node properties.
- Alternative controls for creating connections.
- Visible focus states.
- Meaningful labels.
- Accessible validation messages.
- Zoom controls.
- High-contrast status indicators.

Complex workflow diagrams must remain usable at different viewport sizes.

# 23. Security Requirements

The frontend must enforce appropriate presentation-level controls for:

- Creating agents.
- Editing agent definitions.
- Selecting tools.
- Changing model profiles.
- Publishing agents.
- Creating workflows.
- Editing workflows.
- Publishing workflows.
- Executing workflows.
- Retiring resources.

Security boundaries:

- Agent instructions are untrusted configuration data.
- Tool references do not grant tool authorization.
- Model selection is restricted to approved profiles.
- Workflow expressions must use a safe evaluation language.
- Definitions must be validated by the backend.
- Published versions are immutable.
- Backend authorization is authoritative.
- Tenant isolation applies to all catalogue and version operations.

# 24. Performance Requirements

The frontend must:

- Load large catalogues using server-side pagination.
- Avoid rendering unnecessary workflow nodes.
- Support large workflow diagrams.
- Debounce expensive editor validation.
- Avoid excessive autosave requests.
- Lazy-load version history.
- Cache approved catalogues appropriately.
- Cancel obsolete requests.
- Preserve editor state during recoverable network failures.

# 25. Frontend Requirements

| ID | Requirement |
|---|---|
| AGWF-FE-001 | Provide an agent catalogue |
| AGWF-FE-002 | Support agent creation |
| AGWF-FE-003 | Support structured agent definition editing |
| AGWF-FE-004 | Support source-mode editing |
| AGWF-FE-005 | Validate agent definitions |
| AGWF-FE-006 | Select approved model profiles |
| AGWF-FE-007 | Select authorized tools |
| AGWF-FE-008 | Configure execution limits |
| AGWF-FE-009 | Configure input and output contracts |
| AGWF-FE-010 | Support agent version history |
| AGWF-FE-011 | Support controlled agent publishing |
| AGWF-FE-012 | Provide workflow catalogue |
| AGWF-FE-013 | Provide visual workflow designer |
| AGWF-FE-014 | Support workflow node configuration |
| AGWF-FE-015 | Support workflow routing |
| AGWF-FE-016 | Support parallel execution structures |
| AGWF-FE-017 | Support human approval nodes |
| AGWF-FE-018 | Validate workflow definitions |
| AGWF-FE-019 | Support workflow versioning |
| AGWF-FE-020 | Support controlled workflow publishing |
| AGWF-FE-021 | Support asynchronous execution submission |
| AGWF-FE-022 | Support workflow execution visualization |
| AGWF-FE-023 | Support draft autosave |
| AGWF-FE-024 | Handle concurrent modifications |
| AGWF-FE-025 | Enforce tenant and permission-aware UI behavior |
| AGWF-FE-026 | Support accessible workflow editing |

# 26. Testing Strategy

## Agent management tests

- Create agent.
- Edit draft.
- Validate definition.
- Configure model profile.
- Select tools.
- Configure limits.
- Configure input/output schemas.
- Compare versions.
- Publish agent.
- Verify published version immutability.
- Verify unauthorized modifications are rejected.

## Workflow designer tests

- Create workflow.
- Add and remove nodes.
- Connect nodes.
- Configure agent nodes.
- Configure condition nodes.
- Configure approval nodes.
- Configure tool nodes.
- Detect invalid connections.
- Detect unreachable nodes.
- Validate input/output mappings.
- Save draft.
- Handle concurrent edits.

## Workflow execution tests

- Submit workflow.
- Handle unknown submission outcome.
- Display active node status.
- Display failed node status.
- Display approval wait.
- Recover execution after browser refresh.
- Verify execution uses pinned versions.

## Security tests

- Unauthorized agent access.
- Unauthorized tool selection.
- Unauthorized workflow publication.
- Cross-tenant catalogue access.
- Malicious workflow expressions.
- Invalid model profile selection.
- Invalid version references.

# 27. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| AGWF-FE-01 | Agent catalogue | Agent list |
| AGWF-FE-02 | Agent details | Agent overview |
| AGWF-FE-03 | Agent editor | Structured definition editor |
| AGWF-FE-04 | Source editor | Markdown/YAML editor |
| AGWF-FE-05 | Model configuration | Approved model selector |
| AGWF-FE-06 | Tool configuration | Tool selector |
| AGWF-FE-07 | Execution limits | Limits editor |
| AGWF-FE-08 | Contracts | Input/output schema editor |
| AGWF-FE-09 | Validation | Validation panel |
| AGWF-FE-10 | Versioning | Agent version history |
| AGWF-FE-11 | Publishing | Agent release interface |
| AGWF-FE-12 | Workflow catalogue | Workflow list |
| AGWF-FE-13 | Workflow canvas | React Flow designer |
| AGWF-FE-14 | Node configuration | Properties panel |
| AGWF-FE-15 | Routing | Conditions and connections |
| AGWF-FE-16 | Workflow validation | Validation engine integration |
| AGWF-FE-17 | Workflow versioning | Version history |
| AGWF-FE-18 | Workflow publishing | Release integration |
| AGWF-FE-19 | Execution submission | Execution form and API |
| AGWF-FE-20 | Execution visualization | Runtime workflow diagram |
| AGWF-FE-21 | Autosave | Draft persistence |
| AGWF-FE-22 | Security testing | Authorization and tenant isolation |

# 28. Definition of Done

The implementation is complete when:

- Users can browse agents.
- Users can create and edit agent definitions.
- Structured and source editing are supported.
- Model profiles and tools come from approved catalogues.
- Agent definitions can be validated.
- Agent versions are visible and immutable after publication.
- Users can browse workflows.
- The workflow designer supports the approved node types.
- Workflow validation identifies actionable errors.
- Workflow versions are managed correctly.
- Publishing is controlled.
- Workflow execution can be initiated asynchronously.
- Execution state can be visualized.
- Autosave handles concurrent modifications.
- Tenant isolation and authorization are verified.
- Accessibility and performance tests pass.

# 29. Architecture Decisions to Confirm

1. **ADR-AGWF-01:** Agent definition editor implementation.
2. **ADR-AGWF-02:** Canonical agent definition representation.
3. **ADR-AGWF-03:** Workflow definition schema.
4. **ADR-AGWF-04:** Supported workflow node types for MVP.
5. **ADR-AGWF-05:** Workflow expression language.
6. **ADR-AGWF-06:** Workflow autosave and concurrency strategy.
7. **ADR-AGWF-07:** Agent and workflow publishing integration.
8. **ADR-AGWF-08:** Version dependency and release manifest strategy.

# 30. Final Architecture Decision

Agent Harness will provide a dedicated Agent Management module and a visual Workflow Management module.

Agent definitions will be declarative, versioned Markdown/YAML assets. Workflow definitions will be versioned structured assets visualized through React Flow.

The frontend will provide structured editing, validation feedback, version management, and controlled publishing.

The backend will remain responsible for canonical validation, authorization, policy enforcement, orchestration, and execution.

Published configurations will be immutable, and each execution will use a pinned configuration snapshot.

**The frontend is the configuration and operational interface; it is not the agent runtime or workflow execution engine.**
