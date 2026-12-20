# Agent Harness Backend API & Database Implementation Standards

**Document ID:** DOC-98  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Backend Engineering Standards

---

# 1. Purpose

This document establishes the implementation standards for the Agent Harness backend.

It defines:

- Python project conventions.
- FastAPI application organization.
- SQLAlchemy model implementation.
- Pydantic API schemas.
- Repository patterns.
- Application service boundaries.
- Dependency injection.
- Transaction management.
- Asynchronous database access.
- Database migrations.
- API error handling.
- Security and authorization integration.
- Testing standards.
- Logging and observability.
- Development and CI/CD conventions.

The objective is to ensure that backend development remains consistent, testable, secure, and maintainable as the platform grows.

# 2. Technology Baseline

| Area | Technology |
|---|---|
| Language | Python |
| Dependency management | uv |
| API framework | FastAPI |
| ORM | SQLAlchemy 2.x |
| Database | PostgreSQL |
| Database driver | asyncpg |
| API validation | Pydantic v2 |
| Migrations | Alembic |
| Authentication | OIDC integration |
| Authorization | RBAC + ABAC |
| Testing | pytest |
| Async testing | pytest-asyncio |
| HTTP testing | HTTPX |
| Database testing | PostgreSQL |
| Formatting | Ruff |
| Static analysis | Ruff |
| Type checking | mypy or Pyright |
| Observability | OpenTelemetry |

Pin and lock dependencies using `uv.lock`.

# 3. Backend Architecture

The backend follows a modular monolith with ports-and-adapters architecture.

```mermaid
flowchart TB
    HTTP["HTTP / FastAPI"]
    API["API Routers"]
    APP["Application Services"]
    DOMAIN["Domain Models and Rules"]
    PORTS["Repository and Integration Ports"]
    ADAPTERS["Infrastructure Adapters"]
    DB["PostgreSQL"]
    BROKER["Message Broker"]
    CACHE["Redis"]
    STORAGE["Object Storage"]

    HTTP --> API
    API --> APP
    APP --> DOMAIN
    APP --> PORTS
    PORTS --> ADAPTERS
    ADAPTERS --> DB
    ADAPTERS --> BROKER
    ADAPTERS --> CACHE
    ADAPTERS --> STORAGE
```

## 3.1 Dependency rules

- API depends on application services.
- Application services depend on domain abstractions.
- Domain must not depend on FastAPI or SQLAlchemy.
- Infrastructure implements repository and external service interfaces.
- API schemas must not become domain entities.
- Database models must not become API response models.
- Framework-specific agent code must remain behind runtime adapters.

# 4. Project Structure

Recommended structure:

```text
backend/
├── pyproject.toml
├── uv.lock
├── alembic.ini
├── migrations/
│   ├── env.py
│   └── versions/
│
├── src/
│   └── agent_harness/
│       ├── main.py
│       ├── bootstrap.py
│       │
│       ├── api/
│       │   ├── dependencies/
│       │   ├── middleware/
│       │   ├── errors/
│       │   └── v1/
│       │
│       ├── application/
│       │   ├── common/
│       │   └── services/
│       │
│       ├── domain/
│       │   ├── common/
│       │   └── events/
│       │
│       ├── infrastructure/
│       │   ├── database/
│       │   │   ├── base.py
│       │   │   ├── session.py
│       │   │   └── models/
│       │   ├── repositories/
│       │   ├── messaging/
│       │   ├── cache/
│       │   └── storage/
│       │
│       └── modules/
│           ├── identity/
│           ├── tenancy/
│           ├── agents/
│           ├── models/
│           ├── workflows/
│           ├── executions/
│           ├── tools/
│           ├── integrations/
│           ├── approvals/
│           ├── policies/
│           ├── artifacts/
│           ├── observability/
│           ├── cost_management/
│           └── evaluation/
│
└── tests/
    ├── unit/
    ├── integration/
    ├── api/
    ├── security/
    └── contract/
```

