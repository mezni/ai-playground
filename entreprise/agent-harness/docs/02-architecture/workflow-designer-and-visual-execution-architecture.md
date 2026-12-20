# Workflow Designer & Visual Execution Architecture

**Document ID:** DOC-58  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for designing, validating, publishing, and monitoring workflows through a visual interface.

The Workflow Designer allows authorized users to create agentic workflows by connecting reusable components such as:

- Agent invocations.
- Tool operations.
- Conditional branches.
- Parallel execution groups.
- Human approval tasks.
- Data transformation steps.
- Integration activities.
- Workflow triggers.
- Subworkflow invocations.

The Visual Execution Experience provides real-time visibility into workflow execution, including step status, agent activity, tool calls, decisions, failures, and approvals.

Objectives:

1. Provide a visual workflow authoring experience.
2. Support declarative and versioned workflow definitions.
3. Validate workflow structure before publication.
4. Separate visual representation from execution semantics.
5. Support reusable workflow components.
6. Provide controlled publication and deployment.
7. Visualize live and historical executions.
8. Support debugging and explainability.
9. Preserve framework independence.
10. Prevent the visual designer from bypassing backend governance.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Visual/backend separation | The frontend does not implement workflow execution. |
| Backend authority | Backend validation and execution contracts are authoritative. |
| Declarative definitions | Workflows are represented using versioned declarative definitions. |
| Immutable published versions | Published workflow versions cannot be modified in place. |
| Typed nodes and edges | Every workflow component has a defined input/output contract. |
| Explicit control flow | Branching, parallelism, retries, and approvals have defined semantics. |
| Reusable components | Common workflow activities can be reused. |
| Policy enforcement | Every execution path is governed by backend policies. |
| Observable execution | Workflow steps are traceable and inspectable. |
| Framework independence | The visual model does not expose LangGraph-specific concepts. |

## 3. Conceptual Architecture

The architecture contains four major components:

1. **Workflow Designer:** React-based visual editor.
2. **Workflow Definition Model:** Canonical declarative workflow representation.
3. **Workflow Validation Service:** Structural, semantic, security, and policy validation.
4. **Workflow Engine:** Executes the published definition.

```mermaid
flowchart TB
    USER["Workflow Designer"]

    subgraph FRONTEND["Frontend"]
        CANVAS["React Flow Canvas"]
        PALETTE["Node Palette"]
        PANEL["Configuration Panel"]
        VALIDATION_UI["Validation Results"]
        EXEC_VIEW["Execution Visualization"]
    end

    subgraph BACKEND["Backend Control Plane"]
        API["Workflow API"]
        DEFINITION["Definition Service"]
        VALIDATOR["Workflow Validator"]
        VERSION["Version and Publication Service"]
    end

    subgraph RUNTIME["Execution Plane"]
        ENGINE["Workflow Engine"]
        SCHEDULER["Scheduler"]
        WORKERS["Execution Workers"]
        AGENTS["Agent Runtime"]
        TOOLS["Tool Execution Gateway"]
    end

    subgraph PLATFORM["Platform Services"]
        IAM["IAM and Policy Engine"]
        LLM["LLM Gateway"]
        EVENTS["Execution Event Service"]
        TRACE["Observability"]
    end

    USER --> CANVAS
    PALETTE --> CANVAS
    CANVAS --> PANEL
    CANVAS --> API
    PANEL --> API

    API --> IAM
    API --> DEFINITION
    DEFINITION --> VALIDATOR
    VALIDATOR --> VERSION

    VERSION --> ENGINE
    ENGINE --> SCHEDULER
    SCHEDULER --> WORKERS
    WORKERS --> AGENTS
    AGENTS --> LLM
    AGENTS --> TOOLS

    ENGINE --> EVENTS
    WORKERS --> EVENTS
    AGENTS --> TRACE
    TOOLS --> TRACE
    EVENTS --> EXEC_VIEW
```

## 4. Workflow Designer UI

### 4.1 Main Layout

The Workflow Designer should provide:

- Top toolbar.
- Node palette.
- Main canvas.
- Configuration panel.
- Validation panel.
- Version and publication controls.
- Execution preview or run history.

