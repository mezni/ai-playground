# Agent Harness Database Schema & Data Model

**Document ID:** DOC-97  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Database Architecture / Technical Implementation

---

# 1. Purpose

This document defines the logical database schema and data model for the Agent Harness platform.

It covers:

- Database architecture.
- Core domain entities.
- Entity relationships.
- Multi-tenant data isolation.
- Agent and workflow versioning.
- Execution persistence.
- Tool invocation records.
- Human approval records.
- Configuration and policy persistence.
- Observability references.
- Cost and usage metering.
- Evaluation records.
- Artifact metadata.
- Audit records.
- Indexing strategy.
- Database migrations.
- Data retention and deletion.
- Backup and recovery considerations.

The database model must support a secure, multi-tenant, extensible agent execution platform without coupling persistence to a particular agent framework.

# 2. Database Architecture Decisions

## 2.1 Technology decisions

| Area | Decision |
|---|---|
| Primary database | PostgreSQL |
| Primary data model | Relational |
| Flexible structured data | JSONB |
| Vector storage | PostgreSQL with pgvector initially, if required |
| Cache | Redis |
| Large artifact storage | S3-compatible object storage |
| Database migrations | Alembic |
| Python database access | SQLAlchemy 2.x |
| Transaction management | Explicit unit of work |
| Schema naming | `snake_case` |
| Primary identifiers | UUID |
| Timestamps | UTC |
| Tenant isolation | Tenant-scoped queries + PostgreSQL RLS where appropriate |
| Event publication | Transactional outbox |
| Backup | PostgreSQL backup + WAL archiving |

## 2.2 Architectural principles

1. PostgreSQL is the authoritative source for relational business data.
2. Every tenant-owned record has an explicit tenant boundary.
3. Database constraints enforce structural integrity.
4. Application authorization enforces business permissions.
5. Database Row-Level Security provides an additional isolation layer where appropriate.
6. Published agent and workflow versions are immutable.
7. Execution records preserve the exact configuration used.
8. Large binary content is stored outside PostgreSQL.
9. Operational telemetry and security audit records have distinct retention and access models.
10. Database schema evolution must preserve compatibility with active executions.

# 3. Logical Database Architecture

```mermaid id="g4q2rm"
flowchart TB
    subgraph APP["Agent Harness Application"]
        API["FastAPI"]
        DOMAIN["Domain Services"]
        REPO["Repositories"]
    end

    subgraph DATA["Persistence Layer"]
        PG["PostgreSQL"]
        REDIS["Redis"]
        OBJ["Object Storage"]
        BROKER["Message Broker"]
    end

    subgraph PGDOM["PostgreSQL Logical Domains"]
        IAM["Identity & Tenancy"]
        AGENT["Agents & Models"]
        WORKFLOW["Workflows"]
        EXEC["Executions"]
        POLICY["Policies & Approvals"]
        CONFIG["Configuration & Releases"]
        FIN["Cost & Usage"]
        EVAL["Evaluation"]
        AUDIT["Audit & Outbox"]
    end

    API --> DOMAIN
    DOMAIN --> REPO
    REPO --> PG
    REPO --> REDIS
    REPO --> OBJ
    DOMAIN --> BROKER

    PG --> PGDOM
    PGDOM --> IAM
    PGDOM --> AGENT
    PGDOM --> WORKFLOW
    PGDOM --> EXEC
    PGDOM --> POLICY
    PGDOM --> CONFIG
    PGDOM --> FIN
    PGDOM --> EVAL
    PGDOM --> AUDIT
```

# 4. Database Organization

Organize tables by logical domain.

Recommended PostgreSQL schemas:

```text
public
identity
tenancy
agents
models
workflows
executions
tools
integrations
policies
approvals
configuration
artifacts
knowledge
observability
cost_management
evaluation
audit
messaging
administration
```

Use PostgreSQL schemas to organize ownership and permissions.

A PostgreSQL schema is not, by itself, a tenant isolation mechanism.

Avoid creating one PostgreSQL schema per tenant as the default architecture. Use shared schemas with explicit tenant ownership and enforced isolation initially.

# 5. Common Data Model Conventions

## 5.1 Primary identifiers

Use UUID identifiers for primary entities.

Example:

```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```

For externally exposed resources, consider prefixed public identifiers or UUIDs.

Do not expose sequential database identifiers as public resource identifiers.

## 5.2 Common columns

