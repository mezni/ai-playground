# INT-023 — Enterprise Integration Compliance, Regulatory Controls, Evidence Management & Audit Readiness

## 1. Purpose

This document defines the compliance governance architecture for the Enterprise Integration Layer.

The platform integrates with enterprise applications, cloud services, databases, identity providers, AI providers, and external MCP servers.

These integrations may introduce regulatory, security, privacy, contractual, operational, and data protection obligations.

The platform must provide a consistent way to:

- Identify applicable compliance requirements.
- Translate requirements into technical and organizational controls.
- Map controls to platform components.
- Monitor control implementation and effectiveness.
- Collect and preserve compliance evidence.
- Support internal and external audits.
- Detect compliance gaps.
- Track remediation activities.
- Demonstrate compliance status over time.

The objective is not to claim automatic regulatory compliance. The platform provides governance capabilities and evidence that help customers and operators demonstrate how applicable requirements are addressed.

## 2. Scope

This specification covers:

1. Compliance framework management.
2. Regulatory and contractual requirement mapping.
3. Control catalog management.
4. Control ownership.
5. Control implementation tracking.
6. Continuous compliance monitoring.
7. Evidence collection.
8. Evidence integrity and provenance.
9. Audit preparation.
10. Compliance assessments.
11. Non-compliance management.
12. Remediation workflows.
13. Third-party compliance governance.
14. AI provider compliance assessment.
15. Tenant-specific compliance requirements.
16. Compliance reporting.
17. Audit access management.

This document complements:

| Document | Relationship |
|---|---|
| INT-008 | Observability and audit |
| INT-010 | Deployment, HA and DR |
| INT-011 | Governance and lifecycle |
| INT-013 | API security and Zero Trust |
| INT-014 | Runtime security |
| INT-015 | Testing and certification |
| INT-016 | Release management |
| INT-017 | Configuration and secrets |
| INT-018 | Incident management |
| INT-020 | Usage governance |
| INT-021 | Data governance and secure exchange |
| INT-022 | Business continuity and operational resilience |
| DOC-71 | Privacy and Responsible AI |
| DOC-74 | Resilience |
| DOC-75 | Capacity and scalability |

## 3. Compliance Governance Principles

### 3.1 Compliance by design

Compliance requirements must be considered during architecture, implementation, integration onboarding, and deployment.

### 3.2 Risk-based governance

Controls must be proportional to the sensitivity, business impact, and risk of each integration.

### 3.3 Continuous compliance

Compliance must not be treated as a one-time certification exercise.

The platform should continuously monitor relevant technical controls and configuration changes.

### 3.4 Evidence-based assurance

Compliance claims must be supported by evidence.

A configured control does not automatically prove that it operates effectively.

### 3.5 Separation of duties

Control owners, control operators, assessors, and auditors should have appropriately separated responsibilities.

### 3.6 Traceability

Every compliance requirement must be traceable to:

- One or more controls.
- Responsible owners.
- Implementation evidence.
- Assessment results.
- Remediation activities.

### 3.7 Tenant-aware compliance

Different tenants may have different regulatory, contractual, geographic, and organizational obligations.

### 3.8 Immutable auditability

Evidence and audit records must be protected against unauthorized modification and deletion.

### 3.9 Explicit accountability

The platform must not automatically assume responsibility for customer compliance obligations.

### 3.10 No unsupported compliance claims

The platform must distinguish between:

- Control implemented.
- Control configured.
- Control tested.
- Control operating effectively.
- Control independently assessed.
- Compliance formally certified.

These statuses are not interchangeable.

## 4. Compliance Architecture

```mermaid
flowchart TB
    subgraph GOVERNANCE["Compliance Governance"]
        FRAMEWORK["Framework Registry"]
        REQUIREMENTS["Requirement Catalog"]
        CONTROLS["Control Catalog"]
        OWNERS["Control Ownership"]
        ASSESSMENT["Compliance Assessment"]
    end

    subgraph ENFORCEMENT["Platform Control Enforcement"]
        POLICY["Policy Engine"]
        SECURITY["Security Controls"]
        DATA["Data Governance"]
        RUNTIME["Integration Runtime"]
        OPERATIONS["Operational Controls"]
    end

    subgraph EVIDENCE["Evidence Management"]
        COLLECTOR["Evidence Collector"]
        VALIDATOR["Evidence Validation"]
        STORE["Protected Evidence Store"]
        REPORT["Compliance Reporting"]
    end

    subgraph ASSURANCE["Audit and Assurance"]
        AUDIT["Audit Workspace"]
        GAP["Gap Management"]
        REMEDIATION["Remediation Workflow"]
    end

    FRAMEWORK --> REQUIREMENTS
    REQUIREMENTS --> CONTROLS
    CONTROLS --> OWNERS
    CONTROLS --> ASSESSMENT

    CONTROLS --> POLICY
    CONTROLS --> SECURITY
    CONTROLS --> DATA
    CONTROLS --> RUNTIME
    CONTROLS --> OPERATIONS

    POLICY --> COLLECTOR
    SECURITY --> COLLECTOR
    DATA --> COLLECTOR
    RUNTIME --> COLLECTOR
    OPERATIONS --> COLLECTOR

    COLLECTOR --> VALIDATOR
    VALIDATOR --> STORE
    STORE --> REPORT
    REPORT --> AUDIT
    ASSESSMENT --> GAP
    GAP --> REMEDIATION
    REMEDIATION --> ASSESSMENT
```

