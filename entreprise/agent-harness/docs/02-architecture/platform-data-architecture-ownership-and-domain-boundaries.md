# Platform Data Architecture, Data Ownership & Domain Boundaries

**Document ID:** DOC-88  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Data Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the data architecture and ownership model for the Agent Harness.

The platform consists of multiple domains responsible for identity, agents, workflows, execution, integrations, security, governance, observability, evaluation, and cost management.

As the platform grows, uncontrolled data sharing creates several risks:

- Tight coupling between services.
- Unclear ownership of business entities.
- Inconsistent updates.
- Cross-tenant data leakage.
- Difficult database migrations.
- Duplicate sources of truth.
- Inconsistent audit and reporting.
- Difficult service extraction and independent scaling.

The purpose of this architecture is to establish clear ownership, authoritative data sources, integration contracts, and consistency rules.

## 2. Scope

This document covers:

- Domain ownership.
- Authoritative systems of record.
- Logical and physical data architecture.
- Database ownership.
- Data contracts.
- Event-driven data propagation.
- Cross-domain data access.
- Transaction boundaries.
- Data consistency.
- Data classification.
- Tenant isolation.
- Data lifecycle and retention.
- Data quality and lineage.
- Reporting and analytical data.
- Data migration and evolution.

It complements the database, multi-tenancy, knowledge, artifact, audit, privacy, and event-driven architecture documents.

## 3. Architecture Principles

1. Every business entity has one authoritative owning domain.
2. A domain controls the lifecycle of its own data.
3. Other domains access owned data through published contracts.
4. No cross-domain direct database writes.
5. Cross-domain reads should use APIs, events, or explicitly governed read models.
6. Events communicate facts that have already occurred.
7. Commands request an operation from the owning domain.
8. Distributed workflows must tolerate eventual consistency.
9. Critical authorization decisions use authoritative current data or a validated security snapshot.
10. Tenant isolation is enforced at every data-access boundary.
11. Sensitive data is minimized and classified.
12. Data schemas and event contracts are versioned.
13. Large artifacts are stored outside relational metadata tables.
14. Derived data must retain provenance to its source.
15. Deletion and retention requirements propagate to derived data.
16. Reporting projections must not become authoritative business records.
17. Data access must be observable and auditable.

## 4. Domain-Driven Data Ownership

The platform uses a domain-oriented ownership model.

Each domain owns its entities, validation rules, lifecycle, and persistence behavior.

### 4.1 Domain Ownership Matrix

| Domain | Owns | Does Not Own |
|---|---|---|
| Identity & Access | Users, roles, permissions, sessions, service identities | Agent execution state |
| Tenant Management | Tenant lifecycle, tenant configuration, tenant metadata | User authentication |
| Agent Management | Agent definitions, agent versions, capabilities references | Runtime execution state |
| Workflow Management | Workflow definitions, workflow versions | Individual tool authorization |
| Execution Management | Execution records, execution lifecycle, execution metadata | Agent definitions |
| Agent Runtime | Runtime-specific execution state and runtime metadata | Enterprise connector credentials |
| Tool Management | Tool definitions and capability metadata | Connector secrets |
| Integration Management | Connector registrations, connection metadata, external identity references | Agent instructions |
| Policy & Guardrails | Policy definitions, policy versions, policy decisions | Human identity records |
| Approval Management | Human tasks, approval requests, decisions | General IAM permissions |
| Knowledge Management | Knowledge sources, ingestion metadata, retrieval indexes | Source-system authoritative content |
| Artifact Management | Artifact metadata, versions, lifecycle | Business ownership of source documents |
| Configuration & Release | Published configuration versions and release manifests | Runtime execution history |
| Audit Management | Audit events, integrity metadata | Operational metrics |
| Observability | Metrics, logs, traces and telemetry | Authoritative business transactions |
| Evaluation | Evaluation datasets, runs, scores, findings | Production agent configuration |
| Cost & FinOps | Usage events, cost records, budgets and allocations | Subscription entitlements |
| Subscription & Licensing | Plans, subscriptions, entitlements and licenses | User authorization |
| Notification | Notification records, delivery status and preferences | Approval decisions |
| Extension Management | Extension metadata, versions, installations and permissions | Extension-specific business records |
| Governance | Control registry, evidence metadata, assessments and exceptions | Original evidence source records |

