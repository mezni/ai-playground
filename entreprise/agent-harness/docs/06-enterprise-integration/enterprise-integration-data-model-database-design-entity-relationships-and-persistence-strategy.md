# INT-012 — Enterprise Integration Data Model, Database Design, Entity Relationships & Persistence Strategy

## 1. Document Control

| Attribute | Value |
|---|---|
| Document ID | INT-012 |
| Domain | Enterprise Integration Layer |
| Document type | Data Architecture & Database Design |
| Status | Proposed — Architecture Baseline |
| Priority | Critical |
| Primary database | PostgreSQL |
| Persistence approach | Relational-first, modular domain schemas |
| Related documents | INT-001 through INT-011 |
| Owner | Platform Architecture |
| Reviewers | Backend, Security, Data Architecture, Platform Operations |

---

## 2. Purpose

This document defines the logical and physical persistence architecture for the Enterprise Integration Layer.

The objectives are to:

- Establish a consistent data model for connectors, MCP servers, tools, configurations, permissions, and executions.
- Define relationships between integration entities.
- Establish tenant isolation at the data model and database levels.
- Ensure integration execution state is durable and recoverable.
- Prevent credentials and secrets from being stored in application tables.
- Support connector versioning, certification, lifecycle governance, and change control.
- Enable operational observability, auditability, and FinOps integration.
- Define database constraints, indexes, retention, and migration strategies.
- Provide a foundation for implementation and automated database migrations.

The data model must support both shared enterprise integrations and tenant-specific integration configurations without compromising isolation.

## 3. Scope

### 3.1 In scope

The model covers:

1. Connector registry and connector versions.
2. Connector capabilities and tool definitions.
3. Connector dependencies and deployment registrations.
4. MCP servers, versions, registrations, and discovered tools.
5. Tenant-specific connector configurations.
6. Authentication profiles and credential references.
7. Connector and tool permissions.
8. Approval records and policy references.
9. Integration executions and tool invocations.
10. Execution attempts and operation events.
11. Idempotency and external operation reconciliation.
12. Health checks and connector certification.
13. Lifecycle transitions and change requests.
14. Deprecation and retirement records.
15. Artifact references and external system references.
16. Audit, trace, and usage references.

### 3.2 Out of scope

The following systems retain ownership of their authoritative data:

| Domain | Authoritative owner | Integration Layer responsibility |
|---|---|---|
| Human and workload identities | IAM | Store identity references |
| Authorization policies | Policy service | Store policy references and decisions needed for operation history |
| Secret values | Enterprise secrets manager | Store secret references only |
| Audit records | Audit service | Publish audit events and retain correlation references |
| Distributed traces | Observability platform | Store trace identifiers |
| Metrics and logs | Observability platform | Emit telemetry |
| Cost calculation and allocation | FinOps service | Publish usage and cost attribution references |
| Large execution artifacts | Object storage | Store object references and metadata |

The Integration Layer must not become a second source of truth for these domains.

---

## 4. Architectural Decisions

### 4.1 PostgreSQL-first persistence

PostgreSQL is the authoritative database for integration metadata and durable operation state.

Reasons:

- Strong transactional consistency.
- Foreign keys and relational integrity.
- JSONB support for provider-specific metadata.
- Row-level security for tenant isolation.
- Mature indexing and partitioning capabilities.
- Support for concurrent workers and optimistic concurrency.
- Compatibility with asynchronous Python services.

The platform should begin with one PostgreSQL deployment and logically separated schemas.

Physical database separation can be introduced later if security, scale, or organizational requirements justify it.

### 4.2 Persistence technology responsibilities

| Technology | Responsibility | Must not be used as |
|---|---|---|
| PostgreSQL | Durable integration state and metadata | Temporary cache |
| Redis | Cache, short-lived coordination, rate-limit state | Authoritative operation history |
| Message broker | Asynchronous command and event delivery | Durable business database |
| Object storage | Large payloads, exports, attachments, artifacts | Relational metadata store |
| Secrets manager | Credential and secret storage | General integration metadata database |
| Observability platform | Traces, metrics, logs | Business transaction database |

### 4.3 Initial deployment model

Use modular schemas inside PostgreSQL:

```text
PostgreSQL
│
├── integration_registry
│   ├── connectors
│   ├── connector_versions
│   ├── capabilities
│   └── mcp_servers
│
├── integration_tenant
│   ├── tenant_configurations
│   ├── authentication_profiles
│   └── grants
│
├── integration_execution
│   ├── executions
│   ├── invocations
│   ├── attempts
│   ├── idempotency
│   └── operation_events
│
├── integration_governance
│   ├── approvals
│   ├── certifications
│   ├── lifecycle_transitions
│   └── change_requests
│
└── integration_operations
    ├── health_checks
    ├── reconciliation_records
    └── external_references
```

These schemas are logical boundaries, not a commitment to separate microservices.

---

## 5. Data Ownership and Boundaries

The Integration Layer owns:

- Connector metadata and released connector versions.
- Connector capability definitions.
- MCP registration metadata and approved tool snapshots.
- Tenant integration configurations.
- Credential references.
- Integration-specific grants and configuration references.
- Integration execution and operation state.
- Idempotency records.
- Connector health and certification results.
- Integration lifecycle and change history.

It does not own the underlying secret values, identity records, authoritative policies, or telemetry.

### 5.1 Reference-based ownership

For example, an authentication profile may contain:

```json
{
  "authentication_type": "oauth2",
  "credential_reference": "vault://tenant-a/integrations/github/oauth",
  "identity_provider_reference": "iam-client-123"
}
```

The values are references, not credentials.

The Integration Layer must never persist:

- OAuth access tokens.
- OAuth refresh tokens.
- API keys.
- Client secrets.
- Passwords.
- Private keys.
- Session cookies.

---

## 6. Logical Domain Model

### 6.1 Connector registry

A connector represents a reusable integration capability.

Examples:

- GitHub connector.
- GitLab connector.
- Jira connector.
- PostgreSQL connector.
- Azure connector.
- SharePoint connector.

A connector is a logical product. Its versions are immutable releases.

**Connector**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| connector_key | VARCHAR | Stable unique identifier |
| name | VARCHAR | Display name |
| description | TEXT | Connector purpose |
| category | VARCHAR | Integration category |
| ownership_scope | VARCHAR | GLOBAL or TENANT |
| owner_team | VARCHAR | Responsible team |
| lifecycle_status | VARCHAR | Current lifecycle status |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |
| created_by | UUID | Creator reference |

