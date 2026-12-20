# Foundry — Architecture Overview

**Document:** Architecture Overview  
**Product:** Foundry — Agent Execution Platform  
**Version:** 1.0  
**Status:** Proposed Architecture Baseline  
**Architecture Style:** Modular, configuration-driven, extensible Python framework  
**Primary Language:** Python  
**Package Manager:** uv

---

## 1. Purpose

This document describes the high-level architecture of Foundry, including its main components, responsibilities, interactions, integration boundaries and architectural principles.

It establishes a common architectural reference for development, testing, security reviews and future evolution.

The document is intended for:

- Software architects.
- Backend developers.
- AI engineers.
- Platform engineers.
- Security engineers.
- Technical stakeholders.

## 2. Architecture Vision

Foundry is a reusable, secure and extensible Agent Execution Platform that provides a standardized environment for defining, executing, orchestrating and governing AI agents.

The platform separates agent definitions from execution infrastructure.

Agent behavior is primarily defined through Markdown and YAML configuration, while Foundry provides the runtime, orchestration, integrations, security, governance and operational capabilities.

### 2.1 Core architectural principle

**Define agents through configuration. Execute agents through a governed runtime.**

### 2.2 Architectural objectives

The architecture must:

1. Support declarative agent definitions.
2. Provide a generic and reusable agent runtime.
3. Support multiple LLM providers.
4. Support multi-agent workflows.
5. Integrate internal tools and external MCP servers.
6. Enforce centralized authorization and security policies.
7. Manage execution context and workflow state.
8. Provide lifecycle hooks and middleware.
9. Support observability, auditing and cost tracking.
10. Remain independent of specific business domains and orchestration implementations.

## 3. Architecture Principles

| Principle | Description |
|---|---|
| Separation of concerns | Runtime, orchestration, security and integrations have distinct responsibilities. |
| Configuration-driven agents | Agent behavior is defined independently of runtime code. |
| Generic execution | A shared runtime executes different agent definitions. |
| Provider independence | LLM providers are accessed through adapters. |
| Orchestration independence | Workflow engines are accessed through a Foundry-owned interface. |
| Centralized governance | Authorization is enforced outside agent instructions. |
| Least privilege | Agents receive only the permissions required for their responsibilities. |
| Explicit state management | Execution state and persistent memory are separate concerns. |
| Observable execution | Agent and workflow executions are traceable. |
| Extensibility | New agents, providers and integrations can be introduced without rewriting the core. |
| Controlled autonomy | Sensitive actions require appropriate authorization and approval. |

## 4. Architecture Context

Foundry acts as an execution platform between consuming applications, AI agents, LLM providers and enterprise systems.

### 4.1 System context diagram

```mermaid
flowchart TB
    USER["Users / Developers"]
    APP["Consuming Applications"]

    FOUNDRY["Foundry Agent Execution Platform"]

    LLM["LLM Providers<br/>OpenAI / Anthropic / Azure OpenAI"]

    MCP["External MCP Servers"]
    TOOLS["Internal Tools"]

    DB["PostgreSQL"]
    CACHE["Redis (Optional)"]
    OBS["Observability Platform"]

    USER --> APP
    APP --> FOUNDRY

    FOUNDRY --> LLM
    FOUNDRY --> MCP
    FOUNDRY --> TOOLS

    FOUNDRY --> DB
    FOUNDRY --> CACHE
    FOUNDRY --> OBS

    MCP --> EXT["Enterprise Systems<br/>GitHub / Jira / Databases / Cloud"]
```

### 4.2 External actors and systems

| Actor / System | Responsibility |
|---|---|
| Consuming applications | Submit requests and consume execution results. |
| Users | Initiate and interact with agent executions. |
| LLM providers | Provide language model inference and tool-calling capabilities. |
| MCP servers | Expose external tools, resources and prompts. |
| Enterprise systems | Provide business data and operational capabilities. |
| PostgreSQL | Store persistent execution and configuration data. |
| Redis | Optional caching and coordination. |
| Observability platform | Collect logs, metrics and traces. |

Foundry does not replace enterprise systems or own the organization's identity provider.

## 5. Logical Architecture

Foundry is organized into modular architectural layers.

### 5.1 Logical architecture diagram

