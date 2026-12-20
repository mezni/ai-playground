# Agent Runtime Framework Adapter Architecture

**Document ID:** DOC-51  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for integrating external agent frameworks into the Agent Harness.

The platform must be able to use different agent frameworks without allowing framework-specific concepts to spread across the core platform.

Initial framework strategy:

- LangGraph as the initial agent execution framework.
- Microsoft Agent Framework (MAF) as a future integration candidate.
- Additional frameworks may be supported through the same adapter contract.

The objective is to preserve the Agent Harness as the owner of agent identity, definitions, authorization, execution governance, observability, and lifecycle management.

Agent frameworks provide execution capabilities, but they do not become the platform's architectural foundation.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Framework independence | Core domain logic must not depend on framework-specific APIs. |
| Adapter isolation | Each framework is integrated through a dedicated adapter. |
| Stable contracts | Framework adapters implement platform-owned interfaces. |
| Single harness | Multiple adapters operate under one platform. |
| Explicit selection | Framework and version are selected through approved configuration. |
| Version compatibility | Framework versions are pinned and tested. |
| Durable execution | Checkpointing and recovery are integrated with platform persistence. |
| Security enforcement | Framework tools and hooks cannot bypass platform security boundaries. |
| Observable execution | Framework operations map to platform traces and events. |
| Controlled migration | Framework changes are evaluated and promoted through governed releases. |

## 3. Framework Integration Model

The Agent Harness owns the execution lifecycle.

The selected framework performs framework-specific agent execution.

```mermaid
flowchart TB
    subgraph CORE["Agent Harness Core"]
        DEF[Agent Definition Registry]
        RT[Agent Runtime]
        CTX[Context Management]
        POL[Policy and Guardrails]
        TOOL[Tool Execution Gateway]
        OBS[Observability]
        STATE[Execution State]
    end

    subgraph ADAPTER["Framework Adapter Layer"]
        CONTRACT[Framework Contracts]
        LG[LangGraph Adapter]
        MAF[MAF Adapter]
    end

    subgraph FRAMEWORKS["Agent Frameworks"]
        LANG[LangGraph]
        MS[Microsoft Agent Framework]
    end

    RT --> DEF
    RT --> CTX
    RT --> POL
    RT --> CONTRACT

    CONTRACT --> LG
    CONTRACT --> MAF

    LG --> LANG
    MAF --> MS

    LANG --> TOOL
    MS --> TOOL

    RT --> OBS
    RT --> STATE
```

The adapter layer translates platform contracts into framework-specific execution operations.

The core must not import LangGraph or MAF modules.

## 4. Responsibilities and Boundaries

| Component | Responsibility |
|---|---|
| Agent Harness Core | Agent lifecycle and platform governance. |
| Agent Runtime | Execute an agent invocation. |
| Framework Adapter | Translate platform contracts to framework operations. |
| Agent Framework | Provide framework-specific execution capabilities. |
| Context Management | Build and govern agent context. |
| Tool Execution Gateway | Authorize and execute tool requests. |
| Workflow Engine | Coordinate multiple agent invocations. |
| State Service | Persist durable execution state. |
| LLM Gateway | Provide governed model access. |
| Observability | Collect platform and framework telemetry. |

The framework must not own:

- Tenant identity.
- User authorization.
- Enterprise credentials.
- Tool permissions.
- Agent publication lifecycle.
- Platform execution budgets.
- Audit ownership.
- Enterprise integration security.

## 5. Framework Adapter Contract

The platform defines a stable interface.

Example:

```python
from typing import Protocol

class AgentExecutor(Protocol):

    async def execute(
        self,
        request: AgentExecutionRequest,
    ) -> AgentExecutionResult:
        ...

    async def resume(
        self,
        request: AgentResumeRequest,
    ) -> AgentExecutionResult:
        ...

    async def cancel(
        self,
        request: AgentCancellationRequest,
    ) -> None:
        ...

    async def get_status(
        self,
        execution_id: str,
    ) -> AgentExecutionStatus:
        ...
```

