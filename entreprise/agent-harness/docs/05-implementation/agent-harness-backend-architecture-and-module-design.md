# Agent Harness Backend Architecture & Module Design

**Document ID:** DOC-94  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Technical Architecture / Implementation  
**Parent Documents:**
- DOC-90 — Platform Reference Architecture
- DOC-93 — MVP Technical Implementation Plan

---

# 1. Purpose

This document defines the internal backend architecture of the Agent Harness.

It provides implementation-level guidance for:

- Backend package organization.
- Domain boundaries and ownership.
- Layered architecture.
- Domain entities and value objects.
- Application services and use cases.
- Repository interfaces.
- Infrastructure adapters.
- API organization.
- Domain events and integration events.
- Transaction management.
- Dependency management.
- Background worker organization.
- Error handling.
- Testing conventions.
- Security enforcement.
- Coding standards.

The objective is to keep the backend maintainable as the platform grows across agent execution, workflow orchestration, enterprise integrations, governance, observability, and FinOps.

# 2. Architectural Decision

## 2.1 Selected architecture

Use a **domain-oriented modular monolith with ports-and-adapters principles**.

The backend initially runs as one application codebase with separate API and worker processes.

Each business domain owns its:

- Domain models.
- Business rules.
- Application use cases.
- Repository interfaces.
- Infrastructure implementations.
- API endpoints.
- Events and contracts.

Modules communicate through explicitly defined interfaces.

A module must not access another module's database tables directly or import its internal implementation details.

## 2.2 Why a modular monolith?

The platform requires strong domain separation, but the MVP does not justify the operational overhead of many microservices.

Benefits:

- Easier local development.
- Simpler deployment.
- Lower infrastructure cost.
- Easier transaction management.
- Consistent observability.
- Clear ownership boundaries.
- Future extraction into services when justified.

## 2.3 Deployment model

Initially deploy:

1. API process.
2. Workflow/agent worker process.
3. Optional dedicated worker processes for resource-intensive workloads.

These processes share the same application codebase and domain contracts.

```mermaid
flowchart TB
    UI["React Frontend"]
    API["FastAPI Process"]
    APP["Application Layer"]
    DOMAIN["Domain Modules"]
    DB[("PostgreSQL")]
    REDIS[("Redis")]
    BROKER["RabbitMQ"]
    WORKER["Worker Process"]
    ADAPTERS["Infrastructure Adapters"]
    EXT["LLM Gateway / Integrations"]

    UI --> API
    API --> APP
    APP --> DOMAIN
    DOMAIN --> DB
    APP --> BROKER
    BROKER --> WORKER
    WORKER --> APP
    APP --> ADAPTERS
    ADAPTERS --> EXT
    APP --> REDIS
```

# 3. Backend Architecture Principles

| Principle | Implementation Rule |
|---|---|
| Domain ownership | Each domain owns its business rules and data |
| Explicit boundaries | Cross-domain communication uses public contracts |
| Dependency inversion | Domain logic depends on interfaces, not infrastructure |
| Framework independence | Domain and application logic do not depend on LangGraph |
| Transaction ownership | Each use case defines its transaction boundary |
| Security by design | Authorization is enforced in application and domain boundaries |
| Durable execution | Execution state is persisted independently of worker memory |
| Observability | Important operations emit structured events and telemetry |
| Versioning | Published definitions are immutable |
| Testability | Domain and application services can be tested independently |

# 4. High-Level Backend Layers

## 4.1 API Layer

Responsibilities:

- HTTP routes.
- Request validation.
- Response serialization.
- Authentication integration.
- API-level authorization dependencies.
- Pagination.
- HTTP status mapping.
- OpenAPI generation.

The API layer must not contain business workflows or direct SQL queries.

## 4.2 Application Layer

Responsibilities:

- Use-case orchestration.
- Authorization coordination.
- Transaction management.
- Repository coordination.
- Cross-domain interactions.
- Event publication.
- External service coordination.

Examples:

- CreateAgent.
- PublishAgent.
- SubmitExecution.
- CancelExecution.
- ApproveOperation.
- RegisterIntegration.

