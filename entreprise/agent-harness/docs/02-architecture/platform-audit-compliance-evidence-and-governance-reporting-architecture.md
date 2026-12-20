# Platform Audit, Compliance Evidence & Governance Reporting Architecture

**Document ID:** DOC-86  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security, Governance & Compliance  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for centralized audit management, compliance evidence collection, and governance reporting across the Agent Harness.

The platform executes autonomous and semi-autonomous workflows that may access enterprise systems, process business data, invoke external tools, and perform actions on behalf of users.

The platform must therefore provide reliable evidence of:

- Who initiated an operation.
- Which tenant and resources were involved.
- Which agent and workflow versions were executed.
- Which policies were evaluated.
- Which permissions were granted or denied.
- Which tools were invoked.
- Which external operations were attempted.
- Which human approvals were obtained.
- Which configuration and model versions were used.
- What outcomes occurred.
- Whether required controls were enforced.

The objective is to make platform activity traceable, reviewable, and reportable without exposing secrets, unnecessary personal information, or hidden chain-of-thought.

## 2. Scope

This architecture covers:

| Capability | Responsibility |
|---|---|
| Audit Event Collection | Collect significant platform events |
| Audit Event Normalization | Standardize audit records |
| Audit Storage | Preserve audit records |
| Integrity Protection | Detect unauthorized modification |
| Evidence Correlation | Link events across executions |
| Evidence Collection | Assemble evidence for a control or operation |
| Governance Reporting | Report control status and activity |
| Compliance Reporting | Produce evidence-based reports |
| Audit Search | Search authorized audit records |
| Export Management | Export controlled evidence packages |
| Retention Management | Enforce retention and legal holds |
| Access Governance | Control access to audit data |

This document complements the existing security, observability, privacy, approval, and operational architecture documents.

## 3. Architecture Principles

1. Auditability is a first-class platform capability.
2. Security-relevant events must be recorded durably.
3. Audit records must be tamper-evident.
4. Audit evidence must be attributable to a trusted identity and execution context.
5. Audit collection must not depend on agent cooperation.
6. Audit records must distinguish attempted, authorized, executed, and completed actions.
7. Audit records must not contain unrestricted secrets or sensitive payloads.
8. Tenant isolation applies to audit storage and reporting.
9. Operational logs and audit records have different purposes.
10. Evidence must be linked to exact configuration and policy versions.
11. Compliance reports must distinguish measured evidence from assertions.
12. Audit retention must follow approved governance and privacy policies.
13. Critical audit events must not be silently dropped or sampled.
14. Administrative access to audit records must itself be audited.

## 4. Audit, Observability and Evidence: Clear Separation

These three capabilities are related but not interchangeable.

| Capability | Primary Question | Example |
|---|---|---|
| Observability | What happened operationally? | Agent execution took 45 seconds |
| Audit | Who did what, and under which authority? | User initiated execution under a specific role |
| Compliance Evidence | Can we demonstrate that a required control operated? | Approval was validated before a protected operation |

### 4.1 Observability

Observability uses metrics, logs, and traces to understand system behavior.

Examples:

- Request latency.
- Worker failures.
- LLM call duration.
- Workflow traces.
- Queue depth.

Operational telemetry may be sampled according to observability policy.

### 4.2 Audit

Audit records capture security- and governance-relevant actions.

Examples:

- User authentication.
- Permission changes.
- Policy decisions.
- Agent execution initiation.
- Tool authorization.
- Approval decisions.
- Production configuration changes.
- Data exports.
- Administrative actions.

Critical audit records must not be sampled.

### 4.3 Compliance Evidence

Compliance evidence is a controlled collection of records demonstrating that a defined control was implemented and operated.

Examples:

- Access review evidence.
- Approval enforcement evidence.
- Policy version and decision records.
- Security incident records.
- Backup restoration test evidence.
- Software release approval records.

A report must not claim that a control is effective merely because a policy document exists.

## 5. High-Level Architecture