Conceptual layout:

```text
+------------------------------------------------------------------+
| Workflow Name | Version | Validate | Save | Publish | Run         |
+----------------+--------------------------------+----------------+
| Node Palette   |                                | Configuration  |
|                |                                |                |
| Triggers       |                                | Selected Node  |
| Agents         |          Workflow Canvas       |                |
| Tools          |                                | Properties     |
| Conditions     |                                |                |
| Approvals      |                                |                |
| Parallel       |                                |                |
| Data           |                                |                |
+----------------+--------------------------------+----------------+
| Validation Results / Execution Events / Problems                  |
+------------------------------------------------------------------+
```

This is a conceptual arrangement, not a final visual specification.

### 4.2 Designer Interactions

Users should be able to:

- Add nodes from the palette.
- Connect nodes.
- Move and organize nodes.
- Configure node properties.
- Delete nodes and connections.
- Duplicate nodes where supported.
- Zoom and pan.
- Undo and redo.
- Validate the workflow.
- Save drafts.
- Compare versions.
- Publish a validated version.
- Start an execution where authorized.

The editor must prevent invalid connections where possible, but backend validation remains authoritative.

## 5. Workflow Node Taxonomy

The workflow engine should support a controlled catalog of node types.

### 5.1 Trigger Nodes

Start a workflow.

Examples:

- Manual trigger.
- API trigger.
- Webhook trigger.
- Scheduled trigger.
- Event trigger.

Trigger authorization and input validation are handled by backend services.

### 5.2 Agent Nodes

Invoke a registered agent.

Configuration:

- Agent reference.
- Agent version or version policy.
- Input mapping.
- Output mapping.
- Timeout.
- Retry policy.
- Execution limits.

The workflow references an approved agent definition. It does not embed arbitrary agent runtime code.

### 5.3 Tool Activity Nodes

Execute an approved tool operation.

Configuration:

- Tool reference.
- Tool version.
- Operation.
- Input mapping.
- Output mapping.
- Timeout.
- Retry policy.
- Required approval policy.

Tool execution must pass through the Tool Execution Gateway.

### 5.4 Condition Nodes

Evaluate structured expressions.

Examples:

- If test results pass.
- If approval is granted.
- If a risk score exceeds a configured threshold.
- If an agent result meets a schema-defined condition.

Conditions should use a constrained expression model rather than arbitrary Python or JavaScript execution.

### 5.5 Parallel Nodes

Run independent workflow branches concurrently.

Configuration:

- Branches.
- Join behavior.
- Maximum concurrency.
- Failure strategy.
- Timeout.

The workflow engine controls parallel execution and resource limits.

### 5.6 Human Approval Nodes

Pause execution until an authorized human makes a decision.

Configuration:

- Approval type.
- Required permission.
- Assigned reviewer or group.
- Timeout.
- Escalation behavior.
- Approval evidence requirements.

Approval must be bound to the exact operation and relevant resource version.

### 5.7 Data Transformation Nodes

Transform structured workflow data.

Examples:

- Map fields.
- Normalize values.
- Filter records.
- Validate schema.
- Aggregate results.

Only approved, deterministic transformations should be supported initially. Arbitrary code execution belongs in a separately governed sandbox capability.

### 5.8 Subworkflow Nodes

Invoke another published workflow version.

Configuration:

- Workflow reference.
- Exact version.
- Input mapping.
- Output mapping.
- Timeout.
- Retry policy.

Subworkflow invocation must preserve tenant and authorization context.

### 5.9 End Nodes

Define workflow outcomes:

- Success.
- Failure.
- Rejected.
- Cancelled.

A workflow must have valid terminal behavior.

## 6. Canonical Workflow Definition

The visual graph must map to a canonical backend workflow definition.

Example:

