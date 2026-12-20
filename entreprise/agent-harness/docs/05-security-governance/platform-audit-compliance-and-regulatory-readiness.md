# Platform Audit, Compliance & Regulatory Readiness Architecture

**Document ID:** DOC-72  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security, Compliance & Governance  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the audit, compliance, and regulatory readiness architecture for the Agent Harness.

The platform executes AI-driven workflows that can access enterprise information, invoke external systems, process sensitive data, and perform business operations.

Enterprise customers need to understand:

- Which controls protect their environment.
- Who accessed their data.
- Which agents and models were involved.
- Which actions were executed.
- Which policies were enforced.
- Which approvals were obtained.
- Whether security and governance requirements were satisfied.
- What evidence can be provided to internal and external auditors.

The objectives are to:

1. Establish a centralized compliance control framework.
2. Define audit evidence requirements.
3. Provide traceability between requirements, controls, and evidence.
4. Establish immutable or tamper-evident audit records.
5. Support internal and external audits.
6. Support customer-specific compliance requirements.
7. Monitor control effectiveness.
8. Establish compliance reporting capabilities.
9. Integrate AI-specific governance evidence.
10. Avoid unsupported claims of regulatory compliance.

## 2. Scope

This architecture covers:

- Platform security.
- Identity and access management.
- Agent identity and permissions.
- Data protection and privacy.
- LLM provider governance.
- Responsible AI.
- Human approvals.
- Tool execution.
- Enterprise integrations.
- Workflow execution.
- Configuration and release management.
- Infrastructure and operations.
- Business continuity and disaster recovery.
- Software supply chain.
- Evaluation and continuous improvement.
- Financial usage and cost governance.

Compliance evidence must cover the complete platform lifecycle.

## 3. Compliance Principles

| Principle | Description |
|---|---|
| Evidence-based compliance | Every compliance assertion must have supporting evidence. |
| Control ownership | Every control has an accountable owner. |
| Traceability | Requirements map to controls, implementations, and tests. |
| Continuous monitoring | Controls are evaluated continuously where technically possible. |
| Auditability | Relevant actions and decisions are recorded. |
| Integrity | Evidence is protected against unauthorized modification. |
| Least privilege | Audit access is restricted according to responsibility. |
| Tenant isolation | Customer evidence is isolated by tenant. |
| Reproducibility | Historical decisions can be reconstructed from versioned records. |
| Transparency | Compliance status and limitations are clearly communicated. |

## 4. Compliance Framework Strategy

The Agent Harness should support a framework-independent control model.

Potential frameworks and standards to evaluate include:

| Framework / Standard | Potential Application |
|---|---|
| ISO/IEC 27001 | Information security management |
| ISO/IEC 27002 | Information security controls |
| ISO/IEC 27701 | Privacy information management |
| SOC 2 | Service organization controls and assurance reporting |
| NIST Cybersecurity Framework | Cybersecurity risk management |
| NIST AI Risk Management Framework | AI risk governance |
| ISO/IEC 42001 | AI management systems |
| OWASP guidance | Application and AI security practices |
| Applicable privacy legislation | Personal information processing obligations |
| Customer-specific controls | Enterprise security and governance requirements |

The platform should not hardcode one compliance framework into its architecture.

Instead, it should provide a reusable control library and allow multiple frameworks to map to the same underlying controls.

**Important:** Implementing technical controls does not establish certification, attestation, or legal compliance. Framework applicability, assessment scope, evidence sufficiency, and formal compliance claims must be validated by qualified auditors, legal counsel, and relevant governance stakeholders.

## 5. Compliance Control Model

The platform should implement a common control model.

### 5.1 Control Structure

Each control should contain:

- Control ID.
- Name.
- Description.
- Control objective.
- Risk addressed.
- Framework mappings.
- Implementation reference.
- Control owner.
- Responsible team.
- Frequency.
- Evidence requirements.
- Test procedure.
- Effectiveness status.
- Exceptions.
- Last assessment.
- Next assessment.

### 5.2 Control Categories

