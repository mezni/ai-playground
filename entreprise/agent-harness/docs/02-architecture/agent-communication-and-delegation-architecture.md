# Agent Communication & Delegation Architecture

**Document ID:** DOC-49  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines how agents communicate and delegate tasks within the Agent Harness.

The platform must support collaboration between specialized agents while preserving:

- Clear responsibility boundaries.
- Controlled delegation.
- Identity and authorization propagation.
- Tenant isolation.
- Workflow consistency.
- Resource governance.
- Execution traceability.
- Human oversight for sensitive operations.

Examples include:

- A Developer Agent delegating code review to a Review Agent.
- An Architecture Agent requesting a Security Agent assessment.
- A Data Engineering Agent requesting a Data Quality Agent analysis.
- A Product Agent asking a Requirements Agent to structure requirements.

The objective is to support collaborative agent workflows without creating uncontrolled autonomous agent networks.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Workflow-controlled communication | Agent coordination is governed by the Workflow Engine. |
| Explicit delegation | Delegation must be declared and authorized. |
| Identity propagation | Every invocation retains trusted execution identity and tenant context. |
| Least privilege | Delegated agents receive only the permissions required for their task. |
| Contract-based communication | Agents exchange validated structured messages. |
| Bounded delegation | Depth, fan-out, concurrency, and execution time are limited. |
| Durable handoffs | Handoffs are persisted and recoverable. |
| No implicit privilege inheritance | A child agent cannot gain permissions from its parent. |
| Traceability | Every handoff and invocation is auditable. |
| Human oversight | Sensitive actions remain subject to approval policies. |

## 3. Communication Models

The platform supports four communication patterns.

### 3.1 Sequential Agent Handoff

One agent completes its task and transfers the result to another agent.

Example:

```text
Requirements Agent
        |
        v
Architecture Agent
        |
        v
Security Agent
        |
        v
Documentation Agent
```

Use cases:

- Sequential analysis.
- Design validation.
- Document generation.
- Controlled review processes.

### 3.2 Delegation

An agent requests that another specialized agent perform a task.

Example:

```text
Architecture Agent
        |
        | Delegation request
        v
Security Agent
        |
        | Assessment result
        v
Architecture Agent
```

The delegated agent has its own identity, definition, execution context, and permissions.

### 3.3 Parallel Agent Execution

The Workflow Engine starts multiple agents concurrently.

Example:

```text
                 +--> Security Agent ------+
                 |                         |
Architecture ----+--> Cost Agent ----------+--> Consolidation
Agent            |                         |
                 +--> Reliability Agent --+
```

The Workflow Engine coordinates the execution and collects the results.

### 3.4 Collaborative Iteration

Agents may exchange results over multiple bounded iterations.

Example:

- Developer Agent submits implementation.
- Review Agent identifies issues.
- Developer Agent revises the implementation.
- Review Agent validates the revision.

The iteration must be bounded by workflow policy.

## 4. Communication Architecture

```mermaid
flowchart TB
    subgraph CP["Control Plane"]
        API[Platform API]
        IAM[Identity and Access]
        POL[Policy Engine]
        CAT[Agent Catalog]
    end

    subgraph ORCH["Workflow Orchestration"]
        WF[Workflow Engine]
        DH[Delegation Manager]
        MC[Message Contract Validator]
    end

    subgraph EXEC["Agent Execution"]
        A1[Agent Runtime - Developer]
        A2[Agent Runtime - Reviewer]
        A3[Agent Runtime - Security]
        A4[Agent Runtime - Architecture]
    end

    subgraph SHARED["Shared Platform Services"]
        CTX[Context Service]
        BUS[Message Broker]
        STATE[Workflow State]
        TRACE[Tracing and Audit]
    end

    API --> WF
    WF --> DH
    DH --> MC
    MC --> POL
    POL --> IAM
    IAM --> CAT

    WF --> BUS
    BUS --> A1
    BUS --> A2
    BUS --> A3
    BUS --> A4

    A1 --> DH
    A2 --> DH
    A3 --> DH
    A4 --> DH

    DH --> CTX
    DH --> STATE
    DH --> TRACE
    WF --> TRACE
```

The Workflow Engine is the authoritative coordinator.

Agents do not independently discover arbitrary agents and open direct communication channels.