```yaml
id: software-delivery-workflow
name: Software Delivery Workflow
version: "1.0.0"

metadata:
  description: Implements and reviews a software change.
  owner: engineering
  category: software-engineering

input_schema:
  type: object
  required:
    - repository
    - requirement
  properties:
    repository:
      type: string
    requirement:
      type: string

nodes:
  - id: start
    type: trigger.manual

  - id: developer
    type: agent.invoke
    config:
      agent_id: developer-agent
      agent_version: "1.0.0"

  - id: reviewer
    type: agent.invoke
    config:
      agent_id: review-agent
      agent_version: "1.0.0"

  - id: approval
    type: human.approval
    config:
      approval_policy: pull-request-approval

  - id: finish
    type: workflow.end

edges:
  - source: start
    target: developer

  - source: developer
    target: reviewer

  - source: reviewer
    target: approval

  - source: approval
    target: finish
```

This example illustrates the conceptual format. The production schema must define all supported node properties, edge semantics, validation rules, and versioning requirements.

## 7. Node and Edge Contracts

Every node must have:

- Unique identifier.
- Node type.
- Node type version.
- Configuration schema.
- Input schema.
- Output schema.
- Execution policy.
- Timeout and retry behavior where applicable.

Every edge must define:

- Source node.
- Target node.
- Optional output reference.
- Optional condition.
- Optional branch identifier.

The backend must validate compatibility between connected nodes.

For example, a node requiring a repository reference must not receive an incompatible output without an explicit transformation.

## 8. Workflow Validation

Validation occurs at multiple levels.

### 8.1 Structural Validation

Check:

- Unique node IDs.
- Valid edge references.
- Valid node types.
- Valid connection direction.
- Valid graph structure.
- Reachable terminal nodes.
- Required trigger nodes.
- Absence of unsupported cycles.

### 8.2 Semantic Validation

Check:

- Required configuration.
- Input/output compatibility.
- Valid data mappings.
- Agent and tool references.
- Supported retry and timeout configuration.
- Parallel branch semantics.
- Condition expression validity.

### 8.3 Security Validation

Check:

- User permission to reference agents and tools.
- Tenant ownership.
- Agent capability compatibility.
- Tool operation authorization.
- Required approval policies.
- Data classification compatibility.
- Execution isolation requirements.

### 8.4 Operational Validation

Check:

- Resource limits.
- Maximum concurrency.
- Maximum workflow duration.
- Bounded retry policies.
- Potential unbounded loops.
- Expected cost constraints.
- Required integrations.
- Execution environment availability.

### 8.5 Validation Results

Each validation issue should include:

- Error or warning.
- Severity.
- Node or edge reference.
- Error code.
- Description.
- Suggested remediation.

A workflow with blocking validation errors cannot be published.

## 9. Workflow Cycles and Loops

Cycles introduce complexity and may result in unbounded execution.

Initial design:

- Support bounded loop constructs only.
- Require maximum iteration count.
- Require timeout.
- Require explicit exit condition.
- Enforce token and cost budgets.
- Record iteration history.

Do not allow arbitrary graph cycles that can execute indefinitely.

## 10. Workflow Versioning

Workflow definitions must be versioned.

Lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Draft: Validation failed
    Validating --> Validated: Validation passed
    Validated --> Published
    Published --> Deprecated
    Published --> Archived
    Deprecated --> Archived
