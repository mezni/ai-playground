# INT-010 — Enterprise Integration Deployment, Multi-Tenancy, High Availability & Disaster Recovery Architecture

## 1. Purpose

This document defines the deployment, multi-tenancy, high availability (HA), business continuity, and disaster recovery (DR) architecture for the Agent Harness Enterprise Integration Layer.

The architecture must ensure that enterprise integrations remain secure, isolated, observable, and recoverable under normal operations and failure conditions.

It addresses:

- Deployment topology and service boundaries.
- Tenant isolation and resource partitioning.
- High availability and horizontal scaling.
- Connector runtime isolation.
- Regional deployment and data residency.
- Database, message broker, and credential resilience.
- Backup and disaster recovery.
- Failover and recovery procedures.
- Operational readiness and testing.

The design must support gradual evolution from a modular deployment to a distributed enterprise platform.

## 2. Architectural objectives

| Objective | Description |
|---|---|
| Availability | Integration APIs and critical execution services remain available during component failures. |
| Isolation | A tenant cannot access another tenant's data, credentials, executions, or connector resources. |
| Scalability | API, connector, and integration worker capacity can scale independently. |
| Resilience | Temporary provider, infrastructure, and network failures do not cause uncontrolled execution loss. |
| Recoverability | Integration state and operation history can be restored consistently. |
| Security | Failover and recovery must preserve authorization, secrets protection, and audit controls. |
| Data residency | Tenant deployments can respect approved regional processing boundaries. |
| Operability | Operators can observe, troubleshoot, and recover integration services through defined procedures. |

## 3. Deployment architecture

### 3.1 Logical deployment topology

The Enterprise Integration Layer is part of the Agent Harness data plane, with selected management capabilities exposed through the control plane.

```mermaid
flowchart TB
    subgraph CP["Control Plane"]
        UI["Administration UI"]
        API["Integration Management API"]
        REG["Connector Registry"]
        POL["Policy Management"]
    end

    subgraph DP["Integration Data Plane"]
        GW["Tool Execution Gateway"]
        SCH["Execution Scheduler"]
        Q["Message Broker"]
        W1["Connector Worker Pool A"]
        W2["Connector Worker Pool B"]
        MCP["MCP Adapter Pool"]
    end

    subgraph SHARED["Shared Platform Services"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        VAULT["Secrets Manager"]
        AUDIT["Audit Service"]
        OTEL["OpenTelemetry Collector"]
        OBJ[("Object Storage")]
    end

    subgraph EXT["Enterprise Systems"]
        SaaS["SaaS APIs"]
        DBEXT["Enterprise Databases"]
        CLOUD["Cloud Services"]
        MCP_EXT["External MCP Servers"]
    end

    UI --> API
    API --> REG
    API --> POL
    GW --> POL
    GW --> SCH
    SCH --> Q
    Q --> W1
    Q --> W2
    Q --> MCP

    API --> DB
    REG --> DB
    SCH --> DB
    W1 --> VAULT
    W2 --> VAULT
    MCP --> VAULT

    W1 --> SaaS
    W1 --> DBEXT
    W2 --> CLOUD
    MCP --> MCP_EXT

    GW --> AUDIT
    W1 --> OTEL
    W2 --> OTEL
    MCP --> OTEL
    API --> OTEL

    DB --> OBJ
```

This is a logical architecture. It does not require every component to be deployed as an independent microservice.

### 3.2 Deployment components

| Component | Deployment responsibility | Scaling strategy |
|---|---|---|
| Integration Management API | Connector configuration and administration | Horizontal |
| Connector Registry | Connector metadata and version management | API scaling; database-backed |
| Tool Execution Gateway | Authorization and execution enforcement | Horizontal |
| Execution Scheduler | Job dispatch and coordination | Horizontal with coordination controls |
| Message Broker | Durable work distribution | Cluster or managed service |
| Connector Workers | Execute connector operations | Independent worker pools |
| MCP Adapter Workers | Communicate with approved MCP servers | Independent worker pools |
| Credential Broker | Provide scoped credentials | HA service |
| Audit Service | Record authoritative security events | HA and durable storage |
| Observability | Collect and route telemetry | Horizontally scalable |