### 4.1 Component responsibilities

| Component | Responsibility |
|---|---|
| Framework Registry | Maintains compliance framework definitions |
| Requirement Catalog | Stores regulatory and contractual requirements |
| Control Catalog | Defines reusable compliance controls |
| Control Ownership | Assigns accountable owners |
| Compliance Assessment | Evaluates control status |
| Evidence Collector | Collects technical and procedural evidence |
| Evidence Validator | Validates evidence metadata and integrity |
| Evidence Store | Stores protected compliance evidence |
| Compliance Reporting | Produces compliance reports |
| Gap Management | Tracks control deficiencies |
| Remediation Workflow | Tracks corrective actions |
| Audit Workspace | Supports auditor and assessor access |

## 5. Compliance Framework Registry

### 5.1 Purpose

The platform should maintain a configurable registry of compliance frameworks and customer-specific control baselines.

Potential framework mappings include:

- ISO/IEC 27001.
- ISO/IEC 27701.
- SOC 2 Trust Services Criteria.
- NIST Cybersecurity Framework.
- NIST SP 800-53.
- NIST AI Risk Management Framework.
- PCI DSS, where payment card environments are in scope.
- Applicable privacy and data protection requirements.
- Customer-specific security standards.
- Contractual security requirements.

These are potential mapping targets, not automatic certifications or universal requirements.

### 5.2 Framework metadata

Each framework should include:

- Framework ID.
- Name.
- Version.
- Issuing organization.
- Publication date.
- Effective date.
- Status.
- Jurisdiction or scope.
- Requirement references.
- Mapping version.
- Source references.
- Review date.

### 5.3 Framework versioning

Framework definitions and mappings must be versioned.

When a framework changes, the platform should identify:

- New requirements.
- Modified requirements.
- Removed requirements.
- Affected controls.
- Existing evidence that requires reassessment.

Historical assessment results must retain the framework version used at assessment time.

## 6. Compliance Requirement Catalog

### 6.1 Requirement definition

Each requirement should contain:

- Requirement ID.
- Framework reference.
- Requirement title.
- Description.
- Applicability conditions.
- Risk category.
- Required outcome.
- Related controls.
- Evidence expectations.
- Responsible owner.
- Review frequency.

### 6.2 Requirement categories

| Category | Examples |
|---|---|
| Identity and access | Authentication, authorization, access reviews |
| Data protection | Classification, encryption, retention |
| Security operations | Monitoring, incident response |
| Infrastructure | Hardening, availability, backups |
| Software supply chain | Dependency management, signing |
| Privacy | Minimization, purpose limitation |
| AI governance | Oversight, evaluation, transparency |
| Third-party risk | Provider review, contractual controls |
| Business continuity | Recovery planning, testing |
| Auditability | Evidence retention, access logs |

### 6.3 Applicability assessment

Not every requirement applies to every tenant or integration.

The platform must support explicit applicability decisions.

Each decision should include:

- Applicability status.
- Justification.
- Decision owner.
- Evidence.
- Approval date.
- Review date.

Possible statuses:

- APPLICABLE.
- NOT_APPLICABLE.
- PARTIALLY_APPLICABLE.
- UNDER_REVIEW.

A NOT_APPLICABLE decision must include a documented justification and appropriate approval.

## 7. Control Catalog

### 7.1 Control definition

A compliance control defines the mechanism used to address one or more requirements.

Each control should contain:

- Control ID.
- Control name.
- Control objective.
- Description.
- Control type.
- Implementation method.
- Enforcement point.
- Owner.
- Frequency.
- Evidence requirements.
- Testing procedure.
- Related requirements.
- Risk classification.

### 7.2 Control categories

**Preventive controls**

Prevent unauthorized or non-compliant activities.

Examples:

- Access authorization.
- Destination restrictions.
- Data classification enforcement.
- Approval gates.

**Detective controls**

Identify violations or control failures.

Examples:

- Security monitoring.
- Configuration drift detection.
- Unauthorized access alerts.
- Evidence validation.

**Corrective controls**

Restore compliant conditions.

Examples:

- Credential revocation.
- Policy correction.
- Connector suspension.
- Incident remediation.

**Compensating controls**

Address risks when the preferred control cannot be implemented.

Compensating controls must be documented, approved, time-bound where appropriate, and reassessed.

### 7.3 Control implementation types

| Type | Description |
|---|---|
| AUTOMATED | Enforced and evaluated by platform services |
| SEMI_AUTOMATED | Platform supports execution with human validation |
| MANUAL | Performed by an accountable human owner |
| HYBRID | Combination of technical and organizational measures |

### 7.4 Control status

Use standardized statuses:

- NOT_IMPLEMENTED.
- PLANNED.
- IMPLEMENTED.
- CONFIGURED.
- TESTED.
- OPERATING_EFFECTIVELY.
- FAILED.
- EXCEPTION_APPROVED.
- NOT_APPLICABLE.

Status transitions must be evidence-based.

## 8. Control Mapping and Traceability

### 8.1 Mapping model

A requirement may map to multiple controls.

A control may address multiple requirements.

The platform must support many-to-many relationships.

### 8.2 Traceability model

```mermaid
flowchart LR
    FRAMEWORK["Compliance Framework"]
    REQUIREMENT["Requirement"]
    CONTROL["Platform Control"]
    COMPONENT["Technical Component"]
    EVIDENCE["Evidence"]
    ASSESSMENT["Assessment"]
    GAP["Compliance Gap"]

    FRAMEWORK --> REQUIREMENT
    REQUIREMENT --> CONTROL
    CONTROL --> COMPONENT
    COMPONENT --> EVIDENCE
    EVIDENCE --> ASSESSMENT
    ASSESSMENT --> GAP
```

### 8.3 Traceability requirements

For each applicable requirement, the platform should identify:

- Implementing control.
- Technical enforcement location.
- Responsible owner.
- Latest test result.
- Supporting evidence.
- Current assessment.
- Open exceptions.
- Remediation status.

### 8.4 Example mapping

| Requirement objective | Platform control | Implementation |
|---|---|---|
| Prevent unauthorized integration access | INT-C-001 | IAM and Policy Engine |
| Protect sensitive data | INT-C-002 | Data Governance |
| Secure credentials | INT-C-003 | Credential Broker |
| Maintain auditability | INT-C-004 | Audit Service |
| Protect tenant isolation | INT-C-005 | Tenant enforcement |
| Validate connector security | INT-C-006 | Certification framework |
| Support recovery | INT-C-007 | Continuity management |
| Govern AI provider use | INT-C-008 | LLM Gateway and data policies |

These IDs are illustrative control identifiers; they must be formally registered in the platform control catalog.

## 9. Compliance Assessment

### 9.1 Assessment types

The platform should support:

- Initial assessment.
- Periodic assessment.
- Change-triggered assessment.
- Incident-triggered assessment.
- Customer-requested assessment.
- Internal audit assessment.
- Independent assessment.

### 9.2 Assessment workflow

1. Select framework and version.
2. Determine applicability.
3. Identify applicable requirements.
4. Map requirements to controls.
5. Collect evidence.
6. Evaluate control implementation.
7. Validate control effectiveness.
8. Identify deficiencies.
9. Assign remediation.
10. Approve assessment results.

### 9.3 Assessment results

Possible results:

- PASS.
- FAIL.
- PARTIAL.
- NOT_TESTED.
- NOT_APPLICABLE.
- INSUFFICIENT_EVIDENCE.

A PASS result must be supported by sufficient evidence and an authorized assessment.

### 9.4 Assessment independence

The person responsible for implementing a control should not automatically be the sole approver of its effectiveness when independent assessment is required.

## 10. Evidence Management

### 10.1 Evidence objectives

Evidence must support the verification of control implementation and operation.

Examples include:

- Configuration snapshots.
- Access review results.
- Security scan reports.
- Penetration test reports.
- Connector certification results.
- Deployment records.
- Policy evaluation records.
- Audit logs.
- Incident reports.
- Backup restoration tests.
- Recovery exercise results.
- Provider security documentation.
- Approval records.

### 10.2 Evidence metadata

Each evidence item should include:

- Evidence ID.
- Evidence type.
- Description.
- Related requirement.
- Related control.
- Related assessment.
- Source system.
- Collection method.
- Collection timestamp.
- Collection period.
- Tenant.
- Environment.
- Owner.
- Classification.
- Integrity hash.
- Validation status.
- Retention policy.
- Expiry or reassessment date.

### 10.3 Evidence lifecycle

```mermaid
stateDiagram-v2
    [*] --> REQUESTED
    REQUESTED --> COLLECTED
    COLLECTED --> VALIDATING
    VALIDATING --> ACCEPTED
    VALIDATING --> REJECTED
    REJECTED --> COLLECTED
    ACCEPTED --> EXPIRED
    ACCEPTED --> SUPERSEDED
    EXPIRED --> REQUESTED
```

### 10.4 Evidence collection methods

**Automated collection**

Examples:

- Configuration extraction.
- Policy state.
- Deployment history.
- Security scan results.
- Access review metadata.
- Runtime control events.

**Manual collection**

Examples:

- Signed management attestations.
- Third-party audit reports.
- Business continuity approvals.
- Organizational policies.

**Hybrid collection**

The platform collects technical evidence and requests human approval or validation.

### 10.5 Evidence integrity

Evidence must be protected using:

- Cryptographic hashes.
- Immutable or tamper-evident storage where required.
- Access control.
- Version tracking.
- Collection provenance.
- Time synchronization.
- Audit logging.

A hash establishes integrity relative to a known value; it does not independently prove the authenticity or truth of the underlying evidence.

