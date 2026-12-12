

# Wasl — Database Design

## 1. Purpose

This document defines the database architecture, data modeling standards, persistence conventions, and PostgreSQL design for Wasl.

The database must support:

- Project and user management.
- Requirements and architecture design.
- Rules-based recommendations.
- Security and governance assessments.
- Cost estimation.
- Diagram and document generation.
- Artifact versioning and traceability.
- Safe regeneration and approval workflows.
- Auditability and future extensibility.

The database design follows Domain-Driven Design (DDD) and supports the Modular Monolith architecture.

## 2. Database technology

| Component | Decision |
|---|---|
| Database | PostgreSQL |
| Primary identifiers | UUID |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Spatial extensions | Not required for MVP |
| Structured flexible data | JSONB, only where justified |
| Timestamps | UTC, timezone-aware |
| Concurrency | Optimistic concurrency |
| Local development | Docker Compose |

PostgreSQL is the authoritative persistent data store.

## 3. Database architecture

### 3.1 Logical schema organization

Use PostgreSQL schemas to separate bounded contexts.

Initial logical schemas:

| Schema | Responsibility |
|---|---|
| identity | Users, roles, permissions, sessions, password resets. |
| projects | Project identity, metadata, lifecycle, ownership. |
| requirements | Business, functional, and non-functional requirements. |
| assessment | Architecture assessment results and findings. |
| rules | Rules, rule versions, conditions, and evaluation results. |
| architecture | Architecture models, decisions, and design information. |
| recommendations | Pattern and technology recommendations. |
| security | Security assessments and controls. |
| governance | Compliance frameworks and governance results. |
| costing | Cost estimates, assumptions, and line items. |
| diagrams | Diagram definitions and source content. |
| documents | Generated document definitions and metadata. |
| artifacts | Artifact versions, provenance, dependencies, and regeneration history. |
| reviews | Review and approval workflows. |
| administration | Reference catalogs and configurable platform data. |
| audit | Append-only audit records. |
| integration | Transactional outbox and integration processing records, if required. |

Not every schema needs to be implemented in the first migration. Introduce tables as their bounded contexts are designed and implemented.

### 3.2 Schema naming convention

Use lowercase, singular or plural naming consistently.

Recommended convention:

- Schema names: lowercase, singular domain names.
- Table names: lowercase, plural, snake_case.
- Column names: lowercase, snake_case.
- Primary keys: `id`.
- Foreign keys: `{referenced_entity}_id`.
- Unique constraints: `uq_{table}_{columns}`.
- Check constraints: `ck_{table}_{rule}`.
- Indexes: `ix_{table}_{columns}`.
- Foreign-key constraints: `fk_{table}_{referenced_table}`.

Examples:

```sql
identity.users
projects.projects
requirements.requirements
artifacts.artifact_versions
```

## 4. Database ownership and bounded contexts

Each bounded context owns its tables and persistence rules.

Rules:

1. A bounded context may read and write its own tables.
2. Other contexts must not directly modify its tables.
3. Cross-context communication should use application services, explicit contracts, or domain events.
4. Cross-context references should use stable identifiers.
5. Do not share ORM entities between bounded contexts.
6. Do not create database views that bypass context ownership without an explicit architectural decision.

The Modular Monolith can use one PostgreSQL database while preserving logical data ownership.

### 4.1 Cross-context references

Examples:

- `projects.projects.owner_id` references an Identity user identifier.
- `requirements.requirements.project_id` references a Project identifier.
- `artifacts.artifacts.project_id` references a Project identifier.
- `artifacts.artifacts.source_requirement_id` may reference a Requirement identifier.

Cross-context references do not automatically imply cross-schema foreign keys.

For the MVP, use application-level validation for references owned by another bounded context. Introduce cross-schema foreign keys only when an explicit ADR establishes the integrity, migration, and coupling trade-offs.

Within a bounded context, use normal foreign keys.

## 5. Core identity schema

Initial tables:

### identity.users

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| email | VARCHAR(320) | Not null |
| normalized_email | VARCHAR(320) | Not null, unique |
| password_hash | TEXT | Not null |
| first_name | VARCHAR(100) | Not null |
| last_name | VARCHAR(100) | Not null |
| status | VARCHAR(30) | Not null |
| email_verified | BOOLEAN | Not null, default false |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |
| version | INTEGER | Not null, default 1 |

The exact profile fields should remain aligned with the Identity domain model.

### identity.roles

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(100) | Not null, unique |
| description | TEXT | Nullable |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |

### identity.permissions

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| code | VARCHAR(150) | Not null, unique |
| description | TEXT | Nullable |

### identity.user_roles

| Column | Type | Constraints |
|---|---|---|
| user_id | UUID | Foreign key to identity.users |
| role_id | UUID | Foreign key to identity.roles |
| assigned_by | UUID | Nullable |
| assigned_at | TIMESTAMPTZ | Not null |

Composite primary key: `(user_id, role_id)`.

### identity.role_permissions