**ConnectorVersion**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| connector_id | UUID | Connector reference |
| version | VARCHAR | Semantic version |
| package_digest | VARCHAR | Immutable package digest |
| manifest | JSONB | Validated connector manifest |
| configuration_schema | JSONB | Configuration contract |
| input_schema | JSONB | Input contract |
| output_schema | JSONB | Output contract |
| release_status | VARCHAR | Release status |
| released_at | TIMESTAMPTZ | Release time |
| created_at | TIMESTAMPTZ | Creation time |

Connector versions must be immutable after release.

A change to executable code, configuration contract, security behavior, or exposed capabilities must produce a new version.

### 6.2 Connector capabilities and tool definitions

A connector can expose multiple capabilities.

Examples:

- `repository.read`
- `repository.create_branch`
- `pull_request.create`
- `pull_request.comment`
- `database.query`
- `database.execute`

**ConnectorCapability**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| connector_version_id | UUID | Connector version |
| capability_key | VARCHAR | Stable capability identifier |
| name | VARCHAR | Display name |
| description | TEXT | Capability description |
| operation_type | VARCHAR | READ, WRITE, ADMIN |
| risk_level | VARCHAR | LOW, MEDIUM, HIGH, CRITICAL |
| input_schema | JSONB | JSON Schema |
| output_schema | JSONB | JSON Schema |
| timeout_seconds | INTEGER | Maximum operation duration |
| idempotency_supported | BOOLEAN | Whether operation supports idempotency |
| requires_approval | BOOLEAN | Whether approval is mandatory |
| enabled | BOOLEAN | Capability availability |

Constraints:

- A capability key must be unique within a connector version.
- Capability definitions must be validated against their JSON Schema.
- A released connector version cannot have its capabilities silently modified.
- Risk level must be explicitly defined.

### 6.3 MCP server registry

MCP servers expose tools and other MCP capabilities.

The platform must distinguish between:

- MCP server identity and registration.
- MCP server version or deployment revision.
- Discovered tool metadata.
- Approved tool snapshot.
- Runtime availability.

**MCPServer**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| server_key | VARCHAR | Stable identifier |
| name | VARCHAR | Server name |
| description | TEXT | Description |
| ownership_scope | VARCHAR | GLOBAL or TENANT |
| transport_type | VARCHAR | Supported MCP transport |
| owner_team | VARCHAR | Responsible team |
| lifecycle_status | VARCHAR | Lifecycle status |
| created_at | TIMESTAMPTZ | Creation time |

**MCPServerRegistration**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| mcp_server_id | UUID | Server reference |
| tenant_id | UUID | Tenant reference, when tenant-scoped |
| endpoint_reference | TEXT | Approved endpoint reference |
| deployment_environment | VARCHAR | Environment |
| registration_status | VARCHAR | Registration status |
| configuration | JSONB | Validated non-secret settings |
| registered_at | TIMESTAMPTZ | Registration time |

**MCPToolSnapshot**

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| registration_id | UUID | Registration reference |
| tool_name | VARCHAR | MCP tool name |
| description | TEXT | Tool description |
| input_schema | JSONB | Tool input schema |
| output_schema | JSONB | Output schema, if available |
| schema_digest | VARCHAR | Schema fingerprint |
| approval_status | VARCHAR | Approval status |
| discovered_at | TIMESTAMPTZ | Discovery timestamp |
| approved_at | TIMESTAMPTZ | Approval timestamp |

MCP tool discovery must not automatically authorize execution.

A tool whose schema or security-relevant metadata changes must be re-evaluated before the new snapshot becomes executable.

---

## 7. Tenant Configuration and Authentication Model

### 7.1 TenantConnectorConfiguration

This entity represents a tenant's configured use of a connector.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant reference |
| connector_id | UUID | Connector reference |
| connector_version_id | UUID | Pinned connector version |
| configuration_name | VARCHAR | Tenant-defined name |
| environment | VARCHAR | DEV, TEST, STAGING, PROD |
| configuration | JSONB | Validated non-secret settings |
| status | VARCHAR | ENABLED, DISABLED, SUSPENDED |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |
| created_by | UUID | Actor reference |

Constraints:

- Tenant configuration must reference an approved connector version.
- Tenant configuration must not reference a version from another connector.
- Production configuration changes require the appropriate authorization.
- Environment-specific configurations must remain isolated.

### 7.2 AuthenticationProfile

An authentication profile defines how a connector obtains an authorized identity.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant reference |
| configuration_id | UUID | Connector configuration |
| authentication_type | VARCHAR | OAUTH2, API_KEY_REFERENCE, WORKLOAD_IDENTITY |
| credential_reference | TEXT | Secrets manager reference |
| identity_reference | VARCHAR | IAM identity reference |
| status | VARCHAR | ACTIVE, EXPIRED, REVOKED |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |

Do not store actual credentials in this table.

Credential references must be protected because they can reveal internal infrastructure naming or resource identifiers.

### 7.3 Connector dependencies

Connectors may depend on:

- Authentication profiles.
- Network routes.
- MCP registrations.
- External services.
- Other connectors.

Represent dependencies explicitly when they affect lifecycle, certification, or deployment.

Do not hide important dependency relationships inside arbitrary JSON configuration.

---

## 8. Authorization and Approval Model

Authorization decisions must be evaluated at execution time.

The Integration Layer stores the integration-specific authorization relationships and references to authoritative policy decisions.

### 8.1 ConnectorGrant

Defines whether a tenant, user, workload, or agent is allowed to use a connector.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| subject_type | VARCHAR | USER, AGENT, WORKLOAD |
| subject_id | UUID | Subject reference |
| connector_configuration_id | UUID | Configuration reference |
| permission_scope | JSONB | Approved permission scope |
| status | VARCHAR | ACTIVE, REVOKED, EXPIRED |
| expires_at | TIMESTAMPTZ | Optional expiry |
| created_at | TIMESTAMPTZ | Creation time |

### 8.2 ToolGrant

Defines access to a specific capability or MCP tool.

The grant must identify:

- Tenant.
- Subject.
- Connector configuration or MCP registration.
- Capability or tool.
- Permitted operation scope.
- Validity period.
- Granting actor.
- Revocation state.

A tool grant must not bypass the central policy enforcement mechanism.

### 8.3 Approval

Approval records must bind a human decision to a specific operation or change.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| approval_type | VARCHAR | EXECUTION, CONFIGURATION, RELEASE |
| resource_type | VARCHAR | Resource type |
| resource_id | UUID | Resource reference |
| operation_digest | VARCHAR | Digest of approved operation |
| approver_id | UUID | Human identity reference |
| decision | VARCHAR | APPROVED, REJECTED |
| reason | TEXT | Decision explanation |
| approved_at | TIMESTAMPTZ | Decision timestamp |
| expires_at | TIMESTAMPTZ | Expiry |
| status | VARCHAR | Current approval state |

