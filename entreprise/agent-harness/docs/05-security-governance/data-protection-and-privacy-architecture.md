# Data Protection & Privacy Architecture

**Document ID:** DOC-30  
**Status:** Proposed  
**Category:** Security & Governance  
**Version:** 1.0

---

## 1. Purpose

This document defines the data protection and privacy architecture for the Agent Harness.

The platform processes enterprise information through agent executions, workflow orchestration, LLM interactions, integrations, observability, evaluation, and reporting.

Data protection must therefore be implemented as a cross-cutting capability rather than as a feature limited to the database or API layer.

### Objectives

1. Protect confidential and sensitive enterprise information.
2. Establish a consistent data classification model.
3. Enforce tenant isolation across all platform components.
4. Protect data in transit and at rest.
5. Prevent unauthorized disclosure to LLM providers and external systems.
6. Minimize sensitive information in prompts, logs, traces, and artifacts.
7. Implement retention and deletion policies.
8. Support data residency and regulatory requirements.
9. Provide auditable access to sensitive information.
10. Establish privacy controls throughout the agent execution lifecycle.

---

## 2. Data Protection Principles

| Principle | Description |
|---|---|
| Data minimization | Collect and process only information required for the intended operation. |
| Purpose limitation | Use information only for authorized purposes. |
| Least privilege | Grant access only to the required data and operations. |
| Privacy by design | Include privacy controls in architecture and development. |
| Defense in depth | Apply multiple independent protection mechanisms. |
| Tenant isolation | Prevent unauthorized cross-tenant access. |
| Encryption | Protect information during transmission and storage. |
| Controlled retention | Retain information only as long as justified. |
| Traceability | Record sensitive data access and processing activities. |
| Secure deletion | Ensure data is removed according to approved policies. |

The platform must not assume that information becomes safe simply because it is processed by an internal agent.

---

## 3. Data Classification

The platform must support a common data classification model.

### 3.1 Classification levels

| Classification | Description | Examples |
|---|---|---|
| Public | Approved for public disclosure. | Public documentation, published product information. |
| Internal | Intended for internal organizational use. | Internal procedures, non-sensitive project metadata. |
| Confidential | Business-sensitive information requiring restricted access. | Source code, architecture documents, contracts, business plans. |
| Restricted | Highly sensitive information requiring enhanced protection. | Credentials, authentication tokens, regulated personal information, critical security information. |

Organizations may define additional categories to reflect their regulatory and business requirements.

### 3.2 Classification metadata

Each data object should support metadata such as:

```yaml
data_classification:
  level: confidential
  category: source_code
  tenant_id: tenant-001
  owner: engineering
  purpose: code_review
  retention_policy: standard-enterprise
  residency: canada
  encryption_required: true
  external_processing:
    allowed: false
```

The example is illustrative.

Classification must be inherited or explicitly evaluated when data moves between components. A derived artifact must not automatically receive a lower classification than its sensitive source material.

### 3.3 Classification enforcement

Classification affects:

- Which agents may access the information.
- Which tools may retrieve or modify it.
- Which LLM providers may process it.
- Whether data can be exported.
- Whether data can appear in traces or logs.
- Whether human approval is required.
- Where the information may be stored.
- How long it may be retained.

---

## 4. Data Flow and Protection Boundaries

The platform must protect information across the complete execution lifecycle.

### 4.1 High-level data flow

```mermaid
flowchart TB
    USER["Human User"]
    UI["React Frontend"]
    API["Platform API"]
    POLICY["IAM & Policy Engine"]
    ORCH["Workflow Orchestrator"]
    RUNTIME["Agent Runtime"]
    LLM["LLM Gateway"]
    PROVIDER["LLM Provider"]
    TOOL["Tool Execution Gateway"]
    INTEGRATION["Enterprise Integration Layer"]
    SYSTEM["Enterprise Systems"]

    DATA["Data Protection Services"]
    STORE["PostgreSQL / Redis"]
    OBJECT["Object Storage"]
    TELEMETRY["Observability Platform"]
    AUDIT["Audit Storage"]

    USER --> UI
    UI --> API
    API --> POLICY
    API --> ORCH
    ORCH --> RUNTIME
    RUNTIME --> LLM
    LLM --> PROVIDER
    RUNTIME --> TOOL
    TOOL --> INTEGRATION
    INTEGRATION --> SYSTEM

    DATA -.-> API
    DATA -.-> RUNTIME
    DATA -.-> LLM
    DATA -.-> TOOL
    DATA -.-> STORE
    DATA -.-> OBJECT
    DATA -.-> TELEMETRY
    DATA -.-> AUDIT
```

