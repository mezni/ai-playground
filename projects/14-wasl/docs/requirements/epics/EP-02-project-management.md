# EP-02 — Project Management

## 1. Epic Overview

| Attribute | Value |
|---|---|
| Epic ID | EP-02 |
| Epic Name | Project Management |
| Priority | Must Have |
| Status | Planned |
| Bounded Context | Project Management |
| Primary Actors | Solution Architect, Enterprise Architect, Product Owner, Administrator |
| Dependencies | EP-01 — Identity & Access Management |

### Objective

Provide project lifecycle management capabilities that allow authenticated users to create, organize, update, track and archive architecture projects.

Every Wasl project represents an architecture initiative that moves through a structured workflow, from business context and requirements discovery to architecture design, assessment, documentation and approval.

### Business Value

- Provide a central workspace for architecture initiatives.
- Organize architecture work by project category.
- Preserve project ownership and context.
- Track project lifecycle and workflow progress.
- Provide the foundation for requirements, recommendations, diagrams and generated documents.

---

## 2. Scope

### In Scope

- Create architecture projects.
- Assign project ownership.
- Manage project metadata.
- Select a project category.
- Capture business context.
- Update project information.
- List and retrieve projects.
- Archive and restore projects.
- Manage project lifecycle status.
- Display derived workflow progress.

### Out of Scope

- Real-time collaboration.
- Multiple organizations and tenant management.
- Project billing and subscriptions.
- Advanced portfolio management.
- Project scheduling and resource allocation.
- External project-management integrations.
- GitHub synchronization.

---

## 3. Project Categories

Every project must have one category.

| Category | Description | Example |
|---|---|---|
| Traditional Solution | Architecture for conventional software systems. | Customer management platform. |
| AI Enhancement | Existing software enhanced with AI capabilities. | Adding an AI assistant to an existing CRM. |
| AI Solution | A new solution where AI is a core capability. | Intelligent document-processing platform. |
| Agentic AI | A solution using autonomous or semi-autonomous AI agents. | Multi-agent customer-support platform. |

The selected category influences the architecture workflow and the applicability of assessment questions, patterns, recommendations and technology options.

Category selection must not automatically force an architecture pattern or technology decision.

---

## 4. Project Lifecycle

A project follows this lifecycle:

`Draft → Active → On Hold → Completed → Archived`

A project can also be restored from Archived to its previous eligible lifecycle status.

### Status Definitions

| Status | Description |
|---|---|
| Draft | Project has been created but architecture work has not formally started. |
| Active | Project is currently being worked on. |
| On Hold | Project work is temporarily suspended. |
| Completed | Architecture work has reached completion. |
| Archived | Project is no longer active and is hidden from the default project list. |

### Lifecycle Rules

1. New projects start in Draft.
2. A Draft project can become Active.
3. An Active project can become On Hold or Completed.
4. An On Hold project can return to Active.
5. A Completed project can be archived.
6. An Active or On Hold project can be archived only when permitted by the configured lifecycle policy.
7. An archived project can be restored.
8. Restoring a project must not erase its previous information or artifacts.
9. Lifecycle transitions must be recorded.
10. Invalid transitions must be rejected by the domain model.

Archiving is a lifecycle operation, not permanent deletion.

---

## 5. Functional Requirements

### FR-001 — Create Project

The system must allow an authenticated user to create an architecture project.

Required information:

- Project name.
- Project category.

Optional information:

- Description.
- Business problem.
- Business objectives.
- Business domain.
- Business owner.
- Stakeholders.
- Expected outcomes.
- Constraints.

Requirements:

- Assign a unique project identifier.
- Assign the authenticated user as the initial owner.
- Set the initial status to Draft.
- Record creation and update timestamps.
- Validate required information.
- Persist the project.
- Record the creation event.

### FR-002 — Manage Project Ownership and Metadata

The system must associate each project with an owner and its metadata.

Requirements:

- Every project must have an owner.
- The owner must be an existing Wasl user.
- The system must preserve ownership history when ownership changes.
- Only authorized users can change ownership.
- Project metadata must be validated.
- Project updates must update the modification timestamp.
- Project metadata changes must be auditable.

Project metadata includes:

- Name.
- Description.
- Category.
- Business domain.
- Business owner.
- Stakeholders.
- Business objectives.
- Expected outcomes.
- Constraints.

### FR-003 — Manage Project Category

The system must allow an authorized user to select and update the project category.

Supported categories:

- Traditional Solution.
- AI Enhancement.
- AI Solution.
- Agentic AI.

Requirements:

- A project must have exactly one category.
- Category values must come from the supported catalog.
- Category changes must be validated.
- A category change must not silently delete existing requirements, diagrams or artifacts.
- The system must identify affected workflow sections when a category change changes their applicability.
- The user must be informed when existing architecture work may require review.

### FR-004 — Capture Business Context

The system must allow users to capture the business context of an architecture project.

Business context includes:

- Business problem.
- Business objectives.
- Business capabilities.
- Business domain.
- Business owner.
- Stakeholders.
- Expected business outcomes.
- Business constraints.
- Success measures.

Requirements:

- Business context must be associated with its project.
- Users must be able to update business context.
- Changes must be persisted.
- The system must preserve relevant history.
- Business context must be available to downstream requirements and architecture workflows.

### FR-005 — Update Project

The system must allow authorized users to update project information.

Requirements:

- Update project name and description.
- Update category.
- Update business context.
- Update permitted metadata.
- Validate changes.
- Preserve project identity.
- Update modification timestamps.
- Record significant changes.
- Prevent unauthorized modifications.

### FR-006 — List and Retrieve Projects

The system must allow users to discover and access projects they are authorized to view.

Requirements:

- List accessible projects.
- Retrieve a project by identifier.
- Filter projects by status.
- Filter projects by category.
- Search by project name.
- Support pagination and sorting.
- Exclude archived projects from the default list.
- Allow authorized users to include archived projects.
- Enforce access permissions on every request.

The initial MVP may use a simple ownership-based access policy, with administrative access for authorized administrators. The policy must be implemented in the application layer so that project-sharing capabilities can be introduced later.

### FR-007 — Archive and Restore Project

The system must allow authorized users to archive and restore projects.

Requirements:

- Archive a project without deleting its data.
- Record who archived the project and when.
- Exclude archived projects from default project listings.
- Allow authorized users to view archived projects.
- Restore an archived project.
- Preserve requirements, assessments, diagrams, documents and other associated artifacts.
- Record archive and restore events.
- Reject invalid lifecycle transitions.

---

## 6. Workflow Progress

Project progress must be derived from the completion state of its architecture workflow sections.

Initial workflow:

1. Project Setup.
2. Business Context.
3. Requirements.
4. Architecture Assessment.
5. Architecture Design.
6. Pattern Selection.
7. Technology Selection.
8. Security Assessment.
9. Cost Estimation.
10. Diagram Generation.
11. Document Generation.
12. Review and Approval.

Requirements:

- Display workflow sections and their statuses.
- Identify completed, incomplete, blocked and not-started sections.
- Calculate an overall progress indicator.
- Recalculate progress when a workflow section changes.
- Do not allow users to manually set an arbitrary completion percentage.
- Do not mark a project Completed solely because a percentage reaches 100%.
- Apply completion rules defined by the relevant workflow capabilities.

Progress is a derived project view, not an independently editable project attribute.

### Example

A project has 12 workflow sections:

- 6 completed.
- 3 in progress.
- 2 not started.
- 1 blocked.

The project dashboard displays the section states and an overall completion indicator based on the defined progress calculation policy.

The calculation policy should be configurable and documented. A simple MVP calculation can use completed sections divided by applicable workflow sections.

---

## 7. User Stories

| ID | User Story | Priority |
|---|---|---|
| US-007 | As a Solution Architect, I want to create a project so that I can start an architecture initiative. | Must |
| US-008 | As a project owner, I want to manage project metadata and ownership so that project information remains accurate. | Must |
| US-009 | As a project owner, I want to select a project category so that Wasl can provide the appropriate architecture workflow. | Must |
| US-010 | As a project owner, I want to capture business context so that architecture decisions are aligned with business objectives. | Must |
| US-011 | As a project owner, I want to update project information so that the project reflects current information. | Must |
| US-012 | As a user, I want to list, search and retrieve accessible projects so that I can find my architecture work. | Must |
| US-013 | As a project owner, I want to archive and restore projects so that I can manage completed or inactive initiatives without losing their data. | Must |

---

## 8. Domain Model

### Aggregate Root

**Project**

The Project aggregate controls project identity, metadata, ownership and lifecycle.

It is responsible for enforcing project-level business invariants.

### Entities

| Entity | Responsibility |
|---|---|
| Project | Root entity representing an architecture initiative. |
| ProjectOwnerHistory | Records ownership changes. |
| ProjectBusinessContext | Captures business problem, objectives and context. |
| ProjectStakeholder | Represents a stakeholder associated with the project. |
| ProjectLifecycleHistory | Records project status transitions. |

