# Platform Reference Architecture & End-to-End Execution Blueprint

**Document ID:** DOC-90  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Solution Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document consolidates the Agent Harness architecture into an implementation-oriented reference architecture.

Previous architecture documents define individual capabilities, including:

- Agent Management.
- Agent Runtime.
- Workflow Orchestration.
- Tool Execution Gateway.
- Enterprise Integration Layer.
- Identity and Access Management.
- Guardrails and Governance.
- Human-in-the-Loop.
- Observability and Explainability.
- Evaluation and Continuous Improvement.
- Cost Management and FinOps.
- Knowledge and Retrieval.
- Artifact Management.
- Configuration and Release Management.
- Platform Administration.
- Data Architecture.
- API and Event Contract Governance.

This document explains how these capabilities interact as one platform.

It serves as the baseline for:

1. Backend implementation.
2. Frontend implementation.
3. Infrastructure design.
4. Integration development.
5. Security validation.
6. Testing and production readiness.

## 2. Architecture Vision

The Agent Harness is an enterprise platform for defining, executing, orchestrating, governing, and continuously improving AI agents.

It provides a reusable execution foundation rather than a collection of independent agent applications.

The platform separates:

- Control Plane: manages configuration, identity, policies, catalogs, and administration.
- Execution Plane: executes agents, workflows, tools, and asynchronous tasks.
- Integration Plane: provides controlled access to enterprise systems.
- Governance Plane: enforces security, compliance, evaluation, and operational controls.
- Data Plane: persists execution state, metadata, artifacts, events, and telemetry.

The architecture must support multiple business domains without embedding business-specific agent logic into the harness core.

## 3. Architecture Principles

1. Configuration-driven agent definitions.
2. Code-driven execution.
3. Framework-independent harness core.
4. Asynchronous execution.
5. Durable workflow state.
6. Controlled enterprise integrations.
7. Centralized authorization and policy enforcement.
8. Human approval for sensitive operations.
9. Traceable execution and decisions.
10. Usage metering and cost attribution.
11. Tenant isolation.
12. Immutable published configuration versions.
13. Contract-first domain communication.
14. Independent scaling of workload classes.
15. Security enforcement outside agent reasoning.
16. Evaluation before production promotion.
17. Progressive deployment complexity.

## 4. High-Level Reference Architecture

```mermaid
flowchart TB
    USER["Users and Administrators"]
    EXT["External Applications"]

    subgraph PRESENTATION["Presentation Layer"]
        WEB["React + TypeScript Frontend"]
        ADMIN["Administration Console"]
    end

    subgraph CONTROL["Control Plane"]
        API["FastAPI Platform API"]
        IAM["Identity and Access"]
        TENANT["Tenant Management"]
        CATALOG["Agent and Workflow Catalog"]
        CONFIG["Configuration and Release"]
        POLICY["Policy and Guardrails"]
        APPROVAL["Human Task and Approval"]
        INTEGRATION_ADMIN["Integration Management"]
    end

    subgraph EXECUTION["Execution Plane"]
        SUBMISSION["Execution Submission"]
        BROKER["Message Broker"]
        ORCHESTRATOR["Workflow Engine"]
        RUNTIME["Agent Runtime"]
        TOOL_GATEWAY["Tool Execution Gateway"]
        WORKERS["Distributed Workers"]
        FRAMEWORK["Framework Adapter"]
    end

    subgraph INTEGRATION["Enterprise Integration Plane"]
        CONNECTORS["Connector Registry"]
        CREDENTIALS["Credential Broker"]
        MCP["MCP Clients and Servers"]
        ADAPTERS["REST and SDK Adapters"]
    end

    subgraph GOVERNANCE["Governance and Assurance"]
        AUDIT["Audit Management"]
        OBS["Observability and Explainability"]
        EVAL["Evaluation Engine"]
        FINOPS["Cost and FinOps"]
        KNOWLEDGE["Knowledge and Retrieval"]
        ARTIFACTS["Artifact Management"]
    end

    subgraph DATA["Persistence and Infrastructure"]
        PG["PostgreSQL"]
        REDIS["Redis"]
        OBJECT["Object Storage"]
        VECTOR["Knowledge Index"]
        OTELEMETRY["Telemetry Backend"]
        SECRETS["Secrets Manager"]
    end

    subgraph ENTERPRISE["Enterprise Systems"]
        GIT["GitHub / GitLab"]
        DATA_SYSTEMS["Databases and Data Platforms"]
        CLOUD["Cloud Services"]
        SAAS["Enterprise SaaS"]
    end

    USER --> WEB
    USER --> ADMIN
    EXT --> API
    WEB --> API
    ADMIN --> API

    API --> IAM
    API --> TENANT
    API --> CATALOG
    API --> CONFIG
    API --> POLICY
    API --> APPROVAL
    API --> SUBMISSION

    SUBMISSION --> BROKER
    BROKER --> WORKERS
    WORKERS --> ORCHESTRATOR
    ORCHESTRATOR --> RUNTIME
    RUNTIME --> FRAMEWORK
    RUNTIME --> TOOL_GATEWAY

    TOOL_GATEWAY --> POLICY
    TOOL_GATEWAY --> CONNECTORS
    CONNECTORS --> CREDENTIALS
    CONNECTORS --> MCP
    CONNECTORS --> ADAPTERS

    MCP --> GIT
    ADAPTERS --> DATA_SYSTEMS
    ADAPTERS --> CLOUD
    ADAPTERS --> SAAS

    RUNTIME --> KNOWLEDGE
    RUNTIME --> ARTIFACTS

    EXECUTION --> AUDIT
    EXECUTION --> OBS
    EXECUTION --> FINOPS
    EXECUTION --> EVAL

    CONTROL --> PG
    EXECUTION --> PG
    EXECUTION --> REDIS
    ARTIFACTS --> OBJECT
    KNOWLEDGE --> VECTOR
    OBS --> OTELEMETRY
    CREDENTIALS --> SECRETS
```

