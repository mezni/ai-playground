# Backend Application Architecture

## 1. Purpose

This document defines the backend application architecture for Wasl.

It describes how the backend is organized, how bounded contexts interact, how business logic is separated from infrastructure, and how application services coordinate use cases.

The architecture must support:

- Modular Monolith architecture.
- Domain-Driven Design (DDD).
- Clean Architecture.
- Versioned REST APIs.
- Transactional data consistency.
- Role-Based Access Control (RBAC).
- Secure session-based authentication.
- Artifact versioning and traceability.
- Safe regeneration workflows.
- Future extensibility without premature microservice complexity.

## 2. Technology Stack

| Concern | Technology |
|---|---|
| Language | Python |
| API framework | FastAPI |
| Validation | Pydantic |
| ORM | SQLAlchemy 2.x |
| Database | PostgreSQL |
| Migrations | Alembic |
| Authentication | Server-managed sessions |
| Password hashing | Argon2id |
| Testing | pytest |
| Code quality | Ruff |
| Dependency management | uv |
| API documentation | OpenAPI |
| Containerization | Docker |

## 3. Architectural Style

Wasl uses a Modular Monolith with DDD and Clean Architecture.

A single deployable backend contains multiple independent business modules.

Each module owns its domain logic, application use cases, and infrastructure integrations.

```mermaid
flowchart TB
    Client["React Frontend"]

    subgraph API["API Layer"]
        Router["FastAPI Routers"]
        Middleware["Middleware"]
        Dependencies["API Dependencies"]
    end

    subgraph Application["Application Layer"]
        UseCases["Application Use Cases"]
        DTOs["Application DTOs"]
        Ports["Ports / Interfaces"]
    end

    subgraph Domain["Domain Layer"]
        Entities["Entities"]
        Aggregates["Aggregates"]
        VOs["Value Objects"]
        Services["Domain Services"]
        Events["Domain Events"]
    end

    subgraph Infrastructure["Infrastructure Layer"]
        Repositories["Repository Implementations"]
        ORM["SQLAlchemy Models"]
        External["External Adapters"]
        Database["PostgreSQL"]
    end

    Client --> Router
    Router --> Dependencies
    Router --> UseCases
    UseCases --> DTOs
    UseCases --> Ports
    UseCases --> Domain
    Ports -. implemented by .-> Repositories
    Repositories --> ORM
    ORM --> Database
    Repositories --> Domain
    External --> Ports
```

### 3.1 Dependency Rules

The dependency direction is inward.

1. Domain must not depend on application, API, or infrastructure.
2. Application may depend on domain.
3. Infrastructure implements interfaces defined by the inner layers.
4. API depends on application use cases.
5. API must not contain business rules.
6. ORM models must not become domain entities.
7. External services must be accessed through explicit adapters.

The domain layer must remain independent of FastAPI, SQLAlchemy, Pydantic, and infrastructure-specific libraries.

## 4. Bounded Contexts

The backend is divided into business modules aligned with the Wasl domain model.

| Bounded Context | Responsibility |
|---|---|
| Identity | Users, roles, permissions, sessions |
| Projects | Project lifecycle and ownership |
| Requirements | Business and technical requirements |
| Assessment | Architecture assessments and constraints |
| Rules | Rule definitions, evaluation and governance |
| Recommendations | Pattern and technology recommendations |
| Architecture | Architecture decisions and design |
| Security | Security assessments and controls |
| Governance | Compliance frameworks and governance |
| Costing | Cost assumptions and estimates |
| Diagrams | Diagram definitions and generation |
| Documents | Document templates and generation |
| Artifacts | Artifact lifecycle, versions and dependencies |
| Reviews | Reviews, approvals and decisions |
| Administration | Catalog and system configuration |
| Audit | Audit records and activity history |

Each bounded context is implemented as a self-contained Python package.

### 4.1 Module Ownership

A module owns:

- Its domain model.
- Its application use cases.
- Its repository interfaces.
- Its persistence implementation.
- Its API endpoints.
- Its business invariants.
- Its database tables.

