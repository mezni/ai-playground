# Enterprise Agent Platform
# Week 1: Technical and Functional Specification

**Document ID:** EAP-SPEC-W01  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 1  
**Scope:** Local Platform Foundation  
**Architecture:** Modular Monolith + Clean Architecture + Hexagonal Architecture

## 1. Objective

Week 1 establishes the technical foundation of the Enterprise Agent Platform on local infrastructure.

The implementation must provide a working environment that supports:

- FastAPI backend.
- PostgreSQL database.
- Docker Compose deployment.
- MCP Gateway integration.
- GitHub Copilot connectivity.
- Clean Architecture structure.
- Configuration management.
- Structured logging.
- Automated testing.

**Expected outcome:** GitHub Copilot can discover the platform's MCP tools, and the MCP Gateway can communicate with the Platform API.

Agent execution, team authorization, and agent lifecycle management are scheduled for subsequent weeks.

---

## 2. Scope

### 2.1 Included

| ID | Component | Week 1 Scope |
|---|---|---|
| W1-01 | Repository | Initialize `agent-platform` |
| W1-02 | Architecture | Establish modular Clean Architecture |
| W1-03 | Infrastructure | Configure Docker Compose |
| W1-04 | Database | Configure PostgreSQL |
| W1-05 | Migrations | Configure Alembic |
| W1-06 | Platform API | Implement health endpoints |
| W1-07 | MCP Gateway | Integrate existing MCP server |
| W1-08 | Copilot | Validate MCP connectivity |
| W1-09 | Configuration | Environment variables and logging |
| W1-10 | Testing | Implement foundation tests |

### 2.2 Excluded

The following capabilities are outside Week 1:

- Agent Registry persistence.
- Team Registry.
- Policy Engine.
- Standards Resolver.
- Agent SDK.
- Production Code Review Agent.
- Agent Executor.
- Workflow Orchestrator.
- Human approvals.
- React Portal.
- Production authentication.
- Enterprise SI connectors.

The architecture must allow these capabilities to be added later without restructuring the foundation.

---

## 3. Technical Architecture

### 3.1 Architecture Diagram

```mermaid
flowchart TB
    DEV["Developer"]
    VSC["VS Code"]
    COP["GitHub Copilot"]

    subgraph LOCAL["Local Infrastructure - Docker Compose"]
        MCP["MCP Gateway"]
        API["Platform API - FastAPI"]

        subgraph CORE["Platform Core"]
            HEALTH["Health Module"]
            CONFIG["Configuration"]
            LOG["Structured Logging"]
        end

        DB["PostgreSQL"]
    end

    DEV --> VSC
    VSC --> COP
    COP --> MCP
    MCP --> API

    API --> HEALTH
    API --> CONFIG
    API --> LOG
    API --> DB
```

### Important integration decision

For Week 1, I recommend running the MCP Gateway in **stdio mode on the developer workstation**, rather than exposing a remote MCP server.

The gateway communicates with the locally hosted Platform API over HTTP.

This simplifies debugging and avoids introducing remote MCP authentication before the platform has a functioning identity and authorization layer.

---

## 4. Repository Structure

The repository must follow the agreed modular architecture.

```text
agent-platform/
│
├── src/
│   └── agent_platform/
│       │
│       ├── shared/
│       │   ├── domain/
│       │   ├── application/
│       │   └── adapters/
│       │
│       ├── health/
│       │   ├── domain/
│       │   ├── application/
│       │   └── adapters/
│       │
│       ├── entrypoints/
│       │   ├── api/
│       │   │   ├── main.py
│       │   │   └── routes/
│       │   │
│       │   ├── mcp/
│       │   │   └── server.py
│       │   │
│       │   └── bootstrap.py
│       │
│       └── config/
│           ├── settings.py
│           └── logging.py
│
├── migrations/
│   ├── env.py
│   └── versions/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── architecture/
│
├── infra/
│   └── docker/
│       └── Dockerfile.api
│
├── docker-compose.yml
├── alembic.ini
├── pyproject.toml
├── .env.example
├── .gitignore
└── README.md
```

### Architecture rules

1. Domain modules must not depend on FastAPI.
2. Application modules must depend on interfaces.
3. Infrastructure adapters implement application ports.
4. API and MCP entrypoints contain minimal business logic.
5. Dependency injection is configured in `bootstrap.py`.
6. Architectural dependencies must be testable using `import-linter`.