```mermaid
flowchart TB
    subgraph CONSUMERS["Consumption Layer"]
        API["Application API"]
        CLIENT["Python SDK / Client"]
    end

    subgraph PLATFORM["Foundry Platform"]
        subgraph MANAGEMENT["Definition Management"]
            LOADER["Agent Loader"]
            VALIDATOR["Definition Validator"]
            REGISTRY["Agent Registry"]
        end

        subgraph EXECUTION["Execution Layer"]
            RUNTIME["Generic Agent Runtime"]
            CONTEXT["Context Manager"]
            HOOKS["Hooks & Middleware"]
        end

        subgraph ORCHESTRATION["Orchestration Layer"]
            CONTRACT["Orchestration Interface"]
            LG["LangGraph Adapter"]
        end

        subgraph CAPABILITIES["Capability Layer"]
            LLM["LLM Provider Manager"]
            TOOL["Tool Registry & Executor"]
            MCP["MCP Client Manager"]
        end

        subgraph GOVERNANCE["Governance Layer"]
            IDENTITY["Identity Integration"]
            POLICY["Authorization & Policy Engine"]
            AUDIT["Audit Service"]
        end

        subgraph OPERATIONS["Operational Layer"]
            OBS["Observability"]
            COST["Usage & Cost Tracking"]
        end
    end

    subgraph INFRA["Infrastructure Layer"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        PROVIDERS["LLM Providers"]
        SERVERS["MCP Servers"]
        ENTERPRISE["Enterprise Systems"]
    end

    API --> RUNTIME
    CLIENT --> RUNTIME

    LOADER --> VALIDATOR
    VALIDATOR --> REGISTRY
    REGISTRY --> RUNTIME

    RUNTIME --> CONTEXT
    RUNTIME --> HOOKS
    RUNTIME --> CONTRACT

    CONTRACT --> LG

    RUNTIME --> LLM
    RUNTIME --> TOOL

    TOOL --> POLICY
    TOOL --> MCP
    MCP --> SERVERS
    SERVERS --> ENTERPRISE

    LLM --> PROVIDERS

    IDENTITY --> POLICY
    POLICY --> AUDIT

    RUNTIME --> OBS
    LG --> OBS
    TOOL --> OBS
    LLM --> COST

    CONTEXT --> DB
    LG --> DB
    CONTEXT --> REDIS
```

The diagram describes logical responsibilities, not mandatory deployment boundaries. Modules may initially run in the same Python process.

## 6. Architectural Components

### 6.1 Definition Management

Responsible for managing declarative agent definitions.

Components:

- Agent Loader.
- Definition Validator.
- Agent Registry.
- Version Resolver.

Responsibilities:

- Load Markdown and YAML definitions.
- Validate metadata and configuration.
- Resolve model and tool references.
- Register and discover agents.
- Manage agent versions.
- Prevent invalid or duplicate registrations.

Agent definitions must not contain executable Python code.

### 6.2 Agent Runtime

The Agent Runtime is responsible for executing individual agents.

Responsibilities:

- Initialize execution context.
- Resolve the agent definition.
- Resolve model configuration.
- Construct LLM requests.
- Process model responses.
- Manage tool-calling loops.
- Enforce execution limits.
- Handle cancellation and failures.
- Validate structured output.
- Return normalized execution results.

The runtime must remain independent of domain-specific business logic.

### 6.3 Orchestration Engine

Responsible for coordinating multiple agents.

Foundry defines its own orchestration interface and initially implements it using LangGraph.

Supported workflow patterns:

- Sequential execution.
- Parallel execution.
- Conditional routing.
- Agent handoff.
- Supervisor and worker.
- Iterative execution.
- Human-in-the-loop approval.

LangGraph-specific functionality must remain behind the adapter.

Foundry should reuse LangGraph capabilities such as checkpointing, interrupts and workflow execution instead of recreating them.

### 6.4 LLM Provider Manager

Provides a unified interface to different LLM providers.

Initial providers:

- OpenAI.
- Anthropic.
- Azure OpenAI.

Responsibilities:

- Model selection.
- Provider configuration.
- Request and response normalization.
- Tool-call normalization.
- Timeout management.
- Error handling.
- Token usage tracking.
- Cost estimation.
- Model routing.

Provider-specific functionality must be isolated inside adapters.

### 6.5 Tool Management

Provides centralized registration and execution of tools.

Responsibilities:

- Register internal tools.
- Discover available tools.
- Validate tool schemas.
- Map permissions to agents.
- Validate arguments.
- Execute authorized operations.
- Enforce timeouts.
- Normalize results.
- Record execution events.