## 4. Deployment models

The platform should support multiple deployment models.

### 4.1 Shared multi-tenant deployment

Multiple tenants share the platform infrastructure while data and execution contexts remain logically isolated.

Characteristics:

- Shared API and gateway infrastructure.
- Shared worker pools with tenant-aware scheduling.
- Shared metadata database with tenant isolation controls.
- Tenant-scoped credentials and connector configurations.
- Shared observability infrastructure with tenant-aware access controls.
- Per-tenant quotas and rate limits.

Advantages:

- Lower infrastructure cost.
- Easier platform upgrades.
- Efficient resource utilization.
- Suitable for initial SaaS deployment.

Risks:

- Noisy-neighbor effects.
- Greater impact if shared infrastructure is compromised.
- More demanding tenant isolation requirements.

### 4.2 Dedicated tenant deployment

A tenant receives dedicated integration infrastructure.

Characteristics:

- Dedicated connector worker pools.
- Dedicated databases or database schemas, depending on isolation requirements.
- Dedicated secrets scope or vault.
- Tenant-specific network policies.
- Dedicated observability or isolated telemetry partitions.
- Tenant-specific deployment and upgrade controls.

Advantages:

- Stronger resource isolation.
- Greater control over networking and data residency.
- Easier support for customer-specific security requirements.

Trade-offs:

- Higher operating cost.
- More complex upgrades and maintenance.
- Increased deployment and monitoring overhead.

### 4.3 Customer-hosted or hybrid deployment

The control plane may be hosted centrally while connector execution occurs within the customer's network.

Characteristics:

- Customer-controlled connector runtime.
- Outbound-only connectivity where feasible.
- Customer-managed network and credentials.
- Centralized management with locally enforced execution controls.
- Explicit data and telemetry export policies.

The architecture must not assume that the central control plane can directly reach customer internal systems.

### 4.4 Deployment model comparison

| Dimension | Shared | Dedicated | Hybrid |
|---|---|---|---|
| Infrastructure ownership | Platform | Platform/customer | Customer and platform |
| Isolation | Logical | Strong infrastructure isolation | Customer boundary |
| Cost | Lower | Higher | Variable |
| Network access | Platform-controlled | Tenant-specific | Customer-controlled |
| Upgrade management | Centralized | Per deployment | Coordinated |
| Data residency flexibility | Limited by regional design | High | High |
| Operational complexity | Moderate | High | High |

The deployment model should be selected based on customer risk, contractual requirements, data residency, and operational capability.

## 5. Multi-tenancy architecture

### 5.1 Tenant isolation principles

Tenant isolation must apply consistently across:

- Connector registrations.
- Connector configurations.
- Credentials and secrets.
- Tool definitions and permissions.
- Execution requests.
- Worker scheduling.
- Operation state.
- Audit events.
- Logs, traces, and metrics.
- Artifacts and provider responses.
- Usage and cost records.

Tenant isolation is a security boundary, not merely a filtering feature in the frontend.

### 5.2 Tenant identity propagation

The tenant identity must originate from authenticated platform context.

The platform must not trust a tenant identifier supplied by an agent or arbitrary request payload.

Execution context propagation:

```mermaid
sequenceDiagram
    participant U as User
    participant API as Control Plane API
    participant G as Tool Gateway
    participant P as Policy Engine
    participant Q as Broker
    participant W as Connector Worker
    participant E as Enterprise System

    U->>API: Authenticated request
    API->>API: Resolve tenant identity
    API->>G: Create authorized execution context
    G->>P: Evaluate tenant and resource access
    P-->>G: Policy decision
    G->>Q: Publish tenant-scoped job
    Q->>W: Deliver job
    W->>W: Validate trusted execution context
    W->>E: Execute approved operation
    E-->>W: Response
    W-->>API: Persist normalized outcome
```