```mermaid
flowchart TB
    subgraph SOURCES["Audit Event Sources"]
        IAM["Identity and Access"]
        AGENT["Agent Runtime"]
        WF["Workflow Engine"]
        POLICY["Policy Engine"]
        TOOL["Tool Execution Gateway"]
        HITL["Approval Service"]
        CONFIG["Configuration and Release"]
        INTEGRATION["Integration Layer"]
        ADMIN["Platform Administration"]
        DATA["Data and Artifact Services"]
    end

    subgraph COLLECTION["Audit Collection"]
        INGEST["Audit Ingestion"]
        VALIDATE["Schema and Identity Validation"]
        NORMALIZE["Event Normalization"]
        CORRELATE["Correlation and Evidence Linking"]
    end

    subgraph STORAGE["Audit and Evidence Storage"]
        AUDITDB["Audit Event Store"]
        ARCHIVE["Immutable Archive"]
        EVIDENCE["Evidence Repository"]
        INDEX["Authorized Audit Search Index"]
    end

    subgraph GOVERNANCE["Governance Services"]
        CONTROL["Control Registry"]
        ASSESS["Control Assessment"]
        REPORT["Governance Reporting"]
        EXPORT["Evidence Export"]
        RETENTION["Retention and Legal Hold"]
    end

    subgraph CONSUMERS["Authorized Consumers"]
        DASHBOARD["Governance Dashboard"]
        AUDITOR["Auditor"]
        SECURITY["Security Administrator"]
        COMPLIANCE["Compliance Officer"]
    end

    IAM --> INGEST
    AGENT --> INGEST
    WF --> INGEST
    POLICY --> INGEST
    TOOL --> INGEST
    HITL --> INGEST
    CONFIG --> INGEST
    INTEGRATION --> INGEST
    ADMIN --> INGEST
    DATA --> INGEST

    INGEST --> VALIDATE
    VALIDATE --> NORMALIZE
    NORMALIZE --> CORRELATE

    CORRELATE --> AUDITDB
    CORRELATE --> ARCHIVE
    CORRELATE --> EVIDENCE
    AUDITDB --> INDEX

    CONTROL --> ASSESS
    AUDITDB --> ASSESS
    EVIDENCE --> ASSESS
    ASSESS --> REPORT
    REPORT --> EXPORT

    AUDITDB --> RETENTION
    EVIDENCE --> RETENTION
    ARCHIVE --> RETENTION

    INDEX --> DASHBOARD
    REPORT --> DASHBOARD
    EXPORT --> AUDITOR
    DASHBOARD --> SECURITY
    DASHBOARD --> COMPLIANCE
```

The diagram represents logical capabilities. Audit storage, archival, and evidence storage may use separate physical systems depending on retention, immutability, and scale requirements.

## 6. Audit Event Sources

Every security- and governance-relevant domain must publish standardized audit events.

### 6.1 Identity and Access Management

Examples:

- Login success or failure.
- Logout.
- Session revocation.
- MFA changes.
- Role assignment.
- Permission changes.
- Group membership changes.
- Service identity creation.
- Credential rotation.
- Privileged access activation.

### 6.2 Agent Runtime

Examples:

- Agent execution started.
- Agent execution completed.
- Agent execution failed.
- Agent definition version loaded.
- Model profile selected.
- Execution limit reached.
- Agent delegation initiated.

Audit records should capture configuration references and execution outcomes, not unrestricted reasoning content.

### 6.3 Workflow Engine

Examples:

- Workflow created.
- Workflow started.
- Workflow state transition.
- Agent invocation.
- Human task created.
- Workflow cancelled.
- Workflow retried.
- Workflow recovered.

### 6.4 Policy and Guardrails

Examples:

- Policy evaluated.
- Operation allowed.
- Operation denied.
- Human approval required.
- Guardrail violation detected.
- Policy version activated.
- Policy configuration changed.

### 6.5 Tool Execution Gateway

Examples:

- Tool operation requested.
- Tool authorization evaluated.
- Tool operation approved.
- Tool operation executed.
- Tool operation failed.
- External side effect confirmed.
- External outcome unknown.

The distinction between authorization and execution is mandatory.

### 6.6 Human Approval

Examples:

- Approval requested.
- Approver assigned.
- Approval granted.
- Approval rejected.
- Approval expired.
- Approval revoked.
- Approval validation failed.
- Approval consumed by an operation.

### 6.7 Configuration and Release Management

Examples:

- Agent definition published.
- Workflow configuration changed.
- Model profile changed.
- Guardrail policy promoted.
- Release approved.
- Production deployment completed.
- Rollback initiated.

### 6.8 Data and Artifact Management

Examples:

- Artifact uploaded.
- Artifact downloaded.
- Artifact exported.
- Artifact deleted.
- Sensitive data accessed.
- Knowledge source changed.
- Data retention action executed.
- Data export requested.

## 7. Standard Audit Event Contract

All audit producers must follow a common event contract.

### 7.1 Required Fields

| Field | Description |
|---|---|
| event_id | Globally unique event identifier |
| event_type | Standardized event type |
| schema_version | Event schema version |
| occurred_at | Event occurrence time |
| recorded_at | Audit ingestion time |
| tenant_id | Tenant context |
| actor_type | Human, agent, service, system |
| actor_id | Trusted actor identifier |
| effective_user_id | Human on whose behalf the action was performed, if applicable |
| workload_identity | Service or workload identity |
| agent_id | Agent reference, if applicable |
| workflow_id | Workflow reference, if applicable |
| execution_id | Execution reference, if applicable |
| resource_type | Target resource type |
| resource_id | Target resource identifier |
| action | Attempted or completed operation |
| outcome | Success, failure, denied, unknown |
| reason_code | Structured outcome reason |
| policy_reference | Policy ID and version |
| correlation_id | Cross-service correlation |
| source_service | Producing service |
| environment | Execution environment |

Fields may be optional when they are not applicable, but the event schema must explicitly define their requirements.

### 7.2 Example Audit Event

```json
{
  "event_id": "audit-123",
  "event_type": "tool.operation.denied",
  "schema_version": "1.0",
  "occurred_at": "2026-12-19T12:00:00Z",
  "recorded_at": "2026-12-19T12:00:01Z",
  "tenant_id": "tenant-123",
  "actor_type": "agent",
  "actor_id": "agent-456",
  "effective_user_id": "user-789",
  "workflow_id": "workflow-123",
  "execution_id": "execution-456",
  "resource_type": "pull_request",
  "resource_id": "pr-100",
  "action": "merge",
  "outcome": "denied",
  "reason_code": "APPROVAL_REQUIRED",
  "policy_reference": {
    "policy_id": "policy-merge",
    "version": 3
  },
  "correlation_id": "corr-123",
  "source_service": "tool-execution-gateway",
  "environment": "production"
}
```

This is illustrative. It deliberately records the attempted operation and policy outcome without storing credentials or unrestricted request payloads.

## 8. Actor Attribution and Delegation

Agent execution may involve multiple identities.

The audit model must distinguish:

- Human initiator.
- Agent identity.
- Workload identity.
- Connector identity.
- Effective user identity.
- Approver identity.

For delegated operations, the audit record must preserve the relationship between the initiating human, the executing agent, and the connector identity.

Example:

```text
Human User
    |
    | initiates
    v
Workflow
    |
    | invokes
    v
Agent Identity
    |
    | requests operation
    v
Tool Execution Gateway
    |
    | authorizes and delegates
    v
Connector Identity
    |
    | performs external action
    v
Enterprise System
```

The platform must not record an agent action as though the human directly executed it.

Similarly, a connector's technical identity must not replace the original actor attribution.

## 9. Audit Event Processing

### 9.1 Processing Lifecycle