A module must not directly manipulate another module's database tables.

Cross-context communication must use public application interfaces, identifiers, or domain integration events.

## 5. Recommended Project Structure

```text
wasl/
├── backend/
│   ├── pyproject.toml
│   ├── alembic.ini
│   ├── alembic/
│   │
│   ├── src/
│   │   └── wasl/
│   │       ├── main.py
│   │       ├── bootstrap.py
│   │       │
│   │       ├── shared/
│   │       │   ├── domain/
│   │       │   │   ├── entity.py
│   │       │   │   ├── aggregate_root.py
│   │       │   │   ├── value_object.py
│   │       │   │   ├── domain_event.py
│   │       │   │   └── exceptions.py
│   │       │   ├── application/
│   │       │   │   ├── interfaces.py
│   │       │   │   └── errors.py
│   │       │   └── infrastructure/
│   │       │       ├── database.py
│   │       │       ├── transaction.py
│   │       │       └── event_dispatcher.py
│   │       │
│   │       ├── modules/
│   │       │   ├── identity/
│   │       │   ├── projects/
│   │       │   ├── requirements/
│   │       │   ├── assessment/
│   │       │   ├── rules/
│   │       │   ├── recommendations/
│   │       │   ├── architecture/
│   │       │   ├── security/
│   │       │   ├── governance/
│   │       │   ├── costing/
│   │       │   ├── diagrams/
│   │       │   ├── documents/
│   │       │   ├── artifacts/
│   │       │   ├── reviews/
│   │       │   ├── administration/
│   │       │   └── audit/
│   │       │
│   │       ├── api/
│   │       │   ├── router.py
│   │       │   ├── dependencies/
│   │       │   ├── middleware/
│   │       │   └── exception_handlers.py
│   │       │
│   │       └── config/
│   │           ├── settings.py
│   │           └── logging.py
│   │
│   └── tests/
│       ├── unit/
│       ├── integration/
│       ├── architecture/
│       └── e2e/
│
└── docs/
```

## 6. Internal Structure of a Bounded Context

Each module follows the same four-layer structure.

Example: Projects.

```text
modules/projects/
├── domain/
│   ├── entities/
│   │   └── project.py
│   ├── value_objects/
│   │   ├── project_id.py
│   │   ├── project_name.py
│   │   └── project_category.py
│   ├── events/
│   │   ├── project_created.py
│   │   └── project_archived.py
│   ├── repositories/
│   │   └── project_repository.py
│   ├── services/
│   └── exceptions.py
│
├── application/
│   ├── use_cases/
│   │   ├── create_project.py
│   │   ├── update_project.py
│   │   ├── get_project.py
│   │   ├── list_projects.py
│   │   ├── archive_project.py
│   │   └── restore_project.py
│   ├── dto/
│   └── ports/
│
├── infrastructure/
│   ├── persistence/
│   │   ├── models/
│   │   │   └── project_model.py
│   │   ├── repositories/
│   │   │   └── sqlalchemy_project_repository.py
│   │   └── mappings/
│   │       └── project_mapper.py
│   └── integrations/
│
└── presentation/
    └── api/
        ├── router.py
        ├── schemas.py
        └── dependencies.py
```

The same architectural structure should be applied to other bounded contexts, adjusted to their actual complexity.

## 7. Layer Responsibilities

### 7.1 Domain Layer

The domain layer contains the business model and business rules.

Responsibilities:

- Entities.
- Aggregate roots.
- Value objects.
- Domain services.
- Domain events.
- Repository interfaces.
- Domain exceptions.
- Business invariants.

Example:

```python
class Project:
    def __init__(
        self,
        project_id,
        name,
        category,
        owner_id,
    ):
        self.id = project_id
        self.name = name
        self.category = category
        self.owner_id = owner_id
        self.status = "draft"

    def activate(self):
        if self.status != "draft":
            raise InvalidProjectState()

        self.status = "active"
```

The example is illustrative. Production implementation should use the established project value objects, enums, and aggregate invariants.

### 7.2 Application Layer