## 5. Responsibilities and Boundaries

| Component | Responsibility |
|---|---|
| Agent Runtime | Execute an individual agent invocation. |
| Workflow Engine | Coordinate agent execution and workflow transitions. |
| Delegation Manager | Validate and manage delegation requests. |
| Agent Catalog | Resolve approved agent identities and versions. |
| Message Contract Validator | Validate communication contracts. |
| Identity Service | Resolve trusted execution identities. |
| Policy Engine | Authorize delegation and access. |
| Context Service | Assemble authorized information for delegated agents. |
| Message Broker | Transport asynchronous execution messages. |
| Workflow State Service | Persist handoff and delegation state. |
| Observability Service | Record invocation and communication traces. |

The Delegation Manager is a logical capability. It can initially be implemented as part of the Workflow Engine rather than as a separate microservice.

## 6. Agent Identity and Delegation Security

Every agent invocation must have a trusted execution identity.

The platform must distinguish:

- Human initiating user.
- Parent agent.
- Child or delegated agent.
- Workflow execution.
- Harness workload identity.
- Connector identity used for external operations.

A delegation request must never allow an agent to manufacture or modify trusted identity attributes.

### 6.1 Identity Propagation

A delegation context should include:

```json
{
  "tenant_id": "tenant-001",
  "initiating_user_id": "user-001",
  "workflow_id": "workflow-123",
  "parent_execution_id": "execution-001",
  "delegation_id": "delegation-001",
  "child_execution_id": "execution-002",
  "agent_id": "security-reviewer",
  "agent_version": "1.0.0",
  "authorization_context_ref": "auth-context-001",
  "trace_id": "trace-001"
}
```

This is a logical example. The platform must generate or validate these fields through trusted services.

### 6.2 Permission Inheritance

Delegation does not imply permission inheritance.

The effective permissions of a child agent must be the intersection of:

- Platform permissions.
- Tenant permissions.
- Workflow permissions.
- Child agent permissions.
- Delegation-specific permissions.
- Resource-level authorization.

Conceptually:

```text
Child Permissions =
    Parent Authorized Scope
    ∩ Workflow Scope
    ∩ Tenant Policy
    ∩ Child Agent Capabilities
    ∩ Delegation Scope
```

A child agent must never obtain more privilege than the authorized delegation context permits.

The child agent must also have its own authorization decision for each protected operation.

### 6.3 Delegation Restrictions

The platform must prevent:

- Unauthorized agent discovery.
- Delegation to unpublished agents.
- Cross-tenant delegation.
- Privilege escalation.
- Unbounded recursive delegation.
- Unauthorized model or tool access.
- Delegation that bypasses approval gates.
- Delegation through arbitrary external communication channels.

## 7. Delegation Contract

Delegation must use a structured contract.

Example:

```json
{
  "delegation_id": "delegation-001",
  "parent_execution_id": "execution-001",
  "target_agent": {
    "agent_id": "security-reviewer",
    "version": "1.0.0"
  },
  "task": {
    "objective": "Review the proposed architecture for security risks",
    "priority": "normal"
  },
  "input": {
    "architecture_artifact_ref": "artifact-123"
  },
  "scope": {
    "allowed_capabilities": [
      "architecture.read",
      "security.assessment"
    ],
    "allowed_resources": [
      "project-001"
    ]
  },
  "limits": {
    "max_duration_seconds": 300,
    "max_tool_calls": 10
  },
  "expected_output_schema": "security-assessment-v1"
}
```

The delegation contract must define:

- Delegation identity.
- Parent execution.
- Target agent and exact version.
- Task objective.
- Input references.
- Authorized scope.
- Execution limits.
- Expected output contract.
- Timeout and cancellation behavior.
- Correlation and trace references.

The target agent and its version must be resolved through the Agent Catalog.

## 8. Delegation Lifecycle