1. Source domain creates an audit event.
2. Event is written to a durable outbox or audit ingestion mechanism.
3. Audit ingestion validates schema and trusted source identity.
4. Event is normalized.
5. Tenant and actor context are validated.
6. Correlation identifiers are attached or verified.
7. Event is persisted.
8. Integrity metadata is generated.
9. Search and reporting projections are updated.
10. Processing outcome is monitored.

### 9.2 Delivery Guarantees

Audit ingestion must provide durable, at-least-once processing.

Consumers must be idempotent.

A duplicate event ID must not create duplicate logical audit records.

Audit persistence must be independent of optional notification or analytics delivery.

### 9.3 Audit Ingestion Failure

For critical protected operations:

- The system must know whether the required audit event was durably accepted.
- If mandatory audit persistence cannot be guaranteed, protected operations should fail closed or remain pending according to their risk classification.
- Non-critical telemetry may degrade independently.
- Audit failures must trigger operational alerts.

The platform must define which operations require synchronous durable audit acceptance and which may use asynchronous collection.

## 10. Audit Storage Architecture

Use separate logical storage responsibilities.

### 10.1 Operational Audit Store

Purpose:

- Search.
- Investigation.
- Reporting.
- Correlation.
- Access-controlled review.

Recommended initial technology: PostgreSQL.

### 10.2 Immutable Archive

Purpose:

- Long-term retention.
- Tamper-evident preservation.
- Regulatory or contractual evidence retention where required.

Potential technologies:

- Object storage with retention controls.
- WORM-capable storage.
- Object lock where supported.
- Independently controlled archive accounts.

The exact immutability mechanism must be validated against the selected infrastructure provider.

### 10.3 Evidence Repository

Purpose:

- Store assembled evidence packages.
- Link evidence to controls.
- Preserve assessment results.
- Record evidence provenance.

Large evidence artifacts should be stored in object storage, with metadata and references in PostgreSQL.

### 10.4 Search Index

Search indexes are derived from authoritative audit records.

They must not be the sole retained copy of audit evidence.

## 11. Audit Integrity and Tamper Evidence

Audit records must be protected against unauthorized modification and deletion.

Controls should include:

- Append-only application interfaces.
- Restricted database permissions.
- Separate administrative roles.
- Encryption at rest and in transit.
- Immutable archival controls.
- Integrity checks.
- Controlled retention and legal holds.
- Administrative access auditing.
- Independent backup and recovery controls.

### 11.1 Hash Chaining

An optional integrity mechanism is hash chaining.

For each event:

\[
H_n = SHA256(H_{n-1} \parallel Canonical(E_n))
\]

Where:

- \(H_n\) is the current event hash.
- \(H_{n-1}\) is the preceding hash.
- \(E_n\) is the canonical audit event.

Hash chaining can help detect modification or deletion within a sequence.

However, it does not independently prove that an event was truthful or that the original event was never omitted.

### 11.2 Stronger Integrity Controls

For higher assurance:

- Sign periodic audit checkpoints.
- Store checkpoint hashes in a separately controlled location.
- Use independent archive retention controls.
- Monitor archive integrity.
- Restrict signing-key access.
- Test verification procedures.

Cryptographic integrity must be supported by key management, independent custody, and operational controls.

## 12. Compliance Control Registry

The platform should maintain a registry of governance and compliance controls.

A control represents a requirement that must be implemented and assessed.

Examples:

- Access is restricted to authorized users.
- Production changes require controlled approval.
- Sensitive tool operations are policy-enforced.
- Secrets are stored in an approved secrets manager.
- Audit records are protected.
- Backups are tested.
- Agent execution limits are enforced.
- Sensitive data is protected during retrieval.

### 12.1 Control Definition

A control should contain:

- Control ID.
- Name.
- Description.
- Control objective.
- Risk category.
- Owner.
- Applicability.
- Implementation reference.
- Evidence requirements.
- Assessment frequency.
- Status.
- Version.

### 12.2 Control Status

| Status | Meaning |
|---|---|
| NOT_ASSESSED | No assessment completed |
| IMPLEMENTED | Control implementation exists |
| OPERATING | Evidence indicates the control is operating |
| NEEDS_REVIEW | Evidence is incomplete or requires review |
| FAILED | Control did not operate as required |
| NOT_APPLICABLE | Approved applicability determination |
| EXCEPTION | Approved, time-bounded exception |