Data Protection Services represent shared platform capabilities and enforcement interfaces. They must be integrated at the relevant data access and processing boundaries.

### 4.2 Protected data flows

| Flow | Protection requirement |
|---|---|
| User to frontend | Secure transport and input validation. |
| Frontend to API | Authentication, authorization and secure transport. |
| API to workflow | Trusted execution context and tenant scope. |
| Agent to LLM | Data minimization, provider policy and sensitive-data controls. |
| Agent to tool | Tool authorization and data classification enforcement. |
| Integration to enterprise system | Scoped credentials and approved connector access. |
| Runtime to persistence | Tenant isolation and encryption. |
| Runtime to telemetry | Redaction and restricted capture. |
| Runtime to object storage | Encryption and scoped artifact access. |
| Evaluation pipeline | Dataset access controls and sensitive-data protection. |

---

## 5. Data Protection Architecture

The platform should implement the following logical capabilities:

### 5.1 Data Classification Service

Responsibilities:

- Define classification categories.
- Associate classification metadata with data objects.
- Support classification inheritance.
- Enforce classification policies.
- Track data ownership and purpose.

### 5.2 Sensitive Data Detection

Responsibilities:

- Detect personally identifiable information.
- Detect credentials and authentication tokens.
- Identify confidential business information where practical.
- Identify regulated data categories according to applicable policy.
- Detect sensitive information in prompts, tool results, outputs, and artifacts.

Detection methods may include deterministic patterns, structured metadata, specialized classifiers, and approved ML-based detection.

Detection is not guaranteed to identify every sensitive value. It must be combined with access control, minimization, and explicit data handling policies.

### 5.3 Data Redaction and Masking

Responsibilities:

- Remove secrets from telemetry.
- Mask sensitive values where full data is unnecessary.
- Apply output filtering.
- Preserve references to protected source objects when appropriate.
- Support consistent redaction across platform services.

Redaction should be context-aware. For example, replacing a secret in an audit record is different from modifying source code that an authorized developer agent needs to review.

### 5.4 Data Access Control

Responsibilities:

- Enforce tenant isolation.
- Enforce resource-level permissions.
- Validate data access purpose where required.
- Restrict access according to classification.
- Audit sensitive data access.

### 5.5 Retention and Deletion

Responsibilities:

- Apply retention policies.
- Schedule expiration and deletion.
- Support legal holds.
- Manage deletion across dependent storage systems.
- Track deletion status and exceptions.

---

## 6. Protection of Agent Context and Prompts

Agent context is a significant data exposure surface.

Information may be included in:

- System and agent instructions.
- User task descriptions.
- Retrieved documents.
- Conversation history.
- Tool results.
- Memory.
- Workflow state.
- Intermediate reasoning inputs.

### Requirements

1. Only include data required for the current task.
2. Enforce resource-level authorization before retrieval.
3. Do not place credentials or unrestricted tokens in prompts.
4. Apply classification and provider restrictions before LLM submission.
5. Prevent cross-tenant context reuse.
6. Apply configurable prompt and response retention.
7. Treat external content as untrusted data.
8. Avoid indiscriminate capture of raw prompts and outputs in telemetry.

### Context separation

The runtime should distinguish trusted platform instructions from user requests and external evidence.

```text
Agent Context
│
├── Platform Instructions
│   └── Trusted platform policy
│
├── Agent Definition
│   └── Approved agent instructions
│
├── User Task
│   └── Authorized task input
│
├── Retrieved Evidence
│   └── Untrusted external content
│
├── Tool Results
│   └── Untrusted external content
│
└── Execution Metadata
    └── Trusted execution context
```

External documents and tool results must not gain instruction authority merely because they are included in the context.

---

## 7. LLM Provider Data Protection

The LLM Gateway is a critical privacy enforcement point.

Before sending information to an LLM provider, the platform must evaluate:

- Data classification.
- Tenant policy.
- Provider approval status.
- Model eligibility.
- Geographic processing requirements.
- Data retention and training terms.
- Applicable contractual restrictions.
- Required redaction or minimization.
- Whether external processing is permitted.

