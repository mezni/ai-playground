# Container Architecture

## 1. Purpose

This document describes the container-level architecture of the Agent Harness platform. It identifies the principal applications, services, infrastructure components, their responsibilities, and the communication mechanisms between them.

It establishes the technical boundaries needed to build, deploy, secure, scale, and operate the platform.

The architecture follows these principles:

- Separate the Control Plane from the Execution Plane.
- Keep the Agent Harness Core independent of specific agent frameworks.
- Execute long-running workflows asynchronously.
- Isolate enterprise integrations behind a controlled Integration Layer.
- Enforce security and governance at execution boundaries.
- Externalize durable state and execution artifacts.
- Scale API services, execution workers, and integration workers independently.
- Instrument all significant operations for observability and auditability.

## 2. Scope

This document covers:

- Frontend application.
- Control Plane API.
- Agent Harness Core.
- Agent and workflow execution services.
- Integration Layer.
- LLM Gateway.
- Persistence and messaging infrastructure.
- Identity, security, and secrets dependencies.
- Observability infrastructure.
- External enterprise systems and AI providers.
- Deployment and scaling considerations.

Detailed component-level design, API specifications, database schemas, and infrastructure provisioning are covered in their respective architecture documents.

## 3. Architecture overview

The platform is organized into three logical areas:

1. **Control Plane:** Manages platform configuration, users, agents, workflows, policies, and execution requests.
2. **Execution Plane:** Runs agents and workflows, processes tool calls, and coordinates asynchronous activities.
3. **Shared Infrastructure:** Provides persistence, messaging, caching, secrets, observability, and model access.

The Enterprise Integration Layer provides a controlled boundary between the platform and external enterprise systems.

## 4. Container architecture diagram

```mermaid
flowchart TB
    USER["Platform Users"]
    ADMIN["Platform Administrators"]

    subgraph PRESENTATION["Presentation Layer"]
        FE["Web Application<br/>React + TypeScript"]
    end

    subgraph CONTROL["Control Plane"]
        API["Control Plane API<br/>FastAPI"]
        IAM["Identity & Access<br/>Authorization"]
        CATALOG["Agent & Workflow<br/>Catalog"]
        POLICY["Policy & Governance<br/>Management"]
        ADMINAPI["Administration<br/>& Configuration"]
    end

    subgraph EXECUTION["Execution Plane"]
        CORE["Agent Harness Core"]
        RUNTIME["Agent Runtime"]
        ORCH["Workflow Orchestrator"]
        ADAPTER["Framework Adapter<br/>LangGraph initially"]
        WORKERS["Execution Workers"]
        TOOLS["Tool Execution Gateway"]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        IAPI["Integration API"]
        REGISTRY["Connector Registry"]
        CWORKERS["Integration Workers"]
        CRED["Credential Broker"]
        MCP["MCP Clients / Servers"]
    end

    subgraph AI["AI Access"]
        LLM["LLM Gateway"]
        PROVIDERS["External LLM Providers"]
    end

    subgraph SHARED["Shared Infrastructure"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        BROKER[["Message Broker"]]
        OBJECT[("Object Storage")]
        SECRETS["Secrets Manager"]
        OTEL["OpenTelemetry Collector"]
        TELEMETRY["Telemetry Backends<br/>Traces / Metrics / Logs"]
    end

    subgraph ENTERPRISE["Enterprise Systems"]
        GIT["GitHub / GitLab"]
        DATA["Databases & Data Platforms"]
        BUSINESS["Jira / SharePoint / Power BI"]
        CLOUD["Cloud & Internal Services"]
    end

    IDP["Enterprise Identity Provider<br/>OIDC"]

    USER --> FE
    ADMIN --> FE
    FE --> API

    API --> IAM
    API --> CATALOG
    API --> POLICY
    API --> ADMINAPI

    API --> DB
    API --> BROKER

    BROKER --> WORKERS
    WORKERS --> CORE
    CORE --> RUNTIME
    CORE --> ORCH
    RUNTIME --> ADAPTER
    ORCH --> ADAPTER
    RUNTIME --> TOOLS

    CORE --> DB
    CORE --> REDIS
    CORE --> OBJECT

    TOOLS --> IAPI
    IAPI --> REGISTRY
    IAPI --> CRED
    IAPI --> MCP
    IAPI --> CWORKERS

    CWORKERS --> GIT
    CWORKERS --> DATA
    CWORKERS --> BUSINESS
    CWORKERS --> CLOUD

    RUNTIME --> LLM
    LLM --> PROVIDERS

    CRED --> SECRETS
    API --> IDP

    API -.-> OTEL
    WORKERS -.-> OTEL
    IAPI -.-> OTEL
    LLM -.-> OTEL
    OTEL --> TELEMETRY
```