Tenant-owned entities should normally include:

```sql
id UUID PRIMARY KEY,
tenant_id UUID NOT NULL,
created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
created_by UUID,
updated_by UUID
```

Additional columns depend on the entity lifecycle.

## 5.3 Soft deletion

Use soft deletion only where lifecycle, recovery, or audit requirements justify it.

Example:

```sql
deleted_at TIMESTAMPTZ NULL
```

Do not apply soft deletion indiscriminately to every table.

Sensitive data deletion must follow the platform retention and deletion strategy, including object storage, indexes, caches, traces, and backups.

## 5.4 Status fields

Use explicit domain status values.

Avoid ambiguous Boolean fields such as:

```text
is_active
is_done
is_valid
```

when a lifecycle state is required.

Use PostgreSQL enums selectively. For frequently evolving domain states, validated strings or lookup tables may simplify controlled evolution.

# 6. Tenant and Identity Data Model

## 6.1 Core entities

### tenants

Represents a customer or organizational tenant.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR | Tenant name |
| slug | VARCHAR | Unique tenant identifier |
| status | VARCHAR | Lifecycle status |
| plan_id | UUID | Subscription plan reference |
| settings | JSONB | Approved tenant configuration |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |

### users

Represents a human platform user.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| external_subject | VARCHAR | OIDC subject |
| email | VARCHAR | User email |
| display_name | VARCHAR | Display name |
| status | VARCHAR | Account status |
| created_at | TIMESTAMPTZ | Creation time |

The external identity provider remains authoritative for authentication credentials.

### tenant_memberships

Associates users with tenants.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| user_id | UUID | User |
| status | VARCHAR | Membership status |
| joined_at | TIMESTAMPTZ | Membership start |

Unique constraint:

```text
UNIQUE(tenant_id, user_id)
```

### roles

Defines platform and tenant roles.

### permissions

Defines application permissions.

### role_permissions

Associates roles with permissions.

### user_role_assignments

Associates users with roles within a defined tenant or administrative scope.

Authorization must still account for ABAC attributes and resource-level policies.

# 7. Agent and Model Data Model

## 7.1 agents

Represents an agent identity and logical definition.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Owning tenant |
| name | VARCHAR | Agent name |
| description | TEXT | Description |
| status | VARCHAR | Lifecycle state |
| current_version_id | UUID | Current published version |
| created_by | UUID | Creator |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |

Unique constraint:

```text
UNIQUE(tenant_id, name)
```

## 7.2 agent_versions

Stores immutable agent definition versions.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| agent_id | UUID | Agent |
| version | VARCHAR | Semantic version |
| definition_content | TEXT | Markdown/YAML definition |
| parsed_definition | JSONB | Parsed definition |
| checksum | VARCHAR | Content checksum |
| validation_status | VARCHAR | Validation result |
| published_at | TIMESTAMPTZ | Publication time |
| created_by | UUID | Author |
| created_at | TIMESTAMPTZ | Creation time |

Unique constraint:

```text
UNIQUE(agent_id, version)
```

Published versions must be immutable.

A new definition creates a new version.

## 7.3 model_profiles

Represents an approved model configuration.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| name | VARCHAR | Profile name |
| provider | VARCHAR | Provider identifier |
| model_identifier | VARCHAR | Model identifier |
| configuration | JSONB | Approved parameters |
| data_classification | VARCHAR | Permitted data classification |
| status | VARCHAR | Lifecycle state |
| created_at | TIMESTAMPTZ | Creation time |

Do not store provider credentials in this table.

Credentials must be referenced through the secrets management system.

## 7.4 model_profile_versions

Stores immutable published model profile versions.

This ensures executions can reference the exact configuration used.

# 8. Workflow Data Model

## 8.1 workflows

Represents a logical workflow.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| name | VARCHAR | Workflow name |
| description | TEXT | Description |
| status | VARCHAR | Lifecycle state |
| current_version_id | UUID | Published version |
| created_by | UUID | Creator |
| created_at | TIMESTAMPTZ | Creation time |

## 8.2 workflow_versions

Stores immutable workflow versions.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| workflow_id | UUID | Workflow |
| version | VARCHAR | Version |
| definition | JSONB | Workflow graph |
| checksum | VARCHAR | Definition checksum |
| validation_status | VARCHAR | Validation status |
| published_at | TIMESTAMPTZ | Publication time |
| created_at | TIMESTAMPTZ | Creation time |

