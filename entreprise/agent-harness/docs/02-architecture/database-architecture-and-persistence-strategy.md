# Database Architecture & Persistence Strategy

**Document ID:** DOC-41  
**Status:** Proposed  
**Category:** Architecture  
**Version:** 1.0

---

## 1. Purpose

This document defines how the Agent Harness stores, retrieves, protects, and manages platform data.

The persistence architecture must support:

- Multi-tenant platform operation.
- Agent and workflow configuration.
- Asynchronous execution.
- Durable workflow state and recovery.
- Execution history and traceability.
- Human approvals.
- Integration metadata.
- Guardrails and policy configuration.
- Usage metering and FinOps.
- Evaluation datasets and results.
- Audit and compliance records.
- Large execution artifacts.
- Data retention and deletion.

The architecture must preserve consistency without creating unnecessary database coupling between bounded contexts.

## 2. Persistence Principles

| Principle | Description |
|---|---|
| PostgreSQL as system of record | Authoritative platform metadata and transactional state live in PostgreSQL. |
| Clear data ownership | Each bounded context owns its tables and write operations. |
| Tenant isolation | Every tenant-owned record is protected by tenant-scoped authorization. |
| Durable execution | Workflow state and checkpoints survive worker failures. |
| Explicit consistency | Transactional boundaries and eventual consistency are documented. |
| Data minimization | Persist only what is necessary for execution and governance. |
| Externalize large artifacts | Large files and outputs belong in object storage. |
| Cache is not authority | Redis must not be the sole store for critical state. |
| Versioned persistence | Database schema changes are managed through migrations. |
| Recoverability | Backups and restore procedures are tested. |

## 3. High-Level Persistence Architecture

```mermaid
flowchart TB
    subgraph APP["Agent Harness Services"]
        CP["Control Plane"]
        AR["Agent Runtime"]
        WF["Workflow Engine"]
        INT["Integration Layer"]
        FIN["Cost Management"]
        GOV["Governance & Audit"]
        EVAL["Evaluation Service"]
    end

    subgraph PERSIST["Persistence Layer"]
        PG[("PostgreSQL")]
        REDIS[("Redis")]
        OBJ[("Object Storage")]
        BROKER["Message Broker"]
    end

    subgraph PGDATA["PostgreSQL Logical Domains"]
        ID["Identity & Tenancy"]
        CAT["Agent & Workflow Catalog"]
        EX["Execution & Checkpoints"]
        APR["Approvals"]
        POL["Policies & Guardrails"]
        MSG["Outbox & Inbox"]
        USG["Usage & Cost"]
        EV["Evaluation"]
        AUD["Audit Metadata"]
    end

    CP --> PG
    AR --> PG
    WF --> PG
    INT --> PG
    FIN --> PG
    GOV --> PG
    EVAL --> PG

    PG --- ID
    PG --- CAT
    PG --- EX
    PG --- APR
    PG --- POL
    PG --- MSG
    PG --- USG
    PG --- EV
    PG --- AUD

    APP --> REDIS
    APP --> OBJ
    PG --> BROKER
```

### Storage responsibilities

| Technology | Responsibility | Authoritative? |
|---|---|---|
| PostgreSQL | Platform entities, configuration, workflow state, approvals, metadata | Yes |
| Redis | Cache, transient locks, rate-limit counters, short-lived coordination | No |
| Object storage | Artifacts, large outputs, attachments, evaluation files | Authoritative for stored object bytes, with metadata in PostgreSQL |
| Message broker | Asynchronous message transport | No |
| Observability backend | Operational traces, logs and metrics | No, not the business system of record |

## 4. PostgreSQL Database Strategy

### 4.1 Initial deployment

Start with one PostgreSQL cluster and logically separated schemas.

This avoids premature database-per-service complexity while preserving clear domain boundaries.

Suggested schemas:

```text
PostgreSQL
│
├── platform
├── identity
├── catalog
├── execution
├── workflow
├── integration
├── governance
├── approval
├── audit
├── finops
├── evaluation
└── messaging
```