Every boundary must validate the context it receives.

### 5.3 Database isolation

The platform may use multiple database isolation strategies.

| Strategy | Description | Appropriate use |
|---|---|---|
| Shared tables | Tenant ID on every tenant-owned record | Initial shared deployment |
| Schema per tenant | Separate schema for each tenant | Selected enterprise deployments |
| Database per tenant | Dedicated database | High-isolation requirements |
| Dedicated database cluster | Independent infrastructure | Regulated or highly sensitive environments |

For the initial implementation, shared tables with mandatory tenant scoping and PostgreSQL Row-Level Security (RLS) are recommended.

Requirements:

- Tenant ID must be present on tenant-owned records.
- Tenant context must be established by trusted application code.
- RLS policies must enforce tenant access.
- Application queries must also include explicit tenant filters.
- Database connection pooling must not leak tenant session context.
- Background workers must establish tenant context before accessing tenant data.
- Administrative cross-tenant access must be explicitly authorized and audited.
- Database owners and privileged roles must not be used by normal application requests.

RLS is defense in depth; it does not replace application-level authorization.

### 5.4 Tenant-aware messaging

Every integration job must contain a trusted tenant reference.

The message broker architecture must support:

- Tenant-aware routing.
- Queue access restrictions.
- Message schema validation.
- Message expiration.
- Retry and dead-letter handling.
- Duplicate delivery protection.
- Per-tenant concurrency and rate limits.

Sensitive credentials must never be embedded in broker messages.

The message should carry a credential reference or authorization context reference, not a secret value.

### 5.5 Tenant-aware worker scheduling

Worker scheduling must prevent one tenant from monopolizing shared capacity.

The platform should support:

- Per-tenant concurrency limits.
- Per-connector concurrency limits.
- Weighted fair queuing.
- Tenant-specific quotas.
- Priority classes where contractually required.
- Maximum queue age.
- Admission control.
- Separate pools for high-risk or resource-intensive connectors.

A tenant must not be able to increase its own quotas through agent instructions or connector metadata.

### 5.6 Tenant-aware observability

Observability records must contain tenant attribution where appropriate.

Access controls must ensure:

- Tenant administrators can access only authorized tenant telemetry.
- Platform operators have controlled operational access.
- Raw sensitive payloads are not exposed by default.
- Cross-tenant analytics use authorized aggregation.
- Tenant-specific retention policies are enforced where supported.

Tenant IDs must not be used indiscriminately as high-cardinality metric labels.

## 6. Connector runtime isolation

Connector workers execute potentially untrusted or third-party code.

Runtime isolation must cover:

- Process and container boundaries.
- CPU and memory consumption.
- Filesystem access.
- Network egress.
- Credential access.
- Environment variables.
- Temporary files.
- Inter-process communication.
- Runtime identity.
- Shutdown and cancellation.

### 6.1 Isolation levels

| Level | Isolation | Use |
|---|---|---|
| L1 | Separate worker process | Trusted internal connectors |
| L2 | Dedicated container | Standard third-party connectors |
| L3 | Hardened container with restrictive policies | Higher-risk connectors |
| L4 | Dedicated microVM or equivalent | Untrusted or highly sensitive extensions |

The platform should start with container isolation and reserve stronger isolation for connectors with higher risk or customer requirements.

### 6.2 Runtime restrictions

Connector workers must not:

- Access control-plane databases directly.
- Read other tenants' files or execution state.
- Access unrestricted host filesystem paths.
- Obtain arbitrary credentials.
- Bypass network egress controls.
- Execute arbitrary privileged commands.
- Modify platform policy configuration.

### 6.3 Worker pool segmentation

Worker pools should be separated by meaningful operational or security boundaries.

Examples:

- Standard REST connectors.
- Database connectors.
- MCP connectors.
- Customer-hosted connectors.
- High-risk write operations.
- Long-running asynchronous operations.

Do not create a dedicated worker pool for every connector by default. Introduce segmentation when it improves security, reliability, or resource management.