## 4.3 Domain Layer

Responsibilities:

- Entities.
- Value objects.
- Business invariants.
- Domain services.
- Domain events.
- State transitions.
- Business exceptions.

The domain layer must not depend on:

- FastAPI.
- SQLAlchemy.
- Redis.
- RabbitMQ.
- LangGraph.
- External LLM SDKs.
- HTTP clients.

## 4.4 Infrastructure Layer

Responsibilities:

- Database repositories.
- SQLAlchemy mappings.
- Message broker adapters.
- Redis adapters.
- Object storage.
- LLM provider adapters.
- Framework adapters.
- External connectors.
- Observability exporters.

Infrastructure implements interfaces defined by the application or domain layers.

# 5. Recommended Package Structure

```text
backend/
├── pyproject.toml
├── uv.lock
├── alembic.ini
│
├── src/
│   └── agent_harness/
│       ├── __init__.py
│       ├── main.py
│       ├── config.py
│       ├── dependencies.py
│       │
│       ├── api/
│       │   ├── router.py
│       │   ├── middleware/
│       │   ├── dependencies/
│       │   ├── exception_handlers.py
│       │   └── v1/
│       │       ├── router.py
│       │       └── health.py
│       │
│       ├── shared/
│       │   ├── domain/
│       │   │   ├── entity.py
│       │   │   ├── value_object.py
│       │   │   ├── domain_event.py
│       │   │   └── exceptions.py
│       │   ├── application/
│       │   │   ├── unit_of_work.py
│       │   │   └── interfaces/
│       │   ├── infrastructure/
│       │   │   ├── database/
│       │   │   ├── messaging/
│       │   │   ├── observability/
│       │   │   └── clock.py
│       │   └── contracts/
│       │
│       ├── identity/
│       ├── tenants/
│       ├── agents/
│       ├── models/
│       ├── executions/
│       ├── workflows/
│       ├── runtime/
│       ├── tools/
│       ├── integrations/
│       ├── approvals/
│       ├── policies/
│       ├── audit/
│       ├── observability/
│       ├── cost_management/
│       ├── artifacts/
│       ├── knowledge/
│       ├── evaluation/
│       └── administration/
│
├── migrations/
│   ├── env.py
│   └── versions/
│
└── tests/
    ├── unit/
    ├── integration/
    ├── architecture/
    └── contract/
```

Each domain should initially contain only the folders it needs.

Example domain:

```text
agents/
├── domain/
│   ├── entities/
│   │   ├── agent.py
│   │   └── agent_version.py
│   ├── value_objects/
│   │   ├── agent_name.py
│   │   └── agent_status.py
│   ├── events/
│   ├── exceptions.py
│   └── repositories.py
│
├── application/
│   ├── commands/
│   ├── queries/
│   ├── services/
│   └── dto/
│
├── infrastructure/
│   ├── persistence/
│   │   ├── models.py
│   │   └── repositories.py
│   └── adapters/
│
└── api/
    ├── routes.py
    └── schemas.py
```

# 6. Domain Boundaries and Responsibilities

## 6.1 Identity Domain

**Responsibility:** Represent authenticated platform users and authorization context.

Owns:

- User identity references.
- Role definitions.
- Role assignments.
- Permission definitions.
- Authorization evaluation.
- Identity-to-tenant membership relationships, with tenant membership ownership coordinated with the Tenants domain.

Does not own:

- External identity provider credentials.
- Tenant business configuration.
- Agent execution state.

Primary use cases:

- Resolve authenticated principal.
- Assign role.
- Revoke role.
- Evaluate permission.
- Validate administrative access.

## 6.2 Tenants Domain

**Responsibility:** Manage tenant lifecycle and tenant-owned platform boundaries.

Owns:

- Tenant.
- Tenant membership.
- Tenant status.
- Tenant settings.
- Tenant quotas and configuration references.

Primary use cases:

- Create tenant.
- Activate tenant.
- Suspend tenant.
- Resolve membership.
- Manage tenant configuration.