The schema names are logical ownership boundaries. They do not require separate PostgreSQL instances.

### 4.2 Ownership rules

- A bounded context owns its tables.
- Other contexts access its data through defined APIs or published events.
- Cross-domain database writes are prohibited.
- Cross-domain joins should be limited to reporting and controlled read models.
- Shared database access does not imply shared ownership.
- Database credentials should be scoped to required operations and schemas.

### 4.3 Future evolution

If independent scaling, compliance, availability, or team ownership requires separation, schemas can evolve into separate databases.

Do not split databases solely to imitate microservice architecture.

## 5. Core Domain Data Model

The following entities represent the initial persistence model.

### 5.1 Identity and tenancy

| Entity | Purpose |
|---|---|
| `tenants` | Customer organizations |
| `users` | Human user references and profile metadata |
| `tenant_memberships` | User-to-tenant relationships |
| `roles` | Role definitions |
| `permissions` | Permission definitions |
| `service_identities` | Platform workload identities |
| `agent_identities` | Agent execution identities |

Identity-provider credentials and passwords must not be stored in application tables.

### 5.2 Agent catalog

| Entity | Purpose |
|---|---|
| `agents` | Logical agent definitions |
| `agent_versions` | Immutable agent versions |
| `agent_capabilities` | Declared capabilities |
| `agent_tool_bindings` | Authorized tool references |
| `agent_model_configs` | Model configuration references |
| `agent_definition_artifacts` | References to stored definition files |

Agent definitions must be versioned. An execution must retain the exact agent version used.

### 5.3 Workflow catalog

| Entity | Purpose |
|---|---|
| `workflows` | Logical workflow definitions |
| `workflow_versions` | Immutable workflow versions |
| `workflow_steps` | Step metadata |
| `workflow_connections` | Routing and transition metadata |
| `workflow_policies` | Policy references |

A running workflow must not silently change its definition when a newer version is published.

### 5.4 Execution

| Entity | Purpose |
|---|---|
| `executions` | Execution metadata and lifecycle |
| `execution_steps` | Step-level execution records |
| `agent_invocations` | Individual agent invocations |
| `tool_invocations` | Tool execution records |
| `execution_checkpoints` | Durable recovery checkpoints |
| `execution_events` | Durable execution event history or references |
| `execution_artifacts` | References to generated artifacts |

### 5.5 Governance and approvals

| Entity | Purpose |
|---|---|
| `policies` | Logical policy definitions |
| `policy_versions` | Immutable policy versions |
| `policy_evaluations` | Policy decisions and references |
| `approval_requests` | Approval requests |
| `approval_decisions` | Approval decisions |
| `security_events` | Security-relevant events |

### 5.6 FinOps and evaluation

| Entity | Purpose |
|---|---|
| `usage_events` | Raw usage measurements |
| `cost_records` | Calculated cost records |
| `pricing_versions` | Versioned provider pricing |
| `budgets` | Budget definitions |
| `budget_events` | Budget threshold and enforcement events |
| `evaluation_datasets` | Dataset metadata and versions |
| `evaluation_runs` | Evaluation execution records |
| `evaluation_results` | Scores and detailed results |
| `improvement_candidates` | Proposed configuration improvements |

## 6. Multi-Tenant Data Isolation

Tenant isolation is a mandatory platform security requirement.

### 6.1 Tenant ownership

Every tenant-owned entity must include a `tenant_id`, directly or through a rigorously enforced ownership relationship.

Examples:

- Agent definitions.
- Workflow definitions.
- Executions.
- Approvals.
- Integrations.
- Usage events.
- Evaluation datasets.
- Artifacts.
- Audit records.

### 6.2 PostgreSQL Row-Level Security

PostgreSQL Row-Level Security (RLS) is recommended as an additional enforcement layer.

Illustrative example:

```sql
ALTER TABLE execution.executions
ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_execution_isolation
ON execution.executions
USING (
    tenant_id = current_setting('app.tenant_id', true)
)
WITH CHECK (
    tenant_id = current_setting('app.tenant_id', true)
);
```