## 7. High availability architecture

### 7.1 Availability principles

The integration layer must:

- Avoid single points of failure.
- Support horizontal scaling.
- Preserve durable operation state.
- Use health checks and readiness probes.
- Isolate failures across worker pools.
- Apply bounded retries and circuit breakers.
- Maintain durable audit records.
- Support controlled failover.
- Recover from partial infrastructure outages.

Availability targets must be defined for each service based on business impact.

### 7.2 API and gateway availability

Integration APIs and the Tool Execution Gateway should be deployed with multiple instances behind a load balancer.

Requirements:

- Stateless request handling where possible.
- Shared durable state.
- Readiness and liveness checks.
- Graceful shutdown.
- Rolling deployments.
- Connection draining.
- Rate limiting.
- Circuit breakers for dependencies.
- Dependency timeouts.

Long-running connector execution must not depend on an API process remaining alive.

### 7.3 Worker availability

Workers must use a durable execution model.

Requirements:

- Broker-backed job delivery.
- Worker leases or equivalent ownership controls.
- Lease expiry after worker failure.
- Idempotent job processing.
- Durable operation state.
- Retry classification.
- Dead-letter queues.
- Graceful shutdown.
- Duplicate delivery protection.

A worker restart must not silently discard an operation or incorrectly mark it as failed.

### 7.4 Database availability

PostgreSQL is the authoritative store for connector configuration, execution metadata, and operation state.

The deployment must consider:

- Managed HA database or equivalent primary/standby architecture.
- Automated backups.
- Point-in-time recovery.
- Replication monitoring.
- Connection pooling.
- Storage monitoring.
- Database failover procedures.
- Restore testing.

The platform must validate database consistency after failover before resuming write operations.

### 7.5 Message broker availability

The message broker must support durable messages and reliable delivery.

Requirements:

- Durable queues or equivalent.
- Persistent messages.
- Replication or managed HA.
- Consumer acknowledgments.
- Dead-letter handling.
- Queue depth monitoring.
- Consumer lag monitoring.
- Message expiration.
- Recovery procedures.

The system must assume at-least-once delivery unless the selected broker and application protocol provide stronger guarantees for a specific operation.

Exactly-once external side effects must not be assumed.

### 7.6 Cache availability

Redis may support:

- Caching.
- Short-lived coordination.
- Rate-limit counters.
- Temporary locks.
- Non-authoritative runtime state.

Redis must not be the only durable source of:

- Connector configurations.
- Authorization decisions.
- Execution outcomes.
- Approval records.
- Audit events.
- Long-running workflow state.

If Redis is unavailable, the platform should degrade safely or use an approved fallback.

## 8. Regional deployment and data residency

### 8.1 Regional architecture

The platform should support regional deployment where required.

A regional deployment may contain:

- Regional Integration API.
- Regional Connector Workers.
- Regional database.
- Regional message broker.
- Regional object storage.
- Regional telemetry processing.
- Regional credential integration.

Tenant placement must be governed by an explicit residency policy.

### 8.2 Regional routing

The platform must determine the permitted region before creating an integration execution.

Routing decisions must consider:

- Tenant deployment region.
- Data classification.
- Connector destination.
- Provider processing region.
- Contractual restrictions.
- Approved cross-region transfer rules.

A regional outage must not trigger an automatic cross-region transfer if doing so would violate residency or processing constraints.

### 8.3 Regional failover

Regional failover must be explicitly configured.

Possible models:

1. No cross-region failover: restore service within the original region.
2. Warm standby: secondary region maintains replicated infrastructure.
3. Active-passive: secondary region can accept traffic after controlled failover.
4. Active-active: multiple regions serve traffic with carefully managed data ownership.

Active-active should not be the initial default because execution ownership, credential availability, and external side effects complicate consistency.

## 9. Backup and recovery architecture

### 9.1 Data inventory