```

### 10.1 Draft

Mutable working definition.

### 10.2 Validated

Passed the required validation rules for a specific definition version.

### 10.3 Published

Immutable version approved for execution.

### 10.4 Deprecated

No longer recommended for new executions but retained for existing references and audit.

### 10.5 Archived

Retained according to platform retention policy and unavailable for normal execution.

Published versions must not be modified in place.

## 11. Workflow Publication

Publishing should execute the following process:

1. Load draft definition.
2. Validate structural and semantic rules.
3. Validate agent and tool references.
4. Validate security policies.
5. Validate operational limits.
6. Record validation results.
7. Require appropriate approval if policy demands it.
8. Create immutable published version.
9. Record publication identity and timestamp.
10. Make the version available to execution.

A published workflow must reference exact versions of its dependent definitions or an explicitly controlled version-resolution policy.

For reproducibility, exact version references are preferred.

## 12. Execution Visualization

The execution view should render the workflow graph and show live state.

### 12.1 Node States

| State | Description |
|---|---|
| Pending | Not started |
| Queued | Waiting for execution capacity |
| Running | Currently executing |
| Completed | Successfully completed |
| Failed | Execution failed |
| Skipped | Not selected or not required |
| Waiting Approval | Awaiting human decision |
| Cancelled | Cancelled |
| Retrying | Waiting for retry |
| Compensating | Executing compensation |

The UI must distinguish workflow state from individual step state.

### 12.2 Execution Timeline

Display:

- Workflow start.
- Step start and completion.
- Agent invocations.
- LLM calls.
- Tool calls.
- Branch decisions.
- Human approvals.
- Retries.
- Errors.
- Workflow completion.

### 12.3 Node Inspection

Selecting an execution node should show:

- Node definition.
- Execution status.
- Start and end timestamps.
- Duration.
- Input and output references, subject to permissions.
- Related agent execution.
- Related tool operations.
- Error details.
- Retry history.
- Trace identifiers.
- Usage and cost.

Sensitive payloads must be redacted or hidden according to data classification and authorization.

## 13. Real-Time Execution Events

The frontend subscribes to the execution event API using SSE.

Example event:

```json
{
  "event_id": "evt-123",
  "event_type": "workflow.step.completed",
  "event_version": "1.0",
  "execution_id": "exec-123",
  "workflow_id": "software-delivery-workflow",
  "workflow_version": "1.0.0",
  "node_id": "developer",
  "timestamp": "2026-12-19T15:00:00Z",
  "status": "completed"
}
```

The frontend should:

- Apply events to the active execution view.
- Deduplicate events.
- Handle reconnects.
- Recover missed events.
- Refresh authoritative execution state after reconnect.
- Preserve navigation when switching between executions.

Events are not the source of truth for workflow state. The backend execution record remains authoritative.

## 14. Debugging and Explainability

The workflow designer should provide controlled debugging capabilities.

Supported functionality:

- Inspect node configuration.
- Inspect execution history.
- View structured input/output.
- View decision explanations.
- View policy evaluation results.
- Navigate to distributed traces.
- Compare workflow versions.
- Compare execution outcomes.
- Identify failed transitions.

Do not expose hidden chain-of-thought.

Use structured explanations such as:

- Decision reason code.
- Selected branch.
- Relevant evidence references.
- Applied policy.
- Tool selection and outcome.
- Model and agent version.
- Execution metadata.

### 14.1 Version Comparison

Compare two workflow versions by:

- Added nodes.
- Removed nodes.
- Modified configurations.
- Changed edges.
- Changed agent references.
- Changed tool references.
- Changed policies.
- Changed resource limits.

Changes to sensitive operations must be highlighted.

## 15. Test and Simulation Experience

The designer should support validation and controlled testing before publication.

### 15.1 Static Validation

Validate the workflow without executing agents or tools.

### 15.2 Simulation

Simulate graph transitions using controlled sample inputs and mocked activities.

### 15.3 Test Execution

Execute the workflow in a non-production environment with:

- Test tenant.
- Approved test credentials.
- Sandboxed execution.
- Mocked or restricted integrations.
- Explicit resource limits.
- Separate cost attribution.

Production credentials must not be implicitly reused in simulation.

## 16. Human Approval Experience

Approval nodes must create backend-managed human tasks.

The UI should display:

- Requested operation.
- Target resource.
- Relevant parameters.
- Evidence.
- Requesting agent and workflow.
- Approval policy.
- Expiration.
- Available decisions.

Approval must be bound to the exact operation, target resource, parameters, and resource version where applicable.

If the target resource changes before execution, the backend must revalidate or invalidate the approval.

The UI cannot bypass approval requirements by changing the graph or manually triggering a downstream node.

## 17. Workflow Templates and Reusable Components

The platform should provide reusable workflow templates.

Examples:

- Software delivery.
- Code review.
- Data pipeline execution.
- Data quality assessment.
- Architecture review.
- Security assessment.
- Document generation.
- BI reporting.

Templates should include:

- Template identity.
- Version.
- Description.
- Required inputs.
- Required capabilities.
- Dependencies.
- Security profile.
- Example configuration.

Templates must be validated against the same rules as user-created workflows.

## 18. Workflow Designer Security

Security controls include:

- Permission checks for workflow creation and editing.
- Tenant-scoped workflow access.
- Immutable published definitions.
- Validation of all referenced agents and tools.
- Safe expression evaluation.
- No arbitrary frontend code execution.
- Backend policy enforcement.
- Controlled import and export.
- Audit of publication and configuration changes.
- Protection against malicious imported workflow definitions.

Imported workflow files must be treated as untrusted input.

The backend must validate them before storage or execution.

## 19. Frontend Component Architecture

Recommended feature structure:

```text
features/
└── workflows/
    ├── api/
    │   ├── workflows.api.ts
    │   └── executions.api.ts
    ├── components/
    │   ├── WorkflowCanvas.tsx
    │   ├── WorkflowToolbar.tsx
    │   ├── NodePalette.tsx
    │   ├── NodeConfigurationPanel.tsx
    │   ├── WorkflowNode.tsx
    │   ├── WorkflowEdge.tsx
    │   ├── ValidationPanel.tsx
    │   ├── ExecutionTimeline.tsx
    │   ├── ExecutionInspector.tsx
    │   └── VersionDiff.tsx
    ├── hooks/
    │   ├── useWorkflow.ts
    │   ├── useWorkflowValidation.ts
    │   └── useExecutionEvents.ts
    ├── pages/
    │   ├── WorkflowsPage.tsx
    │   ├── WorkflowDesignerPage.tsx
    │   └── WorkflowExecutionPage.tsx
    ├── schemas/
    ├── types/
    └── utils/
        ├── graph-conversion.ts
        └── graph-validation.ts