The application layer coordinates use cases.

Responsibilities:

- Execute business workflows.
- Load and persist aggregates.
- Coordinate domain services.
- Enforce application-level authorization.
- Manage transaction boundaries.
- Publish integration events after successful commits.
- Return application DTOs.

It must not contain business rules that belong inside domain objects.

Example:

```python
class CreateProjectUseCase:
    def __init__(
        self,
        project_repository,
        unit_of_work,
        current_user,
    ):
        self.project_repository = project_repository
        self.unit_of_work = unit_of_work
        self.current_user = current_user

    def execute(self, command):
        project = Project.create(
            name=command.name,
            category=command.category,
            owner_id=self.current_user.id,
        )

        with self.unit_of_work:
            self.project_repository.add(project)
            self.unit_of_work.commit()

        return project
```

This is a conceptual example. The actual implementation must align with the final transaction and authorization interfaces.

### 7.3 Infrastructure Layer

The infrastructure layer implements technical details.

Responsibilities:

- SQLAlchemy persistence models.
- Repository implementations.
- Database connections.
- Transaction management.
- Password hashing.
- Email delivery adapters.
- File storage adapters.
- External integrations.
- Event delivery infrastructure.

Infrastructure must translate between persistence models and domain objects.

### 7.4 Presentation Layer

The presentation layer exposes the application through HTTP.

Responsibilities:

- FastAPI routers.
- Request validation.
- Response serialization.
- HTTP status codes.
- Authentication dependencies.
- Permission dependencies.
- Exception-to-HTTP mapping.

Routers should remain thin.

Example:

```python
@router.post("/", status_code=201)
def create_project(
    request: CreateProjectRequest,
    use_case: CreateProjectUseCase = Depends(get_create_project_use_case),
):
    result = use_case.execute(
        CreateProjectCommand(
            name=request.name,
            category=request.category,
        )
    )

    return ProjectResponse.from_domain(result)
```

## 8. Application Use Case Design

Use cases represent actions the system supports.

Examples:

| Use Case | Bounded Context |
|---|---|
| RegisterUser | Identity |
| AuthenticateUser | Identity |
| RevokeSession | Identity |
| CreateProject | Projects |
| ArchiveProject | Projects |
| AddRequirement | Requirements |
| AssessArchitecture | Assessment |
| EvaluateRules | Rules |
| RecommendArchitecturePattern | Recommendations |
| RecommendTechnology | Recommendations |
| CreateArchitectureDecision | Architecture |
| AssessSecurity | Security |
| EstimateArchitectureCost | Costing |
| GenerateDiagram | Diagrams |
| GenerateDocument | Documents |
| ProposeArtifactRegeneration | Artifacts |
| ApproveArtifact | Reviews |

Each use case should have:

1. Explicit input command or query.
2. Defined dependencies.
3. Authorization requirements.
4. Clear transaction boundary.
5. Defined output DTO.
6. Defined failure conditions.
7. Unit and integration tests.

Use descriptive names that represent business actions.

## 9. Dependency Injection

FastAPI dependencies provide the HTTP composition mechanism.

However, business logic should not depend directly on FastAPI's `Depends`.

Use a composition root to construct application dependencies.

Example:

```text
FastAPI Request
    |
    v
Router
    |
    v
Dependency Provider
    |
    +--> SQLAlchemy Session
    +--> Repository
    +--> Unit of Work
    +--> Application Service
    |
    v
Use Case
```

Recommended responsibilities:

- `main.py`: create the FastAPI application.
- `bootstrap.py`: assemble modules and application services.
- Module dependency providers: construct module-specific dependencies.
- Shared infrastructure: provide database and transaction infrastructure.

Avoid a global service locator.

## 10. Database and Transaction Management

### 10.1 SQLAlchemy Sessions

Use SQLAlchemy 2.x with explicit session lifecycle management.

A request-scoped session may be provided through FastAPI dependencies.

Application use cases should control transaction boundaries rather than relying on implicit commits at the end of every request.

### 10.2 Unit of Work

