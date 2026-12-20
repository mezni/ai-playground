# Component Architecture

## 1. Purpose

This document defines the internal component architecture of the Agent Harness platform.

It decomposes the platform into cohesive software components, describes their responsibilities, defines their interfaces, and establishes dependency rules.

The architecture aims to:

- Maintain clear separation of concerns.
- Minimize coupling between platform domains.
- Keep the Agent Harness Core independent of agent frameworks.
- Support multiple agent execution strategies.
- Enforce security and governance consistently.
- Enable independent testing and evolution.
- Support future distributed deployment.

## 2. Architectural approach

The platform will initially follow a modular architecture with clearly defined domain boundaries.

The implementation should avoid premature microservice decomposition.

Each module should:

- Own a well-defined responsibility.
- Expose explicit interfaces.
- Own its domain logic.
- Avoid accessing another module's internal implementation.
- Communicate through contracts and application services.
- Have independently testable business rules.

The initial implementation can deploy several modules within the same application while preserving the boundaries required for future extraction.

### 2.1 Architectural layers

The internal architecture follows these logical layers:

| Layer | Responsibility |
|---|---|
| Presentation | User interface and user interactions |
| API | HTTP endpoints and request handling |
| Application | Use cases and orchestration of domain operations |
| Domain | Business rules, entities, and contracts |
| Infrastructure | Database, broker, external APIs, and framework adapters |

Dependencies should point inward toward domain contracts.

Infrastructure implementations depend on domain and application interfaces, not the other way around.

## 3. High-level component architecture

```mermaid
flowchart TB
    subgraph PRESENTATION["Presentation Layer"]
        UI["React Application"]
    end

    subgraph API["API Layer"]
        ROUTES["API Routes"]
        SCHEMAS["Request / Response Schemas"]
        AUTH["Authentication Middleware"]
    end

    subgraph APPLICATION["Application Layer"]
        AGENTAPP["Agent Management"]
        EXECAPP["Execution Management"]
        WORKFLOWAPP["Workflow Management"]
        APPROVALAPP["Approval Management"]
        POLICYAPP["Policy Management"]
    end

    subgraph CORE["Agent Harness Core"]
        REGISTRY["Agent Registry"]
        LOADER["Definition Loader"]
        RUNTIME["Agent Runtime"]
        ORCHESTRATOR["Workflow Orchestrator"]
        CONTEXT["Context Manager"]
        TOOLGATEWAY["Tool Execution Gateway"]
        LIMITS["Execution Limits"]
        HOOKS["Lifecycle Hooks"]
        FRAMEWORK["Framework Adapter"]
    end

    subgraph GOVERNANCE["Governance"]
        AUTHZ["Authorization Service"]
        POLICY["Policy Engine"]
        GUARDRAILS["Guardrails"]
        AUDIT["Audit Service"]
    end

    subgraph INFRA["Infrastructure Adapters"]
        REPO["Repositories"]
        BROKER["Message Broker Adapter"]
        LLM["LLM Gateway Adapter"]
        INTEGRATION["Integration Adapter"]
        TELEMETRY["Telemetry Adapter"]
        STORAGE["Artifact Storage Adapter"]
    end

    UI --> ROUTES
    ROUTES --> SCHEMAS
    ROUTES --> AUTH

    ROUTES --> AGENTAPP
    ROUTES --> EXECAPP
    ROUTES --> WORKFLOWAPP
    ROUTES --> APPROVALAPP
    ROUTES --> POLICYAPP

    AGENTAPP --> REGISTRY
    REGISTRY --> LOADER

    EXECAPP --> RUNTIME
    EXECAPP --> ORCHESTRATOR

    RUNTIME --> CONTEXT
    RUNTIME --> TOOLGATEWAY
    RUNTIME --> LIMITS
    RUNTIME --> HOOKS
    RUNTIME --> FRAMEWORK

    ORCHESTRATOR --> RUNTIME

    TOOLGATEWAY --> AUTHZ
    TOOLGATEWAY --> POLICY
    TOOLGATEWAY --> GUARDRAILS
    TOOLGATEWAY --> AUDIT

    AGENTAPP --> REPO
    EXECAPP --> BROKER
    RUNTIME --> LLM
    TOOLGATEWAY --> INTEGRATION
    RUNTIME --> TELEMETRY
    CONTEXT --> STORAGE
```

