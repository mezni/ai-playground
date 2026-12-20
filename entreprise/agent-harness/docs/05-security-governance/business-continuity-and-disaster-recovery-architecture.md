# Business Continuity & Disaster Recovery Architecture

**Document ID:** DOC-37  
**File:** `docs/05-security-governance/business-continuity-and-disaster-recovery-architecture.md`  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Reliability & Resilience Architecture

---

## 1. Purpose

This document defines the Business Continuity (BC) and Disaster Recovery (DR) architecture for the Agent Harness platform.

The platform coordinates autonomous and semi-autonomous agents that execute potentially long-running workflows and interact with external enterprise systems.

A major disruption can affect:

- Platform APIs and frontend.
- Agent and workflow execution workers.
- Message brokers and queued work.
- PostgreSQL metadata and workflow checkpoints.
- Redis and transient coordination state.
- Object storage and generated artifacts.
- LLM Gateway and external model providers.
- Enterprise Integration Layer.
- Secrets management and workload identities.
- Audit, tracing and monitoring infrastructure.

The recovery strategy must preserve business data, execution integrity, security controls and auditability.

The objectives are to:

1. Maintain critical platform capabilities during service disruptions.
2. Minimize data loss.
3. Restore critical services within defined recovery targets.
4. Prevent duplicate or unauthorized external operations during recovery.
5. Recover workflow state safely.
6. Preserve audit and compliance evidence.
7. Support controlled resumption of interrupted executions.
8. Validate recovery through regular exercises.

## 2. Scope

This architecture covers:

- Business impact analysis.
- Business continuity planning.
- Disaster recovery objectives.
- High availability.
- Backup and restoration.
- Database recovery.
- Object storage recovery.
- Message broker recovery.
- Workflow checkpoint recovery.
- Worker and compute recovery.
- Regional disaster recovery.
- External dependency failures.
- Execution resumption and reconciliation.
- Recovery testing.
- Disaster declaration and communication.
- Recovery governance.

It does not define detailed incident investigation procedures, which are covered by the Incident Response & Security Operations Architecture.

## 3. Business Continuity Principles

### 3.1 Design for failure

Every infrastructure dependency must have a documented failure behavior.

The platform must not assume that PostgreSQL, Redis, brokers, LLM providers, connectors or workers are always available.

### 3.2 Protect durable state

Business-critical workflow state, execution metadata, agent definitions, configuration and audit records must be persisted using appropriate durable storage.

In-memory worker state must never be the only copy of critical execution state.

### 3.3 Recover safely, not just quickly

Restoring service availability is not sufficient if recovery causes:

- Duplicate enterprise operations.
- Lost approvals.
- Incorrect workflow transitions.
- Unauthorized tool execution.
- Inconsistent checkpoints.
- Missing audit evidence.

Recovery must preserve business and security invariants.

### 3.4 Separate availability from durability

High availability reduces service interruption.

Backup and disaster recovery protect against data loss, corruption and regional failure.

Replication alone is not a substitute for backups.

### 3.5 Controlled degradation

When non-critical dependencies fail, the platform should preserve unaffected functionality.

For example:

- Agent catalog browsing may remain available when an LLM provider is unavailable.
- Historical execution inspection may remain available when workers are down.
- New executions may be blocked while existing execution state remains accessible.

### 3.6 Recovery must preserve governance

After a disaster, the platform must restore:

- Identity and access controls.
- Policy enforcement.
- Tool authorization.
- Tenant isolation.
- Secrets protection.
- Audit generation.
- Approval requirements.

The platform must never restore execution capability by bypassing security controls.

## 4. Business Impact Analysis

The platform should classify services according to their business criticality.

| Service | Business impact if unavailable | Recovery priority |
|---|---|---|
| Authentication and IAM | Users and workloads cannot securely access the platform | Critical |
| Control Plane API | Users cannot manage agents or submit executions | Critical |
| Workflow state and persistence | Execution continuity and consistency are affected | Critical |
| Agent execution workers | New and running work cannot progress | High |
| Message broker | Execution scheduling and event delivery are interrupted | Critical |
| Integration Layer | Agents cannot interact with enterprise systems | High |
| Audit subsystem | Accountability and security evidence are affected | Critical |
| PostgreSQL | Core platform state is unavailable | Critical |
| Object storage | Artifacts and supporting documents may be unavailable | High |
| LLM Gateway | Agent reasoning may be unavailable | High |
| Redis | Cache and transient coordination may be degraded | Medium |
| Frontend | User access is reduced, but APIs may remain operational | Medium |
| FinOps | Cost visibility and budget enforcement may be affected | High |
| Evaluation service | Candidate evaluation and quality analysis are interrupted | Medium |
| Monitoring | Detection and operational diagnosis are impaired | Critical |