A Unit of Work coordinates persistence operations within one transaction.

Conceptual interface:

```python
from typing import Protocol


class UnitOfWork(Protocol):
    def commit(self) -> None: ...

    def rollback(self) -> None: ...
```

The production interface should also define its lifecycle and context-manager behavior.

### 10.3 Transaction Rules

- Keep transactions short.
- Avoid network calls inside database transactions.
- Use database constraints for critical uniqueness and integrity guarantees.
- Use optimistic concurrency where aggregate versioning is required.
- Use row locking for concurrency-sensitive invariants, such as protecting the last active administrator.
- Keep each use case's transaction boundary explicit.

### 10.4 Cross-Context Transactions

Do not introduce distributed transactions between modules.

When multiple bounded contexts participate in a workflow:

- Prefer one owning context to coordinate the operation.
- Use integration events for asynchronous reactions.
- Use an outbox when reliable event publication is required.
- Design compensating actions for workflows that cannot be atomic.

## 11. Cross-Context Communication

Modules communicate through controlled public interfaces.

Three mechanisms are supported:

### 11.1 Application Interface

Use when an operation needs an immediate result.

Example:

The Requirements module requests project information through a Projects application query interface.

### 11.2 Integration Events

Use when another module needs to react to a completed business action.

Examples:

- `ProjectCreated`
- `RequirementAdded`
- `ArtifactVersionCreated`
- `ReviewApproved`

Integration events are distinct from internal domain events.

A domain event describes something that happened inside a domain model. An integration event is a published contract for other modules.

### 11.3 Identifier References

Use identifiers across bounded contexts rather than sharing aggregate objects.

Examples:

- `UserId`
- `ProjectId`
- `RequirementId`
- `ArtifactId`

Avoid direct imports of another context's SQLAlchemy models or repository implementations.

## 12. Authentication and Authorization

### 12.1 Authentication

Use server-managed opaque sessions.

- Generate cryptographically secure session tokens.
- Persist only token hashes.
- Send session cookies with `Secure`, `HttpOnly`, and appropriate `SameSite` settings.
- Revoke sessions on logout and password reset.
- Enforce expiration and revocation server-side.
- Protect cookie-authenticated state-changing requests against CSRF.

### 12.2 Authorization

Use RBAC.

The authorization flow:

```mermaid
sequenceDiagram
    participant U as User
    participant API as FastAPI
    participant Auth as Authentication
    participant RBAC as Authorization
    participant UC as Use Case

    U->>API: HTTP Request
    API->>Auth: Validate session
    Auth-->>API: Authenticated user
    API->>RBAC: Check permission
    RBAC-->>API: Allow or deny
    API->>UC: Execute use case
    UC-->>API: Result
    API-->>U: HTTP Response
```

Authorization must be enforced by the backend. Hiding frontend controls is not a security boundary.

## 13. API Design

All APIs use the `/api/v1` prefix.

Example:

```text
/api/v1/auth/login
/api/v1/auth/logout
/api/v1/users/me

/api/v1/projects
/api/v1/projects/{project_id}

/api/v1/projects/{project_id}/requirements
/api/v1/projects/{project_id}/assessments
/api/v1/projects/{project_id}/recommendations
/api/v1/projects/{project_id}/architecture
/api/v1/projects/{project_id}/security
/api/v1/projects/{project_id}/cost-estimates
/api/v1/projects/{project_id}/diagrams
/api/v1/projects/{project_id}/documents
/api/v1/projects/{project_id}/artifacts
/api/v1/projects/{project_id}/reviews
```

API conventions:

- Use nouns for resources.
- Use HTTP methods according to resource semantics.
- Validate input using Pydantic schemas.
- Return consistent error structures.
- Use pagination for collection endpoints.
- Apply authorization to every protected operation.
- Avoid exposing internal database models.
- Document endpoints through OpenAPI.

## 14. Error Handling

Use three categories of errors.

| Category | Example | Handling |
|---|---|---|
| Domain errors | Invalid project state | Translate to application error |
| Application errors | Project not found | Return use-case failure |
| Infrastructure errors | Database unavailable | Log safely and return server error |