```mermaid
stateDiagram-v2
    [*] --> REQUESTED
    REQUESTED --> VALIDATING
    VALIDATING --> REJECTED: Invalid or unauthorized
    VALIDATING --> APPROVAL_PENDING: Approval required
    APPROVAL_PENDING --> REJECTED: Rejected
    APPROVAL_PENDING --> ACCEPTED: Approved
    VALIDATING --> ACCEPTED: Authorized
    ACCEPTED --> QUEUED
    QUEUED --> RUNNING
    RUNNING --> COMPLETED
    RUNNING --> FAILED
    RUNNING --> CANCELLED
    RUNNING --> TIMED_OUT
    COMPLETED --> RESULT_DELIVERED
    FAILED --> RESULT_DELIVERED
    CANCELLED --> RESULT_DELIVERED
    TIMED_OUT --> RESULT_DELIVERED
    REJECTED --> [*]
    RESULT_DELIVERED --> [*]
```

The delegation lifecycle is separate from the parent workflow state.

A child agent may complete successfully while the parent workflow subsequently fails.

## 9. Delegation Sequence

```mermaid
sequenceDiagram
    participant P as Parent Agent
    participant D as Delegation Manager
    participant C as Agent Catalog
    participant POL as Policy Engine
    participant W as Workflow Engine
    participant Q as Message Broker
    participant R as Child Agent Runtime
    participant S as Workflow State

    P->>D: Request delegation
    D->>C: Resolve target agent/version
    C-->>D: Agent definition
    D->>POL: Authorize delegation
    POL-->>D: Decision

    alt Authorization rejected
        D-->>P: Delegation rejected
    else Authorization approved
        D->>W: Create child invocation
        W->>S: Persist delegation state
        W->>Q: Publish invocation command
        Q->>R: Deliver invocation
        R->>R: Execute agent
        R->>S: Persist execution result
        R-->>W: Completion event
        W->>D: Resolve delegation
        D-->>P: Structured result reference
    end
```

Delegation state must be persisted before the invocation command is published, using a reliable transaction/outbox pattern.

## 10. Message Contract Architecture

Agent communication should use explicit message types.

| Message | Purpose |
|---|---|
| `AgentInvocationRequested` | Request execution of an agent. |
| `AgentInvocationAccepted` | Confirm that an invocation was accepted. |
| `AgentInvocationCompleted` | Report successful completion. |
| `AgentInvocationFailed` | Report execution failure. |
| `DelegationRequested` | Request delegated work. |
| `DelegationApproved` | Record approved delegation. |
| `DelegationRejected` | Record rejected delegation. |
| `AgentResultDelivered` | Deliver the result to the parent workflow. |
| `AgentCancellationRequested` | Request cancellation. |
| `AgentProgressUpdated` | Report execution progress. |

Every message should contain a standard envelope.

Example:

```json
{
  "message_id": "msg-001",
  "message_type": "AgentInvocationRequested",
  "schema_version": "1.0",
  "tenant_id": "tenant-001",
  "workflow_id": "workflow-123",
  "execution_id": "execution-002",
  "correlation_id": "correlation-001",
  "causation_id": "msg-parent-001",
  "trace_id": "trace-001",
  "created_at": "2026-12-19T10:00:00Z",
  "payload": {}
}
```

The message envelope must not be trusted solely because it arrived through the broker. Consumers must validate message origin, tenant scope, schema, and authorization context.

## 11. Agent Discovery and Selection

Agents should be discovered through the Agent Catalog.

The catalog exposes:

- Agent identity.
- Description and domain.
- Published versions.
- Supported task types.
- Input/output contracts.
- Capabilities.
- Availability.
- Execution limits.
- Approval requirements.

Agent selection may be:

1. Explicitly declared in a workflow.
2. Requested through a controlled delegation capability.
3. Resolved by a policy-governed routing service.

An LLM may recommend an agent, but the Workflow Engine must validate the selection.

An agent must not be able to select an arbitrary unpublished or unauthorized agent.

## 12. Parallel Delegation

The platform supports bounded parallel execution.

Example:

```mermaid
flowchart TD
    A[Architecture Agent] --> B[Create Delegation Requests]
    B --> C[Security Agent]
    B --> D[Cost Agent]
    B --> E[Reliability Agent]

    C --> F[Collect Results]
    D --> F
    E --> F

    F --> G[Validate Completeness]
    G --> H[Consolidate Assessment]
```

Parallel execution must enforce:

- Maximum fan-out.
- Maximum concurrent child executions.
- Tenant-level concurrency limits.
- Workflow-level cost budgets.
- Individual child execution budgets.
- Shared deadline or timeout policy.
- Partial failure handling.
- Result aggregation rules.

