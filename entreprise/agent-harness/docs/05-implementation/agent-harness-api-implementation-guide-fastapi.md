# Agent Harness API Implementation Guide with FastAPI

**Document ID:** DOC-101  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Backend Engineering / API Implementation

---

# 1. Purpose

This document defines how to implement the Agent Harness REST API using Python, FastAPI, Pydantic v2, SQLAlchemy 2.x, and PostgreSQL.

It establishes reusable patterns for:

- Application initialization.
- API routing.
- Request and response schemas.
- Dependency injection.
- Authentication and authorization.
- Tenant context.
- Application services.
- Repository access.
- Database transactions.
- Error handling.
- Pagination and filtering.
- Idempotency.
- Optimistic concurrency.
- Asynchronous execution submission.
- SSE event streaming.
- API testing.
- OpenAPI documentation.

The implementation must follow the architecture established in DOC-98 and the API contracts established in DOC-100.

# 2. Technology Stack

| Area | Technology |
|---|---|
| Language | Python |
| Dependency management | uv |
| API framework | FastAPI |
| Validation | Pydantic v2 |
| ORM | SQLAlchemy 2.x |
| Database | PostgreSQL |
| Async driver | asyncpg |
| Migrations | Alembic |
| Authentication | OIDC |
| Authorization | RBAC + ABAC |
| Testing | pytest + HTTPX |
| API documentation | OpenAPI |
| Observability | OpenTelemetry |
| Linting | Ruff |
| Type checking | mypy or Pyright |

Use the versions approved by the project's dependency and compatibility policy. Pin production dependencies through the project lockfile.

# 3. Backend Architecture

Use a modular monolith with ports-and-adapters architecture.

```mermaid
flowchart TB
    CLIENT["API Client"]
    ROUTER["FastAPI Router"]
    DEP["API Dependencies"]
    SCHEMA["Pydantic Schemas"]
    SERVICE["Application Service"]
    DOMAIN["Domain Model"]
    REPO["Repository Interface"]
    ADAPTER["SQLAlchemy Repository"]
    DB[("PostgreSQL")]

    CLIENT --> ROUTER
    ROUTER --> DEP
    ROUTER --> SCHEMA
    ROUTER --> SERVICE
    SERVICE --> DOMAIN
    SERVICE --> REPO
    REPO --> ADAPTER
    ADAPTER --> DB
```

## 3.1 Dependency direction

```text
API
  ↓
Application
  ↓
Domain

Infrastructure implements application/domain ports.
```

Rules:

- Domain must not import FastAPI.
- Domain must not depend on SQLAlchemy.
- Application services must not depend on HTTP request objects.
- API routers must not contain business logic.
- Repositories must enforce tenant-scoped access.
- Infrastructure adapters implement declared interfaces.
- External integrations must be accessed through approved application ports.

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
├── src/
│   └── agent_harness/
│       ├── __init__.py
│       ├── main.py
│       ├── config.py
│       ├── api/
│       │   ├── router.py
│       │   ├── dependencies/
│       │   │   ├── authentication.py
│       │   │   ├── authorization.py
│       │   │   ├── database.py
│       │   │   └── tenant.py
│       │   ├── exception_handlers.py
│       │   └── v1/
│       │       ├── router.py
│       │       ├── agents/
│       │       ├── workflows/
│       │       ├── executions/
│       │       ├── approvals/
│       │       ├── integrations/
│       │       └── artifacts/
│       ├── application/
│       │   ├── agents/
│       │   ├── workflows/
│       │   ├── executions/
│       │   └── common/
│       ├── domain/
│       │   ├── agents/
│       │   ├── workflows/
│       │   ├── executions/
│       │   └── common/
│       ├── infrastructure/
│       │   ├── database/
│       │   ├── messaging/
│       │   ├── identity/
│       │   └── repositories/
│       └── shared/
│           ├── errors/
│           ├── pagination/
│           └── observability/
└── tests/
    ├── unit/
    ├── integration/
    ├── api/
    └── security/
