

# Project Management — Domain Invariants

## 1. Purpose

This document defines the business rules that must always remain true within the Project Management bounded context.

Invariants protect domain consistency regardless of whether a change originates from an API request, background process, administrative operation, or another application workflow.

## 2. Project identity invariants

### INV-PROJ-001 — Unique project identity

Every project must have a unique ProjectId.

### INV-PROJ-002 — Immutable project identity

A project's ProjectId cannot change after creation.

### INV-PROJ-003 — Required project name

Every project must have a valid, non-empty name.

### INV-PROJ-004 — Project name length

Project names cannot exceed 150 characters.

### INV-PROJ-005 — Owner-scoped name uniqueness

Within the same owner scope, normalized project names must be unique.

The database must enforce this rule to protect against concurrent requests.

Projects owned by different users may have the same name.

## 3. Project ownership invariants

### INV-PROJ-006 — Required project owner

Every project must have an owner.

### INV-PROJ-007 — Valid owner reference

The owner identifier must reference an eligible user in Identity & Access Management.

The application layer verifies eligibility when creating or changing ownership.

### INV-PROJ-008 — Creator preservation

The original creator identifier must be retained after creation.

Changing ownership must not change the creator.

### INV-PROJ-009 — Ownership changes are explicit

Ownership cannot change through an ordinary metadata update.

Use a dedicated ownership operation.

## 4. Project category invariants

### INV-PROJ-010 — Supported category

A project must use one of the supported categories:

- Traditional Solution.
- AI Enhancement.
- AI Solution.
- Agentic AI.

### INV-PROJ-011 — Explicit category changes

Category changes must be intentional and recorded.

### INV-PROJ-012 — No implicit downstream deletion

Changing a category must not automatically delete requirements, diagrams, architecture decisions, or other artifacts.

Any downstream impact must be handled through an explicit workflow owned by the relevant contexts.

## 5. Lifecycle invariants

### INV-PROJ-013 — Valid initial state

Every newly created project starts in Draft.

### INV-PROJ-014 — Valid lifecycle transitions

Only the following transitions are allowed:

| Current state | Allowed next states |
|---|---|
| Draft | Active, Archived |
| Active | On Hold, Completed, Archived |
| On Hold | Active, Completed, Archived |
| Completed | Archived |
| Archived | Draft |

### INV-PROJ-015 — Archived project immutability

Archived projects cannot be changed through normal project update operations.

A dedicated restore operation must be performed first.

### INV-PROJ-016 — Archive preservation

Archiving must not physically delete project records or downstream artifacts.

### INV-PROJ-017 — Restoration behavior

Restoring an archived project returns it to Draft in the MVP.

Restoration must not create duplicate artifacts or duplicate project identities.

### INV-PROJ-018 — Archive timestamp consistency

An archived project must have an archived_at timestamp.

A non-archived project must not have an active archived_at timestamp.

## 6. Metadata invariants

### INV-PROJ-019 — Creation timestamp immutability

The created_at timestamp cannot change after project creation.

### INV-PROJ-020 — Modification timestamp consistency

The updated_at timestamp must reflect successful persisted modifications.

### INV-PROJ-021 — Version monotonicity

The project version must increase after every successful persisted modification.

### INV-PROJ-022 — Optimistic concurrency

A modification must be rejected if its expected version does not match the persisted version.

## 7. Authorization invariants

### INV-PROJ-023 — Project access authorization

A user must be authorized before accessing or modifying a project.

### INV-PROJ-024 — Ownership does not replace RBAC

Being a project owner does not automatically grant permissions that the user's role does not permit.

Authorization must consider both the user's permissions and the project's access policy.

### INV-PROJ-025 — Server-side authorization

All authorization decisions must be enforced on the backend.

Frontend visibility rules are not security controls.

## 8. Domain event invariants

### INV-PROJ-026 — Events represent committed facts

A domain event must not be published for an operation that failed or rolled back.

### INV-PROJ-027 — Event identity

Every event must have a unique event_id.

### INV-PROJ-028 — Event traceability

Every project event must include the ProjectId and aggregate version.

### INV-PROJ-029 — No secret information

Domain events must not contain credentials, session tokens, or other secrets.

## 9. Persistence invariants

### INV-PROJ-030 — Atomic aggregate updates

Project updates must be committed atomically.

### INV-PROJ-031 — Database uniqueness enforcement

Project name uniqueness must be protected by a database constraint or equivalent transactional mechanism.

### INV-PROJ-032 — Referential integrity

The database must preserve the integrity of project-owned data.

Cross-context references should use stable identifiers without creating direct foreign-key coupling to another bounded context's internal tables unless an explicit architecture decision permits it.

## 10. Enforcement matrix

| Invariant | Aggregate | Application | Database |
|---|---|---|---|
| Unique ProjectId | — | Generate | Primary key |
| Valid project name | Validate | — | Length/not-null |
| Owner required | Validate presence | Validate user eligibility | Not-null |
| Owner-scoped uniqueness | — | Check for feedback | Unique constraint |
| Supported category | Validate | — | Check constraint or controlled reference |
| Valid lifecycle transition | Enforce | — | — |
| Archived project immutability | Enforce | Authorize operation | Optional additional safeguards |
| Version monotonicity | Increment behavior | Supply expected version | Conditional update |
| Event after commit | Raise event | Coordinate transaction | Transactional outbox |
| Project access | — | Authorize | — |

## 11. Testing strategy

### Unit tests

Test:

- Valid and invalid project names.
- Category validation.
- Project creation defaults.
- Valid lifecycle transitions.
- Invalid lifecycle transitions.
- Archive behavior.
- Restore behavior.
- Owner changes.
- Metadata update rules.
- Version changes.

### Application tests

Test:

- Project creation with valid users.
- Project creation with invalid or ineligible owners.
- Project access authorization.
- Project ownership changes.
- Archive and restore workflows.
- Concurrency conflict handling.
- Domain event publication.

### Integration tests

Test:

- Database uniqueness constraints.
- Transaction rollback.
- Concurrent project creation with the same owner and normalized name.
- Optimistic concurrency updates.
- Transactional outbox persistence.

## 12. Definition of Done

- [ ] All project invariants are documented.
- [ ] Every invariant has an enforcement location.
- [ ] Lifecycle rules are tested.
- [ ] Ownership rules are tested.
- [ ] Name uniqueness is protected by the database.
- [ ] Concurrency behavior is tested.
- [ ] Domain event consistency is tested.
- [ ] Authorization rules are tested.