A control must not be marked OPERATING based solely on a configuration declaration.

## 13. Evidence Management

### 13.1 Evidence Types

| Evidence Type | Example |
|---|---|
| Configuration evidence | Active policy version |
| Execution evidence | Tool authorization decision |
| Approval evidence | Approval decision and checksum |
| Access evidence | Role and permission review |
| Operational evidence | Backup restoration test |
| Security evidence | Incident response record |
| Deployment evidence | Release manifest and approval |
| Evaluation evidence | Agent regression test results |
| Infrastructure evidence | Deployment configuration |
| Training evidence | Recorded administrator training, if applicable |

### 13.2 Evidence Metadata

Each evidence record should include:

- Evidence ID.
- Tenant or platform scope.
- Control ID.
- Evidence type.
- Source system.
- Source resource ID.
- Source version.
- Collection timestamp.
- Evidence period.
- Integrity checksum.
- Classification.
- Owner.
- Reviewer.
- Retention policy.
- Verification status.

### 13.3 Evidence Provenance

Evidence must be traceable to its origin.

A report should distinguish:

- Automatically collected evidence.
- Human-provided evidence.
- System-generated assessment.
- External auditor evidence.
- Manually reviewed evidence.

The platform must not represent manually uploaded evidence as independently verified.

## 14. Governance Assessment and Reporting

The Governance Reporting Service assembles control evidence and presents assessment results.

### 14.1 Reporting Capabilities

- Control inventory.
- Control implementation status.
- Evidence completeness.
- Failed controls.
- Open exceptions.
- Risk summaries.
- Policy violation trends.
- Access review status.
- Approval activity.
- Security incident summaries.
- Release governance.
- Agent evaluation status.
- Evidence collection history.

### 14.2 Reporting Periods

Reports should support:

- Current state.
- Daily.
- Weekly.
- Monthly.
- Quarterly.
- Custom date ranges.

### 14.3 Evidence-Based Reporting

Reports must identify:

- Assessment scope.
- Assessment period.
- Applicable controls.
- Evidence sources.
- Evidence freshness.
- Missing evidence.
- Failed assessments.
- Exceptions.
- Reviewer.
- Generation timestamp.

A report must not claim certification or compliance with a framework merely because the platform has a corresponding control checklist.

Formal compliance conclusions require appropriate organizational assessment and independent validation where applicable.

## 15. Governance Exceptions and Risk Acceptance

Some controls may have approved exceptions.

Exceptions must be explicit, reviewed, and time-bound.

Each exception must include:

- Exception ID.
- Related control.
- Risk description.
- Business justification.
- Compensating controls.
- Risk owner.
- Approver.
- Approval date.
- Expiration date.
- Review schedule.
- Status.

Expired exceptions must be escalated.

The platform must not silently convert a failed control into an accepted exception.

## 16. Audit Search and Access Control

Authorized users should be able to search audit records using:

- Event type.
- Actor.
- Tenant.
- Resource.
- Agent.
- Workflow.
- Execution.
- Time range.
- Outcome.
- Policy reference.
- Correlation ID.

Audit access must be separately authorized.

Possible roles:

- Security administrator.
- Tenant auditor.
- Compliance officer.
- Platform auditor.
- Restricted investigator.

Platform administration does not automatically grant unrestricted access to tenant business data.

Audit queries and evidence exports must themselves generate audit events.

## 17. Evidence Export

The platform should support controlled export of evidence packages.

Export formats may include:

- JSON.
- CSV.
- PDF.
- ZIP containing structured evidence files and manifests.

An export package should include:

- Export ID.
- Scope.
- Reporting period.
- Control references.
- Evidence references.
- Event identifiers.
- Collection timestamps.
- Checksums.
- Exporting actor.
- Generation timestamp.
- Manifest version.