The workflow definition must use a platform-level contract independent of LangGraph or another execution framework.

Framework-specific compiled artifacts and checkpoints must remain separate.

# 9. Execution Data Model

Execution persistence is one of the most important parts of the platform.

The database must support:

- Durable execution lifecycle.
- Recovery.
- Retries.
- Cancellation.
- Approval waits.
- Agent invocation history.
- Tool invocation history.
- Framework checkpoint references.
- Configuration snapshots.
- Cost attribution.

## 9.1 executions

Represents a workflow or agent execution.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| execution_type | VARCHAR | Agent or workflow |
| agent_id | UUID | Optional agent |
| agent_version_id | UUID | Pinned version |
| workflow_id | UUID | Optional workflow |
| workflow_version_id | UUID | Pinned version |
| status | VARCHAR | Execution state |
| initiated_by | UUID | User or principal |
| correlation_id | UUID | Correlation identifier |
| idempotency_key | VARCHAR | Submission key |
| input_reference | UUID | Protected input artifact/reference |
| output_reference | UUID | Output artifact/reference |
| configuration_snapshot | JSONB | Effective configuration snapshot |
| runtime_engine | VARCHAR | Execution engine |
| runtime_version | VARCHAR | Runtime version |
| started_at | TIMESTAMPTZ | Start time |
| completed_at | TIMESTAMPTZ | Completion time |
| created_at | TIMESTAMPTZ | Creation time |

Important constraints:

- Tenant ownership must be explicit.
- Agent and workflow version references must remain stable.
- Execution records must preserve the runtime version.
- Idempotency must be tenant-scoped.
- Configuration snapshots must be protected from unauthorized mutation.

## 9.2 execution_events

Stores durable execution lifecycle events.

| Column | Type | Description |
|---|---|---|
| id | UUID | Event ID |
| tenant_id | UUID | Tenant |
| execution_id | UUID | Execution |
| sequence_number | BIGINT | Execution sequence |
| event_type | VARCHAR | Event type |
| event_version | VARCHAR | Contract version |
| payload | JSONB | Sanitized event data |
| occurred_at | TIMESTAMPTZ | Event occurrence |

Constraint:

```text
UNIQUE(execution_id, sequence_number)
```

Event payloads must not contain credentials or unrestricted sensitive content.

## 9.3 agent_invocations

Records agent invocation boundaries.

Fields:

- id.
- tenant_id.
- execution_id.
- agent_id.
- agent_version_id.
- parent_invocation_id.
- status.
- started_at.
- completed_at.
- input_reference.
- output_reference.
- error_code.

## 9.4 tool_invocations

Records controlled tool execution.

Fields:

- id.
- tenant_id.
- execution_id.
- agent_invocation_id.
- tool_id.
- tool_version.
- operation.
- resource_reference.
- status.
- idempotency_key.
- started_at.
- completed_at.
- result_reference.
- error_code.

Sensitive tool arguments should be stored only when required and according to data classification and retention policy.

## 9.5 execution_checkpoints

Stores references to durable runtime checkpoints.

Fields:

- id.
- tenant_id.
- execution_id.
- engine.
- engine_version.
- checkpoint_reference.
- checkpoint_sequence.
- created_at.

Large checkpoint payloads may be stored externally.

Do not assume checkpoints are portable between execution frameworks.

# 10. Approval Data Model

## 10.1 approval_requests

Represents an operation requiring human approval.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| execution_id | UUID | Related execution |
| operation_type | VARCHAR | Requested operation |
| resource_reference | VARCHAR | Target resource |
| operation_checksum | VARCHAR | Exact operation fingerprint |
| policy_version | VARCHAR | Applicable policy |
| status | VARCHAR | Approval state |
| expires_at | TIMESTAMPTZ | Expiration |
| created_at | TIMESTAMPTZ | Creation |

## 10.2 approval_decisions

Records approval decisions.

Fields:

- id.
- tenant_id.
- approval_request_id.
- approver_user_id.
- decision.
- reason.
- operation_checksum.
- decided_at.

The approval must bind to the exact operation, resource version, and applicable policy.

Before execution, revalidate:

- Approval is valid.
- Approval has not expired.
- Approver still has authority.
- Operation checksum matches.
- Resource version is unchanged.
- Policy remains satisfied.
- Current authorization permits execution.
- Approval has not already been consumed.