This diagram represents logical capabilities, not a requirement to deploy every box as a separate microservice.

## 5. Logical Architecture Layers

### 5.1 Presentation Layer

Technology:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- React Router.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- React Flow.
- Recharts.

Responsibilities:

- Agent management.
- Workflow design.
- Execution monitoring.
- Approval management.
- Integration administration.
- Policy administration.
- Evaluation.
- FinOps.
- Governance.
- Platform administration.

The frontend communicates only through platform APIs and authorized streaming endpoints.

It must never connect directly to the database, message broker, LLM providers, or enterprise connectors.

### 5.2 Control Plane

Technology:

- Python.
- FastAPI.
- Pydantic.
- PostgreSQL.
- OIDC integration.

Responsibilities:

- Authentication and authorization.
- Tenant management.
- Agent catalog.
- Workflow catalog.
- Configuration and releases.
- Tool and integration registration.
- Policy administration.
- Approval management.
- Execution submission.
- Platform administration.

The Control Plane should remain responsive even when execution workers are saturated.

It must not host long-running agent workflows inside HTTP request handlers.

### 5.3 Agent Harness Core

The harness core provides framework-independent capabilities.

Responsibilities:

- Agent definition loading.
- Agent registry.
- Agent runtime contracts.
- Workflow execution contracts.
- Context assembly.
- Tool registration.
- Runtime limits.
- Execution lifecycle.
- Hooks and middleware.
- Framework adapters.
- Error handling.
- State management interfaces.

The core must not directly depend on LangGraph or another agent framework.

Framework-specific functionality belongs behind adapters.

### 5.4 Execution Plane

Responsibilities:

- Execution scheduling.
- Workflow orchestration.
- Agent execution.
- Tool operations.
- Checkpoint management.
- Retry and recovery.
- Parallel execution.
- Cancellation.
- Human approval waiting.
- Worker lifecycle management.

Workers should be independently scalable.

Recommended worker categories:

| Worker Pool | Responsibility |
|---|---|
| Workflow Workers | Orchestration and workflow state transitions |
| Agent Workers | Agent runtime and model interactions |
| Integration Workers | Enterprise connector operations |
| Evaluation Workers | Offline and online evaluation |
| Sandbox Workers | Isolated code execution |
| Maintenance Workers | Cleanup, reconciliation and background processing |

### 5.5 Integration Plane

Responsibilities:

- Connector registration.
- MCP communication.
- REST adapters.
- SDK adapters.
- Credential resolution.
- Connection lifecycle.
- Integration authorization.
- Rate limiting.
- Request and response validation.
- Integration audit.

Agents must not manage enterprise credentials directly.

### 5.6 Governance and Assurance Plane

Responsibilities:

- Guardrails.
- Policy evaluation.
- Audit.
- Observability.
- Explainability.
- Evaluation.
- Cost attribution.
- Human approvals.
- Data governance.

These capabilities must be integrated into the execution lifecycle rather than added as optional monitoring features.

## 6. Core Platform Components

| Component | Responsibility | Authoritative Ownership |
|---|---|---|
| Platform API | Exposes platform operations | API layer |
| IAM | Identity and authorization | Identity domain |
| Tenant Management | Tenant lifecycle | Tenant domain |
| Agent Registry | Agent definitions and versions | Agent domain |
| Workflow Registry | Workflow definitions and versions | Workflow domain |
| Agent Runtime | Executes agent invocations | Runtime domain |
| Workflow Engine | Coordinates execution | Workflow execution domain |
| Tool Gateway | Enforces tool execution boundaries | Tool execution domain |
| LLM Gateway | Controls model access | Model management domain |
| Integration Layer | Enterprise connectivity | Integration domain |
| Policy Engine | Evaluates policy decisions | Policy domain |
| Approval Service | Owns human approval decisions | Approval domain |
| Artifact Service | Manages artifact metadata and lifecycle | Artifact domain |
| Knowledge Service | Manages ingestion and retrieval | Knowledge domain |
| Audit Service | Stores audit events | Governance domain |
| Evaluation Engine | Measures execution quality | Evaluation domain |
| FinOps Engine | Measures and attributes usage and cost | FinOps domain |