### 4.2 Ownership Rule

A domain may publish an API, event, or read model exposing selected information.

It must not allow other domains to modify its entities directly.

For example:

- Cost Management owns cost records.
- Execution Management owns execution lifecycle.
- Cost Management consumes execution events to associate costs with executions.
- Cost Management does not update execution records to add cost information.

## 5. Logical Data Architecture

The platform separates data into several logical categories.

```mermaid
flowchart TB
    subgraph DOMAIN["Business Domains"]
        IAM["Identity and Access"]
        TENANT["Tenant Management"]
        AGENT["Agent Management"]
        WORKFLOW["Workflow Management"]
        EXEC["Execution Management"]
        POLICY["Policy and Guardrails"]
        INTEGRATION["Integration Management"]
        APPROVAL["Approval Management"]
        FINOPS["Cost and FinOps"]
        EVAL["Evaluation"]
        GOV["Governance and Audit"]
    end

    subgraph DATA["Data Persistence"]
        REL["Relational Metadata Store"]
        STATE["Durable Workflow State"]
        CACHE["Distributed Cache"]
        OBJECT["Object Storage"]
        VECTOR["Knowledge and Search Indexes"]
        AUDIT["Audit Store and Immutable Archive"]
        ANALYTICS["Reporting and Analytical Store"]
    end

    subgraph EXCHANGE["Data Exchange"]
        API["Domain APIs"]
        EVENTS["Event Bus"]
        OUTBOX["Transactional Outbox"]
        PROJECTIONS["Read Models and Projections"]
    end

    IAM --> REL
    TENANT --> REL
    AGENT --> REL
    WORKFLOW --> REL
    EXEC --> STATE
    POLICY --> REL
    INTEGRATION --> REL
    APPROVAL --> REL
    FINOPS --> REL
    EVAL --> REL
    GOV --> AUDIT

    DOMAIN --> API
    DOMAIN --> OUTBOX
    OUTBOX --> EVENTS
    EVENTS --> PROJECTIONS
    API --> REL

    REL --> ANALYTICS
    STATE --> ANALYTICS
    OBJECT --> ANALYTICS
    VECTOR --> ANALYTICS
```

This is a logical architecture. Multiple domains may initially share one PostgreSQL cluster while retaining separate schemas, ownership, repositories, and migration boundaries.

## 6. Systems of Record

A system of record is the authoritative source for a particular business entity.

### 6.1 Authoritative Ownership

| Entity | System of Record |
|---|---|
| User | Identity Management |
| Tenant | Tenant Management |
| Role Assignment | Identity Management |
| Agent Definition | Agent Management |
| Agent Version | Agent Management |
| Workflow Definition | Workflow Management |
| Workflow Version | Workflow Management |
| Execution | Execution Management |
| Runtime Checkpoint | Workflow Runtime Persistence |
| Tool Definition | Tool Management |
| Connector Registration | Integration Management |
| Connector Credential | Enterprise Secrets Manager |
| Policy Definition | Policy Management |
| Policy Decision | Policy Decision Records |
| Approval Decision | Approval Management |
| Artifact Metadata | Artifact Management |
| Artifact Content | Object Storage |
| Knowledge Source Metadata | Knowledge Management |
| Original Knowledge Content | Source Enterprise System |
| Usage Event | Cost Management |
| Cost Record | Cost Management |
| Subscription | Subscription Management |
| Entitlement | Subscription Management |
| Audit Event | Audit Management |
| Trace | Observability Platform |
| Evaluation Run | Evaluation Management |
| Extension Definition | Extension Management |
| Notification Delivery | Notification Management |

### 6.2 No Duplicate Authority

A domain may maintain a local projection of another domain's data.