## 6.3 Agents Domain

**Responsibility:** Manage declarative agent definitions and their lifecycle.

Owns:

- Agent metadata.
- Agent draft.
- Agent version.
- Agent definition validation.
- Publication lifecycle.
- Version references.

Does not own:

- Agent runtime execution.
- LLM provider communication.
- Tool execution.

Primary use cases:

- Create agent.
- Update draft.
- Validate definition.
- Publish version.
- List versions.
- Retrieve published definition.

## 6.4 Models Domain

**Responsibility:** Manage model profiles and approved model configuration.

Owns:

- Model profile.
- Provider metadata.
- Model capabilities.
- Model profile versions.
- Model approval status.

Does not own:

- Raw provider credentials.
- Agent workflow state.
- Direct business authorization.

Primary use cases:

- Create profile.
- Validate profile.
- Publish profile.
- Resolve approved profile.
- Disable profile.

## 6.5 Runtime Domain

**Responsibility:** Execute agent definitions through framework adapters.

Owns:

- Runtime contracts.
- Agent execution context.
- Framework adapter selection.
- Runtime invocation.
- Runtime limits.
- Structured runtime result.

Does not own:

- Agent definition publication.
- Workflow business state.
- External connector credentials.

Primary interfaces:

```python
from typing import Protocol


class AgentExecutor(Protocol):
    async def execute(
        self,
        request: "AgentExecutionRequest",
    ) -> "AgentExecutionResult":
        ...
```

The runtime must remain independent of the selected framework.

## 6.6 Executions Domain

**Responsibility:** Own the lifecycle and durable business record of an execution.

Owns:

- Execution.
- Execution status.
- Execution events.
- Execution configuration snapshot.
- Cancellation requests.
- Recovery metadata.
- Execution result references.

Does not own:

- Agent definitions.
- Model provider implementation.
- Workflow graph implementation.

Primary use cases:

- Submit execution.
- Start execution.
- Update execution state.
- Request cancellation.
- Complete execution.
- Fail execution.
- Recover execution.

## 6.7 Workflows Domain

**Responsibility:** Coordinate multi-step and multi-agent processes.

Owns:

- Workflow definition.
- Workflow versions.
- Workflow steps.
- Dependencies.
- Routing rules.
- Workflow state.
- Workflow execution coordination.

The domain defines business workflow contracts. The framework adapter handles engine-specific implementation.

## 6.8 Tools Domain

**Responsibility:** Govern capabilities available to agents.

Owns:

- Tool registry.
- Tool definitions.
- Tool input/output schemas.
- Tool risk classifications.
- Tool execution requests.
- Tool authorization coordination.

The Tool Execution Gateway is the mandatory enforcement boundary for tool operations.

## 6.9 Integrations Domain

**Responsibility:** Manage connectivity to external enterprise systems.

Owns:

- Integration registry.
- Connector metadata.
- Connector lifecycle.
- Credential references.
- Connector health.
- Integration-specific configuration.

Does not own:

- Agent reasoning.
- Agent permissions.
- General workflow orchestration.

## 6.10 Approvals Domain

**Responsibility:** Manage human tasks and approval decisions.

Owns:

- Approval tasks.
- Approval decisions.
- Assignment.
- Expiration.
- Decision history.
- Approval policy references.
- Operation checksums.

Approval does not replace authorization.

## 6.11 Policies Domain

**Responsibility:** Evaluate platform and execution policies.

Owns:

- Policy definitions.
- Policy versions.
- Policy evaluation contracts.
- Policy decision records.
- Policy administration lifecycle.

Enforcement remains at the relevant protected boundary.

## 6.12 Audit Domain

**Responsibility:** Maintain durable governance and security audit records.

Owns:

- Audit event contract.
- Audit ingestion.
- Audit persistence.
- Integrity verification.
- Audit querying and retention references.

Operational telemetry and audit events remain distinct.

## 6.13 Observability Domain

**Responsibility:** Provide execution telemetry and operational visibility.

Owns:

- Execution event correlation.
- Trace context propagation.
- Observability integration.
- Trace metadata.
- Operational metrics integration.