The Workflow Engine determines whether a workflow may continue when one or more child agents fail.

## 13. Recursive Delegation

Recursive delegation can create uncontrolled execution trees.

The platform must support explicit limits.

Example:

```yaml
delegation:
  enabled: true
  max_depth: 2
  max_children: 5
  max_total_agents: 10
  max_parallel_children: 3
  allow_recursive_delegation: false
```

These values are illustrative.

The platform must enforce limits at the Delegation Manager and Workflow Engine, not only in the agent definition.

Recommended initial policy:

- Disable recursive delegation by default.
- Allow only approved delegation targets.
- Limit delegation depth.
- Limit total child executions.
- Enforce aggregate workflow budgets.
- Record the complete parent-child execution tree.

## 14. Result Delivery and Aggregation

Delegated agents return structured results.

Example:

```json
{
  "delegation_id": "delegation-001",
  "agent_id": "security-reviewer",
  "agent_version": "1.0.0",
  "status": "completed",
  "result": {
    "summary": "Three security risks identified",
    "findings": [
      {
        "id": "SEC-F-001",
        "severity": "high",
        "description": "Missing resource-level authorization"
      }
    ]
  },
  "artifact_refs": [],
  "usage": {
    "input_tokens": 1200,
    "output_tokens": 800
  }
}
```

The platform must validate the output against the expected schema.

The parent agent should receive a controlled result reference or a bounded structured result, not unrestricted access to the child execution's internal state.

The parent agent remains responsible for its own final output and must not automatically treat child-agent conclusions as verified facts.

## 15. Failure Handling and Recovery

The architecture must handle:

- Child execution failure.
- Parent execution failure.
- Broker redelivery.
- Worker crashes.
- Timeouts.
- Cancellation.
- Duplicate messages.
- Partial parallel completion.
- Invalid result contracts.
- Revoked authorization.

### 15.1 Retry

Retries must be bounded and policy-controlled.

The platform should distinguish:

- Infrastructure failure.
- Transient provider failure.
- Tool failure.
- Invalid input.
- Authorization rejection.
- Agent execution failure.

Authorization rejection must not be retried as if it were a transient infrastructure error.

### 15.2 Idempotency

Delegation requests must have stable idempotency identifiers.

Duplicate delivery must not create duplicate child executions.

External side effects performed by child agents require independent idempotency and reconciliation controls.

### 15.3 Cancellation

When a parent workflow is cancelled, the Workflow Engine should apply the configured child cancellation policy.

Possible behaviors:

- Cancel all child executions.
- Allow selected children to finish.
- Cancel only pending children.
- Escalate cancellation failures.

The cancellation policy must be explicit and auditable.

## 16. Human Approval and Separation of Duties

Delegation does not bypass human approval requirements.

Examples:

- A Developer Agent cannot delegate merge authority to another agent.
- A Security Agent cannot grant itself permission to change platform security policies.
- An agent cannot delegate an operation it is not authorized to perform.
- A child agent cannot convert an approval requirement into an autonomous action.

Where human approval is required, the approval must bind to the exact operation, target resource, parameters, and relevant resource version.

Any material change to the approved operation invalidates the approval.

## 17. Observability and Explainability

The platform must maintain an execution tree.

Example:

```text
Workflow Execution
|
+-- Architecture Agent
|   |
|   +-- Delegation: Security Review
|   |   |
|   |   +-- Security Agent
|   |       +-- LLM Call
|   |       +-- Knowledge Retrieval
|   |
|   +-- Delegation: Cost Analysis
|       |
|       +-- Cost Agent
|           +-- LLM Call
|
+-- Consolidation Agent
```

Every invocation and handoff must record:

- Parent and child execution IDs.
- Delegation ID.
- Agent identity and definition version.
- Workflow identity.
- Tenant and initiating user context.
- Authorization decisions.
- Input and output references.
- Start and completion times.
- Execution status.
- Retry and failure details.
- Token usage and cost.
- Trace and correlation IDs.

The frontend should support:

- Agent execution tree.
- Delegation history.
- Child execution details.
- Handoff events.
- Authorization outcomes.
- Parallel execution status.
- Aggregated cost and duration.
- Failure and retry inspection.