At the beginning of each transaction, the application establishes tenant context using a trusted authentication context.

Example:

```sql
SET LOCAL app.tenant_id = 'tenant-123';
```

Important implementation requirements:

- Use transaction-scoped tenant context.
- Do not trust tenant IDs supplied directly by clients.
- Ensure application database roles cannot bypass RLS.
- Avoid running application traffic under superuser or table-owner roles.
- Validate connection-pool behavior.
- Test context reset and connection reuse.
- Apply equivalent controls to background workers.
- Use explicit privileged administrative access paths with audit.

RLS is defense in depth, not a replacement for API and domain authorization.

### 6.3 Composite tenant constraints

For tenant-owned relationships, use composite keys or equivalent constraints where appropriate.

For example:

```sql
UNIQUE (tenant_id, id)
```

A child record can then reference a parent using both tenant ID and entity ID, preventing accidental cross-tenant relationships at the database level.

### 6.4 Tenant isolation maturity

| Model | Description | Recommendation |
|---|---|---|
| Shared tables | Tenants share tables with tenant IDs and RLS | Initial deployment |
| Separate schemas | Each tenant has separate schemas | Consider for specific isolation requirements |
| Separate databases | Dedicated database per tenant | Enterprise isolation option |
| Dedicated infrastructure | Dedicated platform deployment | Highly regulated or contractual requirement |

The initial implementation should use shared PostgreSQL infrastructure with strong tenant isolation.

## 7. Workflow State and Checkpoint Persistence

Durable workflow execution is one of the most important persistence requirements.

### 7.1 Execution record

An execution record should include:

```text
executions
├── id
├── tenant_id
├── workflow_id
├── workflow_version
├── status
├── initiated_by
├── idempotency_key
├── engine_type
├── engine_version
├── started_at
├── completed_at
├── created_at
├── updated_at
└── version
```

The `engine_type` and `engine_version` preserve execution compatibility.

### 7.2 Checkpoint record

```text
execution_checkpoints
├── id
├── tenant_id
├── execution_id
├── checkpoint_sequence
├── checkpoint_type
├── checkpoint_reference
├── state_version
├── created_at
└── metadata
```

Large checkpoint payloads may be stored in object storage, with references and integrity metadata stored in PostgreSQL.

### 7.3 Checkpoint requirements

- Persist checkpoints at defined workflow boundaries.
- Associate checkpoints with execution and workflow versions.
- Preserve the engine version used to create them.
- Protect checkpoint data using tenant isolation.
- Support recovery from the latest valid checkpoint.
- Avoid persisting unnecessary sensitive information.
- Apply retention and deletion policies.
- Validate checkpoint integrity before recovery.

### 7.4 Worker ownership

Use leases or another durable ownership mechanism to prevent two workers from concurrently controlling the same execution.

A worker lease should include:

- Execution ID.
- Worker identity.
- Lease expiration.
- Lease version or fencing token.
- Last heartbeat.

A stale worker must not be able to overwrite newer execution state.

## 8. Transaction Boundaries and Consistency

### 8.1 ACID transactions

Use PostgreSQL transactions for operations that must be atomic within a domain.

Examples:

- Create execution and its outbox event.
- Persist approval decision and approval event.
- Update policy version and activation metadata.
- Persist usage event and ingestion status.
- Update workflow state and checkpoint reference.

### 8.2 Eventual consistency

Some operations cross domain boundaries and should use events.

Examples:

- Execution completed → FinOps processes usage.
- Approval granted → Workflow resumes.
- Agent version published → Catalog notification.
- Evaluation completed → Improvement recommendation generated.

Consumers must tolerate eventual consistency and duplicate events.

### 8.3 Distributed transactions

Do not introduce distributed two-phase commit across platform services and enterprise systems.

Use:

- Local database transactions.
- Transactional outbox.
- Idempotent consumers.
- Sagas or explicit workflow compensation where appropriate.
- Reconciliation for external side effects.

## 9. Redis Strategy

Redis supports transient and performance-sensitive operations.

