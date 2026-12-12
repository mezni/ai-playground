# Wasl — Architecture Overview

**Project:** Wasl  
**Document:** Architecture Overview  
**Version:** 1.0  
**Status:** Draft

## 1. Purpose

This document describes the high-level software architecture of Wasl.

It defines:
- Architectural style.
- System components.
- Bounded contexts.
- Technology stack.
- Component responsibilities.
- Communication patterns.
- Deployment approach.
- Architectural principles.

The purpose is to establish a consistent architectural foundation before implementation.

## 2. System Overview

Wasl is a solution architecture design platform that helps architects transform business requirements into architecture recommendations, diagrams, security assessments, cost estimates, and technical documentation.

The platform uses a deterministic rules engine to generate explainable recommendations.

### 2.1 Main Capabilities

- User and access management.
- Project management.
- Requirements management.
- Architecture assessment.
- Architecture pattern recommendations.
- Technology recommendations.
- Security assessment.
- Governance and compliance.
- Cost estimation.
- Architecture diagram generation.
- Document generation.
- Artifact management and safe regeneration.
- Architecture review and approval.

## 3. Architectural Style

### 3.1 Modular Monolith

Wasl will initially use a Modular Monolith architecture.

The application is deployed as one backend application, but its internal structure is divided into independent business modules.

Each module owns its domain logic, application use cases, and persistence responsibilities.

Benefits:
- Simpler deployment and operations.
- Lower infrastructure complexity.
- Easier local development.
- Clear business boundaries.
- Easier testing.
- Future extraction into services when justified.

Modules must communicate through explicit application contracts rather than directly accessing each other's internal implementation.

### 3.2 Domain-Driven Design

DDD is used to model the business domain.

Each major business capability is represented by a bounded context.

Initial bounded contexts:

| Bounded Context | Responsibility |
|---|---|
| Identity & Access Management | Users, authentication, roles, permissions. |
| Project Management | Projects, project types, business context, workflow. |
| Requirements Management | Functional and non-functional requirements. |
| Architecture Assessment | Quality attributes, constraints, and assessments. |
| Rules Engine | Rule definitions, evaluation, and execution. |
| Architecture Design | Components, relationships, and architecture decisions. |
| Recommendations | Architecture patterns and technology recommendations. |
| Security & Governance | Security assessments, controls, and compliance. |
| Cost Management | Infrastructure and service cost estimation. |
| Diagram Generation | Architecture diagram generation and versioning. |
| Document Generation | Architecture document generation. |
| Artifact Management | Artifact versions, dependencies, traceability, regeneration. |
| Review & Approval | Architecture review and approval workflows. |
| Administration & Catalogs | Patterns, technologies, rules, and reusable catalogs. |

A bounded context owns its domain model and business rules.

### 3.3 Clean Architecture

Each backend module follows Clean Architecture.

```text
Presentation
     |
     v
Application
     |
     v
Domain

Infrastructure
     |
     +---- implements interfaces defined by inner layers
```

Responsibilities:

**Domain**
- Entities.
- Value objects.
- Aggregates.
- Domain services.
- Domain events.
- Business invariants.

**Application**
- Use cases.
- Commands and queries.
- Application services.
- Repository interfaces.
- Transaction orchestration.

**Infrastructure**
- Database repositories.
- SQLAlchemy models.
- External service integrations.
- File storage.
- Message delivery.

**Presentation**
- FastAPI routes.
- Request and response schemas.
- Authentication and authorization dependencies.
- HTTP error mapping.

Dependency rule:

Inner layers must not depend on outer layers or infrastructure frameworks.

## 4. High-Level System Architecture

