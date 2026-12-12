

# Wasl — Entity Relationship Diagram (ERD)

## 1. Purpose

This document describes the logical database relationships for Wasl.

It provides a visual representation of the core entities and their relationships to support:

- Database implementation.
- Domain model validation.
- Persistence design.
- Cross-context integration.
- Artifact traceability.
- Future schema evolution.

The diagrams are logical models. They do not imply that every entity must be implemented in the first database migration.

## 2. ERD scope

The initial ERD focuses on:

1. Identity & Access Management.
2. Project Management.
3. Requirements Management.
4. Artifact Management.
5. Review and approval.
6. Transactional outbox and audit records.

Additional bounded-context entities will be added as their domain models are finalized.

## 3. Identity and access management ERD

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email
        varchar normalized_email UK
        text password_hash
        varchar first_name
        varchar last_name
        varchar status
        boolean email_verified
        timestamptz created_at
        timestamptz updated_at
        int version
    }

    ROLES {
        uuid id PK
        varchar name UK
        text description
        timestamptz created_at
        timestamptz updated_at
    }

    PERMISSIONS {
        uuid id PK
        varchar code UK
        text description
    }

    USER_ROLES {
        uuid user_id PK, FK
        uuid role_id PK, FK
        uuid assigned_by
        timestamptz assigned_at
    }

    ROLE_PERMISSIONS {
        uuid role_id PK, FK
        uuid permission_id PK, FK
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
        timestamptz created_at
    }

    PASSWORD_RESETS {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz consumed_at
        timestamptz created_at
    }

    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : included_in
    USERS ||--o{ SESSIONS : owns
    USERS ||--o{ PASSWORD_RESETS : requests
```

## 4. Project Management ERD

```mermaid
erDiagram
    PROJECTS {
        uuid id PK
        varchar name
        varchar normalized_name
        varchar description
        varchar category
        varchar status
        uuid owner_id
        uuid created_by
        timestamptz created_at
        timestamptz updated_at
        timestamptz archived_at
        int version
    }

    USERS {
        uuid id PK
        varchar normalized_email
        varchar status
    }

    USERS ||..o{ PROJECTS : owns
    USERS ||..o{ PROJECTS : creates
```

`owner_id` and `created_by` reference Identity user identifiers.

The dotted relationships represent logical cross-context references. They are not mandatory foreign-key constraints in the initial design.

## 5. Requirements Management ERD

The following is a conceptual starting point. Final entities and relationship cardinalities must be validated against the Requirements Management domain model.

```mermaid
erDiagram
    PROJECTS {
        uuid id PK
    }

    REQUIREMENTS {
        uuid id PK
        uuid project_id
        varchar requirement_type
        varchar title
        text description
        varchar priority
        varchar status
        uuid created_by
        timestamptz created_at
        timestamptz updated_at
        int version
    }

    REQUIREMENT_RELATIONSHIPS {
        uuid id PK
        uuid source_requirement_id
        uuid target_requirement_id
        varchar relationship_type
        timestamptz created_at
    }

    PROJECTS ||..o{ REQUIREMENTS : contains
    REQUIREMENTS ||--o{ REQUIREMENT_RELATIONSHIPS : source
    REQUIREMENTS ||--o{ REQUIREMENT_RELATIONSHIPS : target
```

Potential requirement types include:

- Business requirement.
- Functional requirement.
- Non-functional requirement.
- Constraint.
- Assumption.

Requirement status and priority values must be standardized in the Requirements bounded context.

## 6. Artifact Management ERD

Artifact Management is central to Wasl's traceability and safe regeneration capabilities.

```mermaid
erDiagram
    PROJECTS {
        uuid id PK
    }

    ARTIFACTS {
        uuid id PK
        uuid project_id
        varchar artifact_type
        varchar title
        varchar status
        int current_version_number
        uuid created_by
        timestamptz created_at
        timestamptz updated_at
    }

    ARTIFACT_VERSIONS {
        uuid id PK
        uuid artifact_id FK
        int version_number
        text content
        varchar content_format
        varchar generation_method
        boolean manually_modified
        uuid created_by
        timestamptz created_at
    }

    ARTIFACT_SOURCES {
        uuid id PK
        uuid artifact_version_id FK
        varchar source_type
        uuid source_id
        int source_version
        timestamptz captured_at
    }

    ARTIFACT_DEPENDENCIES {
        uuid id PK
        uuid source_artifact_id FK
        uuid target_artifact_id FK
        varchar dependency_type
        timestamptz created_at
    }

    REGENERATION_PROPOSALS {
        uuid id PK
        uuid artifact_id FK
        uuid base_version_id
        text proposed_content
        varchar status
        text change_summary
        uuid created_by
        timestamptz created_at
        timestamptz decided_at
    }

    REGENERATION_DECISIONS {
        uuid id PK
        uuid proposal_id FK
        uuid decided_by
        varchar decision
        text comments
        timestamptz decided_at
    }

    PROJECTS ||..o{ ARTIFACTS : contains
    ARTIFACTS ||--o{ ARTIFACT_VERSIONS : has
    ARTIFACT_VERSIONS ||--o{ ARTIFACT_SOURCES : traces
    ARTIFACTS ||--o{ ARTIFACT_DEPENDENCIES : source
    ARTIFACTS ||--o{ ARTIFACT_DEPENDENCIES : target
    ARTIFACTS ||--o{ REGENERATION_PROPOSALS : receives
    REGENERATION_PROPOSALS ||--o{ REGENERATION_DECISIONS : records
    ARTIFACT_VERSIONS ||..o{ REGENERATION_PROPOSALS : base_version
```

### Important design notes

- An artifact represents the logical document or diagram.
- An artifact version represents an immutable content snapshot.
- Artifact sources capture the exact source identifiers and versions used to create an artifact.
- Artifact dependencies describe relationships between logical artifacts.
- A regeneration proposal contains proposed content without modifying the current artifact.
- A regeneration decision records whether the proposal was accepted or rejected.

The database must preserve previous versions after regeneration is accepted.

## 7. Review and approval ERD

This is a conceptual model for the Review & Approval bounded context.

```mermaid
erDiagram
    PROJECTS {
        uuid id PK
    }

    ARTIFACTS {
        uuid id PK
    }

    ARTIFACT_VERSIONS {
        uuid id PK
    }

    REVIEWS {
        uuid id PK
        uuid project_id
        varchar status
        uuid submitted_by
        timestamptz submitted_at
        timestamptz completed_at
    }

    REVIEW_ITEMS {
        uuid id PK
        uuid review_id FK
        uuid artifact_id
        uuid artifact_version_id
        varchar status
        text comments
    }

    REVIEW_DECISIONS {
        uuid id PK
        uuid review_item_id FK
        uuid decided_by
        varchar decision
        text comments
        timestamptz decided_at
    }

    PROJECTS ||..o{ REVIEWS : has
    REVIEWS ||--o{ REVIEW_ITEMS : includes
    ARTIFACTS ||..o{ REVIEW_ITEMS : reviewed
    ARTIFACT_VERSIONS ||..o{ REVIEW_ITEMS : version_reviewed
    REVIEW_ITEMS ||--o{ REVIEW_DECISIONS : receives
```

A review must identify the exact artifact version being reviewed. Approval of one version must not automatically approve a later version.

## 8. Audit and integration ERD

```mermaid
erDiagram
    AUDIT_LOGS {
        uuid id PK
        uuid actor_id
        varchar action
        varchar resource_type
        uuid resource_id
        varchar outcome
        uuid correlation_id
        jsonb metadata
        timestamptz occurred_at
    }

    OUTBOX_EVENTS {
        uuid id PK
        varchar event_type
        int event_version
        varchar aggregate_type
        uuid aggregate_id
        int aggregate_version
        jsonb payload
        timestamptz occurred_at
        timestamptz published_at
        int retry_count
        text last_error
    }
```

These tables are infrastructure supporting auditability and event delivery.

They should not be treated as domain aggregates shared across bounded contexts.

## 9. Cross-context relationship policy

| Source | Target | Relationship | Initial enforcement |
|---|---|---|---|
| Project | User | Owner | Application validation |
| Project | User | Creator | Application validation |
| Requirement | Project | Belongs to | Application validation |
| Artifact | Project | Belongs to | Application validation |
| Artifact source | Requirement | Derived from | Source identifier and version |
| Artifact source | Architecture decision | Derived from | Source identifier and version |
| Review item | Artifact | Reviews | Application validation |
| Review item | Artifact version | Reviews exact version | Application validation |

Within a bounded context, normal relational constraints should be used.

Across bounded contexts, keep the database relationship policy explicit. Do not accidentally couple contexts through shared ORM models or unrestricted foreign keys.

## 10. Core relationship summary

| Relationship | Cardinality |
|---|---|
| User → User Roles | One-to-many |
| Role → User Roles | One-to-many |
| Role → Role Permissions | One-to-many |
| Permission → Role Permissions | One-to-many |
| User → Sessions | One-to-many |
| User → Password Resets | One-to-many |
| User → Owned Projects | One-to-many |
| Project → Requirements | One-to-many |
| Project → Artifacts | One-to-many |
| Artifact → Artifact Versions | One-to-many |
| Artifact Version → Artifact Sources | One-to-many |
| Artifact → Artifact Dependencies | Many-to-many through association entity |
| Artifact → Regeneration Proposals | One-to-many |
| Regeneration Proposal → Decisions | One-to-many |
| Project → Reviews | One-to-many |
| Review → Review Items | One-to-many |
| Review Item → Review Decisions | One-to-many |

## 11. Implementation sequence

Recommended implementation order:

1. Identity schema.
2. Project schema.
3. Requirements schema.
4. Architecture and assessment schemas.
5. Rules and recommendations schemas.
6. Security, governance, and costing schemas.
7. Diagram and document schemas.
8. Artifact management schema.
9. Review and approval schema.
10. Audit and integration schemas.

This is a logical sequence, not a requirement to implement all schemas before building the application.

## 12. Definition of Done

- [ ] Identity ERD is defined.
- [ ] Project ERD is defined.
- [ ] Requirements ERD is outlined.
- [ ] Artifact versioning ERD is defined.
- [ ] Safe regeneration relationships are represented.
- [ ] Review and approval relationships are represented.
- [ ] Audit and outbox structures are represented.
- [ ] Cross-context relationships are distinguished from internal foreign keys.
- [ ] Relationship cardinalities are documented.
- [ ] ERD is aligned with the domain model and database design.