It must not expose hidden chain-of-thought.

## 6.14 Cost Management Domain

**Responsibility:** Measure, calculate, attribute, and govern resource consumption.

Owns:

- Usage events.
- Pricing records.
- Cost records.
- Budget definitions.
- Quota enforcement contracts.
- Cost attribution.

## 6.15 Artifacts Domain

**Responsibility:** Manage generated and uploaded execution outputs.

Owns:

- Artifact metadata.
- Artifact versions.
- Storage references.
- Checksums.
- Artifact lifecycle.
- Access coordination.

Binary content is stored in object storage, not directly in ordinary relational records.

## 6.16 Knowledge Domain

**Responsibility:** Manage knowledge sources, ingestion, and retrieval.

Owns:

- Knowledge source registry.
- Ingestion lifecycle.
- Document metadata.
- Chunk metadata.
- Retrieval contracts.
- Provenance.

Authorization must be enforced before content is returned to agent context.

## 6.17 Evaluation Domain

**Responsibility:** Evaluate agents, workflows, and runtime behavior.

Owns:

- Evaluation datasets.
- Evaluation definitions.
- Evaluation runs.
- Scoring results.
- Regression records.
- Improvement recommendations.

Evaluation must not directly modify production configurations.

# 7. Domain Dependency Rules

The following rules are mandatory:

1. Domain modules must not import another domain's infrastructure package.
2. Domain modules must not access another domain's database tables directly.
3. Application services communicate through public interfaces or contracts.
4. Cross-domain state changes must use explicit application orchestration.
5. Infrastructure implementations must not leak ORM entities outside their domain.
6. Framework-specific classes must not leak into domain contracts.
7. API schemas must not become domain entities.
8. Shared modules must remain small and generic.
9. Avoid circular dependencies.
10. External side effects must pass through controlled adapters.

## 7.1 Dependency direction

```mermaid
flowchart TD
    API["API Layer"]
    APP["Application Layer"]
    DOMAIN["Domain Layer"]
    PORTS["Repository and Service Interfaces"]
    INFRA["Infrastructure Adapters"]
    EXT["External Systems"]

    API --> APP
    APP --> DOMAIN
    APP --> PORTS
    INFRA --> PORTS
    INFRA --> EXT
```

The domain does not depend on infrastructure.

# 8. Application Service Design

## 8.1 Use-case-oriented design

Application services should represent meaningful business operations.

Examples:

| Domain | Use Case |
|---|---|
| Agents | CreateAgent |
| Agents | ValidateAgentDefinition |
| Agents | PublishAgent |
| Models | PublishModelProfile |
| Executions | SubmitExecution |
| Executions | CancelExecution |
| Workflows | PublishWorkflow |
| Tools | AuthorizeToolExecution |
| Approvals | ApproveOperation |
| Integrations | RegisterIntegration |
| Audit | RecordAuditEvent |
| Cost Management | RecordUsage |

## 8.2 Command and query separation

Use commands for operations that change state.

Examples:

- CreateAgentCommand.
- PublishAgentCommand.
- SubmitExecutionCommand.
- CancelExecutionCommand.

Use queries for read operations.

Examples:

- GetAgentQuery.
- ListAgentsQuery.
- GetExecutionQuery.
- GetExecutionTraceQuery.

A full CQRS infrastructure is not required for the MVP. The distinction is useful for clear application contracts.

## 8.3 Application service example

```python
class PublishAgent:
    def __init__(
        self,
        agent_repository,
        definition_validator,
        authorization_service,
        event_publisher,
        unit_of_work,
    ):
        self.agent_repository = agent_repository
        self.definition_validator = definition_validator
        self.authorization_service = authorization_service
        self.event_publisher = event_publisher
        self.unit_of_work = unit_of_work

    async def execute(self, command, principal):
        await self.authorization_service.require(
            principal=principal,
            action="agent.publish",
            resource_id=command.agent_id,
        )

        async with self.unit_of_work:
            agent = await self.agent_repository.get(
                command.agent_id
            )

            if agent is None:
                raise AgentNotFound()

            self.definition_validator.validate(agent.definition)

            version = agent.publish()

            await self.agent_repository.save(agent)

            await self.event_publisher.publish(
                version.published_event()
            )

            return version
```