Each module should organize its implementation around domain responsibilities rather than creating a large global collection of unrelated services.

# 5. Python Project Configuration

Use `uv` for dependency management and execution.

Example initialization:

```bash
uv init --package
uv add fastapi "uvicorn[standard]"
uv add sqlalchemy asyncpg alembic
uv add pydantic-settings
uv add httpx
uv add --dev pytest pytest-asyncio
uv add --dev ruff mypy
uv lock
```

Example commands:

```bash
# Install dependencies
uv sync

# Run the API
uv run uvicorn agent_harness.main:app --reload

# Run tests
uv run pytest

# Run linting
uv run ruff check .

# Format code
uv run ruff format .

# Type checking
uv run mypy src
```

Production dependencies must be locked and reproducible.

# 6. Configuration Management

Use Pydantic Settings for application configuration.

Example:

```python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    environment: str = "development"
    database_url: str
    redis_url: str
    api_prefix: str = "/api/v1"


settings = Settings()
```

Standards:

- Configuration comes from environment-specific sources.
- Secrets are retrieved from an approved secrets manager.
- Never commit `.env` files containing secrets.
- Validate mandatory configuration during application startup.
- Avoid reading environment variables throughout business logic.
- Separate environment configuration from tenant configuration.
- Do not store credentials in agent or workflow definitions.

# 7. SQLAlchemy Database Models

Use SQLAlchemy 2.x declarative mappings.

## 7.1 Base model

Example:

```python
from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import DateTime, func
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
```

Use database-generated timestamps where appropriate.

For complex update semantics, explicitly maintain `updated_at` in application or database logic and test it.

## 7.2 Tenant-aware models

Example:

```python
from uuid import UUID, uuid4

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column


class AgentModel(Base, TimestampMixin):
    __tablename__ = "agents"

    __table_args__ = (
        UniqueConstraint(
            "tenant_id",
            "name",
            name="uq_agents_tenant_name",
        ),
        UniqueConstraint(
            "tenant_id",
            "id",
            name="uq_agents_tenant_id",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    tenant_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("tenancy.tenants.id"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
```

Tenant-owned foreign key relationships should use composite tenant-aware constraints where practical.

A tenant identifier on a model is not sufficient by itself. Repository queries and authorization must enforce ownership.

# 8. Pydantic API Schemas

API contracts must be separate from SQLAlchemy models.

Use Pydantic v2.

## 8.1 Create schema

```python
from pydantic import BaseModel, Field


class AgentCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    description: str | None = None
```

## 8.2 Response schema

```python
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AgentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    status: str
    created_at: datetime
```

## 8.3 Schema conventions

Organize schemas by operation:

- Create.
- Update.
- Response.
- List item.
- Detail.
- Filter.
- Command.

Avoid using one schema for all operations.

Do not expose internal database fields unnecessarily.

Use explicit response models on FastAPI routes.

# 9. Repository Pattern

Repositories provide persistence operations.

They should not contain application workflow orchestration or HTTP behavior.

Example interface:

```python
from abc import ABC, abstractmethod
from uuid import UUID


class AgentRepository(ABC):

    @abstractmethod
    async def get_by_id(
        self,
        tenant_id: UUID,
        agent_id: UUID,
    ):
        raise NotImplementedError

    @abstractmethod
    async def add(self, agent):
        raise NotImplementedError
```

Example SQLAlchemy adapter:

```python
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


class SqlAlchemyAgentRepository:

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(
        self,
        tenant_id: UUID,
        agent_id: UUID,
    ):
        statement = select(AgentModel).where(
            AgentModel.id == agent_id,
            AgentModel.tenant_id == tenant_id,
        )

        result = await self.session.execute(statement)

        return result.scalar_one_or_none()
```

Standards:

- Repository methods require tenant context for tenant-owned data.
- Queries must enforce tenant ownership.
- Avoid returning unbounded collections.
- Use explicit query methods for common access patterns.
- Avoid exposing SQLAlchemy sessions outside infrastructure/application transaction boundaries.
- Do not implement generic repositories that hide important domain semantics.