That projection must be identified as a copy or read model, not an authoritative record.

For example, Execution Management may retain a snapshot of an agent version reference and selected configuration metadata for reproducibility.

Agent Management remains authoritative for the agent definition itself.

## 7. Database Architecture

### 7.1 Initial Deployment Model

The initial platform should use:

- PostgreSQL as the primary relational database.
- Redis for cache and transient coordination.
- Object storage for artifacts and large binary data.
- PostgreSQL vector capabilities or a dedicated search service for knowledge retrieval.
- A durable message broker for event propagation.
- An appropriate telemetry backend for metrics, logs, and traces.

### 7.2 Modular Database Ownership

At MVP, a single PostgreSQL cluster is acceptable.

However, logical ownership must be established from the beginning.

Recommended structure:

```text
PostgreSQL
├── identity
├── tenants
├── agents
├── workflows
├── executions
├── tools
├── integrations
├── policies
├── approvals
├── knowledge
├── artifacts
├── configuration
├── extensions
├── evaluation
├── finops
├── subscriptions
├── notifications
└── governance
```

Schemas are illustrative. Final schema names should follow the repository's naming conventions.

Each domain owns its migrations and persistence interfaces.

### 7.3 Database Access Rules

- A domain may write only to its owned tables.
- Cross-domain writes are prohibited.
- Cross-domain reads should use domain APIs or published read models.
- Shared database access does not imply shared ownership.
- Database credentials should be scoped where practical.
- Migration ownership must be explicit.
- Foreign keys across domain boundaries should be avoided when they create deployment coupling.

A modular monolith can use separate repositories and schema boundaries without requiring immediate microservices.

## 8. Data Exchange Patterns

Use the following patterns according to the interaction.

| Requirement | Pattern |
|---|---|
| Request an operation | Command/API |
| Retrieve current authoritative data | Domain API |
| Notify other domains of a completed fact | Domain event |
| Build reporting views | Event-driven projection |
| Access large binary content | Object storage reference |
| Access execution history | Execution API |
| Retrieve knowledge | Knowledge API |
| Perform a multi-domain business process | Workflow orchestration |
| Support analytics | Governed analytical projection |

### 8.1 Commands

A command requests that the owning domain perform an operation.

Example:

```json
{
  "command_id": "cmd-123",
  "command_type": "execution.cancel",
  "tenant_id": "tenant-123",
  "execution_id": "execution-456",
  "requested_by": "user-789",
  "reason": "User requested cancellation"
}
```

The receiving domain validates authorization and business rules.

A command is not proof that the requested action succeeded.

### 8.2 Domain Events

An event records a fact that has already occurred.

Example:

```json
{
  "event_id": "evt-123",
  "event_type": "execution.completed",
  "schema_version": "1.0",
  "tenant_id": "tenant-123",
  "execution_id": "execution-456",
  "agent_id": "agent-789",
  "occurred_at": "2026-12-19T12:00:00Z",
  "outcome": "success",
  "correlation_id": "corr-123"
}
```

Events must not be interpreted as authorization grants.

A consumer requiring a protected operation must still validate current authorization and policy.

## 9. Transactional Consistency

The platform should use local transactions within each domain.

Cross-domain business operations should use events and durable workflows rather than distributed database transactions.

### 9.1 Transactional Outbox

When a domain updates its business state and publishes an event, it should use a transactional outbox.

```mermaid
sequenceDiagram
    participant API
    participant Domain as Owning Domain
    participant DB as Domain Database
    participant Outbox
    participant Broker
    participant Consumer

    API->>Domain: Execute command
    Domain->>DB: Begin transaction
    Domain->>DB: Update business entity
    Domain->>Outbox: Insert event record
    Domain->>DB: Commit transaction

    Outbox->>Broker: Publish event
    Broker-->>Outbox: Acknowledge
    Outbox->>DB: Mark event published

    Broker->>Consumer: Deliver event
    Consumer->>Consumer: Check deduplication
    Consumer->>Consumer: Update local projection
```

The business update and outbox insertion must commit atomically.