Agents must never bypass the Tool Executor to perform governed operations.

### 6.6 MCP Integration

Provides standardized access to external MCP servers.

Responsibilities:

- Manage MCP server connections.
- Discover tools, resources and prompts.
- Invoke MCP tools.
- Validate inputs and outputs.
- Enforce authorization.
- Manage connection failures.
- Record MCP activity.

MCP servers remain independent services. Foundry acts as the MCP client/host-side integration layer.

### 6.7 Context and State Management

Manages information required during execution.

Responsibilities:

- Execution context.
- Workflow state.
- Agent-specific context.
- Shared workflow artifacts.
- Conversation history.
- State persistence.
- Context isolation.
- Context size management.

The architecture distinguishes:

**Execution state:** Short-lived information required to execute an agent or workflow.

**Workflow state:** Information required to resume or continue a multi-agent workflow.

**Persistent memory:** Explicitly retained information across executions, subject to access control and retention policies.

LangGraph checkpointing may be used for workflow persistence, behind a Foundry-owned persistence contract.

### 6.8 Hooks and Middleware

Provides lifecycle extension points.

Supported events:

| Event | Description |
|---|---|
| before_agent | Before agent execution |
| after_agent | After agent execution |
| before_llm | Before model invocation |
| after_llm | After model response |
| before_tool | Before tool execution |
| after_tool | After tool execution |
| on_error | On execution failure |
| on_complete | On workflow completion |

Hooks support extensibility, instrumentation and cross-cutting behavior.

Hooks must not replace mandatory authorization checks.

### 6.9 Security and Governance

Security is enforced independently of agent instructions and orchestration decisions.

Responsibilities:

- Authentication integration.
- Identity propagation.
- Role-based access control.
- Agent permissions.
- Tool-level authorization.
- MCP authorization.
- Tenant isolation.
- Secrets management.
- Input and output validation.
- Prompt-injection defenses.
- Sensitive data handling.
- Human approval.
- Security audit events.

**Security principle: An agent may request an action, but it cannot authorize its own action.**

### 6.10 Observability

Provides visibility into agent and workflow execution.

Responsibilities:

- Structured logging.
- Distributed tracing.
- Execution metrics.
- Agent execution history.
- Tool invocation history.
- LLM latency.
- Token consumption.
- Cost tracking.
- Error and retry tracking.
- Workflow status.

The platform should support OpenTelemetry-compatible instrumentation.

Sensitive prompts, credentials and personal data must not be exposed in logs by default.

## 7. Agent Definition Architecture

Agents are defined using Markdown files with YAML frontmatter.

Example:

```markdown
---
name: architecture-reviewer
version: "1.0"
description: Reviews software architectures.
model: default
tools:
  - read_repository
  - search_documentation
max_iterations: 10
---

# Role

You are a senior software architect.

# Responsibilities

- Analyze architecture decisions.
- Identify architectural risks.
- Evaluate scalability and security.
- Produce structured recommendations.

# Constraints

- Do not modify source code.
- Reference evidence for findings.
- Escalate critical uncertainties.
```

### 7.1 Definition execution flow

```mermaid
flowchart TD
    A["Markdown Agent Definition"]
    B["Agent Loader"]
    C["Definition Validator"]
    D["Agent Registry"]
    E["Runtime"]
    F["LLM Provider"]
    G["Tool Registry"]
    H["Execution Result"]

    A --> B --> C --> D --> E
    E --> F
    E --> G
    F --> E
    G --> E
    E --> H
```

A new agent should be introduced primarily through configuration rather than a new runtime implementation.

## 8. Agent Execution Lifecycle

A standard execution follows this lifecycle:

1. Receive execution request.
2. Authenticate the caller or establish trusted service identity.
3. Validate the request.
4. Resolve agent definition.
5. Check execution permissions.
6. Initialize execution context.
7. Resolve model and tools.
8. Invoke the LLM.
9. Process model response.
10. Validate and authorize requested tool calls.
11. Execute tools.
12. Return tool results to the agent.
13. Continue until completion or execution limits.
14. Validate final output.
15. Persist applicable execution state.
16. Record audit and observability events.
17. Return execution result.

### 8.1 Execution sequence diagram