| Category | Examples |
|---|---|
| Identity | Authentication, authorization, privileged access |
| Data Protection | Encryption, classification, retention, deletion |
| AI Governance | Risk classification, evaluation, human oversight |
| Execution Security | Sandbox, tool permissions, guardrails |
| Integration | Connector authentication, credential isolation |
| Operations | Monitoring, incident response, recovery |
| Development | Secure coding, dependency scanning, release controls |
| Audit | Event integrity, evidence retention, access history |
| Financial Governance | Usage metering, budgets, cost allocation |

### 5.3 Control Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Defined
    Defined --> Implemented
    Implemented --> Validating
    Validating --> Effective
    Validating --> Ineffective
    Ineffective --> Remediation
    Remediation --> Validating
    Effective --> Review
    Review --> Effective
    Review --> Remediation
    Effective --> Retired
    Retired --> [*]
```

A control must not be marked effective merely because an implementation exists. Effectiveness requires appropriate validation and evidence.

## 6. Control Registry

The Control Registry is the authoritative catalog of platform governance controls.

### 6.1 Responsibilities

- Register controls.
- Maintain control versions.
- Map controls to frameworks.
- Assign owners.
- Track implementation status.
- Record assessments.
- Manage exceptions.
- Link evidence.
- Identify control gaps.
- Generate compliance reports.

### 6.2 Framework Mapping

A single control may support multiple framework requirements.

For example:

| Platform Control | Potential Framework Mapping |
|---|---|
| MFA enforcement | ISO 27001, SOC 2, NIST |
| Privileged access review | ISO 27001, SOC 2 |
| Encryption at rest | ISO 27001, SOC 2 |
| Vulnerability management | ISO 27001, SOC 2, NIST |
| AI risk assessment | NIST AI RMF, ISO 42001 |
| Data deletion controls | Privacy frameworks and applicable legislation |
| Human approval for high-risk operations | AI governance and internal control frameworks |

Mappings must be reviewed by qualified compliance specialists rather than assumed to be equivalent.

## 7. Audit Architecture

Auditability is a platform-wide capability.

The platform must capture relevant events from:

- Control Plane.
- IAM.
- Agent Runtime.
- Workflow Engine.
- LLM Gateway.
- Tool Execution Gateway.
- Integration Layer.
- Human Approval Service.
- Configuration and Release Management.
- Data Governance.
- FinOps.
- Evaluation Service.
- Infrastructure and administrative operations.

### 7.1 Audit Event Categories

| Category | Examples |
|---|---|
| Authentication | Login, logout, failed authentication |
| Authorization | Access granted, access denied |
| Administration | Role changes, tenant configuration |
| Agent Governance | Agent created, published, suspended |
| Workflow | Workflow started, cancelled, completed |
| LLM | Provider and model invocation metadata |
| Tool Execution | Tool requested, authorized, executed |
| Approval | Approval requested, approved, rejected |
| Data Access | Sensitive resource accessed |
| Configuration | Policy changed, release promoted |
| Security | Guardrail violation, suspicious activity |
| Compliance | Control assessment, exception approved |
| FinOps | Budget threshold reached, quota enforced |

### 7.2 Audit Event Structure

Every audit event should contain:

| Field | Description |
|---|---|
| Event ID | Globally unique identifier |
| Tenant ID | Tenant associated with the event |
| Timestamp | Trusted event timestamp |
| Actor ID | Human, agent, workload, or system identity |
| Actor Type | Identity category |
| Action | Operation performed |
| Resource Type | Resource category |
| Resource ID | Affected resource |
| Result | Success, failure, denied |
| Reason Code | Structured explanation |
| Correlation ID | Related request or operation |
| Trace ID | Related execution trace |
| Policy Version | Policy evaluated |
| Source | Originating service |
| Integrity Metadata | Signature or integrity reference |

Sensitive payloads should not be copied into audit events unless explicitly required and approved.

### 7.3 Audit Integrity

The platform should use:

- Append-only audit storage.
- Restricted write permissions.
- Separate administrative roles.
- Encryption at rest and in transit.
- Tamper detection.
- Integrity verification.
- Controlled retention.
- Exportable audit evidence.

For higher assurance, consider cryptographic hash chaining or signed audit batches.

Hash chaining can reveal modification or deletion of records, but it does not independently prevent privileged infrastructure administrators from changing storage or destroying the entire log. Stronger assurance requires independently protected checkpoints, access separation, and external evidence retention.

### 7.4 Audit and Observability Separation

Operational telemetry and audit records serve different purposes.

| Concern | Observability | Audit |
|---|---|---|
| Primary purpose | Diagnose system behavior | Establish accountability |
| Data | Metrics, traces, logs | Security and business events |
| Sampling | May be sampled | Required events must not be silently sampled |
| Retention | Operational policy | Governance policy |
| Integrity | Operational integrity | Strong tamper protection |
| Access | Engineering and operations | Restricted audit roles |

The platform must not rely on sampled OpenTelemetry traces as the sole source of compliance evidence.

## 8. AI-Specific Audit Evidence

AI execution introduces additional evidence requirements.

For each governed execution, capture relevant metadata:

- Tenant.
- User or initiating identity.
- Agent ID and immutable version.
- Workflow ID and version.
- Model provider and model version.
- Model profile version.
- Prompt template version.
- Tool versions.
- Policy versions.
- Knowledge source references.
- Relevant artifact references.
- Execution outcome.
- Approval records.
- Token usage and cost.
- Structured decision records.

### 8.1 Explainability Evidence

Capture:

- Decision or action.
- Structured reason code.
- Evidence references.
- Applicable policy.
- Validation result.
- Human approval status.

Do not retain or expose hidden chain-of-thought as an audit requirement.

### 8.2 Reproducibility

The platform should retain enough version metadata to reconstruct the execution environment.

However, exact output reproduction is not guaranteed because model behavior, provider implementations, external data, and nondeterministic operations may change.

The platform should distinguish:

1. Execution reconstruction.
2. Evidence reconstruction.
3. Exact output reproduction.

The first two are primary objectives. The third is best-effort where supported.

## 9. Evidence Management Architecture

The Evidence Management Service provides centralized evidence registration and retrieval.

### 9.1 Evidence Types

- Configuration snapshots.
- Policy versions.
- Access review results.
- Test reports.
- Security scan results.
- Vulnerability remediation records.
- Approval records.
- Audit exports.
- Backup and recovery test results.
- Incident reports.
- Evaluation results.
- Provider assessments.
- Training and awareness records, where applicable.
- Compliance assessments.

### 9.2 Evidence Metadata

Each evidence record should include:

- Evidence ID.
- Tenant or platform scope.
- Control ID.
- Evidence type.
- Source system.
- Collection method.
- Collection timestamp.
- Validity period.
- Owner.
- Integrity checksum.
- Storage reference.
- Classification.
- Retention policy.
- Assessment status.

### 9.3 Evidence Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Collected
    Collected --> Validating
    Validating --> Accepted
    Validating --> Rejected
    Rejected --> Remediation
    Remediation --> Requested
    Accepted --> Expired
    Accepted --> Archived
    Archived --> Deleted
    Expired --> Requested
    Expired --> Archived
```