```

# 5. Project Initialization

Use `uv` for all Python dependency and environment management.

```bash
cd backend

uv init --package agent-harness

uv add fastapi "uvicorn[standard]" pydantic pydantic-settings
uv add sqlalchemy asyncpg alembic
uv add pyjwt cryptography
uv add httpx
uv add structlog opentelemetry-api opentelemetry-sdk

uv add --dev pytest pytest-asyncio ruff mypy
uv add --dev pytest-cov

uv sync
```

Run the development server:

```bash
uv run uvicorn agent_harness.main:app --reload
```

Run tests:

```bash
uv run pytest
```

Run linting:

```bash
uv run ruff check .
uv run ruff format --check .
```

Do not use `pip` for project dependency management.

# 6. Application Configuration

Use Pydantic Settings.

`src/agent_harness/config.py`

```python
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="AGENT_HARNESS_",
        env_file=".env",
        extra="ignore",
    )

    app_name: str = "Agent Harness"
    environment: str = "development"
    debug: bool = False

    database_url: str
    oidc_issuer: str
    oidc_audience: str

    api_prefix: str = "/api/v1"


@lru_cache
def get_settings() -> Settings:
    return Settings()
```

Requirements:

- Secrets must come from an approved secret manager in production.
- Do not commit `.env` files containing real secrets.
- Configuration must be validated at startup.
- Production debug mode must be disabled.
- Never expose secret values through diagnostic endpoints.

# 7. FastAPI Application Initialization

`src/agent_harness/main.py`

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI

from agent_harness.api.exception_handlers import (
    register_exception_handlers,
)
from agent_harness.api.router import api_router
from agent_harness.config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()

    app.state.settings = settings

    # Initialize database and shared resources here.
    # Validate dependencies before readiness.

    yield

    # Close database engines and shared resources here.


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        lifespan=lifespan,
        debug=settings.debug,
    )

    register_exception_handlers(app)

    app.include_router(
        api_router,
        prefix=settings.api_prefix,
    )

    return app


app = create_app()
```

Application startup must not perform long-running business operations.

Database engines and shared clients should be created once per application process and closed during shutdown.

# 8. Router Organization

`src/agent_harness/api/router.py`

```python
from fastapi import APIRouter

from agent_harness.api.v1.router import v1_router

api_router = APIRouter()
api_router.include_router(v1_router)
```

`src/agent_harness/api/v1/router.py`

```python
from fastapi import APIRouter

from agent_harness.api.v1.agents.router import router as agents_router
from agent_harness.api.v1.executions.router import router as executions_router

v1_router = APIRouter()

v1_router.include_router(
    agents_router,
    prefix="/agents",
    tags=["Agents"],
)

v1_router.include_router(
    executions_router,
    prefix="/executions",
    tags=["Executions"],
)
```

Each domain owns its endpoint definitions and schemas.

# 9. Pydantic Request and Response Schemas

Keep HTTP schemas separate from SQLAlchemy models and domain entities.

Example:

`api/v1/agents/schemas.py`

```python
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class AgentCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)


class AgentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    status: str
    created_at: datetime
    updated_at: datetime
```

Requirements:

- Validate field lengths.
- Validate enumerations.
- Reject unexpected fields where appropriate.
- Avoid exposing ORM entities directly.
- Do not expose internal database attributes.
- Do not accept ownership or tenant fields as trusted authorization inputs.
- Use explicit response schemas.

# 10. Authentication

Authentication must be centralized.

Recommended request flow:

1. Extract bearer token.
2. Validate signature and signing algorithm.
3. Validate issuer and audience.
4. Validate expiration and token timing claims.
5. Resolve the authenticated principal.
6. Load relevant tenant memberships and identity context.
7. Make the trusted context available to application services.

Example principal:

```python
from dataclasses import dataclass
from uuid import UUID


@dataclass(frozen=True)
class AuthenticatedPrincipal:
    user_id: UUID
    tenant_id: UUID
    subject: str
    permissions: frozenset[str]
```

This is an illustrative application principal, not a complete OIDC token implementation.