Approved use cases:

- Cache frequently accessed catalog metadata.
- Cache non-sensitive configuration.
- Rate-limit counters.
- Short-lived execution coordination.
- Temporary distributed locks with safe lease semantics.
- SSE connection coordination where necessary.
- Temporary deduplication hints.

Redis must not be the sole persistence layer for:

- Workflow checkpoints.
- Approval decisions.
- Audit evidence.
- Agent definitions.
- Cost records.
- Execution lifecycle state.

### Redis security

- Enable authentication and encryption in transit.
- Restrict network access.
- Apply key expiration.
- Avoid storing credentials or raw sensitive prompts.
- Define eviction behavior.
- Monitor memory and connection usage.
- Use separate logical access boundaries or instances where required.

## 10. Object Storage Strategy

Use S3-compatible object storage for large or binary data.

Examples:

- Agent definition bundles.
- Workflow artifacts.
- Generated documents.
- Execution reports.
- Uploaded files.
- Evaluation datasets.
- Large tool outputs.
- Trace exports where applicable.

### 10.1 Object metadata

Store metadata in PostgreSQL:

```text
execution_artifacts
├── id
├── tenant_id
├── execution_id
├── artifact_type
├── object_key
├── content_type
├── size_bytes
├── checksum
├── classification
├── created_at
└── retention_until
```

### 10.2 Access controls

- Use private buckets or containers.
- Use short-lived signed URLs where required.
- Enforce tenant authorization before generating access links.
- Encrypt objects at rest.
- Validate file types and sizes.
- Scan uploaded files where appropriate.
- Avoid exposing raw object keys as authorization tokens.
- Apply retention and deletion policies.

### 10.3 Large outputs

Avoid storing large LLM responses, binary attachments, or execution artifacts directly in relational columns.

Store a reference and relevant metadata in PostgreSQL.

## 11. Messaging Persistence

Messaging reliability requires database support.

Recommended tables:

```text
messaging
├── outbox_messages
├── inbox_messages
└── message_processing_attempts
```

Responsibilities:

- Outbox: reliable publication.
- Inbox: duplicate detection.
- Processing attempts: diagnostics and retry history.

Outbox and inbox records must have retention policies that preserve the required deduplication window.

The message broker is not a substitute for these persistence records.

## 12. Audit and Observability Data

Separate operational telemetry from durable business and security evidence.

| Data | Storage |
|---|---|
| Business execution state | PostgreSQL |
| Approval decisions | PostgreSQL |
| Security audit metadata | Protected audit repository |
| High-volume traces | Observability backend |
| Metrics | Metrics backend |
| Logs | Centralized logging platform |
| Large execution artifacts | Object storage |

Do not treat ordinary application logs as the authoritative audit trail.

Audit records must have independent access control, integrity protection, retention and export capabilities.

## 13. Data Retention and Deletion

Every data category must have an explicit retention policy.

Examples:

- Execution metadata.
- Workflow checkpoints.
- Raw usage events.
- Calculated costs.
- Agent and workflow versions.
- Approval evidence.
- Audit records.
- Trace data.
- Uploaded artifacts.
- Evaluation datasets.

Retention must account for contractual, legal, regulatory and operational requirements.

Deletion must cover:

- Primary records.
- Related artifacts.
- Cached copies.
- Search indexes where applicable.
- Replicas and backups according to their lifecycle.
- Derived datasets where required.

A backup restore must not silently reintroduce records that were previously deleted under an applicable deletion requirement. Recovery procedures must reconcile deletion records and retention constraints.

## 14. Database Migration Strategy

Use version-controlled migrations.

Recommended approach:

- Alembic for SQLAlchemy-based migrations.
- One migration history for the initial shared database.
- Clear ownership of schema changes.
- Automated migration testing.
- Backward-compatible deployment patterns.

### Expand-and-contract migration

For changes that affect active services:

1. Add the new column or structure.
2. Deploy code that supports both old and new formats.
3. Backfill existing records.
4. Switch reads and writes.
5. Validate data.
6. Remove obsolete structures in a later release.