### 10.6 Evidence completeness

The platform must distinguish:

- Evidence exists.
- Evidence is valid.
- Evidence is current.
- Evidence covers the required period.
- Evidence supports the control objective.

Evidence presence alone does not establish control effectiveness.

## 11. Compliance Evidence Collection Architecture

### 11.1 Evidence sources

The evidence collector may integrate with:

- IAM.
- Policy Engine.
- Connector Registry.
- Connector Certification.
- Configuration Management.
- Secrets Manager metadata.
- Runtime.
- Observability.
- Incident Management.
- Data Governance.
- Deployment platform.
- Backup and recovery systems.
- External compliance tools.

### 11.2 Collection sequence

```mermaid
sequenceDiagram
    participant Assessment
    participant Collector
    participant Source
    participant Validator
    participant Store
    participant Audit

    Assessment->>Collector: Request control evidence
    Collector->>Source: Retrieve approved evidence
    Source-->>Collector: Return evidence
    Collector->>Validator: Validate metadata and integrity
    Validator-->>Collector: Validation result

    alt Valid evidence
        Collector->>Store: Store protected evidence
        Store-->>Collector: Evidence reference
        Collector->>Audit: Record collection
        Collector-->>Assessment: Evidence accepted
    else Invalid evidence
        Collector->>Audit: Record validation failure
        Collector-->>Assessment: Evidence rejected
    end
```

### 11.3 Evidence collection permissions

Evidence collectors must use dedicated workload identities with least privilege.

They must not receive unrestricted access to customer payloads or secret material.

### 11.4 Evidence collection failures

When evidence cannot be collected:

- Record the collection failure.
- Identify the affected control.
- Preserve the previous evidence and its original timestamp.
- Mark the control as requiring reassessment.
- Notify the control owner.
- Avoid silently treating stale evidence as current.

## 12. Continuous Compliance Monitoring

### 12.1 Objective

The platform should monitor technical control status continuously or at an appropriate scheduled frequency.

### 12.2 Monitoring examples

| Control | Monitoring approach |
|---|---|
| Authentication enforcement | Configuration and policy checks |
| Tenant isolation | Automated security tests |
| Encryption | Configuration inspection |
| Credential rotation | Rotation metadata |
| Connector certification | Certification status |
| Data residency | Routing and storage policy checks |
| Audit logging | Event pipeline health |
| Retention | Retention configuration and execution records |
| Backup | Backup job and restoration evidence |
| Provider approval | Registry and policy checks |

### 12.3 Drift detection

Detect when deployed configuration differs from the approved baseline.

Examples:

- Disabled authentication.
- Unauthorized connector activation.
- Unapproved provider.
- Modified data retention policy.
- Missing audit export.
- Incorrect regional routing.
- Expired certification.

### 12.4 Drift response

Depending on severity:

- Alert.
- Open compliance finding.
- Block deployment.
- Suspend affected integration.
- Initiate remediation.
- Trigger incident management.

Critical security control failures must not be treated as ordinary reporting warnings.

## 13. Compliance Exceptions and Risk Acceptance

### 13.1 Exception governance

Some controls may temporarily require exceptions.

Exceptions must not be used to bypass mandatory legal, contractual, or security requirements.

### 13.2 Exception metadata

Each exception must include:

- Exception ID.
- Affected control.
- Requirement reference.
- Business justification.
- Risk assessment.
- Compensating controls.
- Owner.
- Approver.
- Effective date.
- Expiry date.
- Review date.
- Remediation plan.

### 13.3 Exception lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SUBMITTED
    SUBMITTED --> UNDER_REVIEW
    UNDER_REVIEW --> APPROVED
    UNDER_REVIEW --> REJECTED
    APPROVED --> EXPIRED
    APPROVED --> REVOKED
    APPROVED --> CLOSED
```

### 13.4 Approval controls

High-risk exceptions require independent approval.

The requester must not approve their own exception when separation of duties applies.

### 13.5 Expired exceptions

Expired exceptions must automatically trigger reassessment.

The platform must not silently continue treating an expired exception as approved.

## 14. Compliance Gap and Remediation Management

### 14.1 Gap categories

- Missing control.
- Failed control.
- Insufficient evidence.
- Expired evidence.
- Configuration drift.
- Unapproved dependency.
- Failed assessment.
- Missing ownership.
- Incomplete documentation.
- Unresolved audit finding.

### 14.2 Gap metadata

Each finding must include:

- Finding ID.
- Requirement reference.
- Control reference.
- Severity.
- Description.
- Affected tenant.
- Affected integration.
- Business impact.
- Detection source.
- Owner.
- Target resolution date.
- Remediation plan.
- Status.

### 14.3 Remediation lifecycle

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> ASSIGNED
    ASSIGNED --> IN_PROGRESS
    IN_PROGRESS --> PENDING_VALIDATION
    PENDING_VALIDATION --> CLOSED
    PENDING_VALIDATION --> IN_PROGRESS
    OPEN --> RISK_ACCEPTED
    RISK_ACCEPTED --> OPEN
    CLOSED --> REOPENED
    REOPENED --> ASSIGNED
```