Approval must be invalidated when the approved operation changes materially.

For example, an approval for a Git operation must not remain valid if the target repository, branch, commit, or operation parameters change.

---

## 9. Execution Persistence Model

Execution persistence is critical because connector operations can have external side effects.

### 9.1 IntegrationExecution

Represents a logical integration execution request.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| execution_reference | VARCHAR | External execution reference |
| subject_type | VARCHAR | USER, AGENT, WORKFLOW |
| subject_id | UUID | Initiating subject |
| connector_configuration_id | UUID | Connector configuration |
| status | VARCHAR | Execution status |
| correlation_id | UUID | Correlation identifier |
| trace_id | VARCHAR | Observability trace reference |
| requested_at | TIMESTAMPTZ | Request time |
| started_at | TIMESTAMPTZ | Start time |
| completed_at | TIMESTAMPTZ | Completion time |
| error_code | VARCHAR | Standardized error |
| error_summary | TEXT | Sanitized error summary |
| version | INTEGER | Optimistic concurrency version |

### 9.2 ToolInvocation

Represents an individual tool operation within an integration execution.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| execution_id | UUID | Parent execution |
| capability_id | UUID | Connector capability reference |
| mcp_tool_snapshot_id | UUID | MCP tool reference, if applicable |
| operation_name | VARCHAR | Operation identifier |
| request_digest | VARCHAR | Validated request digest |
| request_reference | TEXT | Optional object storage reference |
| response_reference | TEXT | Optional object storage reference |
| status | VARCHAR | Invocation status |
| idempotency_key | VARCHAR | Idempotency identifier |
| requested_at | TIMESTAMPTZ | Request time |
| completed_at | TIMESTAMPTZ | Completion time |

Sensitive arguments and responses must not be stored unredacted in ordinary database columns.

Large payloads should be stored in encrypted object storage, with references and classification metadata stored in PostgreSQL.

### 9.3 ExecutionAttempt

An invocation can have multiple attempts.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| invocation_id | UUID | Invocation reference |
| attempt_number | INTEGER | Attempt number |
| worker_id | VARCHAR | Worker reference |
| started_at | TIMESTAMPTZ | Start |
| completed_at | TIMESTAMPTZ | Completion |
| status | VARCHAR | Attempt status |
| error_code | VARCHAR | Failure classification |
| retry_reason | TEXT | Retry explanation |
| external_request_id | VARCHAR | Provider request reference |

Attempts must be retained separately from the logical invocation to preserve the history of retries and recovery.

### 9.4 IdempotencyRecord

Protects against duplicate external operations caused by retries, worker crashes, or message redelivery.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| idempotency_key | VARCHAR | Client or platform key |
| operation_digest | VARCHAR | Operation fingerprint |
| invocation_id | UUID | Invocation reference |
| status | VARCHAR | IN_PROGRESS, COMPLETED, UNKNOWN, FAILED |
| response_reference | TEXT | Stored result reference |
| expires_at | TIMESTAMPTZ | Retention boundary |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |

Unique constraint:

```text
UNIQUE (tenant_id, idempotency_key)
```

The same idempotency key must not be reused with a different operation digest.

### 9.5 ReconciliationRecord

A remote operation may have succeeded even if the worker timed out or crashed before receiving the response.

The reconciliation record tracks unresolved outcomes.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| invocation_id | UUID | Invocation |
| external_request_id | VARCHAR | External request reference |
| reconciliation_status | VARCHAR | PENDING, CONFIRMED, FAILED, MANUAL_REVIEW |
| last_checked_at | TIMESTAMPTZ | Last check |
| resolution_reference | TEXT | Evidence or external reference |
| resolved_at | TIMESTAMPTZ | Resolution time |

**Critical rule:** A timeout does not prove that an external operation failed. Non-idempotent operations must not be blindly replayed.

---

## 10. Lifecycle and Governance Persistence

The data model must preserve the history of governance decisions.

### 10.1 Certification

A certification record captures the result of connector validation.

It should include:

- Connector version.
- Certification profile.
- Test suite version.
- Execution environment.
- Result.
- Findings.
- Reviewer references.
- Certification timestamp.
- Expiry or reassessment date.

Certification results must reference immutable connector versions.

### 10.2 LifecycleTransition

Stores each lifecycle transition.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| resource_type | VARCHAR | CONNECTOR, MCP_SERVER, VERSION |
| resource_id | UUID | Resource reference |
| previous_state | VARCHAR | Previous state |
| new_state | VARCHAR | New state |
| actor_id | UUID | Actor reference |
| reason | TEXT | Transition reason |
| approval_id | UUID | Optional approval |
| occurred_at | TIMESTAMPTZ | Transition timestamp |

Lifecycle history should be append-only for application roles.

### 10.3 ChangeRequest

A change request must capture:

- Target resource.
- Requested change.
- Change classification.
- Risk assessment.
- Proposed version or configuration.
- Evidence and test references.
- Required approvals.
- Decision.
- Implementation status.
- Rollback plan.

### 10.4 Deprecation

Deprecation records should include:

- Deprecated connector version or capability.
- Announcement date.
- Effective date.
- Retirement date.
- Replacement reference.
- Migration instructions.
- Affected tenant configurations.
- Exception approvals.

Do not delete connector versions that are still referenced by historical executions.

---

## 11. Operational Data Model

### 11.1 ConnectorHealth

Stores the latest health state and optional historical health records.

Recommended attributes:

- Connector or registration reference.
- Tenant reference where applicable.
- Environment.
- Health status.
- Check type.
- Last successful check.
- Last failed check.
- Failure reason.
- Check timestamp.
- Next scheduled check.

High-volume health history can be partitioned or moved to the observability platform. PostgreSQL should retain the current operational state and relevant governance evidence.

### 11.2 ArtifactReference

Stores metadata about objects held in object storage.

| Field | Type | Description |
|---|---|---|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant |
| owner_type | VARCHAR | EXECUTION, INVOCATION, CERTIFICATION |
| owner_id | UUID | Owner reference |
| storage_reference | TEXT | Object storage key |
| media_type | VARCHAR | MIME type |
| classification | VARCHAR | Data classification |
| size_bytes | BIGINT | Object size |
| checksum | VARCHAR | Integrity checksum |
| created_at | TIMESTAMPTZ | Creation time |
| expires_at | TIMESTAMPTZ | Retention boundary |

Do not expose raw object storage credentials or unrestricted object URLs.

### 11.3 AuditEventReference

Stores correlation metadata only:

- Audit event identifier.
- Tenant identifier.
- Related resource type and identifier.
- Event timestamp.
- Correlation identifier.
- Audit service reference.

The authoritative audit record remains in the audit service.

### 11.4 UsageReference

The Integration Layer emits usage events for FinOps attribution.

Examples:

- Connector invocation.
- External API call.
- Data transfer.
- Execution duration.
- Retry count.
- Connector runtime consumption.

Usage events should include tenant, project, workflow, agent, execution, connector, and capability references where available.

The Integration Layer must not independently become the authoritative cost calculator.

---

## 12. Entity Relationship Diagram

### 12.1 Registry and tenant configuration

```mermaid
erDiagram
    CONNECTOR ||--o{ CONNECTOR_VERSION : has
    CONNECTOR_VERSION ||--o{ CONNECTOR_CAPABILITY : exposes
    CONNECTOR_VERSION ||--o{ CONNECTOR_DEPENDENCY : depends_on

    CONNECTOR ||--o{ TENANT_CONNECTOR_CONFIGURATION : configured_as
    CONNECTOR_VERSION ||--o{ TENANT_CONNECTOR_CONFIGURATION : pins
    TENANT_CONNECTOR_CONFIGURATION ||--o{ AUTHENTICATION_PROFILE : uses
    TENANT_CONNECTOR_CONFIGURATION ||--o{ CONNECTOR_GRANT : receives
    CONNECTOR_CAPABILITY ||--o{ TOOL_GRANT : authorized_by

    MCP_SERVER ||--o{ MCP_SERVER_REGISTRATION : registered_as
    MCP_SERVER_REGISTRATION ||--o{ MCP_TOOL_SNAPSHOT : discovers
    MCP_SERVER_REGISTRATION ||--o{ TOOL_GRANT : receives

    CONNECTOR {
        uuid id PK
        string connector_key UK
        string name
        string ownership_scope
        string lifecycle_status
    }

    CONNECTOR_VERSION {
        uuid id PK
        uuid connector_id FK
        string version
        string package_digest
        jsonb manifest
    }

    CONNECTOR_CAPABILITY {
        uuid id PK
        uuid connector_version_id FK
        string capability_key
        string operation_type
        string risk_level
    }

    TENANT_CONNECTOR_CONFIGURATION {
        uuid id PK
        uuid tenant_id
        uuid connector_id FK
        uuid connector_version_id FK
        string environment
        string status
    }

    AUTHENTICATION_PROFILE {
        uuid id PK
        uuid tenant_id
        uuid configuration_id FK
        string authentication_type
        string credential_reference
    }

    MCP_SERVER {
        uuid id PK
        string server_key UK
        string name
        string lifecycle_status
    }

    MCP_SERVER_REGISTRATION {
        uuid id PK
        uuid mcp_server_id FK
        uuid tenant_id
        string endpoint_reference
        string registration_status
    }

    MCP_TOOL_SNAPSHOT {
        uuid id PK
        uuid registration_id FK
        string tool_name
        string schema_digest
        string approval_status
    }
```

### 12.2 Execution and governance

```mermaid
erDiagram
    TENANT_CONNECTOR_CONFIGURATION ||--o{ INTEGRATION_EXECUTION : receives
    INTEGRATION_EXECUTION ||--o{ TOOL_INVOCATION : contains
    TOOL_INVOCATION ||--o{ EXECUTION_ATTEMPT : attempts
    TOOL_INVOCATION ||--o{ RECONCILIATION_RECORD : reconciles
    TOOL_INVOCATION ||--o| IDEMPOTENCY_RECORD : protects

    INTEGRATION_EXECUTION ||--o{ ARTIFACT_REFERENCE : produces
    TOOL_INVOCATION ||--o{ ARTIFACT_REFERENCE : references

    CONNECTOR_VERSION ||--o{ CERTIFICATION : certified_by
    CONNECTOR ||--o{ LIFECYCLE_TRANSITION : changes
    CONNECTOR_VERSION ||--o{ LIFECYCLE_TRANSITION : changes
    CONNECTOR ||--o{ CHANGE_REQUEST : changed_by

    INTEGRATION_EXECUTION {
        uuid id PK
        uuid tenant_id
        uuid configuration_id FK
        string status
        string correlation_id
        string trace_id
    }

    TOOL_INVOCATION {
        uuid id PK
        uuid tenant_id
        uuid execution_id FK
        uuid capability_id FK
        string operation_name
        string status
        string request_digest
    }

    EXECUTION_ATTEMPT {
        uuid id PK
        uuid tenant_id
        uuid invocation_id FK
        integer attempt_number
        string status
    }

    IDEMPOTENCY_RECORD {
        uuid id PK
        uuid tenant_id
        string idempotency_key
        string operation_digest
        string status
    }

    RECONCILIATION_RECORD {
        uuid id PK
        uuid tenant_id
        uuid invocation_id FK
        string reconciliation_status
    }

    CERTIFICATION {
        uuid id PK
        uuid connector_version_id FK
        string result
        string test_suite_version
    }

    CHANGE_REQUEST {
        uuid id PK
        uuid connector_id FK
        string change_type
        string status
    }

    LIFECYCLE_TRANSITION {
        uuid id PK
        uuid resource_id
        string previous_state
        string new_state
    }

    ARTIFACT_REFERENCE {
        uuid id PK
        uuid tenant_id
        string storage_reference
        string classification
    }
```

These diagrams describe logical relationships. The implementation must define exact foreign keys and tenant-aware constraints.

---

## 13. Multi-Tenant Data Isolation

Tenant isolation is a mandatory database design property.

### 13.1 Tenant ownership

Every tenant-owned record must have a `tenant_id`.

Examples:

- Tenant connector configurations.
- Authentication profiles.
- Grants.
- Registrations.
- Executions.
- Invocations.
- Idempotency records.
- Reconciliation records.
- Artifacts.

Global connector definitions may be shared, but tenant configuration and execution data must remain tenant-scoped.

### 13.2 Row-level security

Use PostgreSQL Row-Level Security for tenant-owned tables.

Example:

```sql
ALTER TABLE integration_execution.executions
ENABLE ROW LEVEL SECURITY;

ALTER TABLE integration_execution.executions
FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy
ON integration_execution.executions
USING (
    tenant_id = current_setting('app.tenant_id', true)::uuid
)
WITH CHECK (
    tenant_id = current_setting('app.tenant_id', true)::uuid
);
```

The application must set tenant context from a trusted authenticated request context.

It must never accept arbitrary tenant context from untrusted request payloads.

Use transaction-scoped context:

```sql
BEGIN;

SELECT set_config('app.tenant_id', :tenant_id, true);

-- Tenant-scoped queries.

COMMIT;
```

Connection pooling must not allow tenant context to leak between requests.

### 13.3 Tenant-aware foreign keys

Where both parent and child are tenant-owned, enforce tenant consistency through composite keys.

For example:

```sql
ALTER TABLE integration_execution.executions
ADD CONSTRAINT uq_execution_tenant_id
UNIQUE (tenant_id, id);

ALTER TABLE integration_execution.tool_invocations
ADD CONSTRAINT fk_invocation_execution_tenant
FOREIGN KEY (tenant_id, execution_id)
REFERENCES integration_execution.executions (tenant_id, id);
```

This prevents a child record from referencing an execution belonging to another tenant.

### 13.4 Tenant isolation validation

Required tests:

- Tenant A cannot read Tenant B records.
- Tenant A cannot update or delete Tenant B records.
- Tenant A cannot reference Tenant B configurations.
- Tenant context is cleared or replaced safely between pooled connections.
- Background workers derive tenant context from trusted job metadata.
- Administrative access is explicitly privileged and audited.

RLS complements application authorization; it does not replace it.

---

## 14. Database Constraints and Integrity

### 14.1 Required constraints

Use:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Not-null constraints.
- Tenant-aware composite constraints.
- Explicit lifecycle state constraints.

Examples:

```sql
CHECK (attempt_number > 0);

CHECK (size_bytes >= 0);

CHECK (
    lifecycle_status IN (
        'PROPOSED',
        'IN_REVIEW',
        'APPROVED_FOR_DEVELOPMENT',
        'IN_DEVELOPMENT',
        'PENDING_CERTIFICATION',
        'CERTIFIED',
        'STAGING',
        'PUBLISHED',
        'ACTIVE',
        'DEGRADED',
        'SUSPENDED',
        'DEPRECATED',
        'RETIRING',
        'RETIRED',
        'ARCHIVED'
    )
);
```

The application must validate state transitions in addition to database-level state constraints.

### 14.2 Optimistic concurrency

Mutable records should use a version column.

Example:

```sql
UPDATE integration_execution.executions
SET
    status = :new_status,
    version = version + 1,
    updated_at = now()
WHERE
    id = :execution_id
    AND tenant_id = :tenant_id
    AND version = :expected_version;
```

If no row is updated, the caller must handle a concurrency conflict.

### 14.3 Immutable records

The following records should be immutable after release or finalization:

- Released connector versions.
- Approved MCP tool snapshots.
- Completed certification results.
- Finalized approval decisions.
- Historical lifecycle transitions.
- Completed execution attempts.

Corrections should be represented by new records or explicit superseding events rather than silent historical mutation.

---

## 15. JSONB Usage Strategy

JSONB is appropriate for variable provider-specific information.

Examples:

- Connector manifests.
- Configuration values.
- JSON Schema definitions.
- Provider-specific metadata.
- Sanitized error details.
- Capability-specific non-sensitive attributes.

JSONB must not replace relational modeling for important entities and relationships.

Do not store the following exclusively in JSONB:

- Tenant ownership.
- Connector identity.
- Version relationships.
- Authorization grants.
- Execution status.
- Idempotency keys.
- Lifecycle transitions.
- Foreign-key relationships.

Every JSONB document must be validated against a defined schema.

Schema versions should be recorded when configuration compatibility matters.

---

## 16. Indexing and Query Strategy

### 16.1 Primary indexes

| Table | Index | Purpose |
|---|---|---|
| connectors | connector_key | Registry lookup |
| connector_versions | connector_id, version | Version lookup |
| capabilities | connector_version_id, capability_key | Capability lookup |
| tenant configurations | tenant_id, status | Tenant configuration listing |
| authentication profiles | tenant_id, configuration_id | Authentication lookup |
| executions | tenant_id, requested_at | Execution history |
| executions | tenant_id, status, requested_at | Operational monitoring |
| invocations | tenant_id, execution_id | Execution detail |
| attempts | tenant_id, invocation_id, attempt_number | Retry history |
| idempotency | tenant_id, idempotency_key | Duplicate detection |
| reconciliation | tenant_id, reconciliation_status | Recovery processing |
| lifecycle transitions | resource_type, resource_id, occurred_at | Governance history |
| certifications | connector_version_id, created_at | Certification lookup |

### 16.2 Query patterns

Optimize for:

1. Finding active connectors.
2. Listing connector versions.
3. Resolving tenant connector configurations.
4. Loading authorized capabilities.
5. Finding executions by tenant and time.
6. Loading invocation and attempt history.
7. Identifying unresolved operations.
8. Finding expired approvals and credentials.
9. Monitoring degraded connectors.
10. Retrieving lifecycle and certification history.

### 16.3 Pagination

Use cursor-based pagination for large execution and audit-reference histories.

Avoid unrestricted offset pagination on high-volume operational tables.

Every tenant-scoped query must include tenant filtering, even when RLS is enabled.

### 16.4 Partitioning

Do not partition every table from the beginning.

Consider time-based partitioning for:

- Operation events.
- Execution attempts.
- Usage events.
- Health-check history.

Introduce partitioning when data volume, retention, or query performance demonstrates a need.

---

## 17. Transaction Boundaries and Event Delivery

### 17.1 Execution submission transaction

A new execution should be submitted using a durable transaction.

Conceptual sequence:

1. Authenticate the caller.
2. Resolve tenant context.
3. Validate connector configuration.
4. Validate capability and request schema.
5. Evaluate authorization and policy.
6. Verify approval requirements.
7. Create the execution record.
8. Create the invocation record.
9. Create the idempotency record.
10. Write an outbox event.
11. Commit the transaction.
12. Publish the event asynchronously.
13. Worker processes the invocation.

### 17.2 Transactional outbox

Use the transactional outbox pattern to avoid losing execution messages between database commit and broker publication.

```mermaid
sequenceDiagram
    participant API
    participant DB as PostgreSQL
    participant Outbox as Outbox Publisher
    participant Broker
    participant Worker

    API->>DB: Create execution and invocation
    API->>DB: Insert outbox event
    DB-->>API: Commit
    Outbox->>DB: Read pending event
    Outbox->>Broker: Publish execution command
    Broker-->>Outbox: Acknowledge
    Outbox->>DB: Mark event published
    Broker->>Worker: Deliver command
    Worker->>DB: Load durable execution state
    Worker->>Worker: Execute connector operation
```

The publisher must tolerate duplicate publication.

Workers must use idempotency and durable state checks to prevent duplicate side effects.

### 17.3 Operation event history