This diagram illustrates logical relationships. It does not prescribe a specific Python package structure or deployment topology.

## 4. Presentation components

### 4.1 Web Application

**Technology:** React, TypeScript, Vite.

Responsibilities:

- Display platform modules.
- Manage navigation and user interactions.
- Submit API requests.
- Display agent and workflow definitions.
- Present execution status and events.
- Support human approvals.
- Display traces, evaluations, and cost information.

The frontend must not implement authoritative security decisions.

### 4.2 Frontend feature modules

Recommended organization:

```text
frontend/src/
├── app/
│   ├── router/
│   ├── providers/
│   └── store/
├── components/
│   ├── common/
│   ├── forms/
│   ├── tables/
│   └── diagrams/
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   ├── integrations/
│   ├── governance/
│   ├── observability/
│   ├── evaluation/
│   └── finops/
├── services/
├── hooks/
├── types/
└── utils/
```

Feature modules should use typed API clients and shared UI components.

## 5. API components

### 5.1 API Router

Responsibilities:

- Define HTTP endpoints.
- Delegate requests to application services.
- Return standardized response contracts.
- Apply request validation.
- Expose API versioning.

API handlers should remain thin. Business logic belongs in application and domain components.

### 5.2 Authentication Middleware

Responsibilities:

- Validate access tokens.
- Extract authenticated identity.
- Resolve trusted tenant context.
- Establish request security context.
- Reject invalid or expired credentials.

Authentication does not automatically authorize a business operation.

### 5.3 Request and Response Schemas

Responsibilities:

- Validate incoming data.
- Define stable API contracts.
- Serialize domain results.
- Enforce input constraints.
- Prevent internal implementation details from leaking through APIs.

Use explicit versioning for externally consumed contracts.

## 6. Application components

Application services implement platform use cases.

They coordinate domain objects and infrastructure interfaces without embedding framework-specific behavior.

### 6.1 Agent Management Service

Responsibilities:

- Register agents.
- Retrieve agent definitions.
- Validate new versions.
- Publish approved versions.
- Retire agents.
- Manage agent metadata and capabilities.

Primary operations:

```python
register_agent()
get_agent()
list_agents()
validate_agent_definition()
publish_agent_version()
retire_agent()
```

### 6.2 Execution Management Service

Responsibilities:

- Accept execution requests.
- Validate execution inputs.
- Resolve agent and workflow versions.
- Check execution permissions.
- Create execution records.
- Publish execution commands.
- Retrieve execution status.
- Request cancellation.

Primary operations:

```python
submit_execution()
get_execution()
cancel_execution()
list_executions()
```

### 6.3 Workflow Management Service

Responsibilities:

- Register workflow definitions.
- Validate workflow structure.
- Manage workflow versions.
- Resolve agent dependencies.
- Publish approved workflow versions.

### 6.4 Approval Management Service

Responsibilities:

- Create approval requests.
- Associate approvals with exact operations and resources.
- Validate approver authority.
- Record approval or rejection.
- Enforce approval expiration.
- Invalidate approvals when relevant execution context changes.

Approval must bind to the specific action, resource, version, and relevant execution context.

### 6.5 Policy Management Service

Responsibilities:

- Create and update policies.
- Manage policy versions.
- Validate policy changes.
- Activate and deactivate policies.
- Maintain policy change history.

Policy administration must be separated from policy enforcement.

## 7. Agent Harness Core components

The Agent Harness Core is the central execution foundation.

It contains framework-independent components and contracts.

### 7.1 Agent Registry

Responsibilities:

- Locate registered agents.
- Resolve agent versions.
- Retrieve agent metadata.
- Validate agent lifecycle state.
- Resolve agent capabilities.

It should not execute agents or connect directly to external systems.

### 7.2 Agent Definition Loader

Responsibilities:

- Load Markdown agent definitions.
- Parse YAML frontmatter.
- Validate required fields.
- Validate definition version.
- Resolve references to tools and models.
- Produce a normalized internal representation.

The loader must reject malformed or unsupported definitions.