Evidence may expire when the underlying configuration, control, or assessment becomes outdated.

## 10. Continuous Compliance Monitoring

The platform should continuously evaluate controls where automated verification is possible.

### 10.1 Examples

| Control | Monitoring Method |
|---|---|
| MFA enabled | IAM configuration check |
| Tenant isolation | Automated security tests |
| Encryption enabled | Infrastructure configuration inspection |
| Secrets protected | Secret scanning and configuration checks |
| Agent permissions restricted | Policy evaluation |
| LLM provider approved | Provider registry validation |
| Production release approved | Release manifest validation |
| Backup configured | Backup service inspection |
| Recovery tested | Recorded DR exercise |
| High-risk actions approved | Approval enforcement evidence |
| Data retention configured | Retention policy inspection |

### 10.2 Compliance Status

Proposed status values:

- Compliant.
- Non-compliant.
- Partially compliant.
- Not assessed.
- Not applicable.
- Exception approved.
- Evidence expired.

A control's status must be based on its defined assessment procedure and current evidence.

## 11. Exception Management

Some controls may require temporary exceptions.

Exceptions must be managed through a formal process.

### 11.1 Exception Record

- Exception ID.
- Control ID.
- Scope.
- Business justification.
- Risk assessment.
- Compensating controls.
- Owner.
- Approver.
- Creation date.
- Expiration date.
- Review date.
- Remediation plan.

### 11.2 Exception Rules

- Exceptions must be time-bound.
- Permanent exceptions require formal governance review.
- Critical security controls cannot be bypassed solely for operational convenience.
- Exceptions must be auditable.
- Expired exceptions must trigger reassessment.
- Exceptions must not silently weaken tenant isolation or authorization boundaries.