An approval is not authorization.

# 11. Tools and Integration Data Model

## 11.1 tools

Represents a registered platform tool.

Fields:

- id.
- tenant_id or platform scope.
- name.
- description.
- category.
- status.
- current_version_id.

## 11.2 tool_versions

Stores immutable tool contracts.

Fields:

- id.
- tool_id.
- version.
- input_schema.
- output_schema.
- checksum.
- created_at.

## 11.3 integrations

Represents a connector configuration.

Fields:

- id.
- tenant_id.
- name.
- integration_type.
- status.
- configuration.
- credential_reference.
- created_at.

## 11.4 integration_versions

Stores versioned connector configuration where reproducibility requires it.

Never store raw credentials in integration configuration.

# 12. Policy and Configuration Data Model

## 12.1 policies

Represents a logical governance policy.

Fields:

- id.
- tenant_id or platform scope.
- name.
- category.
- status.
- current_version_id.

## 12.2 policy_versions

Stores immutable policy versions.

Fields:

- id.
- policy_id.
- version.
- definition.
- checksum.
- validation_status.
- published_at.

## 12.3 configuration_versions

Stores versioned platform configuration assets.

Fields:

- id.
- tenant_id.
- asset_type.
- asset_id.
- version.
- configuration.
- checksum.
- environment.
- created_at.

## 12.4 release_manifests

Represents a controlled deployment of configuration assets.

Fields:

- id.
- tenant_id.
- environment.
- manifest_version.
- manifest_content.
- checksum.
- status.
- approved_by.
- promoted_at.

Executions must reference the effective release/configuration versions used.

# 13. Artifact Data Model

Store metadata in PostgreSQL and binary content in object storage.

## 13.1 artifacts

Fields:

- id.
- tenant_id.
- name.
- artifact_type.
- mime_type.
- classification.
- status.
- created_by.
- created_at.

## 13.2 artifact_versions

Fields:

- id.
- artifact_id.
- version.
- storage_key.
- checksum.
- size_bytes.
- validation_status.
- created_at.

Object storage keys must not be treated as authorization controls.

Access must be authorized before issuing signed URLs or delivering content.

# 14. Knowledge Data Model

## 14.1 knowledge_sources

Represents registered sources.

Fields:

- id.
- tenant_id.
- name.
- source_type.
- configuration.
- status.
- created_at.

## 14.2 knowledge_documents

Represents normalized source documents.

Fields:

- id.
- tenant_id.
- knowledge_source_id.
- external_document_id.
- source_revision.
- classification.
- ingestion_status.
- indexed_at.

## 14.3 knowledge_chunks

Stores retrieval units.

Fields:

- id.
- tenant_id.
- document_id.
- chunk_index.
- content_reference.
- metadata.
- embedding_reference.
- created_at.

Vector indexes must preserve tenant and access-control filtering.

A similarity match does not prove that the requesting agent or user is authorized to read the source.

# 15. Observability and Audit Data Model

Observability and audit must remain logically distinct.

## 15.1 trace_references

Stores references to external trace systems.

Fields:

- id.
- tenant_id.
- execution_id.
- trace_id.
- span_id.
- operation_type.
- started_at.
- status.

Detailed trace payloads may be stored in a dedicated telemetry platform.

## 15.2 audit_events

Records security-relevant and governance-relevant operations.

Fields:

- id.
- tenant_id.
- actor_type.
- actor_id.
- effective_user_id.
- action.
- resource_type.
- resource_id.
- outcome.
- policy_reference.
- correlation_id.
- occurred_at.
- event_payload.

Audit records must have restricted access and tamper-evident retention.

Do not use ordinary application logs as a substitute for audit records.

# 16. Cost and Usage Data Model

## 16.1 usage_events

Records measured consumption.

Fields:

- id.
- tenant_id.
- execution_id.
- agent_id.
- workflow_id.
- provider.
- model.
- resource_type.
- quantity.
- unit.
- occurred_at.
- source_reference.

Examples of resource types:

- LLM input tokens.
- LLM output tokens.
- Cached tokens.
- Embedding tokens.
- Tool calls.
- Integration API calls.
- Worker duration.
- Storage consumption.

## 16.2 pricing_versions

Stores versioned pricing.

Fields:

- id.
- provider.
- model.
- resource_type.
- unit_price.
- currency.
- effective_from.
- effective_to.
- source.