Example normalized definition:

```python
class AgentDefinition:
    name: str
    version: str
    description: str
    instructions: str
    model_config: dict
    tools: list[str]
    execution_limits: dict
    input_schema: dict
    output_schema: dict
```

The internal representation should be independent of the original Markdown format.

### 7.3 Agent Runtime

Responsibilities:

- Initialize agent execution.
- Resolve model configuration.
- Build execution context.
- Invoke the selected framework adapter.
- Coordinate model and tool interactions.
- Enforce execution limits.
- Validate output.
- Produce execution results.

The runtime must not contain direct LangGraph-specific logic.

### 7.4 Workflow Orchestrator

Responsibilities:

- Execute workflow definitions.
- Manage workflow transitions.
- Coordinate agent invocations.
- Support conditional routing.
- Handle parallel tasks.
- Coordinate retries and recovery.
- Manage approval checkpoints.

The orchestrator owns workflow-level execution coordination, while the agent runtime owns individual agent execution.

### 7.5 Context Manager

Responsibilities:

- Build agent execution context.
- Resolve authorized inputs.
- Provide relevant workflow state.
- Manage references to artifacts.
- Apply context size limits.
- Apply data classification and redaction rules.

Separate the following concepts:

- Agent context.
- Workflow state.
- Execution state.
- Memory.
- Artifacts.

These concepts must not be collapsed into one unstructured context object.

### 7.6 Tool Registry

Responsibilities:

- Register available tools.
- Maintain tool metadata.
- Resolve tool definitions.
- Associate tools with connectors.
- Define input and output schemas.
- Track tool versions and lifecycle.

The registry describes available capabilities. It does not independently authorize tool execution.

### 7.7 Tool Execution Gateway

Responsibilities:

- Receive tool execution requests.
- Resolve registered tool definitions.
- Validate arguments.
- Verify the agent's permissions.
- Evaluate policy and risk.
- Obtain approval when required.
- Invoke the authorized integration.
- Validate and sanitize results.
- Emit audit and telemetry events.

This component is a mandatory enforcement boundary.

### 7.8 Execution Limits Manager

Responsibilities:

- Enforce maximum iterations.
- Enforce tool-call limits.
- Enforce execution timeouts.
- Enforce token budgets.
- Enforce workflow cost limits.
- Enforce concurrency limits.
- Support cancellation.

Limits must be checked during execution, not only when the workflow starts.

### 7.9 Lifecycle Hooks

Responsibilities:

- Expose controlled lifecycle extension points.
- Allow instrumentation and custom execution behavior.
- Support execution notifications and metrics.

Recommended hooks:

```text
before_agent
after_agent
before_llm
after_llm
before_tool
after_tool
on_error
on_complete
```

Hooks must not be treated as a security enforcement mechanism. Authorization must remain mandatory at protected operation boundaries.

## 8. Framework adapter components

### 8.1 Framework Adapter Interface

The Core defines framework-independent contracts.

Example:

```python
from typing import Protocol

class AgentExecutor(Protocol):
    async def execute(
        self,
        definition: "AgentDefinition",
        context: "ExecutionContext",
    ) -> "ExecutionResult":
        ...


class WorkflowEngine(Protocol):
    async def start(
        self,
        workflow_id: str,
        input_data: dict,
    ) -> "WorkflowExecution":
        ...

    async def resume(
        self,
        execution_id: str,
    ) -> "WorkflowExecution":
        ...

    async def cancel(
        self,
        execution_id: str,
    ) -> None:
        ...
```

These are conceptual contracts. Their final signatures should be established during implementation.

### 8.2 LangGraph Adapter

Initial framework implementation.

Responsibilities:

- Translate normalized agent definitions into LangGraph-compatible execution structures.
- Execute agent graphs.
- Map framework events into platform execution events.
- Integrate framework checkpointing.
- Translate framework errors into platform errors.
- Preserve execution metadata.

### 8.3 Future Framework Adapters

Future adapters may include Microsoft Agent Framework or other supported execution engines.

The Core must not depend on any specific adapter being present.

Framework-specific checkpoint formats must remain isolated and versioned.

## 9. Governance components

Governance is a cross-cutting platform capability.