This contract is owned by the Agent Harness.

Framework-specific adapters implement it.

The interface must use platform domain objects, not framework-specific state or configuration types.

### 5.1 Execution Request

The execution request should contain:

- Execution ID.
- Workflow ID.
- Tenant ID.
- Agent ID and exact definition version.
- Effective configuration reference.
- Structured input.
- Context reference.
- Model profile reference.
- Authorized capability references.
- Execution limits.
- Trace and correlation identifiers.
- Framework selection and version.

Trusted metadata must be generated by platform services.

### 5.2 Execution Result

The execution result should contain:

- Execution ID.
- Status.
- Structured output.
- Artifact references.
- Usage metrics.
- Error classification.
- Checkpoint reference.
- Execution duration.
- Trace references.

Framework-specific internal objects must be translated into this platform-owned result contract.

## 6. Adapter Responsibilities

Each adapter must implement:

1. Framework initialization.
2. Framework-specific agent construction.
3. Instruction and configuration translation.
4. Context injection.
5. LLM Gateway integration.
6. Controlled tool registration.
7. Execution lifecycle management.
8. State and checkpoint integration.
9. Cancellation and timeout handling.
10. Error normalization.
11. Trace and event translation.
12. Result normalization.

Adapters must not implement independent authorization or credential management.

The core security services remain authoritative.

## 7. Framework Selection

Framework selection should be explicit and governed.

Example:

```yaml
runtime:
  framework: langgraph
  framework_version: "approved-version"
  adapter_version: "1.0.0"
```

The selected framework must be validated against:

- Platform compatibility.
- Agent definition compatibility.
- Required capabilities.
- Supported execution patterns.
- State persistence support.
- Security requirements.
- Approved deployment environment.

An agent definition may declare compatible runtime requirements, but it cannot choose an unapproved framework version.

### 7.1 Selection Strategies

The platform may support:

- Platform default framework.
- Agent-specific approved framework.
- Workflow-specific framework.
- Controlled environment-specific selection.

Initially, use a platform-approved default with explicit overrides only for validated use cases.

Do not implement automatic runtime switching during an active execution.

## 8. LangGraph Adapter

LangGraph is the initial implementation target.

The adapter should translate platform execution requests into LangGraph-compatible graph execution.

Responsibilities:

- Build the graph from approved agent configuration.
- Map platform state into graph state.
- Route model access through the LLM Gateway.
- Route tool calls through the Tool Execution Gateway.
- Integrate checkpointing.
- Map graph events to platform events.
- Normalize graph errors.
- Support cancellation where possible.
- Return structured platform results.

### 8.1 LangGraph Boundaries

The LangGraph adapter may use:

- Graph construction.
- Nodes and edges.
- Conditional routing.
- Framework-native execution mechanisms.
- Checkpoint interfaces.

It must not use LangGraph as the authoritative owner of:

- Tenant identity.
- Agent permissions.
- Enterprise credentials.
- Platform audit records.
- FinOps budgets.
- Agent definition versioning.

### 8.2 Checkpoint Integration

LangGraph checkpoint state must be associated with:

- Tenant ID.
- Workflow ID.
- Execution ID.
- Agent definition version.
- Framework version.
- Adapter version.

Checkpoint persistence must use an approved durable backend.

Framework checkpoints must be isolated from unrelated executions.

## 9. Microsoft Agent Framework Adapter

Microsoft Agent Framework is a future integration candidate.

The adapter should implement the same platform contract.

It will translate:

- Platform agent definitions.
- Execution context.
- Tool capabilities.
- Model profile references.
- Lifecycle operations.
- State and checkpoint operations.
- Framework events.

The MAF adapter must not require changes to the Agent Harness domain model.

The implementation must be validated against the exact supported MAF release and its capabilities at the time of adoption.

Do not assume that framework features, APIs, or checkpoint semantics are identical to LangGraph.

## 10. Framework Compatibility Matrix

