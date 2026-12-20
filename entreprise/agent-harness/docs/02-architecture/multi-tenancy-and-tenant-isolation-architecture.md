# Multi-Tenancy & Tenant Isolation Architecture

**Document ID:** DOC-56  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the multi-tenancy architecture for the Agent Harness.

The platform must support multiple organizations using a shared platform without exposing their data, configurations, identities, execution state, or enterprise resources to one another.

The architecture must support different deployment and isolation requirements, from shared infrastructure to dedicated tenant environments.

Objectives:

- Establish a consistent tenant model.
- Enforce tenant isolation across all platform components.
- Prevent cross-tenant data access.
- Isolate agent and workflow executions.
- Protect tenant-specific credentials and integrations.
- Support tenant-specific policies and configuration.
- Apply tenant-level budgets and quotas.
- Support enterprise-specific deployment models.
- Provide tenant-level auditability and operational visibility.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Tenant isolation by design | Tenant boundaries are established in the architecture, not added later. |
| Default deny | Cross-tenant access is denied unless an explicitly approved platform operation requires it. |
| Trusted tenant context | Tenant identity comes from authenticated and validated context, never arbitrary request input. |
| Defense in depth | Isolation is enforced at API, domain, database, execution, cache, and integration layers. |
| Least privilege | Users, agents, workers, and connectors receive only the required tenant-scoped permissions. |
| Explicit platform operations | Cross-tenant administration requires a separate privileged authorization path. |
| Isolation consistency | Tenant context propagates through asynchronous workflows and delegated agent execution. |
| Auditable access | Tenant-sensitive operations are recorded. |
| Configurable isolation | Enterprise customers can receive stronger isolation when required. |
| No implicit trust | Shared infrastructure does not imply shared data or authorization. |

## 3. Tenant Domain Model

A tenant represents an organization or isolated customer environment using the platform.

Recommended hierarchy:

```mermaid
flowchart TB
    PLATFORM["Agent Harness Platform"]
    PLATFORM --> TENANT_A["Tenant A"]
    PLATFORM --> TENANT_B["Tenant B"]

    TENANT_A --> ORG_A["Organization"]
    ORG_A --> PROJECT_A1["Project A1"]
    ORG_A --> PROJECT_A2["Project A2"]

    PROJECT_A1 --> AGENT_A["Agents"]
    PROJECT_A1 --> WF_A["Workflows"]
    PROJECT_A1 --> EXEC_A["Executions"]
    PROJECT_A1 --> INT_A["Integrations"]

    TENANT_B --> ORG_B["Organization"]
    ORG_B --> PROJECT_B1["Project B1"]

    PROJECT_B1 --> AGENT_B["Agents"]
    PROJECT_B1 --> WF_B["Workflows"]
    PROJECT_B1 --> EXEC_B["Executions"]
    PROJECT_B1 --> INT_B["Integrations"]
```

### 3.1 Core Entities

| Entity | Responsibility |
|---|---|
| Tenant | Primary isolation boundary. |
| Organization | Business organization represented by a tenant. |
| Tenant User | Human identity with tenant membership. |
| Project | Logical workspace within a tenant. |
| Agent | Tenant-owned or platform-provided agent. |
| Workflow | Tenant-owned workflow definition. |
| Execution | A tenant-scoped instance of an agent or workflow. |
| Integration Instance | Tenant-specific external system connection. |
| Tenant Policy | Tenant-specific policy configuration. |
| Tenant Budget | Financial spending boundary. |
| Tenant Quota | Resource consumption boundary. |

A tenant may contain multiple projects and users.

A user may belong to multiple tenants, but each request must resolve one active tenant context.

## 4. Tenant Isolation Models

The platform should support three primary deployment models.

### 4.1 Shared Application and Shared Database

Multiple tenants share application services and database infrastructure.

Isolation is achieved through:

- Tenant-scoped domain operations.
- PostgreSQL Row-Level Security.
- Tenant-aware repository queries.
- Tenant-specific cache keys.
- Tenant-scoped object storage paths.
- Authorization checks.
- Execution context propagation.

Advantages:

- Lower operating cost.
- Efficient resource utilization.
- Easier platform maintenance.
- Suitable for initial SaaS deployment.

