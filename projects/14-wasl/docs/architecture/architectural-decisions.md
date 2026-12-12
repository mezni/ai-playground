# Wasl — Architectural Decisions

**Project:** Wasl  
**Document:** Architectural Decisions  
**Version:** 1.0  
**Status:** Draft

## 1. Purpose

This document records significant architectural decisions made during the design and development of Wasl.

Each decision documents:
- Context.
- Problem.
- Options considered.
- Selected decision.
- Rationale.
- Consequences.

Architectural decisions must be traceable and revisited when requirements or constraints change.

## 2. Decision Status

| Status | Meaning |
|---|---|
| Proposed | Decision is under consideration. |
| Accepted | Decision is approved and should guide implementation. |
| Rejected | Option was considered but not selected. |
| Superseded | Replaced by another decision. |

## 3. Decision Summary

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Modular Monolith Architecture | Accepted |
| ADR-002 | Domain-Driven Design | Accepted |
| ADR-003 | Clean Architecture | Accepted |
| ADR-004 | React and TypeScript Frontend | Accepted |
| ADR-005 | Python and FastAPI Backend | Accepted |
| ADR-006 | PostgreSQL Database | Accepted |
| ADR-007 | REST API | Accepted |
| ADR-008 | Rules-Based Recommendation Engine | Accepted |
| ADR-009 | Mermaid for Architecture Diagrams | Accepted |
| ADR-010 | Markdown-Based Document Generation | Accepted |
| ADR-011 | Artifact Versioning and Traceability | Accepted |
| ADR-012 | Safe Regeneration | Accepted |
| ADR-013 | Session-Based Authentication | Accepted |
| ADR-014 | Role-Based Access Control | Accepted |
| ADR-015 | Docker Compose for Local Development | Accepted |

---

## ADR-001 — Modular Monolith Architecture

**Status:** Accepted

### Context

Wasl contains multiple business capabilities, including identity, project management, requirements, architecture recommendations, security, and document generation.

A distributed microservices architecture would introduce additional deployment, communication, monitoring, and operational complexity.

### Options Considered

1. Monolithic application without module boundaries.
2. Modular Monolith.
3. Microservices.

### Decision

Adopt a Modular Monolith architecture.

### Rationale

- Simpler initial deployment.
- Lower operational overhead.
- Clear business boundaries.
- Easier local development.
- Allows future service extraction.

### Consequences

- Modules must have explicit ownership.
- Modules must not access other modules' internal repositories.
- Cross-module communication must use explicit contracts.
- Database boundaries must be respected.

---

## ADR-002 — Domain-Driven Design

**Status:** Accepted

### Context

Wasl contains multiple business domains with distinct responsibilities and rules.

### Options Considered

1. Traditional layered architecture without domain boundaries.
2. Domain-Driven Design.
3. Feature-based organization without explicit domain modeling.

### Decision

Adopt DDD with bounded contexts, aggregates, entities, value objects, and domain events.

### Rationale

- Establishes clear business boundaries.
- Makes complex business rules explicit.
- Supports independent domain evolution.
- Improves maintainability and traceability.

### Consequences

- Each bounded context owns its domain model.
- Aggregates enforce business invariants.
- Domain events represent meaningful business occurrences.
- Cross-context dependencies must be explicit.

---

## ADR-003 — Clean Architecture

**Status:** Accepted

### Context

The application must remain maintainable and testable as new business capabilities are added.

### Options Considered

1. Traditional layered architecture.
2. Clean Architecture.
3. Framework-centric architecture.

### Decision

Adopt Clean Architecture within each backend module.

### Rationale

- Separates business logic from frameworks.
- Improves unit testing.
- Makes infrastructure replaceable.
- Reduces framework coupling.

### Consequences

- Domain code must not depend on FastAPI or SQLAlchemy.
- Application use cases depend on abstractions.
- Infrastructure implements repository and service interfaces.
- Presentation handles HTTP concerns.

---

## ADR-004 — React and TypeScript Frontend

**Status:** Accepted

### Context

Wasl requires a responsive web interface with complex forms, architecture diagrams, tables, and project workflows.

### Options Considered