Operation state changes should be recorded as events.

Examples:

- ExecutionRequested.
- ExecutionAuthorized.
- ExecutionStarted.
- InvocationStarted.
- InvocationCompleted.
- InvocationFailed.
- ReconciliationRequired.
- ExecutionCompleted.
- ExecutionCancelled.

Events support operational investigation and recovery.

They do not replace the authoritative audit service.

---

## 18. Security and Data Protection

### 18.1 Database access

Use separate database roles for:

- Schema migrations.
- Application API.
- Integration workers.
- Read-only reporting.
- Operational administration.

Application roles must not have schema-owner or superuser privileges.

### 18.2 Encryption

Apply:

- TLS for database connections.
- Encryption at rest.
- Encrypted object storage.
- Secrets manager integration.
- Restricted access to credential references.
- Encryption for backups.
- Field-level encryption where classification requires it.

### 18.3 Sensitive data

Classify data before persistence.

Do not store raw secrets in:

- JSONB configuration.
- Error messages.
- Execution request payloads.
- Tool responses.
- Trace references.
- Audit references.
- Application logs.

Sanitize provider responses and exceptions before persistence.

### 18.4 Database administration

Production database administration must be:

- Authenticated through approved identity mechanisms.
- Least-privileged.
- Audited.
- Restricted to approved network paths.
- Protected by controlled break-glass procedures.

---

## 19. Retention and Deletion

Retention must be defined by data category.

| Data category | Retention approach |
|---|---|
| Connector metadata | Retain while governed or referenced |
| Connector versions | Preserve historical versions required by executions and governance |
| Tenant configurations | Retain while active; archive or delete according to policy |
| Authentication references | Remove or revoke when no longer needed |
| Execution metadata | Configurable operational retention |
| Invocation attempts | Retain according to troubleshooting and audit requirements |
| Idempotency records | Retain through the defined duplicate-protection window |
| Reconciliation records | Retain until resolved and according to evidence policy |
| Certification records | Retain for governance and version history |
| Lifecycle transitions | Preserve according to governance retention |
| Artifacts | Apply classification-based retention and deletion |
| Audit records | Follow authoritative audit retention policy |

### 19.1 Deletion workflow

Deletion must consider dependencies:

1. Disable or suspend the tenant integration.
2. Revoke relevant credentials in the secrets manager.
3. Remove or revoke grants.
4. Stop new execution admission.
5. Resolve or explicitly close in-flight operations.
6. Delete or archive configuration data.
7. Delete eligible artifacts.
8. Propagate deletion requests to dependent stores.
9. Preserve records subject to legitimate retention requirements.
10. Record the deletion outcome.

Backups may retain deleted data until their expiry. A deletion tombstone or equivalent mechanism must prevent deleted data from being reintroduced into active systems after restoration.

Retention and deletion schedules must be validated against applicable contracts and legal obligations.

---

## 20. Database Migration and Schema Evolution

### 20.1 Migration management

Use version-controlled, automated migrations.

The migration process must support:

- Development.
- Testing.
- Staging.
- Production.
- Roll-forward recovery.
- Compatibility between application and database versions.

Use the migration tooling selected by the backend baseline, with Alembic as the recommended option for SQLAlchemy-based persistence.

### 20.2 Expand-contract strategy

For changes that affect running services:

1. Add the new column or table.
2. Deploy code compatible with both old and new structures.
3. Backfill data.
4. Validate consistency.
5. Switch reads and writes.
6. Remove obsolete structures in a later migration.

Avoid destructive schema changes during the same deployment that introduces new application behavior.

### 20.3 Migration safety

Every production migration must include:

- Migration identifier.
- Description.
- Compatibility assessment.
- Expected execution duration.
- Locking impact.
- Data backfill strategy.
- Rollback or forward-recovery strategy.
- Verification queries.

Large migrations should use controlled batches.

---

## 21. Backup, Recovery and Disaster Recovery

The database design must align with INT-010.

Required capabilities:

- Automated backups.
- Point-in-time recovery.
- Encrypted backup storage.
- Restore testing.
- Cross-region recovery where required.
- Documented RPO and RTO.
- Database integrity verification.

### 21.1 Recovery considerations

After database recovery:

- Verify connector registry consistency.
- Verify tenant configuration integrity.
- Verify lifecycle and approval records.
- Restore or reconcile outbox publication state.
- Reconcile in-flight operations.
- Verify idempotency records.
- Check external operation outcomes before retrying.
- Reconcile artifact references with object storage.

Restoring PostgreSQL does not automatically restore external enterprise system state.

### 21.2 Critical recovery rule

A restored execution record marked as `IN_PROGRESS` does not prove that the external operation is still running or has not completed.

The worker must inspect durable state and, where possible, query the external system before replaying a side-effecting operation.

---

## 22. Proposed PostgreSQL DDL Examples

The following examples illustrate the intended physical design. They are not production migrations and must be reviewed before implementation.

### 22.1 Connector

```sql
CREATE SCHEMA IF NOT EXISTS integration_registry;

CREATE TABLE integration_registry.connectors (
    id UUID PRIMARY KEY,
    connector_key VARCHAR(150) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    ownership_scope VARCHAR(20) NOT NULL,
    owner_team VARCHAR(150) NOT NULL,
    lifecycle_status VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT ck_connector_scope
        CHECK (ownership_scope IN ('GLOBAL', 'TENANT'))
);
```

### 22.2 Connector version

```sql
CREATE TABLE integration_registry.connector_versions (
    id UUID PRIMARY KEY,
    connector_id UUID NOT NULL
        REFERENCES integration_registry.connectors(id),

    version VARCHAR(50) NOT NULL,
    package_digest VARCHAR(255) NOT NULL,
    manifest JSONB NOT NULL,
    configuration_schema JSONB,
    input_schema JSONB,
    output_schema JSONB,
    release_status VARCHAR(50) NOT NULL,
    released_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_connector_version
        UNIQUE (connector_id, version),

    CONSTRAINT uq_connector_version_id
        UNIQUE (connector_id, id)
);
```

### 22.3 Tenant configuration

```sql
CREATE SCHEMA IF NOT EXISTS integration_tenant;

CREATE TABLE integration_tenant.connector_configurations (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,

    connector_id UUID NOT NULL,
    connector_version_id UUID NOT NULL,

    configuration_name VARCHAR(255) NOT NULL,
    environment VARCHAR(30) NOT NULL,
    configuration JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(30) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT fk_configuration_connector_version
        FOREIGN KEY (connector_id, connector_version_id)
        REFERENCES integration_registry.connector_versions
            (connector_id, id),

    CONSTRAINT uq_configuration_tenant_id
        UNIQUE (tenant_id, id),

    CONSTRAINT uq_configuration_name
        UNIQUE (tenant_id, configuration_name, environment)
);
```