This example illustrates responsibilities, not a final implementation contract. The event publication must be made reliable through the transaction and outbox design described later.

# 9. Repository Interfaces

Repositories abstract persistence from domain and application logic.

Example:

```python
from typing import Protocol


class AgentRepository(Protocol):
    async def get(self, agent_id: str):
        ...

    async def list(self, tenant_id: str, filters=None):
        ...

    async def save(self, agent):
        ...

    async def exists(self, tenant_id: str, name: str) -> bool:
        ...
```

Rules:

- Repositories are owned by their domain.
- Queries must apply tenant scoping.
- Repositories return domain models or application DTOs, not SQLAlchemy sessions or ORM objects.
- Persistence-specific details stay in infrastructure.
- Repository methods should reflect business access patterns.
- Avoid generic repositories that hide important domain semantics.

# 10. Unit of Work and Transaction Boundaries

## 10.1 Unit of Work

A use case that changes multiple records within one domain should define a transaction boundary.

The Unit of Work coordinates:

- Database session.
- Transaction begin.
- Commit.
- Rollback.

Example contract:

```python
from typing import Protocol


class UnitOfWork(Protocol):
    async def __aenter__(self):
        ...

    async def __aexit__(self, exc_type, exc, tb):
        ...

    async def commit(self):
        ...

    async def rollback(self):
        ...
```

## 10.2 Transaction rules

- Transactions should be short.
- Do not keep database transactions open during LLM calls.
- Do not keep database transactions open during external connector calls.
- Persist execution intent before queue publication.
- Use an outbox for reliable message publication.
- External operations require idempotency or reconciliation.
- Cross-domain workflows should use explicit orchestration rather than distributed database transactions.

# 11. Event Architecture

## 11.1 Event categories

Distinguish:

**Domain events**

Represent meaningful facts within a domain.

Examples:

- AgentPublished.
- ExecutionStarted.
- ExecutionCompleted.
- ApprovalGranted.

**Integration events**

Represent facts published for other modules or processes.

Examples:

- ExecutionSubmitted.
- ApprovalDecisionRecorded.
- AgentVersionPublished.

**Operational telemetry**

Represents runtime observations such as duration, retry, and provider latency.

**Security audit events**

Represent security-relevant actions and outcomes.

These categories may share correlation identifiers but must retain distinct semantics and storage requirements.

## 11.2 Event envelope

```python
from datetime import datetime
from typing import Any
from uuid import UUID


class EventEnvelope:
    event_id: UUID
    event_type: str
    event_version: int
    tenant_id: UUID | None
    aggregate_id: UUID | None
    correlation_id: UUID | None
    causation_id: UUID | None
    occurred_at: datetime
    payload: dict[str, Any]
```

Use validated schemas for actual implementations.

## 11.3 Initial event catalog

| Event | Producer | Consumer |
|---|---|---|
| AgentPublished | Agents | Executions, workflows |
| ModelProfilePublished | Models | Runtime |
| ExecutionSubmitted | Executions | Workers |
| ExecutionStarted | Executions | Observability |
| AgentInvocationStarted | Runtime | Observability |
| ToolExecutionRequested | Runtime | Tools |
| ToolExecutionCompleted | Tools | Runtime, observability |
| ApprovalRequested | Workflows | Approvals |
| ApprovalDecisionRecorded | Approvals | Workflows, audit |
| ExecutionCompleted | Executions | Observability, FinOps |
| UsageRecorded | Runtime | Cost Management |

## 11.4 Transactional outbox

When a state change must produce an integration event:

1. Persist the domain change.
2. Persist an outbox record in the same database transaction.
3. Commit.
4. A publisher reads pending outbox records.
5. Publish the event.
6. Mark the record as published.
7. Consumers deduplicate using event ID.

This avoids the dual-write problem between PostgreSQL and RabbitMQ.