## 7. Agent Definition Model

Agents are declaratively defined using Markdown and YAML.

Example:

```yaml
---
name: developer-agent
version: "1.0.0"
description: Implements approved software development tasks.

role: software_developer

model:
  profile: development-model

tools:
  - repository.read
  - repository.branch.create
  - repository.file.write
  - pull_request.create

limits:
  max_iterations: 15
  max_tool_calls: 30
  max_duration_seconds: 600

input_schema:
  type: object
  required:
    - task
  properties:
    task:
      type: string

output_schema:
  type: object
  required:
    - summary
    - status
  properties:
    summary:
      type: string
    status:
      type: string
---
```

The definition describes the agent's responsibilities and declared capabilities.

It does not grant authorization.

Actual permissions are resolved using the authenticated user, agent identity, tenant context, policies, and integration authorization.

Published agent definitions are immutable.

Changes create new versions.

## 8. Framework Abstraction

The initial framework adapter will use LangGraph.

The harness must maintain framework-independent contracts.

Example:

```python
from typing import Protocol, Any


class AgentExecutor(Protocol):
    async def execute(
        self,
        request: "AgentExecutionRequest",
    ) -> "AgentExecutionResult":
        ...


class WorkflowEngine(Protocol):
    async def start(
        self,
        request: "WorkflowExecutionRequest",
    ) -> "WorkflowExecutionResult":
        ...

    async def resume(
        self,
        workflow_id: str,
        checkpoint_id: str,
    ) -> "WorkflowExecutionResult":
        ...

    async def cancel(
        self,
        workflow_id: str,
    ) -> None:
        ...
```

The contracts above are illustrative.

The core owns the interfaces. Framework adapters implement them.

A future Microsoft Agent Framework adapter may be introduced without changing the public platform API.

### Framework Rules

- No framework imports in the domain core.
- Framework-specific checkpoint formats remain isolated.
- Execution records pin the selected engine and adapter version.
- Running executions must not silently switch framework.
- Framework migrations require an explicit compatibility strategy.

## 9. End-to-End Execution Lifecycle

The platform must treat execution as a durable business process.

### 9.1 Execution States

```text
CREATED
QUEUED
INITIALIZING
RUNNING
WAITING_FOR_APPROVAL
WAITING_FOR_INPUT
RETRYING
CANCELLING
CANCELLED
COMPLETED
FAILED
TIMED_OUT
```

Terminal states:

- CANCELLED.
- COMPLETED.
- FAILED.
- TIMED_OUT.

Every transition must be validated by Execution Management.

### 9.2 End-to-End Sequence

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Platform API
    participant IAM as IAM
    participant Catalog as Agent Registry
    participant Policy as Policy Engine
    participant DB as PostgreSQL
    participant Broker as Message Broker
    participant Worker as Execution Worker
    participant Runtime as Agent Runtime
    participant LLM as LLM Gateway
    participant Tool as Tool Gateway
    participant Integration as Integration Layer
    participant Audit as Audit Service
    participant FinOps as FinOps

    User->>UI: Submit task
    UI->>API: POST /executions
    API->>IAM: Authenticate and authorize
    IAM-->>API: Trusted identity context
    API->>Catalog: Resolve agent version
    Catalog-->>API: Published definition
    API->>Policy: Validate execution request
    Policy-->>API: Allow or deny

    API->>DB: Persist execution and config snapshot
    API->>Broker: Publish execution request
    API-->>UI: 202 Accepted + execution ID

    Broker->>Worker: Deliver execution
    Worker->>Runtime: Start agent invocation
    Runtime->>Audit: Record execution start

    Runtime->>LLM: Request model completion
    LLM-->>Runtime: Model response

    Runtime->>Tool: Request tool operation
    Tool->>Policy: Authorize operation
    Policy-->>Tool: Decision

    Tool->>Integration: Execute approved operation
    Integration-->>Tool: Operation result
    Tool-->>Runtime: Validated result

    Runtime->>FinOps: Emit usage information
    Runtime->>Audit: Record significant actions
    Runtime->>DB: Persist state and checkpoint
    Runtime-->>Worker: Execution result

    Worker->>DB: Update execution status
    Worker->>Audit: Record completion
    Worker->>Broker: Publish completion event

    UI->>API: GET /executions/{id}
    API-->>UI: Final execution status
    UI-->>User: Display result and evidence