### 17.1 Export Security

Exports must:

- Require explicit authorization.
- Enforce tenant boundaries.
- Apply data classification restrictions.
- Minimize unnecessary personal information.
- Use short-lived download links.
- Be encrypted.
- Be audited.
- Expire according to policy.

Large exports should run asynchronously.

## 18. Retention and Legal Holds

Audit retention must be defined by record category and applicable contractual, operational, privacy, and legal requirements.

Retention must not be unlimited by default.

The platform must support:

- Category-specific retention policies.
- Tenant-specific retention where permitted.
- Legal holds.
- Controlled archival.
- Authorized deletion.
- Retention expiry.
- Deletion verification.
- Backup expiry reconciliation.

Where deletion is restricted by an applicable legal hold or mandatory retention obligation, the platform must record the reason and authorized decision.

Retention policy must be coordinated with DOC-71 Privacy and Data Protection and DOC-77 Backup, Data Retention and Archival Strategy.

## 19. Frontend Architecture

### 19.1 Governance Dashboard

The governance dashboard should show:

- Overall control status.
- Evidence completeness.
- Open exceptions.
- Failed controls.
- Policy violation trends.
- Recent security events.
- Pending reviews.
- Evidence freshness.

### 19.2 Audit Explorer

Features:

- Search and filtering.
- Actor and resource details.
- Execution correlation.
- Policy decision details.
- Event timeline.
- Export controls.
- Access-controlled record inspection.

### 19.3 Evidence Center

Features:

- Control inventory.
- Evidence list.
- Evidence provenance.
- Collection status.
- Review workflow.
- Evidence export.
- Retention information.

### 19.4 Compliance Reports

Features:

- Reporting period selection.
- Control scope.
- Evidence completeness.
- Exceptions.
- Report generation.
- Export history.

### 19.5 Access Reviews

Features:

- Role assignment review.
- Privileged access review.
- Service identity review.
- Connector permission review.
- Review decisions.
- Remediation tracking.

## 20. API Design

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/audit/events` | Search authorized audit events |
| GET | `/audit/events/{event_id}` | Retrieve audit event |
| GET | `/audit/executions/{execution_id}` | Retrieve correlated audit timeline |
| GET | `/governance/controls` | List applicable controls |
| GET | `/governance/controls/{control_id}` | Retrieve control details |
| POST | `/governance/controls/{control_id}/assessments` | Create assessment |
| GET | `/governance/evidence` | List authorized evidence |
| POST | `/governance/evidence` | Register evidence |
| GET | `/governance/exceptions` | List governance exceptions |
| POST | `/governance/exceptions` | Submit exception request |
| POST | `/governance/reports` | Generate report |
| GET | `/governance/reports/{report_id}` | Retrieve report status |
| POST | `/governance/exports` | Create evidence export |
| GET | `/governance/exports/{export_id}` | Retrieve export status |
| GET | `/admin/audit/health` | Inspect audit pipeline health |

All endpoints must enforce resource-level authorization and audit sensitive access.

## 21. Data Model

### AuditEvent

- id
- event_type
- schema_version
- occurred_at
- recorded_at
- tenant_id
- actor_type
- actor_id
- effective_user_id
- workload_identity
- resource_type
- resource_id
- action
- outcome
- reason_code
- policy_reference
- correlation_id
- source_service
- integrity_hash

### AuditCheckpoint

- id
- checkpoint_sequence
- previous_checkpoint_hash
- current_checkpoint_hash
- signature_reference
- created_at
- archive_reference

### GovernanceControl

- id
- control_code
- title
- description
- owner_id
- applicability
- version
- status

### EvidenceRecord

- id
- control_id
- evidence_type
- source_system
- source_reference
- source_version
- checksum
- classification
- collected_at
- retention_policy_id
- review_status

### ControlAssessment

- id
- control_id
- assessment_period
- assessment_status
- findings
- assessor_id
- assessed_at

### GovernanceException

- id
- control_id
- risk_description
- justification
- compensating_controls
- approver_id
- approved_at
- expires_at
- status

### EvidenceExport

- id
- tenant_id
- requested_by
- scope
- status
- manifest_reference
- checksum
- created_at
- expires_at

## 22. Backend Module Structure

```text
backend/src/agent_harness/
├── audit/
│   ├── domain/
│   │   ├── audit_event.py
│   │   └── audit_checkpoint.py
│   ├── ingestion/
│   │   ├── audit_ingestor.py
│   │   └── event_validator.py
│   ├── normalization/
│   │   └── event_normalizer.py
│   ├── integrity/
│   │   ├── hash_chain.py
│   │   └── checkpoint_signer.py
│   ├── storage/
│   │   ├── audit_repository.py
│   │   └── archive_repository.py
│   ├── correlation/
│   │   └── evidence_correlator.py
│   └── api/
│       └── audit_routes.py
│
└── governance/
    ├── controls/
    │   ├── control_registry.py
    │   └── control_assessor.py
    ├── evidence/
    │   ├── evidence_collector.py
    │   └── evidence_repository.py
    ├── exceptions/
    │   └── exception_manager.py
    ├── reporting/
    │   └── governance_report_service.py
    ├── exports/
    │   └── evidence_export_service.py
    └── api/
        └── governance_routes.py