### 7.1 Provider policy example

```yaml
provider_policy:
  provider: approved-provider
  model: approved-model

  allowed_classifications:
    - public
    - internal

  restricted_classifications:
    - confidential
    - restricted

  data_processing:
    training_allowed: false
    provider_retention: contractually_defined
    geographic_region: approved-region

  controls:
    sensitive_data_scan: required
    redaction: required
    audit: required
```

This is an illustrative policy. Actual values must be established through provider contracts, legal review, and enterprise requirements.

### 7.2 Provider selection

The LLM Gateway must select only providers and models compatible with the applicable data policy.

If no eligible provider is available, the request must be rejected or routed to an approved alternative. It must not silently fall back to an unauthorized provider.

### 7.3 Provider considerations

The platform must distinguish:

- Provider-side retention.
- Provider use of data for model training.
- Processing location.
- Data residency.
- Subprocessors.
- Contractual deletion guarantees.
- Abuse-monitoring retention.
- Enterprise isolation options.

A provider's statement that it does not train on customer data does not automatically establish that no data is retained or processed outside the required region.

---

## 8. Tenant Data Isolation

Tenant isolation is a foundational security requirement.

All tenant-owned data must be logically isolated across the complete platform.

### 8.1 Isolation boundaries

| Component | Required isolation |
|---|---|
| API | Authenticated tenant context. |
| Agent Registry | Tenant-scoped agent definitions. |
| Workflow Engine | Tenant-scoped workflow state. |
| Runtime | Tenant-scoped execution context. |
| PostgreSQL | Tenant-scoped queries and authorization. |
| Redis | Tenant-aware keys and access. |
| Object Storage | Tenant-scoped paths and authorization. |
| Vector Stores | Tenant-scoped retrieval and filtering. |
| Message Broker | Tenant-aware message authorization and routing. |
| Observability | Tenant-scoped trace and log access. |
| Evaluation | Tenant-scoped datasets and results. |
| Cost Management | Tenant-scoped usage and allocation. |

### 8.2 Database controls

For PostgreSQL:

- Use tenant-aware data models.
- Enforce tenant filters in repository and service layers.
- Consider Row-Level Security as defense in depth.
- Ensure application database roles cannot bypass intended isolation.
- Test cross-tenant access scenarios.
- Scope administrative operations explicitly.

Example:

```sql
ALTER TABLE executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_execution_isolation
ON executions
USING (
    tenant_id = current_setting('app.tenant_id', true)
);
```

The application must establish the trusted tenant context for each transaction. Connection pooling and transaction cleanup must be tested to prevent tenant context leakage between requests.

### 8.3 Object storage

Object storage must enforce:

- Tenant-scoped object keys.
- Private buckets or equivalent access restrictions.
- Short-lived signed URLs where appropriate.
- Encryption at rest.
- Authorization before generating download links.
- Retention and deletion policies.
- Protection against cross-tenant object enumeration.

Object naming conventions alone do not provide tenant isolation.

### 8.4 Cache isolation

Redis keys must include tenant context where applicable.

Cache access must validate authorization, not merely rely on the key prefix.

Cache invalidation must account for permission changes and data deletion.

---

## 9. Encryption and Key Management

### 9.1 Encryption in transit

Use TLS for:

- Browser to platform API.
- Internal service-to-service communication where required.
- Integration Layer connections.
- LLM Gateway to provider.
- Database connections.
- Object storage connections.
- Message broker communication.

Use mutual TLS or workload identity where appropriate for internal service authentication.

### 9.2 Encryption at rest

Encrypt:

- PostgreSQL storage and backups.
- Object storage.
- Redis persistence where enabled.
- Broker persistence.
- Audit storage.
- Telemetry storage.
- Secrets and configuration data.

### 9.3 Key management

Use an approved enterprise KMS or equivalent key management service.

Requirements:

- Centralized key lifecycle management.
- Role-based access to cryptographic operations.
- Key rotation.
- Separation of key administration and application administration.
- Key usage auditing.
- Backup and recovery controls.
- Support for tenant-specific keys where required.

Envelope encryption may be used for sensitive data.

The platform must not store encryption keys alongside the data they protect.

---

## 10. Personal Data and Privacy Management

The platform must support privacy requirements applicable to its deployment jurisdictions and customer agreements.