# 12. Background Worker Architecture

Workers must reuse application services and domain rules rather than implementing business behavior independently.

Recommended initial organization:

```text
workers/
├── worker_main.py
├── consumers/
│   ├── execution_consumer.py
│   └── evaluation_consumer.py
├── handlers/
│   ├── execute_workflow.py
│   └── execute_agent.py
└── scheduling/
```

Responsibilities:

- Consume messages.
- Validate message schemas.
- Resolve trusted execution context.
- Acquire execution ownership.
- Invoke application use cases.
- Persist progress.
- Handle retries.
- Acknowledge successful processing.
- Route terminal failures to appropriate handling.

Worker code must not bypass application authorization or policy enforcement.

# 13. Security Architecture Within the Backend

## 13.1 Authentication

Authentication middleware or dependencies establish a trusted principal from the configured identity provider.

The principal should include:

- Subject ID.
- Issuer.
- Authentication context.
- Relevant group or role claims.
- Tenant membership references where trusted.
- Correlation information.

Claims from the identity provider must be validated and mapped to platform authorization data.

## 13.2 Authorization

Use RBAC and ABAC.

Authorization decisions consider:

- Principal.
- Tenant.
- Agent.
- Workflow.
- Resource.
- Operation.
- Environment.
- Data classification.
- Execution context.

Do not rely exclusively on frontend route protection or API gateway policy.

## 13.3 Worker identity

A worker must use an explicit workload identity.

Never assume a queued message is trusted merely because it originated from the internal broker.

Validate:

- Message schema.
- Tenant ownership.
- Execution ownership.
- Configuration references.
- Worker capability.
- Authorization context.

## 13.4 Tool execution boundary

The Tool Execution Gateway must enforce:

- Tool registration.
- Input validation.
- Permission evaluation.
- Resource authorization.
- Policy evaluation.
- Approval requirements.
- Rate limits.
- Credential resolution.
- Output sanitization.
- Audit and tracing.

## 13.5 Secret management

- Store secret references in configuration.
- Retrieve secret values from an approved secret manager.
- Do not store raw secrets in agent definitions.
- Do not include secrets in logs, traces, errors, or model context.
- Apply least-privilege credentials.

# 14. Error Handling Standards

Use structured application exceptions.

Example categories:

| Category | Example |
|---|---|
| Validation | InvalidAgentDefinition |
| Not found | AgentNotFound |
| Authorization | PermissionDenied |
| Conflict | AgentVersionConflict |
| Policy | PolicyDenied |
| Resource limits | ExecutionLimitExceeded |
| Dependency | ModelProviderUnavailable |
| Persistence | RepositoryUnavailable |
| Execution | AgentExecutionFailed |

API mapping:

| Error | HTTP Status |
|---|---:|
| Invalid request | 400 |
| Unauthenticated | 401 |
| Unauthorized | 403 |
| Not found | 404 |
| Conflict | 409 |
| Rate limited | 429 |
| Dependency unavailable | 503 |
| Unexpected internal error | 500 |

Never return internal stack traces, secrets, provider credentials, or sensitive connector responses to users.

# 15. Configuration Management

Use environment variables for deployment-specific settings.

Use typed configuration classes and validate required values at startup.

Example:

```python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    environment: str = "development"

    database_url: str
    redis_url: str
    rabbitmq_url: str

    model_gateway_url: str

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )
```

Rules:

- `.env` is for local development only.
- `.env.example` contains safe placeholders.
- Production secrets come from a secret manager.
- Agent definitions are not environment variables.
- Business configuration belongs to versioned domain configuration.
- Configuration precedence follows the platform configuration governance rules.

# 16. Database and Persistence Conventions

Use SQLAlchemy for relational persistence and Alembic for schema migrations.

Recommended conventions:

- UUID identifiers.
- UTC timestamps.
- Explicit tenant ownership.
- Foreign-key constraints.
- Unique constraints for business invariants.
- Optimistic concurrency for mutable drafts.
- Immutable published version records.
- Indexed status and tenant fields.
- JSONB only where flexible structured data is justified.
- Avoid embedding large files in database records.