| Data category | Recovery requirement |
|---|---|
| Connector registry | Restore connector definitions and versions |
| Connector configuration | Restore tenant configuration |
| Execution metadata | Restore operation history and state |
| Idempotency records | Prevent duplicate side effects after recovery |
| Authorization references | Preserve decision and policy references |
| Audit events | Preserve authoritative security history |
| Credentials | Recover through approved secrets-manager mechanisms |
| Artifacts | Restore or verify object storage references |
| Operational telemetry | Restore according to retention and business requirements |
| Usage and cost records | Preserve metering and reconciliation data |

Credentials should not be copied into application database backups. Their recovery must follow the secrets manager's own backup, replication, and recovery controls.

### 9.2 Backup strategy

The platform must define:

- Database backup frequency.
- Point-in-time recovery window.
- Backup encryption.
- Key management.
- Backup access controls.
- Backup retention.
- Off-site or cross-zone storage.
- Object storage versioning where appropriate.
- Backup integrity checks.
- Restore testing schedule.

Backup retention must align with contractual, privacy, and data retention requirements.

### 9.3 Recovery point objective

Recovery Point Objective (RPO) is the maximum acceptable data loss measured in time.

Proposed initial targets:

| Data category | Illustrative RPO |
|---|---:|
| Connector metadata | 15 minutes |
| Connector configuration | 15 minutes |
| Execution metadata | 5 minutes |
| Idempotency records | 5 minutes |
| Audit records | Near-zero loss objective |
| Usage metering | 15 minutes |
| Artifacts | 15 minutes |

These are proposed engineering targets, not contractual guarantees.

Mandatory audit records require a durable delivery and acknowledgment design. A backup-only strategy is insufficient for high-value security events.

### 9.4 Recovery time objective

Recovery Time Objective (RTO) is the maximum acceptable time to restore a service.

Proposed initial targets:

| Service | Illustrative RTO |
|---|---:|
| Integration Management API | 1 hour |
| Tool Execution Gateway | 1 hour |
| Connector workers | 2 hours |
| Connector registry | 1 hour |
| Execution metadata database | 1 hour |
| Audit service | 1 hour |
| Regional recovery | 4–24 hours, depending on deployment |

Targets must be validated through operational exercises and business impact analysis.

## 10. Disaster recovery scenarios

### 10.1 Availability-zone failure

Expected response:

1. Load balancer removes unhealthy instances.
2. Remaining instances continue serving traffic.
3. Worker pools recover or redistribute jobs.
4. Database and broker failover mechanisms activate where necessary.
5. Operators verify service health and data consistency.

The architecture should minimize manual intervention for routine zone failures.

### 10.2 Database failure

Expected response:

1. Detect database health failure.
2. Stop new operations that require unavailable durable state.
3. Fail over to an approved database replica.
4. Validate database consistency.
5. Re-establish application connections.
6. Reconcile incomplete operations.
7. Resume execution only after recovery checks pass.

The platform must not execute untracked external writes while authoritative operation state is unavailable.

### 10.3 Message broker failure

Expected response:

1. Stop or limit new job admission if durable enqueue is unavailable.
2. Preserve accepted operation records.
3. Restore broker availability.
4. Resume consumers.
5. Reconcile jobs that may have been delivered but not acknowledged.
6. Deduplicate using stable operation identifiers.

The API must not report successful durable acceptance before the operation has been safely persisted and queued according to the defined contract.

### 10.4 Connector provider outage

Expected response:

1. Detect provider errors and latency.
2. Open the relevant circuit breaker.
3. Stop or limit new calls to the affected provider.
4. Apply bounded retries where safe.
5. Preserve queued work within defined limits.
6. Report degraded connector health.
7. Reconcile operations with unknown outcomes.
8. Resume gradually after recovery.

A provider outage must not cause unbounded retry storms.

### 10.5 Credential service outage

Expected response:

1. Stop new operations that require unavailable credentials.
2. Do not substitute credentials from another tenant.
3. Do not persist credentials in an alternative location.
4. Preserve accepted operation state.
5. Resume only after credential service recovery and validation.

Protected operations must fail closed when the platform cannot establish an authorized credential context.