### 9.1 Authorization Service

Responsibilities:

- Evaluate user and workload permissions.
- Evaluate agent capabilities.
- Apply RBAC and ABAC rules.
- Enforce tenant and resource boundaries.
- Provide authorization decisions.

### 9.2 Policy Engine

Responsibilities:

- Evaluate policy conditions.
- Apply policy versions.
- Return allow, deny, or approval-required decisions.
- Provide structured decision metadata.

### 9.3 Guardrails

Responsibilities:

- Validate input and output.
- Detect suspicious instructions.
- Enforce agent boundaries.
- Validate tool requests.
- Protect sensitive information.
- Enforce execution constraints.

### 9.4 Audit Service

Responsibilities:

- Record security-sensitive operations.
- Record authorization decisions.
- Record policy changes.
- Record human approvals.
- Associate events with execution identifiers.
- Support protected audit retrieval.

Audit records should be protected against unauthorized modification.

## 10. Integration components

The Integration Layer is implemented independently of the Agent Harness Core.

Recommended logical components:

```text
integration/
├── api/
├── application/
│   ├── integration_service.py
│   └── connector_manager.py
├── domain/
│   ├── connector.py
│   ├── connector_capability.py
│   └── integration_operation.py
├── connectors/
│   ├── github/
│   ├── gitlab/
│   ├── databases/
│   ├── jira/
│   └── sharepoint/
├── mcp/
├── credentials/
├── policies/
└── infrastructure/
```

The Core interacts with this layer through explicit integration contracts.

It must not import connector implementations directly.

## 11. Cross-cutting components

### 11.1 Observability

Responsibilities:

- Distributed tracing.
- Structured logging.
- Metrics collection.
- Execution event correlation.
- Error reporting.
- Performance monitoring.

### 11.2 FinOps and Usage Metering

Responsibilities:

- Collect token usage.
- Record model and provider usage.
- Measure execution resource consumption.
- Calculate estimated costs.
- Attribute costs to tenants, projects, agents, and workflows.
- Enforce execution budgets.

Usage events should be correlated with execution traces.

### 11.3 Evaluation

Responsibilities:

- Run agent evaluation datasets.
- Measure quality and reliability.
- Detect regressions.
- Compare candidate versions.
- Produce improvement recommendations.
- Enforce evaluation gates before release.

Evaluation jobs should run in isolated workers and test environments.

## 12. Dependency rules

The following rules are mandatory.

1. Domain modules must not depend on FastAPI.
2. Domain modules must not depend on LangGraph.
3. Domain modules must not depend on database implementations.
4. Application services may depend on domain contracts and infrastructure interfaces.
5. Infrastructure adapters implement interfaces defined by appropriate inner layers.
6. API handlers depend on application services, not database repositories directly.
7. Agent Runtime accesses tools through the Tool Execution Gateway.
8. The Core must not import enterprise connector implementations.
9. Framework-specific behavior must remain inside framework adapters.
10. Governance decisions must be enforced at protected operation boundaries.
11. Cross-domain communication must use explicit contracts.
12. Shared utility modules must not become a place for unrelated business logic.

### 12.1 Dependency direction

```mermaid
flowchart TB
    API["API Layer"]
    APP["Application Layer"]
    DOMAIN["Domain Layer"]
    PORTS["Domain / Application Ports"]
    INFRA["Infrastructure Implementations"]
    EXT["External Systems and Frameworks"]

    API --> APP
    APP --> DOMAIN
    APP --> PORTS
    INFRA --> PORTS
    INFRA --> EXT
```

Infrastructure implementations depend on interfaces defined by inner layers. The domain must not depend on infrastructure details.

## 13. Suggested backend package structure

The following is a proposed structure for the initial Python backend.