**Diagram interpretation:** The frontend communicates with the platform through the Control Plane API. Execution requests are submitted asynchronously to workers. Agents access enterprise systems through the Tool Execution Gateway and Integration Layer rather than connecting directly to external systems.

## 5. Container responsibilities

### 5.1 Presentation Layer

#### Web Application

**Technology:** React, TypeScript, Vite.

Responsibilities:

- Provide the platform user interface.
- Manage agent definitions and versions.
- Configure and visualize workflows.
- Submit execution requests.
- Display execution status and events.
- Support human approval workflows.
- Present monitoring, traces, evaluation results, and costs.
- Manage integrations and platform policies.

Communication:

- HTTPS for API requests.
- Server-Sent Events (SSE) for execution event streaming initially.
- WebSocket may be considered if future requirements justify bidirectional real-time communication.

Security constraints:

- Authenticate users through the platform's OIDC integration.
- Never store enterprise integration credentials in the browser.
- Never connect directly to LLM providers or enterprise systems.
- Enforce authorization on the backend; frontend visibility is not a security boundary.

### 5.2 Control Plane

#### Control Plane API

**Technology:** Python and FastAPI.

Responsibilities:

- Expose platform APIs.
- Authenticate and authorize requests.
- Manage agent and workflow lifecycle.
- Accept execution requests.
- Validate request contracts and policies.
- Publish execution commands to the message broker.
- Provide execution status and event access.
- Manage administration and configuration operations.