```

## 20. Backend Component Architecture

Recommended structure:

```text
backend/src/agent_harness/
└── workflow_designer/
    ├── domain/
    │   ├── workflow_graph.py
    │   ├── workflow_node.py
    │   └── workflow_edge.py
    ├── definitions/
    │   ├── definition_serializer.py
    │   └── definition_converter.py
    ├── validation/
    │   ├── structural_validator.py
    │   ├── semantic_validator.py
    │   ├── security_validator.py
    │   └── operational_validator.py
    ├── templates/
    │   └── template_registry.py
    └── api/
        └── routes.py
```

The Workflow Designer backend module manages graph representation and validation integration. The existing Workflow Engine remains responsible for execution semantics and durable state.

## 21. API Design

Suggested endpoints:

```http
GET    /api/v1/workflows
POST   /api/v1/workflows
GET    /api/v1/workflows/{workflow_id}
PUT    /api/v1/workflows/{workflow_id}/draft
POST   /api/v1/workflows/{workflow_id}/validate
GET    /api/v1/workflows/{workflow_id}/validation
POST   /api/v1/workflows/{workflow_id}/publish
GET    /api/v1/workflows/{workflow_id}/versions
GET    /api/v1/workflows/{workflow_id}/versions/{version}

POST   /api/v1/workflows/{workflow_id}/simulate
POST   /api/v1/workflows/{workflow_id}/executions