1. React with TypeScript.
2. Vue with TypeScript.
3. Angular.

### Decision

Use React and TypeScript with Vite.

### Rationale

- Component-based architecture.
- Strong ecosystem.
- Type safety.
- Suitable for complex interactive interfaces.

### Consequences

Use:
- Material UI.
- React Hook Form.
- Zod.
- TanStack Query.
- Zustand.

---

## ADR-005 — Python and FastAPI Backend

**Status:** Accepted

### Context

Wasl requires a backend that supports rules evaluation, document generation, architecture processing, and future AI integration.

### Options Considered

1. Python with FastAPI.
2. Node.js with NestJS.
3. Java with Spring Boot.

### Decision

Use Python and FastAPI.

### Rationale

- Strong ecosystem for automation and AI.
- Excellent validation support.
- Asynchronous API support.
- Good integration with document and diagram processing libraries.

### Consequences

Use:
- Pydantic.
- SQLAlchemy.
- Alembic.
- Pytest.

---

## ADR-006 — PostgreSQL Database

**Status:** Accepted

### Context

Wasl manages structured business data, architecture decisions, requirements, relationships, and artifact metadata.

### Options Considered

1. PostgreSQL.
2. MySQL.
3. MongoDB.

### Decision

Use PostgreSQL as the primary database.

### Rationale

- Strong relational integrity.
- Transaction support.
- JSONB support.
- Flexible indexing.
- Mature ecosystem.

### Consequences

- SQLAlchemy manages persistence.
- Alembic manages schema migrations.
- Database schema ownership follows bounded contexts.

---

## ADR-007 — REST API

**Status:** Accepted

### Context

The frontend requires a stable interface to communicate with backend capabilities.

### Options Considered

1. REST.
2. GraphQL.
3. gRPC.

### Decision

Use versioned REST APIs.

### Rationale

- Simple integration with React.
- Clear resource-oriented contracts.
- Mature tooling.
- Straightforward testing and documentation.

### Consequences

- API prefix: `/api/v1`.
- JSON request and response payloads.
- OpenAPI documentation.
- Consistent error response structure.

---

## ADR-008 — Rules-Based Recommendation Engine

**Status:** Accepted

### Context

Architecture recommendations must be explainable, predictable, and reproducible.

### Options Considered

1. LLM-based recommendations.
2. Deterministic rules engine.
3. Hybrid rules and LLM approach.

### Decision

Use a deterministic rules engine for the MVP.

### Rationale

- Predictable results.
- Easier testing.
- Explicit decision logic.
- Reproducibility.
- No dependency on LLM availability or inference cost.

### Consequences

Rules must:
- Be versioned.
- Be testable.
- Support conditions and actions.
- Include explanations.
- Record the rule versions used during evaluation.

LLM-assisted recommendations may be introduced in a future release.

---

## ADR-009 — Mermaid for Architecture Diagrams

**Status:** Accepted

### Context

Wasl must generate diagrams from architecture information and support source editing and version control.

### Options Considered

1. Mermaid.
2. PlantUML.
3. Structurizr DSL.

### Decision

Use Mermaid for MVP diagrams.

### Rationale

- Text-based representation.
- Easy integration with Markdown.
- Source can be versioned.
- Supports common architecture diagrams.

### Consequences

- Store Mermaid source as part of diagram artifacts.
- Provide diagram preview.
- Provide source editing.
- Preserve diagram versions.

Structurizr may be introduced for more advanced C4 modeling later.

---

## ADR-010 — Markdown-Based Document Generation

**Status:** Accepted

### Context

Wasl generates architecture documents from project information and architecture decisions.

### Options Considered

1. Direct DOCX generation.
2. Markdown with templates and export.
3. HTML-based document generation.

### Decision

Use Markdown as the primary document representation, with Jinja2 templates and DOCX export.

### Rationale

- Readable source.
- Easy version control.
- Template reuse.
- Portable format.
- Supports multiple export formats.

### Consequences

- Generated document content is maintained in Markdown.
- Jinja2 handles templates.
- python-docx provides DOCX export.
- Source versions must be preserved.

---

## ADR-011 — Artifact Versioning and Traceability

**Status:** Accepted

### Context