## 12. Access Reviews and Privileged Access Auditing

The platform must support periodic access reviews.

### 12.1 Review Scope

- Platform administrators.
- Tenant administrators.
- Security administrators.
- Service accounts.
- Agent identities.
- Connector identities.
- Integration credentials.
- Privileged API clients.

### 12.2 Review Process

1. Generate access inventory.
2. Identify owners.
3. Review assigned permissions.
4. Identify unused or excessive access.
5. Approve, revoke, or modify.
6. Record evidence.
7. Escalate overdue reviews.

Privileged access should use time-limited elevation where supported.

## 13. Audit and Compliance Reporting

The frontend should provide a dedicated Compliance Center.

### 13.1 Compliance Dashboard

Display:

- Overall control status.
- Controls by category.
- Open findings.
- Overdue assessments.
- Expired evidence.
- Approved exceptions.
- Remediation progress.
- Upcoming reviews.

### 13.2 Control Explorer

Users with appropriate permissions can:

- Search controls.
- View implementation status.
- Review framework mappings.
- Inspect control ownership.
- View linked evidence.
- Review historical assessments.

### 13.3 Evidence Explorer

Provide:

- Evidence search.
- Evidence metadata.
- Integrity status.
- Collection history.
- Expiration.
- Access history.
- Authorized download.

### 13.4 Audit Explorer

Provide filters for:

- Time range.
- Actor.
- Tenant.
- Agent.
- Workflow.
- Resource.
- Action.
- Result.
- Trace ID.
- Policy version.

### 13.5 Reporting

Support controlled exports:

- Control assessment report.
- Evidence package.
- Audit activity report.
- Access review report.
- AI governance report.
- Exception report.
- Security findings report.

Exports must preserve classification, tenant boundaries, and access restrictions.

## 14. Audit Export and External Auditors

The platform should support external audit workflows without granting unrestricted production access.

Provide:

- Scoped evidence packages.
- Read-only auditor access.
- Time-limited access.
- Evidence integrity verification.
- Export history.
- Access logging.
- Revocation.

Auditor access must be limited to the relevant organization, period, framework, and audit scope.

## 15. Architecture Components

| Component | Responsibility |
|---|---|
| Control Registry | Maintains compliance controls |
| Framework Mapping Service | Maps controls to frameworks |
| Audit Event Service | Receives audit events |
| Audit Storage | Stores protected audit records |
| Evidence Management Service | Registers and stores evidence |
| Compliance Assessment Engine | Evaluates control status |
| Exception Management Service | Governs exceptions |
| Access Review Service | Supports periodic access reviews |
| Compliance Reporting Service | Produces reports and evidence packages |
| Governance API | Exposes authorized compliance operations |

### 15.1 Logical Architecture

```mermaid
flowchart TB
    subgraph SOURCES["Platform Control Sources"]
        IAM["IAM"]
        RUNTIME["Agent Runtime"]
        WF["Workflow Engine"]
        TEG["Tool Execution Gateway"]
        LLM["LLM Gateway"]
        REL["Release Management"]
        OPS["Operations"]
        EVAL["Evaluation"]
    end

    subgraph GOVERNANCE["Compliance and Audit Services"]
        AUDIT["Audit Event Service"]
        CONTROL["Control Registry"]
        MAP["Framework Mapping"]
        ASSESS["Assessment Engine"]
        EVIDENCE["Evidence Management"]
        EXCEPTION["Exception Management"]
        REPORT["Reporting Service"]
    end

    subgraph STORAGE["Protected Storage"]
        AUDITDB[("Append-only Audit Store")]
        EVIDENCEDB[("Evidence Metadata")]
        OBJECTS[("Evidence Object Storage")]
    end

    subgraph UI["Frontend"]
        DASH["Compliance Dashboard"]
        EXPLORER["Control and Evidence Explorer"]
        AUDITUI["Audit Explorer"]
        EXPORT["Report and Export"]
    end

    IAM --> AUDIT
    RUNTIME --> AUDIT
    WF --> AUDIT
    TEG --> AUDIT
    LLM --> AUDIT
    REL --> AUDIT
    OPS --> AUDIT
    EVAL --> AUDIT

    AUDIT --> AUDITDB
    CONTROL --> MAP
    CONTROL --> ASSESS
    MAP --> ASSESS
    ASSESS --> EVIDENCE
    EXCEPTION --> ASSESS
    EVIDENCE --> EVIDENCEDB
    EVIDENCE --> OBJECTS
    AUDITDB --> AUDITUI
    ASSESS --> REPORT
    EVIDENCE --> REPORT
    REPORT --> EXPORT

    DASH --> REPORT
    EXPLORER --> CONTROL
    EXPLORER --> EVIDENCE
```