| Column | Type | Constraints |
|---|---|---|
| role_id | UUID | Foreign key to identity.roles |
| permission_id | UUID | Foreign key to identity.permissions |

Composite primary key: `(role_id, permission_id)`.

### identity.sessions

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to identity.users |
| token_hash | TEXT | Not null, unique |
| expires_at | TIMESTAMPTZ | Not null |
| revoked_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not null |

Persist only the session token hash, never the raw token.

### identity.password_resets

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to identity.users |
| token_hash | TEXT | Not null, unique |
| expires_at | TIMESTAMPTZ | Not null |
| consumed_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not null |

Reset tokens must be single-use and expire after the defined validity period.

## 6. Core project schema

### projects.projects

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR(150) | Not null |
| normalized_name | VARCHAR(150) | Not null |
| description | VARCHAR(5000) | Nullable |
| category | VARCHAR(50) | Not null |
| status | VARCHAR(30) | Not null |
| owner_id | UUID | Not null |
| created_by | UUID | Not null |
| created_at | TIMESTAMPTZ | Not null |
| updated_at | TIMESTAMPTZ | Not null |
| archived_at | TIMESTAMPTZ | Nullable |
| version | INTEGER | Not null, default 1 |

`owner_id` and `created_by` are Identity context identifiers.

Recommended constraints:

- Unique normalized project name per owner.
- Supported category values.
- Supported lifecycle status values.
- Positive version.
- Archived timestamp consistent with archived status.

Example:

```sql
CREATE UNIQUE INDEX uq_projects_owner_normalized_name
ON projects.projects (owner_id, normalized_name);
```

If archived projects should eventually release their names for reuse, this policy must be explicitly decided before replacing the index with a partial unique index.

## 7. Requirements and architecture data

The following are initial modeling directions, not final table specifications. Their detailed structures must be defined with their respective bounded contexts.

### requirements

Potential tables:

- requirements.requirements
- requirements.requirement_versions
- requirements.requirement_relationships

### assessment

Potential tables:

- assessment.assessments
- assessment.assessment_findings
- assessment.assessment_results

### rules

Potential tables:

- rules.rules
- rules.rule_versions
- rules.rule_conditions
- rules.rule_actions
- rules.rule_evaluations

### architecture

Potential tables:

- architecture.architecture_models
- architecture.architecture_decisions
- architecture.architecture_components
- architecture.architecture_relationships

### recommendations

Potential tables:

- recommendations.pattern_recommendations
- recommendations.technology_recommendations
- recommendations.recommendation_evaluations

### security and governance

Potential tables:

- security.security_assessments
- security.security_controls
- security.security_findings
- governance.compliance_frameworks
- governance.compliance_controls
- governance.compliance_assessments

### costing

Potential tables:

- costing.cost_estimates
- costing.cost_items
- costing.cost_assumptions
- costing.pricing_sources

Cost records must preserve their assumptions, currency, pricing source, and estimation timestamp.

## 8. Artifact management and safe regeneration

Artifact Management is a critical part of Wasl's architecture.

It must support:

- Artifact identity.
- Artifact type and ownership.
- Artifact versions.
- Source references.
- Dependency tracking.
- Generation history.
- Manual modifications.
- Regeneration proposals.
- Accept/reject decisions.
- Stale artifact detection.

Potential tables:

### artifacts.artifacts

Represents the logical artifact.

### artifacts.artifact_versions

Stores immutable artifact versions and content snapshots.

### artifacts.artifact_sources

Records the source requirements, decisions, assessments, or other inputs used to generate an artifact.

### artifacts.artifact_dependencies

Represents dependencies between artifacts.

### artifacts.regeneration_proposals

Stores proposed regenerated content and associated metadata.

### artifacts.regeneration_decisions

Records acceptance or rejection of regeneration proposals.

### Important persistence rules

1. Never silently overwrite an approved artifact.
2. Preserve the previous artifact version.
3. Record the source versions used during generation.
4. Record whether content was generated or manually modified.
5. Detect when a source changes and an artifact may be stale.
6. Present a diff before accepting regenerated content.
7. Record who accepted or rejected a regeneration proposal.
8. Preserve rejected proposals for traceability according to the retention policy.

Artifact versions should be immutable. A new accepted version creates a new version record rather than modifying the old version.

## 9. Data modeling standards

### 9.1 Primary keys

Use UUID primary keys.

Advantages:

- Globally unique identifiers.
- Suitable for distributed workflows in the future.
- Avoid exposing sequential database identifiers.
- Easier cross-context references.

Generate identifiers in the application/domain layer or through an agreed database strategy. Use one consistent approach.

### 9.2 Timestamps

Use `TIMESTAMPTZ` for timestamps.

Common fields:

- created_at
- updated_at
- archived_at
- approved_at
- deleted_at, only if soft deletion is required

Persist timestamps in UTC.

### 9.3 JSONB

Use JSONB only when the structure is genuinely flexible or versioned.

Suitable examples:

- Rule conditions.
- Diagram layout metadata.
- Generated document configuration.
- Snapshot metadata.