### 10.6 Regional outage

Expected response:

1. Declare the regional incident.
2. Determine whether failover is permitted by tenant residency policy.
3. Activate the approved recovery environment if configured.
4. Restore or validate database and broker state.
5. Restore credential access through approved mechanisms.
6. Reconcile operations with uncertain external outcomes.
7. Validate audit continuity.
8. Resume service through controlled traffic migration.

## 11. Execution recovery and consistency

Infrastructure recovery does not guarantee that external operations are safe to replay.

The platform must distinguish:

- Operation never started.
- Operation started but no external request was sent.
- External request sent, response received.
- External request sent, response unknown.
- Operation completed and result persisted.
- Operation completed externally but local state was not committed.

For unknown outcomes, the platform must use provider idempotency keys, operation status APIs, or explicit reconciliation procedures.

If the outcome cannot be established safely, the operation must remain in an explicit unknown or reconciliation-required state.

**Critical rule:** Never blindly replay a non-idempotent external write after infrastructure recovery.

## 12. Deployment and release strategy

### 12.1 Deployment principles

- Infrastructure as Code.
- Immutable deployment artifacts.
- Signed container images.
- Automated security scanning.
- Environment-specific configuration.
- Secrets injection through approved services.
- Rolling deployments.
- Health-based rollout gates.
- Rollback procedures.
- Database migration compatibility.

### 12.2 Connector deployment

Connector releases must be independent from the control-plane release.

The platform must support:

- Connector version registration.
- Artifact integrity validation.
- Certification status.
- Staged rollout.
- Rollback to an approved version.
- Version pinning for active operations.
- Deprecation and retirement.

Running operations must retain their declared connector version or use an explicitly compatible migration strategy.

### 12.3 Zero-downtime deployment

The platform should support rolling deployments where possible.

Requirements:

- Backward-compatible database migrations.
- Compatible message schemas.
- Graceful worker shutdown.
- Job visibility and lease recovery.
- API version compatibility.
- Connection draining.
- Readiness checks.
- Rollback validation.

Breaking schema changes must use an expand-and-contract migration strategy.

## 13. Security controls during failover and recovery

Failover must not weaken security.

Required controls:

- Validate workload identity in the recovery environment.
- Reapply network policies.
- Revalidate secrets-manager access.
- Preserve tenant isolation.
- Verify connector artifact integrity.
- Revalidate policy configuration and versions.
- Preserve audit event integrity.
- Prevent stale authorization decisions from being reused beyond their permitted lifetime.
- Reconcile outstanding approvals.
- Verify regional processing restrictions.

A recovered service must not become operational until its security configuration is validated.

## 14. Monitoring and operational readiness

The platform must monitor:

### Availability
- API availability.
- Gateway availability.
- Worker availability.
- Database availability.
- Broker availability.
- Credential service availability.

### Performance
- Request latency.
- Queue age.
- Queue depth.
- Worker saturation.
- Connector execution latency.
- Provider latency.
- Connection pool utilization.

### Isolation
- Tenant quota violations.
- Cross-tenant access denials.
- Unusual resource consumption.
- Unexpected tenant context mismatches.

### Recovery
- Replication lag.
- Backup age.
- Backup failures.
- Restore test results.
- Recovery duration.
- Unreconciled operations.
- Dead-letter queue growth.

Operational dashboards must distinguish platform health from individual connector/provider health.

## 15. Disaster recovery testing

Disaster recovery must be tested, not merely documented.

Required exercises:

| Exercise | Expected validation |
|---|---|
| API instance termination | Traffic moves to healthy instances |
| Worker termination | Jobs are recovered safely |
| Database failover | State remains consistent |
| Broker outage | Jobs are not silently lost |
| Redis outage | Durable state remains authoritative |
| Provider outage | Circuit breakers and bounded retries work |
| Credential service outage | Protected operations fail closed |
| Availability-zone failure | Services recover within target |
| Backup restore | Data can be restored and verified |
| Regional recovery | Residency and security controls remain enforced |
| Duplicate delivery | Side effects are not unintentionally repeated |
| Unknown external outcome | Reconciliation process works |