```

The sequence is simplified. In production, events, persistence, and audit ingestion are asynchronous and independently durable.

## 10. Execution Admission Control

An execution request must pass admission checks before entering the execution queue.

Required validations:

1. Caller authenticated.
2. Tenant active.
3. User authorized.
4. Agent exists and is published.
5. Requested agent version is available.
6. Tenant has execution entitlement.
7. Execution quota is available.
8. Budget permits execution.
9. Policy permits the requested operation.
10. Model profile is approved.
11. Required integrations are available.
12. Execution limits are valid.

The system should create an execution record only after the required admission checks pass, or explicitly retain a rejected request record if audit requirements call for it.

### Admission Result

Possible outcomes:

- ACCEPTED.
- REJECTED.
- PENDING_APPROVAL.
- RATE_LIMITED.
- QUOTA_EXCEEDED.
- BUDGET_EXCEEDED.
- DEPENDENCY_UNAVAILABLE.

A successful HTTP response must not be confused with a successful agent execution.

## 11. Tool Execution Security Boundary

All enterprise operations must pass through the Tool Execution Gateway.

```mermaid
flowchart TD
    A["Agent Requests Tool"] --> B["Tool Gateway"]
    B --> C["Validate Tool Contract"]
    C --> D["Resolve Trusted Identity Context"]
    D --> E["Evaluate Authorization"]
    E --> F{"Policy Allows?"}
    F -->|No| G["Reject and Audit"]
    F -->|Yes| H{"Approval Required?"}
    H -->|Yes| I["Create Human Approval Task"]
    I --> J{"Approved?"}
    J -->|No| G
    J -->|Yes| K["Revalidate Approval and Authorization"]
    H -->|No| L["Resolve Scoped Credentials"]
    K --> L
    L --> M["Execute Through Integration Layer"]
    M --> N["Validate Result"]
    N --> O["Record Audit and Usage"]
    O --> P["Return Result to Agent"]
```

### Security Rules

- Agents cannot bypass the gateway.
- Tool manifests do not grant authorization.
- MCP is not an authorization boundary.
- Credentials are resolved by controlled services.
- High-risk operations require approval.
- Approval binds to exact operation parameters and resource version.
- Authorization is revalidated immediately before protected side effects.
- External content is treated as untrusted data.

## 12. Human Approval Flow

Human approval is required for selected sensitive operations.

Examples:

- Merging a pull request.
- Deploying to production.
- Modifying infrastructure.
- Accessing restricted data.
- Executing high-impact business operations.

Approval lifecycle:

1. Agent requests operation.
2. Tool Gateway evaluates policy.
3. Approval Service creates a human task.
4. Workflow enters waiting state.
5. Authorized human reviews operation and evidence.
6. Approval or rejection is recorded.
7. Execution resumes only after a valid approval.
8. Tool Gateway revalidates authorization and approval.
9. The exact approved operation is executed.
10. Result is audited.

An approval is not a permanent permission grant.

Changes to the operation, resource version, or relevant commit invalidate the approval.

## 13. Execution State and Persistence

### 13.1 PostgreSQL

Use PostgreSQL for:

- Tenant metadata.
- User and role references.
- Agent definitions and versions.
- Workflow definitions.
- Execution metadata.
- Approval records.
- Policy metadata.
- Integration metadata.
- Usage and cost records.
- Configuration and release metadata.
- Audit metadata where appropriate.

### 13.2 Redis

Use Redis for:

- Cache.
- Rate limiting.
- Transient coordination.
- Short-lived locks where appropriate.
- Worker coordination.

Redis must not be the only durable source of workflow state.

### 13.3 Object Storage

Use object storage for:

- Generated documents.
- Code artifacts.
- Execution attachments.
- Large reports.
- Evidence files.
- Evaluation artifacts.
- Export packages.

### 13.4 Workflow Checkpoints

Workflow checkpoints must be durable and recoverable.

Execution metadata should reference:

- Workflow engine.
- Engine version.
- Adapter version.
- Checkpoint reference.
- Configuration snapshot.
- Agent definition version.
- Model profile version.

## 14. Data and Event Flow

The architecture uses domain-owned persistence and event-driven communication.

Important events include:

```text
tenant.activated
agent.version.published
workflow.published
execution.created
execution.started
execution.waiting_for_approval
execution.completed
execution.failed
tool.execution.requested
tool.execution.completed
approval.requested
approval.approved
approval.rejected
usage.recorded
artifact.created
evaluation.completed
configuration.released
```

Use transactional outbox publishing and idempotent consumers.

Critical audit events must not depend on sampled tracing.

Cross-domain projections must be identifiable as derived data.

## 15. Observability and Explainability

Every execution must have a traceable history.

### 15.1 Trace Hierarchy

```text
Execution Trace
├── Workflow Orchestration
│   ├── Agent Invocation
│   │   ├── Context Assembly
│   │   ├── LLM Call
│   │   ├── Retrieval
│   │   └── Tool Invocation
│   │       ├── Policy Evaluation
│   │       ├── Approval
│   │       └── Integration Operation
│   └── Workflow State Transition
├── Artifact Creation
├── Usage and Cost Events
└── Execution Completion
```

### 15.2 Explainability

The platform should expose:

- Agent and workflow versions.
- Model and provider.
- Tool selected.
- Validated tool arguments.
- Policy decision and reason code.
- Approval information.
- Evidence references.
- Execution state transitions.
- Usage and cost.
- Retry and recovery history.

Do not expose hidden chain-of-thought.

Use structured explanations, evidence, decision records, and observable actions.

## 16. Cost and Usage Management

Every execution must generate attributable usage records.

Usage dimensions include:

- Tenant.
- User.
- Project or business context.
- Workflow.
- Execution.
- Agent.
- Model.
- Provider.
- Tool.
- Integration.
- Resource type.

The FinOps engine calculates costs using versioned pricing information.

Separate:

- Raw usage.
- Estimated cost.
- Reconciled provider cost.
- Infrastructure allocation.

Budgets and quotas must be checked during execution.

An execution should be stopped or restricted when configured hard limits are reached.

## 17. Evaluation and Continuous Improvement

The platform should evaluate both individual agents and end-to-end workflows.

Evaluation dimensions:

- Correctness.
- Completeness.
- Groundedness.
- Tool selection.
- Workflow reliability.
- Security compliance.
- Output validity.
- Execution latency.
- Cost efficiency.
- Business outcome.

Evaluation pipeline:

```mermaid
flowchart TD
    A["Production Execution"] --> B["Trace and Result Collection"]
    B --> C["Evaluation Dataset"]
    C --> D["Evaluation Runner"]
    D --> E["Quality and Security Metrics"]
    E --> F["Failure Analysis"]
    F --> G["Improvement Recommendation"]
    G --> H["Candidate Agent Version"]
    H --> I["Regression and Adversarial Tests"]
    I --> J{"Release Gates Pass?"}
    J -->|No| K["Reject Candidate"]
    J -->|Yes| L["Human Review"]
    L --> M["Controlled Release"]
    M --> N["Canary Monitoring"]
    N --> O["Promote or Roll Back"]