The event publisher may publish more than once. Consumers must be idempotent.

### 9.2 Consumer Inbox

Consumers should maintain an inbox or equivalent deduplication mechanism.

A consumer should track:

- Event ID.
- Consumer identity.
- Processing status.
- Received timestamp.
- Processed timestamp.
- Failure information.

### 9.3 Event Ordering

Ordering should be guaranteed only where required.

For entities requiring ordered processing:

- Include an aggregate ID.
- Include an aggregate version or sequence number.
- Use appropriate broker partitioning.
- Detect stale or out-of-order events.
- Define replay and reconciliation behavior.

Do not assume global event ordering.

## 10. Data Consistency Model

Different domains require different consistency guarantees.

| Data | Consistency Requirement |
|---|---|
| Authentication session | Strong current validation |
| Protected tool authorization | Current policy and authorization validation |
| Tenant identity | Strong authoritative lookup |
| Agent definition publication | Immutable published version |
| Workflow execution state | Durable, ordered state transitions |
| Approval decision | Durable, authoritative decision |
| Cost attribution | Eventual consistency acceptable |
| Reporting dashboard | Eventual consistency acceptable |
| Notification delivery status | Eventual consistency acceptable |
| Search index | Eventual consistency acceptable |
| Evaluation metrics | Eventual consistency acceptable |
| Audit records | Durable and tamper-evident |

### 10.1 Security-Sensitive Data

Authorization must not rely solely on stale projections.

For example, if a user's role is revoked, a cached authorization projection must not allow protected operations to continue indefinitely.

Security-sensitive caches require:

- Short and defined lifetimes.
- Revocation propagation.
- Explicit invalidation.
- Version checks where appropriate.
- Fail-closed behavior for critical protected operations.

### 10.2 Immutable Versioned Data

Published definitions and release manifests should be immutable.

Changes create new versions.

Running executions retain references to the versions resolved at execution start.

## 11. Data Contracts and Schema Evolution

Every cross-domain API and event must have an explicit contract.

Contracts must define:

- Contract identifier.
- Version.
- Required fields.
- Optional fields.
- Data types.
- Validation rules.
- Tenant context.
- Security classification.
- Compatibility guarantees.
- Error semantics.
- Deprecation policy.

### 11.1 Compatibility

Use backward-compatible evolution wherever practical.

Examples of compatible changes:

- Adding optional fields.
- Adding new event types.
- Adding optional metadata.

Potentially breaking changes:

- Removing fields.
- Changing field types.
- Changing field meaning.
- Renaming required fields.
- Changing event semantics.

Breaking changes require a versioned migration strategy.

### 11.2 Schema Registry

A schema registry may be introduced for event and message contracts.

At MVP, versioned schemas maintained in source control may be sufficient.

A dedicated registry should be introduced when multiple independently deployed producers and consumers justify it.

## 12. Tenant Data Isolation

Every tenant-owned entity must be associated with a trusted tenant context.

Controls include:

- Tenant-scoped repositories.
- Tenant-aware API authorization.
- Database row-level security where appropriate.
- Tenant-aware cache keys.
- Tenant-aware object storage access.
- Tenant-aware event consumption.
- Tenant-scoped reporting.
- Automated cross-tenant isolation tests.

The tenant ID must be derived from trusted authentication and execution context, not accepted blindly from user input.

### 12.1 Cross-Tenant Administrative Access

Platform-wide administration must use explicit privileged authorization.

Access to tenant business data must remain separately governed.

All cross-tenant administrative access must be attributable, justified, and audited.

## 13. Data Classification

The platform should use a consistent classification model.

| Classification | Description | Examples |
|---|---|---|
| PUBLIC | Approved for public disclosure | Public documentation |
| INTERNAL | Internal operational information | Non-sensitive configuration |
| CONFIDENTIAL | Business-sensitive information | Customer project metadata |
| RESTRICTED | Highly sensitive information | Credentials, sensitive personal data, security investigation material |

Classification must influence:

- Storage.
- Encryption.
- Access.
- Retention.
- Logging.
- Retrieval.
- LLM provider routing.
- Data export.
- Backup.
- Deletion.

The classification of derived data must not be lower than required by its source content unless an approved declassification process exists.

## 14. Data Lifecycle and Deletion

Data lifecycle must be coordinated with the Privacy and Data Protection and Backup, Retention and Archival architectures.

Deletion may involve:

- Primary relational records.
- Object storage.
- Search and vector indexes.
- Redis caches.
- Analytical projections.
- Audit records.
- Evaluation datasets.
- Traces and logs.
- External providers.
- Backups and archives.

The owning domain initiates and coordinates deletion of its authoritative data.

Consumers must process deletion or tombstone events for derived data under their ownership.

Legal holds and mandatory retention obligations must be respected.

A restored backup must not resurrect data whose deletion was completed after the backup snapshot. Deletion tombstones and reconciliation procedures must address this.

## 15. Data Lineage and Provenance

The platform must maintain provenance for important generated and derived data.

Examples:

- Artifact generated by an execution.
- Evaluation result derived from a trace.
- Cost record derived from usage events.
- Knowledge chunk derived from a document version.
- Governance evidence derived from an approval event.

Lineage metadata should include:

- Source entity.
- Source version.
- Source domain.
- Transformation.
- Processing version.
- Timestamp.
- Tenant.
- Execution or workflow reference.
- Integrity checksum where appropriate.

This allows users and administrators to understand where a result originated and whether it is stale.

## 16. Read Models and Reporting Architecture

Cross-domain reporting should use purpose-built read models.

The reporting layer may consume domain events and maintain denormalized projections.

Examples:

- Execution dashboard.
- Agent performance dashboard.
- Tenant usage dashboard.
- Cost allocation report.
- Governance dashboard.
- Security activity dashboard.

Read models must be:

- Rebuildable where source data remains available.
- Versioned.
- Tenant-aware.
- Authorized.
- Clearly identified as derived.
- Monitored for processing lag.

The reporting layer must not directly update domain-owned entities.

## 17. Data Quality and Reconciliation

Domains must validate their own data.

Cross-domain consumers should validate incoming events and record processing failures.

The platform should support reconciliation for critical relationships.

Examples:

- Execution records versus completed workflow events.
- Usage events versus calculated cost records.
- Approval decisions versus protected tool operations.
- Artifact metadata versus object storage content.
- Published release manifests versus deployed configuration.
- Subscription entitlements versus effective platform capabilities.

Reconciliation must identify:

- Missing records.
- Duplicate records.
- Stale projections.
- Invalid references.
- Inconsistent state.
- Unprocessed events.

Critical discrepancies must trigger investigation rather than silent correction.

## 18. Data Security

Data security must be enforced at multiple layers.

### 18.1 Access Control

- Domain-level service identities.
- Tenant-scoped authorization.
- Resource-level authorization.
- Least-privilege database access.
- Controlled administrative access.

### 18.2 Encryption

- TLS for data in transit.
- Encryption at rest.
- Managed encryption keys.
- Controlled key rotation.
- Separate secrets management.

### 18.3 Sensitive Data Handling

- Data minimization.
- Redaction.
- Classification-aware retrieval.
- Restricted trace capture.
- Safe error messages.
- Secure export.
- Retention enforcement.

### 18.4 Untrusted Data

Data imported from enterprise systems, agents, plugins, or external APIs must be validated.

Retrieved or imported content must not be treated as trusted platform instructions.

## 19. Performance and Scalability

The data architecture must support independent scaling of:

- API workloads.
- Workflow persistence.
- Agent execution.
- Event processing.
- Knowledge retrieval.
- Artifact storage.
- Audit ingestion.
- Analytical reporting.

Potential optimizations:

- Connection pooling.
- Appropriate indexes.
- Partitioning high-volume tables.
- Read replicas for suitable read workloads.
- Asynchronous projections.
- Object storage for large payloads.
- Cache for suitable non-sensitive data.
- Separate analytical workloads from transactional databases.