The platform should maintain a compatibility registry.

| Framework | Adapter | Status | Role |
|---|---|---|---|
| LangGraph | LangGraph Adapter | Initial | Primary implementation |
| Microsoft Agent Framework | MAF Adapter | Planned | Future integration |
| Other frameworks | Future adapter | Not started | Optional extension |

Each compatibility record should include:

- Framework name and version.
- Adapter version.
- Platform API compatibility.
- Agent definition schema compatibility.
- Supported execution features.
- Checkpoint compatibility.
- Known limitations.
- Security assessment.
- Test status.
- Approved deployment environments.

Framework versions should be pinned in dependency management and deployment artifacts.

## 11. Tool Integration

All frameworks must use the same security-controlled tool path.

```mermaid
sequenceDiagram
    participant R as Agent Runtime
    participant A as Framework Adapter
    participant F as Agent Framework
    participant G as Tool Execution Gateway
    participant P as Policy Engine
    participant I as Integration Layer

    R->>A: Execute agent
    A->>F: Start framework execution
    F->>F: Generate tool request
    F->>A: Tool request
    A->>G: Submit tool request
    G->>P: Authorize operation
    P-->>G: Decision

    alt Authorized
        G->>I: Execute approved operation
        I-->>G: Result
        G-->>A: Validated result
        A-->>F: Tool result
    else Rejected
        G-->>A: Authorization rejection
        A-->>F: Controlled failure
    end
```

Framework-native tool execution must not bypass the Tool Execution Gateway.

This requirement applies even if the selected framework supports direct tool registration.

## 12. LLM Gateway Integration

All framework adapters must use the centralized LLM Gateway.

The adapter may translate framework-specific model interfaces into gateway requests.

The gateway owns:

- Provider selection.
- Model routing.
- Credentials.
- Rate limiting.
- Token accounting.
- Pricing.
- Data disclosure policy.
- Provider fallback.
- Usage records.

Framework adapters must not embed provider API keys or call providers directly.

## 13. State and Checkpoint Architecture

The platform distinguishes:

- Workflow state.
- Agent execution state.
- Framework checkpoint state.
- Context snapshots.
- Persistent agent memory.

The Workflow Engine owns workflow state.

The Agent Runtime owns execution lifecycle coordination.

Framework adapters translate framework-specific state into platform-managed persistence interfaces.

### 13.1 Framework Version Pinning

An execution must record:

- Framework name.
- Framework version.
- Adapter version.
- Agent definition version.
- State schema version.

A running execution must resume using a compatible adapter and checkpoint format.

The platform must not silently resume an execution using a different framework.

### 13.2 Framework Migration

Migrating an agent from LangGraph to MAF is not automatically a simple configuration change.

The migration must include:

1. Agent definition compatibility assessment.
2. Workflow behavior assessment.
3. Tool integration validation.
4. State migration strategy.
5. Regression evaluation.
6. Security validation.
7. Performance and cost comparison.
8. Controlled deployment.

Where checkpoint formats are incompatible, allow the current execution to complete on its original framework or perform an explicit, tested state migration.

## 14. Error Normalization

Framework errors must be translated into platform error categories.

| Error category | Description |
|---|---|
| `VALIDATION_ERROR` | Invalid input or configuration. |
| `FRAMEWORK_ERROR` | Framework execution failure. |
| `MODEL_ERROR` | LLM Gateway failure. |
| `TOOL_ERROR` | Tool execution failure. |
| `AUTHORIZATION_ERROR` | Policy rejection. |
| `RESOURCE_LIMIT_ERROR` | Execution budget exceeded. |
| `TIMEOUT_ERROR` | Execution timeout. |
| `CANCELLED` | Execution cancelled. |
| `CHECKPOINT_ERROR` | State persistence or recovery failure. |
| `INTERNAL_ERROR` | Unexpected platform failure. |

The Workflow Engine uses normalized errors to determine retry, compensation, or failure behavior.