```text
backend/
└── src/
    └── agent_harness/
        ├── api/
        │   ├── routes/
        │   ├── middleware/
        │   ├── schemas/
        │   └── dependencies/
        │
        ├── application/
        │   ├── agents/
        │   ├── workflows/
        │   ├── executions/
        │   ├── approvals/
        │   └── policies/
        │
        ├── core/
        │   ├── registry/
        │   ├── definitions/
        │   ├── runtime/
        │   ├── orchestration/
        │   ├── context/
        │   ├── tools/
        │   ├── limits/
        │   └── hooks/
        │
        ├── domain/
        │   ├── agents/
        │   ├── workflows/
        │   ├── executions/
        │   ├── tools/
        │   └── shared/
        │
        ├── governance/
        │   ├── authorization/
        │   ├── policies/
        │   ├── guardrails/
        │   ├── approvals/
        │   └── audit/
        │
        ├── integrations/
        │   ├── contracts/
        │   ├── connectors/
        │   ├── mcp/
        │   └── credentials/
        │
        ├── adapters/
        │   ├── frameworks/
        │   │   └── langgraph/
        │   ├── llm/
        │   ├── messaging/
        │   ├── persistence/
        │   └── telemetry/
        │
        ├── evaluation/
        ├── finops/
        ├── observability/
        ├── infrastructure/
        └── main.py
```

This structure is a starting point. It should be refined as domain boundaries and implementation requirements become clearer.

Avoid creating empty packages solely to match the proposed structure.

## 14. Component interaction example: tool execution

The following sequence illustrates the security enforcement path.

```mermaid
sequenceDiagram
    autonumber
    participant R as Agent Runtime
    participant G as Tool Execution Gateway
    participant T as Tool Registry
    participant A as Authorization Service
    participant P as Policy Engine
    participant H as Approval Service
    participant I as Integration Layer
    participant AUD as Audit Service

    R->>G: Request tool execution
    G->>T: Resolve tool definition
    T-->>G: Tool metadata and schema
    G->>G: Validate arguments
    G->>A: Authorize agent and operation
    A-->>G: Authorization result
    G->>P: Evaluate operation policy
    P-->>G: Policy decision

    alt Approval required
        G->>H: Create approval request
        H-->>G: Pending approval
        Note over G,R: Execution pauses until approval is resolved
    else Operation permitted
        G->>I: Execute authorized operation
        I-->>G: Operation result
    end

    G->>AUD: Record operation and decision
    G-->>R: Validated result or controlled denial
```

Approval handling must be durable. A worker must not wait indefinitely in memory for a human response.

## 15. Component testing strategy

Each component must be tested at the appropriate level.

| Test level | Scope | Example |
|---|---|---|
| Unit | Domain and application logic | Agent definition validation |
| Contract | Interfaces and adapters | Framework adapter contract |
| Integration | Infrastructure connections | PostgreSQL repository |
| Security | Authorization and guardrails | Unauthorized tool execution |
| Component | Module interactions | Runtime with mocked LLM gateway |
| End-to-end | Complete platform flow | Submit and execute a workflow |
| Resilience | Failure recovery | Worker crash and recovery |

Framework adapters must pass the same shared contract test suite.

Security tests must include negative cases, such as denied permissions, invalid tenant context, expired approvals, and malformed tool arguments.

## 16. Architecture validation criteria

The component architecture is considered valid when:

- Core modules can be tested without starting external infrastructure.
- The Agent Harness Core has no direct dependency on LangGraph.
- A second framework adapter can be implemented without changing domain contracts.
- All tool execution uses the same security enforcement path.
- Agent definitions can be validated independently of execution.
- Application services can be tested independently of HTTP handlers.
- Infrastructure implementations can be replaced through explicit interfaces.
- Worker recovery does not rely on in-memory process state.
- Observability can correlate operations across components.
- Cross-tenant access is rejected at all relevant boundaries.

## 17. Related documents

- `docs/00-overview/architecture-overview.md`
- `docs/00-overview/architecture-principles.md`
- `docs/00-overview/architecture-decision-records.md`
- `docs/02-architecture/container-architecture.md`
- `docs/00-overview/functional-requirements.md`
- `docs/00-overview/non-functional-requirements.md`
- `docs/00-overview/stakeholders-and-user-roles.md`

## 18. Conclusion

The component architecture establishes a modular internal design for the Agent Harness platform.

The Agent Harness Core owns agent execution and workflow coordination, while governance controls, infrastructure adapters, and enterprise integrations provide supporting capabilities through explicit contracts.

This separation enables framework evolution, controlled enterprise integration, independent testing, and future distributed deployment without compromising security or maintainability.
