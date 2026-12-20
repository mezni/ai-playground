# INT-011 — Enterprise Integration Governance, Lifecycle Management, Versioning, Deprecation & Change Control

## 1. Purpose

This document defines the governance model and lifecycle management framework for all integrations managed by the Agent Harness Enterprise Integration Layer.

The platform must provide a controlled and traceable lifecycle for:

- Connectors.
- Connector versions.
- MCP servers.
- MCP tools.
- Tool definitions and schemas.
- Connector configurations.
- Authentication profiles.
- Permission assignments.
- Integration policies.
- Provider API compatibility.
- Integration runtime configurations.

The governance model ensures that integrations are approved, secure, compatible, observable, and maintainable throughout their operational lifetime.

It also prevents unauthorized changes to integration capabilities, permissions, credentials, and execution behavior.

## 2. Governance principles

| Principle | Description |
|---|---|
| Explicit ownership | Every integration has an accountable owner. |
| Controlled onboarding | New integrations require review before production use. |
| Least privilege | Capabilities and permissions are granted explicitly. |
| Separation of duties | Development, approval, and production administration are controlled independently where risk requires it. |
| Version immutability | Published connector versions cannot be silently modified. |
| Traceability | Every important lifecycle change is recorded and attributable. |
| Continuous validation | Approved integrations are periodically reassessed. |
| Backward compatibility | Changes must not unexpectedly break existing consumers. |
| Risk-based governance | Approval requirements reflect operation risk and data sensitivity. |
| Reversibility | Changes must have rollback or recovery procedures where technically possible. |

## 3. Governance scope

Governance applies to the complete integration ecosystem.

### 3.1 Governed resources

| Resource | Governance concerns |
|---|---|
| Connector | Ownership, purpose, trust, certification |
| Connector version | Compatibility, security, release status |
| MCP server | Identity, endpoint, trust, availability |
| MCP tool | Schema, permissions, side effects |
| Tool definition | Contract, risk, input/output validation |
| Connector configuration | Tenant scope, environment, approved settings |
| Authentication profile | Identity, scopes, credential lifecycle |
| Permission assignment | Principal, resource, operation, expiry |
| Integration policy | Authorization, restrictions, approval |
| Runtime configuration | Isolation, resources, network access |
| Provider API dependency | Compatibility, deprecation, security |

### 3.2 Governance boundaries

The Integration Governance capability does not replace:

- Platform IAM.
- Central authorization and policy enforcement.
- Enterprise secrets management.
- Security operations.
- Privacy governance.
- Agent definition governance.
- Workflow governance.

It coordinates with these capabilities and enforces integration-specific requirements.

## 4. Governance roles and responsibilities

### 4.1 Roles

| Role | Responsibilities |
|---|---|
| Platform Owner | Owns the integration platform and governance framework. |
| Integration Architect | Reviews integration architecture and technical contracts. |
| Connector Owner | Maintains connector functionality and documentation. |
| Security Reviewer | Reviews trust, permissions, credentials, and attack surface. |
| Privacy Reviewer | Reviews data classification and processing implications where required. |
| Certification Authority | Confirms compliance with connector certification requirements. |
| Platform Operator | Manages approved deployments and operational lifecycle. |
| Tenant Administrator | Configures and authorizes integrations within a tenant. |
| Developer | Implements and tests connector changes. |
| Auditor | Reviews lifecycle decisions and evidence. |

A person may hold multiple roles in a small deployment, but production approval for high-risk changes should maintain separation of duties.

### 4.2 Responsibility matrix

| Activity | Developer | Connector Owner | Security Reviewer | Platform Operator | Tenant Admin |
|---|---|---|---|---|---|
| Develop connector | Responsible | Accountable | Consulted | Informed | Informed |
| Submit connector | Responsible | Accountable | Informed | Informed | Informed |
| Review security | Consulted | Responsible for remediation | Accountable | Informed | Informed |
| Certify connector | Informed | Consulted | Consulted | Responsible | Informed |
| Publish connector | Informed | Authorized requester | Consulted | Accountable | Informed |
| Configure tenant | Informed | Consulted | Consulted | Informed | Accountable |
| Grant tenant permissions | Informed | Informed | Consulted | Informed | Accountable |
| Deprecate connector | Consulted | Responsible | Consulted | Accountable | Informed |
| Retire connector | Informed | Responsible | Consulted | Accountable | Consulted |