Authorization failures must not be treated as transient errors.

## 15. Hooks and Middleware

Frameworks may expose hooks or middleware.

The adapter may use them to collect:

- Before and after model calls.
- Before and after tool calls.
- Node transitions.
- Agent lifecycle events.
- Errors.
- Checkpoint events.

However, framework hooks are instrumentation and integration mechanisms, not security boundaries.

Mandatory security enforcement must remain at the platform service boundary.

The adapter should translate framework lifecycle events into platform-owned events.

## 16. Observability

The platform must provide consistent observability regardless of framework.

All adapters should produce standardized:

- Execution events.
- Agent lifecycle events.
- Model call spans.
- Tool call spans.
- Checkpoint events.
- Errors.
- Usage metrics.
- Cancellation events.

Framework-specific metadata may be retained as supplementary attributes.

The common trace model should not require consumers to understand framework internals.

Example:

```text
Workflow Execution
    |
    +-- Agent Runtime
          |
          +-- Framework Adapter
                |
                +-- Framework Execution
                      |
                      +-- LLM Call
                      +-- Tool Call
                      +-- Checkpoint
```

All operations must retain trace, execution, workflow, and tenant correlation identifiers.

## 17. Adapter Deployment Model

Initially, adapters should be deployed as part of the same modular application or worker package where operationally appropriate.

Separate worker pools may be introduced when:

- Framework dependencies conflict.
- Resource profiles differ significantly.
- Independent scaling is required.
- Framework upgrades require separate release cycles.
- Security isolation requires distinct execution environments.

The platform should avoid creating a microservice for every framework adapter without an operational reason.