Optimization must be based on measured workload behavior.

## 20. Frontend Architecture

The frontend should consume domain APIs and purpose-built read models.

It must not connect directly to PostgreSQL, Redis, object storage internals, or message brokers.

Relevant modules:

### Data Administration

- Data inventory.
- Domain ownership.
- Data classification.
- Retention policy visibility.
- Data quality indicators.

### Execution and Operational Views

- Execution status.
- Workflow history.
- Agent and configuration references.
- Correlated usage and cost.

### Governance and Privacy

- Data access history.
- Data export requests.
- Retention status.
- Deletion status.
- Evidence lineage.

### Reporting

- Domain-specific dashboards.
- Cross-domain reports.
- Data freshness.
- Projection processing status.

## 21. API and Event Design Standards

### 21.1 API Standards

Every API should define:

- Owning domain.
- Resource ownership.
- Authentication requirements.
- Authorization requirements.
- Tenant scope.
- Request and response schema.
- Idempotency behavior.
- Error contract.
- Pagination.
- Versioning.

### 21.2 Event Standards

Every event should define:

- Event ID.
- Event type.
- Schema version.
- Aggregate ID.
- Aggregate version where required.
- Tenant ID.
- Occurrence timestamp.
- Producer domain.
- Correlation ID.
- Causation ID where applicable.
- Payload classification.

Events should contain only the data required by consumers.

Avoid putting sensitive documents, full prompts, credentials, or large artifacts directly in event payloads.

Use authorized references to retrieve such content.

## 22. Backend Module Structure

```text
backend/src/agent_harness/
├── shared/
│   ├── contracts/
│   ├── events/
│   ├── identifiers/
│   ├── tenant_context/
│   ├── data_classification/
│   └── errors/
│
├── identity/
├── tenants/
├── agents/
├── workflows/
├── executions/
├── tools/
├── integrations/
├── policies/
├── approvals/
├── knowledge/
├── artifacts/
├── configuration/
├── extensions/
├── evaluation/
├── finops/
├── subscriptions/
├── notifications/
├── governance/
│
└── infrastructure/
    ├── database/
    ├── messaging/
    ├── object_storage/
    ├── cache/
    └── migrations/
```

The shared module should contain stable technical contracts and primitives, not a general-purpose dumping ground for business logic.

## 23. Testing Strategy

### Domain Ownership Tests

- Domains cannot write to another domain's tables.
- Domain repositories enforce ownership.
- Business invariants remain within the owning domain.

### Contract Tests

- API compatibility.
- Event schema compatibility.
- Producer-consumer compatibility.
- Invalid event rejection.
- Version migration.

### Consistency Tests

- Outbox durability.
- Consumer idempotency.
- Event replay.
- Out-of-order delivery.
- Projection rebuilding.
- Reconciliation.

### Security Tests

- Cross-tenant isolation.
- Unauthorized cross-domain access.
- Stale authorization projections.
- Data classification enforcement.
- Sensitive data leakage.
- Deletion propagation.

### Performance Tests

- High-volume event ingestion.
- Database contention.
- Projection lag.
- Audit ingestion load.
- Large artifact handling.
- Concurrent execution persistence.

## 24. Requirements