### 10.1 Personal data processing

The platform should record:

- Data categories.
- Processing purpose.
- Data source.
- Data owner or responsible organization.
- Processing location.
- Retention period.
- Authorized recipients.
- Applicable processing restrictions.

### 10.2 Privacy controls

- Minimize personal data in agent context.
- Restrict personal data retrieval by role and purpose.
- Avoid unnecessary personal data in logs and traces.
- Apply masking or pseudonymization where appropriate.
- Restrict external processing.
- Support access and deletion workflows where legally applicable.
- Maintain records of processing activities where required.
- Support legal holds and regulatory exceptions.

### 10.3 Regulatory considerations

The platform must be configurable to support applicable obligations, potentially including:

- Canadian privacy requirements, including PIPEDA where applicable.
- Applicable provincial privacy legislation.
- GDPR where relevant to European data subjects or operations.
- Sector-specific requirements.
- Customer contractual and internal data-handling policies.

This document defines technical architecture controls, not a legal compliance certification. Applicable requirements must be confirmed with the organization's privacy and legal teams.

---

## 11. Data Retention and Deletion

Different data types require different retention periods.

### 11.1 Retention categories

| Data type | Retention considerations |
|---|---|
| Execution metadata | Operational and audit requirements. |
| Prompts and responses | Privacy, troubleshooting and provider restrictions. |
| Workflow state | Recovery and business process requirements. |
| Tool results | Business purpose and source-system policy. |
| Artifacts | Project and customer retention requirements. |
| Audit events | Security and regulatory requirements. |
| Traces and logs | Operational value and privacy exposure. |
| Evaluation datasets | Reproducibility and data minimization. |
| Backups | Recovery requirements and deletion propagation. |

Actual retention periods must be configurable and approved. A single global retention period is not sufficient.

### 11.2 Deletion workflow

```mermaid
sequenceDiagram
    participant U as Authorized User
    participant API as Platform API
    participant P as Policy Engine
    participant D as Deletion Service
    participant DB as PostgreSQL
    participant O as Object Storage
    participant T as Telemetry
    participant A as Audit Storage

    U->>API: Request data deletion
    API->>P: Validate authorization and policy
    P-->>API: Permit
    API->>D: Create deletion request

    D->>DB: Delete or anonymize eligible records
    D->>O: Delete eligible artifacts
    D->>T: Apply telemetry deletion policy
    D->>A: Record deletion event

    D-->>API: Deletion status
    API-->>U: Report status
```

### 11.3 Deletion requirements

- Validate the requester and scope.
- Identify all relevant data locations.
- Check legal holds and retention exceptions.
- Delete or anonymize eligible records.
- Propagate deletion to derived stores and indexes.
- Handle backups according to approved backup lifecycle controls.
- Record completion and outstanding exceptions.
- Provide a deletion status report.

Deletion from the primary database does not guarantee deletion from backups, caches, vector stores, search indexes, or external providers.

The platform must maintain a deletion propagation strategy for each data store.

---

## 12. Observability and Privacy

Observability is necessary for explainability, operations, and security. However, traces and logs can become an additional repository of sensitive information.

### Requirements

- Capture metadata by default rather than unrestricted raw payloads.
- Apply redaction before telemetry export.
- Restrict raw prompt and response capture.
- Avoid logging credentials, tokens, and secret values.
- Apply tenant isolation to traces.
- Define retention periods.
- Restrict access to sensitive execution details.
- Record privileged trace access.
- Protect audit data from unauthorized alteration.
- Ensure telemetry processors cannot unintentionally bypass data protection policies.

### Recommended trace capture model

| Data | Default behavior |
|---|---|
| Execution ID | Capture |
| Tenant ID | Capture |
| Agent ID | Capture |
| Tool ID | Capture |
| Operation name | Capture |
| Model and provider | Capture |
| Token usage | Capture |
| Duration and status | Capture |
| Authorization decision | Capture |
| Raw prompt | Restricted or disabled |
| Raw LLM response | Restricted or disabled |
| Tool arguments | Redacted or reference-based |
| Tool output | Redacted or reference-based |
| Credentials | Never capture |

Where raw data is necessary for troubleshooting, it must be separately protected with explicit access controls and retention.

---

## 13. Evaluation and Dataset Privacy

Evaluation and continuous improvement introduce additional data-processing risks.