## 16. API Design

Proposed APIs:

### Control Management

- `GET /api/v1/compliance/controls`
- `GET /api/v1/compliance/controls/{control_id}`
- `POST /api/v1/compliance/controls`
- `PATCH /api/v1/compliance/controls/{control_id}`

### Framework Mapping

- `GET /api/v1/compliance/frameworks`
- `GET /api/v1/compliance/frameworks/{framework_id}/mappings`

### Assessment

- `POST /api/v1/compliance/assessments`
- `GET /api/v1/compliance/assessments`
- `GET /api/v1/compliance/assessments/{assessment_id}`

### Evidence

- `POST /api/v1/compliance/evidence`
- `GET /api/v1/compliance/evidence`
- `GET /api/v1/compliance/evidence/{evidence_id}`
- `POST /api/v1/compliance/evidence/{evidence_id}/validate`

### Exceptions

- `POST /api/v1/compliance/exceptions`
- `GET /api/v1/compliance/exceptions`
- `POST /api/v1/compliance/exceptions/{exception_id}/approve`
- `POST /api/v1/compliance/exceptions/{exception_id}/close`

### Audit

- `GET /api/v1/audit/events`
- `GET /api/v1/audit/events/{event_id}`
- `POST /api/v1/audit/exports`

### Reporting

- `GET /api/v1/compliance/reports/overview`
- `POST /api/v1/compliance/reports`
- `GET /api/v1/compliance/reports/{report_id}`

All APIs must enforce tenant scope, authorization, input validation, rate limits, and audit logging.

## 17. Data Model

Core entities:

| Entity | Purpose |
|---|---|
| ComplianceFramework | Framework catalog |
| FrameworkRequirement | Framework requirement |
| ComplianceControl | Platform control |
| ControlMapping | Control-to-requirement mapping |
| ControlAssessment | Assessment result |
| EvidenceRecord | Evidence metadata |
| EvidenceVersion | Immutable evidence version |
| ComplianceException | Approved exception |
| AccessReview | Review campaign |
| AccessReviewItem | Individual access review |
| AuditEvent | Audit event metadata |
| AuditExport | Export request and history |
| ComplianceFinding | Control gap or finding |
| RemediationPlan | Remediation tracking |

Evidence binaries should reside in protected object storage, while metadata and relationships reside in PostgreSQL.

## 18. Backend Structure

Proposed modular structure:

```text
backend/src/agent_harness/
└── compliance/
    ├── domain/
    │   ├── control.py
    │   ├── framework.py
    │   ├── evidence.py
    │   ├── assessment.py
    │   ├── exception.py
    │   └── finding.py
    ├── controls/
    │   ├── control_registry.py
    │   └── framework_mapping.py
    ├── audit/
    │   ├── audit_event_service.py
    │   ├── integrity_service.py
    │   └── audit_export.py
    ├── evidence/
    │   ├── evidence_registry.py
    │   ├── evidence_collector.py
    │   └── evidence_validator.py
    ├── assessments/
    │   ├── assessment_engine.py
    │   └── control_evaluator.py
    ├── exceptions/
    │   └── exception_manager.py
    ├── access_reviews/
    │   └── access_review_service.py
    ├── reporting/
    │   └── compliance_report_service.py
    └── api/
        └── routes.py
```

The compliance module must consume evidence from domain services through stable interfaces or events. It must not become a replacement for the enforcement responsibilities of IAM, Policy Engine, or Tool Execution Gateway.

## 19. Security Requirements

- Tenant isolation for all compliance records.
- Strict role-based and attribute-based access.
- Restricted access to audit data.
- Encryption at rest and in transit.
- Protected evidence storage.
- Signed or integrity-protected exports where required.
- Audited access to evidence.
- No unrestricted auditor access to production data.
- Data minimization in audit payloads.
- Retention and deletion policies for audit and evidence.
- Separation of duties between control operators and assessors where appropriate.