Explainability should describe structured routing decisions, task purpose, policy outcomes, and evidence references. It must not expose hidden chain-of-thought.

## 18. FinOps and Resource Governance

Delegation increases execution cost and concurrency.

The platform must attribute resource consumption to:

- Tenant.
- Project.
- Workflow.
- Parent execution.
- Child execution.
- Agent.
- Model.
- Tool.
- Delegation.

The Workflow Engine should check aggregate budgets before creating additional child executions.

The platform should monitor:

- Delegation count.
- Average child execution duration.
- Total child execution cost.
- Cost per completed workflow.
- Failed delegation rate.
- Parallel execution utilization.
- Recursive delegation depth.
- Token and tool-call consumption.

A child agent must not receive an independent budget that allows it to exceed the parent workflow's remaining authorized budget.

## 19. APIs

Suggested endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/executions/{id}/delegations` | Request delegation. |
| `GET` | `/api/v1/delegations/{id}` | Retrieve delegation status. |
| `GET` | `/api/v1/executions/{id}/children` | List child executions. |
| `POST` | `/api/v1/delegations/{id}/cancel` | Cancel delegated work. |
| `GET` | `/api/v1/workflows/{id}/execution-tree` | Retrieve execution tree. |
| `GET` | `/api/v1/agents/{id}/delegation-targets` | List permitted delegation targets. |

These APIs must enforce the same authorization rules as internal delegation operations.

Agents should not receive unrestricted access to administrative APIs.

## 20. Persistence Model

Suggested entities:

| Entity | Purpose |
|---|---|
| `agent_invocations` | Individual agent execution records. |
| `delegations` | Parent-child delegation records. |
| `agent_messages` | Durable communication metadata. |
| `agent_message_outbox` | Reliable outbound message publication. |
| `agent_message_inbox` | Deduplication and processing records. |
| `delegation_approvals` | Human approval evidence. |
| `execution_relationships` | Parent-child execution relationships. |
| `delegation_policies` | Delegation restrictions. |
| `agent_results` | Structured result references. |

Large result payloads should be stored as artifacts rather than duplicated across message records.

## 21. Backend Module Structure

```text
backend/src/agent_harness/
├── agent_communication/
│   ├── domain/
│   │   ├── agent_message.py
│   │   ├── invocation.py
│   │   └── delegation.py
│   ├── contracts/
│   │   ├── message_envelope.py
│   │   ├── invocation_contract.py
│   │   └── delegation_contract.py
│   ├── delegation/
│   │   ├── delegation_manager.py
│   │   ├── delegation_validator.py
│   │   ├── delegation_policy.py
│   │   └── result_handler.py
│   ├── routing/
│   │   ├── agent_selector.py
│   │   └── routing_service.py
│   ├── messaging/
│   │   ├── message_publisher.py
│   │   ├── message_consumer.py
│   │   └── message_deduplicator.py
│   ├── persistence/
│   └── api/
```

The initial implementation may place orchestration and delegation in the existing Workflow Engine module. Separate services should be introduced only when operational or scaling requirements justify them.

## 22. Testing Strategy

| Test category | Validation |
|---|---|
| Contract tests | Messages and delegation schemas. |
| Authorization tests | Unauthorized delegation rejected. |
| Identity tests | Trusted identity propagation. |
| Tenant tests | Cross-tenant delegation prevented. |
| Version tests | Exact target agent version resolved. |
| Permission tests | Child permissions cannot exceed delegation scope. |
| Recursion tests | Depth and fan-out limits enforced. |
| Parallel tests | Concurrency limits respected. |
| Idempotency tests | Duplicate messages do not duplicate executions. |
| Recovery tests | Worker restart and redelivery. |
| Cancellation tests | Parent-child cancellation policy. |
| Output tests | Child results validated against contracts. |
| Budget tests | Aggregate cost and execution limits enforced. |
| Audit tests | Complete delegation history recorded. |
| Security tests | No privilege escalation through delegation. |

## 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| ACD-001 | Support sequential agent handoffs. | Must |
| ACD-002 | Support explicit agent delegation. | Must |
| ACD-003 | Support bounded parallel agent execution. | Must |
| ACD-004 | Use structured communication contracts. | Must |
| ACD-005 | Resolve target agents through the Agent Catalog. | Must |
| ACD-006 | Propagate trusted identity and tenant context. | Must |
| ACD-007 | Enforce delegation authorization. | Must |
| ACD-008 | Prevent privilege escalation through delegation. | Must |
| ACD-009 | Support immutable agent version references. | Must |
| ACD-010 | Persist delegation lifecycle state. | Must |
| ACD-011 | Support bounded delegation depth and fan-out. | Must |
| ACD-012 | Support delegation timeouts and cancellation. | Must |
| ACD-013 | Validate delegated results against output contracts. | Must |
| ACD-014 | Support message deduplication and idempotency. | Must |
| ACD-015 | Support durable asynchronous communication. | Must |
| ACD-016 | Support partial failure handling. | Must |
| ACD-017 | Enforce aggregate workflow budgets. | Must |
| ACD-018 | Preserve parent-child execution relationships. | Must |
| ACD-019 | Support execution tree visualization. | Should |
| ACD-020 | Record delegation authorization and audit events. | Must |
| ACD-021 | Support human approval for sensitive delegated actions. | Must |
| ACD-022 | Support controlled agent routing. | Should |
| ACD-023 | Support delegation performance and cost metrics. | Should |

## 24. Implementation Roadmap

### Phase 1 — Basic Agent Handoff
- Define invocation and result contracts.
- Implement agent-to-workflow handoff.
- Persist invocation state.
- Support sequential agent execution.
- Add trace relationships.

### Phase 2 — Delegation
- Implement Delegation Manager.
- Resolve target agents through the catalog.
- Enforce delegation policies.
- Propagate trusted identity.
- Add child execution tracking.
- Implement idempotency.

### Phase 3 — Parallel Execution
- Support bounded fan-out.
- Implement result aggregation.
- Add concurrency and cost controls.
- Support partial failure handling.

### Phase 4 — Governance
- Add approval policies.
- Implement recursion limits.
- Add tenant-level restrictions.
- Improve delegation audit and security testing.

### Phase 5 — Frontend
- Execution tree.
- Delegation inspector.
- Child execution details.
- Parallel execution monitoring.
- Cost attribution.
- Failure and retry visualization.

## 25. Definition of Done

The architecture is implemented when:

- Agents communicate through controlled workflow mechanisms.
- Delegation uses explicit validated contracts.
- Child agent identity and version are recorded.
- Authorization is evaluated for every delegation.
- Child permissions cannot exceed authorized scope.
- Tenant isolation is enforced.
- Recursion, concurrency, and resource limits are enforced.
- Messages are durable and idempotent.
- Delegation supports cancellation and recovery.
- Results are validated before delivery.
- Human approval requirements remain enforceable.
- Parent-child execution relationships are observable.
- Cost and usage are attributable to each invocation.

## 26. Open Architecture Decisions

| Decision | Status |
|---|---|
| Delegation implemented inside Workflow Engine or separate module | Initial implementation inside Workflow Engine recommended |
| Message broker selection | Open |
| Initial supported communication patterns | Sequential and bounded parallel |
| Recursive delegation | Disabled by default |
| Agent routing strategy | Explicit workflow configuration initially |
| Result aggregation strategy | Workflow-defined |
| Maximum delegation depth and fan-out | To define |
| Delegation approval rules | To define |
| Cross-workflow agent communication | Not supported initially |
| Agent-to-agent direct messaging | Not supported initially |

## 27. Related Documents

- Agent Definition and Configuration Architecture.
- Agent Runtime Architecture.
- Agent Context and Memory Architecture.
- Workflow Orchestration Architecture.
- Event-Driven Architecture and Messaging Standards.
- Tool Execution Gateway Architecture.
- Enterprise Integration Layer Architecture.
- Identity and Access Management Architecture.
- Authorization Model.
- Guardrails Architecture.
- Observability and Explainability Architecture.
- Cost Management and FinOps Architecture.
- Evaluation and Continuous Improvement Architecture.

---

**Architecture decision:** Agent collaboration is workflow-controlled. Agents communicate through explicit contracts and governed handoffs. Delegation preserves trusted identity, enforces least privilege, uses bounded execution resources, and records the complete parent-child execution history. Direct unrestricted agent-to-agent communication is not supported.