```

Production configuration must not be modified autonomously by an agent.

## 18. Frontend Reference Architecture

The frontend is a first-class platform capability.

### 18.1 Main Navigation

```text
Agent Harness
├── Dashboard
├── Agent Management
├── Workflow Management
├── Workflow Designer
├── Executions
├── Approval Inbox
├── Integrations
├── Knowledge Management
├── Artifact Management
├── Monitoring
│   ├── Execution Traces
│   ├── Agent Performance
│   └── Platform Health
├── Evaluation Center
├── Cost and FinOps
├── Security and Governance
│   ├── Policies
│   ├── Guardrails
│   ├── Audit
│   └── Compliance Evidence
└── Administration
    ├── Tenants
    ├── Users and Roles
    ├── Configuration
    ├── Releases
    ├── Extensions
    └── Platform Settings
```

### 18.2 Frontend Architecture

Recommended structure:

```text
frontend/src/
├── app/
│   ├── router.tsx
│   ├── providers/
│   └── store/
├── components/
│   ├── common/
│   ├── forms/
│   ├── tables/
│   ├── diagrams/
│   └── layouts/
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   ├── integrations/
│   ├── knowledge/
│   ├── artifacts/
│   ├── monitoring/
│   ├── evaluation/
│   ├── finops/
│   ├── governance/
│   └── administration/
├── hooks/
├── lib/
├── services/
├── types/
└── styles/
```

Feature modules should own their API clients, schemas, types, and UI components.

## 19. Backend Reference Architecture

Recommended modular structure:

```text
backend/src/agent_harness/
├── api/
│   ├── routes/
│   ├── dependencies/
│   ├── middleware/
│   └── schemas/
│
├── core/
│   ├── agents/
│   ├── runtime/
│   ├── workflows/
│   ├── execution/
│   ├── tools/
│   ├── context/
│   ├── hooks/
│   └── contracts/
│
├── domains/
│   ├── identity/
│   ├── tenants/
│   ├── agent_management/
│   ├── workflow_management/
│   ├── execution_management/
│   ├── tool_management/
│   ├── integrations/
│   ├── policies/
│   ├── approvals/
│   ├── knowledge/
│   ├── artifacts/
│   ├── configuration/
│   ├── extensions/
│   ├── evaluation/
│   ├── finops/
│   ├── subscriptions/
│   ├── notifications/
│   └── governance/
│
├── frameworks/
│   ├── base/
│   └── langgraph/
│
├── infrastructure/
│   ├── database/
│   ├── messaging/
│   ├── cache/
│   ├── object_storage/
│   ├── llm/
│   ├── observability/
│   └── secrets/
│
└── workers/
    ├── workflow/
    ├── agent/
    ├── integration/
    ├── evaluation/
    └── maintenance/