Production traces may contain sensitive information. They must not automatically become evaluation datasets.

### Requirements

- Evaluate whether data is eligible for reuse.
- Apply data minimization and redaction.
- Preserve tenant isolation.
- Control dataset access.
- Version datasets and their provenance.
- Restrict external evaluator providers.
- Apply retention and deletion policies.
- Prevent unauthorized use of customer information for training or optimization.

### Dataset governance

An evaluation dataset should include:

```yaml
dataset:
  id: code-review-baseline
  version: "1.0"

  ownership:
    tenant_id: tenant-001
    owner: engineering

  classification: confidential
  purpose: agent_evaluation

  source:
    type: approved_test_data
    provenance_required: true

  processing:
    external_llm_allowed: false
    redaction_required: true

  retention:
    policy: evaluation-standard
```

Evaluation datasets must be isolated from production credentials and production write capabilities.

---

## 14. Data Protection Threats

| ID | Threat | Required controls |
|---|---|---|
| DP-THR-001 | Sensitive data exposed in prompts | Data minimization and provider policy. |
| DP-THR-002 | Secrets leaked through traces | Mandatory telemetry redaction. |
| DP-THR-003 | Cross-tenant data access | Tenant-scoped authorization and isolation. |
| DP-THR-004 | Sensitive tool output exposed | Output classification and filtering. |
| DP-THR-005 | Unauthorized LLM provider processing | Provider allowlists and policy enforcement. |
| DP-THR-006 | Data stored in unauthorized regions | Residency-aware storage and provider selection. |
| DP-THR-007 | Data retained beyond approved periods | Automated retention enforcement. |
| DP-THR-008 | Incomplete deletion | Data inventory and deletion propagation. |
| DP-THR-009 | Evaluation dataset leakage | Dataset isolation and governance. |
| DP-THR-010 | Sensitive cache data exposed | Cache isolation, encryption and access control. |
| DP-THR-011 | Backup data improperly accessed | Backup encryption and restricted access. |
| DP-THR-012 | Derived artifacts expose confidential source data | Classification inheritance and output controls. |

---

## 15. Backend Component Structure

Suggested structure:

```text
backend/src/agent_harness/
└── data_protection/
    ├── domain/
    │   ├── data_classification.py
    │   ├── data_asset.py
    │   ├── data_processing_activity.py
    │   └── retention_policy.py
    │
    ├── classification/
    │   ├── classification_service.py
    │   └── classification_policy.py
    │
    ├── detection/
    │   ├── pii_detector.py
    │   ├── secret_detector.py
    │   └── sensitive_data_detector.py
    │
    ├── protection/
    │   ├── data_redactor.py
    │   ├── data_masker.py
    │   └── output_filter.py
    │
    ├── access/
    │   ├── data_access_policy.py
    │   └── data_access_service.py
    │
    ├── encryption/
    │   ├── encryption_service.py
    │   └── key_management.py
    │
    ├── retention/
    │   ├── retention_manager.py
    │   └── expiration_scheduler.py
    │
    ├── deletion/
    │   ├── deletion_service.py
    │   ├── deletion_coordinator.py
    │   └── deletion_verifier.py
    │
    ├── privacy/
    │   ├── processing_registry.py
    │   ├── privacy_request_service.py
    │   └── residency_policy.py
    │
    └── audit/
        └── data_access_audit.py
```

Shared capabilities should be exposed through stable interfaces. Individual modules should not independently implement conflicting tenant-isolation or redaction mechanisms.

---

## 16. Frontend Capabilities

The platform should provide a Data Protection & Privacy administration area.

### Data Classification
- Manage classification levels.
- View data assets and ownership.
- Configure classification policies.
- Inspect classification exceptions.

### Data Access
- Review sensitive data access.
- Inspect tenant and resource permissions.
- Review privileged access.
- Identify unusual access patterns.

### LLM Data Policies
- Manage approved providers and models.
- Configure data classification restrictions.
- Review external processing policies.
- Inspect provider-related policy decisions.

### Retention and Deletion
- Configure retention policies.
- Review deletion requests.
- Monitor deletion progress.
- Manage legal holds and exceptions.

### Privacy Audit
- View processing activity.
- Inspect access and export history.
- Review data handling violations.
- Export authorized privacy reports.

Access to this area must itself be restricted to authorized administrators and privacy/security roles.

