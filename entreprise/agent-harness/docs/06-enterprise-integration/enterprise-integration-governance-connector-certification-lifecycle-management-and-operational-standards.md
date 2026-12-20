# INT-007 — Enterprise Integration Governance, Connector Certification, Lifecycle Management & Operational Standards

**Document ID:** INT-007  
**Domain:** Enterprise Integration & Governance  
**Status:** Proposed Architecture Baseline  
**Version:** 1.0  
**Audience:** Platform Architects, Security Architects, Integration Engineers, DevSecOps, Product Owners, Operations, Enterprise Administrators  
**Dependencies:** INT-001 through INT-006

---

## 1. Purpose

This document defines the governance and operational lifecycle of integrations in the Agent Harness platform.

The platform must support multiple connector types, including:

- Platform-maintained connectors.
- Customer-developed connectors.
- Third-party connectors.
- MCP servers.
- REST and GraphQL adapters.
- Database connectors.
- Cloud service integrations.
- Hybrid integration workers.

Without a consistent governance model, connector capabilities, permissions, security quality, operational reliability, and ownership can become inconsistent.

This specification establishes:

1. Connector governance principles.
2. Connector ownership and accountability.
3. Connector registration and onboarding.
4. Certification and approval processes.
5. Versioning and release management.
6. Environment promotion.
7. Production activation and deactivation.
8. Operational monitoring and service levels.
9. Security and compliance reviews.
10. Connector retirement and replacement.
11. Governance requirements and implementation roadmap.

## 2. Governance principles

The following principles are mandatory.

### 2.1 Controlled registration

A connector must be registered before it can be used by an agent or workflow.

Registration does not automatically authorize execution.

### 2.2 Explicit ownership

Every connector must have an accountable technical owner and business owner.

Unowned connectors must not be activated in production.

### 2.3 Least privilege

A connector must declare the minimum permissions required for its functionality.

Permissions must be reviewed independently of the connector's advertised capabilities.

### 2.4 Certification before production

Every connector must pass the applicable functional, security, operational, and governance checks.

Certification must be scoped to a specific connector version and deployment environment.

### 2.5 Immutable versioning

Published connector versions must be immutable.

A change to executable code, tool schemas, permissions, or security-sensitive configuration requires a new version or explicitly versioned configuration revision.

### 2.6 Continuous validation

Certification is not permanent.

The platform must periodically reassess connector security, dependencies, permissions, reliability, and ownership.

### 2.7 Controlled deprecation

A connector must have a documented deprecation and retirement process to prevent unexpected workflow failures.

### 2.8 Separation of duties

Connector development, security approval, and production activation should not be controlled exclusively by the same individual for high-risk integrations.

## 3. Governance scope

Governance applies to:

| Area | Governance responsibility |
|---|---|
| Connector registry | Registration and metadata integrity |
| Connector ownership | Technical and business accountability |
| Connector permissions | Scope review and approval |
| Connector security | Vulnerability and security assessment |
| Connector certification | Technical and operational validation |
| Connector versions | Immutable version management |
| Environment promotion | Controlled deployment |
| Production activation | Explicit operational authorization |
| Connector monitoring | Health and performance oversight |
| Connector incidents | Suspension and recovery |
| Connector retirement | Controlled deactivation and replacement |
| MCP servers | Server and tool governance |
| Hybrid workers | Registration, version, and trust management |

The policy applies to all tenants, although customers may configure additional governance requirements.

## 4. Connector classification

Connectors must be classified according to ownership, trust, and risk.

### 4.1 Ownership classification

| Type | Description | Governance |
|---|---|---|
| Platform-managed | Developed and maintained by Agent Harness | Platform release process |
| Customer-managed | Developed or supplied by a customer | Customer approval and platform validation |
| Third-party | Supplied by an external vendor | Vendor review and controlled certification |
| Community | Open-source or community-maintained | Enhanced provenance and security review |
| Internal enterprise | Developed by an enterprise integration team | Enterprise-specific approval |

### 4.2 Risk classification

| Level | Description | Example | Required governance |
|---|---|---|---|
| Low | Read-only, limited data access | Read public metadata | Basic certification |
| Medium | Access to internal business information | Read project information | Security and data review |
| High | Sensitive information or business write operations | Create or update tickets | Enhanced security and approval |
| Critical | Privileged, financial, administrative, or irreversible operations | Modify production infrastructure | Formal security review, separation of duties, explicit approval |

Risk classification must consider:

- Data sensitivity.
- External side effects.
- Permission scope.
- Privilege level.
- Business criticality.
- Reversibility.
- Network reachability.
- Connector provenance.
- Runtime isolation.
- Tenant exposure.