All tenant-owned queries must include tenant scope and be covered by authorization tests.

Where suitable, PostgreSQL row-level security may provide additional defense in depth. It does not replace application-level authorization.

# 17. API Module Organization

Each domain exposes its own routes and schemas.

Example:

```text
agents/
└── api/
    ├── routes.py
    ├── schemas/
    │   ├── requests.py
    │   └── responses.py
    └── dependencies.py
```

The root API router aggregates domain routers:

```python
from fastapi import APIRouter

from agent_harness.agents.api.routes import router as agents_router
from agent_harness.executions.api.routes import router as executions_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(
    agents_router,
    prefix="/agents",
    tags=["Agents"],
)

api_router.include_router(
    executions_router,
    prefix="/executions",
    tags=["Executions"],
)
```

Routes call application services through dependency injection.

They must not create their own business transactions or bypass domain authorization.

# 18. Dependency Injection

Use FastAPI dependency injection at the API boundary and explicit constructors for application services.

Avoid:

- Global mutable service instances.
- Hidden service locators.
- Direct database access from route handlers.
- Import-time connections to external systems.

Application services should receive dependencies explicitly.

Worker processes should use the same composition root or a worker-specific composition root that wires the same interfaces.

# 19. Testing Architecture

## 19.1 Unit tests

Test:

- Domain invariants.
- State transitions.
- Value object validation.
- Policy behavior.
- Application service decisions.

No database or external network should be required for pure domain unit tests.

## 19.2 Integration tests

Test:

- SQLAlchemy repositories.
- Database constraints.
- Transaction behavior.
- Outbox publication.
- Broker consumers.
- Redis adapters.
- External adapter contracts.

## 19.3 API tests

Test:

- Authentication.
- Authorization.
- Validation.
- Tenant isolation.
- Error mapping.
- Pagination.
- Idempotency.

## 19.4 Architecture tests

Automate checks that:

- Domain modules do not import infrastructure.
- Domain modules do not import FastAPI.
- Domain modules do not import LangGraph.
- Domain modules do not import another domain's private packages.
- Circular dependencies are avoided.

## 19.5 Security tests

Include:

- Cross-tenant access attempts.
- Unauthorized tool requests.
- Expired and replayed approvals.
- Invalid workload identity.
- Secret redaction.
- Prompt injection through external content.
- Duplicate message handling.
- Unsafe retries.

# 20. Logging and Observability

Use structured logs with consistent fields:

- Timestamp.
- Severity.
- Service.
- Environment.
- Tenant reference where authorized.
- User or workload reference.
- Execution ID.
- Agent ID.
- Workflow ID.
- Correlation ID.
- Trace ID.
- Operation.
- Outcome.

Do not include:

- Access tokens.
- Passwords.
- Raw secrets.
- Unredacted sensitive payloads.
- Hidden chain-of-thought.

Use OpenTelemetry for distributed traces and metrics.

Audit events must use the dedicated audit contract and persistence strategy.

# 21. Backend Coding Standards

## 21.1 Python conventions

- Python type annotations are mandatory for public interfaces.
- Use async I/O for network and database operations.
- Use `Protocol` for relevant ports.
- Use Pydantic for boundary validation.
- Keep domain models independent of Pydantic where practical.
- Avoid oversized service classes.
- Avoid circular imports.
- Prefer explicit error handling.
- Keep functions focused.

## 21.2 Naming conventions

| Element | Convention | Example |
|---|---|---|
| Package | snake_case | `cost_management` |
| Module | snake_case | `agent_repository.py` |
| Class | PascalCase | `AgentRepository` |
| Function | snake_case | `publish_agent` |
| Constant | UPPER_SNAKE_CASE | `MAX_ITERATIONS` |
| Test | `test_*.py` | `test_publish_agent.py` |

## 21.3 Dependency management

Use `uv` for all Python dependency operations.

Typical commands:

```bash
cd backend

uv sync

uv run pytest

uv run ruff check src tests

uv run mypy src
```

