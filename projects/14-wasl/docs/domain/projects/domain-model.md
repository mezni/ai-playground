

# Project Management — Domain Model

## 1. Purpose

The Project Management bounded context owns the lifecycle and core identity of architecture projects in Wasl.

It provides the foundation for architects to create, organize, update, and manage architecture design initiatives.

It is responsible for:

- Creating and managing architecture projects.
- Defining project identity and metadata.
- Classifying projects by project category.
- Managing project lifecycle and status.
- Tracking project ownership and creation information.
- Archiving and restoring projects.
- Providing project context to other bounded contexts.

It does not own requirements, architecture decisions, recommendations, diagrams, documents, or security assessments. Those belong to their respective bounded contexts.

## 2. Project categories

Wasl supports four initial project categories:

| Category | Description |
|---|---|
| Traditional Solution | A conventional software or enterprise solution. |
| AI Enhancement | An existing solution enhanced with AI capabilities. |
| AI Solution | A new solution where AI is a core capability. |
| Agentic AI | A solution involving autonomous or semi-autonomous AI agents. |

Project categories are stable domain concepts in the MVP. Additional categories may be introduced through administration capabilities in the future.

## 3. Project lifecycle

Initial lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active
    Active --> OnHold
    OnHold --> Active
    Active --> Completed
    OnHold --> Completed
    Draft --> Archived
    Active --> Archived
    OnHold --> Archived
    Completed --> Archived
    Archived --> Draft: Restore
```

Status definitions:

| Status | Meaning |
|---|---|
| Draft | Project created but architecture work has not formally started. |
| Active | Project is being designed or managed. |
| On Hold | Work is temporarily suspended. |
| Completed | Architecture work has been completed. |
| Archived | Project is no longer part of the active workspace. |

An archived project is retained for historical traceability.

## 4. Aggregate roots

The initial domain model contains one primary aggregate root.

| Aggregate | Responsibility |
|---|---|
| Project | Owns project identity, metadata, classification, ownership, lifecycle, and project-level version information. |

Do not introduce separate aggregates for project members, project settings, or project categories in the MVP without a demonstrated business requirement.

## 5. Entities

### Project

The `Project` aggregate root represents an architecture initiative.

Attributes:

| Attribute | Type | Description |
|---|---|---|
| id | ProjectId | Unique project identifier. |
| name | ProjectName | Project name. |
| description | ProjectDescription | Optional project description. |
| category | ProjectCategory | Project category. |
| status | ProjectStatus | Current lifecycle status. |
| owner_id | UserId | User responsible for the project. |
| created_by | UserId | User who created the project. |
| created_at | datetime | Creation timestamp. |
| updated_at | datetime | Last update timestamp. |
| version | integer | Optimistic concurrency version. |
| archived_at | datetime? | Archival timestamp, when applicable. |

`owner_id` and `created_by` are identifiers from the Identity & Access Management context. Project Management does not own or modify User entities.

## 6. Value objects

| Value Object | Responsibility |
|---|---|
| ProjectId | Unique project identity. |
| ProjectName | Validated project name. |
| ProjectDescription | Optional project description. |
| ProjectCategory | Supported project classification. |
| ProjectStatus | Lifecycle state. |
| UserId | Identity reference to the project owner or creator. |

Detailed definitions belong in `value-objects.md`.

## 7. Domain services

The aggregate should own its lifecycle behavior wherever possible.

Potential domain service:

**ProjectLifecyclePolicy**

Responsible for evaluating lifecycle transition rules if those rules become shared or more complex.

Do not introduce a domain service simply to move ordinary aggregate behavior outside the aggregate.

## 8. Repository interface

The domain layer defines a repository abstraction:

```python
from typing import Protocol
from uuid import UUID


class ProjectRepository(Protocol):
    def get_by_id(self, project_id: UUID) -> "Project | None": ...

    def save(self, project: "Project") -> None: ...

    def exists_by_name_for_owner(
        self,
        owner_id: UUID,
        normalized_name: str,
    ) -> bool: ...
```

The implementation belongs in the infrastructure layer.

The repository must enforce the agreed uniqueness policy within a transaction. The initial policy is that a project name must be unique for its owner, using normalized name comparison.

## 9. Domain events

Initial events:

- ProjectCreated
- ProjectUpdated
- ProjectCategoryChanged
- ProjectOwnerChanged
- ProjectStatusChanged
- ProjectArchived
- ProjectRestored

Event definitions belong in `domain-events.md`.

## 10. Context boundaries

Project Management owns:

- Project identity.
- Project metadata.
- Project category.
- Project lifecycle.
- Project ownership.

Other contexts own:

| Bounded Context | Owns |
|---|---|
| Identity & Access Management | Users, roles, permissions, sessions. |
| Requirements Management | Business and functional requirements. |
| Architecture Assessment | Assessment results and findings. |
| Rules Engine | Rules and evaluation outcomes. |
| Recommendations | Architecture and technology recommendations. |
| Architecture Design | Architecture decisions and design models. |
| Security & Governance | Security and compliance assessments. |
| Cost Management | Cost estimates and assumptions. |
| Diagram Generation | Diagram definitions and generated diagrams. |
| Document Generation | Generated architecture documents. |
| Artifact Management | Artifact versions, provenance, and traceability. |

Other contexts reference projects using `ProjectId`.

## 11. Application use cases

Initial use cases:

- CreateProject
- GetProject
- ListProjects
- UpdateProject
- ChangeProjectCategory
- ChangeProjectOwner
- ChangeProjectStatus
- ArchiveProject
- RestoreProject

Application use cases coordinate authorization, repository access, transaction management, and event publication.

## 12. Definition of Done

- [ ] Project aggregate is documented.
- [ ] Project lifecycle is documented.
- [ ] Project categories are defined.
- [ ] Value objects are identified.
- [ ] Aggregate invariants are documented.
- [ ] Domain events are defined.
- [ ] Repository abstraction is defined.
- [ ] Context boundaries are explicit.
- [ ] Cross-context references use identifiers.