---

## 17. Data Protection Requirements

| ID | Requirement | Priority |
|---|---|---|
| DP-001 | The platform shall support configurable data classification. | Must |
| DP-002 | Sensitive data shall be protected across the execution lifecycle. | Must |
| DP-003 | The platform shall enforce tenant isolation across platform components. | Must |
| DP-004 | Sensitive information shall be minimized before LLM submission. | Must |
| DP-005 | LLM provider eligibility shall be evaluated against data policies. | Must |
| DP-006 | The platform shall support detection of personal data and secrets. | Must |
| DP-007 | Telemetry shall apply sensitive-data redaction. | Must |
| DP-008 | Credentials shall never be stored in ordinary prompts or logs. | Must |
| DP-009 | Data shall be encrypted in transit and at rest. | Must |
| DP-010 | Encryption keys shall be managed through approved key management. | Must |
| DP-011 | The platform shall support configurable retention policies. | Must |
| DP-012 | The platform shall support controlled data deletion. | Must |
| DP-013 | Deletion shall account for dependent data stores and indexes. | Must |
| DP-014 | Data residency restrictions shall be enforceable. | Must |
| DP-015 | Evaluation datasets shall be governed and tenant-isolated. | Must |
| DP-016 | Sensitive data access shall be auditable. | Must |
| DP-017 | Derived artifacts shall preserve appropriate classification. | Must |
| DP-018 | Privacy and data-access requests shall be authorized. | Must |
| DP-019 | Legal holds and approved retention exceptions shall be supported. | Should |
| DP-020 | The platform shall provide privacy and data-protection reporting. | Should |

---

## 18. Implementation Roadmap

### Phase 1 — Foundational Protection
- Define data classification.
- Establish trusted tenant context.
- Enforce tenant-aware persistence.
- Enable encryption at rest and in transit.
- Establish secret handling and telemetry redaction.
- Define initial retention policies.

### Phase 2 — Agent and LLM Protection
- Implement sensitive-data detection.
- Integrate provider eligibility policies.
- Add prompt and output protection.
- Apply classification-aware context construction.
- Restrict sensitive data in traces and artifacts.

### Phase 3 — Enterprise Privacy Controls
- Implement retention management.
- Implement deletion coordination.
- Introduce residency-aware policy enforcement.
- Add processing activity records.
- Implement privacy request workflows.

### Phase 4 — Advanced Governance
- Add classification inheritance.
- Implement advanced sensitive-data detection.
- Integrate evaluation dataset governance.
- Introduce data-access anomaly detection.
- Automate deletion verification and compliance reporting.

---

## 19. Validation and Definition of Done

The capability is ready for production validation when:

- Data classification is consistently applied.
- Tenant isolation has been tested across all stores.
- Unauthorized cross-tenant access is blocked.
- LLM provider policies are enforced.
- Sensitive data is minimized before external processing.
- Secrets are excluded from prompts, traces, and logs.
- Encryption is enabled and key management is operational.
- Retention policies are implemented.
- Deletion propagation is tested.
- Backups and derived data are covered by retention policies.
- Evaluation datasets have access controls and provenance.
- Sensitive access is auditable.
- Privacy-related incidents can be investigated.
- Operational ownership and retention responsibilities are documented.

---

## 20. Open Decisions

1. What data classifications will the organization formally adopt?
2. Which privacy and regulatory requirements apply to each deployment?
3. Which data residency regions are required?
4. Which LLM providers are approved for each classification?
5. What are the retention periods for prompts, traces, artifacts, and audit records?
6. Which KMS and secrets management services will be used?
7. Will tenant-specific encryption keys be required?
8. Which data stores require deletion propagation?
9. How will legal holds be implemented?
10. What privacy requests must be supported through the platform?
11. Which sensitive-data detection technologies will be adopted?
12. What data may be used for evaluation and continuous improvement?

---

## 21. Conclusion

Data Protection & Privacy is a foundational platform capability.

The Agent Harness must protect information regardless of where it is processed or stored, including agent context, LLM interactions, tool execution, workflow state, observability, evaluation, and generated artifacts.

The platform must enforce data classification, tenant isolation, provider restrictions, encryption, retention, and deletion through independently verifiable controls.

**No agent, tool, workflow, or external provider should be able to bypass the platform's data protection policies.**