### 14.4 Remediation priorities

Use risk-based priorities:

- P0: Critical security or compliance exposure.
- P1: High-impact control deficiency.
- P2: Medium-impact deficiency.
- P3: Low-impact improvement.

Target resolution times must be established by the organization's governance policy.

## 15. Third-Party and Provider Compliance

### 15.1 Provider governance

Critical external providers must have documented compliance assessments.

Evaluate:

- Security posture.
- Privacy practices.
- Data residency.
- Subprocessors.
- Encryption.
- Access control.
- Incident notification.
- Business continuity.
- Audit rights.
- Contractual obligations.
- Data deletion.
- AI model data handling.

### 15.2 Provider evidence

The platform may reference or store:

- Independent audit reports.
- Security certifications.
- Attestations.
- Data processing agreements.
- Subprocessor lists.
- Security questionnaires.
- Business continuity reports.
- Penetration test summaries.

Evidence must be reviewed for scope, validity, applicability, and expiry.

A provider certification must not be treated as proof that every service or deployment is covered.

### 15.3 Provider compliance status

Suggested statuses:

- APPROVED.
- CONDITIONALLY_APPROVED.
- UNDER_REVIEW.
- EXPIRED.
- SUSPENDED.
- REJECTED.

### 15.4 Provider change impact

Changes to a provider's:

- Region.
- Data processing terms.
- Subprocessors.
- Security certification.
- Model behavior.
- Retention policy.
- API architecture.

must trigger an impact assessment where relevant.

## 16. AI-Specific Compliance Governance

### 16.1 AI system inventory

The platform should maintain metadata about:

- Agent identity.
- Agent purpose.
- Business domain.
- Model provider.
- Model version.
- Data categories.
- Risk classification.
- Human oversight requirements.
- Applicable governance policies.
- Evaluation status.

### 16.2 AI control categories

- Model approval.
- Data eligibility.
- Prompt and input protection.
- Output validation.
- Human oversight.
- Bias and fairness evaluation where applicable.
- Explainability and provenance.
- Model change management.
- Provider governance.
- Evaluation and monitoring.

### 16.3 AI risk assessment

AI workflows should be classified according to intended purpose and potential impact.

The platform should support proportionate controls for:

- Low-risk assistance.
- Internal business productivity.
- Sensitive business processes.
- High-impact or regulated decision support.

### 16.4 Human accountability

The platform must preserve human accountability for decisions requiring human oversight.

AI-generated recommendations must not automatically be represented as approved business decisions.

### 16.5 Evaluation evidence

Evidence may include:

- Evaluation dataset version.
- Model and agent version.
- Test results.
- Security evaluation.
- Fairness assessment where relevant.
- Human review.
- Approval records.
- Regression results.

Evaluation results must remain linked to the exact version assessed.

## 17. Tenant-Specific Compliance Governance

### 17.1 Tenant compliance profiles

Each tenant may define:

- Applicable frameworks.
- Mandatory controls.
- Data residency.
- Evidence retention.
- Approval requirements.
- Assessment frequency.
- Reporting requirements.
- Provider restrictions.

### 17.2 Tenant isolation

Compliance evidence must be isolated according to tenant and authorized platform scope.

Tenant administrators must not access another tenant's compliance evidence.

### 17.3 Shared platform controls

Some controls are implemented centrally by platform operators.

The platform must distinguish:

- Platform-managed controls.
- Tenant-managed controls.
- Shared responsibility controls.

### 17.4 Shared responsibility model

For each control, identify who is responsible for:

- Implementation.
- Configuration.
- Operation.
- Monitoring.
- Evidence collection.
- Assessment.
- Remediation.

A shared control must not be considered fully effective merely because one party has completed its portion.

## 18. Audit Readiness

### 18.1 Audit workspace

The platform should provide a controlled audit workspace.

Capabilities:

- Framework selection.
- Assessment selection.
- Evidence browsing.
- Control status.
- Finding management.
- Owner identification.
- Evidence export.
- Audit activity tracking.

### 18.2 Audit scope

Audits must define:

- Tenant.
- Environment.
- Integration scope.
- Framework and version.
- Assessment period.
- Control population.
- Evidence requirements.
- Authorized auditors.

### 18.3 Audit package

The platform should generate structured audit packages containing:

1. Assessment scope.
2. Framework version.
3. Requirement catalog.
4. Control mappings.
5. Control owners.
6. Evidence index.
7. Evidence integrity metadata.
8. Assessment results.
9. Exceptions.
10. Findings.
11. Remediation status.
12. Audit activity history.

### 18.4 Auditor access

Auditors should receive read-only, time-bound access.

Access must be:

- Explicitly authorized.
- Limited to the audit scope.
- Logged.
- Revocable.
- Tenant-aware.

Raw customer payloads and secret material must not be exposed by default.

### 18.5 Audit evidence export

Exports must preserve:

- Evidence identity.
- Source.
- Collection timestamp.
- Integrity hash.
- Framework version.
- Related control.
- Export timestamp.