Example API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/executions` | Submit an execution |
| GET | `/api/v1/executions/{id}` | Retrieve execution status |
| POST | `/api/v1/executions/{id}/cancel` | Request cancellation |
| GET | `/api/v1/executions/{id}/events` | Stream execution events |
| GET | `/api/v1/agents` | List registered agents |
| POST | `/api/v1/agents` | Register an agent |
| GET | `/api/v1/workflows` | List available workflows |

The API must not execute long-running agent workflows inside HTTP request handlers.

#### Identity and Authorization

Responsibilities:

- Integrate with the enterprise Identity Provider.
- Validate OIDC tokens.
- Resolve user identity and tenant context.
- Apply RBAC and ABAC authorization.
- Manage platform roles and permissions.
- Support workload and agent identity.

Identity categories:

- Human identity.
- Agent identity.
- Platform workload identity.
- Connector identity.

Authorization must consider the user, agent, tenant, resource, requested operation, and execution context.

#### Agent and Workflow Catalog

Responsibilities:

- Store agent definitions and metadata.
- Manage agent versions and lifecycle.
- Store workflow definitions.
- Maintain tool and capability references.
- Validate definition structure and contracts.
- Track dependencies between agent and workflow versions.

Agent definitions are declarative Markdown files with YAML frontmatter. They are loaded and interpreted by the runtime; they are not executable code.

#### Policy and Governance Management

Responsibilities:

- Manage security policies.
- Maintain policy versions.
- Configure guardrails and execution limits.
- Define approval requirements.
- Support policy validation and testing.
- Provide audit records of policy changes.

Policy evaluation and enforcement must also occur at the execution boundary. A policy stored in the Control Plane is not sufficient unless the runtime and tool gateway enforce it.

### 5.3 Agent Harness Core

The Agent Harness Core provides the common execution foundation.

It must remain independent of the underlying agent framework.

#### Agent Runtime

Responsibilities:

- Load and validate agent definitions.
- Build execution context.
- Resolve the selected model configuration.
- Expose authorized tools.
- Manage the agent execution lifecycle.
- Execute the model/tool interaction loop through the selected adapter.
- Enforce execution limits.
- Validate structured outputs.
- Handle errors and termination.

#### Workflow Orchestrator

Responsibilities:

- Coordinate multiple agent executions.
- Manage workflow state transitions.
- Support sequential and parallel execution.
- Handle conditional routing and delegation.
- Coordinate retries and recovery.
- Manage human approval checkpoints.
- Persist workflow progress.

The orchestrator must not assume that a workflow completes within a single worker process.

#### Framework Adapter

Initial implementation:

- LangGraph adapter.

Future option:

- Microsoft Agent Framework adapter.

The adapter isolates framework-specific APIs and execution details.

The Core should expose stable contracts such as:

- `AgentExecutor`
- `WorkflowEngine`
- `ExecutionContext`
- `ToolInvoker`
- `ExecutionResult`

Framework-specific implementations must not leak into domain contracts.

#### Tool Execution Gateway

Responsibilities:

- Resolve registered tools.
- Validate tool arguments.
- Verify agent permissions.
- Apply authorization policies.
- Evaluate operation risk.
- Request human approval when necessary.
- Execute authorized tool operations through the Integration Layer.
- Validate and sanitize tool results.
- Record audit and execution events.

All agent tool calls must pass through this gateway.

MCP is a tool interoperability protocol, not an authorization boundary.

### 5.4 Execution Workers

Responsibilities:

- Consume execution messages.
- Initialize agent or workflow execution.
- Invoke the Agent Harness Core.
- Maintain execution context.
- Persist checkpoints and state.
- Publish execution events.
- Handle retries and failures.
- Support cancellation and timeouts.

Workers should be stateless with respect to durable business execution state. Temporary in-memory state is acceptable, but recovery must not depend on a particular worker instance remaining alive.

Execution workers can be scaled horizontally according to queue depth, execution duration, resource consumption, and concurrency limits.

### 5.5 Enterprise Integration Layer

The Integration Layer is a separate architectural boundary that provides controlled access to enterprise systems.

It prevents agent implementations from directly managing external credentials and unrestricted connections.

#### Integration API

Responsibilities:

- Expose controlled integration operations.
- Authenticate incoming platform requests.
- Validate connector and operation permissions.
- Route requests to the appropriate connector.
- Apply rate limits and access policies.
- Return normalized responses.

#### Connector Registry

Responsibilities:

- Register available connectors.
- Store connector metadata and capabilities.
- Define supported operations.
- Maintain connector configuration and versions.
- Associate connectors with authorization requirements.

#### Integration Workers

Responsibilities:

- Execute external API calls.
- Connect to enterprise systems.
- Handle transient failures and retries.
- Apply connector-specific rate limits.
- Normalize external responses.
- Publish integration execution events.

Integration workers should scale independently from agent execution workers.

#### Credential Broker

Responsibilities:

- Retrieve authorized credentials from the enterprise secrets manager.
- Resolve credentials using workload and connector identity.
- Apply credential rotation and expiration rules.
- Prevent credentials from being exposed to agents.
- Support secure authentication to enterprise services.

#### MCP Clients and Servers

MCP components provide standardized access to tools, resources, and prompts.

They can be used to integrate with external MCP servers or expose platform-managed tools.

Security enforcement remains the responsibility of the Integration Layer and Tool Execution Gateway.

### 5.6 LLM Gateway

Responsibilities:

- Provide a unified model-access interface.
- Route requests to approved providers and models.
- Apply model access policies.
- Manage provider credentials.
- Enforce token and request limits.
- Capture usage and cost metadata.
- Support model fallback where explicitly configured.
- Apply provider-specific request normalization.

The Agent Runtime communicates with the LLM Gateway instead of connecting directly to provider APIs.

The gateway must not become a workflow orchestrator.

### 5.7 Shared Infrastructure

#### PostgreSQL

Primary durable relational database.

Responsibilities:

- Users and platform metadata.
- Agent and workflow definitions metadata.
- Execution records and status.
- Workflow state and checkpoints, where supported.
- Approval records.
- Policy metadata and version references.
- Usage and cost records.
- Audit metadata.

The exact persistence model for framework checkpoints must be defined through the workflow-engine design.

#### Redis

Responsibilities:

- Caching.
- Short-lived coordination.
- Rate limiting and transient counters.
- Temporary execution metadata where appropriate.

Redis must not be the only durable store for workflow state or business-critical execution records.

#### Message Broker

Responsibilities:

- Decouple execution submission from execution processing.
- Distribute work across worker instances.
- Support asynchronous execution events and integration tasks.
- Provide controlled retry and dead-letter handling.

The broker implementation remains an open technology decision. RabbitMQ or a managed messaging service are candidates.

Delivery should be treated as at-least-once unless the selected infrastructure provides stronger guarantees. Consumers and tool operations must therefore support idempotency.

#### Object Storage

Responsibilities:

- Store large execution artifacts.
- Store generated documents and reports.
- Store attachments and datasets.
- Store large input/output payloads where appropriate.
- Support artifact retention and lifecycle policies.

PostgreSQL should retain metadata and references rather than large binary payloads.

#### Secrets Manager

Responsibilities:

- Store provider credentials.
- Store connector credentials.
- Manage encryption keys and sensitive configuration.
- Support credential rotation and controlled retrieval.

The selected implementation depends on the customer's enterprise environment.

#### OpenTelemetry Collector and Telemetry Backends

Responsibilities:

- Receive traces, metrics, and logs.
- Process and enrich telemetry.
- Apply filtering and redaction.
- Export telemetry to appropriate backends.
- Support operational monitoring and distributed tracing.

Telemetry must include correlation identifiers connecting API requests, workflow executions, agent invocations, tool calls, and cost records.

## 6. Communication architecture

The platform uses synchronous and asynchronous communication according to the operation.

### 6.1 Synchronous communication

Used for short-lived operations:

- Frontend to Control Plane API.
- Control Plane API to identity and policy services.
- Tool Execution Gateway to Integration API.
- Runtime to LLM Gateway.
- Integration Layer to external APIs when a synchronous response is required.

All synchronous operations must have explicit timeouts and bounded retries.

### 6.2 Asynchronous communication

Used for long-running or independently scalable operations:

- Execution submission.
- Workflow execution.
- Agent invocation.
- Integration jobs.
- Evaluation jobs.
- Background artifact processing.
- Notification delivery.

The message broker decouples request acceptance from actual execution.

### 6.3 Execution sequence

```mermaid
sequenceDiagram
    autonumber

    actor User
    participant UI as Web Application
    participant API as Control Plane API
    participant IAM as IAM / Policy
    participant DB as PostgreSQL
    participant MQ as Message Broker
    participant Worker as Execution Worker
    participant Core as Agent Harness Core
    participant LLM as LLM Gateway
    participant Tool as Tool Execution Gateway
    participant Integration as Integration Layer
    participant System as Enterprise System

    User->>UI: Start agent execution
    UI->>API: POST /executions
    API->>IAM: Authenticate and authorize
    IAM-->>API: Authorization decision

    API->>DB: Create execution record
    API->>MQ: Publish execution command
    API-->>UI: Return execution ID

    MQ->>Worker: Deliver execution command
    Worker->>Core: Start execution
    Core->>LLM: Request model inference
    LLM-->>Core: Model response

    opt Agent requests a tool
        Core->>Tool: Request tool execution
        Tool->>IAM: Evaluate permissions and policies
        IAM-->>Tool: Authorization decision
        Tool->>Integration: Execute authorized operation
        Integration->>System: External API request
        System-->>Integration: Operation result
        Integration-->>Tool: Normalized result
        Tool-->>Core: Validated tool result
    end

    Core-->>Worker: Execution result
    Worker->>DB: Persist final status
    Worker->>MQ: Publish completion event
    UI->>API: Subscribe to execution events
    API-->>UI: Execution updates
    UI-->>User: Display execution result