Risks:

- Incorrect tenant filtering can expose data.
- Shared infrastructure increases the impact of application vulnerabilities.
- Resource contention may affect multiple tenants.

This is the recommended initial deployment model, provided the isolation controls are implemented and tested before production.

### 4.2 Shared Application and Dedicated Database

Each tenant has a separate database or database instance while application services are shared.

Advantages:

- Stronger data separation.
- Tenant-specific backup and restore.
- Easier data residency options.
- Reduced database-level cross-tenant exposure.

Trade-offs:

- Higher operational complexity.
- Database provisioning and migration orchestration.
- Increased infrastructure cost.
- More complex connection management.

### 4.3 Dedicated Tenant Environment

A tenant receives dedicated platform infrastructure.

Possible dedicated resources:

- Application services.
- Worker pools.
- PostgreSQL.
- Message broker.
- Redis.
- Object storage.
- Secrets management.
- Integration runtime.
- Observability infrastructure.

Advantages:

- Stronger infrastructure isolation.
- Custom deployment and networking.
- Greater control over data residency.
- Dedicated capacity and performance characteristics.

Trade-offs:

- Higher cost.
- More operational overhead.
- More complex platform upgrades.
- Greater infrastructure management responsibility.

### 4.4 Deployment Model Comparison

| Dimension | Shared | Dedicated Database | Dedicated Environment |
|---|---|---|---|
| Application | Shared | Shared | Dedicated |
| Database | Shared | Dedicated | Dedicated |
| Workers | Shared pools | Shared or dedicated | Dedicated |
| Broker | Shared | Shared or dedicated | Dedicated |
| Network | Shared | Shared or segmented | Dedicated |
| Cost | Lowest | Medium | Highest |
| Isolation | Logical | Stronger data separation | Strongest infrastructure separation |

The platform should not promise a specific security certification or compliance outcome solely because a deployment model is selected.

## 5. Tenant Context Resolution

Tenant context must be established before executing any tenant-scoped operation.

### 5.1 Authentication

The user authenticates through the configured Identity Provider using OIDC.

The platform validates:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Required claims.
- Authentication status.

### 5.2 Tenant Membership

The platform resolves the active tenant from validated membership information.

A user may belong to multiple tenants.

The platform must verify that the authenticated user is an active member of the requested tenant and has the required permissions.

### 5.3 Trusted Tenant Context

The platform creates an immutable execution context containing:

```python
class TenantExecutionContext:
    tenant_id: str
    user_id: str
    project_id: str | None
    roles: list[str]
    correlation_id: str
    authentication_context: dict
```

This is a conceptual contract; implementation should use validated immutable domain models.

Tenant context must not be accepted as trusted merely because a client included a `tenant_id` field in a request body or header.

### 5.4 Tenant Context Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant API as FastAPI
    participant IAM as Identity and Access
    participant T as Tenant Resolver
    participant P as Policy Engine
    participant S as Tenant Service

    U->>API: Request + OIDC token
    API->>IAM: Validate identity
    IAM-->>API: Authenticated identity
    API->>T: Resolve requested tenant
    T->>T: Verify tenant membership
    T-->>API: Trusted tenant context
    API->>P: Authorize operation
    P-->>API: Permit or deny
    API->>S: Execute with tenant context
    S-->>API: Tenant-scoped result
    API-->>U: Response