The exact approval workflow may vary by deployment model and risk classification.

## 5. Connector lifecycle

Every connector must follow a defined lifecycle.

### 5.1 Lifecycle states

| State | Meaning |
|---|---|
| `PROPOSED` | Connector has been submitted for consideration. |
| `IN_REVIEW` | Technical and governance review is in progress. |
| `REJECTED` | Connector did not meet required criteria. |
| `APPROVED_FOR_DEVELOPMENT` | Development may proceed under the approved scope. |
| `IN_DEVELOPMENT` | Connector implementation is underway. |
| `PENDING_CERTIFICATION` | Connector is submitted for certification. |
| `CERTIFIED` | Required certification checks passed. |
| `STAGING` | Connector is deployed in a controlled staging environment. |
| `PUBLISHED` | Connector is available in the approved catalog. |
| `ACTIVE` | Connector is authorized for use in at least one deployment or tenant. |
| `DEGRADED` | Connector has operational or security issues requiring attention. |
| `SUSPENDED` | New executions are blocked. |
| `DEPRECATED` | Connector remains available temporarily but is scheduled for retirement. |
| `RETIRING` | Migration and shutdown activities are in progress. |
| `RETIRED` | Connector is no longer available for new execution. |
| `ARCHIVED` | Metadata and required historical evidence are retained. |

`PUBLISHED` means the connector is available for selection. It does not mean that any tenant is automatically authorized to use it.

### 5.2 Lifecycle transitions

```mermaid
stateDiagram-v2
    [*] --> PROPOSED
    PROPOSED --> IN_REVIEW
    IN_REVIEW --> REJECTED
    IN_REVIEW --> APPROVED_FOR_DEVELOPMENT
    APPROVED_FOR_DEVELOPMENT --> IN_DEVELOPMENT
    IN_DEVELOPMENT --> PENDING_CERTIFICATION
    PENDING_CERTIFICATION --> IN_DEVELOPMENT: Remediation required
    PENDING_CERTIFICATION --> CERTIFIED
    CERTIFIED --> STAGING
    STAGING --> PUBLISHED
    PUBLISHED --> ACTIVE
    ACTIVE --> DEGRADED
    DEGRADED --> ACTIVE
    ACTIVE --> SUSPENDED
    DEGRADED --> SUSPENDED
    SUSPENDED --> ACTIVE: Authorized reinstatement
    ACTIVE --> DEPRECATED
    DEPRECATED --> RETIRING
    RETIRING --> RETIRED
    RETIRED --> ARCHIVED
```

Lifecycle transitions must be authorized, validated, and audited.

### 5.3 Transition rules

- A connector cannot be published without required certification.
- A connector cannot become active without an approved deployment configuration.
- Tenant authorization must be evaluated independently.
- A suspended connector cannot accept new operations.
- A deprecated connector must have a migration and retirement plan.
- A retired connector cannot execute new operations.
- Archived connector records remain available for historical audit and traceability.
- Reinstatement after suspension requires validation of the original suspension reason.

## 6. Connector onboarding

### 6.1 Submission requirements

A new connector proposal must include:

- Connector name and unique identifier.
- Business purpose.
- Business owner.
- Technical owner.
- Target enterprise system.
- Provider documentation.
- Proposed capabilities.
- Required permissions.
- Authentication model.
- Data classification.
- Expected data flows.
- Network destinations.
- Expected operational volume.
- Risk classification.
- Proposed deployment model.
- Maintenance and support approach.

### 6.2 Initial review

The onboarding review must assess:

1. Business need.
2. Existing connector alternatives.
3. Integration protocol.
4. Security architecture.
5. Data protection implications.
6. Authentication and authorization.
7. Network requirements.
8. Operational supportability.
9. Licensing and third-party dependencies.
10. Certification requirements.

