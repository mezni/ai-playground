

# Project Management — Aggregates

## 1. Purpose

This document defines the aggregate boundaries, consistency rules, and transaction boundaries for the Project Management bounded context.

The MVP uses one primary aggregate root: `Project`.

## 2. Project aggregate

### Responsibility

The Project aggregate manages:

- Project identity.
- Project name and description.
- Project category.
- Project owner.
- Project lifecycle.
- Creation and modification metadata.
- Optimistic concurrency version.

### Aggregate structure

```mermaid
classDiagram
    class Project {
        +ProjectId id
        +ProjectName name
        +ProjectDescription description
        +ProjectCategory category
        +ProjectStatus status
        +UserId owner_id
        +UserId created_by
        +datetime created_at
        +datetime updated_at
        +int version
        +datetime archived_at
        +rename(name)
        +update_description(description)
        +change_category(category)
        +change_owner(owner_id)
        +activate()
        +put_on_hold()
        +complete()
        +archive()
        +restore()
    }

    class ProjectId
    class ProjectName
    class ProjectDescription
    class ProjectCategory
    class ProjectStatus
    class UserId

    Project --> ProjectId
    Project --> ProjectName
    Project --> ProjectDescription
    Project --> ProjectCategory
    Project --> ProjectStatus
    Project --> UserId
```

## 3. Project aggregate commands

### Create project

`create_project(...)`

Responsibilities:

- Generate a unique ProjectId.
- Validate the project name.
- Validate the project category.
- Assign the owner.
- Record the creator.
- Initialize status to Draft.
- Initialize version to 1.
- Record creation and modification timestamps.
- Raise ProjectCreated.

### Rename project

`rename(new_name)`

Rules:

- New name must be valid.
- Project must not be archived.
- Name uniqueness must be checked by the application/repository.
- Raise ProjectUpdated when the name changes.

### Update description

`update_description(description)`

Rules:

- Description must respect the defined length limit.
- Archived projects cannot be modified.
- Raise ProjectUpdated when the description changes.

### Change category

`change_category(category)`

Rules:

- Category must be supported.
- Archived projects cannot be modified.
- A category change must be recorded.
- Raise ProjectCategoryChanged.

A category change must not silently delete or rewrite requirements, architecture decisions, or other artifacts. Any impact on downstream artifacts must be handled through their owning contexts.

### Change owner

`change_owner(new_owner_id)`

Rules:

- New owner identifier must be valid.
- Project must not be archived.
- Application layer must verify that the target user exists and is eligible to own the project.
- Raise ProjectOwnerChanged.

### Activate project

`activate()`

Allowed transitions:

- Draft → Active
- On Hold → Active

Raise ProjectStatusChanged.

### Put project on hold

`put_on_hold()`

Allowed transition:

- Active → On Hold

Raise ProjectStatusChanged.

### Complete project

`complete()`

Allowed transitions:

- Active → Completed
- On Hold → Completed

Raise ProjectStatusChanged.

### Archive project

`archive()`

Rules:

- Project must not already be archived.
- Record archived_at.
- Set status to Archived.
- Raise ProjectArchived.

Archiving does not physically delete project data or downstream artifacts.

### Restore project

`restore()`

Rules:

- Project must currently be archived.
- Restore to Draft as the initial MVP policy.
- Clear archived_at.
- Raise ProjectRestored.

Restoration must not recreate or duplicate downstream artifacts.

## 4. Aggregate invariants

The Project aggregate must guarantee:

1. ProjectId is immutable.
2. Project name is valid.
3. Project category is supported.
4. Project status is valid.
5. Project owner is present.
6. Creator identity is preserved.
7. Archived projects cannot be modified through normal update operations.
8. Only valid lifecycle transitions are allowed.
9. Creation timestamp cannot be changed.
10. Version is incremented for successful updates.

The aggregate cannot independently guarantee that referenced users exist. That check belongs to the application layer and Identity integration.

## 5. Cross-aggregate consistency

The MVP does not require multiple aggregates inside Project Management.

However, Project Management interacts with other bounded contexts.

Examples:

| Operation | Cross-context interaction |
|---|---|
| Create project | Validate the authenticated user through Identity authorization. |
| Change owner | Verify target user eligibility through Identity. |
| Archive project | Notify relevant contexts through a domain event or application workflow. |
| Restore project | Make the project available to downstream workflows again. |

Use identifiers rather than direct references to external aggregates.

## 6. Transaction boundaries

Each command affecting a Project aggregate should execute within one database transaction.

Example:

```text
Begin transaction
    Load Project
    Check expected version
    Execute aggregate command
    Persist Project
    Persist domain event/outbox records
Commit transaction
```

The project update and its outbox events should be committed atomically when the outbox pattern is implemented.

## 7. Concurrency control

Use optimistic concurrency through the aggregate `version`.

Example:

```sql
UPDATE projects.projects
SET
    name = :name,
    updated_at = :updated_at,
    version = version + 1
WHERE
    id = :project_id
    AND version = :expected_version;
```

If no row is updated, return a concurrency conflict.

The API can expose this as HTTP `409 Conflict`.

## 8. Persistence guidance

Recommended table:

`projects.projects`

Suggested columns:

- id
- name
- normalized_name
- description
- category
- status
- owner_id
- created_by
- created_at
- updated_at
- version
- archived_at

Use database constraints for required fields, supported values where practical, and uniqueness within the agreed scope.

## 9. What should not be inside the Project aggregate

Do not place these objects inside the Project aggregate:

- Requirements.
- Architecture assessments.
- Architecture decisions.
- Architecture patterns.
- Technology selections.
- Security controls.
- Cost estimates.
- Diagrams.
- Documents.
- Artifact versions.

They belong to other bounded contexts and may have independent lifecycles and consistency requirements.

## 10. Definition of Done

- [ ] Project aggregate boundary is defined.
- [ ] Aggregate commands are documented.
- [ ] Invariants are defined.
- [ ] Lifecycle transitions are defined.
- [ ] Cross-context consistency is described.
- [ ] Transaction boundaries are clear.
- [ ] Optimistic concurrency is specified.
- [ ] Persistence mapping is identified.