## 20. Compliance Requirements

| ID | Requirement | Priority |
|---|---|---|
| CMP-001 | Maintain a centralized control registry. | Must |
| CMP-002 | Support multiple compliance frameworks. | Must |
| CMP-003 | Map platform controls to framework requirements. | Must |
| CMP-004 | Assign accountable control owners. | Must |
| CMP-005 | Maintain versioned control definitions. | Must |
| CMP-006 | Collect evidence from platform services. | Must |
| CMP-007 | Maintain evidence provenance and integrity metadata. | Must |
| CMP-008 | Support control assessments. | Must |
| CMP-009 | Track control effectiveness. | Must |
| CMP-010 | Maintain audit events for security-relevant activities. | Must |
| CMP-011 | Protect audit records against unauthorized modification. | Must |
| CMP-012 | Separate audit records from sampled telemetry. | Must |
| CMP-013 | Support AI-specific audit evidence. | Must |
| CMP-014 | Support access reviews. | Should |
| CMP-015 | Support compliance exceptions. | Must |
| CMP-016 | Enforce exception expiration. | Must |
| CMP-017 | Support compliance dashboards. | Should |
| CMP-018 | Support evidence exports. | Must |
| CMP-019 | Support scoped auditor access. | Should |
| CMP-020 | Support control remediation tracking. | Must |
| CMP-021 | Support evidence expiration and reassessment. | Must |
| CMP-022 | Preserve tenant isolation in all compliance operations. | Must |
| CMP-023 | Record access to sensitive evidence. | Must |
| CMP-024 | Support framework-specific reporting. | Should |
| CMP-025 | Maintain compliance activity history. | Must |
| CMP-026 | Support control and evidence retention policies. | Must |
| CMP-027 | Distinguish implemented controls from independently assessed compliance. | Must |
| CMP-028 | Support audit export integrity verification. | Should |

## 21. Implementation Roadmap

### Phase 1 — Audit Foundation

- Define audit event contract.
- Establish audit event service.
- Implement protected audit storage.
- Integrate IAM, workflow, runtime, and tool gateway events.
- Define audit retention.

### Phase 2 — Control Registry

- Create control catalog.
- Define platform control owners.
- Map existing architecture requirements to controls.
- Add control lifecycle management.
- Establish assessment procedures.

### Phase 3 — Evidence Management

- Implement evidence metadata.
- Integrate automated evidence collectors.
- Add evidence integrity checks.
- Implement evidence lifecycle.
- Support scoped exports.

### Phase 4 — Compliance Center

- Build dashboard.
- Build control explorer.
- Build evidence explorer.
- Build audit explorer.
- Add exception management.

### Phase 5 — Continuous Compliance

- Automate configuration checks.
- Add control effectiveness monitoring.
- Introduce access review campaigns.
- Add remediation tracking.
- Support external audit workflows.

## 22. Definition of Done

The initial compliance capability is production-ready when:

- Centralized controls are registered.
- Control ownership is defined.
- Audit events are collected from critical services.
- Audit records are protected.
- Evidence can be registered and retrieved.
- Control assessments are supported.
- Exceptions are governed and time-bound.
- Tenant isolation is enforced.
- AI-specific evidence is available.
- Compliance reports can be generated.
- Auditor access is restricted and auditable.
- Compliance claims distinguish implementation from independent certification.

## 23. Open Decisions

| Decision | Status |
|---|---|
| Initial compliance frameworks | To prioritize |
| Audit storage technology | To select |
| Cryptographic integrity mechanism | To evaluate |
| Evidence retention periods | To define |
| External audit access model | To define |
| Evidence signing mechanism | To evaluate |
| Automated control assessment scope | To define |
| Compliance reporting formats | To define |
| Independent assurance roadmap | To approve |
| Customer-specific control mapping | To design |

---

**Architecture decision:** The Agent Harness will implement a framework-independent compliance and audit capability based on a centralized control registry, protected audit records, evidence management, control assessments, and governed reporting. Compliance claims must be evidence-based and must not imply certification or legal compliance without the appropriate independent assessment and authorization.