# 10. Application Service Layer

Application services implement use cases.

Example:

```python
from uuid import UUID


class CreateAgentService:

    def __init__(self, agent_repository):
        self.agent_repository = agent_repository

    async def execute(
        self,
        tenant_id: UUID,
        name: str,
        description: str | None,
    ):
        existing = await self.agent_repository.get_by_name(
            tenant_id,
            name,
        )

        if existing:
            raise AgentAlreadyExistsError()

        agent = Agent(
            tenant_id=tenant_id,
            name=name,
            description=description,
        )

        await self.agent_repository.add(agent)

        return agent
```

Application services are responsible for:

- Coordinating domain operations.
- Enforcing use-case preconditions.
- Calling domain services.
- Managing transactions through an explicit unit of work.
- Publishing application events through the outbox.
- Returning application results.

Do not place business logic inside FastAPI route functions.

# 11. Dependency Injection

Use FastAPI dependencies to construct application services.

Example:

```python
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession


async def get_agent_repository(
    session: AsyncSession = Depends(get_db_session),
):
    return SqlAlchemyAgentRepository(session)


async def get_create_agent_service(
    repository=Depends(get_agent_repository),
):
    return CreateAgentService(repository)
```

For complex applications, use a composition root or explicit dependency container.

Avoid:

- Global mutable service instances.
- Hidden service locators.
- Circular dependency construction.
- Business logic in dependency functions.

# 12. Asynchronous Database Access

Use asynchronous SQLAlchemy sessions for FastAPI request handling.

Example:

```python
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

engine = create_async_engine(
    settings.database_url,
    pool_pre_ping=True,
)

SessionFactory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)
```

Session dependency:

```python
async def get_db_session():
    async with SessionFactory() as session:
        yield session
```

Standards:

- Use one session per request or explicit unit of work.
- Do not share sessions between concurrent tasks.
- Do not hold transactions open during LLM calls or external HTTP requests.
- Use bounded database connection pools.
- Configure statement and connection timeouts.
- Close sessions reliably.
- Avoid synchronous database calls inside async request handlers.

# 13. Transaction Management

Define transaction boundaries at the application use-case level.

Example:

```python
async with session.begin():
    agent = await agent_repository.add(agent)
    await audit_repository.add(audit_event)
    await outbox_repository.add(event)
```

The transaction should cover related database changes.

It should not remain open while:

- Calling an LLM.
- Waiting for human approval.
- Running an external integration.
- Executing a long workflow.
- Waiting for a message broker response.

Use the transactional outbox for reliable event publication.

## 13.1 Unit of Work

The Unit of Work coordinates repositories participating in a transaction.

It should provide:

- Session lifecycle.
- Transaction begin.
- Commit.
- Rollback.
- Repository access.

Use explicit ownership of transaction boundaries to avoid accidental double commits.

# 14. API Router Implementation

Routers should be thin.

Example:

```python
from fastapi import APIRouter, Depends, status

router = APIRouter(
    prefix="/agents",
    tags=["Agents"],
)


@router.post(
    "",
    response_model=AgentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_agent(
    request: AgentCreateRequest,
    service=Depends(get_create_agent_service),
    context=Depends(get_request_context),
):
    agent = await service.execute(
        tenant_id=context.tenant_id,
        name=request.name,
        description=request.description,
    )

    return AgentResponse.model_validate(agent)
```

The actual implementation must also enforce the relevant agent creation permission and tenant policy.

# 15. Error Handling

Define domain and application exceptions independently of HTTP.

Example:

```python
class AgentNotFoundError(Exception):
    pass


class AgentAlreadyExistsError(Exception):
    pass
```

Map exceptions to standardized HTTP responses through centralized exception handlers.

Use RFC 9457 Problem Details.

Example mapping:

| Exception | HTTP Status |
|---|---|
| Resource not found | 404 |
| Duplicate resource | 409 |
| Validation error | 422 |
| Permission denied | 403 |
| Authentication failure | 401 |
| Quota exceeded | 429 |
| Dependency unavailable | 503 |
| Unexpected error | 500 |

Never expose internal stack traces to API consumers.

# 16. Authentication and Authorization Integration

Implement shared dependencies for:

- Current principal.
- Tenant context.
- User permissions.
- Agent identity.
- Workload identity.
- Resource authorization.

Example:

```python
class RequestContext:
    def __init__(
        self,
        user_id,
        tenant_id,
        permissions,
        correlation_id,
    ):
        self.user_id = user_id
        self.tenant_id = tenant_id
        self.permissions = permissions
        self.correlation_id = correlation_id
```

Authorization should use policy-aware services rather than scattered role-name checks.

For sensitive operations, reauthorize at the point where the operation is actually executed.

The API permission check does not replace Tool Execution Gateway authorization.

# 17. Database Migration Standards

Use Alembic for all schema changes.

Commands:

```bash
# Create migration
uv run alembic revision --autogenerate -m "add agent versions"

# Review migration and apply
uv run alembic upgrade head

# Inspect current revision
uv run alembic current

# Inspect migration history
uv run alembic history
```

Autogenerated migrations must be reviewed.

Never assume Alembic detects every required schema change.

Migration requirements:

- Explicit naming conventions.
- Foreign key validation.
- Index review.
- Backward compatibility.
- Safe data backfills.
- Expand-and-contract for breaking changes.
- Migration testing against PostgreSQL.
- Rollback strategy where technically possible.

Do not automatically downgrade production migrations as a generic rollback mechanism. Prefer forward fixes when data loss or incompatible changes are possible.

# 18. Database Naming Standards

| Object | Convention | Example |
|---|---|---|
| Table | plural snake_case | `agent_versions` |
| Column | snake_case | `created_at` |
| Primary key | `pk_<table>` | `pk_agents` |
| Foreign key | `fk_<table>_<column>` | `fk_executions_agent_id` |
| Unique | `uq_<table>_<columns>` | `uq_agents_tenant_name` |
| Index | `ix_<table>_<columns>` | `ix_executions_status` |
| Check | `ck_<table>_<name>` | `ck_cost_amount_positive` |

Apply consistent naming conventions through SQLAlchemy metadata.

# 19. Background Processing

Long-running operations must be executed outside HTTP request handlers.

The API should:

1. Validate the request.
2. Persist the execution.
3. Persist an outbox event.
4. Commit the transaction.
5. Return an execution identifier.

A worker consumes the event and executes the work.

The worker must use:

- Its own database session.
- Explicit execution identity.
- Tenant context.
- Pinned configuration versions.
- Policy enforcement.
- Execution limits.
- Durable checkpointing.

Do not pass live SQLAlchemy sessions between workers.

# 20. Testing Standards

## 20.1 Unit tests

Test:

- Domain behavior.
- Application use cases.
- Validation.
- State transitions.
- Policy decisions.
- Error conditions.

Use fakes or mocks at external boundaries.

## 20.2 Repository integration tests

Use real PostgreSQL.

Test:

- CRUD operations.
- Constraints.
- Relationships.
- Transactions.
- Concurrent updates.
- Tenant filtering.
- RLS policies.
- JSONB behavior.

## 20.3 API tests

Use HTTPX and FastAPI test application configuration.

Test:

- Request validation.
- Response schemas.
- Authentication.
- Authorization.
- Error mapping.
- Pagination.
- Idempotency.
- Rate limiting.

## 20.4 Migration tests

Run migrations against a clean PostgreSQL database.

Also test upgrades from supported previous schema revisions.

## 20.5 Security tests

Test:

- Cross-tenant resource access.
- Privilege escalation.
- Missing permission.
- Unauthorized tool invocation.
- Expired approval.
- Approval replay.
- Sensitive data exposure.
- Database connection context leakage.