Use a vetted JWT/OIDC implementation and approved identity-provider discovery and key-rotation handling.

Never trust a decoded but unverified token.

# 11. Authorization

Create reusable authorization dependencies.

Example:

```python
from fastapi import Depends, HTTPException, status


def require_permission(permission: str):
    async def dependency(
        principal=Depends(get_current_principal),
    ):
        if permission not in principal.permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

        return principal

    return dependency
```

This is a basic permission check. Production authorization must also evaluate resource ownership, tenant context, policy conditions, and applicable ABAC attributes.

Example use:

```python
@router.post(
    "/",
    response_model=AgentResponse,
)
async def create_agent(
    request: AgentCreateRequest,
    principal=Depends(require_permission("agent:create")),
):
    ...
```

Authorization must be performed for each protected resource operation.

Never assume that permission to list agents means permission to access every agent.

# 12. Tenant Context

Tenant isolation is enforced throughout the application.

Example:

```python
@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(
    agent_id: UUID,
    principal=Depends(get_current_principal),
    service=Depends(get_agent_service),
):
    return await service.get_agent(
        tenant_id=principal.tenant_id,
        agent_id=agent_id,
        actor_id=principal.user_id,
    )
```

The tenant ID comes from the trusted principal.

The service and repository must enforce tenant ownership.

Database-level row security can provide additional defense in depth, but does not replace application authorization.

Avoid returning a resource belonging to another tenant even if the caller knows its UUID.

# 13. Application Services

Application services implement use cases.

Example:

`application/agents/create_agent.py`

```python
from uuid import UUID

from agent_harness.domain.agents.entities import Agent


class CreateAgentService:
    def __init__(self, repository):
        self.repository = repository

    async def execute(
        self,
        tenant_id: UUID,
        actor_id: UUID,
        name: str,
        description: str | None,
    ) -> Agent:
        agent = Agent.create(
            tenant_id=tenant_id,
            created_by=actor_id,
            name=name,
            description=description,
        )

        await self.repository.add(agent)

        return agent
```

The actual transaction boundary should be controlled through the application's Unit of Work or equivalent transaction mechanism.

Application services should not depend on FastAPI request objects.

# 14. Repository and Database Access

Use repository interfaces in the application/domain boundary.

Example interface:

```python
from typing import Protocol
from uuid import UUID


class AgentRepository(Protocol):
    async def get_by_id(
        self,
        tenant_id: UUID,
        agent_id: UUID,
    ):
        ...

    async def add(self, agent):
        ...
```

SQLAlchemy adapters implement these interfaces.

Every tenant-owned query must be scoped by tenant ID.

Never load a tenant-owned resource by UUID alone and assume the caller is authorized.

# 15. Database Session Lifecycle

Use asynchronous SQLAlchemy sessions.

Example dependency:

```python
from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
)


def get_session_factory(request) -> async_sessionmaker[AsyncSession]:
    return request.app.state.session_factory


async def get_db_session(
    request,
) -> AsyncIterator[AsyncSession]:
    factory = get_session_factory(request)

    async with factory() as session:
        yield session
```

Initialize the engine and session factory during application lifespan.

Transaction management should be explicit.

Do not keep database transactions open while:

- Calling an LLM provider.
- Waiting for a human approval.
- Executing a long-running workflow.
- Calling an external enterprise API.

Persist intent and state transitions, commit, execute the external operation, then persist its result.

# 16. Error Handling

Use a centralized application exception hierarchy.

Example:

```python
class ApplicationError(Exception):
    code = "APPLICATION_ERROR"


class ResourceNotFoundError(ApplicationError):
    code = "RESOURCE_NOT_FOUND"


class AuthorizationError(ApplicationError):
    code = "ACCESS_DENIED"


class ConflictError(ApplicationError):
    code = "RESOURCE_CONFLICT"
```

Map application exceptions to RFC 9457 Problem Details responses.

Example exception handler:

```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


async def application_error_handler(
    request: Request,
    exc: ApplicationError,
):
    return JSONResponse(
        status_code=400,
        media_type="application/problem+json",
        content={
            "type": "about:blank",
            "title": "Application error",
            "status": 400,
            "detail": "The requested operation could not be completed.",
            "code": exc.code,
        },
    )


def register_exception_handlers(app: FastAPI):
    app.add_exception_handler(
        ApplicationError,
        application_error_handler,
    )
```

Production handlers must map each error to the correct status code and include a correlation ID. Avoid returning raw exception details.

# 17. Pagination

Create shared pagination schemas.

Example:

```python
from pydantic import BaseModel, Field


class PaginationParams(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginationMetadata(BaseModel):
    page: int
    page_size: int
    total_items: int
    total_pages: int


class PaginatedResponse[T](BaseModel):
    items: list[T]
    pagination: PaginationMetadata
```

Use SQLAlchemy queries with validated sorting and filtering.

For high-volume execution events, cursor-based pagination is preferred.

# 18. Optimistic Concurrency

Mutable resources should support ETags and `If-Match`.

The application service must compare the supplied version against the current version before applying an update.

A mismatch should produce `412 Precondition Failed`.

Use database-level optimistic concurrency checks to avoid race conditions between the version check and update.

Published agent and workflow versions should be immutable.

# 19. Idempotency

Implement a reusable idempotency service.

Suggested record:

```text
idempotency_records
- id
- tenant_id
- caller_id
- idempotency_key
- request_fingerprint
- operation
- response_status
- response_body
- state
- created_at
- expires_at
```

Use a unique constraint for the appropriate tenant, caller, and key scope.

Requirements:

- Persist key and request fingerprint atomically.
- Prevent concurrent duplicate processing.
- Return the stored result for an identical request.
- Reject reuse with a different request fingerprint.
- Define retention and cleanup.
- Avoid storing unnecessary sensitive response content.

For execution submission, the idempotency record and execution creation must participate in the same transaction.

# 20. Asynchronous Execution Submission

The API must create an execution and outbox event in one database transaction.

Example application flow:

```python
async def submit_execution(
    command,
    execution_repository,
    outbox_repository,
    unit_of_work,
):
    execution = create_execution(command)

    async with unit_of_work:
        await execution_repository.add(execution)

        await outbox_repository.add(
            event_type="execution.requested",
            aggregate_id=execution.id,
            tenant_id=execution.tenant_id,
        )

    return execution
```

The outbox publisher dispatches the event to the broker separately.

Do not publish a message and then assume the database transaction will always commit.

Do not return a successful acceptance response before durable execution creation.

The response should use HTTP `202 Accepted`.

# 21. Server-Sent Events

SSE provides live execution updates.

Requirements:

- Authenticate the stream.
- Authorize execution access.
- Filter events by tenant and resource permissions.
- Support reconnection.
- Support event IDs.
- Apply connection limits.
- Send heartbeat messages.
- Avoid sensitive content in event payloads.
- Read persisted events rather than relying solely on in-memory worker notifications.

The frontend should retrieve the latest execution state after reconnecting.

Do not treat an SSE message as the authoritative execution record.

# 22. File Upload and Download

File endpoints require additional controls.

Upload workflow:

1. Authorize upload.
2. Validate file size.
3. Validate declared and detected file type.
4. Store in quarantine.
5. Scan content.
6. Validate processing requirements.
7. Mark artifact available or rejected.
8. Record provenance.

Download workflow:

1. Authorize access to the artifact.
2. Verify lifecycle status.
3. Check tenant and resource access.
4. Issue a narrowly scoped download capability.
5. Record access where required.

Do not expose permanent object storage URLs.

# 23. Logging and Observability

Every request should carry:

- Correlation ID.
- Trace ID.
- Authenticated principal reference.
- Tenant context.
- Endpoint.
- HTTP method.
- Status code.
- Duration.

Never log:

- Bearer tokens.
- Passwords.
- API keys.
- Raw secrets.
- Unredacted sensitive personal data.
- Unrestricted prompts and model outputs.

Use structured logging and OpenTelemetry instrumentation.