```mermaid
flowchart TB
    U[Architect / Administrator]

    subgraph Frontend["Frontend - React + TypeScript"]
        UI[Web Application]
        APIClient[API Client]
        UI --> APIClient
    end

    subgraph Backend["Backend - FastAPI Modular Monolith"]
        API[REST API]

        subgraph Modules["Business Modules"]
            IAM[Identity & Access]
            PM[Project Management]
            RM[Requirements]
            AA[Architecture Assessment]
            RE[Rules Engine]
            AD[Architecture Design]
            REC[Recommendations]
            SEC[Security & Governance]
            COST[Cost Management]
            DG[Diagram Generation]
            DOC[Document Generation]
            ART[Artifact Management]
            REV[Review & Approval]
            ADM[Administration & Catalogs]
        end

        API --> IAM
        API --> PM
        API --> RM
        API --> AA
        API --> RE
        API --> AD
        API --> REC
        API --> SEC
        API --> COST
        API --> DG
        API --> DOC
        API --> ART
        API --> REV
        API --> ADM
    end

    subgraph Persistence["Persistence"]
        DB[(PostgreSQL)]
        FILES[File Storage]
    end

    U --> UI
    APIClient --> API

    Modules --> DB
    DG --> FILES
    DOC --> FILES
    ART --> FILES
```

## 5. Technology Stack

### 5.1 Frontend

| Technology | Responsibility |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Vite | Development and build |
| Material UI | UI components |
| React Hook Form | Form management |
| Zod | Client-side validation |
| TanStack Query | API state and caching |
| Zustand | Application state |

### 5.2 Backend

| Technology | Responsibility |
|---|---|
| Python | Backend language |
| FastAPI | REST API framework |
| Pydantic | Validation and data schemas |
| SQLAlchemy | Persistence |
| Alembic | Database migrations |
| Pytest | Automated testing |

### 5.3 Database and Storage

| Technology | Responsibility |
|---|---|
| PostgreSQL | Primary relational database |
| File Storage | Generated documents and artifact files |

### 5.4 Diagram and Document Generation

| Technology | Responsibility |
|---|---|
| Mermaid | Architecture diagrams |
| Markdown | Document representation |
| Jinja2 | Document templates |
| python-docx | DOCX export |

### 5.5 Infrastructure

| Technology | Responsibility |
|---|---|
| Docker | Containerization |
| Docker Compose | Local environment |
| Nginx | Reverse proxy |
| Kubernetes | Future deployment option |

## 6. Backend Module Structure

The backend is organized by bounded context.

```text
backend/
└── app/
    ├── main.py
    │
    ├── core/
    │   ├── config.py
    │   ├── security.py
    │   ├── dependencies.py
    │   ├── exceptions.py
    │   └── logging.py
    │
    ├── modules/
    │   ├── identity/
    │   ├── projects/
    │   ├── requirements/
    │   ├── assessment/
    │   ├── rules_engine/
    │   ├── architecture/
    │   ├── recommendations/
    │   ├── security/
    │   ├── costing/
    │   ├── diagrams/
    │   ├── documents/
    │   ├── artifacts/
    │   ├── reviews/
    │   └── administration/
    │
    ├── infrastructure/
    │   ├── database/
    │   ├── persistence/
    │   ├── storage/
    │   └── external_services/
    │
    └── shared/
        ├── kernel/
        ├── events/
        └── contracts/
```

Each module follows:

```text
module/
├── domain/
├── application/
├── infrastructure/
└── presentation/
```

## 7. Frontend Architecture

The frontend uses a feature-based architecture.

```text
frontend/
└── src/
    ├── app/
    │   ├── router.tsx
    │   ├── providers/
    │   └── store.ts
    │
    ├── features/
    │   ├── authentication/
    │   ├── projects/
    │   ├── requirements/
    │   ├── assessment/
    │   ├── architecture/
    │   ├── recommendations/
    │   ├── security/
    │   ├── costing/
    │   ├── diagrams/
    │   ├── documents/
    │   └── artifacts/
    │
    ├── components/
    ├── layouts/
    ├── services/
    ├── hooks/
    ├── types/
    └── utils/
```

Each feature should contain its own components, hooks, API operations, types, and validation schemas where appropriate.

## 8. Communication Architecture

### Frontend to Backend

- REST APIs.
- JSON request and response payloads.
- Versioned API prefix: `/api/v1`.
- Secure session-based authentication.

### Backend Module Communication