Recovery priorities must be validated through business impact analysis.

A service's priority may change based on the customer's deployment model, business process and contractual requirements.

## 5. Recovery Objectives

### 5.1 Definitions

**Recovery Point Objective (RPO)**

The maximum acceptable amount of data loss measured in time.

**Recovery Time Objective (RTO)**

The target maximum time to restore a service after a disruption.

**Maximum Tolerable Period of Disruption (MTPD)**

The maximum period a business process can remain unavailable before unacceptable business impact occurs.

**Recovery Service Level Objective**

The measurable target for restoring a specific service or capability.

### 5.2 Initial proposed targets

The following are initial architectural targets, not contractual commitments.

| Component | Proposed RPO | Proposed RTO |
|---|---:|---:|
| PostgreSQL platform metadata | 15 minutes | 4 hours |
| Workflow state and checkpoints | 15 minutes | 4 hours |
| Agent definitions and configuration | 15 minutes | 4 hours |
| Audit records | Near-zero for critical events | 4 hours |
| Object storage artifacts | 1 hour | 4 hours |
| Message broker | 15 minutes | 2 hours |
| Redis transient state | Best effort | 2 hours |
| Control Plane API | Configuration-dependent | 2 hours |
| Execution workers | No durable state loss | 2 hours |
| Integration Layer | Dependency-dependent | 4 hours |

The exact targets depend on storage technology, replication configuration, infrastructure provider and operating model.

### 5.3 Critical distinction

RPO and RTO must be defined for business capabilities, not just infrastructure components.

For example, restoring PostgreSQL does not guarantee that a workflow can safely resume.

Workflow recovery also depends on:

- Checkpoint consistency.
- Broker message recovery.
- Worker availability.
- Connector credentials.
- External operation reconciliation.
- Policy and approval state.

### 5.4 Target validation

Before production, validate proposed objectives through:

- Infrastructure testing.
- Backup restoration.
- Database failover.
- Regional recovery exercises.
- Workflow recovery tests.
- External operation reconciliation.

If the platform cannot meet a proposed target, document the gap and obtain business acceptance.

## 6. Availability Architecture

### 6.1 High-level architecture

```mermaid id="8q6qfv"
flowchart TB
    USERS["Users and Administrators"]

    subgraph PRIMARY["Primary Deployment Region"]
        LB["Load Balancer / Ingress"]

        subgraph CONTROL["Control Plane"]
            FE["React Frontend"]
            API["FastAPI Instances"]
            IAM["IAM and Policy Services"]
        end

        subgraph EXEC["Execution Plane"]
            BROKER["Message Broker"]
            WORKERS["Agent and Workflow Workers"]
            INTEGRATION["Integration Workers"]
        end

        DB[("PostgreSQL HA")]
        REDIS[("Redis")]
        OBJECT[("Object Storage")]
        AUDIT[("Audit Store")]
    end

    subgraph DR["Disaster Recovery Region"]
        DRAPI["Standby Control Plane"]
        DRWORKERS["Standby Workers"]
        DRDB[("Database Replica / Backup")]
        DROBJ[("Replicated Object Storage")]
        DRBROKER["Recoverable Broker"]
    end

    USERS --> LB
    LB --> FE
    LB --> API
    API --> IAM
    API --> BROKER
    BROKER --> WORKERS
    WORKERS --> DB
    WORKERS --> INTEGRATION
    WORKERS --> OBJECT
    API --> DB
    API --> REDIS
    WORKERS --> AUDIT

    DB -. "Replication / Recovery" .-> DRDB
    OBJECT -. "Replication" .-> DROBJ
    BROKER -. "Replication / Recovery" .-> DRBROKER

    DRAPI --> DRDB
    DRWORKERS --> DRBROKER
```

### 6.2 Primary region

The primary region hosts:

- Frontend and API instances.
- IAM and policy services.
- Workflow and agent workers.
- Message broker.
- PostgreSQL.
- Redis.
- Object storage.
- Audit and telemetry services.

Deploy critical stateless components across multiple availability zones where supported.

### 6.3 Disaster recovery region

The DR region should contain sufficient infrastructure and replicated or recoverable data to restore critical platform capabilities.

It may use:

- Warm standby.
- Pilot light.
- Cold standby.

For the initial architecture, a warm standby model is recommended where business requirements justify the additional cost.

### 6.4 Active-passive recommendation

Start with an active-passive regional recovery model.

Advantages:

- Simpler operational model.
- Reduced split-brain risk.
- Easier database consistency management.
- Easier workflow ownership.
- Lower implementation complexity than active-active execution.

Active-active regional execution should be considered only after the platform can guarantee safe workflow ownership, idempotency, global coordination and data consistency.

## 7. Control Plane Recovery

The Control Plane includes:

- API Gateway and FastAPI services.
- Agent and workflow catalog.
- Configuration management.
- IAM integration.
- Policy management.
- Administration services.

### Recovery strategy

- Deploy stateless API instances across availability zones.
- Store persistent configuration in PostgreSQL.
- Externalize secrets to an enterprise secrets manager.
- Store agent definitions in version-controlled or durable storage.
- Maintain deployment artifacts in a trusted registry.
- Recreate API instances through infrastructure automation.
- Validate authentication and authorization before accepting traffic.

The frontend should be deployable independently from backend services.

During partial outages, the platform may expose read-only administration and execution history if the required dependencies remain available.

## 8. Database Recovery

PostgreSQL is a critical dependency.

It stores:

- Tenant metadata.
- Users and access configuration references.
- Agent definitions and versions.
- Workflow definitions.
- Execution metadata.
- Workflow checkpoints.
- Approval records.
- Integration configuration references.
- Policy metadata.
- Cost and usage records.
- Audit references and other platform records.

### 8.1 Database protection

Use an appropriate combination of:

- High-availability database deployment.
- Automated backups.
- Point-in-time recovery.
- Transaction log archiving.
- Replication.
- Backup encryption.
- Independent backup storage.
- Periodic restoration tests.

### 8.2 Backup strategy

Recommended initial approach:

| Backup type | Purpose |
|---|---|
| Full backup | Complete database recovery |
| Incremental backup | Reduce backup time and storage |
| WAL archiving | Point-in-time recovery |
| Logical export | Selective recovery and portability |
| Cross-region backup | Regional disaster protection |

Actual implementation should follow the capabilities of the selected PostgreSQL hosting or backup solution.

### 8.3 Point-in-time recovery

The platform should support restoring PostgreSQL to a known recovery point.

This is important for:

- Accidental deletion.
- Data corruption.
- Unauthorized modification.
- Application defects.
- Database compromise.

Recovery must be performed into an isolated environment first where necessary.

### 8.4 Database failover

When the primary database becomes unavailable:

1. Detect the failure.
2. Validate replica health.
3. Confirm the failover decision.
4. Promote the selected replica.
5. Reconfigure application connections.
6. Validate data consistency.
7. Verify authorization and tenant isolation.
8. Resume controlled platform operations.

Automatic failover is acceptable when the database service provides reliable consistency and fencing mechanisms.

### 8.5 Backup protection

Backups must:

- Be encrypted.
- Have restricted access.
- Be protected against deletion.
- Be stored separately from the primary environment.
- Follow retention policies.
- Be periodically restored and verified.

A compromised production administrator must not automatically have unrestricted authority to delete all backups.

## 9. Workflow and Execution Recovery

This is one of the most important areas for an agent execution platform.

Agent workflows may run for minutes or hours, invoke multiple agents, call external APIs, and pause for human approval.

The platform must recover workflow state without assuming that interrupted work can simply restart from the beginning.

### 9.1 Durable workflow state

Persist:

- Workflow ID and version.
- Execution ID.
- Current state.
- Completed steps.
- Pending steps.
- Agent invocation history.
- Checkpoint references.
- Retry information.
- Approval state.
- Tool operation references.
- Execution limits and usage.
- Framework and adapter version.

### 9.2 Worker failure

If a worker fails:

1. Detect the worker failure.
2. Mark the worker unavailable.
3. Preserve its last durable checkpoint.
4. Requeue eligible work.
5. Acquire workflow ownership safely.
6. Resume from a valid checkpoint.
7. Verify execution constraints.
8. Continue under the original workflow and framework version.

A workflow must not silently switch from one execution framework to another during recovery.

### 9.3 Checkpoint recovery

Checkpoint persistence must be atomic or otherwise designed to avoid inconsistent state.

A checkpoint should identify:

- Workflow execution.
- Workflow version.
- Framework and adapter version.
- State version.
- Completed operations.
- Pending operations.
- Timestamp.
- Integrity metadata where required.

The framework adapter must provide a stable checkpoint contract to the harness.

### 9.4 External side effects

A major risk is retrying an operation that already succeeded in an external system.

Example:

An agent submits a pull request, but the worker crashes before recording the successful response.

On recovery, the workflow must not blindly submit another pull request.

Use:

- Idempotency keys.
- External operation identifiers.
- Operation status reconciliation.
- Deduplication.
- Durable tool operation records.
- Explicit retry classification.

For operations that cannot be made idempotent, implement a reconciliation or human review step before retrying.

### 9.5 Recovery of interrupted executions

Classify interrupted execution steps:

| Step status | Recovery behavior |
|---|---|
| Not started | Safe to schedule |
| Started, no external side effect | Resume or retry |
| External operation submitted | Reconcile external state |
| External operation confirmed | Mark completed |
| Result uncertain | Do not blindly retry |
| Human approval pending | Restore pending approval |
| Cancelled | Do not resume automatically |
| Failed permanently | Follow workflow recovery policy |

### 9.6 Framework version consistency

At workflow creation, record:

- Workflow definition version.
- Agent definition versions.
- Execution framework.
- Adapter version.
- Checkpoint format version.

Recovery must use compatible versions.

If compatibility cannot be guaranteed, require an explicit migration or controlled restart.

## 10. Message Broker Recovery

The message broker handles asynchronous execution and event delivery.

Its recovery strategy must protect:

- Execution submission messages.
- Workflow scheduling.
- Integration operations.
- Retry messages.
- Event notifications.
- Dead-letter messages.

### 10.1 Broker resilience

Use:

- Durable queues.
- Persistent messages.
- Replicated broker infrastructure.
- Publisher confirmations.
- Consumer acknowledgements.
- Dead-letter queues.
- Monitoring of queue depth and message age.

### 10.2 Message delivery semantics

Assume at-least-once delivery unless the selected broker and end-to-end design prove stronger guarantees.

The application must tolerate duplicate message delivery.

Use:

- Unique message IDs.
- Idempotent consumers.
- Execution-level deduplication.
- Transactional outbox/inbox patterns where appropriate.
- Explicit acknowledgement after durable processing.

### 10.3 Broker outage

When the broker becomes unavailable:

- Stop accepting work that cannot be durably scheduled.
- Preserve execution requests in a reliable persistence layer where supported.
- Return a controlled response to clients.
- Avoid silently accepting requests that will be lost.
- Restore the broker.
- Reconcile pending work.
- Resume consumers gradually.

### 10.4 Broker disaster recovery

Broker recovery must consider:

- Queue definitions.
- Exchange and routing configuration.
- Durable messages.
- Consumer state.
- Dead-letter queues.
- Message ordering requirements.
- Duplicate delivery.

Do not assume that restoring broker infrastructure restores application-level execution consistency.

## 11. Object Storage Recovery

Object storage contains:

- Execution artifacts.
- Generated documents.
- Agent attachments.
- Evaluation datasets.
- Evidence packages.
- Logs or trace payloads where configured.
- Exported reports.

### 11.1 Protection strategy

Use:

- Versioning where supported.
- Cross-region replication.
- Encryption.
- Access policies.
- Retention controls.
- Independent backups for critical artifacts.
- Integrity checks.

### 11.2 Artifact consistency

Database records may reference object storage artifacts.

The recovery process must ensure that referenced artifacts are available and valid.

Use artifact metadata containing:

- Artifact ID.
- Tenant ID.
- Object key.
- Content hash.
- Size.
- Creation time.
- Version.
- Classification.
- Retention policy.

### 11.3 Missing artifact handling