Duplicate connectors should be avoided unless a documented requirement justifies separate implementations.

### 6.3 Onboarding decision

The result must be one of:

- Approved.
- Approved with conditions.
- Returned for additional information.
- Rejected.

Conditions must be recorded with owners and deadlines.

## 7. Connector certification governance

Certification verifies that a connector meets the platform's technical, security, operational, and governance requirements.

Certification must align with INT-007 and INT-009.

### 7.1 Certification dimensions

| Dimension | Validation |
|---|---|
| Contract compliance | Manifest and lifecycle interfaces |
| Schema validation | Tool inputs and outputs |
| Authentication | Approved identity and credential model |
| Authorization | Required permissions and enforcement |
| Network security | Egress restrictions and destination validation |
| Data protection | Classification, minimization, redaction |
| Runtime isolation | Resource and execution restrictions |
| Resilience | Timeout, retry, cancellation, recovery |
| Idempotency | Duplicate operation handling |
| Observability | Trace, metrics, and audit integration |
| Supply chain | SBOM, dependency scans, artifact integrity |
| Documentation | Operational and developer documentation |

### 7.2 Certification outcomes

- `PASSED`
- `PASSED_WITH_CONDITIONS`
- `FAILED`
- `EXPIRED`
- `REVOKED`

Conditional certification must define permitted environments, restrictions, and remediation deadlines.

### 7.3 Certification validity

Certification must not be considered permanently valid.

Reassessment should be triggered by:

- Major connector changes.
- New permissions.
- New data classifications.
- Authentication model changes.
- Significant dependency changes.
- Security vulnerabilities.
- Provider API changes.
- Changes to network destinations.
- Runtime isolation changes.
- Significant operational incidents.

A periodic reassessment interval should be established according to risk. A proposed starting point is annual reassessment for standard connectors, with more frequent reassessment for high-risk connectors.

## 8. Connector version governance

### 8.1 Versioning strategy

Use semantic versioning for connector releases:

`MAJOR.MINOR.PATCH`

| Version type | Meaning | Example |
|---|---|---|
| Major | Breaking contract or behavior change | 2.0.0 |
| Minor | Backward-compatible capability addition | 1.2.0 |
| Patch | Backward-compatible correction | 1.2.1 |

A connector version must identify:

- Connector ID.
- Version.
- Contract version.
- SDK version.
- Artifact digest.
- Build provenance.
- Certification result.
- Release timestamp.
- Publisher.
- Supported provider API versions.

### 8.2 Immutable releases

Published versions must be immutable.

If a bug is fixed, publish a new version.

The platform must never replace the contents of an existing version while retaining the same version identifier.

Artifact integrity must be verified using a cryptographic digest and approved signature verification process.

### 8.3 Version compatibility

Compatibility must be evaluated across:

- Platform connector contract.
- SDK version.
- Connector implementation.
- Tool schema.
- Provider API.
- Runtime environment.

A connector must declare its compatibility range.

The registry must reject incompatible combinations.

### 8.4 Tool schema compatibility

Tool schema changes require explicit compatibility analysis.

Potentially breaking changes include:

- Removing an input field.
- Changing a field type.
- Making an optional field mandatory.
- Changing field semantics.
- Removing an output field relied upon by consumers.
- Changing the meaning of a side effect.
- Expanding permissions.
- Changing idempotency guarantees.

A schema change must be treated as breaking when existing agents or workflows may interpret or use it differently.

### 8.5 Version pinning

The platform should support version pinning at:

- Tenant connector configuration.
- Workflow definition.
- Agent tool configuration.
- Execution instance.

The execution must record the actual connector version used.

An active execution must not silently switch connector versions.

## 9. Change management

### 9.1 Change classification