The implementation may represent some of these concepts as value objects or separate entities depending on their lifecycle and persistence needs.

### Value Objects

- ProjectId
- ProjectName
- ProjectDescription
- ProjectCategory
- ProjectStatus
- BusinessDomain
- BusinessObjective
- BusinessConstraint
- BusinessOutcome
- StakeholderReference
- ProjectOwnerId

### Domain Events

- ProjectCreated
- ProjectUpdated
- ProjectCategoryChanged
- ProjectOwnerChanged
- ProjectBusinessContextUpdated
- ProjectActivated
- ProjectPutOnHold
- ProjectResumed
- ProjectCompleted
- ProjectArchived
- ProjectRestored

### Key Invariants

1. Every project must have a unique identifier.
2. Every project must have a non-empty name.
3. Every project must have exactly one supported category.
4. Every project must have an owner.
5. The owner must reference a valid user.
6. A new project must start in Draft.
7. Project status changes must follow valid lifecycle transitions.
8. An archived project cannot be modified through normal project operations.
9. Archiving must not delete associated project data.
10. Restoring a project must preserve its identity and artifacts.
11. Project progress must be derived from workflow state.
12. Project access must be authorized independently of whether the project identifier is known.

---

## 9. API Requirements

Base path: `/api/v1`

| Method | Endpoint | Description | Authorization |
|---|---|---|---|
| POST | `/projects` | Create a project | Authenticated |
| GET | `/projects` | List accessible projects | Authenticated |
| GET | `/projects/{project_id}` | Retrieve project details | Authorized project access |
| PATCH | `/projects/{project_id}` | Update project metadata | Project owner or authorized user |
| PATCH | `/projects/{project_id}/category` | Change project category | Project owner or authorized user |
| PATCH | `/projects/{project_id}/business-context` | Update business context | Project owner or authorized user |
| PATCH | `/projects/{project_id}/owner` | Change project owner | Authorized user |
| POST | `/projects/{project_id}/activate` | Activate project | Authorized project access |
| POST | `/projects/{project_id}/hold` | Put project on hold | Authorized project access |
| POST | `/projects/{project_id}/resume` | Resume project | Authorized project access |
| POST | `/projects/{project_id}/complete` | Complete project | Authorized project access |
| POST | `/projects/{project_id}/archive` | Archive project | Authorized project access |
| POST | `/projects/{project_id}/restore` | Restore project | Authorized project access |
| GET | `/projects/{project_id}/progress` | Retrieve workflow progress | Authorized project access |

### API Design Rules

- Use request and response DTOs.
- Validate inputs using Pydantic.
- Use consistent error response structures.
- Return appropriate HTTP status codes.
- Do not expose ORM entities directly.
- Enforce project access in the application layer.
- Use pagination for project listings.
- Use explicit lifecycle commands rather than allowing arbitrary status updates through a generic PATCH endpoint.

---

## 10. Persistence Requirements

Use the PostgreSQL `projects` schema.

Initial tables:

| Table | Purpose |
|---|---|
| `projects.projects` | Core project information. |
| `projects.project_business_contexts` | Business context information. |
| `projects.project_stakeholders` | Project stakeholder references. |
| `projects.project_owner_history` | Ownership change history. |
| `projects.project_lifecycle_history` | Project lifecycle transitions. |

### Project Table — Initial Fields

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key. |
| name | VARCHAR(200) | Project name. |
| description | TEXT | Project description. |
| category | VARCHAR(50) | Project category. |
| status | VARCHAR(30) | Lifecycle status. |
| owner_id | UUID | Reference to identity user. |
| created_at | TIMESTAMPTZ | Creation timestamp. |
| updated_at | TIMESTAMPTZ | Last modification timestamp. |
| archived_at | TIMESTAMPTZ | Archive timestamp, nullable. |

### Business Context Table — Initial Fields

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key. |
| project_id | UUID | Associated project. |
| business_problem | TEXT | Problem being addressed. |
| business_domain | VARCHAR(150) | Business domain. |
| business_objectives | JSONB | Business objectives. |
| expected_outcomes | JSONB | Expected outcomes. |
| constraints | JSONB | Business constraints. |
| business_owner | VARCHAR(200) | Business owner reference or display name. |
| created_at | TIMESTAMPTZ | Creation timestamp. |
| updated_at | TIMESTAMPTZ | Last modification timestamp. |