```

This is a logical organization. It does not require every module to be deployed independently.

## 20. Deployment Reference Architecture

### 20.1 Initial Deployment

Start with a modular deployment.

```mermaid
flowchart TB
    USER["Browser"]
    EDGE["Ingress / Reverse Proxy"]

    subgraph APP["Application Deployment"]
        FRONT["React Static Frontend"]
        API["FastAPI Application"]
        WORKER["Workflow and Agent Worker"]
        INTEGRATION["Integration Worker"]
    end

    subgraph INFRA["Infrastructure"]
        PG["PostgreSQL"]
        REDIS["Redis"]
        BROKER["Message Broker"]
        OBJECT["Object Storage"]
        SECRETS["Secrets Manager"]
    end

    subgraph EXTERNAL["External Dependencies"]
        LLM["LLM Provider"]
        SYSTEMS["Enterprise Systems"]
        OTE["OpenTelemetry Collector"]
    end

    USER --> EDGE
    EDGE --> FRONT
    EDGE --> API
    API --> PG
    API --> BROKER
    WORKER --> BROKER
    WORKER --> PG
    WORKER --> REDIS
    WORKER --> LLM
    WORKER --> INTEGRATION
    INTEGRATION --> SYSTEMS
    API --> SECRETS
    WORKER --> SECRETS
    WORKER --> OBJECT
    API --> OTE
    WORKER --> OTE