```

## 6. Identity and Authorization

Tenant isolation integrates with the platform IAM and authorization architecture.

Authorization decisions must consider:

- User identity.
- Tenant identity.
- Project membership.
- Agent identity.
- Workflow identity.
- Workload identity.
- Connector identity.
- Resource ownership.
- Operation.
- Environment.
- Data classification.

### 6.1 Tenant-Level Roles

Illustrative roles:

| Role | Responsibility |
|---|---|
| Tenant Owner | Tenant configuration and ownership. |
| Tenant Administrator | Tenant administration. |
| Security Administrator | Tenant security and policy administration. |
| Project Administrator | Project configuration. |
| Architect | Architecture and agent workflow usage. |
| Developer | Development workflow usage. |
| Auditor | Read authorized audit and execution records. |
| Viewer | Read-only access. |

Roles are starting points, not universal permissions. Actual authorization should use RBAC combined with resource and contextual ABAC conditions.

### 6.2 Cross-Tenant Administration

Platform administrators may need operational access across tenants.

Such access must use a separate privileged authorization path.

Controls include:

- Explicit administrative permissions.
- Just-in-time access where appropriate.
- Reason or ticket reference.
- Time-bound access.
- Audit records.
- Restricted support tools.
- No implicit access to tenant secrets.
- Customer-visible auditability where contractually required.

A platform administrator must not automatically inherit unrestricted access to all tenant content.

## 7. Database Isolation

PostgreSQL is the initial system of record.

Every tenant-owned entity must have an explicit tenant ownership relationship.

### 7.1 Tenant Ownership

Example:

```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, id)
);
```

Tenant ownership should be represented consistently across relevant tables.

### 7.2 Row-Level Security

PostgreSQL RLS should provide defense in depth.

Conceptual example:

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy
ON projects
USING (
    tenant_id = current_setting('app.tenant_id', true)::uuid
)
WITH CHECK (
    tenant_id = current_setting('app.tenant_id', true)::uuid
);
```

Implementation requirements:

- Set tenant context transactionally.
- Reset or isolate connection state when returning pooled connections.
- Use non-owner application roles.
- Do not grant application roles `BYPASSRLS`.
- Consider `FORCE ROW LEVEL SECURITY`.
- Test every database access path.
- Ensure background jobs establish their own trusted tenant context.

RLS is not a replacement for application authorization.

### 7.3 Referential Integrity

Use composite constraints where needed to prevent relationships across tenants.

For example, a workflow belonging to Tenant A must not reference a project belonging to Tenant B.

### 7.4 Migrations

Schema migrations must be tenant-safe.

For dedicated databases, migration orchestration must track:

- Database version.
- Tenant deployment status.
- Migration result.
- Failure and retry status.

## 8. Cache Isolation

Redis and other caches must include tenant identity in their keys.

Example:

```text
tenant:{tenant_id}:project:{project_id}
tenant:{tenant_id}:agent:{agent_id}
tenant:{tenant_id}:execution:{execution_id}
```

Requirements:

- Tenant-scoped keys.
- No cross-tenant cache reuse by default.
- Authorization before returning cached data.
- Cache invalidation on permission or configuration changes.
- Bounded TTL.
- Safe cache eviction.
- No credentials or sensitive data in ordinary cache entries.

Shared immutable platform metadata may be cached globally when it contains no tenant-specific or sensitive information.

## 9. Object Storage Isolation

Object storage must enforce tenant isolation.

Recommended logical layout:

```text
tenants/
    {tenant_id}/
        projects/
            {project_id}/
                executions/
                    {execution_id}/
                artifacts/
                reports/
                evaluations/
```

Controls:

- Tenant-scoped object paths.
- Authorization before access.
- Short-lived signed URLs.
- Encryption.
- Restricted bucket policies.
- Object metadata validation.
- Retention and deletion.
- Backup and recovery controls.

Object paths are not authorization boundaries by themselves.

## 10. Agent and Workflow Execution Isolation

Tenant context must propagate through every execution boundary.

This includes:

- Workflow scheduling.
- Agent invocation.
- Delegation.
- Parallel execution.
- Worker dispatch.
- Tool calls.
- Integration requests.
- LLM requests.
- Evaluation jobs.
- Asynchronous event processing.

### 10.1 Execution Context

Every execution should carry:

- Tenant ID.
- Project ID.
- User ID or initiating principal.
- Agent ID and version.
- Workflow ID and version.
- Execution ID.
- Workload identity.
- Trace ID.
- Policy context.

The worker must validate the execution context rather than trust arbitrary queue message fields.

### 10.2 Worker Isolation

Workers may be shared between tenants in the initial model, but must enforce:

- Tenant-scoped execution loading.
- Context isolation.
- No shared mutable agent state.
- No reuse of tenant credentials.
- Controlled filesystem access.
- Tenant-aware resource quotas.
- Execution sandbox policies.

Dedicated worker pools may be used for high-risk or high-volume tenants.

### 10.3 Agent Delegation

A parent agent must not delegate access beyond its own authorized scope.

The child agent receives:

- Tenant context.
- Explicit delegated task.
- Allowed resources.
- Allowed operations.
- Resource limits.
- Delegation expiration.

The child agent must not acquire broader permissions through delegation.

## 11. Integration Isolation

Tenant-specific enterprise integrations require strict separation.

Each integration instance should be associated with:

- Tenant.
- Connector type.
- External account or resource.
- Credential reference.
- Environment.
- Allowed operations.
- Authorization policy.

Controls:

- Tenant-specific credential references.
- Credential broker enforcement.
- Separate connector identities where possible.
- Tenant-scoped API authorization.
- Egress restrictions.
- Audit of external operations.
- No credential reuse across tenants unless explicitly designed and authorized.

The Integration Layer must validate tenant context and the authorized connector instance before executing an operation.

## 12. LLM Provider Isolation

LLM access is controlled by the LLM Gateway.

Tenant-aware controls include:

- Approved model profiles.
- Provider allowlists.
- Tenant-specific budgets.
- Usage attribution.
- Data disclosure policies.
- Provider-specific configuration.
- Rate limits.
- Regional restrictions where required.
- Tenant-specific API credentials when applicable.

A shared provider credential must not result in shared authorization or data visibility.

Tenant data must never be placed in shared prompt or response caches without an explicit, validated isolation and privacy design.

## 13. Messaging and Event Isolation

Every tenant-scoped event must contain a validated tenant identifier.

The event consumer must:

1. Validate event schema and version.
2. Authenticate the producing service where applicable.
3. Resolve tenant context.
4. Validate resource ownership.
5. Apply authorization.
6. Process idempotently.
7. Preserve tenant identity in resulting events.

Tenant IDs in broker messages are context attributes, not proof of authorization.

Where practical, use tenant-aware queue routing and quotas to reduce noisy-neighbor impact.

## 14. Tenant Resource Governance

Each tenant should have configurable resource quotas.

Examples:

| Resource | Example quota |
|---|---|
| Concurrent workflows | Configurable |
| Concurrent agent executions | Configurable |
| Monthly LLM spend | Configurable |
| Tokens per execution | Configurable |
| Maximum execution duration | Configurable |
| Tool calls per workflow | Configurable |
| Integration requests | Configurable |
| Storage | Configurable |
| Evaluation concurrency | Configurable |
| Sandbox CPU and memory | Configurable |

These are policy-controlled limits, not fixed product defaults.

The Scheduler, Runtime, LLM Gateway, Tool Execution Gateway, and FinOps service must enforce relevant limits.

## 15. Noisy Neighbor Protection

Shared infrastructure introduces the risk that one tenant consumes disproportionate resources.

Mitigations:

- Tenant concurrency quotas.
- Fair scheduling.
- Queue partitioning or tenant-aware dispatch.
- Worker pool isolation.
- API rate limits.
- LLM request limits.
- Storage quotas.
- Integration rate limits.
- Backpressure.
- Tenant-level usage monitoring.

Priority scheduling must not allow one tenant to starve other tenants indefinitely.

## 16. Tenant Configuration and Customization

Tenants may require different configuration.

Supported tenant-level configuration may include:

- Agent availability.
- Workflow availability.
- Model allowlists.
- Integration configuration.
- Data retention.
- Budget and quotas.
- Guardrail policies.
- Evaluation policies.
- Regional restrictions.
- Execution isolation profile.

Configuration precedence:

1. Platform security constraints.
2. Platform governance policies.
3. Tenant security policies.
4. Tenant configuration.
5. Project configuration.
6. Agent or workflow configuration.

Lower-level configuration must never weaken mandatory platform security constraints.

Tenant configuration must be versioned and auditable.

## 17. Tenant Lifecycle Management

The platform must support a controlled tenant lifecycle.

### 17.1 Provisioning

Provisioning includes:

1. Create tenant record.
2. Configure tenant identity and domain.
3. Establish initial administrator.
4. Apply default policies.
5. Initialize quotas and budgets.
6. Configure storage namespace.
7. Configure integrations.
8. Validate tenant isolation.
9. Activate tenant.

### 17.2 Suspension

Suspension should:

- Block new executions.
- Restrict user access according to policy.
- Preserve required audit data.
- Handle running workflows according to an explicit suspension policy.
- Prevent new external side effects where appropriate.

### 17.3 Offboarding

Offboarding should:

- Revoke tenant access.
- Disable integration credentials.
- Stop or safely terminate eligible executions.
- Export required customer data.
- Apply retention and deletion policies.
- Handle backups and derived data.
- Preserve legally required audit records.
- Verify deletion completion.

Deletion must cover relevant caches, search indexes, artifacts, and derived data. Restoring backups must not silently reintroduce records that were legitimately deleted.

## 18. Observability and Audit

Tenant context must be present in operational telemetry and audit records.

The platform should provide:

- Tenant-level execution metrics.
- Tenant-level cost reports.
- Tenant-level error rates.
- Tenant-level resource consumption.
- Tenant-level security events.
- Tenant-level audit search.

Access to these records must be tenant-scoped.

Platform-wide telemetry must not expose confidential tenant payloads by default.

## 19. Frontend Requirements

The frontend must support:

### Tenant Selection

- List authorized tenants.
- Switch active tenant.
- Show current tenant context.
- Prevent stale data from appearing after tenant switching.

### Tenant Administration

- Tenant configuration.
- Membership management.
- Role assignment.
- Policy configuration.
- Integration management.
- Resource quotas.
- Budgets.
- Audit access.

### Platform Administration

- Tenant provisioning.
- Tenant status.
- Deployment model.
- Resource consumption.
- Operational health.

The frontend must clear or invalidate tenant-specific cached state when switching tenants.

## 20. API Requirements

All tenant-scoped API operations must derive tenant context from authenticated and authorized server-side context.

Example:

```http
GET /api/v1/projects
GET /api/v1/agents
GET /api/v1/workflows
GET /api/v1/executions
```

The API should not require clients to submit tenant IDs as trusted ownership claims.

For explicitly selected tenants, the server must validate membership and authorization.

Platform administration endpoints must be separate from ordinary tenant-scoped endpoints.

## 21. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── tenancy/
    ├── domain/
    │   ├── tenant.py
    │   ├── tenant_membership.py
    │   ├── tenant_configuration.py
    │   └── tenant_status.py
    ├── context/
    │   ├── tenant_context.py
    │   └── tenant_context_resolver.py
    ├── provisioning/
    │   └── tenant_provisioner.py
    ├── isolation/
    │   ├── database_isolation.py
    │   ├── cache_isolation.py
    │   ├── storage_isolation.py
    │   └── execution_isolation.py
    ├── authorization/
    │   └── tenant_authorization.py
    ├── quotas/
    │   └── tenant_quota_manager.py
    ├── lifecycle/
    │   ├── tenant_suspension.py
    │   └── tenant_offboarding.py
    └── api/
        └── routes.py