```

Audit and governance are related domains but should retain separate application and authorization boundaries.

## 23. Observability and Operational Metrics

Monitor:

| Metric | Purpose |
|---|---|
| Audit events ingested | Event volume |
| Audit ingestion failures | Collection reliability |
| Audit processing latency | Evidence availability |
| Audit queue age | Processing backlog |
| Duplicate event rate | Producer or delivery behavior |
| Integrity verification failures | Tamper detection |
| Archive replication status | Preservation health |
| Evidence collection failures | Governance coverage |
| Controls overdue for assessment | Governance readiness |
| Open exceptions | Risk exposure |
| Evidence export failures | Reporting reliability |
| Unauthorized audit access attempts | Security monitoring |

Audit pipeline health must itself be monitored through an independent operational telemetry path where practical.

## 24. Failure Handling

### 24.1 Audit Database Unavailable

- Preserve critical events in durable queues or source outboxes.
- Prevent protected operations from proceeding when mandatory audit acceptance cannot be guaranteed.
- Alert operations.
- Reconcile outstanding events after recovery.

### 24.2 Archive Failure

- Retain records in the operational audit store.
- Retry archival.
- Monitor archive lag.
- Prevent premature deletion from the primary store.

### 24.3 Integrity Verification Failure

- Treat the issue as a security incident.
- Preserve affected records and supporting metadata.
- Restrict administrative mutation.
- Notify security operations.
- Investigate signing keys and archive controls.

### 24.4 Evidence Collection Failure

- Mark evidence collection as incomplete.
- Do not report the control as fully evidenced.
- Retry eligible collection.
- Escalate overdue evidence.

## 25. Requirements

| ID | Requirement | Priority |
|---|---|---|
| GOV-001 | Provide centralized audit event ingestion. | Must |
| GOV-002 | Define standardized audit event schemas. | Must |
| GOV-003 | Capture human, agent, service, and connector identities. | Must |
| GOV-004 | Preserve effective-user attribution. | Must |
| GOV-005 | Capture policy decisions and outcomes. | Must |
| GOV-006 | Distinguish attempted, authorized, and executed operations. | Must |
| GOV-007 | Persist critical audit events durably. | Must |
| GOV-008 | Support idempotent audit ingestion. | Must |
| GOV-009 | Prevent silent loss of critical audit events. | Must |
| GOV-010 | Enforce tenant isolation. | Must |
| GOV-011 | Protect audit records against unauthorized modification. | Must |
| GOV-012 | Support tamper-evident integrity verification. | Must |
| GOV-013 | Support immutable archival where required. | Should |
| GOV-014 | Correlate audit events across executions. | Must |
| GOV-015 | Support exact configuration and policy references. | Must |
| GOV-016 | Provide a governance control registry. | Must |
| GOV-017 | Support evidence collection and provenance. | Must |
| GOV-018 | Support control assessments. | Must |
| GOV-019 | Distinguish implemented controls from operating controls. | Must |
| GOV-020 | Support governance exceptions. | Must |
| GOV-021 | Support time-bounded risk acceptance. | Must |
| GOV-022 | Support authorized audit search. | Must |
| GOV-023 | Audit sensitive audit-data access. | Must |
| GOV-024 | Support evidence export. | Must |
| GOV-025 | Enforce retention and legal holds. | Must |
| GOV-026 | Support integrity verification monitoring. | Must |
| GOV-027 | Provide governance dashboards. | Must |
| GOV-028 | Support evidence-based reporting. | Must |
| GOV-029 | Protect sensitive data in audit records. | Must |
| GOV-030 | Support operational health monitoring of audit services. | Must |

## 26. Implementation Roadmap

### Phase 1 — Audit Foundation

- Define audit event schemas.
- Implement audit ingestion.
- Implement durable storage.
- Add tenant and actor attribution.
- Integrate IAM, workflow, and Tool Execution Gateway.
- Add audit search APIs.

### Phase 2 — Integrity and Retention

- Implement append-only application behavior.
- Introduce integrity checks.
- Define archival strategy.
- Implement retention controls.
- Add audit access auditing.

### Phase 3 — Evidence Management

- Implement control registry.
- Define evidence contracts.
- Integrate configuration, approval, security, and release evidence.
- Add evidence provenance.
- Add assessment lifecycle.

### Phase 4 — Governance Reporting

- Build governance dashboard.
- Implement control assessments.
- Add exceptions and risk acceptance.
- Generate evidence-based reports.
- Add controlled exports.

### Phase 5 — Advanced Governance

- Add automated control monitoring.
- Add scheduled evidence collection.
- Add access review workflows.
- Add external audit integrations where justified.
- Introduce stronger independent archive integrity controls.

## 27. Definition of Done

The initial audit and governance capability is production-ready when:

- Security-relevant events are collected from critical platform domains.
- Audit events have trusted actor and tenant attribution.
- Attempted, authorized, and executed operations are distinguishable.
- Critical events are durably persisted.
- Duplicate events are handled safely.
- Audit records are protected against unauthorized changes.
- Integrity verification is operational.
- Audit data is tenant-isolated.
- Sensitive audit access is audited.
- Evidence can be linked to specific controls.
- Assessments distinguish missing evidence from successful operation.
- Exceptions are approved and time-bound.
- Retention and legal holds are enforceable.
- Evidence exports are authorized and auditable.
- Governance reporting does not make unsupported compliance claims.

## 28. Open Decisions

| Decision | Status |
|---|---|
| Audit storage technology | PostgreSQL recommended initially |
| Immutable archive provider | Infrastructure decision |
| Hash chaining and signing design | Security architecture decision |
| Signing key custody | Security and key management decision |
| Audit retention periods | Privacy and legal review |
| Applicable compliance frameworks | Customer and jurisdiction decision |
| Evidence collection frequency | Governance decision |
| Audit access roles | IAM decision |
| Evidence export formats | Product decision |
| External GRC integration | Future decision |
| Control assessment automation | Governance maturity decision |
| Independent audit verification | Security assurance decision |

---

## 29. Architecture Decision

The Agent Harness will implement a centralized audit and governance evidence capability.

Critical audit events will be durably collected, attributable, tenant-isolated, and protected against unauthorized modification. Evidence will be linked to versioned controls, policies, configurations, approvals, and executions.

Operational telemetry, audit records, and compliance evidence will remain logically distinct, even where they share infrastructure and correlation identifiers.

Governance reporting will be evidence-based and will distinguish implementation, operational effectiveness, missing evidence, and approved exceptions.

**The platform must be able to demonstrate what control operated, when it operated, who or what initiated the action, which version was enforced, and what evidence supports the conclusion.**