```mermaid
sequenceDiagram
    participant App as Application
    participant API as Foundry API
    participant Reg as Agent Registry
    participant Sec as Policy Engine
    participant RT as Agent Runtime
    participant LLM as LLM Provider
    participant Tool as Tool Executor
    participant DB as Persistence

    App->>API: Execute agent request
    API->>Sec: Validate caller identity
    Sec-->>API: Authorization result

    API->>Reg: Resolve agent
    Reg-->>API: Agent definition

    API->>RT: Execute agent
    RT->>Sec: Check agent execution permission
    Sec-->>RT: Permission result

    RT->>LLM: Send model request
    LLM-->>RT: Response / Tool request

    opt Tool execution requested
        RT->>Sec: Authorize tool operation
        Sec-->>RT: Authorization result
        RT->>Tool: Execute authorized tool
        Tool-->>RT: Tool result
        RT->>LLM: Continue execution
        LLM-->>RT: Final response
    end

    RT->>DB: Persist execution state
    RT-->>API: Execution result
    API-->>App: Return result
```

## 9. Data Architecture

Foundry uses PostgreSQL as its primary persistence technology.

Potential data entities:

- AgentDefinition.
- AgentVersion.
- WorkflowDefinition.
- WorkflowExecution.
- AgentExecution.
- ExecutionEvent.
- ToolInvocation.
- ModelInvocation.
- ApprovalRequest.
- Tenant.
- AuditEvent.

### 9.1 Persistence responsibilities

| Data | Storage |
|---|---|
| Agent definitions | Version-controlled files initially |
| Agent metadata | PostgreSQL when registry persistence is required |
| Workflow state | LangGraph checkpointing with a PostgreSQL-backed implementation |
| Execution history | PostgreSQL |
| Audit records | PostgreSQL or dedicated audit storage |
| Secrets | External secrets manager |
| Temporary cache | Redis, when required |

Database design and retention policies will be documented separately.

## 10. Integration Architecture

### 10.1 LLM integration

Foundry uses provider adapters to isolate provider-specific APIs.

```text
LLM Provider Interface
       |
       +-- OpenAI Adapter
       |
       +-- Anthropic Adapter
       |
       +-- Azure OpenAI Adapter
```

### 10.2 MCP integration

```text
Agent Runtime
      |
      v
Tool Registry
      |
      v
Tool Executor
      |
      v
MCP Client Manager
      |
      +-- GitHub MCP Server
      +-- Jira MCP Server
      +-- Database MCP Server
      +-- Custom Enterprise MCP Server
```

MCP provides interoperability, but authorization remains a Foundry responsibility.

### 10.3 Application integration

Applications can interact with Foundry through:

- Python interfaces for embedded use.
- FastAPI endpoints for service-based integration.
- Future SDKs for other programming languages.

The core runtime must not depend on HTTP request objects or web framework lifecycle behavior.

## 11. Security Architecture

Security is implemented as a cross-cutting capability.

### 11.1 Trust boundaries

The architecture distinguishes:

1. Application and user boundary.
2. Foundry execution boundary.
3. LLM provider boundary.
4. Tool and MCP integration boundary.
5. Enterprise data boundary.

### 11.2 Security controls

| Area | Control |
|---|---|
| Authentication | Integration with enterprise identity |
| Authorization | Central policy enforcement |
| Tool execution | Explicit allowlists and permissions |
| MCP | Server and tool authorization |
| Secrets | External secrets management |
| Input validation | Schema and policy validation |
| Prompt injection | Untrusted content isolation and validation |
| Sensitive operations | Human approval where required |
| Tenant isolation | Context and data isolation |
| Audit | Traceable security events |
| Logging | Sensitive data redaction |

Security controls must be enforced at the execution boundary and cannot depend solely on prompts, agent instructions or lifecycle hooks.

## 12. Deployment Architecture

Foundry should support progressive deployment models.

### 12.1 Initial deployment

A modular monolith:

- One Python application.
- Modular internal components.
- One PostgreSQL database.
- Optional Redis.
- External LLM and MCP services.

### 12.2 Production deployment

A scalable deployment may introduce:

- API instances.
- Background execution workers.
- PostgreSQL managed database.
- Redis where required.
- External secrets manager.
- OpenTelemetry collector.
- Monitoring and alerting.
- Container orchestration.

### 12.3 Deployment diagram