Testing should occur in non-production environments first. Production resilience exercises require an approved plan and controlled blast radius.

## 16. Backend implementation boundaries

Recommended logical modules:

```text
backend/src/agent_harness/
  integrations/
    deployment/
    tenancy/
    scheduling/
    runtime_isolation/
    resilience/
    recovery/
    health/
    operations/
```

Shared infrastructure services:

```text
infrastructure/
  database/
  messaging/
  cache/
  object-storage/
  secrets/
  observability/
  deployment/
  backup/
  disaster-recovery/
```

The initial deployment should remain modular. Separate services only when scaling, isolation, ownership, or reliability requirements justify it.

## 17. Frontend requirements

The administration interface should include an Integration Operations area.

### 17.1 Deployment overview

- Deployment model.
- Active region.
- Availability status.
- Service health.
- Worker pool status.
- Broker and database status.

### 17.2 Tenant operations

- Tenant deployment placement.
- Isolation profile.
- Resource quotas.
- Connector assignments.
- Usage and saturation.
- Tenant-level health.

### 17.3 Recovery operations

- Backup status.
- Last successful backup.
- Replication health.
- Recovery readiness.
- DR test history.
- Outstanding reconciliation operations.

### 17.4 Access control

Recovery actions must require explicit operational permissions.

High-impact operations must require confirmation, authorization, and audit recording.

The UI must not expose secrets or permit unauthorized cross-tenant inspection.

## 18. Non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-010-001 | Support shared multi-tenant deployment. | P0 |
| INT-010-002 | Enforce tenant isolation across data and execution. | P0 |
| INT-010-003 | Derive tenant identity from trusted authentication context. | P0 |
| INT-010-004 | Support tenant-aware worker scheduling and quotas. | P0 |
| INT-010-005 | Support durable execution state and recovery. | P0 |
| INT-010-006 | Support horizontally scalable APIs and workers. | P0 |
| INT-010-007 | Provide health and readiness checks. | P0 |
| INT-010-008 | Support database backup and point-in-time recovery. | P0 |
| INT-010-009 | Support durable broker delivery and recovery. | P0 |
| INT-010-010 | Prevent unsafe replay of uncertain external writes. | P0 |
| INT-010-011 | Preserve audit integrity during failure and recovery. | P0 |
| INT-010-012 | Enforce connector runtime resource isolation. | P0 |
| INT-010-013 | Define and monitor RPO and RTO targets. | P1 |
| INT-010-014 | Support dedicated tenant deployment. | P1 |
| INT-010-015 | Support customer-hosted or hybrid connector execution. | P1 |
| INT-010-016 | Support regional deployment and residency-aware routing. | P1 |
| INT-010-017 | Provide controlled regional failover. | P1 |
| INT-010-018 | Provide automated backup verification. | P1 |
| INT-010-019 | Support DR exercises and reporting. | P1 |
| INT-010-020 | Support connector release rollback and version pinning. | P1 |
| INT-010-021 | Provide advanced tenant-aware fairness scheduling. | P1 |
| INT-010-022 | Support active-passive regional recovery. | P2 |
| INT-010-023 | Support active-active regional deployment where justified. | P2 |
| INT-010-024 | Support stronger microVM isolation for high-risk extensions. | P2 |
| INT-010-025 | Provide automated DR orchestration and readiness validation. | P2 |

## 19. Implementation roadmap

### Phase 1 — Secure shared deployment

- Define deployment topology.
- Implement tenant context propagation.
- Implement database tenant isolation.
- Implement tenant-aware job metadata.
- Establish API and worker health checks.
- Establish backup and restore procedures.
- Implement durable execution state.
- Validate idempotency and recovery.

### Phase 2 — High availability

- Deploy multiple API and gateway instances.
- Establish HA database and broker configuration.
- Implement worker leases and graceful shutdown.
- Add circuit breakers and bulkheads.
- Establish operational dashboards.
- Run component failure tests.