## 16.3 cost_records

Stores calculated cost.

Fields:

- id.
- tenant_id.
- usage_event_id.
- pricing_version_id.
- estimated_cost.
- currency.
- calculated_at.
- calculation_version.

Keep raw usage separate from calculated cost.

Do not overwrite historical costs when provider pricing changes.

## 16.4 budgets

Stores financial controls.

Fields:

- id.
- tenant_id.
- scope_type.
- scope_id.
- amount.
- currency.
- period.
- status.

Budget enforcement must happen during execution, not only during reporting.

# 17. Evaluation Data Model

## 17.1 evaluation_datasets

Represents versioned evaluation datasets.

Fields:

- id.
- tenant_id.
- name.
- description.
- dataset_type.
- current_version_id.
- created_at.

## 17.2 evaluation_dataset_versions

Fields:

- id.
- dataset_id.
- version.
- checksum.
- sample_count.
- storage_reference.
- created_at.

## 17.3 evaluation_runs

Represents an evaluation execution.

Fields:

- id.
- tenant_id.
- dataset_version_id.
- agent_version_id.
- workflow_version_id.
- model_profile_version_id.
- evaluator_version.
- status.
- started_at.
- completed_at.

## 17.4 evaluation_results

Stores individual evaluation outcomes.

Fields:

- id.
- tenant_id.
- evaluation_run_id.
- sample_reference.
- metric_name.
- metric_value.
- result_status.
- evidence_reference.

Security-critical failures must be treated as independent release gates, not averaged away by overall quality scores.

# 18. Database Entity Relationships

```mermaid id="1l6vma"
erDiagram
    TENANTS ||--o{ TENANT_MEMBERSHIPS : has
    USERS ||--o{ TENANT_MEMBERSHIPS : belongs_to

    TENANTS ||--o{ AGENTS : owns
    AGENTS ||--o{ AGENT_VERSIONS : has

    TENANTS ||--o{ WORKFLOWS : owns
    WORKFLOWS ||--o{ WORKFLOW_VERSIONS : has

    TENANTS ||--o{ EXECUTIONS : owns
    AGENT_VERSIONS ||--o{ EXECUTIONS : executes
    WORKFLOW_VERSIONS ||--o{ EXECUTIONS : executes

    EXECUTIONS ||--o{ EXECUTION_EVENTS : emits
    EXECUTIONS ||--o{ AGENT_INVOCATIONS : contains
    EXECUTIONS ||--o{ TOOL_INVOCATIONS : contains
    EXECUTIONS ||--o{ EXECUTION_CHECKPOINTS : checkpoints

    EXECUTIONS ||--o{ APPROVAL_REQUESTS : requests
    APPROVAL_REQUESTS ||--o{ APPROVAL_DECISIONS : receives

    TENANTS ||--o{ INTEGRATIONS : configures
    TENANTS ||--o{ ARTIFACTS : owns
    ARTIFACTS ||--o{ ARTIFACT_VERSIONS : contains

    EXECUTIONS ||--o{ USAGE_EVENTS : produces
    USAGE_EVENTS ||--o{ COST_RECORDS : calculates

    EVALUATION_DATASETS ||--o{ EVALUATION_DATASET_VERSIONS : versions
    EVALUATION_DATASET_VERSIONS ||--o{ EVALUATION_RUNS : evaluates
    EVALUATION_RUNS ||--o{ EVALUATION_RESULTS : produces
```

# 19. Tenant Isolation Strategy

Tenant isolation is a critical database security requirement.

## 19.1 Mandatory rules

- Every tenant-owned entity includes `tenant_id`.
- Repository methods require tenant context.
- Queries include tenant constraints.
- Cross-tenant relationships are prohibited unless explicitly designed.
- Composite foreign keys should enforce tenant consistency where practical.
- Sensitive tables should use PostgreSQL Row-Level Security where appropriate.
- Administrative access is separately controlled and audited.

## 19.2 Composite tenant constraints

For tenant-owned relationships, consider composite keys.

Example:

```sql
CREATE TABLE agents (
    id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,

    PRIMARY KEY (id),
    UNIQUE (tenant_id, id),
    UNIQUE (tenant_id, name)
);

CREATE TABLE executions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    agent_id UUID,

    FOREIGN KEY (tenant_id, agent_id)
        REFERENCES agents (tenant_id, id)
);
```