# 24. Testing

Use pytest and HTTPX.

## 24.1 API test example

```python
import pytest
from httpx import ASGITransport, AsyncClient

from agent_harness.main import app


@pytest.mark.asyncio
async def test_health_endpoint():
    transport = ASGITransport(app=app)

    async with AsyncClient(
        transport=transport,
        base_url="http://test",
    ) as client:
        response = await client.get("/health/live")

    assert response.status_code == 200
```

## 24.2 Required test categories

**Unit tests**

- Domain validation.
- Application service behavior.
- Authorization decisions.
- Error mapping.
- Pagination validation.

**Integration tests**

- PostgreSQL repositories.
- Transaction boundaries.
- Idempotency records.
- Outbox publishing.
- Tenant-scoped queries.

**API tests**

- Request validation.
- Response schemas.
- HTTP status codes.
- Authentication.
- Authorization.
- Resource lifecycle.

**Security tests**

- Cross-tenant access.
- IDOR.
- Mass assignment.
- Token validation.
- Sensitive field exposure.
- Replay attempts.
- Rate-limit enforcement.

Use a real PostgreSQL test environment for persistence and transaction-sensitive tests.

# 25. CI Quality Gates

The API implementation must pass:

```bash
uv run ruff check .
uv run ruff format --check .
uv run mypy src
uv run pytest
uv run pytest --cov=agent_harness
```

Additional CI checks:

- OpenAPI generation.
- API contract compatibility.
- Dependency vulnerability scanning.
- Secret scanning.
- Database migration validation.
- Tenant isolation tests.
- Security tests.

# 26. Implementation Sequence

| ID | Task | Deliverable |
|---|---|---|
| FAPI-01 | Initialize API project | FastAPI application |
| FAPI-02 | Configure settings | Pydantic Settings |
| FAPI-03 | Configure database | Async SQLAlchemy |
| FAPI-04 | Configure migrations | Alembic |
| FAPI-05 | Create common schemas | Shared API contracts |
| FAPI-06 | Implement exception handling | Standard error responses |
| FAPI-07 | Implement authentication | OIDC principal |
| FAPI-08 | Implement authorization | RBAC and ABAC |
| FAPI-09 | Implement tenant context | Tenant isolation |
| FAPI-10 | Implement repositories | Persistence adapters |
| FAPI-11 | Implement application services | Use-case layer |
| FAPI-12 | Implement agent APIs | Agent endpoints |
| FAPI-13 | Implement workflow APIs | Workflow endpoints |
| FAPI-14 | Implement execution APIs | Asynchronous execution |
| FAPI-15 | Implement SSE | Execution event stream |
| FAPI-16 | Implement idempotency | Safe mutation retries |
| FAPI-17 | Implement contract tests | API quality gates |
| FAPI-18 | Security hardening | Production API baseline |

# 27. Definition of Done

The API implementation foundation is complete when:

- FastAPI application structure is established.
- Configuration is centralized and validated.
- Database lifecycle is managed safely.
- API routers are organized by domain.
- Pydantic schemas are separate from ORM entities.
- Authentication is integrated.
- Authorization is enforced at resource level.
- Tenant isolation is implemented and tested.
- Application services own use cases.
- Repositories implement persistence ports.
- Error handling follows the standard contract.
- Pagination is reusable.
- Idempotency is implemented for required operations.
- Optimistic concurrency is implemented where needed.
- Execution submission uses transactional outbox.
- SSE supports secure event streaming.
- Automated tests run in CI.
- OpenAPI documentation is generated and validated.

# 28. Final Architecture Decision

The Agent Harness backend will implement its API using FastAPI and a modular application architecture.

The API layer will remain thin, delegating use cases to application services and persistence to repository adapters.

Pydantic schemas define public contracts. SQLAlchemy implements persistence. Authentication and authorization are centralized but enforced at every protected resource boundary.

Asynchronous operations use durable execution records and the transactional outbox pattern.

**Consistency, security, testability, and explicit domain ownership are mandatory API implementation characteristics.**