# 21. Logging and Observability

Use structured logging.

Every request and execution should have appropriate correlation identifiers.

Recommended fields:

- Timestamp.
- Severity.
- Service.
- Environment.
- Tenant ID where permitted.
- User or workload reference.
- Correlation ID.
- Trace ID.
- Execution ID.
- Operation.
- Error code.

Do not log:

- Secrets.
- Access tokens.
- Raw credentials.
- Unredacted sensitive payloads.
- Full prompts and outputs by default.

Use OpenTelemetry for traces and metrics.

Security audit records must be persisted through the audit domain, not only through application logs.

# 22. Code Quality Standards

Mandatory:

- Type annotations for public functions.
- Explicit return types.
- Small, focused functions.
- Clear domain naming.
- No circular imports.
- No hidden database access.
- No business logic in routers.
- No unbounded database queries.
- No unmanaged background tasks in API processes.
- No hardcoded secrets.
- No unnecessary abstraction layers.

Avoid premature generic frameworks.

Prefer straightforward implementations that preserve domain boundaries.

# 23. CI Quality Gates

Every backend pull request should run:

1. Dependency lock validation.
2. Ruff linting.
3. Ruff formatting check.
4. Static type checking.
5. Unit tests.
6. Integration tests.
7. API contract tests.
8. Migration checks.
9. Security scanning.
10. Coverage reporting.

Recommended commands:

```bash
uv sync --locked
uv run ruff check .
uv run ruff format --check .
uv run mypy src
uv run pytest
```

# 24. Implementation Sequence

| ID | Workstream | Deliverable |
|---|---|---|
| BE-01 | Python foundation | Project and dependency setup |
| BE-02 | Application configuration | Settings and environment handling |
| BE-03 | Database foundation | SQLAlchemy and session lifecycle |
| BE-04 | Migrations | Alembic configuration |
| BE-05 | Common domain contracts | IDs, errors and shared abstractions |
| BE-06 | Identity and tenancy | Tenant and principal context |
| BE-07 | Repository foundation | Repository and Unit of Work |
| BE-08 | API foundation | FastAPI routers and exception handlers |
| BE-09 | Agent management | Agent CRUD and versions |
| BE-10 | Model management | Model profile APIs |
| BE-11 | Workflow management | Workflow definitions and versions |
| BE-12 | Execution persistence | Durable execution records |
| BE-13 | Messaging | Transactional outbox and worker |
| BE-14 | Approval management | Approval APIs and state transitions |
| BE-15 | Policy enforcement | Policy decision and enforcement integration |
| BE-16 | Observability | Tracing and structured telemetry |
| BE-17 | FinOps | Usage metering and cost records |
| BE-18 | Production hardening | Security, performance and recovery |

# 25. Definition of Done

The backend implementation foundation is complete when:

- Python dependencies are managed using uv.
- Application layers are separated.
- SQLAlchemy models are independent of API schemas.
- Pydantic schemas are explicitly defined.
- Repository interfaces and implementations are separated.
- Transaction boundaries are explicit.
- Async database access works correctly.
- Tenant context is enforced.
- Authorization is centralized and testable.
- Alembic migrations are operational.
- Error responses are standardized.
- Long-running work is delegated to workers.
- Outbox publication is reliable.
- Tests run against PostgreSQL.
- CI quality gates are operational.
- Sensitive information is protected.
- OpenAPI contracts are reproducible.

# 26. Final Architecture Decision

The backend will use Python, FastAPI, SQLAlchemy 2.x, Pydantic v2, PostgreSQL, and Alembic.

The implementation will follow a modular architecture with explicit domain, application, API, and infrastructure boundaries.

Database access will use asynchronous SQLAlchemy sessions, with explicit application-level transaction management.

Repositories own persistence operations. Application services own use cases. Routers own HTTP translation.

**The backend must remain framework-independent at the domain and application boundaries, tenant-safe by design, and durable for long-running agent execution.**