### 22.4 Integration execution

```sql
CREATE SCHEMA IF NOT EXISTS integration_execution;

CREATE TABLE integration_execution.executions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,

    configuration_id UUID NOT NULL,
    subject_type VARCHAR(30) NOT NULL,
    subject_id UUID NOT NULL,

    status VARCHAR(40) NOT NULL,
    correlation_id UUID NOT NULL,
    trace_id VARCHAR(64),

    requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,

    error_code VARCHAR(100),
    error_summary TEXT,

    version INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT fk_execution_configuration
        FOREIGN KEY (tenant_id, configuration_id)
        REFERENCES integration_tenant.connector_configurations
            (tenant_id, id),

    CONSTRAINT uq_execution_tenant_id
        UNIQUE (tenant_id, id),

    CONSTRAINT ck_execution_version
        CHECK (version > 0)
);

CREATE INDEX ix_execution_tenant_status_requested
ON integration_execution.executions
    (tenant_id, status, requested_at DESC);
```

### 22.5 Idempotency

```sql
CREATE TABLE integration_execution.idempotency_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,

    idempotency_key VARCHAR(255) NOT NULL,
    operation_digest VARCHAR(255) NOT NULL,

    invocation_id UUID NOT NULL,
    status VARCHAR(30) NOT NULL,

    response_reference TEXT,
    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_tenant_idempotency_key
        UNIQUE (tenant_id, idempotency_key)
);
```

The final implementation must add all required foreign keys and ensure that the referenced invocation belongs to the same tenant.

---

## 23. Backend Module Organization

Recommended logical structure:

```text
backend/src/agent_harness/
│
├── integration/
│   ├── domain/
│   │   ├── connectors/
│   │   ├── capabilities/
│   │   ├── mcp/
│   │   ├── configurations/
│   │   ├── executions/
│   │   ├── governance/
│   │   └── reconciliation/
│   │
│   ├── application/
│   │   ├── commands/
│   │   ├── queries/
│   │   ├── services/
│   │   └── handlers/
│   │
│   ├── infrastructure/
│   │   ├── persistence/
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   ├── migrations/
│   │   │   └── unit_of_work.py
│   │   ├── messaging/
│   │   ├── secrets/
│   │   └── object_storage/
│   │
│   ├── api/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── dependencies/
│   │
│   └── tests/
│       ├── unit/
│       ├── integration/
│       ├── security/
│       └── contract/
```

The domain layer must not depend directly on SQLAlchemy, PostgreSQL, Redis, or broker implementations.

Repositories and unit-of-work abstractions belong in the application/infrastructure boundary.

Use SQLAlchemy 2.x with asynchronous database access where appropriate, and Alembic for schema migrations.

Use `uv` for Python dependency and environment management.

---

## 24. API and Persistence Responsibilities

API handlers must not directly manipulate database tables.

Recommended application operations:

| Operation | Application responsibility |
|---|---|
| Register connector | Validate metadata and ownership |
| Publish connector version | Verify immutable release and certification |
| Configure tenant connector | Validate tenant and version compatibility |
| Register MCP server | Validate registration and endpoint policy |
| Approve MCP tool | Store approved snapshot |
| Grant connector access | Validate authorization and grant scope |
| Submit integration execution | Authorize and persist durable request |
| Retrieve execution | Enforce tenant visibility |
| Cancel execution | Coordinate cancellation with worker |
| Reconcile operation | Resolve unknown external outcomes |
| Deprecate connector | Validate lifecycle and migration requirements |

The repository layer owns persistence mechanics. The application layer owns use-case coordination and transaction boundaries.

---

## 25. Testing Strategy

### 25.1 Unit tests

Validate:

- Domain invariants.
- Lifecycle transitions.
- Version immutability.
- Capability validation.
- Idempotency behavior.
- Execution state transitions.
- Approval validity.
- Reconciliation rules.

### 25.2 Database integration tests

Validate:

- Foreign keys.
- Unique constraints.
- Check constraints.
- Concurrent updates.
- Transaction rollback.
- Migration correctness.
- JSON Schema validation integration.
- Outbox consistency.

### 25.3 Tenant isolation tests

Test RLS and application-level authorization using multiple tenants.

Include negative tests for cross-tenant foreign-key references, reads, updates, deletes, and background worker execution.

### 25.4 Resilience tests

Simulate:

- Worker crash after database commit.
- Broker redelivery.
- Duplicate execution submission.
- Database timeout.
- Remote operation timeout.
- Unresolved external operation.
- Outbox publisher restart.
- Database recovery with in-flight operations.

### 25.5 Security tests

Validate:

- Secret values cannot be persisted through configuration APIs.
- Credential references are protected.
- SQL injection defenses.
- Tenant context cannot be overridden by untrusted input.
- Application database roles cannot bypass intended privileges.
- Sensitive payloads are redacted before persistence.

---

## 26. Functional and Technical Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-012-001 | The platform shall maintain a centralized connector registry. | MUST |
| INT-012-002 | The platform shall support immutable connector versions. | MUST |
| INT-012-003 | The platform shall persist connector capabilities and tool schemas. | MUST |
| INT-012-004 | The platform shall maintain MCP server registrations. | MUST |
| INT-012-005 | The platform shall persist approved MCP tool snapshots. | MUST |
| INT-012-006 | The platform shall support tenant-specific connector configurations. | MUST |
| INT-012-007 | The platform shall store credential references without storing secret values. | MUST |
| INT-012-008 | The platform shall maintain integration-specific authorization grants. | MUST |
| INT-012-009 | The platform shall persist approval decisions and their operation scope. | MUST |
| INT-012-010 | The platform shall persist durable integration execution state. | MUST |
| INT-012-011 | The platform shall maintain invocation and retry history. | MUST |
| INT-012-012 | The platform shall support tenant-scoped idempotency records. | MUST |
| INT-012-013 | The platform shall support external operation reconciliation. | MUST |
| INT-012-014 | The platform shall preserve lifecycle transition history. | MUST |
| INT-012-015 | The platform shall persist connector certification evidence. | MUST |
| INT-012-016 | The platform shall support connector change requests. | MUST |
| INT-012-017 | The platform shall enforce tenant isolation using application controls and database controls. | MUST |
| INT-012-018 | The platform shall enforce tenant consistency across related records. | MUST |
| INT-012-019 | The platform shall support optimistic concurrency for mutable records. | MUST |
| INT-012-020 | The platform shall support durable asynchronous dispatch through an outbox mechanism. | MUST |
| INT-012-021 | The platform shall maintain references to artifacts stored externally. | MUST |
| INT-012-022 | The platform shall maintain references to audit and trace records. | MUST |
| INT-012-023 | The platform shall support retention and deletion workflows. | MUST |
| INT-012-024 | The platform shall support version-controlled schema migrations. | MUST |
| INT-012-025 | The platform shall support backup and recovery procedures. | MUST |
| INT-012-026 | The platform shall prevent sensitive credentials from being stored in application tables. | MUST |
| INT-012-027 | The platform shall support query patterns for operational monitoring and governance. | MUST |
| INT-012-028 | The platform shall support reconciliation after recovery of in-flight operations. | MUST |
| INT-012-029 | The platform shall publish usage events for FinOps attribution. | SHOULD |
| INT-012-030 | The platform shall support selective partitioning of high-volume operational data. | SHOULD |