Do not deploy a destructive migration that breaks currently running workers.

### Migration requirements

- Migrations must be repeatable in deployment pipelines.
- Production migrations must have an approved release procedure.
- Large data migrations must be planned separately.
- Rollback must be understood before deployment.
- Database backups must be available before risky changes.

## 15. Database Performance and Scalability

### 15.1 Indexing

Use indexes based on real access patterns.

Common candidates:

- `tenant_id`
- `execution_id`
- `workflow_id`
- `agent_id`
- `status`
- `created_at`
- `updated_at`
- `event_id`
- `correlation_id`

Composite indexes should reflect common tenant-scoped queries, for example:

```sql
CREATE INDEX idx_executions_tenant_status_created
ON execution.executions (
    tenant_id,
    status,
    created_at DESC
);
```

Do not create indexes indiscriminately. Measure query plans and write overhead.

### 15.2 Partitioning

Consider partitioning high-volume tables when measured growth justifies it.

Potential candidates:

- Execution events.
- Usage events.
- Audit events.
- Message processing attempts.

Time-based partitioning may be appropriate, but tenant-scoped access and retention operations must remain efficient.

### 15.3 Connection management

- Use bounded connection pools.
- Configure connection timeouts.
- Monitor pool saturation.
- Avoid holding transactions during long LLM or tool calls.
- Use short transactions around state changes.
- Consider a connection pooler when workload scale justifies it.

## 16. Backup and Disaster Recovery

Database protection must align with the Business Continuity and Disaster Recovery architecture.

Required capabilities:

- Automated full backups.
- Continuous WAL archiving where supported.
- Point-in-time recovery.
- Encrypted backup storage.
- Separate backup access controls.
- Backup integrity verification.
- Periodic restore testing.
- Documented recovery procedures.

Redis, object storage, broker data and PostgreSQL have different recovery characteristics and must have separate procedures.

Proposed initial recovery targets:

| Component | Proposed RPO | Proposed RTO |
|---|---:|---:|
| PostgreSQL | 15 minutes | 4 hours |
| Object storage | Provider-dependent | 4 hours |
| Redis | Best effort or rebuild from source | 1 hour |
| Message broker | Depends on durable configuration | 1 hour |

These targets are proposals, not approved production commitments. Validate them against business impact and infrastructure capabilities.

## 17. Database Security

Mandatory controls:

1. Encrypt database connections.
2. Encrypt database storage and backups.
3. Use separate application database roles.
4. Apply least privilege.
5. Enforce tenant isolation.
6. Use parameterized queries and ORM-safe query construction.
7. Protect migration credentials.
8. Rotate database credentials.
9. Restrict administrative access.
10. Audit privileged database operations.
11. Avoid sensitive information in database logs.
12. Monitor unusual access patterns.
13. Test backup restoration and access restrictions.

Application services must never connect using PostgreSQL superuser credentials.

## 18. Backend Module Structure

Suggested structure:

```text
backend/src/agent_harness/
├── persistence/
│   ├── database.py
│   ├── session.py
│   ├── base.py
│   ├── transaction.py
│   └── migrations/
│
├── identity/
│   └── repositories/
├── catalog/
│   └── repositories/
├── execution/
│   ├── repositories/
│   └── checkpoints/
├── workflows/
│   └── repositories/
├── approval/
│   └── repositories/
├── integration/
│   └── repositories/
├── governance/
│   └── repositories/
├── audit/
│   └── repositories/
├── cost_management/
│   └── repositories/
├── evaluation/
│   └── repositories/
└── messaging/
    ├── outbox/
    └── inbox/
```

Each domain owns its repositories and persistence models.

Avoid exposing SQLAlchemy ORM models directly through API response contracts.

## 19. Testing Strategy

### Unit tests

- Domain validation.
- Repository behavior.
- Transaction boundaries.
- Tenant context handling.
- Data mapping.

### Integration tests

- PostgreSQL operations.
- RLS enforcement.
- Composite tenant constraints.
- Outbox and inbox processing.
- Checkpoint persistence.
- Redis behavior.
- Object storage access.