## 18. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
├── runtime/
│   ├── domain/
│   │   ├── execution_request.py
│   │   ├── execution_result.py
│   │   └── execution_status.py
│   ├── contracts/
│   │   ├── agent_executor.py
│   │   ├── checkpoint_store.py
│   │   └── event_mapper.py
│   ├── services/
│   │   ├── agent_runtime.py
│   │   └── executor_factory.py
│   └── adapters/
│       ├── langgraph/
│       │   ├── executor.py
│       │   ├── graph_factory.py
│       │   ├── state_mapper.py
│       │   ├── checkpoint_adapter.py
│       │   └── event_mapper.py
│       └── microsoft_agent_framework/
│           ├── executor.py
│           ├── state_mapper.py
│           ├── checkpoint_adapter.py
│           └── event_mapper.py
```

The future MAF package should not be imported by the core runtime unless its adapter is installed and enabled.

## 19. Dependency Management

Framework dependencies should be managed through `uv`.

Recommended principles:

- Pin framework versions.
- Keep adapter-specific dependencies isolated.
- Use compatible dependency groups or optional dependencies where appropriate.
- Lock transitive dependencies.
- Scan dependencies for vulnerabilities.
- Validate upgrades through automated tests.
- Maintain reproducible builds.

The core runtime should remain importable and testable without loading every optional framework adapter.

## 20. Testing Strategy

| Test category | Validation |
|---|---|
| Contract tests | Adapter implements the platform contract. |
| Unit tests | Framework-specific mapping behavior. |
| Integration tests | Adapter executes against supported framework version. |
| Tool security tests | Tool requests always pass through gateway. |
| LLM tests | Model calls always use LLM Gateway. |
| State tests | Checkpoint persistence and recovery. |
| Version tests | Correct framework and adapter versions pinned. |
| Cancellation tests | Cancellation is propagated correctly. |
| Error tests | Framework errors normalized. |
| Observability tests | Standard trace events emitted. |
| Compatibility tests | Agent definitions work across approved adapters. |
| Regression tests | Framework upgrades do not change expected behavior. |
| Security tests | Framework cannot bypass platform authorization. |
| Performance tests | Adapter overhead and execution performance measured. |

## 21. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FWA-001 | Define a framework-independent AgentExecutor contract. | Must |
| FWA-002 | Support framework adapters. | Must |
| FWA-003 | Implement LangGraph as the initial adapter. | Must |
| FWA-004 | Keep framework-specific APIs outside core domain modules. | Must |
| FWA-005 | Support explicit framework selection. | Must |
| FWA-006 | Pin framework and adapter versions per execution. | Must |
| FWA-007 | Route model calls through the LLM Gateway. | Must |
| FWA-008 | Route tool calls through the Tool Execution Gateway. | Must |
| FWA-009 | Support durable state and checkpoint integration. | Must |
| FWA-010 | Normalize framework errors. | Must |
| FWA-011 | Support execution cancellation. | Must |
| FWA-012 | Map framework events to platform observability. | Must |
| FWA-013 | Prevent framework-specific authorization bypass. | Must |
| FWA-014 | Support compatibility testing. | Must |
| FWA-015 | Support a future MAF adapter. | Should |
| FWA-016 | Support controlled framework migration. | Should |
| FWA-017 | Support optional framework-specific dependencies. | Should |
| FWA-018 | Preserve execution compatibility during framework upgrades. | Must |

## 22. Implementation Roadmap

### Phase 1 — Core Contracts
- Define AgentExecutor.
- Define execution request and result.
- Define checkpoint interface.
- Define event mapping contract.
- Add contract tests.

### Phase 2 — LangGraph Adapter
- Implement graph construction.
- Integrate LLM Gateway.
- Integrate Tool Execution Gateway.
- Implement state mapping.
- Integrate checkpoint persistence.
- Implement event mapping.

### Phase 3 — Runtime Governance
- Add framework compatibility registry.
- Implement framework version pinning.
- Add adapter health checks.
- Add controlled cancellation and recovery.
- Add framework-specific security tests.

### Phase 4 — MAF Evaluation
- Evaluate supported MAF release.
- Map required capabilities.
- Identify checkpoint differences.
- Implement proof of concept.
- Compare functionality, security, reliability, performance, and cost.
- Decide whether to implement the adapter.

### Phase 5 — Framework Evolution
- Support controlled framework selection.
- Add migration procedures.
- Add compatibility regression suites.
- Support separate worker pools if justified.

## 23. Definition of Done

The architecture is implemented when:

- Core runtime uses platform-owned interfaces.
- LangGraph is integrated through an adapter.
- Framework-specific types do not leak into domain contracts.
- All model calls use the LLM Gateway.
- All tool calls use the Tool Execution Gateway.
- Checkpointing is durable and version-aware.
- Framework and adapter versions are traceable.
- Errors are normalized.
- Cancellation is supported.
- Observability is consistent.
- Security tests prove that framework capabilities cannot bypass platform boundaries.
- A future framework can be introduced without redesigning the harness core.

## 24. Open Architecture Decisions

| Decision | Status |
|---|---|
| Initial LangGraph version | To validate |
| MAF adoption timeline | To evaluate |
| Framework dependency packaging | To decide |
| Checkpoint persistence interface | To define |
| Cross-framework state migration | To design |
| Framework-specific worker pools | To evaluate |
| Adapter plugin discovery | To decide |
| Framework compatibility registry storage | To decide |
| Supported graph and workflow capabilities | To define |

## 25. Related Documents

- Agent Runtime Architecture.
- Workflow Orchestration Architecture.
- Agent Definition and Configuration Architecture.
- Agent Context and Memory Architecture.
- Agent Communication and Delegation Architecture.
- Tool Execution Gateway Architecture.
- LLM Gateway and Model Management Architecture.
- Event-Driven Architecture and Messaging Standards.
- Database Architecture and Persistence Strategy.
- Observability and Explainability Architecture.
- Guardrails Architecture.
- Evaluation and Continuous Improvement Architecture.

---

**Architecture decision:** The Agent Harness owns the stable execution contract and platform governance. Framework-specific behavior is isolated behind adapters. LangGraph is the initial implementation, while Microsoft Agent Framework remains a future candidate subject to capability, security, compatibility, and operational evaluation.