```mermaid
flowchart TB
    USER["Applications / Users"]

    subgraph PLATFORM["Foundry Deployment"]
        API["Foundry API"]
        WORKER["Execution Workers"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        OTEL["OpenTelemetry Collector"]
    end

    LLM["External LLM Providers"]
    MCP["External MCP Servers"]
    OBS["Monitoring Platform"]

    USER --> API
    API --> WORKER
    WORKER --> LLM
    WORKER --> MCP
    API --> DB
    WORKER --> DB
    API --> REDIS
    WORKER --> REDIS
    API --> OTEL
    WORKER --> OTEL
    OTEL --> OBS
```

The deployment topology will evolve based on workload, security requirements and operational needs.

## 13. Reliability and Scalability

The architecture must support:

- Asynchronous execution.
- Bounded retries.
- Timeouts and cancellation.
- Idempotency for applicable operations.
- Workflow checkpointing.
- Recovery from interrupted workflows.
- Controlled failure propagation.
- Provider outage handling.
- MCP connection recovery.
- Concurrent executions.
- Horizontally scalable workers.

Long-running workflows must not rely on in-memory process state alone.

Externalized persistence is required for reliable recovery.

## 14. Technology Stack

| Concern | Technology |
|---|---|
| Programming language | Python |
| Package management | uv |
| API | FastAPI |
| Data validation | Pydantic |
| Workflow orchestration | LangGraph |
| LLM integration | Provider adapters |
| MCP client | Official MCP SDK |
| MCP server | FastMCP where appropriate |
| Persistence | PostgreSQL |
| Cache / coordination | Redis, when required |
| Observability | OpenTelemetry |
| Testing | pytest / pytest-asyncio |
| Containers | Docker |
| Production orchestration | Kubernetes or managed container platform |

## 15. Architectural Decisions

The initial architecture establishes the following decisions:

| ID | Decision |
|---|---|
| ADR-001 | LangGraph is used behind a Foundry-owned orchestration abstraction. |
| ADR-002 | Agent definitions use Markdown and YAML. |
| ADR-003 | A generic Python runtime executes agents. |
| ADR-004 | LLM providers are accessed through adapters. |
| ADR-005 | Tool execution is centralized through a Tool Registry and Executor. |
| ADR-006 | External integrations use MCP where appropriate. |
| ADR-007 | Security and authorization are enforced centrally. |
| ADR-008 | PostgreSQL is the primary persistence technology. |
| ADR-009 | Observability uses OpenTelemetry-compatible instrumentation. |
| ADR-010 | The initial deployment follows a modular monolith architecture. |

These decisions remain subject to validation through implementation spikes and formal ADR approval.

## 16. Architecture Evolution

Foundry will evolve incrementally.

### Phase 1 — Core Runtime

- Agent definitions.
- Agent registry.
- Generic runtime.
- One LLM provider.
- Internal tool execution.

### Phase 2 — Orchestration

- LangGraph adapter.
- Multi-agent workflows.
- Workflow persistence.
- Conditional and parallel execution.

### Phase 3 — Integrations and Governance

- MCP client manager.
- Central authorization.
- Policy enforcement.
- Human approval.
- Audit trail.

### Phase 4 — Enterprise Readiness

- Multiple LLM providers.
- Multi-tenancy.
- Advanced observability.
- Reliability and recovery.
- Production deployment.
- Evaluation framework.

## 17. Out of Scope

Foundry is not intended to:

- Replace enterprise identity providers.
- Replace GitHub, Jira or other enterprise systems.
- Provide unrestricted autonomous execution.
- Implement every external integration internally.
- Own business-domain-specific agent instructions.
- Replace all workflow engines.
- Make business decisions without appropriate controls.

These capabilities belong to consuming applications, enterprise systems or specialized integration services.

## 18. Architecture Success Criteria

The architecture is successful when:

1. New agents can be introduced without creating dedicated runtime classes.
2. Different agents can share the same execution infrastructure.
3. Agents can execute authorized tools.
4. MCP integrations can be introduced without changing agent runtime internals.
5. Multiple agents can collaborate through orchestrated workflows.
6. Workflow state can be persisted and recovered.
7. Security policies are enforced independently of agent instructions.
8. Execution can be traced from request to model and tool invocation.
9. New LLM providers can be integrated through adapters.
10. The platform can support different business domains without domain-specific changes to the core runtime.

---

**Final architectural positioning**

Foundry is the governed execution foundation for reusable AI agents and multi-agent applications.

It owns agent definitions, runtime execution, security, integrations and operational governance, while delegating workflow orchestration to LangGraph through a replaceable adapter.