### Security tests

- Cross-tenant record access.
- Missing tenant context.
- Connection-pool tenant context leakage.
- Unauthorized object access.
- Privileged database operations.
- SQL injection resistance.

### Resilience tests

- Database connection loss.
- Worker crash during persistence.
- Transaction rollback.
- Outbox publisher failure.
- Redis unavailability.
- Object storage outage.
- Restore from backup.

## 20. Requirements

| ID | Requirement | Priority |
|---|---|---|
| DB-001 | Use PostgreSQL as the primary relational database | Must |
| DB-002 | Define logical schemas by bounded context | Must |
| DB-003 | Enforce tenant isolation for tenant-owned data | Must |
| DB-004 | Support PostgreSQL RLS where appropriate | Must |
| DB-005 | Persist durable execution state | Must |
| DB-006 | Persist workflow checkpoints | Must |
| DB-007 | Preserve workflow and agent versions per execution | Must |
| DB-008 | Prevent stale workers from overwriting execution state | Must |
| DB-009 | Implement transactional outbox persistence | Must |
| DB-010 | Implement inbox-based duplicate detection | Must |
| DB-011 | Use Redis only for non-authoritative transient data | Must |
| DB-012 | Store large artifacts in object storage | Must |
| DB-013 | Define data retention and deletion policies | Must |
| DB-014 | Manage schema changes through migrations | Must |
| DB-015 | Encrypt database connections and storage | Must |
| DB-016 | Support automated backups and point-in-time recovery | Must |
| DB-017 | Test cross-tenant isolation | Must |
| DB-018 | Monitor database health and performance | Must |
| DB-019 | Support controlled partitioning of high-volume tables | Should |
| DB-020 | Support future database separation by bounded context | Should |

## 21. Implementation Roadmap

### Phase 1 — Persistence Foundation

- Set up PostgreSQL.
- Establish SQLAlchemy and Alembic conventions.
- Define tenant context.
- Define database session and transaction management.
- Create initial schemas.
- Implement health checks and connection management.

### Phase 2 — Core Domain Persistence

- Identity and tenancy.
- Agent catalog and versions.
- Workflow catalog and versions.
- Execution metadata.
- Approval persistence.

### Phase 3 — Durable Execution

- Checkpoint persistence.
- Worker leases and fencing.
- Outbox and inbox.
- Execution event history.
- Artifact storage integration.

### Phase 4 — Enterprise Governance

- Audit persistence.
- Policy and guardrail versions.
- Usage and cost records.
- Evaluation datasets and results.
- Retention and deletion automation.

### Phase 5 — Production Hardening

- RLS validation.
- Backup and recovery testing.
- Query optimization.
- Capacity testing.
- Database security review.
- Operational dashboards and alerts.

## 22. Definition of Done

The persistence architecture is ready for production when:

- Domain ownership and schema boundaries are documented.
- Tenant isolation is enforced and tested.
- Critical execution state is durable.
- Workflow checkpoints support recovery.
- Outbox and inbox patterns are operational.
- Redis is not used as the sole durable store.
- Artifacts are stored securely in object storage.
- Database migrations are automated and tested.
- Retention and deletion requirements are implemented.
- Backups and restore procedures are tested.
- Database access follows least-privilege principles.

## 23. Open Architecture Decisions

1. SQLAlchemy ORM versus SQLAlchemy Core conventions.
2. PostgreSQL hosting model.
3. RLS implementation details and database role strategy.
4. Object storage provider.
5. Redis hosting and availability model.
6. Workflow checkpoint storage format.
7. Database connection pooling approach.
8. High-volume table partitioning strategy.
9. Audit repository isolation requirements.
10. Backup retention and regional recovery design.

These decisions should be validated before production deployment and captured in ADRs.

---

**Architecture principle:** PostgreSQL owns durable platform state; Redis accelerates transient operations; object storage holds large artifacts; and every persistence boundary must preserve tenant isolation, recoverability, and explicit data ownership.