The highest applicable risk category determines the minimum governance requirements.

## 5. Connector governance roles

| Role | Responsibility |
|---|---|
| Connector Owner | Overall accountability for connector lifecycle |
| Technical Owner | Implementation, maintenance, compatibility |
| Business Owner | Business purpose and operational justification |
| Security Reviewer | Security and permission assessment |
| Integration Administrator | Registry and configuration management |
| Release Manager | Version publication and promotion |
| Platform Operator | Production activation and monitoring |
| Tenant Administrator | Tenant-level approval and configuration |
| Risk Owner | Formal acceptance of residual risk |
| Auditor | Independent governance and evidence review |

### 5.1 Separation of duties

For high-risk and critical connectors:

- Developer cannot be the sole production approver.
- Security reviewer must independently assess security-sensitive changes.
- Production activation must be performed by an authorized release or platform operator.
- Residual-risk acceptance must be assigned to an authorized risk owner.
- Administrative actions must be audited.

Small deployments may combine some roles, but compensating controls must be documented.

## 6. Connector lifecycle

The connector lifecycle is defined as follows:

```mermaid
stateDiagram-v2
    [*] --> Submitted
    Submitted --> UnderReview
    UnderReview --> Rejected
    UnderReview --> Registered
    Registered --> Testing
    Testing --> CertificationPending
    CertificationPending --> Certified
    CertificationPending --> Testing
    Certified --> Approved
    Approved --> Staging
    Staging --> ProductionReady
    ProductionReady --> Active
    Active --> Suspended
    Suspended --> Active
    Active --> Deprecated
    Suspended --> Deprecated
    Deprecated --> Retired
    Rejected --> [*]
    Retired --> [*]
```

### 6.1 Lifecycle states

| State | Description | Execution permitted |
|---|---|---|
| Submitted | Connector submitted for onboarding | No |
| Under Review | Metadata and ownership being reviewed | No |
| Rejected | Submission rejected | No |
| Registered | Connector identity and metadata created | No |
| Testing | Functional and security testing | Controlled test environment only |
| Certification Pending | Awaiting final certification decision | No production execution |
| Certified | Applicable certification checks passed | No automatic production execution |
| Approved | Approved for a defined environment | Not until activated |
| Staging | Deployed in staging | Staging only |
| Production Ready | Production deployment gates satisfied | No until activated |
| Active | Approved and enabled for execution | Yes, within scope |
| Suspended | Temporarily disabled | No new execution |
| Deprecated | Replacement or retirement planned | Existing approved use only, according to policy |
| Retired | Permanently withdrawn | No |

A connector may have different deployment states in different environments.

For example, version 2.0 may be active in staging while version 1.8 remains active in production.

## 7. Connector registration

### 7.1 Required metadata

Every connector registration must include:

| Field | Description |
|---|---|
| Connector ID | Immutable unique identifier |
| Name | Human-readable connector name |
| Description | Business and technical purpose |
| Connector Type | MCP, REST, database, cloud, custom, etc. |
| Owner | Accountable technical owner |
| Business Owner | Business accountability |
| Provider | Platform, customer, vendor, community |
| Risk Classification | Low, medium, high, critical |
| Supported Environments | Development, staging, production |
| Version | Initial connector version |
| Tool Inventory | Available operations |
| Permission Scopes | Required access |
| Data Classification | Data accessed or processed |
| Network Destinations | Approved endpoints |
| Authentication Method | OAuth, workload identity, certificate, etc. |
| Execution Model | Hosted, isolated worker, hybrid |
| Dependencies | External libraries and services |
| Support Contact | Operational support owner |
| Documentation | Setup, usage, limitations, recovery |
| Certification Status | Current governance state |

### 7.2 Registration validation

The registry must validate:

- Required metadata completeness.
- Connector ID uniqueness.
- Ownership assignment.
- Version format.
- Declared tool inventory.
- Declared permission scopes.
- Data classification.
- Authentication method.
- Supported deployment model.
- Security review requirements.

Incomplete registrations must not progress to certification.

## 8. Certification framework

Certification confirms that a specific connector version satisfies defined requirements.

Certification is not a guarantee that the connector is free of vulnerabilities or operational failures.

### 8.1 Certification domains