| Change type | Examples | Governance |
|---|---|---|
| Standard | Documentation correction, non-functional metadata | Lightweight review |
| Minor | Backward-compatible tool addition | Contract and compatibility review |
| Major | Breaking schema or behavior change | Full review and certification |
| Security-sensitive | Permission, credential, egress change | Security approval |
| Emergency | Critical vulnerability remediation | Expedited controlled approval |
| Configuration | Tenant endpoint or connection settings | Tenant-scoped validation and audit |
| Policy | Authorization or approval rule change | Policy governance workflow |

### 9.2 Change request requirements

Every governed change must include:

- Change ID.
- Resource ID and version.
- Requester.
- Business justification.
- Technical description.
- Security impact.
- Privacy impact where relevant.
- Compatibility assessment.
- Migration plan.
- Testing evidence.
- Rollback or recovery plan.
- Required approvers.
- Planned release window.

### 9.3 Change approval

Approval requirements must be risk-based.

Examples:

| Change | Minimum review |
|---|---|
| Documentation correction | Connector owner |
| New read-only tool | Connector owner and technical review |
| New write operation | Technical and security review |
| New administrative capability | Full security review |
| New credential scope | Security and connector owner |
| New network destination | Security review |
| New data classification | Privacy and security review |
| Production emergency fix | Authorized emergency change process |

Approval must be bound to the exact change version or artifact digest.

If the artifact changes after approval, the approval must be invalidated and the change re-evaluated.

## 10. Connector deprecation and retirement

### 10.1 Deprecation triggers

A connector may be deprecated because of:

- Provider API retirement.
- Security vulnerability.
- Unsupported dependencies.
- Better replacement connector.
- Business discontinuation.
- Excessive operational instability.
- Unsupported authentication mechanism.
- Certification failure.
- Contractual or compliance requirement.

### 10.2 Deprecation policy

A deprecation notice must include:

- Connector identifier and affected versions.
- Deprecation reason.
- Date of announcement.
- Planned retirement date.
- Replacement connector, if available.
- Migration instructions.
- Known compatibility issues.
- Support contact or owner.

A proposed standard deprecation notice period is 90 days. This is a default planning target, not an absolute requirement. Critical security issues may require immediate suspension.

### 10.3 Migration process

```mermaid
flowchart TD
    A[Deprecation Approved] --> B[Notify Affected Tenants]
    B --> C[Identify Active Dependencies]
    C --> D[Assess Replacement]
    D --> E[Prepare Migration Plan]
    E --> F[Test Replacement]
    F --> G{Migration Approved?}
    G -->|No| E
    G -->|Yes| H[Execute Migration]
    H --> I[Validate Workflows]
    I --> J[Disable New Use]
    J --> K[Retire Connector]
    K --> L[Archive Historical Evidence]
```

Migration must not automatically replace a connector in an existing workflow without validation.

### 10.4 Retirement requirements

Before retirement:

- New executions are blocked.
- Active executions are completed, cancelled, or reconciled.
- Dependent workflows are identified.
- Tenant administrators are notified.
- Credential revocation is planned.
- Audit history is preserved.
- Historical traces remain available according to retention policy.
- Connector artifacts are archived or removed according to policy.

### 10.5 Emergency suspension

The platform must support immediate suspension when a connector represents an active security or operational risk.

Suspension must:

- Block new executions.
- Preserve existing execution state.
- Record the reason and authority.
- Notify affected operators.
- Trigger incident handling where appropriate.
- Require explicit approval for reinstatement.

Whether in-flight operations are allowed to finish or cancelled must depend on the incident risk and operation type.

## 11. Tenant-level governance

Connector publication does not grant automatic access to all tenants.

Each tenant must have an explicit integration authorization and configuration.

Tenant-level controls include:

- Connector enablement.
- Approved version.
- Authentication profile.
- Allowed tools.
- Resource scopes.
- Environment.
- Data classification.
- Usage quotas.
- Approval requirements.
- Configuration status.

A tenant administrator must not be able to weaken platform-wide security policies.

### 11.1 Tenant configuration lifecycle

Suggested states:

- `DRAFT`
- `PENDING_VALIDATION`
- `PENDING_APPROVAL`
- `ACTIVE`
- `DEGRADED`
- `SUSPENDED`
- `DISABLED`