```

This module owns tenant lifecycle and context resolution. Individual domains remain responsible for enforcing tenant ownership in their own operations.

## 22. Testing Strategy

Tenant isolation is a security-critical property and requires dedicated automated tests.

| Test | Expected result |
|---|---|
| Tenant A reads Tenant B project | Denied |
| Tenant A updates Tenant B agent | Denied |
| Tenant A retrieves Tenant B execution | Denied |
| Cross-tenant foreign-key reference | Rejected |
| RLS with missing tenant context | No tenant data returned |
| Reused database connection | No previous tenant context leakage |
| Cross-tenant cache lookup | No data exposure |
| Cross-tenant object access | Denied |
| Forged tenant ID in request | Rejected |
| Forged tenant ID in queue message | Rejected |
| Delegated agent privilege escalation | Denied |
| Connector credential cross-use | Denied |
| Tenant budget bypass | Denied |
| Tenant switching in frontend | Previous tenant data not displayed |
| Tenant offboarding | Required deletion and revocation verified |

Additional testing:

- Property-based tests for tenant ownership.
- Integration tests across service boundaries.
- Concurrent execution isolation tests.
- Penetration testing.
- Cross-tenant data leakage testing.
- Backup and restore validation.
- Dedicated deployment isolation testing.

## 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| TEN-001 | Support multiple tenants. | Must |
| TEN-002 | Support multiple users per tenant. | Must |
| TEN-003 | Support users belonging to multiple tenants. | Must |
| TEN-004 | Resolve trusted tenant context from authenticated identity. | Must |
| TEN-005 | Enforce tenant ownership on domain operations. | Must |
| TEN-006 | Enforce database-level tenant isolation. | Must |
| TEN-007 | Enforce cache isolation. | Must |
| TEN-008 | Enforce object storage isolation. | Must |
| TEN-009 | Propagate tenant context through asynchronous execution. | Must |
| TEN-010 | Enforce tenant isolation during agent delegation. | Must |
| TEN-011 | Enforce tenant-specific integration authorization. | Must |
| TEN-012 | Support tenant-specific policies. | Must |
| TEN-013 | Support tenant-specific budgets and quotas. | Must |
| TEN-014 | Protect tenant data in LLM requests and responses. | Must |
| TEN-015 | Support tenant-level audit and observability. | Must |
| TEN-016 | Support tenant provisioning. | Must |
| TEN-017 | Support tenant suspension. | Must |
| TEN-018 | Support tenant offboarding and data lifecycle controls. | Must |
| TEN-019 | Support shared infrastructure deployment. | Must |
| TEN-020 | Provide a path to dedicated tenant infrastructure. | Should |
| TEN-021 | Support tenant-level resource monitoring. | Must |
| TEN-022 | Prevent cross-tenant privilege escalation. | Must |
| TEN-023 | Support platform-level privileged administration with audit. | Must |
| TEN-024 | Support tenant-aware frontend state management. | Must |

## 24. Implementation Roadmap

### Phase 1 — Tenant Foundation

- Define Tenant domain model.
- Implement tenant membership.
- Implement tenant context resolver.
- Integrate with IAM.
- Add tenant ownership to core entities.
- Establish tenant-scoped repository patterns.

### Phase 2 — Data Isolation

- Implement PostgreSQL RLS.
- Add composite tenant constraints.
- Implement cache isolation.
- Implement object storage isolation.
- Add cross-tenant automated tests.

### Phase 3 — Execution Isolation

- Propagate tenant context through the broker.
- Enforce tenant context in workers.
- Enforce tenant isolation in agent delegation.
- Enforce connector and LLM Gateway tenant context.
- Implement tenant-aware resource quotas.

### Phase 4 — Tenant Administration

- Implement tenant provisioning.
- Implement tenant configuration.
- Add tenant membership administration.
- Add tenant suspension and offboarding.
- Implement tenant-level audit visibility.

### Phase 5 — Enterprise Isolation

- Support dedicated worker pools.
- Evaluate dedicated database deployments.
- Add dedicated integration runtime.
- Define tenant-specific deployment configuration.
- Validate dedicated environment operations.

## 25. Definition of Done

The multi-tenancy architecture is implemented when:

- Tenant context is established from trusted identity.
- All tenant-owned domain entities have tenant ownership.
- Database isolation is enforced and tested.
- Cache and object storage isolation are implemented.
- Tenant context propagates across asynchronous execution.
- Agent delegation cannot escalate tenant access.
- Integrations use tenant-scoped authorization and credentials.
- LLM usage and cost are attributed to the correct tenant.
- Tenant quotas and budgets are enforced.
- Tenant administration is available.
- Cross-tenant security tests pass.
- Tenant lifecycle and offboarding are auditable.

## 26. Open Architecture Decisions

| Decision | Status |
|---|---|
| Initial tenancy model | Shared application and database proposed |
| PostgreSQL RLS strategy | Required; implementation to validate |
| Tenant-specific database support | Future capability |
| Tenant-specific worker pools | To evaluate |
| Tenant-specific encryption keys | To evaluate |
| Data residency strategy | To define |
| Tenant-specific LLM credentials | To define |
| Tenant provisioning automation | To implement |
| Tenant offboarding retention rules | To align with data governance |
| Dedicated deployment automation | Future capability |

---

**Architecture decision:** The initial Agent Harness deployment will use a shared application and PostgreSQL database with strict logical tenant isolation, PostgreSQL RLS, trusted tenant context propagation, tenant-aware execution, and tenant-specific resource governance. The architecture will preserve a migration path toward dedicated databases and dedicated tenant environments for enterprise requirements.