This prevents an execution from referencing an agent owned by a different tenant.

## 19.3 Row-Level Security

Where RLS is used:

- Enable RLS on tenant-owned tables.
- Define explicit tenant policies.
- Set tenant context from trusted application authentication.
- Ensure connection-pool context is reset safely.
- Test pooled connection reuse.
- Prevent application roles from bypassing policies.
- Keep migration and administrative roles separate.

RLS is defense in depth. It does not replace application authorization.

# 20. Indexing Strategy

Indexes should reflect actual access patterns.

Recommended initial indexes:

| Table | Index |
|---|---|
| tenant_memberships | `(tenant_id, user_id)` unique |
| agents | `(tenant_id, status)` |
| agent_versions | `(agent_id, version)` unique |
| workflows | `(tenant_id, status)` |
| executions | `(tenant_id, status, created_at DESC)` |
| executions | `(tenant_id, created_at DESC)` |
| execution_events | `(execution_id, sequence_number)` unique |
| agent_invocations | `(execution_id, started_at)` |
| tool_invocations | `(execution_id, started_at)` |
| approval_requests | `(tenant_id, status, created_at DESC)` |
| audit_events | `(tenant_id, occurred_at DESC)` |
| usage_events | `(tenant_id, occurred_at DESC)` |
| cost_records | `(tenant_id, calculated_at DESC)` |
| evaluation_runs | `(tenant_id, status, started_at DESC)` |

Additional indexes must be justified through query plans and workload measurements.

Avoid indiscriminate JSONB indexes.

# 21. JSONB Usage Standards

JSONB is appropriate for:

- Agent definition configuration.
- Workflow graph definitions.
- Model parameters.
- Policy definitions.
- Execution configuration snapshots.
- Extensible event payloads.
- Non-relational metadata.

JSONB should not replace relational modeling for:

- Tenant relationships.
- Ownership.
- Authorization assignments.
- Core lifecycle states.
- Frequently queried relationships.
- Financial records.

Use schema validation at the application boundary.

Version JSONB contracts and record their schema versions.

# 22. Database Transaction and Event Strategy

Use transactions for operations that must be atomic.

Examples:

- Create agent version and audit event.
- Publish workflow version and release record.
- Accept execution and create outbox event.
- Record approval decision and state transition.

## 22.1 Transactional outbox

```mermaid id="qv0p8j"
sequenceDiagram
    participant API
    participant DB
    participant OUTBOX as Outbox Publisher
    participant BROKER as Message Broker
    participant WORKER

    API->>DB: Begin transaction
    API->>DB: Create execution
    API->>DB: Insert outbox event
    API->>DB: Commit
    OUTBOX->>DB: Read unpublished events
    OUTBOX->>BROKER: Publish event
    BROKER-->>OUTBOX: Acknowledge
    OUTBOX->>DB: Mark published
    BROKER->>WORKER: Deliver execution command
```

The outbox prevents a database commit from succeeding while the corresponding message publication is silently lost.

Use idempotent consumers because delivery can occur more than once.

# 23. Partitioning and Scalability

Do not partition every table prematurely.

Consider partitioning high-volume append-oriented tables:

- Execution events.
- Audit events.
- Usage events.
- Telemetry references.

Potential partitioning keys:

- Time.
- Tenant, where operationally justified.
- Time plus tenant for exceptionally large workloads.

Evaluate:

- Query patterns.
- Retention.
- Index maintenance.
- Partition pruning.
- Migration complexity.
- Cross-partition constraints.

Partitioning is a measured optimization, not an initial requirement for every environment.

# 24. Database Migration Strategy

Use Alembic.

Migration standards:

1. Every schema change has a migration.
2. Migrations are reviewed.
3. Migrations run through controlled deployment pipelines.
4. Destructive changes require explicit review.
5. Active execution compatibility is preserved.
6. Backward-compatible changes are preferred.
7. Database backups are validated before risky migrations.

Use expand-and-contract:

1. Add new schema elements.
2. Deploy code compatible with old and new structures.
3. Backfill data.
4. Switch reads and writes.
5. Validate.
6. Remove old structures in a later release.

Do not couple database migration success to unbounded long-running execution tasks.

# 25. Data Retention and Deletion

Define retention by data category.