| ID | Requirement | Priority |
|---|---|---|
| DAT-001 | Define authoritative ownership for every business entity. | Must |
| DAT-002 | Assign every domain explicit data ownership. | Must |
| DAT-003 | Prevent cross-domain direct database writes. | Must |
| DAT-004 | Provide domain APIs for authoritative data access. | Must |
| DAT-005 | Support versioned API and event contracts. | Must |
| DAT-006 | Support transactional outbox publishing. | Must |
| DAT-007 | Support idempotent event consumers. | Must |
| DAT-008 | Support event ordering where required. | Must |
| DAT-009 | Define consistency requirements by data category. | Must |
| DAT-010 | Enforce current authorization for protected operations. | Must |
| DAT-011 | Enforce tenant isolation across all data stores. | Must |
| DAT-012 | Classify platform and customer data. | Must |
| DAT-013 | Apply classification-aware data handling. | Must |
| DAT-014 | Separate metadata from large binary content. | Must |
| DAT-015 | Maintain data lineage for important derived records. | Should |
| DAT-016 | Support deletion propagation to derived data. | Must |
| DAT-017 | Support data retention and legal holds. | Must |
| DAT-018 | Support governed cross-domain reporting. | Must |
| DAT-019 | Identify derived data and read models. | Must |
| DAT-020 | Support projection rebuilding and reconciliation. | Must |
| DAT-021 | Monitor event processing and projection lag. | Must |
| DAT-022 | Support secure data export. | Must |
| DAT-023 | Audit sensitive data access. | Must |
| DAT-024 | Prevent unrestricted shared database access. | Must |
| DAT-025 | Support domain-owned database migrations. | Must |
| DAT-026 | Support schema compatibility validation. | Must |
| DAT-027 | Support data quality checks. | Should |
| DAT-028 | Protect sensitive information in events and logs. | Must |
| DAT-029 | Support scalable data storage and retrieval. | Must |
| DAT-030 | Provide automated data architecture boundary tests. | Should |

## 25. Implementation Roadmap

### Phase 1 — Establish Ownership

- Finalize domain ownership matrix.
- Identify authoritative entities.
- Define database schema boundaries.
- Establish domain repository conventions.
- Define shared identifiers and tenant context.

### Phase 2 — Establish Data Contracts

- Define API conventions.
- Define event envelope.
- Version event schemas.
- Establish transactional outbox.
- Establish consumer idempotency.

### Phase 3 — Establish Security and Governance

- Implement tenant-aware repositories.
- Define data classification.
- Enforce access boundaries.
- Implement retention and deletion propagation.
- Add audit coverage.

### Phase 4 — Establish Read Models

- Implement execution and operational projections.
- Add FinOps projections.
- Add governance reporting projections.
- Add data freshness indicators.

### Phase 5 — Advanced Data Architecture

- Introduce schema registry if justified.
- Evaluate analytical storage.
- Add advanced lineage.
- Introduce independent domain databases only when operationally justified.
- Add automated reconciliation and data quality monitoring.

## 26. Definition of Done

The initial data architecture is ready when:

- Every business entity has an owning domain.
- Authoritative systems of record are documented.
- Database schema ownership is established.
- Cross-domain writes are prohibited.
- Domain APIs and events have versioned contracts.
- Outbox publishing is reliable.
- Event consumers are idempotent.
- Tenant isolation is tested.
- Security-sensitive decisions use authoritative data.
- Retention and deletion responsibilities are assigned.
- Read models are clearly identified as derived.
- Important data lineage is available.
- Critical data discrepancies can be detected.
- Database migrations follow domain ownership rules.

## 27. Open Decisions

| Decision | Status |
|---|---|
| Initial PostgreSQL schema layout | To finalize |
| Shared versus separate database credentials | Security decision |
| Event broker selection | Infrastructure decision |
| Schema registry requirement | Revisit as scale grows |
| Analytical database | Future decision |
| Cross-domain read model strategy | Per-domain decision |
| Database partitioning | Workload-dependent |
| Tenant row-level security | Security decision |
| Data classification taxonomy | Governance decision |
| Data residency topology | Customer and deployment decision |
| Event retention periods | Governance decision |
| Domain extraction into services | Scale-dependent |

---

## 28. Architecture Decision

The Agent Harness will adopt domain-owned data architecture.

Each domain will own its authoritative entities, persistence rules, validation, and lifecycle. Cross-domain communication will use explicit APIs, commands, domain events, and governed read models.

The initial implementation may use a shared PostgreSQL cluster with logical schema and repository boundaries. Independent databases will be introduced only when justified by scale, security, deployment independence, or operational requirements.

The platform will use transactional outbox publishing, idempotent event consumption, tenant-aware persistence, versioned contracts, and explicit consistency models.

**The goal is to preserve domain independence and data integrity without introducing premature distributed-system complexity.**