| Domain | Validation |
|---|---|
| Functional | Tool contracts, expected behavior, error handling |
| Security | Authentication, authorization, secrets, isolation |
| Network | Destination restrictions, TLS, egress |
| Data protection | Classification, minimization, redaction |
| Reliability | Timeouts, retries, idempotency, recovery |
| Performance | Latency, concurrency, resource usage |
| Observability | Traces, metrics, logs, audit |
| Compatibility | API, schema, protocol, runtime compatibility |
| Documentation | Setup, configuration, limitations, troubleshooting |
| Governance | Ownership, approvals, risk acceptance |

### 8.2 Certification levels

| Level | Name | Intended use |
|---|---|---|
| C0 | Registered | Connector identity and metadata established |
| C1 | Functionally Validated | Functional and contract tests passed |
| C2 | Security Validated | Security and isolation checks passed |
| C3 | Production Certified | Full applicable operational and governance checks passed |

A connector must reach C3 before production activation.

Low-risk connectors may use a reduced test depth, but the required control categories cannot be skipped without an approved exception.

### 8.3 Certification evidence

The certification record must contain:

- Connector ID and version.
- Artifact digest.
- Source revision.
- Test suite version.
- Test execution results.
- Security scan results.
- SBOM reference.
- Permission review.
- Data classification assessment.
- Operational readiness assessment.
- Reviewer identities.
- Approval timestamps.
- Outstanding findings.
- Residual risk.
- Certification expiry or review date.

Evidence must be linked to the exact connector version.

## 9. Connector permissions governance

### 9.1 Permission declaration

Every connector must declare permissions at tool level.

Example:

```yaml
connector:
  id: github
  version: "1.0.0"

tools:
  - id: repository.read
    access: read
    resources:
      - repository
    risk: low

  - id: pull_request.create
    access: write
    resources:
      - pull_request
    risk: high

  - id: pull_request.merge
    access: privileged
    resources:
      - pull_request
    risk: critical
    requires_approval: true
```

This is an illustrative declaration. The production permission model must use platform-defined schemas and enforce authorization at runtime.

### 9.2 Permission approval

Approval must consider:

- Business necessity.
- Resource scope.
- Read/write distinction.
- Environment.
- Tenant scope.
- Data classification.
- Side-effect severity.
- Reversibility.
- Human approval requirements.

### 9.3 Permission review

Permissions must be reviewed:

- During initial certification.
- When a new tool is introduced.
- When an existing tool expands its scope.
- When connector ownership changes.
- When the external provider changes its permission model.
- Periodically according to risk.
- Following a security incident.

Unused permissions should be removed.

## 10. Versioning and release management

### 10.1 Versioning policy

Use semantic versioning where appropriate:

`MAJOR.MINOR.PATCH`

| Change | Version impact |
|---|---|
| Breaking tool contract | MAJOR |
| New backward-compatible capability | MINOR |
| Bug or security fix without contract change | PATCH |
| Permission expansion | Security review and versioned change |
| Authentication change | Security review and versioned change |
| Runtime or dependency change | Revalidation according to impact |
| Tool schema change | Versioned schema and compatibility review |

Version numbers alone are insufficient to establish artifact identity.

Every release must have an immutable artifact digest.

### 10.2 Release record

A release record must include:

- Connector version.
- Artifact digest.
- Source commit.
- Build identity.
- Release notes.
- Breaking changes.
- Permission changes.
- Configuration changes.
- Security findings.
- Test results.
- Certification reference.
- Approval record.
- Rollback instructions.

### 10.3 Environment promotion

Promotion must follow a controlled sequence:

```mermaid
flowchart LR
    A[Development] --> B[Automated Tests]
    B --> C[Security Validation]
    C --> D[Staging]
    D --> E[Integration and Acceptance Tests]
    E --> F[Certification]
    F --> G[Production Approval]
    G --> H[Production Deployment]
    H --> I[Health Validation]
    I --> J[Controlled Activation]
```

A production connector must use an approved artifact already validated in the applicable earlier environments.

Production must not execute an unverified development artifact.

## 11. Production activation and deactivation

### 11.1 Activation conditions

Before activation, validate:

1. Connector is C3 certified.
2. Production approval exists.
3. Artifact digest matches certification evidence.
4. Required credentials are configured.
5. Permission scopes are approved.
6. Network destinations are approved.
7. Tenant configuration is valid.
8. Monitoring and audit are operational.
9. Support ownership is established.
10. No blocking security finding remains.

### 11.2 Activation scope

Activation must be scoped by:

- Tenant.
- Environment.
- Connector version.
- Tool inventory.
- Resource scope.
- Allowed operations.
- Applicable policies.

A connector may be globally registered but disabled for a particular tenant.

### 11.3 Deactivation

Authorized administrators must be able to:

- Disable new connector executions.
- Disable individual tools.
- Revoke credentials.
- Cancel queued jobs where possible.
- Prevent new workflow assignments.
- Preserve execution and audit history.

Deactivation must not silently delete operational evidence.

### 11.4 Emergency suspension

Security operations must be able to suspend a connector without waiting for the normal release process.

Emergency suspension must be:

- Authorized.
- Immediately enforceable.
- Audited.
- Visible to affected administrators.
- Followed by incident assessment.

## 12. Operational standards

### 12.1 Health monitoring

Every active connector must expose or support health information.

Monitor:

- Availability.
- Request success rate.
- Error rate.
- Latency.
- Timeout rate.
- Rate-limit responses.
- Authentication failures.
- Authorization denials.
- Retry frequency.
- Queue age.
- Resource consumption.
- Provider availability.

### 12.2 Operational objectives

Initial objectives should be established per connector class and business criticality.

| Metric | Initial target |
|---|---|
| Connector health visibility | 100% of active connectors |
| Execution audit coverage | 100% of accepted execution requests |
| Unauthorized tool invocation | 100% denied by enforcement controls |
| Credential exposure in logs | 0 known occurrences |
| Critical security finding | No unresolved finding at production activation |
| Connector ownership | 100% of production connectors |
| Certification evidence | 100% of production connector versions |

These are proposed governance targets, not measured service-level achievements.

Availability and latency SLOs must be agreed separately for each connector and its external provider dependency.

### 12.3 Incident severity

| Severity | Description | Response |
|---|---|---|
| SEV-1 | Active compromise, credential exposure, cross-tenant access | Immediate containment |
| SEV-2 | Critical connector outage or serious security weakness | Urgent investigation and remediation |
| SEV-3 | Degraded performance or limited functionality | Prioritized operational response |
| SEV-4 | Minor defect or documentation issue | Normal maintenance |

Response and notification times must be defined in the operational service model.

### 12.4 Connector runbooks

Every production connector must have a runbook covering:

- Health checks.
- Authentication troubleshooting.
- Common failure conditions.
- Rate-limit handling.
- Credential rotation.
- Safe retry and reconciliation.
- Suspension.
- Recovery.
- Escalation contacts.
- Rollback.
- Incident evidence collection.

## 13. Compatibility and deprecation

### 13.1 Compatibility policy

A connector version must declare compatibility with:

- Agent Harness API version.
- Connector runtime version.
- MCP protocol version, where applicable.
- External provider API version.
- Tool schema version.
- Authentication method.
- Required capabilities.

The platform must not silently change a running workflow's connector version.

An execution should retain the connector version and relevant configuration reference used at its start.

### 13.2 Deprecation

Deprecation requires:

- A replacement recommendation, where available.
- Affected tenant and workflow identification.
- Migration guidance.
- Published deprecation date.
- Defined support period.
- Owner and escalation path.
- Exception process.

A deprecated connector may remain available during a transition period, subject to risk and security policy.

### 13.3 Retirement

Retirement requires:

1. Disable new activation.
2. Identify dependent agents and workflows.
3. Notify affected owners.
4. Migrate or disable dependencies.
5. Stop new executions.
6. Revoke credentials.
7. Remove active network permissions.
8. Archive required metadata and audit evidence.
9. Retain records according to policy.
10. Mark the connector as retired.

Retired connector identifiers must not be silently reused for different implementations.

## 14. Governance exception management

Exceptions may be necessary during migration or in constrained enterprise environments.

An exception must include:

- Connector ID and version.
- Requirement being waived.
- Business justification.
- Risk assessment.
- Compensating controls.
- Named risk owner.
- Approval record.
- Expiration date.
- Remediation plan.

Exceptions must be:

- Time-bounded.
- Audited.
- Periodically reviewed.
- Revocable.
- Visible to authorized governance administrators.

Critical security controls such as tenant isolation, credential protection, and authorization enforcement must not be waived through ordinary connector exceptions.

## 15. Governance data model

The following logical entities are proposed.

| Entity | Purpose |
|---|---|
| Connector | Connector identity and metadata |
| ConnectorVersion | Immutable release identity |
| ConnectorOwner | Technical and business ownership |
| ConnectorTool | Declared tool inventory |
| ConnectorPermission | Approved permission scope |
| ConnectorCertification | Certification result and evidence |
| ConnectorApproval | Approval decisions |
| ConnectorDeployment | Environment deployment state |
| ConnectorActivation | Tenant and environment activation |
| ConnectorHealth | Operational health snapshots |
| ConnectorFinding | Security and quality findings |
| ConnectorException | Approved governance exceptions |
| ConnectorDeprecation | Deprecation and migration records |
| ConnectorAuditEvent | Lifecycle and administrative audit events |