Exported packages must not silently remove important evidence metadata.

## 19. Compliance Reporting

### 19.1 Executive dashboard

Display:

- Overall assessment progress.
- Applicable frameworks.
- Control implementation status.
- Critical findings.
- Open exceptions.
- Evidence freshness.
- Remediation progress.
- Third-party provider status.

### 19.2 Technical dashboard

Display:

- Control-level status.
- Failed technical checks.
- Configuration drift.
- Evidence collection failures.
- Unresolved vulnerabilities.
- Affected integrations.
- Assessment history.

### 19.3 Reporting rules

Reports must clearly distinguish:

- Actual assessment results.
- Automated control checks.
- Manual attestations.
- Incomplete evidence.
- Approved exceptions.
- Unverified assumptions.

An aggregate compliance score must never hide critical failed controls.

## 20. Frontend Design

Create a Compliance & Assurance module.

### 20.1 Main sections

- Compliance Overview.
- Framework Registry.
- Requirements.
- Control Catalog.
- Control Mapping.
- Assessments.
- Evidence Management.
- Compliance Findings.
- Exceptions.
- Remediation.
- Third-Party Compliance.
- Audit Workspace.
- Reports.

### 20.2 Control detail screen

Display:

- Control objective.
- Related requirements.
- Implementation owner.
- Enforcement component.
- Current status.
- Last assessment.
- Evidence references.
- Open findings.
- Exceptions.
- Remediation history.

### 20.3 Evidence detail screen

Display:

- Evidence description.
- Source.
- Collection method.
- Collection period.
- Related controls.
- Validation status.
- Integrity metadata.
- Retention.
- Access history.

### 20.4 User permissions

| Role | Capabilities |
|---|---|
| Platform Compliance Admin | Manage platform compliance baseline |
| Tenant Compliance Admin | Manage tenant compliance scope |
| Control Owner | Manage assigned controls |
| Assessor | Perform authorized assessments |
| Auditor | Read scoped evidence |
| Security Officer | Review security controls and findings |
| Privacy Officer | Review privacy-related controls |
| Tenant Administrator | Review tenant compliance status |

## 21. API Design

Illustrative endpoints:

```http
GET  /api/v1/compliance/frameworks
GET  /api/v1/compliance/frameworks/{framework_id}

GET  /api/v1/compliance/requirements
GET  /api/v1/compliance/requirements/{requirement_id}

GET  /api/v1/compliance/controls
GET  /api/v1/compliance/controls/{control_id}
POST /api/v1/compliance/controls

GET  /api/v1/compliance/mappings
POST /api/v1/compliance/mappings

POST /api/v1/compliance/assessments
GET  /api/v1/compliance/assessments
GET  /api/v1/compliance/assessments/{assessment_id}

GET  /api/v1/compliance/evidence
POST /api/v1/compliance/evidence
GET  /api/v1/compliance/evidence/{evidence_id}

GET  /api/v1/compliance/findings
POST /api/v1/compliance/findings

GET  /api/v1/compliance/exceptions
POST /api/v1/compliance/exceptions
POST /api/v1/compliance/exceptions/{exception_id}/approve

GET  /api/v1/compliance/remediation
POST /api/v1/compliance/remediation

POST /api/v1/compliance/audit-packages
GET  /api/v1/compliance/audit-packages/{package_id}
```

All endpoints must enforce:

- Tenant isolation.
- Role and attribute-based authorization.
- Evidence access restrictions.
- Audit logging.
- Version control.
- Approval requirements.

## 22. Backend Module Structure

```text
backend/src/agent_harness/
└── compliance/
    ├── frameworks/
    │   ├── domain/
    │   ├── registry/
    │   └── versioning/
    ├── requirements/
    │   ├── catalog/
    │   └── applicability/
    ├── controls/
    │   ├── catalog/
    │   ├── ownership/
    │   └── mappings/
    ├── assessments/
    │   ├── domain/
    │   ├── execution/
    │   └── validation/
    ├── evidence/
    │   ├── collection/
    │   ├── validation/
    │   ├── integrity/
    │   └── storage/
    ├── monitoring/
    │   ├── control_checks/
    │   └── drift_detection/
    ├── exceptions/
    ├── findings/
    ├── remediation/
    ├── third_party/
    ├── audit/
    │   ├── workspace/
    │   └── exports/
    ├── reporting/
    └── api/
```

## 23. Data Model

| Entity | Responsibility |
|---|---|
| ComplianceFramework | Framework definition |
| FrameworkVersion | Versioned framework |
| ComplianceRequirement | Requirement definition |
| RequirementApplicability | Applicability decision |
| ComplianceControl | Control definition |
| ControlImplementation | Implementation metadata |
| ControlOwnership | Owner assignment |
| RequirementControlMapping | Requirement-to-control mapping |
| ComplianceAssessment | Assessment record |
| AssessmentResult | Assessment outcome |
| EvidenceItem | Evidence metadata |
| EvidenceSource | Evidence origin |
| EvidenceCollection | Collection execution |
| EvidenceValidation | Evidence validation result |
| ComplianceException | Approved exception |
| ComplianceFinding | Identified gap |
| RemediationAction | Corrective action |
| ThirdPartyAssessment | Provider compliance assessment |
| AuditWorkspace | Audit scope |
| AuditAccess | Auditor access record |
| AuditPackage | Generated evidence package |
| ComplianceEvent | Compliance activity event |