### Persistence Rules

- Use UUID primary keys.
- Use foreign keys where appropriate.
- Index project owner, category, status and creation date.
- Use database transactions for multi-record changes.
- Store timestamps in UTC.
- Use JSONB only for structured fields that do not require independent relational querying.
- Preserve lifecycle and ownership history.
- Do not cascade-delete architecture artifacts when a project is archived.

The exact persistence model should be finalized during database design.

---

## 11. Authorization Requirements

Project access must be enforced by the backend.

Initial MVP policy:

- Authenticated users can create projects.
- The creator becomes the initial owner.
- Project owners can view and update their projects.
- Administrators can access projects for administrative purposes.
- Other users cannot access a project unless explicitly authorized.
- Ownership changes require an authorized operation.
- Knowing a project UUID must never grant access.

Future project-sharing capabilities may introduce project-level roles such as Owner, Editor and Viewer.

---

## 12. Acceptance Criteria

### Project Creation

- An authenticated user can create a project with a valid name and category.
- The creator becomes the initial owner.
- The initial status is Draft.
- A unique project identifier is generated.
- Invalid or missing required fields are rejected.
- The project is persisted successfully.

### Project Metadata

- Authorized users can update project metadata.
- Invalid category values are rejected.
- Unauthorized users cannot modify project information.
- Significant changes are recorded.
- Project update timestamps are maintained.

### Project Category

- All four supported categories are available.
- Exactly one category is assigned to a project.
- Changing a category does not silently delete existing architecture artifacts.
- The user is informed when the change may affect existing workflow work.

### Business Context

- Authorized users can create and update business context.
- Business context remains associated with the correct project.
- Downstream architecture workflows can retrieve it.
- Updates are persisted.

### Project Discovery

- Users can list projects they are authorized to access.
- Users can filter by status and category.
- Users can search by project name.
- Pagination works correctly.
- Archived projects are excluded from the default listing.

### Lifecycle

- New projects start in Draft.
- Valid lifecycle transitions succeed.
- Invalid transitions are rejected.
- Archiving preserves project data.
- Restoring makes the project accessible again according to its permissions.
- Lifecycle history is retained.

### Workflow Progress

- Progress is derived from workflow section states.
- The progress view identifies incomplete and blocked sections.
- Changes to workflow sections update the derived progress.
- Users cannot manually overwrite the calculated progress value.

---

## 13. Testing Requirements

### Unit Tests

- Project creation.
- Project name validation.
- Project category validation.
- Project ownership rules.
- Project lifecycle transitions.
- Archive and restore behavior.
- Business context validation.
- Workflow progress calculation.

### Integration Tests

- Project creation and persistence.
- Project metadata updates.
- Category changes.
- Business context updates.
- Project listing and filtering.
- Project authorization.
- Archive and restore workflows.
- Lifecycle history persistence.

### Security Tests

- Accessing another user's project.
- Unauthorized project modification.
- Unauthorized ownership changes.
- Project identifier enumeration.
- Access to archived projects.
- Privilege escalation through project APIs.

---

## 14. Definition of Done

- All functional requirements are implemented.
- Project domain model and invariants are defined.
- Project lifecycle is enforced by the domain model.
- API endpoints are documented.
- Database migrations are available.
- Project authorization is enforced in the backend.
- Unit and integration tests pass.
- Security tests pass.
- Archive and restore preserve associated data.
- Workflow progress is derived, not manually editable.
- Documentation is updated.

---

## 15. Dependencies and Implementation Notes

### Dependencies

- EP-01 Identity & Access Management.

### Downstream Dependencies

This epic provides the project foundation for:

- EP-03 Requirements Management.
- EP-04 Architecture Assessment.
- EP-06 Architecture Pattern Recommendation.
- EP-07 Technology Recommendation.
- EP-08 Architecture Design.
- EP-09 Security Assessment.
- EP-11 Cost Estimation.
- EP-12 Diagram Generation.
- EP-13 Document Generation.
- EP-14 Artifact Management.
- EP-15 Safe Regeneration.
- EP-16 Review & Approval.

### Recommended Implementation Sequence

1. Project domain model.
2. Project aggregate and lifecycle invariants.
3. Project value objects and domain events.
4. Project application use cases.
5. Project persistence and migrations.
6. Project API endpoints.
7. Project authorization.
8. Business context management.
9. Project lifecycle history.
10. Workflow progress integration.
11. Automated tests.