If an artifact is missing or fails integrity verification:

- Do not silently return an empty artifact.
- Mark the artifact as unavailable or corrupted.
- Record the event.
- Alert operators when business-critical.
- Apply the documented recovery procedure.

## 12. Redis Recovery

Redis is intended for cache, transient coordination and selected short-lived state.

It must not be the sole persistence layer for critical workflow or business state.

### Recovery strategy

- Recreate cache entries from durable sources.
- Re-establish transient coordination.
- Validate distributed locks and leases.
- Expire stale coordination records.
- Verify worker ownership before resuming execution.
- Rebuild derived state.

A restored Redis instance must not automatically be trusted to contain valid locks or ownership information after a prolonged outage.

Use durable workflow ownership and fencing mechanisms to prevent stale workers from continuing execution.

## 13. LLM Gateway and Provider Recovery

The LLM Gateway must support controlled degradation when a model provider is unavailable.

### Recovery capabilities

- Provider health checks.
- Configured provider failover.
- Model availability monitoring.
- Rate-limit handling.
- Bounded retries.
- Circuit breakers.
- Request timeout controls.
- Usage and cost attribution.
- Provider-specific configuration.

### Model failover constraints

A fallback model may behave differently.

Changing providers or models can affect:

- Output quality.
- Structured output compliance.
- Tool selection.
- Latency.
- Cost.
- Safety behavior.

For active workflows, failover must respect the workflow's approved model policy.

Record the actual provider and model used for each request.

If a workflow requires a specific model version, do not silently substitute another model.

## 14. Enterprise Integration Recovery

The Integration Layer may depend on customer-owned systems outside the platform's control.

Examples:

- GitHub or GitLab.
- Jira.
- SharePoint.
- Data platforms.
- Cloud services.
- Internal REST APIs.
- MCP servers.

### Recovery strategy

- Monitor connector health.
- Apply circuit breakers.
- Use bounded retries.
- Respect external rate limits.
- Persist operation identifiers.
- Reconcile uncertain external operations.
- Refresh or rotate credentials when required.
- Restore connector workers independently.

### External dependency failure

When an external system is unavailable:

- Keep the workflow in a recoverable waiting or retry state.
- Avoid uncontrolled retry loops.
- Preserve pending operations.
- Notify users where appropriate.
- Resume only when dependency health is restored.

The platform cannot guarantee the recovery time of external enterprise systems.

## 15. Audit and Security Recovery

Audit records are critical evidence and must be included in the recovery strategy.

### Requirements

- Protect audit storage independently.
- Back up audit records.
- Preserve integrity checkpoints.
- Replicate critical audit data.
- Verify integrity after restoration.
- Restore access controls before enabling audit queries.
- Record disaster recovery operations.
- Monitor missing or delayed events.

### Recovery constraint

The platform must not resume sensitive enterprise operations if it cannot satisfy required audit evidence guarantees.

Security controls must be validated before execution workers resume.

## 16. Regional Disaster Recovery

### 16.1 Disaster scenarios

The architecture must consider:

- Availability-zone failure.
- Primary database failure.
- Regional infrastructure failure.
- Object storage outage.
- Broker outage.
- Network isolation.
- Identity provider outage.
- Secrets manager outage.
- Cloud provider outage.
- Regional security incident.

### 16.2 Regional failover sequence

```mermaid id="j82j2q"
sequenceDiagram
    participant MON as Monitoring
    participant OPS as Operations
    participant DR as DR Environment
    participant DB as Database
    participant BROKER as Message Broker
    participant WORKER as Execution Workers
    participant API as Control Plane

    MON->>OPS: Primary region failure detected
    OPS->>OPS: Assess and declare disaster
    OPS->>DR: Activate DR environment
    OPS->>DB: Validate and promote recoverable database
    DB-->>OPS: Database recovery confirmed
    OPS->>BROKER: Restore broker and queues
    BROKER-->>OPS: Broker recovery confirmed
    OPS->>DR: Restore object storage access
    OPS->>API: Validate IAM and policies
    OPS->>WORKER: Start workers in restricted mode
    WORKER->>DB: Reconcile pending executions
    WORKER-->>OPS: Recovery validation complete
    OPS->>API: Enable controlled traffic
```

### 16.3 Failover controls

Before activating the DR region:

- Confirm the primary region is unavailable or safely isolated.
- Prevent split-brain database ownership.
- Fence old workers and execution schedulers.
- Confirm replica consistency.
- Validate secrets and workload identity.
- Validate policy and authorization services.
- Reconcile pending executions.
- Confirm audit persistence.

### 16.4 Failback

Returning to the primary region requires a controlled process.

It must include:

1. Primary environment health validation.
2. Data synchronization.
3. Replication consistency checks.
4. Workflow ownership transfer.
5. Worker fencing.
6. Traffic migration.
7. Monitoring.
8. Final recovery confirmation.

Failback must not occur automatically without validating data consistency and execution ownership.

## 17. Backup and Recovery Policy

### 17.1 Backup catalogue

Maintain an inventory of:

- PostgreSQL databases.
- Agent definitions.
- Workflow definitions.
- Configuration.
- Audit records.
- Object storage.
- Broker configuration and required messages.
- Policy versions.
- Deployment configuration.
- Infrastructure-as-code.
- Required secrets-manager configuration and recovery material.

Secrets themselves must be protected using the secrets management architecture, not copied into ordinary backups.

### 17.2 Backup security

Backups must be:

- Encrypted in transit and at rest.
- Access-controlled.
- Protected from unauthorized deletion.
- Stored independently from primary infrastructure.
- Monitored.
- Covered by retention policies.
- Tested through restoration.

### 17.3 Backup monitoring

Monitor:

- Backup completion.
- Backup age.
- Backup size anomalies.
- Replication lag.
- WAL archive continuity.
- Restore test results.
- Backup integrity failures.
- Retention policy compliance.

A successful backup job does not prove that the backup is restorable.

### 17.4 Restore validation

After restoration, verify:

- Database integrity.
- Object availability.
- Artifact hashes.
- Workflow checkpoint consistency.
- Broker configuration.
- IAM and policy configuration.
- Tenant isolation.
- Audit integrity.
- Execution reconciliation.

## 18. Business Continuity During Partial Outages

The platform should define degraded operating modes.

| Failure | Recommended behavior |
|---|---|
| LLM provider unavailable | Pause affected agent calls or use approved fallback |
| Integration unavailable | Hold dependent workflow steps |
| Execution workers unavailable | Preserve queued work and block unsafe submissions |
| PostgreSQL unavailable | Stop operations requiring durable state |
| Redis unavailable | Rebuild transient state; avoid relying on stale locks |
| Broker unavailable | Reject or durably stage new execution requests |
| Audit store unavailable | Block protected operations requiring durable audit |
| Frontend unavailable | Keep APIs operational if safe |
| Evaluation unavailable | Continue approved production workflows; block releases requiring evaluation gates |
| FinOps unavailable | Enforce locally available hard quotas or stop work where budget guarantees cannot be maintained |
| Monitoring unavailable | Activate alternate alerting and consider restricting high-risk operations |

Degraded operation must be explicit and visible to users and operators.

## 19. Recovery Governance

### 19.1 Recovery roles

| Role | Responsibility |
|---|---|
| Business Owner | Determines business recovery priorities |
| Incident Commander | Coordinates major incident response |
| Platform Operations | Restores infrastructure and platform services |
| Database Administrator | Restores database and verifies consistency |
| Security Lead | Validates security controls and evidence |
| Application Lead | Validates API, workflow and agent functionality |
| Integration Owner | Validates external connectivity |
| Compliance Owner | Reviews evidence and retention requirements |

### 19.2 Disaster declaration

A disaster declaration must identify:

- Affected environment.
- Business impact.
- Scope of failure.
- Recovery strategy.
- Recovery owner.
- Target RTO and RPO.
- Security implications.
- Communication plan.

### 19.3 Recovery approval

Critical service restoration must be approved by authorized personnel after defined validation.

Production execution should remain restricted until required identity, policy, audit and tenant isolation controls are operational.

## 20. Recovery Testing Strategy

Disaster recovery must be tested regularly.

### 20.1 Test types