### 23.1 Persistence strategy

- PostgreSQL: framework, requirement, control, assessment and evidence metadata.
- Object storage: evidence documents and larger artifacts.
- Immutable or tamper-evident storage: evidence requiring stronger integrity guarantees.
- OpenTelemetry-compatible backend: operational control telemetry.
- Search index: authorized discovery of evidence and controls.

The evidence repository must remain separate from ordinary operational logs.

### 23.2 Evidence retention

Evidence retention must be based on:

- Applicable obligations.
- Contractual requirements.
- Audit scope.
- Customer policy.
- Legal holds.
- Data classification.

Do not impose one universal retention duration for all evidence.

## 24. Security and Privacy Requirements

### 24.1 Evidence security

- Encrypt evidence at rest and in transit.
- Enforce tenant isolation.
- Restrict evidence access.
- Record all access.
- Protect evidence integrity.
- Apply retention policies.
- Support legal holds.
- Prevent unauthorized deletion.
- Avoid unnecessary payload collection.

### 24.2 Sensitive evidence

Evidence may itself contain personal, confidential, or regulated information.

Apply classification and access policies to evidence objects.

### 24.3 Secret protection

Evidence collectors must never export secret values, private keys, tokens, or credential material.

Configuration evidence should demonstrate control settings without exposing secret contents.

### 24.4 Audit access protection

Auditor access must be time-bound and scoped.

Evidence downloads must be logged and protected against unauthorized redistribution.

## 25. Testing Strategy

### 25.1 Unit tests

- Framework versioning.
- Requirement applicability.
- Control mapping.
- Assessment status transitions.
- Evidence metadata validation.
- Evidence integrity validation.
- Exception expiry.
- Remediation lifecycle.
- Audit scope validation.

### 25.2 Integration tests

- Evidence collection from IAM.
- Evidence collection from policy engine.
- Evidence collection from connector certification.
- Evidence collection from deployment systems.
- Evidence collection from incident management.
- Audit package generation.
- Tenant-scoped evidence access.

### 25.3 Security tests

- Unauthorized evidence access.
- Cross-tenant evidence access.
- Evidence tampering.
- Unauthorized evidence deletion.
- Expired auditor access.
- Secret leakage in evidence.
- Unauthorized exception approval.
- Audit package manipulation.

### 25.4 Operational tests

- Evidence collection failures.
- Stale evidence detection.
- Framework version updates.
- Control drift detection.
- Remediation escalation.
- Evidence retention expiry.

## 26. Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-023-001 | The platform shall provide a centralized compliance governance capability. | P0 |
| INT-023-002 | The platform shall support configurable compliance frameworks. | P1 |
| INT-023-003 | The platform shall support framework versioning. | P0 |
| INT-023-004 | The platform shall maintain a centralized requirement catalog. | P0 |
| INT-023-005 | The platform shall support requirement applicability decisions. | P0 |
| INT-023-006 | The platform shall maintain a reusable control catalog. | P0 |
| INT-023-007 | The platform shall support many-to-many requirement-control mappings. | P0 |
| INT-023-008 | The platform shall support control ownership. | P0 |
| INT-023-009 | The platform shall support preventive, detective and corrective controls. | P1 |
| INT-023-010 | The platform shall support control implementation status tracking. | P0 |
| INT-023-011 | The platform shall support compliance assessments. | P0 |
| INT-023-012 | The platform shall support assessment history. | P0 |
| INT-023-013 | The platform shall support evidence collection. | P0 |
| INT-023-014 | The platform shall support automated and manual evidence collection. | P1 |
| INT-023-015 | The platform shall maintain evidence provenance. | P0 |
| INT-023-016 | The platform shall validate evidence integrity. | P0 |
| INT-023-017 | The platform shall track evidence freshness. | P0 |
| INT-023-018 | The platform shall support continuous compliance monitoring. | P1 |
| INT-023-019 | The platform shall detect compliance-related configuration drift. | P1 |
| INT-023-020 | The platform shall support compliance exceptions. | P0 |
| INT-023-021 | The platform shall enforce exception expiry. | P0 |
| INT-023-022 | The platform shall support compliance findings. | P0 |
| INT-023-023 | The platform shall support remediation workflows. | P1 |
| INT-023-024 | The platform shall support third-party compliance assessments. | P1 |
| INT-023-025 | The platform shall support AI-specific compliance controls. | P1 |
| INT-023-026 | The platform shall support tenant-specific compliance profiles. | P1 |
| INT-023-027 | The platform shall distinguish platform-managed and tenant-managed controls. | P0 |
| INT-023-028 | The platform shall provide a controlled audit workspace. | P1 |
| INT-023-029 | The platform shall support scoped auditor access. | P0 |
| INT-023-030 | The platform shall generate structured audit packages. | P1 |
| INT-023-031 | The platform shall support evidence retention policies. | P0 |
| INT-023-032 | The platform shall protect evidence against unauthorized modification. | P0 |
| INT-023-033 | The platform shall audit evidence access and export. | P0 |
| INT-023-034 | The platform shall provide compliance dashboards. | P1 |
| INT-023-035 | The platform shall support control-level compliance reporting. | P1 |
| INT-023-036 | The platform shall prevent unsupported compliance status claims. | P0 |
| INT-023-037 | The platform shall support compliance evidence collection failure tracking. | P1 |
| INT-023-038 | The platform shall support control reassessment after relevant changes. | P1 |
| INT-023-039 | The platform shall support risk-based remediation prioritization. | P1 |
| INT-023-040 | The platform shall enforce tenant isolation across compliance data. | P0 |