Do not use JSONB as a replacement for relational modeling of core entities, ownership, lifecycle, or frequently queried relationships.

### 9.4 Enumerations

For MVP domain categories and lifecycle values, use validated application enums and database CHECK constraints where appropriate.

Use reference tables when values require administration, descriptions, localization, or independent lifecycle management.

### 9.5 Soft deletion and archiving

Archiving and deletion are different concepts.

- Archiving represents a business lifecycle operation.
- Soft deletion represents a retention or recovery policy.
- Physical deletion must be governed by explicit retention and legal requirements.

Do not use a generic `deleted_at` field as a substitute for domain lifecycle states.

## 10. Indexing strategy

Create indexes based on real query patterns.

Initial examples:

| Table | Index | Purpose |
|---|---|---|
| identity.users | normalized_email | Login and uniqueness |
| identity.sessions | user_id, expires_at | Session lookup |
| identity.sessions | token_hash | Session validation |
| projects.projects | owner_id, updated_at | Project listing |
| projects.projects | owner_id, normalized_name | Project uniqueness |
| artifacts.artifacts | project_id, artifact_type | Project artifact listing |
| artifacts.artifact_versions | artifact_id, version_number | Version history |
| artifacts.artifact_dependencies | source_artifact_id | Dependency lookup |
| audit.audit_logs | actor_id, occurred_at | Audit queries |

Avoid creating indexes without a query or constraint justification.

## 11. Transaction management

Use transactions for operations that must remain consistent.

Examples:

**Password reset**

- Consume reset token.
- Update password hash.
- Revoke active sessions.
- Persist corresponding domain events or outbox records.

**Project update**

- Validate aggregate version.
- Persist project changes.
- Persist outbox events.

**Artifact regeneration acceptance**

- Validate proposal state.
- Preserve the existing artifact version.
- Create the new artifact version.
- Update the current version reference.
- Record the acceptance decision.
- Persist relevant events.

These changes must be atomic within their owning transaction boundary.

## 12. Concurrency control

Use optimistic concurrency for aggregates that can be modified by multiple requests.

Recommended column:

`version INTEGER NOT NULL DEFAULT 1`

Updates must include the expected version.

If the version does not match, return a conflict rather than silently overwriting newer data.

For operations requiring stronger consistency, such as last-administrator protection, use explicit transactional locking or another concurrency-safe mechanism.

## 13. Audit and traceability

The audit schema should record security- and business-relevant actions.

Potential table:

`audit.audit_logs`

Suggested fields:

- id
- actor_id
- action
- resource_type
- resource_id
- occurred_at
- correlation_id
- outcome
- metadata

Audit records should be append-only.

Never store passwords, session tokens, reset tokens, API keys, or other secrets in audit metadata.

For sensitive operations, record enough information to establish who performed the action, what changed, when it happened, and whether it succeeded.

## 14. Transactional outbox

If reliable event publication is required, use:

`integration.outbox_events`

Suggested fields:

- id
- event_type
- event_version
- aggregate_type
- aggregate_id
- payload
- occurred_at
- published_at
- retry_count
- last_error

The aggregate update and outbox record must be persisted in the same transaction.

The dispatcher publishes pending events and marks them as published after successful delivery.

## 15. Database security

Apply:

- Least-privilege database roles.
- Separate migration and runtime credentials.
- Encrypted connections in deployed environments.
- Secrets stored outside source control.
- Restricted database network access.
- Secure backup storage.
- Parameterized queries.
- Sensitive data minimization.
- Audit logging for administrative operations.

The application must enforce user authorization. Database permissions are an additional protection layer, not a replacement for application authorization.

## 16. Migrations

Use Alembic for schema migrations.

Rules:

1. Every schema change must have a migration.
2. Migrations must be version-controlled.
3. Review generated migrations before applying them.
4. Avoid destructive migrations without a data migration and rollback strategy.
5. Test migrations against a representative database.
6. Keep production schema changes backward-compatible when possible.
7. Do not use automatic table creation as the production schema-management strategy.

Suggested directory:

```text
backend/
└── migrations/
    ├── env.py
    ├── script.py.mako
    └── versions/
        ├── 0001_create_identity_schema.py
        ├── 0002_create_projects_schema.py
        └── ...
```

## 17. Backup and recovery

Define:

- Automated database backups.
- Backup encryption.
- Backup retention.
- Point-in-time recovery where supported.
- Periodic restore tests.
- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).

Actual RPO and RTO targets should be established based on deployment requirements rather than assumed.

## 18. Definition of Done

- [ ] PostgreSQL is the selected database.
- [ ] Bounded-context schema ownership is documented.
- [ ] Naming conventions are standardized.
- [ ] Identity schema is defined.
- [ ] Project schema is defined.
- [ ] Artifact versioning persistence requirements are documented.
- [ ] Cross-context references are governed.
- [ ] Transaction and concurrency strategies are defined.
- [ ] Audit and outbox requirements are documented.
- [ ] Security requirements are documented.
- [ ] Migration strategy is documented.
- [ ] Backup and recovery requirements are identified.