---

## 27. Implementation Roadmap

### Phase 1 — Persistence foundation

- Establish PostgreSQL schemas.
- Configure SQLAlchemy and Alembic.
- Implement tenant context management.
- Implement common UUID and timestamp conventions.
- Implement repository and unit-of-work abstractions.
- Configure database roles and migration execution.

### Phase 2 — Connector registry

- Implement connector entities.
- Implement connector versioning.
- Implement capability definitions.
- Implement connector dependency management.
- Implement lifecycle persistence.

### Phase 3 — Tenant configuration and access

- Implement tenant connector configurations.
- Implement authentication profiles.
- Integrate secrets manager references.
- Implement connector and tool grants.
- Implement approval persistence.
- Validate tenant isolation.

### Phase 4 — MCP persistence

- Implement MCP server registry.
- Implement tenant registrations.
- Implement discovered tool snapshots.
- Implement approval and schema fingerprinting.

### Phase 5 — Execution persistence

- Implement execution and invocation records.
- Implement execution attempts.
- Implement idempotency.
- Implement reconciliation.
- Implement operation event history.
- Implement transactional outbox.

### Phase 6 — Governance and operations

- Implement certification records.
- Implement change requests.
- Implement health state.
- Implement artifact references.
- Implement audit and trace references.
- Implement usage event publication.

### Phase 7 — Production hardening

- Validate RLS.
- Run concurrency tests.
- Run migration tests.
- Validate retention and deletion.
- Perform backup and recovery exercises.
- Perform security and resilience testing.
- Validate query performance.

---

## 28. Definition of Done

The INT-012 implementation is complete when:

- [ ] PostgreSQL schemas are implemented and documented.
- [ ] Connector registry and versioning are operational.
- [ ] Capability and tool definitions are persisted.
- [ ] MCP registration and approved tool snapshots are persisted.
- [ ] Tenant connector configurations are operational.
- [ ] Credential references are integrated with the secrets manager.
- [ ] Connector and tool grants are implemented.
- [ ] Approval records are persisted and validated.
- [ ] Execution and invocation records are durable.
- [ ] Retry attempts are persisted.
- [ ] Idempotency is enforced.
- [ ] Unknown external operation outcomes can be reconciled.
- [ ] Lifecycle and certification history are preserved.
- [ ] Tenant isolation is enforced through RLS and application controls.
- [ ] Cross-tenant relationship constraints are tested.
- [ ] Transactional outbox is implemented.
- [ ] Sensitive data is redacted or excluded from persistence.
- [ ] Migration and rollback/forward-recovery procedures are tested.
- [ ] Backup and restore procedures are validated.
- [ ] Performance tests cover expected query patterns.
- [ ] Automated tests cover critical persistence and security invariants.

---

## 29. Architecture Decisions to Record

| ADR | Decision | Status |
|---|---|---|
| ADR-INT-012-01 | PostgreSQL is the authoritative integration persistence store. | Proposed |
| ADR-INT-012-02 | Use modular PostgreSQL schemas before introducing database-per-service. | Proposed |
| ADR-INT-012-03 | Tenant-owned records include tenant identifiers and use RLS. | Proposed |
| ADR-INT-012-04 | Connector versions are immutable after release. | Proposed |
| ADR-INT-012-05 | Secret values remain exclusively in the secrets manager. | Proposed |
| ADR-INT-012-06 | Integration execution state is durable and externalized from workers. | Proposed |
| ADR-INT-012-07 | Use a transactional outbox for reliable asynchronous dispatch. | Proposed |
| ADR-INT-012-08 | Use idempotency and reconciliation for side-effecting operations. | Proposed |
| ADR-INT-012-09 | Use JSONB selectively for validated variable metadata. | Proposed |
| ADR-INT-012-10 | Use object storage for large payloads and artifacts. | Proposed |

---

## 30. Open Decisions

The following decisions must be finalized during detailed implementation:

1. Whether SQLAlchemy ORM or SQLAlchemy Core will be the primary persistence style.
2. Exact migration tooling configuration and migration ownership.
3. Whether operation event history will use a dedicated table, an event store, or both.
4. Retention periods for execution records, attempts, and idempotency keys.
5. Whether high-volume operation tables require partitioning in the initial production deployment.
6. Whether tenant isolation requires dedicated database instances for selected customers.
7. Whether connector package metadata and artifacts require a separate artifact registry.
8. Whether MCP server versions are represented as first-class immutable releases or deployment revisions.
9. Whether certification evidence is stored directly in PostgreSQL or primarily in object storage.
10. Exact RPO and RTO values, aligned with INT-010 and platform-wide resilience requirements.

These decisions must be documented through ADRs before production implementation where they affect security, durability, or operational behavior.

---

## 31. Final Architecture Recommendation

Adopt a **relational-first, tenant-aware PostgreSQL architecture** for the Enterprise Integration Layer.

Keep the integration registry, tenant configurations, governance metadata, and execution state in PostgreSQL. Use Redis only for transient coordination and caching, the message broker for asynchronous delivery, object storage for large artifacts, and the enterprise secrets manager for all secret values.

The most important design requirements are:

1. Tenant isolation must be enforced at multiple layers.
2. Released connector versions and approved tool snapshots must be immutable.
3. Integration execution state must survive worker failures and platform restarts.
4. Idempotency and reconciliation must protect external side effects.
5. Governance and approval history must be preserved.
6. Secrets must never be stored in the Integration Layer database.
7. Database transactions and asynchronous messaging must be coordinated through durable patterns.
8. Retention, deletion, backup, and recovery must be designed into the data model.

**The database is not merely a repository for connector configuration. It is the durable system of record for integration governance and operation state, while preserving clear ownership boundaries with the rest of the Agent Harness platform.**