Wasl's key differentiator is the ability to trace architecture artifacts to requirements, decisions, and source information.

### Options Considered

1. Store only the latest artifact.
2. Maintain artifact versions without source relationships.
3. Maintain versioned artifacts with explicit source traceability.

### Decision

Use versioned artifacts with source references and dependency tracking.

### Rationale

- Preserves architecture history.
- Supports impact analysis.
- Enables reproducibility.
- Makes generated content explainable.

### Consequences

Each artifact version must retain:
- Source references.
- Source versions.
- Generation metadata.
- Content snapshot.
- Version number.
- Creation timestamp.

---

## ADR-012 — Safe Regeneration

**Status:** Accepted

### Context

Requirements and architecture decisions change over time. Regenerating artifacts must not destroy manual modifications.

### Options Considered

1. Automatically overwrite existing artifacts.
2. Require users to regenerate artifacts manually.
3. Generate proposals and require explicit acceptance.

### Decision

Adopt proposal-based regeneration.

### Rationale

- Prevents accidental data loss.
- Preserves manual edits.
- Gives users control.
- Supports review and auditability.

### Consequences

The regeneration workflow must:
1. Detect source changes.
2. Identify affected artifacts.
3. Generate a proposed version.
4. Compare old and proposed versions.
5. Preserve manual modifications.
6. Allow acceptance or rejection.
7. Record the decision.

---

## ADR-013 — Session-Based Authentication

**Status:** Accepted

### Context

Wasl is a browser-based application requiring secure user authentication.

### Options Considered

1. JWT stored in browser local storage.
2. Opaque server-managed sessions using secure cookies.
3. External identity provider.

### Decision

Use server-managed sessions with secure browser cookies for MVP.

### Rationale

- Centralized session revocation.
- Reduced exposure of credentials to browser JavaScript.
- Straightforward logout and deactivation behavior.
- Suitable for the initial single-application deployment.

### Consequences

- Session identifiers must be unpredictable.
- Persist only secure session verifiers.
- Use Secure, HttpOnly, and appropriate SameSite cookie settings.
- Enforce CSRF protection.
- Support expiration and revocation.

---

## ADR-014 — Role-Based Access Control

**Status:** Accepted

### Context

Wasl supports different user responsibilities and administrative capabilities.

### Options Considered

1. Simple administrator/user distinction.
2. Role-Based Access Control.
3. Attribute-Based Access Control.

### Decision

Use RBAC for MVP.

### Rationale

- Easy to understand.
- Supports multiple professional roles.
- Provides centralized permission management.
- Can be extended with additional authorization policies.

### Consequences

- Users can have multiple roles.
- Roles contain permissions.
- Backend enforces authorization.
- Project ownership and resource-level access must also be checked.

---

## ADR-015 — Docker Compose for Local Development

**Status:** Accepted

### Context

Developers need a consistent local environment for the frontend, backend, and database.

### Options Considered

1. Manual local installation.
2. Docker Compose.
3. Kubernetes for local development.

### Decision

Use Docker Compose for local development.

### Rationale

- Consistent development environment.
- Simplified service startup.
- Easy PostgreSQL integration.
- Lower setup complexity.

### Consequences

- Provide a root `docker-compose.yml`.
- Provide `.env.example`.
- Document setup and startup instructions.
- Keep production deployment decisions separate from local development.

---

## 4. Adding New Decisions

New architectural decisions must follow this template:

### ADR-XXX — Decision Title

**Status:** Proposed / Accepted / Rejected / Superseded

#### Context
Explain the problem and architectural circumstances.

#### Options Considered
List realistic alternatives.

#### Decision
Describe the selected approach.

#### Rationale
Explain why the option was selected.

#### Consequences
Document benefits, limitations, risks, and implementation implications.

#### Related Requirements
Reference relevant epics and user stories.

---

## 5. Decision Review

Architectural decisions should be revisited when:
- Business requirements change.
- New technical constraints appear.
- Performance or scalability requirements change.
- Security requirements change.
- A decision introduces significant maintenance overhead.
- New capabilities require architectural extensions.

A superseded decision must remain documented for historical traceability.

---

**End of Architectural Decisions**