| Data | Retention Consideration |
|---|---|
| Tenant records | Contractual and operational lifecycle |
| User records | Identity and legal requirements |
| Agent definitions | Version history and governance |
| Workflow definitions | Version history and reproducibility |
| Execution metadata | Operational and audit needs |
| Execution inputs/outputs | Classification and retention policy |
| Checkpoints | Recovery and execution lifecycle |
| Tool results | Business and security requirements |
| Audit records | Governance and legal requirements |
| Usage events | Financial and reporting requirements |
| Evaluation datasets | Privacy and quality requirements |
| Artifacts | Business retention and deletion requirements |
| Knowledge chunks | Source lifecycle and access rights |

Deletion must propagate to:

- PostgreSQL.
- Object storage.
- Vector indexes.
- Search indexes.
- Redis caches.
- Traces and telemetry.
- Evaluation datasets.
- Derived artifacts.
- External providers where applicable.

Use deletion tombstones and backup-expiry controls to prevent deleted data from reappearing after restore.

# 26. Database Security

Mandatory controls:

- Encryption in transit.
- Encryption at rest.
- Managed database credentials.
- Separate application and migration roles.
- Least-privilege grants.
- Restricted network access.
- No public database exposure.
- Connection limits.
- Query timeouts.
- Audit of administrative operations.
- Backup encryption.
- Credential rotation.
- Secure database monitoring.

Application logs must not expose sensitive SQL parameters or customer data unnecessarily.

# 27. Backup and Recovery

The database must support:

- Automated backups.
- WAL archiving.
- Point-in-time recovery.
- Restore validation.
- Backup encryption.
- Recovery testing.
- Defined RPO and RTO targets.

After recovery, reconcile:

- Execution state.
- Broker messages.
- Outbox publication.
- External tool side effects.
- Approval consumption.
- Object storage references.
- Deletion tombstones.

Never blindly replay external operations after restoring an older database state.

# 28. Database Testing Strategy

Tests must cover:

- Entity constraints.
- Foreign keys.
- Unique constraints.
- Tenant isolation.
- RLS behavior.
- Transaction rollback.
- Concurrent updates.
- Idempotency.
- Migration upgrade and downgrade where supported.
- Data retention.
- Deletion propagation.
- Recovery reconciliation.
- Query performance.

Use PostgreSQL in integration tests for database-specific behavior.

SQLite is not a substitute for PostgreSQL RLS, JSONB, locking, and migration compatibility tests.

# 29. Implementation Roadmap

## Phase 1 — Foundation

- PostgreSQL setup.
- SQLAlchemy configuration.
- Alembic migrations.
- Common identifiers and timestamps.
- Tenant and identity tables.
- Repository and unit-of-work patterns.

## Phase 2 — Core platform

- Agents.
- Agent versions.
- Model profiles.
- Workflows.
- Workflow versions.
- Execution records.

## Phase 3 — Execution durability

- Execution events.
- Agent invocations.
- Tool invocations.
- Checkpoints.
- Transactional outbox.
- Idempotency records.

## Phase 4 — Governance

- Policies.
- Approvals.
- Audit records.
- Configuration versions.
- Release manifests.

## Phase 5 — Platform capabilities

- Artifacts.
- Knowledge.
- Usage and cost.
- Evaluation.
- Observability references.

## Phase 6 — Production hardening

- RLS validation.
- Index optimization.
- Retention and deletion.
- Partitioning where justified.
- Backup and restore testing.
- Migration compatibility testing.

# 30. Definition of Done

The database foundation is complete when:

- Core domain entities are defined.
- Relationships are documented.
- Tenant ownership is explicit.
- Cross-tenant relationships are prevented.
- Repository methods enforce tenant context.
- RLS is implemented where selected.
- Published configuration versions are immutable.
- Executions pin exact versions.
- Execution state is durable.
- Transactional outbox is operational.
- Sensitive operations are idempotent.
- Indexes support measured query patterns.
- Alembic migrations run in CI.
- Retention and deletion are defined.
- Backup and restore are tested.
- Database security controls are validated.

# 31. Final Architecture Decision

PostgreSQL is the authoritative relational data store for the Agent Harness platform.

The data model is domain-oriented, tenant-aware, and designed around durable execution and immutable configuration versions.

Redis, object storage, message brokers, and telemetry systems complement PostgreSQL but do not replace its authoritative business records.

The schema must preserve execution reproducibility, tenant isolation, governance evidence, and safe recovery.

**Database integrity and tenant isolation are foundational platform security controls, not implementation details.**