| Test | Purpose |
|---|---|
| Backup restoration | Verify backup usability |
| Database failover | Validate database availability |
| Point-in-time recovery | Validate recovery from corruption or deletion |
| Worker crash simulation | Validate workflow resumption |
| Broker outage | Validate durable scheduling and replay |
| Object storage recovery | Validate artifact availability |
| Availability-zone failure | Validate infrastructure resilience |
| Regional disaster exercise | Validate DR activation |
| Credential recovery | Validate secure secret restoration |
| Workflow reconciliation | Validate external operation safety |
| Audit recovery | Validate evidence completeness and integrity |
| Full DR exercise | Validate end-to-end recovery |

### 20.2 Recovery exercise process

1. Define the scenario.
2. Define expected RPO and RTO.
3. Obtain approval.
4. Prepare isolated test conditions.
5. Execute the failure simulation.
6. Restore services.
7. Validate data and security.
8. Measure actual recovery time.
9. Record gaps.
10. Create remediation actions.

### 20.3 Test frequency

Proposed baseline:

- Backup restoration: monthly.
- Database failover: quarterly.
- Workflow recovery: quarterly.
- Regional DR exercise: at least annually.
- Critical recovery procedure review: quarterly.
- Recovery plan review: annually and after major architecture changes.

Actual frequency must be validated against customer and regulatory requirements.

### 20.4 Production safety

Recovery testing must not disrupt production or expose production data.

Use isolated environments and sanitized datasets where possible.

Any production failover exercise requires an approved change plan and rollback procedure.

## 21. Monitoring and Recovery Metrics

| Metric | Purpose |
|---|---|
| backup_success_rate | Backup reliability |
| backup_age_seconds | Age of latest successful backup |
| database_replication_lag | Database recovery-point exposure |
| object_replication_lag | Artifact recovery-point exposure |
| broker_recovery_lag | Message recovery delay |
| workflow_recovery_success_rate | Successful workflow restoration |
| execution_reconciliation_failures | Uncertain external operations |
| actual_rpo_seconds | Measured data-loss window |
| actual_rto_seconds | Measured restoration duration |
| recovery_test_success_rate | Recovery exercise effectiveness |
| audit_recovery_failures | Audit evidence recovery issues |

Recovery objectives should be measured and reviewed, not simply documented.

## 22. Recommended Backend and Infrastructure Structure

```text
infrastructure/
├── environments/
│   ├── development/
│   ├── staging/
│   ├── production/
│   └── disaster-recovery/
├── modules/
│   ├── networking/
│   ├── compute/
│   ├── database/
│   ├── message-broker/
│   ├── object-storage/
│   ├── secrets/
│   ├── monitoring/
│   └── backup/
├── backup/
│   ├── database/
│   ├── object-storage/
│   └── audit/
├── recovery/
│   ├── database-restore/
│   ├── broker-recovery/
│   ├── workflow-recovery/
│   ├── regional-failover/
│   └── validation/
└── runbooks/
    ├── database-failure.md
    ├── broker-failure.md
    ├── worker-failure.md
    ├── regional-failure.md
    ├── object-storage-failure.md
    └── full-platform-recovery.md
```

Logical application support:

```text
backend/src/agent_harness/
└── resilience/
    ├── health/
    │   ├── dependency_health.py
    │   └── readiness_service.py
    ├── recovery/
    │   ├── recovery_coordinator.py
    │   ├── workflow_recovery.py
    │   └── execution_reconciliation.py
    ├── idempotency/
    │   ├── idempotency_service.py
    │   └── operation_registry.py
    └── failover/
        ├── provider_failover.py
        └── dependency_circuit_breaker.py
```

Infrastructure automation should own environment provisioning and recovery orchestration where appropriate. The application layer should expose safe recovery interfaces and execution reconciliation capabilities.

## 23. Business Continuity Requirements