Pin and review dependencies through the project lockfile.

## 21.4 Code quality

Require:

- Formatting.
- Linting.
- Type checking.
- Unit tests.
- Integration tests where relevant.
- Security scanning.
- Dependency review.

# 22. Module Implementation Order

| Order | Module | Initial Deliverable |
|---|---|---|
| 1 | shared | Common contracts and infrastructure abstractions |
| 2 | identity | Principal and authorization context |
| 3 | tenants | Tenant and membership resolution |
| 4 | agents | Agent definitions and versioning |
| 5 | models | Model profile management |
| 6 | executions | Durable execution lifecycle |
| 7 | runtime | Framework-independent runtime |
| 8 | workflows | Sequential workflow orchestration |
| 9 | policies | Tool and execution policy enforcement |
| 10 | tools | Tool registry and gateway |
| 11 | integrations | Initial enterprise connector |
| 12 | approvals | Human approval lifecycle |
| 13 | audit | Security audit persistence |
| 14 | observability | Execution events and trace integration |
| 15 | cost_management | Usage and estimated cost |
| 16 | artifacts | Execution artifact storage |

Some cross-cutting capabilities, especially security and audit, must be introduced earlier than their position in this table suggests. The table describes logical domain implementation order, not permission to defer foundational controls.

# 23. Architectural Guardrails

The following practices are prohibited:

- Direct SQL queries from API routes.
- Direct LangGraph imports from business domains.
- Direct provider SDK calls from agent business logic.
- Direct enterprise API calls from agent runtime.
- Unscoped tenant-owned repository queries.
- Authorization based solely on frontend controls.
- Long-running LLM calls inside database transactions.
- Publishing messages without reliable persistence of publication intent.
- Retrying external operations without idempotency or reconciliation.
- Storing raw secrets in configuration records.
- Using Redis as the only durable execution store.
- Sharing ORM models across domain boundaries.
- Exposing hidden chain-of-thought as execution explainability.

# 24. Definition of Done

A backend module is complete when:

- Its ownership and responsibilities are documented.
- Public interfaces are defined.
- Domain invariants are implemented.
- Application use cases are implemented.
- Persistence is isolated behind repository interfaces.
- API routes use application services.
- Authorization is enforced.
- Tenant isolation is tested.
- Events are emitted where required.
- Errors follow the shared contract.
- Structured observability is available.
- Unit and integration tests pass.
- Architecture dependency rules are satisfied.
- Documentation is updated.

# 25. Open Architecture Decisions

The following decisions require ADRs or validation during implementation:

| ID | Decision | Initial Position |
|---|---|---|
| ADR-BE-01 | Modular monolith versus microservices | Modular monolith |
| ADR-BE-02 | ORM | SQLAlchemy |
| ADR-BE-03 | Database migrations | Alembic |
| ADR-BE-04 | Dependency injection | Explicit constructors and FastAPI DI |
| ADR-BE-05 | Message broker | RabbitMQ |
| ADR-BE-06 | Durable workflow engine | LangGraph adapter initially |
| ADR-BE-07 | Long-running orchestration | Evaluate Temporal if required |
| ADR-BE-08 | Database tenant isolation | Application authorization plus PostgreSQL defense in depth |
| ADR-BE-09 | Event delivery | Transactional outbox |
| ADR-BE-10 | API contract generation | OpenAPI with generated frontend types |

# 26. Final Architecture Decision

The Agent Harness backend will use a domain-oriented modular monolith with ports-and-adapters principles.

The architecture will maintain clear separation between:

- Domain business rules.
- Application use cases.
- API contracts.
- Persistence.
- Messaging.
- Agent frameworks.
- LLM providers.
- Enterprise integrations.

The API and worker processes will share the same application and domain contracts while operating independently.

Framework-specific code will be isolated behind adapters. Enterprise operations will pass through controlled execution gateways. Durable execution state, authorization, audit, and observability will be owned by the platform rather than delegated entirely to external frameworks.

**The backend must remain a platform foundation, not become a collection of framework-specific agent scripts.**