### 15.1 Important relationships

```mermaid
erDiagram
    CONNECTOR ||--o{ CONNECTOR_VERSION : has
    CONNECTOR_VERSION ||--o{ CONNECTOR_TOOL : exposes
    CONNECTOR_TOOL ||--o{ CONNECTOR_PERMISSION : requires
    CONNECTOR_VERSION ||--o{ CONNECTOR_CERTIFICATION : receives
    CONNECTOR_CERTIFICATION ||--o{ CONNECTOR_APPROVAL : supports
    CONNECTOR_VERSION ||--o{ CONNECTOR_DEPLOYMENT : deployed_as
    CONNECTOR_DEPLOYMENT ||--o{ CONNECTOR_ACTIVATION : activates
    CONNECTOR_VERSION ||--o{ CONNECTOR_FINDING : has
    CONNECTOR ||--o{ CONNECTOR_EXCEPTION : receives
    CONNECTOR ||--o{ CONNECTOR_AUDIT_EVENT : records
    CONNECTOR ||--o{ CONNECTOR_HEALTH : reports
```

The implementation must preserve historical certification and approval evidence. Updating a connector must not overwrite previous release records.

## 16. API design

Illustrative platform APIs:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/integrations/connectors` | Submit connector |
| GET | `/integrations/connectors` | List connectors |
| GET | `/integrations/connectors/{id}` | Connector details |
| POST | `/integrations/connectors/{id}/versions` | Register new version |
| POST | `/integrations/connectors/{id}/certifications` | Submit certification |
| GET | `/integrations/connectors/{id}/certifications` | Certification history |
| POST | `/integrations/connectors/{id}/approvals` | Record approval |
| POST | `/integrations/connectors/{id}/deployments` | Request deployment |
| POST | `/integrations/connectors/{id}/activations` | Activate connector |
| POST | `/integrations/connectors/{id}/suspend` | Suspend connector |
| POST | `/integrations/connectors/{id}/deprecate` | Deprecate connector |
| POST | `/integrations/connectors/{id}/retire` | Retire connector |
| GET | `/integrations/connectors/{id}/health` | Operational health |
| GET | `/integrations/connectors/{id}/audit` | Lifecycle audit history |

All lifecycle-changing APIs must enforce authorization, tenant scope, approval rules, idempotency where appropriate, and audit logging.

The backend remains authoritative for connector lifecycle state. The frontend must not directly modify lifecycle status.

## 17. Frontend governance modules

### 17.1 Connector catalog

- Search and filter connectors.
- View ownership and provider.
- Display risk classification.
- Show certification and lifecycle status.
- Identify deprecated and suspended connectors.

### 17.2 Connector onboarding wizard

Collect:

- Connector metadata.
- Ownership.
- Technical type.
- Tool inventory.
- Permissions.
- Authentication requirements.
- Network destinations.
- Data classification.
- Deployment model.
- Documentation.

The wizard creates a submission, not an active connector.

### 17.3 Certification workspace

Display:

- Required certification checks.
- Automated test results.
- Security findings.
- Permission review.
- Artifact provenance.
- Approval history.
- Residual risks.
- Certification decision.

### 17.4 Release management

Display:

- Connector versions.
- Release notes.
- Environment deployments.
- Certification references.
- Approval status.
- Deployment history.
- Rollback options.

### 17.5 Operations console

Display:

- Active connector health.
- Failure rates.
- Latency.
- Authentication failures.
- Rate limiting.
- Security alerts.
- Suspension controls.
- Incident history.

### 17.6 Governance administration

Display:

- Outstanding reviews.
- Expiring certifications.
- Unowned connectors.
- Excessive permissions.
- Deprecated integrations.
- Open exceptions.
- Overdue remediation actions.

## 18. Security and audit requirements

Every governance action must record:

- Actor identity.
- Actor role.
- Tenant context.
- Connector ID.
- Connector version.
- Previous state.
- New state.
- Reason.
- Approval reference.
- Timestamp.
- Correlation ID.
- Outcome.

Sensitive administrative actions include:

- Permission expansion.
- Certification approval.
- Production activation.
- Emergency suspension.
- Credential rotation.
- Exception approval.
- Connector retirement.

These actions must have appropriate authorization and separation-of-duties controls.

## 19. Functional and technical requirements

| Requirement ID | Requirement | Priority |
|---|---|---|
| INT-007-001 | Maintain a central connector