Modules communicate through:
- Application service interfaces.
- Explicit contracts.
- Domain events when asynchronous reactions are appropriate.

Avoid direct access to another module's repositories or database models.

### External Services

External services are accessed through infrastructure adapters and interfaces defined by the application or domain where appropriate.

## 9. Data Architecture

PostgreSQL is the primary data store.

Use logical schema separation to establish ownership.

Initial schemas may include:

| Schema | Responsibility |
|---|---|
| identity | Users, roles, permissions, sessions. |
| projects | Projects, business context, workflow. |
| requirements | Functional and non-functional requirements. |
| architecture | Components, relationships, decisions. |
| recommendations | Pattern and technology recommendations. |
| security | Security assessments and controls. |
| costing | Cost estimates and scenarios. |
| artifacts | Documents, diagrams, versions, dependencies. |
| administration | Reusable catalogs and configuration. |

Schema ownership must align with bounded context responsibilities.

## 10. Artifact Architecture

Artifacts are first-class domain objects.

Examples:
- Architecture recommendations.
- Architecture diagrams.
- Security assessments.
- Cost estimates.
- High-Level Design documents.

Each artifact should maintain:
- Unique identifier.
- Project identifier.
- Artifact type.
- Version.
- Lifecycle status.
- Source references.
- Dependencies.
- Content or storage reference.
- Creation and update timestamps.

The system must preserve artifact history and support safe regeneration.

### Regeneration

```text
Source Change
     |
     v
Impact Detection
     |
     v
Identify Affected Artifacts
     |
     v
Generate Proposal
     |
     v
Compare Versions
     |
     v
User Decision
   /     \
Accept   Reject
  |        |
New      Preserve
Version  Existing
```

No existing manual modification may be silently overwritten.

## 11. Security Architecture

Security controls include:
- Authentication.
- Backend-enforced RBAC.
- Secure session management.
- Password hashing using Argon2id.
- CSRF protection for cookie-authenticated requests.
- Input validation.
- Rate limiting.
- Audit logging.
- Secret management.
- TLS in production.

Project access must be authorized independently of frontend visibility.

## 12. Deployment Architecture

Initial deployment uses Docker Compose.

```mermaid
flowchart TB
    Browser[User Browser]
    Nginx[Nginx Reverse Proxy]
    Frontend[React Application]
    Backend[FastAPI Application]
    DB[(PostgreSQL)]
    Storage[File Storage]

    Browser --> Nginx
    Nginx --> Frontend
    Nginx --> Backend
    Backend --> DB
    Backend --> Storage
```

Production deployment can evolve to container orchestration when scale and operational requirements justify it.

## 13. Architecture Principles

1. Business logic must remain independent of frameworks.
2. Each bounded context owns its domain model.
3. Modules must communicate through explicit contracts.
4. Database access must follow module ownership.
5. Architecture recommendations must be deterministic and explainable.
6. Rules must be versioned and reproducible.
7. Artifacts must be versioned and traceable.
8. Regeneration must preserve manual edits.
9. Security must be enforced by the backend.
10. Automated tests must protect business invariants.
11. Prefer a modular monolith until there is a measurable reason to distribute services.

## 14. Future Evolution

The architecture should allow future capabilities without requiring a complete redesign.

Potential extensions:
- LLM-assisted architecture recommendations.
- Multi-agent architecture workflows.
- Knowledge repository.
- External cloud pricing integrations.
- Visual diagram editor.
- Enterprise SSO.
- Multi-tenant architecture.
- Background job processing.
- Dedicated services for modules with justified independent scaling requirements.

## 15. Open Architectural Questions

The following decisions require validation during detailed design:

1. Whether background processing is required for long-running generation tasks in the MVP.
2. Whether generated files use local storage initially or an object storage abstraction from day one.
3. Whether domain events require a transactional outbox in the initial release.
4. Whether the MVP needs a dedicated job queue.
5. Whether all bounded contexts need separate PostgreSQL schemas or whether some can share schemas initially.

These questions should be resolved through ADRs before implementation of the affected capabilities.

---

**End of Architecture Overview**