---

## 5. Detailed Task Specifications

### W1-01: Initialize Agent Platform Repository

**Priority:** P0  
**Owner:** Backend Developer

#### Requirements

- Create the Git repository.
- Initialize the Python project.
- Configure Python 3.12.
- Configure dependency management.
- Add README.
- Add `.gitignore`.
- Configure the initial test framework.

#### Required dependencies

- FastAPI.
- Uvicorn.
- Pydantic.
- SQLAlchemy.
- Alembic.
- psycopg.
- FastMCP.
- httpx.
- pytest.
- Ruff.
- import-linter.

#### Acceptance criteria

- Repository structure matches the specification.
- Dependencies install successfully.
- Python imports resolve correctly.
- The project can run locally.
- Initial tests execute successfully.

### W1-02: Implement Clean Architecture Foundation

**Priority:** P0  
**Owner:** Architect

#### Requirements

Establish the dependency boundaries between:

- Domain.
- Application.
- Adapters.
- Entrypoints.

Create the initial health module as a reference implementation.

#### Example

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class HealthStatus:
    status: str
```

Application service:

```python
class GetHealthStatus:

    def execute(self):
        return HealthStatus(status="healthy")
```

The implementation should use explicit imports from the domain package.

#### Acceptance criteria

- Health domain is framework-independent.
- API depends on the application layer.
- Dependency rules are documented.
- Architecture tests detect forbidden imports.

### W1-03: Configure Docker Compose

**Priority:** P0  
**Owner:** DevOps Engineer

#### Required services

| Service | Technology | Port |
|---|---|---|
| Platform API | FastAPI | 8000 |
| PostgreSQL | PostgreSQL | Internal 5432 |

The MCP Gateway will initially run on the developer workstation.

#### Requirements

- Create Docker Compose configuration.
- Configure an internal network.
- Configure PostgreSQL persistent storage.
- Configure health checks.
- Configure environment variables.
- Define restart policies.
- Avoid embedding credentials.

#### Example

```yaml
services:

  postgres:
    image: postgres:16

    environment:
      POSTGRES_DB: agent_platform
      POSTGRES_USER: agent_platform
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}

    volumes:
      - postgres_data:/var/lib/postgresql/data

    healthcheck:
      test:
        - CMD-SHELL
        - pg_isready -U agent_platform
      interval: 10s
      timeout: 5s
      retries: 5

    networks:
      - platform_internal

  platform-api:
    build:
      context: .
      dockerfile: infra/docker/Dockerfile.api

    ports:
      - "127.0.0.1:8000:8000"

    environment:
      DATABASE_URL: ${DATABASE_URL}

    depends_on:
      postgres:
        condition: service_healthy

    networks:
      - platform_internal

networks:
  platform_internal:

volumes:
  postgres_data:
```

#### Acceptance criteria

- `docker compose up -d` starts the services.
- PostgreSQL becomes healthy.
- Platform API becomes available.
- Database storage survives container restarts.
- PostgreSQL is not exposed publicly.

### W1-04: Configure PostgreSQL

**Priority:** P0  
**Owner:** Backend Developer

#### Requirements

- Establish SQLAlchemy connection configuration.
- Configure connection pooling.
- Validate database connectivity.
- Implement database readiness checks.
- Separate credentials from source code.

#### Initial database

```text
Database: agent_platform
Schema: public
```

No business tables are required during Week 1.

The first business entities will be introduced in Week 2.

#### Acceptance criteria

- API connects to PostgreSQL.
- Database errors are handled.
- Database readiness can be verified.
- No credentials are committed to Git.

### W1-05: Configure Alembic

**Priority:** P1  
**Owner:** Backend Developer

#### Requirements

- Initialize Alembic.
- Configure SQLAlchemy metadata.
- Configure database connection settings.
- Create an initial baseline migration.
- Document migration commands.

#### Commands

```bash
alembic revision -m "initial baseline"
```

```bash
alembic upgrade head
```

#### Acceptance criteria

- Migrations execute successfully.
- Database revision is recorded.
- Migration history can be inspected.
- A clean database can be initialized.

---

## 6. Platform API Specification

### W1-06: Implement Health API

**Priority:** P0  
**Owner:** Backend Developer

#### Endpoint 1: Liveness

`GET /health/live`

Response:

```json
{
  "status": "healthy",
  "service": "agent-platform-api"
}
```

Purpose:

Verify that the API process is running.

This endpoint must not depend on PostgreSQL.

#### Endpoint 2: Readiness

`GET /health/ready`

Successful response:

```json
{
  "status": "ready",
  "dependencies": {
    "database": "healthy"
  }
}
```

If PostgreSQL is unavailable:

HTTP 503

```json
{
  "status": "not_ready",
  "dependencies": {
    "database": "unavailable"
  }
}
```

#### Endpoint 3: Version

`GET /version`

Response:

```json
{
  "application": "enterprise-agent-platform",
  "version": "0.1.0",
  "environment": "local"
}
```

#### Acceptance criteria

- Liveness returns HTTP 200.
- Readiness returns HTTP 200 when PostgreSQL is available.
- Readiness returns HTTP 503 when PostgreSQL is unavailable.
- Version endpoint returns configured application metadata.
- Responses follow the OpenAPI specification.

---

## 7. MCP Gateway Specification

### W1-07: Integrate MCP Gateway

**Priority:** P0  
**Owner:** AI Developer

#### Objective

Expose platform capabilities to GitHub Copilot.

#### MCP tools

| Tool | Description |
|---|---|
| `list_agents` | Retrieve available agents |
| `invoke_agent` | Submit an agent invocation |

During Week 1, these tools will use **temporary demonstration behavior**.

#### Tool: list_agents

Expected response:

```json
{
  "agents": [
    {
      "name": "code-review-agent",
      "version": "0.1.0",
      "status": "planned"
    }
  ]
}
```

This is a demonstration response, not a production registry result.

#### Tool: invoke_agent

Input:

```json
{
  "agent": "code-review-agent",
  "input": {
    "code": "print('hello')"
  }
}
```

Expected response:

```json
{
  "status": "not_implemented",
  "message": "Agent execution will be available in Week 3."
}
```

#### Architecture requirement

The MCP Gateway must communicate with Platform API.

It must not directly execute agent code.

#### Acceptance criteria

- MCP server starts in stdio mode.
- Copilot discovers the tools.
- `list_agents` returns the demonstration catalog.
- `invoke_agent` returns a controlled response.
- The MCP Gateway does not contain business logic.

---

## 8. GitHub Copilot Integration

### W1-08: Validate Copilot Connectivity

**Priority:** P0  
**Owner:** AI Developer

#### Prerequisites

- VS Code installed.
- GitHub Copilot enabled.
- MCP functionality permitted by enterprise policy.
- Python environment configured.
- Platform API running.

#### Configuration

Configure the MCP server through the Copilot-compatible MCP configuration mechanism supported by the installed VS Code version.

The configuration must point to:

```text
agent-platform/src/agent_platform/entrypoints/mcp/server.py
```

#### Test scenario

In Copilot Chat:

> List the enterprise agents available through the Enterprise Agent Platform.

Expected behavior:

1. Copilot discovers `list_agents`.
2. MCP Gateway invokes Platform API.
3. Platform API returns the demonstration catalog.
4. Copilot presents the agent information.

#### Acceptance criteria

- MCP tools are visible.
- Tool invocation succeeds.
- No protocol errors occur.
- API requests are logged.
- A repeatable setup procedure is documented.

---

## 9. Configuration and Logging

### W1-09: Implement Configuration Management

**Priority:** P1  
**Owner:** Backend Developer

#### Environment variables

```dotenv
APP_NAME=enterprise-agent-platform
APP_VERSION=0.1.0

APP_ENV=local

API_HOST=0.0.0.0
API_PORT=8000

DATABASE_URL=postgresql+psycopg://agent_platform:CHANGE_ME@postgres:5432/agent_platform

LOG_LEVEL=INFO