## 27. Implementation Roadmap

### Phase 1 — Compliance foundation

- Implement framework registry.
- Implement requirement catalog.
- Implement control catalog.
- Establish control ownership.
- Implement requirement-to-control mapping.
- Establish platform and tenant responsibility boundaries.

### Phase 2 — Evidence management

- Implement evidence metadata.
- Implement evidence storage.
- Implement integrity validation.
- Add manual evidence collection.
- Add automated evidence collection from existing platform domains.

### Phase 3 — Assessments and gaps

- Implement compliance assessments.
- Implement control assessment workflows.
- Add findings management.
- Add exception governance.
- Add remediation tracking.

### Phase 4 — Continuous compliance

- Implement technical control checks.
- Add configuration drift detection.
- Add evidence freshness monitoring.
- Integrate incident and release events.
- Add automated compliance alerts.

### Phase 5 — Audit readiness

- Implement audit workspace.
- Add scoped auditor access.
- Generate audit packages.
- Add third-party compliance assessment.
- Add advanced reporting and analytics.

## 28. Definition of Done

The architecture is ready for implementation when:

- Compliance framework management is defined.
- Requirement applicability is documented.
- The control catalog model is established.
- Control ownership and responsibility boundaries are clear.
- Requirement-to-control traceability is defined.
- Assessment workflows are specified.
- Evidence metadata and integrity requirements are defined.
- Evidence collection interfaces are documented.
- Evidence access and retention policies are established.
- Exception governance is specified.
- Findings and remediation workflows are defined.
- Third-party provider compliance is covered.
- AI-specific controls are identified.
- Tenant-specific compliance requirements are supported.
- Audit workspace requirements are defined.
- Security and privacy tests are specified.

## 29. Architecture Decisions

| ID | Decision |
|---|---|
| ADR-INT-023-001 | Implement a centralized compliance governance domain. |
| ADR-INT-023-002 | Separate frameworks, requirements, controls, assessments and evidence. |
| ADR-INT-023-003 | Use versioned framework and control definitions. |
| ADR-INT-023-004 | Support many-to-many requirement-control mappings. |
| ADR-INT-023-005 | Require evidence-based control assessments. |
| ADR-INT-023-006 | Support automated, manual and hybrid evidence collection. |
| ADR-INT-023-007 | Protect evidence using integrity metadata and controlled storage. |
| ADR-INT-023-008 | Implement continuous technical control monitoring. |
| ADR-INT-023-009 | Require approved and time-bound compliance exceptions. |
| ADR-INT-023-010 | Separate platform-managed and tenant-managed responsibilities. |
| ADR-INT-023-011 | Provide scoped and auditable auditor access. |
| ADR-INT-023-012 | Prevent compliance dashboards from overstating assurance or certification. |

## 30. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Unsupported compliance claims | Evidence-based status definitions |
| Stale evidence | Freshness monitoring and reassessment |
| Evidence tampering | Integrity verification and protected storage |
| Excessive evidence collection | Data minimization and classification |
| Unclear control ownership | Explicit ownership metadata |
| Framework version changes | Versioned framework mappings |
| Unapproved exceptions | Approval and expiry enforcement |
| Cross-tenant evidence exposure | Tenant-aware authorization |
| Provider compliance gaps | Third-party risk assessments |
| False assurance from automated checks | Human assessment where required |
| Incomplete shared responsibility | Explicit platform/customer control ownership |

## 31. Final Architecture Decision

The Enterprise Integration Layer shall provide a centralized compliance governance capability covering framework management, requirement mapping, control ownership, assessments, evidence collection, continuous monitoring, exceptions, findings, remediation, and audit readiness.

The platform shall maintain traceability between applicable requirements, implemented controls, technical components, collected evidence, and assessment results.

Evidence must be protected, versioned, attributable to its source, and retained according to approved governance requirements.

Compliance reporting must distinguish between automated checks, manual attestations, tested controls, effective controls, and independent certification.

The platform shall support customers in demonstrating compliance without claiming that technical platform capabilities automatically establish regulatory compliance.

The governing principle is:

**Compliance must be demonstrable, traceable, continuously evaluated, and supported by verifiable evidence—not inferred from configuration or assumed from the presence of security controls.**