GET    /api/v1/executions/{execution_id}/graph
GET    /api/v1/executions/{execution_id}/timeline
GET    /api/v1/executions/{execution_id}/events
```

The API must enforce tenant scope, authorization, validation, and immutable versioning.

## 22. Performance and Usability

The designer should support:

- Efficient rendering of medium-sized graphs.
- Searchable node palette.
- Zoom and pan.
- Keyboard navigation where practical.
- Undo and redo.
- Autosave of drafts.
- Clear unsaved-change indicators.
- Validation without unnecessary full-page reloads.
- Lazy loading of detailed execution data.
- Pagination for historical executions.

Large workflow graphs may require viewport rendering or other performance optimizations.

## 23. Testing Strategy

### Unit Tests

- Graph serialization.
- Graph deserialization.
- Node configuration schemas.
- Edge validation.
- Expression validation.
- Version comparison.

### Component Tests

- Node palette.
- Canvas interactions.
- Configuration forms.
- Validation panel.
- Execution visualization.

### Backend Integration Tests

- Definition persistence.
- Validation service.
- Publication.
- Version immutability.
- Authorization.
- Tenant isolation.

### End-to-End Tests

1. Create a workflow.
2. Add agent nodes.
3. Connect nodes.
4. Configure inputs.
5. Validate the graph.
6. Correct validation errors.
7. Publish a version.
8. Execute the workflow.
9. Observe real-time events.
10. Inspect node results.
11. Compare workflow versions.
12. Verify that unauthorized operations are rejected.

## 24. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| WDE-001 | Provide visual workflow authoring. | Must |
| WDE-002 | Support typed node catalog. | Must |
| WDE-003 | Support node and edge configuration. | Must |
| WDE-004 | Support structured input/output contracts. | Must |
| WDE-005 | Support structural graph validation. | Must |
| WDE-006 | Support semantic validation. | Must |
| WDE-007 | Support security validation. | Must |
| WDE-008 | Support operational validation. | Must |
| WDE-009 | Support draft persistence. | Must |
| WDE-010 | Support immutable published versions. | Must |
| WDE-011 | Support workflow version comparison. | Should |
| WDE-012 | Support agent invocation nodes. | Must |
| WDE-013 | Support tool activity nodes. | Must |
| WDE-014 | Support conditional branching. | Must |
| WDE-015 | Support bounded parallel execution. | Must |
| WDE-016 | Support human approval nodes. | Must |
| WDE-017 | Support bounded loops. | Should |
| WDE-018 | Support reusable workflow templates. | Should |
| WDE-019 | Provide live execution visualization. | Must |
| WDE-020 | Provide execution timeline and node inspection. | Must |
| WDE-021 | Support controlled simulation. | Should |
| WDE-022 | Provide trace navigation. | Must |
| WDE-023 | Enforce tenant and user authorization. | Must |
| WDE-024 | Keep execution semantics independent of frontend graph libraries. | Must |
| WDE-025 | Support safe workflow import and export. | Should |

## 25. Implementation Roadmap

### Phase 1 — Workflow Visualization Foundation

- Integrate React Flow.
- Build workflow canvas.
- Build node palette.
- Build custom node components.
- Build edge rendering.
- Add basic node configuration.

### Phase 2 — Definition and Validation

- Define canonical workflow schema.
- Implement graph serialization.
- Implement backend validation.
- Add validation panel.
- Add draft persistence.

### Phase 3 — Versioning and Publication

- Implement workflow versioning.
- Implement immutable published versions.
- Add version comparison.
- Implement publication workflow.

### Phase 4 — Execution Visualization

- Add execution graph view.
- Add node status visualization.
- Integrate SSE.
- Add execution timeline.
- Add trace navigation.

### Phase 5 — Advanced Workflow Features

- Add conditional branches.
- Add parallel execution.
- Add human approval nodes.
- Add bounded loops.
- Add subworkflow support.

### Phase 6 — Testing and Optimization

- Add simulation.
- Add templates.
- Add advanced graph validation.
- Optimize large graph rendering.
- Complete accessibility and E2E testing.

## 26. Definition of Done

The Workflow Designer is ready when:

- Users can create and edit workflow graphs.
- The graph maps to a canonical backend definition.
- Structural and semantic validation work.
- Security and operational policies are validated.
- Drafts can be saved.
- Published versions are immutable.
- The backend executes published versions.
- Execution status is visualized.
- Real-time events are supported.
- Execution inspection is available.
- Tenant isolation and authorization are enforced.
- Critical workflow scenarios pass automated tests.

## 27. Open Architecture Decisions

| Decision | Status |
|---|---|
| React Flow customization | To implement |
| Canonical workflow schema | To finalize |
| Node catalog extensibility | To define |
| Expression language | To select |
| Autosave behavior | To define |
| Workflow template governance | To define |
| Simulation execution model | To define |
| Large graph rendering strategy | To validate |
| Workflow import/export format | YAML or JSON to finalize |

---

**Architecture decision:** The Agent Harness will use React Flow for visual workflow authoring and execution visualization. A framework-independent, versioned workflow definition will serve as the canonical representation. Backend validation and the Workflow Engine will remain authoritative for publication, security, and execution. The visual editor will never execute workflows directly or bypass platform governance.