Tenant configuration changes must be independently auditable.

### 11.2 Environment separation

The platform should distinguish:

- Development.
- Test.
- Staging.
- Production.

Credentials and connector configurations must not be reused across environments unless an explicitly approved architecture permits it.

Production configuration changes must not be promoted automatically from development without validation and approval.

## 12. MCP server governance

MCP servers must follow an equivalent governance lifecycle.

### 12.1 MCP registration

Required information:

- Server identity.
- Publisher.
- Endpoint.
- Transport.
- Authentication model.
- Server version or pinned identity.
- Declared capabilities.
- Tool schemas.
- Data classification.
- Network destinations.
- Operational owner.
- Certification status.

### 12.2 Tool discovery and approval

Discovered MCP tools must initially remain unapproved.

The platform must compare discovered tools against the approved tool inventory.

Any material change to a tool schema, permission requirement, or side-effect classification must trigger review.

### 12.3 MCP server changes

The platform must monitor:

- Server identity changes.
- Tool additions and removals.
- Schema changes.
- Endpoint changes.
- Authentication changes.
- Provider version changes.
- Security advisories.

Unapproved changes must not silently become available to agents.

## 13. Integration policy governance

Integration policies define constraints over connector use.

Examples:

- Allowed connector types.
- Approved providers.
- Permitted network destinations.
- Allowed data classifications.
- Read/write restrictions.
- Tool-level permissions.
- Approval requirements.
- Rate limits.
- Execution quotas.
- Regional restrictions.

Policies must be:

- Versioned.
- Owned.
- Reviewed.
- Tested.
- Auditable.
- Explicitly activated.

Policy changes must use a controlled promotion process.

### 13.1 Policy lifecycle

```mermaid
flowchart LR
    A[Draft Policy] --> B[Review]
    B --> C[Automated Tests]
    C --> D{Tests Passed?}
    D -->|No| A
    D -->|Yes| E[Approval]
    E --> F[Staging]
    F --> G[Production Activation]
    G --> H[Monitoring]
    H --> I{Issue Detected?}
    I -->|Yes| J[Rollback]
    I -->|No| H
```

The platform must not allow connector code or agents to change active platform policies.

## 14. Governance evidence and auditability

Every important governance decision must produce an auditable event.

Examples:

- Connector submitted.
- Review started.
- Review completed.
- Certification passed or failed.
- Version published.
- Permission granted or revoked.
- Configuration activated.
- Connector suspended.
- Policy changed.
- Connector deprecated.
- Connector retired.

An audit event should include:

- Event ID.
- Tenant context where applicable.
- Resource identifier.
- Previous and new state.
- Actor identity.
- Actor role.
- Timestamp.
- Reason.
- Approval references.
- Change request ID.
- Artifact digest where applicable.
- Correlation and trace identifiers.

Audit records must be protected against unauthorized modification and deletion.

Governance records should be accessible through controlled administrative interfaces and APIs.

## 15. Governance notifications

The platform should notify relevant stakeholders about:

- New connector availability.
- Certification results.
- New connector versions.
- Security advisories.
- Connector suspension.
- Deprecation announcements.
- Upcoming retirement.
- Required tenant migrations.
- Policy changes.
- Certification expiry.

Notifications should support configurable delivery channels.

Sensitive configuration details must not be included in notification messages.

## 16. Frontend governance experience

The frontend must provide an Integration Governance workspace.

### 16.1 Governance dashboard

Display:

- Total connectors.
- Connectors by lifecycle state.
- Certification status.
- Pending reviews.
- Deprecated connectors.
- Suspended connectors.
- Upcoming retirements.
- Security review findings.

### 16.2 Connector governance details

Provide:

- Ownership.
- Version history.
- Lifecycle history.
- Certification evidence.
- Permissions and capability inventory.
- Security review status.
- Dependencies.
- Change requests.
- Deprecation plan.
- Audit history.

### 16.3 Change management interface

Support:

- Change request creation.
- Impact assessment.
- Review assignments.
- Approval workflow.
- Testing evidence.
- Release scheduling.
- Rollback references.
- Change history.