```

### 20.2 Deployment Evolution

| Stage | Architecture |
|---|---|
| MVP | Modular application, one or more worker processes |
| Growth | Separate workflow, agent and integration worker pools |
| Enterprise | Independently deployed services where justified |
| Advanced | Multi-region, isolated execution environments and specialized data services |

Kubernetes is optional initially. Adopt it when operational complexity and scaling requirements justify it.

## 21. Technology Baseline

| Capability | Technology |
|---|---|
| Backend | Python |
| API | FastAPI |
| Dependency Management | uv |
| Frontend | React + TypeScript |
| Build Tool | Vite |
| UI | Tailwind + shadcn/ui |
| State Management | Zustand |
| Server State | TanStack Query |
| Forms | React Hook Form + Zod |
| Workflow Visualization | React Flow |
| Charts | Recharts |
| Agent Framework | LangGraph initially |
| Framework Adapter | Internal abstraction |
| Agent Definition | Markdown + YAML |
| Tool Protocol | MCP where appropriate |
| Database | PostgreSQL |
| Cache | Redis |
| Messaging | RabbitMQ or managed broker |
| Object Storage | S3-compatible |
| LLM Access | LLM Gateway |
| Authentication | OIDC |
| Authorization | RBAC + ABAC |
| Secrets | Enterprise Secrets Manager |
| Observability | OpenTelemetry |
| Metrics and Dashboards | Prometheus-compatible + Grafana |
| Testing | pytest, Vitest, Playwright |
| Load Testing | k6 or Locust |
| Containerization | Docker |
| Orchestration | Kubernetes when justified |
| Infrastructure as Code | Terraform or OpenTofu |

## 22. Security Architecture

Security must be enforced throughout the request and execution lifecycle.

### 22.1 Security Boundaries

- Browser to API.
- API to domain services.
- Control Plane to Execution Plane.
- Agent Runtime to Tool Gateway.
- Tool Gateway to Integration Layer.
- Integration Layer to enterprise systems.
- Platform services to LLM providers.
- Platform services to persistence.
- Tenant-to-tenant data boundaries.
- Trusted platform components to untrusted extensions.

### 22.2 Mandatory Controls

- OIDC authentication.
- RBAC and ABAC authorization.
- Default deny.
- Least privilege.
- Trusted tenant context.
- Secrets management.
- Encryption in transit and at rest.
- Policy enforcement at protected operation boundaries.
- Prompt injection defense.
- Tool argument validation.
- Human approval for high-risk actions.
- Immutable configuration releases.
- Audit trails.
- Tenant isolation.
- Isolated execution environments.
- Secure dependency and artifact supply chain.

### 22.3 Security Invariants

1. Agent prompts are not security controls.
2. MCP is not an authorization boundary.
3. Tool access always passes through the Tool Gateway.
4. Approval does not replace authorization.
5. External content is untrusted.
6. Tenant IDs are derived from trusted identity context.
7. Running executions retain versioned configuration snapshots.
8. Protected operations revalidate authorization immediately before execution.
9. Security audit records are not sampled.
10. Third-party extensions cannot grant themselves privileges.

## 23. Reliability and Recovery

The platform must tolerate:

- Worker crashes.
- Broker outages.
- Database interruptions.
- LLM provider failures.
- Integration timeouts.
- Duplicate messages.
- Delayed events.
- Network partitions.
- Invalid agent outputs.
- Partial external operations.

### Recovery Requirements

- Durable workflow checkpoints.
- Worker leases and fencing.
- Bounded retries.
- Exponential backoff with jitter.
- Circuit breakers.
- Dead-letter queues.
- Idempotency.
- State reconciliation.
- Execution cancellation.
- Backpressure.
- Graceful degradation.

A timeout does not prove that an external operation failed.

The platform must reconcile unknown operation outcomes before retrying non-idempotent actions.

## 24. Multi-Tenancy

The platform supports multiple independent tenants.

Tenant isolation must apply to:

- Users.
- Agents.
- Workflows.
- Executions.
- Integrations.
- Knowledge sources.
- Artifacts.
- Traces.
- Audit views.
- Evaluation datasets.
- Cost records.
- Configuration.
- Reports.

Tenant context must propagate through APIs, events, workers, persistence, and integration operations.

Cross-tenant access is prohibited unless an explicitly authorized platform administration capability permits it and records the activity.

## 25. FinOps and Resource Governance

Each execution must have measurable resource consumption.

Track:

- Model tokens.
- Model requests.
- Tool calls.
- Integration calls.
- Execution duration.
- Worker resources.
- Storage usage.
- Retrieval usage.
- Evaluation resources.

The platform must support:

- Tenant budgets.
- Workflow budgets.
- Agent limits.
- Model quotas.
- Concurrent execution limits.
- Cost alerts.
- Cost attribution.
- Usage reports.
- Cost optimization recommendations.

Cost limits must be enforced during execution rather than only after completion.

## 26. Production Readiness Requirements

Before production deployment, verify:

### Architecture

- Domain boundaries are implemented.
- Runtime framework dependencies are isolated.
- Execution is asynchronous.
- Durable state is implemented.
- Integration operations use controlled gateways.

### Security

- Authentication and authorization are enabled.
- Tenant isolation is tested.
- Tool permissions are enforced.
- Secrets are protected.
- High-risk approvals are enforced.
- Audit coverage is validated.

### Reliability

- Worker recovery works.
- Retry limits are enforced.
- Duplicate event processing is safe.
- Dead-letter handling exists.
- Backup and restore are tested.

### Observability

- Execution traces are available.
- Correlation IDs propagate.
- Errors and retries are visible.
- Usage and cost are attributable.
- Security events are audited.

### Quality

- Unit and integration tests pass.
- Contract tests pass.
- Security tests pass.
- Evaluation gates are defined.
- Load testing is completed against agreed targets.

### Operations

- Runbooks exist.
- On-call ownership is assigned.
- Alerts are actionable.
- Capacity limits are understood.
- Disaster recovery is tested.

## 27. Implementation Strategy

The implementation should be incremental.

### Phase 1 — Platform Foundation

Build:

- Repository structure.
- Backend and frontend applications.
- Shared configuration.
- Database foundation.
- Authentication.
- Tenant context.
- Logging and tracing foundation.
- CI/CD baseline.

### Phase 2 — Agent Management

Build:

- Agent definition parser.
- Agent registry.
- Agent versioning.
- Agent configuration validation.
- Model profile registry.
- Agent management frontend.

### Phase 3 — Execution Foundation

Build:

- Execution API.
- Message broker integration.
- Worker management.
- Agent Runtime.
- Initial LangGraph adapter.
- Durable execution state.
- Execution monitoring frontend.

### Phase 4 — Workflow Orchestration

Build:

- Workflow definitions.
- Workflow execution.
- Agent delegation.
- Checkpointing.
- Retry and cancellation.
- Workflow designer.
- Workflow execution visualization.

### Phase 5 — Controlled Tool Execution

Build:

- Tool registry.
- Tool Execution Gateway.
- Policy evaluation.
- Integration Layer.
- Credential resolution.
- Initial enterprise connectors.
- Tool execution trace.

### Phase 6 — Human Approval and Governance

Build:

- Human Task Service.
- Approval Service.
- Approval Inbox.
- Guardrails.
- Audit management.
- Security administration.

### Phase 7 — Observability and FinOps

Build:

- Distributed tracing.
- Explainability views.
- Usage metering.
- Cost calculation.
- Budgets and quotas.
- Operational dashboards.

### Phase 8 — Knowledge and Artifacts

Build:

- Knowledge ingestion.
- Retrieval.
- Access-aware search.
- Artifact storage.
- Artifact lineage.
- Evidence management.

### Phase 9 — Evaluation and Continuous Improvement

Build:

- Evaluation datasets.
- Evaluation runner.
- Regression tests.
- Quality metrics.
- Improvement recommendations.
- Controlled configuration promotion.

### Phase 10 — Enterprise Hardening

Build:

- Advanced tenant isolation.
- High availability.
- Disaster recovery.
- Multi-region readiness.
- Extension ecosystem.
- Advanced FinOps.
- Enterprise governance reporting.

## 28. Architecture Validation Scenarios

The architecture must be validated through end-to-end scenarios.

### Scenario A — Simple Agent Execution

A user submits a task to a published agent.

Expected:

- Identity validated.
- Tenant context established.
- Agent version resolved.
- Admission checks performed.
- Execution queued.
- Worker executes agent.
- Usage recorded.
- Trace generated.
- Result persisted.
- Frontend displays completion.

### Scenario B — Tool Operation

An agent requests access to an enterprise tool.

Expected:

- Tool contract validated.
- Identity and permissions resolved.
- Policy evaluated.
- Credential retrieved through controlled service.
- Integration operation executed.
- Result validated.
- Audit and usage recorded.

### Scenario C — High-Risk Operation

An agent requests a sensitive operation.

Expected:

- Policy identifies approval requirement.
- Approval task created.
- Workflow pauses.
- Authorized human reviews the exact operation.
- Approval is recorded.
- Authorization and operation integrity are revalidated.
- Operation executes or is rejected.

### Scenario D — Worker Failure

A worker fails during execution.

Expected:

- Durable state remains available.
- Worker lease expires or is fenced.
- Recovery process detects incomplete execution.
- Workflow resumes from a safe checkpoint.
- Duplicate side effects are prevented or reconciled.
- Recovery is visible in the trace.

### Scenario E — LLM Provider Failure

The primary provider becomes unavailable.

Expected:

- Failure is classified.
- Retry policy is applied.
- Circuit breaker may activate.
- Fallback is considered only if policy and compatibility allow it.
- No silent substitution of an unapproved model occurs.
- Execution state remains recoverable.

### Scenario F — Tenant Isolation

A user attempts to access another tenant's execution.

Expected:

- Authorization rejects the request.
- No execution details are returned.
- Security event is recorded.
- Cross-tenant access tests detect the violation.

### Scenario G — Cost Limit Exceeded

An execution reaches its configured hard budget.

Expected:

- Usage is metered.
- Budget enforcement evaluates the current spend.
- Further expensive operations are blocked or execution is terminated according to policy.
- The outcome is audited.
- The user sees the cost-limit reason.

## 29. Architecture Risks

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| ARC-001 | Excessive architectural complexity before MVP | High | Start with modular deployment |
| ARC-002 | Tight coupling to LangGraph | High | Framework-independent contracts |
| ARC-003 | Uncontrolled agent tool access | Critical | Mandatory Tool Gateway |
| ARC-004 | Cross-tenant data leakage | Critical | Tenant-aware authorization and tests |
| ARC-005 | Non-durable execution state | Critical | Durable checkpoints and recovery |
| ARC-006 | Duplicate external side effects | High | Idempotency and reconciliation |
| ARC-007 | Uncontrolled LLM costs | High | Metering, quotas and budgets |
| ARC-008 | Incomplete audit history | High | Durable audit ingestion |
| ARC-009 | Stale authorization decisions | Critical | Current authorization validation |
| ARC-010 | Uncontrolled configuration changes | High | Immutable versions and releases |
| ARC-011 | Evaluation bias or poor quality | High | Multiple evaluation methods and human review |
| ARC-012 | Overuse of microservices | Medium | Modular monolith first |
| ARC-013 | Excessive coupling through shared database | High | Domain ownership and repository boundaries |
| ARC-014 | Prompt injection through retrieved content | High | Untrusted-content handling and tool enforcement |
| ARC-015 | Inadequate recovery after external timeout | Critical | Operation reconciliation |

## 30. Architecture Decisions Summary

| ID | Decision | Direction |
|---|---|---|
| ADR-REF-001 | Backend | Python + FastAPI |
| ADR-REF-002 | Dependency Management | uv |
| ADR-REF-003 | Frontend | React + TypeScript + Vite |
| ADR-REF-004 | Agent Definitions | Markdown + YAML |
| ADR-REF-005 | Initial Agent Framework | LangGraph |
| ADR-REF-006 | Framework Independence | Adapter architecture |
| ADR-REF-007 | Database | PostgreSQL |
| ADR-REF-008 | Cache | Redis |
| ADR-REF-009 | Messaging | RabbitMQ or managed broker |
| ADR-REF-010 | Object Storage | S3-compatible |
| ADR-REF-011 | Integration | Separate Enterprise Integration Layer |
| ADR-REF-012 | Tool Security | Mandatory Tool Execution Gateway |
| ADR-REF-013 | Authorization | RBAC + ABAC |
| ADR-REF-014 | Authentication | OIDC |
| ADR-REF-015 | Workflow Execution | Asynchronous and durable |
| ADR-REF-016 | Observability | OpenTelemetry |
| ADR-REF-017 | Human Approval | Centralized Approval Service |
| ADR-REF-018 | Evaluation | Dedicated evaluation domain |
| ADR-REF-019 | Cost Management | First-class FinOps domain |
| ADR-REF-020 | Deployment | Modular deployment initially |
| ADR-REF-021 | Data Ownership | Domain-owned data |
| ADR-REF-022 | Contract Governance | Contract-first |
| ADR-REF-023 | Security | Enforcement independent of agent prompts |
| ADR-REF-024 | Scaling | Independent worker pools |

## 31. Final Architecture Decision

The Agent Harness will be implemented as a modular, domain-oriented platform with a framework-independent execution core.

The initial implementation will use Python, FastAPI, React, PostgreSQL, Redis, a durable message broker, object storage, OpenTelemetry, and LangGraph behind an internal adapter.

The platform will separate Control Plane, Execution Plane, and Enterprise Integration responsibilities while keeping the initial deployment operationally simple.

All enterprise tool operations will pass through a centralized enforcement boundary. Agent execution will be asynchronous and durable. Published configurations will be immutable and versioned. Tenant isolation, policy enforcement, human approvals, observability, auditability, evaluation, and FinOps will be embedded in the execution lifecycle.

The architecture will evolve through measured extraction and scaling rather than premature microservice decomposition.

**The platform's defining characteristic is not the number of agents it can execute. It is its ability to execute them safely, reliably, transparently, economically, and under enterprise governance.**