### Phase 3 — Enterprise isolation

- Introduce dedicated worker pools.
- Support dedicated tenant deployment.
- Add customer-hosted connector runtime.
- Introduce stronger runtime isolation profiles.
- Establish tenant-specific network policies.

### Phase 4 — Regional resilience

- Define regional deployment profiles.
- Establish residency-aware routing.
- Implement regional backups and recovery.
- Test controlled regional failover.
- Validate cross-region security and audit continuity.

### Phase 5 — Advanced operations

- Automate recovery readiness checks.
- Introduce advanced capacity-aware scheduling.
- Evaluate active-active deployment only where business requirements justify its complexity.
- Automate controlled DR workflows.

## 20. Definition of Done

- [ ] Deployment topology and service responsibilities are documented.
- [ ] Shared multi-tenant deployment is implemented.
- [ ] Tenant identity is derived from trusted authentication context.
- [ ] Database isolation is enforced and tested.
- [ ] Tenant-aware scheduling and quotas are implemented.
- [ ] Connector runtime isolation is enforced.
- [ ] APIs and workers scale independently.
- [ ] Database and broker recovery procedures are tested.
- [ ] Execution state survives worker failure.
- [ ] Unknown external outcomes are reconciled safely.
- [ ] Backups are encrypted and restore-tested.
- [ ] RPO and RTO targets are approved and measured.
- [ ] Audit integrity is validated during recovery.
- [ ] Operational dashboards and alerts are available.
- [ ] DR runbooks are documented.
- [ ] Failure-injection exercises are completed.
- [ ] Recovery procedures preserve tenant isolation and security policies.

## 21. Architecture decisions

### ADR-INT-010-001 — Shared multi-tenant deployment first

**Decision:** Start with shared infrastructure and strict logical tenant isolation.

**Rationale:** Provides a cost-effective initial architecture while preserving a path to dedicated deployment.

### ADR-INT-010-002 — PostgreSQL as authoritative operation state

**Decision:** PostgreSQL stores authoritative connector and execution metadata.

**Rationale:** Prevents cache or worker memory from becoming the sole source of durable state.

### ADR-INT-010-003 — Independent connector worker scaling

**Decision:** Connector workers scale independently from APIs and other platform services.

**Rationale:** External integration workloads have different latency, concurrency, and resource characteristics.

### ADR-INT-010-004 — Container isolation as initial baseline

**Decision:** Use isolated connector containers initially, with stronger isolation profiles for higher-risk workloads.

**Rationale:** Balances security and operational complexity.

### ADR-INT-010-005 — Controlled regional failover

**Decision:** Regional failover must respect tenant residency and processing policies.

**Rationale:** Availability must not override data protection or contractual restrictions.

### ADR-INT-010-006 — Explicit reconciliation after uncertain operations

**Decision:** Unknown external operation outcomes require reconciliation before replay.

**Rationale:** Infrastructure recovery cannot guarantee that a remote side effect did not occur.

### ADR-INT-010-007 — Active-passive before active-active

**Decision:** Prefer active-passive regional recovery before considering active-active.

**Rationale:** Simplifies consistency, operation ownership, and side-effect safety.

## 22. Final architectural decision

The Enterprise Integration Layer will initially use a shared, multi-tenant deployment with strict tenant isolation, independently scalable connector workers, durable execution state, and isolated connector runtimes.

The platform will use PostgreSQL for authoritative metadata and operation state, a durable message broker for asynchronous execution, and approved secrets-management infrastructure for credentials.

High availability will be introduced through redundant API and worker instances, managed database and broker resilience, health-based recovery, and tested backup procedures.

Dedicated tenant deployments, customer-hosted execution, and regional disaster recovery will be supported as enterprise deployment profiles.

Active-active regional execution and advanced isolation technologies will be introduced only when validated business and operational requirements justify their complexity.

**The governing principle is that availability and scalability must never compromise tenant isolation, execution integrity, data residency, or the safety of external side effects.**