MCP_TRANSPORT=stdio
PLATFORM_API_URL=http://127.0.0.1:8000
```

The values above are examples. Actual passwords must be supplied through local environment configuration and excluded from version control.

#### Logging requirements

Use structured JSON logging.

Example:

```json
{
  "timestamp": "2026-12-24T12:00:00Z",
  "level": "INFO",
  "service": "platform-api",
  "event": "health.check",
  "correlationId": "corr-123",
  "status": "success"
}
```

#### Required fields

- Timestamp.
- Severity.
- Service.
- Event.
- Correlation ID.
- Status.

#### Acceptance criteria

- Configuration is loaded from environment variables.
- Missing mandatory configuration causes startup failure.
- Logs use JSON format.
- Sensitive values are excluded from logs.
- Requests can be correlated between MCP and API where supported.

---

## 10. Automated Testing

### W1-10: Implement Foundation Tests

**Priority:** P1  
**Owner:** QA Engineer

#### Test cases

| ID | Test | Expected Result |
|---|---|---|
| W1-T01 | Start Platform API | API starts |
| W1-T02 | Call liveness endpoint | HTTP 200 |
| W1-T03 | Call readiness with database available | HTTP 200 |
| W1-T04 | Call readiness with database unavailable | HTTP 503 |
| W1-T05 | Execute Alembic migrations | Success |
| W1-T06 | Restart PostgreSQL container | Data persists |
| W1-T07 | Start MCP Gateway | Server starts |
| W1-T08 | Invoke `list_agents` | Demonstration catalog returned |
| W1-T09 | Invoke `invoke_agent` | Controlled not-implemented response |
| W1-T10 | Invoke tools from Copilot | Successful integration |
| W1-T11 | Validate forbidden imports | Architecture test passes |
| W1-T12 | Inspect logs | JSON structure and no secrets |

#### Test execution

```bash
pytest tests/ -v
```

#### Acceptance criteria

- All critical tests pass.
- Test results are reproducible.
- Failed tests return meaningful diagnostics.
- No external LLM is required for backend unit tests.

---

## 11. Implementation Sequence

I recommend the following daily sequence.

| Day | Main Activities | Deliverable |
|---|---|---|
| **Day 1** | Repository initialization, dependencies, architecture structure | Python project ready |
| **Day 2** | Docker Compose, PostgreSQL, configuration | Local infrastructure ready |
| **Day 3** | FastAPI health endpoints, SQLAlchemy, Alembic | Backend foundation ready |
| **Day 4** | MCP Gateway, Platform API integration, Copilot connectivity | MCP integration working |
| **Day 5** | Automated tests, architecture checks, documentation | Week 1 accepted |

Some tasks can run in parallel, particularly infrastructure, backend structure and MCP integration.

---

## 12. Deliverables

At the end of Week 1, the following artifacts must exist.

| Artifact | Description |
|---|---|
| `agent-platform` repository | Initial platform source |
| `docker-compose.yml` | Local infrastructure |
| `Dockerfile.api` | Backend container |
| `pyproject.toml` | Python dependencies |
| `.env.example` | Configuration template |
| `alembic.ini` | Migration configuration |
| `migrations/` | Initial database migration |
| `main.py` | FastAPI application |
| `server.py` | MCP Gateway |
| `settings.py` | Configuration management |
| `logging.py` | Structured logging |
| `tests/` | Automated tests |
| `README.md` | Installation and execution instructions |
| OpenAPI specification | Platform API contracts |

---

## 13. Week 1 Acceptance Checklist

### Infrastructure
- [ ] Docker Compose operational.
- [ ] PostgreSQL healthy.
- [ ] Persistent volumes configured.
- [ ] Platform API accessible.

### Architecture
- [ ] Clean Architecture structure implemented.
- [ ] Dependency boundaries documented.
- [ ] Architecture tests configured.

### API
- [ ] Liveness endpoint operational.
- [ ] Readiness endpoint operational.
- [ ] Version endpoint operational.
- [ ] OpenAPI documentation accessible.

### MCP
- [ ] MCP Gateway operational.
- [ ] `list_agents` exposed.
- [ ] `invoke_agent` exposed.
- [ ] GitHub Copilot integration validated.

### Quality
- [ ] Automated tests pass.
- [ ] Structured logging operational.
- [ ] Configuration externalized.
- [ ] README completed.

---

## 14. Definition of Done

Week 1 is complete when:

1. A developer can clone the repository.
2. Configure the local environment.
3. Start the infrastructure with Docker Compose.
4. Access the Platform API.
5. Verify PostgreSQL connectivity.
6. Start the MCP Gateway.
7. Discover the MCP tools in GitHub Copilot.
8. Invoke `list_agents` successfully.
9. Execute the automated tests.
10. Reproduce the complete setup using the README.

## Final Recommendation

**Do not implement the Agent Registry, Policy Engine or real agent execution during Week 1.**

The primary objective is to establish a reliable technical foundation and validate the most important integration risk early: **GitHub Copilot → MCP Gateway → Platform API**.

Once this foundation is validated, Week 2 can introduce the real Agent Registry, Team Registry and Policy Engine without restructuring the application.