Use a consistent response format:

```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "The requested project was not found.",
    "details": null,
    "request_id": "..."
  }
}
```

Do not expose stack traces, SQL statements, session tokens, passwords, or internal implementation details in API responses.

## 15. Logging and Observability

The backend must provide:

- Structured application logs.
- Request correlation IDs.
- Error logging.
- Authentication and authorization audit events.
- Database operation visibility.
- Health and readiness endpoints.
- Metrics for request latency and error rates.

Audit events must be separate from ordinary diagnostic logs.

Never log passwords, session tokens, reset tokens, or other secrets.

## 16. Testing Strategy

Use multiple testing levels.

| Test Type | Scope |
|---|---|
| Domain unit tests | Entities, aggregates, invariants |
| Application unit tests | Use cases and orchestration |
| Infrastructure integration tests | Repositories and persistence |
| API integration tests | HTTP contracts and authorization |
| Architecture tests | Dependency direction and module boundaries |
| End-to-end tests | Complete business workflows |

Important architecture tests:

- Domain modules must not import FastAPI.
- Domain modules must not import SQLAlchemy.
- Application modules must not import presentation modules.
- Modules must not access another module's persistence implementation.
- API routers must not implement business rules.

## 17. Security Requirements

The backend must enforce:

- Secure password hashing with Argon2id.
- Secure session generation and storage.
- Session revocation.
- CSRF protection.
- RBAC.
- Input validation.
- SQL injection prevention through parameterized ORM operations.
- Rate limiting for sensitive endpoints.
- Safe error handling.
- Audit logging.
- Secret management through environment-specific configuration.
- Secure file upload and export handling.
- Protection against unauthorized project and artifact access.

Security controls must be validated through the threat model and security design documents.

## 18. Scalability and Extensibility

The initial deployment remains a Modular Monolith.

Prepare for future growth through:

- Explicit bounded-context boundaries.
- Independent module interfaces.
- Asynchronous task execution for expensive document and diagram generation when justified.
- Outbox-based integration event delivery where needed.
- Stateless API processes with shared PostgreSQL session storage.
- External object storage when artifact volume requires it.

Do not introduce microservices, message brokers, distributed caches, or orchestration platforms without measurable requirements.

## 19. Architecture Governance

Every new backend feature must follow these rules:

1. Identify the owning bounded context.
2. Define or update the domain model.
3. Define the application use case.
4. Define required ports and interfaces.
5. Implement infrastructure adapters.
6. Expose the capability through the API when required.
7. Add authorization.
8. Add tests at the appropriate levels.
9. Update API and domain documentation.
10. Verify architecture dependency rules.

Changes to module boundaries or shared abstractions require an architecture decision record when they materially affect the architecture.

## 20. Definition of Done

A backend feature is complete when:

- Its bounded context is identified.
- Domain logic is isolated.
- Application use cases are implemented.
- Infrastructure adapters are implemented.
- API contracts are documented.
- Authorization is enforced.
- Transaction boundaries are explicit.
- Unit and integration tests pass.
- Architecture rules pass.
- Logging and error handling are implemented.
- Security requirements are addressed.
- Documentation is updated.

## 21. Open Implementation Decisions

The following details should be finalized during implementation design:

- Exact Unit of Work interface and session lifecycle.
- Synchronous versus asynchronous SQLAlchemy usage.
- Integration event dispatching mechanism.
- Background job infrastructure for document generation.
- Rate-limiting implementation and storage.
- File and artifact storage strategy.
- API pagination and filtering conventions.
- API error code catalog.
- Architecture dependency enforcement tooling.

These decisions should be documented when resolved rather than assumed prematurely.

## 22. Summary

Wasl's backend is a Modular Monolith organized around DDD bounded contexts and implemented using Clean Architecture.

The design separates business rules from application workflows, persistence, and HTTP delivery.

This structure provides a maintainable foundation for Wasl's architecture-design workflows while preserving the ability to evolve individual modules as the product grows.