### 16.4 Approval interface

Approvers must be able to inspect the exact resource version, artifact digest, requested permissions, and change scope before approval.

The UI must not allow approval of a different artifact from the one reviewed.

## 17. Backend implementation boundaries

Recommended logical modules:

```text
backend/src/agent_harness/
  integrations/
    governance/
      lifecycle/
      ownership/
      certification/
      versioning/
      change_management/
      deprecation/
      mcp_governance/
      policy_governance/
      audit/
      notifications/
```

Suggested domain entities:

- `Connector`
- `ConnectorVersion`
- `ConnectorOwner`
- `ConnectorCertification`
- `ConnectorDependency`
- `ConnectorChangeRequest`
- `ConnectorLifecycleTransition`
- `ConnectorDeprecation`
- `TenantConnectorConfiguration`
- `MCPServerRegistration`
- `MCPToolApproval`
- `IntegrationPolicyVersion`
- `GovernanceApproval`
- `GovernanceAuditEvent`

These entities are logical domain concepts. Physical database design should be finalized during the integration database design phase.

## 18. Governance APIs

Suggested API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/integrations/governance/connectors` | Submit connector proposal |
| GET | `/api/v1/integrations/governance/connectors` | Search governed connectors |
| GET | `/api/v1/integrations/governance/connectors/{id}` | Retrieve connector governance details |
| POST | `/api/v1/integrations/governance/connectors/{id}/reviews` | Submit review |
| POST | `/api/v1/integrations/governance/connectors/{id}/certifications` | Register certification result |
| POST | `/api/v1/integrations/governance/connectors/{id}/versions` | Register connector version |
| POST | `/api/v1/integrations/governance/connectors/{id}/deprecations` | Start deprecation |
| POST | `/api/v1/integrations/governance/connectors/{id}/suspensions` | Suspend connector |
| POST | `/api/v1/integrations/governance/change-requests` | Create change request |
| GET | `/api/v1/integrations/governance/change-requests/{id}` | Retrieve change request |
| POST | `/api/v1/integrations/governance/change-requests/{id}/approvals` | Approve or reject change |
| GET | `/api/v1/integrations/governance/audit-events` | Search governance audit history |

These are proposed API contracts. Exact request and response schemas must be defined through the contract-first process in INT-009.

Every endpoint must enforce IAM and tenant-scoped authorization.

## 19. Non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-011-001 | Define connector lifecycle states and transitions. | P0 |
| INT-011-002 | Require explicit connector ownership. | P0 |
| INT-011-003 | Require governance review before production publication. | P0 |
| INT-011-004 | Integrate connector certification with INT-007. | P0 |
| INT-011-005 | Enforce immutable published connector versions. | P0 |
| INT-011-006 | Track SDK, contract, and provider compatibility. | P0 |
| INT-011-007 | Record the connector version used by every execution. | P0 |
| INT-011-008 | Implement controlled production change approval. | P0 |
| INT-011-009 | Support emergency connector suspension. | P0 |
| INT-011-010 | Support connector deprecation and retirement. | P0 |
| INT-011-011 | Maintain governance audit history. | P0 |
| INT-011-012 | Separate connector publication from tenant authorization. | P0 |
| INT-011-013 | Require review of material MCP tool changes. | P0 |
| INT-011-014 | Provide connector ownership and dependency tracking. | P1 |
| INT-011-015 | Provide automated compatibility assessment. | P1 |
| INT-011-016 | Provide governance notifications. | P1 |
| INT-011-017 | Provide governance dashboard and review interface. | P1 |
| INT-011-018 | Support risk-based certification reassessment. | P1 |
| INT-011-019 | Support controlled policy promotion. | P1 |
| INT-011-020 | Support tenant-level connector configuration governance. | P1 |
| INT-011-021 | Support automated deprecation impact analysis. | P2 |
| INT-011-022 | Support automated dependency vulnerability notifications. | P2 |
| INT-011-023 | Support advanced governance reporting. | P2 |

## 20. Implementation roadmap

### Phase 1 — Governance foundation

- Define lifecycle states and transitions.
- Define connector ownership.
- Implement lifecycle transition validation.
- Implement immutable version registration.
- Implement governance audit events.
- Enforce publication and tenant activation separation.

### Phase 2 — Certification and change management

- Integrate certification results.
- Implement change requests.
- Implement approval workflows.
- Validate artifact digest at approval and publication.
- Implement security-sensitive change classification.
- Implement emergency suspension.

### Phase 3 — Deprecation and retirement

- Implement deprecation workflow.
- Identify tenant and workflow dependencies.
- Provide migration planning.
- Implement controlled retirement.
- Preserve historical evidence.

### Phase 4 — MCP and policy governance

- Implement MCP server registration.
- Track discovered tool changes.
- Require explicit tool approval.
- Implement policy versioning and promotion.
- Integrate policy changes with audit.

### Phase 5 — Advanced governance

- Add automated compatibility analysis.
- Add dependency and vulnerability notifications.
- Add governance reporting.
- Add automated deprecation impact analysis.
- Add periodic certification reassessment.

## 21. Definition of Done

- [ ] Connector lifecycle states and transitions are implemented.
- [ ] Connector ownership is mandatory.
- [ ] New connectors require governance review.
- [ ] Certification is integrated with the certification framework.
- [ ] Published connector versions are immutable.
- [ ] Connector and SDK compatibility is validated.
- [ ] Execution records contain the exact connector version.
- [ ] Change requests are version-bound.
- [ ] Production changes require appropriate approval.
- [ ] Emergency suspension is supported.
- [ ] Deprecation and retirement workflows are implemented.
- [ ] Tenant authorization remains separate from connector publication.
- [ ] MCP server and tool changes are governed.
- [ ] Policy changes are versioned and controlled.
- [ ] Governance decisions generate audit events.
- [ ] Governance permissions are enforced through IAM.
- [ ] Governance interfaces are available to authorized users.
- [ ] Lifecycle and change-management scenarios are tested.

## 22. Architecture decisions

### ADR-INT-011-001 — Explicit connector lifecycle

**Decision:** All connectors must follow an explicit lifecycle with controlled transitions.

**Rationale:** Prevents unreviewed connectors from becoming available for production execution.

### ADR-INT-011-002 — Immutable connector releases

**Decision:** Published connector versions are immutable.

**Rationale:** Preserves reproducibility, traceability, and reliable rollback.

### ADR-INT-011-003 — Certification separated from tenant authorization

**Decision:** Certification confirms platform eligibility; tenant authorization separately determines actual access.

**Rationale:** A technically certified connector must not automatically receive access to enterprise resources.

### ADR-INT-011-004 — Artifact-bound approvals

**Decision:** Security-sensitive approvals are bound to the exact version and artifact digest.

**Rationale:** Prevents approval from being reused after the reviewed artifact has changed.

### ADR-INT-011-005 — Risk-based governance

**Decision:** Review and approval requirements are proportional to connector risk and operation sensitivity.

**Rationale:** Maintains strong controls without making low-risk connector maintenance unnecessarily complex.

### ADR-INT-011-006 — Emergency suspension

**Decision:** Authorized operators can suspend a connector immediately when a security or operational threat is identified.

**Rationale:** Reduces exposure while preserving evidence and enabling controlled recovery.

## 23. Final architectural decision

The Agent Harness will implement centralized, risk-based integration governance covering connector onboarding, ownership, certification, versioning, change management, deprecation, and retirement.

Connector releases will be immutable, versioned, certified, and traceable. Material changes will require appropriate review and approval. Production execution will depend on both platform certification and explicit tenant-level authorization.

MCP servers and discovered tools will follow the same governance principles, with explicit registration, identity validation, schema review, and approval.

The platform will maintain authoritative governance audit records and provide controlled interfaces for administrators, reviewers, operators, and auditors.

**The governing principle is that every integration capability must have an accountable owner, an approved lifecycle, a verifiable version, and an auditable authorization history.**