| ID | Requirement | Priority |
|---|---|---|
| BCDR-001 | The platform must define business recovery objectives. | Must |
| BCDR-002 | Critical services must have documented RPO and RTO targets. | Must |
| BCDR-003 | PostgreSQL must support backup and point-in-time recovery. | Must |
| BCDR-004 | Critical artifacts must be protected against regional loss. | Must |
| BCDR-005 | Audit evidence must be included in disaster recovery planning. | Must |
| BCDR-006 | Critical platform configuration must be recoverable. | Must |
| BCDR-007 | Workers must recover without relying on in-memory execution state. | Must |
| BCDR-008 | Workflow recovery must use durable checkpoints. | Must |
| BCDR-009 | Interrupted external operations must be reconciled before retry. | Must |
| BCDR-010 | Message processing must tolerate duplicate delivery. | Must |
| BCDR-011 | Broker recovery must preserve or safely reconstruct pending work. | Must |
| BCDR-012 | The platform must support controlled regional failover. | Should |
| BCDR-013 | Failover must prevent split-brain execution ownership. | Must |
| BCDR-014 | Recovery must restore identity and authorization controls. | Must |
| BCDR-015 | Recovery must validate tenant isolation. | Must |
| BCDR-016 | The platform must support controlled degraded operation. | Must |
| BCDR-017 | Recovery procedures must be documented. | Must |
| BCDR-018 | Backup restoration must be tested regularly. | Must |
| BCDR-019 | Regional disaster recovery must be exercised. | Should |
| BCDR-020 | Recovery results must be measured against RPO and RTO. | Must |
| BCDR-021 | Secrets and recovery credentials must be protected independently. | Must |
| BCDR-022 | Recovery actions must generate audit events. | Must |
| BCDR-023 | Service restoration must require defined validation gates. | Must |
| BCDR-024 | Recovery plans must be reviewed after significant architecture changes. | Must |
| BCDR-025 | Recovery testing must validate workflow and external side-effect consistency. | Must |

## 24. Implementation Roadmap

### Phase 1 — Recovery foundations

- Classify critical services.
- Define RPO and RTO targets.
- Implement automated database backups.
- Establish object storage protection.
- Document recovery procedures.
- Monitor backup completion and age.

### Phase 2 — Execution durability

- Implement durable workflow checkpoints.
- Implement idempotency and deduplication.
- Implement external operation reconciliation.
- Validate worker recovery.
- Validate broker recovery.
- Ensure audit evidence survives worker failures.

### Phase 3 — High availability

- Deploy critical services across availability zones.
- Implement database high availability.
- Implement broker resilience.
- Implement service health and readiness checks.
- Validate dependency failover.

### Phase 4 — Regional disaster recovery

- Establish a DR environment.
- Replicate critical data.
- Automate infrastructure provisioning.
- Implement regional failover runbooks.
- Validate secrets and identity recovery.
- Test controlled failover and failback.

### Phase 5 — Continuous resilience assurance

- Conduct regular recovery exercises.
- Measure RPO and RTO.
- Review recovery gaps.
- Improve automation.
- Validate business continuity with stakeholders.

## 25. Definition of Done

The business continuity and disaster recovery architecture is considered implemented when:

- Critical services and dependencies are classified.
- Business-approved RPO and RTO targets exist.
- Database backups and point-in-time recovery are operational.
- Object storage and audit evidence are protected.
- Broker recovery is documented and tested.
- Workflow checkpoints are durable.
- External operations can be reconciled safely.
- Worker recovery does not duplicate completed operations.
- Identity and authorization controls are restored before execution resumes.
- Regional recovery procedures exist where required.
- Recovery tests demonstrate measurable results.
- Recovery gaps have assigned owners and remediation plans.

## 26. Open Decisions

The following decisions require business and technical validation:

1. Primary cloud provider and deployment regions.
2. Availability-zone architecture.
3. PostgreSQL hosting and backup strategy.
4. Broker technology and recovery configuration.
5. Object storage replication strategy.
6. Audit store backup and immutability requirements.
7. Regional DR operating model.
8. Warm, pilot-light or cold standby.
9. Approved RPO and RTO per business capability.
10. Cross-region secrets and identity recovery.
11. Framework checkpoint compatibility and migration policy.
12. External operation reconciliation strategy.
13. Recovery exercise ownership and frequency.
14. Customer-specific continuity requirements.
15. Regional failover and failback approval process.

## 27. Final Architecture Recommendation

The Agent Harness must treat workflow durability and safe execution recovery as core architectural capabilities.

The most important priorities are:

1. Durable PostgreSQL and workflow state.
2. Reliable broker and message recovery.
3. Idempotent tool execution and external operation reconciliation.
4. Protected object storage and audit evidence.
5. Controlled worker recovery.
6. Tested regional disaster recovery.
7. Security validation before restoring execution.

The platform must never assume that restarting a worker is equivalent to recovering an execution.

**The central principle is: restore the platform without losing control of what agents have already done, what they are authorized to do, and what they may do next.**