```

The diagram illustrates the logical interaction sequence. The actual implementation may use separate event subscriptions and persistence operations to support reliable event delivery.

## 7. Control Plane and Execution Plane separation

| Concern | Control Plane | Execution Plane |
|---|---|---|
| User management | Yes | Consumes trusted identity context |
| Agent catalog | Owns management | Loads approved versions |
| Workflow catalog | Owns management | Executes selected versions |
| Policy management | Owns configuration | Enforces decisions |
| Execution submission | Accepts requests | Processes requests |
| Workflow execution | No long-running execution | Yes |
| Tool authorization | Central policy services | Enforced at execution boundary |
| Enterprise connectivity | Configuration and access coordination | Via Integration Layer |
| Execution monitoring | Exposes status | Emits telemetry and events |

This separation improves scalability, security, and operational isolation.

A failure in an execution worker should not prevent administrators from accessing platform configuration or inspecting existing execution records, provided the shared infrastructure remains available.

## 8. Security and trust boundaries

The architecture contains multiple trust boundaries.

### 8.1 User to platform boundary

Controls:

- OIDC authentication.
- Token validation.
- Tenant resolution.
- RBAC and ABAC authorization.
- Session and API security.
- Rate limiting.

### 8.2 Control Plane to Execution Plane boundary

Controls:

- Authenticated workload communication.
- Signed or otherwise integrity-protected execution messages where appropriate.
- Schema validation.
- Tenant context propagation.
- Execution authorization.
- Idempotency keys.
- Message deduplication.

### 8.3 Agent to tool boundary

Controls:

- Tool allowlists.
- Argument validation.
- Least-privilege permissions.
- Policy evaluation.
- Risk classification.
- Human approval for sensitive operations.
- Tool result sanitization.
- Audit records.

### 8.4 Integration Layer to enterprise systems boundary

Controls:

- Connector-specific identities.
- Secrets manager integration.
- Network restrictions.
- Credential rotation.
- API rate limits.
- Resource-level authorization.
- Audit and error handling.

### 8.5 Platform to LLM provider boundary

Controls:

- Approved provider and model registry.
- Credential isolation.
- Data classification checks.
- Request and response controls.
- Usage limits.
- Sensitive data redaction where required.
- Provider-specific retention and processing requirements.

### 8.6 Untrusted content boundary

Content retrieved from repositories, websites, documents, databases, or MCP servers must be treated as untrusted data.

It must never automatically become an instruction that overrides platform policies, agent roles, or system-level security controls.

Prompt-injection detection can provide additional protection but cannot replace restricted tool permissions and execution-time authorization.

## 9. Data ownership and persistence

Each container should have clearly defined data ownership.

| Data | Primary owner | Persistence |
|---|---|---|
| User and tenant metadata | Control Plane | PostgreSQL |
| Agent metadata and versions | Agent Catalog | PostgreSQL and definition storage |
| Workflow metadata | Workflow Catalog | PostgreSQL |
| Execution records | Execution Management | PostgreSQL |
| Workflow checkpoints | Workflow Engine | Durable checkpoint storage |
| Temporary coordination | Execution Infrastructure | Redis |
| Execution artifacts | Artifact Management | Object Storage |
| Connector metadata | Integration Layer | PostgreSQL |
| Credentials | Secrets Manager | Enterprise secrets storage |
| Policy definitions and versions | Governance | PostgreSQL |
| Usage and cost records | FinOps | PostgreSQL or dedicated analytical storage |
| Traces and metrics | Observability | Telemetry backends |
| Audit records | Audit Service | Durable, protected audit storage |

The platform must enforce tenant isolation across all persistence and access paths.

For sensitive audit records, use tamper-evident or immutable storage controls appropriate to compliance requirements.

## 10. Scalability and resilience

### 10.1 Independent scaling

The following components should support independent horizontal scaling:

- Control Plane API instances.
- Agent execution workers.
- Workflow workers.
- Integration workers.
- Evaluation workers.
- LLM Gateway instances.

Scaling decisions should consider queue depth, CPU and memory utilization, execution duration, provider rate limits, and tenant quotas.

### 10.2 Failure handling

| Failure | Expected behavior |
|---|---|
| API instance failure | Load balancer routes requests to healthy instances |
| Worker crash | Execution recovered through durable state and retry policy |
| Broker unavailable | Submission rejected or temporarily buffered only through an explicitly designed mechanism |
| LLM provider unavailable | Controlled retry or approved fallback |
| Integration API unavailable | Bounded retry, circuit breaker, or controlled failure |
| Database unavailable | Stop operations requiring durable state |
| Redis unavailable | Degrade cache-dependent functionality safely |
| Policy service unavailable | Fail closed for protected operations |
| Telemetry backend unavailable | Buffer or retry telemetry delivery without blocking critical execution indefinitely |

### 10.3 Reliability patterns

The platform should implement:

- Explicit operation timeouts.
- Bounded retries with exponential backoff and jitter.
- Circuit breakers.
- Dead-letter queues.
- Idempotent message processing.
- Idempotency keys for external operations.
- Durable workflow checkpoints.
- Execution cancellation.
- Backpressure.
- Tenant-level quotas.
- Graceful worker shutdown.

Retries must not automatically repeat irreversible operations. External writes require idempotency support or explicit reconciliation.

### 10.4 Execution state

A worker restart must not cause the platform to lose the authoritative execution state.

The workflow engine and persistence layer must support:

- Execution status.
- Workflow progress.
- Checkpoint references.
- Retry metadata.
- Cancellation state.
- Execution version.
- Selected framework and adapter version.

A running workflow must not silently switch framework implementations when recovering from a checkpoint created by another engine.

## 11. Deployment architecture

### 11.1 Initial deployment

Start with a modular deployment that preserves logical boundaries without introducing unnecessary operational complexity.

```mermaid
flowchart TB
    LB["Ingress / Reverse Proxy"]

    subgraph APP["Application Deployment"]
        FE["Frontend"]
        API["FastAPI Control Plane"]
        WORKER["Agent Execution Worker"]
        INTEGRATION["Integration Worker"]
        CORE["Harness Core"]
    end

    subgraph DATA["Infrastructure Services"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        MQ[["Message Broker"]]
        OBJ[("Object Storage")]
    end

    subgraph EXTERNAL["External Dependencies"]
        LLM["LLM Gateway / Providers"]
        ENTERPRISE["Enterprise Systems"]
        IDP["Identity Provider"]
        TELEMETRY["Observability Backend"]
    end

    LB --> FE
    LB --> API
    API --> DB
    API --> MQ
    WORKER --> MQ
    WORKER --> CORE
    WORKER --> DB
    WORKER --> REDIS
    WORKER --> OBJ
    WORKER --> LLM
    WORKER --> INTEGRATION
    INTEGRATION --> ENTERPRISE
    API --> IDP
    API --> TELEMETRY
    WORKER --> TELEMETRY
```

Initial deployment characteristics:

- One logical Control Plane API service.
- One execution worker service.
- One integration worker service.
- Modular application code.
- PostgreSQL as the durable database.
- Redis for cache and transient coordination.
- A selected message broker.
- External LLM Gateway or provider abstraction.
- Centralized telemetry collection.

The initial deployment can run in containers using Docker Compose for development and a suitable container platform for production.

Logical separation must be preserved even if multiple modules initially share a deployment.

### 11.2 Future distributed deployment

As demand increases, execution and integration workloads can be deployed independently.

```mermaid
flowchart TB
    LB["Load Balancer"]

    subgraph CONTROL["Control Plane Cluster"]
        API1["API Instance 1"]
        API2["API Instance 2"]
        API3["API Instance N"]
    end

    subgraph QUEUE["Messaging Infrastructure"]
        MQ[["Message Broker Cluster"]]
    end

    subgraph EXEC["Execution Worker Pool"]
        W1["Worker 1"]
        W2["Worker 2"]
        WN["Worker N"]
    end

    subgraph INT["Integration Worker Pool"]
        I1["Integration Worker 1"]
        I2["Integration Worker 2"]
        IN["Integration Worker N"]
    end

    subgraph EVAL["Evaluation Worker Pool"]
        E1["Evaluation Worker 1"]
        EN["Evaluation Worker N"]
    end

    DB[("PostgreSQL Cluster")]
    REDIS[("Redis")]
    OBJ[("Object Storage")]

    LB --> API1
    LB --> API2
    LB --> API3

    API1 --> DB
    API2 --> DB
    API3 --> DB

    API1 --> MQ
    API2 --> MQ
    API3 --> MQ

    MQ --> W1
    MQ --> W2
    MQ --> WN

    MQ --> I1
    MQ --> I2
    MQ --> IN

    MQ --> E1
    MQ --> EN

    W1 --> DB
    W2 --> DB
    WN --> DB

    W1 --> REDIS
    W1 --> OBJ

    I1 --> DB
    E1 --> DB
```

This topology allows different worker pools to scale according to workload characteristics and resource requirements.

Kubernetes can be introduced when operational requirements justify it, such as autoscaling, workload isolation, high availability, or complex deployment management.

## 12. Network and deployment security

The production deployment should use network segmentation.

Recommended logical zones:

1. Public ingress zone.
2. Application services zone.
3. Execution worker zone.
4. Integration connectivity zone.
5. Data services zone.
6. Observability and management zone.

Recommended controls:

- Expose only required ingress endpoints.
- Keep databases, brokers, Redis, and secrets services private.
- Restrict worker egress to approved services.
- Separate integration network access from general agent workers.
- Use TLS for service-to-service communication.
- Use workload identity instead of embedded service credentials.
- Apply network policies and firewall rules.
- Maintain separate development, test, staging, and production environments.
- Use controlled deployment pipelines and immutable container images.

Agents must not receive unrestricted network access.

## 13. Observability

All containers must participate in a common observability model.

The platform should capture:

- API requests and response outcomes.
- Workflow and agent execution lifecycle.
- LLM requests and token usage.
- Tool invocations and results.
- Integration operations.
- Policy decisions.
- Human approvals.
- Retries, failures, and timeouts.
- Execution duration and resource usage.
- Cost and usage attribution.

Use OpenTelemetry as the instrumentation standard.

Each execution should have a trace ID, execution ID, tenant ID, and correlation identifiers that connect relevant operations.

Do not capture hidden model chain-of-thought. Explainability should use structured decision metadata, evidence references, policy outcomes, and observable actions.

Sensitive data must be redacted or excluded according to retention and access policies.

## 14. Technology decisions and open points

The following decisions establish the current architectural direction.

| Area | Current direction | Status |
|---|---|---|
| Frontend | React + TypeScript + Vite | Proposed baseline |
| Backend API | Python + FastAPI | Proposed baseline |
| Python tooling | uv | Selected baseline |
| Agent framework | LangGraph initially | Initial choice |
| Future framework | Microsoft Agent Framework adapter | Future option |
| Database | PostgreSQL | Proposed baseline |
| Cache | Redis | Proposed baseline |
| Messaging | RabbitMQ or managed broker | Open |
| Object storage | S3-compatible or enterprise equivalent | Open |
| Identity | OIDC | Proposed baseline |
| Authorization | RBAC + ABAC | Proposed baseline |
| Secrets | Enterprise secrets manager | Open |
| Observability | OpenTelemetry | Proposed baseline |
| Telemetry backend | To be selected | Open |
| Policy engine | To be selected | Open |
| Durable workflow engine | LangGraph persistence initially; evaluate alternatives | Open |
| Deployment | Docker initially; Kubernetes when justified | Evolutionary decision |

These decisions should be validated through architecture decision records and technical proofs of concept.

## 15. Architectural constraints

The following constraints are mandatory:

1. The frontend communicates only through supported platform APIs.
2. Long-running executions must not run in synchronous API request handlers.
3. The Agent Harness Core must remain framework-independent.
4. Enterprise connectivity must pass through the Integration Layer.
5. Every tool operation must pass through authorization and policy enforcement.
6. Credentials must never be exposed to agent definitions or model prompts.
7. Durable execution state must be persisted outside worker memory.
8. Redis must not be the sole durable state store.
9. Execution and integration workers must support horizontal scaling.
10. Tenant isolation must be enforced across APIs, execution, persistence, and integrations.
11. Critical protected operations must fail closed when required authorization services are unavailable.
12. Human approval must be bound to the exact operation and resource being approved.
13. Framework versions and execution compatibility must be recorded for workflow recovery.
14. Observability and audit events must be correlated with execution identifiers.
15. Agents must not modify production security policies or their own privileged permissions autonomously.

## 16. Architecture validation

Before production deployment, validate the following:

| ID | Validation | Expected outcome |
|---|---|---|
| ARC-001 | Submit an execution through the API | Execution is accepted and queued |
| ARC-002 | Stop a worker during execution | Execution can recover or terminate safely |
| ARC-003 | Submit duplicate messages | No unintended duplicate external operation |
| ARC-004 | Revoke an agent tool permission | Subsequent protected operation is denied |
| ARC-005 | Simulate an unavailable policy service | Protected operation fails closed |
| ARC-006 | Simulate LLM provider failure | Controlled retry or failure |
| ARC-007 | Simulate integration failure | Bounded retry and appropriate circuit-breaker behavior |
| ARC-008 | Run executions for separate tenants | No cross-tenant data access |
| ARC-009 | Scale execution workers | Work is distributed across healthy workers |
| ARC-010 | Inspect a completed execution trace | API, agent, LLM, tool, and integration spans are correlated |
| ARC-011 | Restart a worker | Durable workflow state remains recoverable |
| ARC-012 | Retrieve an execution artifact | Access is authorized and tenant-scoped |

## 17. Related architecture documents

This document should be read alongside:

- `docs/00-overview/architecture-overview.md`
- `docs/00-overview/architecture-principles.md`
- `docs/00-overview/architecture-decision-records.md`
- `docs/00-overview/system-context.md`
- `docs/00-overview/stakeholders-and-user-roles.md`
- `docs/00-overview/non-functional-requirements.md`
- `docs/00-overview/requirements-traceability-matrix.md`

Detailed follow-up documents should cover:

- Component Architecture.
- Deployment Architecture.
- Integration Architecture.
- Identity and Access Management Architecture.
- Data Architecture.
- Distributed Execution and Workflow Architecture.
- Observability Architecture.

## 18. Conclusion

The container architecture establishes a modular, asynchronous, and extensible foundation for the Agent Harness platform.

The separation between the Control Plane, Execution Plane, Integration Layer, and shared infrastructure enables the platform to evolve from an initial modular deployment into a distributed enterprise platform without compromising its core architectural boundaries.

Security, governance, observability, tenant isolation, and durable execution are integral to the architecture rather than capabilities added after implementation.
