# Platform Governance Operating Model & Policy Lifecycle

**Document ID:** DOC-73  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Platform Governance  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the governance operating model for the Agent Harness.

The platform provides shared infrastructure for developing, registering, configuring, executing, monitoring, and improving AI agents.

As the platform grows, governance must ensure that:

- Agents operate within approved responsibilities.
- Users and agents have appropriate permissions.
- Policies are consistent and enforceable.
- Production changes are controlled.
- Security and privacy requirements remain effective.
- Customer-specific governance requirements are respected.
- High-risk operations receive appropriate oversight.
- Exceptions are documented and time-bound.
- Governance decisions are traceable.

The objectives are to:

1. Define platform governance principles.
2. Establish governance roles and responsibilities.
3. Separate platform governance from tenant governance.
4. Define policy ownership and lifecycle.
5. Establish controlled policy changes.
6. Define approval and exception management.
7. Integrate governance with agent and workflow releases.
8. Establish continuous governance monitoring.
9. Define governance escalation and review.
10. Provide an operational model suitable for enterprise adoption.

## 2. Governance Scope

Governance applies to:

- Platform configuration.
- Tenants and organizations.
- Human identities and access.
- Agent identities and permissions.
- Agent definitions.
- Workflow definitions.
- Tool and connector registrations.
- LLM providers and model profiles.
- Guardrail policies.
- Data classification and privacy policies.
- Human approval requirements.
- Evaluation and release gates.
- Resource limits and FinOps budgets.
- Audit and compliance controls.
- Operational policies.
- Governance exceptions.

Governance must apply across development, testing, staging, and production environments.

## 3. Governance Principles

| Principle | Description |
|---|---|
| Clear accountability | Every governance decision has an owner. |
| Separation of duties | Policy authors, approvers, and operators have appropriately separated responsibilities. |
| Least privilege | Governance permissions are limited to required responsibilities. |
| Default deny | Unapproved or undefined sensitive operations are denied. |
| Controlled autonomy | Agent autonomy is explicitly defined and constrained. |
| Immutable production versions | Published policies cannot be silently modified. |
| Traceability | Governance decisions and changes are auditable. |
| Tenant autonomy | Customers control their own business policies within platform boundaries. |
| Platform consistency | Platform-wide minimum security controls cannot be weakened by tenants. |
| Continuous oversight | Governance is continuously monitored and periodically reviewed. |

## 4. Governance Operating Model

The recommended model has two governance levels.

### 4.1 Platform Governance

Platform governance defines shared rules and technical boundaries.

Responsibilities include:

- Platform security baseline.
- Identity architecture.
- Tenant isolation.
- Approved integration patterns.
- Approved LLM provider capabilities.
- Platform-wide guardrails.
- Infrastructure security.
- Audit requirements.
- Platform operational policies.
- Compliance control framework.

### 4.2 Tenant Governance

Tenant governance defines how an organization uses the platform.

Responsibilities include:

- Business-specific agent purposes.
- Tenant-specific agent approvals.
- Business data classification mapping.
- Tenant access assignments.
- Approved workflows.
- Business-specific tool permissions.
- Tenant budgets and quotas within platform limits.
- Human approval thresholds.
- Business-specific retention requirements.
- Tenant-specific AI governance.

### 4.3 Governance Boundary

```mermaid id="8q2nmx"
flowchart TB
    subgraph PLATFORM["Platform Governance"]
        PSEC["Security Baseline"]
        PIAM["Platform IAM"]
        PGUARD["Mandatory Guardrails"]
        PPROV["Approved Providers"]
        PAUDIT["Audit Requirements"]
        PADMIN["Platform Administration"]
    end

    subgraph TENANT["Tenant Governance"]
        TOWNER["Tenant Governance Owner"]
        TACCESS["Business Access Policies"]
        TAGENT["Agent Governance"]
        TWORKFLOW["Workflow Policies"]
        TBUDGET["Tenant Budgets"]
        TAPPROVAL["Business Approval Rules"]
    end

    subgraph EXEC["Execution and Enforcement"]
        PDP["Policy Decision Point"]
        PEP["Policy Enforcement Points"]
        RUNTIME["Agent Runtime"]
        TOOL["Tool Execution Gateway"]
        LLM["LLM Gateway"]
    end

    PLATFORM --> TENANT
    TENANT --> PDP
    PDP --> PEP
    PEP --> RUNTIME
    PEP --> TOOL
    PEP --> LLM
```

Tenant policies may strengthen platform restrictions but must not weaken mandatory platform security boundaries.

## 5. Governance Roles

### 5.1 Platform-Level Roles

| Role | Responsibilities |
|---|---|
| Platform Owner | Overall platform accountability and strategic direction |
| Platform Administrator | Platform configuration and administration |
| Security Officer | Security standards, risk oversight, security exceptions |
| Privacy Officer | Privacy requirements and data protection oversight |
| AI Governance Committee | Responsible AI principles and high-risk AI oversight |
| Platform Architect | Architecture standards and technical governance |
| SRE / Operations Lead | Operational policies and service reliability |
| Compliance Lead | Compliance framework and control assurance |
| FinOps Owner | Cost governance and platform usage policies |

### 5.2 Tenant-Level Roles

| Role | Responsibilities |
|---|---|
| Tenant Owner | Overall tenant accountability |
| Tenant Administrator | Tenant configuration |
| Tenant Security Administrator | Tenant access and security policies |
| Tenant AI Governance Owner | Agent and AI use-case governance |
| Business Owner | Business purpose and outcome accountability |
| Agent Owner | Agent behavior and lifecycle |
| Data Owner | Data classification and permitted usage |
| Human Reviewer | Approval of governed operations |
| Tenant Auditor | Review of tenant evidence and activities |

### 5.3 Governance Role Separation

The platform must support separation of duties.

Examples:

- A policy author should not automatically approve their own production policy change.
- An agent owner should not automatically approve all high-risk operations performed by that agent.
- A platform administrator should not automatically receive unrestricted access to customer business data.
- An auditor should not be able to modify the evidence being reviewed.
- An agent must not approve its own actions.

Small deployments may combine responsibilities, but the combination must be documented and justified.

## 6. Governance Decision Authority

Define decision authority according to impact and scope.

| Decision | Authority |
|---|---|
| Platform security baseline | Security governance |
| Platform-wide guardrail changes | Security and platform governance |
| Tenant agent registration | Tenant governance |
| High-risk agent activation | Tenant AI governance and relevant platform approval where required |
| New external LLM provider | Platform security, privacy, and AI governance |
| New sensitive connector | Integration and security governance |
| Tenant business approval rules | Tenant governance |
| Platform-wide policy exception | Authorized platform governance |
| Tenant-specific exception | Authorized tenant governance, subject to platform limits |
| Production platform release | Authorized release approvers |
| Agent retirement | Agent owner and tenant governance |

Decision authority must be enforced through platform permissions and approval workflows.

## 7. Policy Architecture

Policies define what the platform, agents, users, and workflows are permitted to do.

### 7.1 Policy Categories

| Category | Examples |
|---|---|
| Identity Policy | Authentication, role assignment, privileged access |
| Authorization Policy | Resource and operation permissions |
| Agent Policy | Allowed capabilities and autonomy |
| Tool Policy | Permitted operations and parameters |
| Workflow Policy | Approval and transition requirements |
| Data Policy | Classification, retention, disclosure |
| LLM Policy | Approved providers and model routing |
| Guardrail Policy | Input, output, and execution restrictions |
| Cost Policy | Budgets, quotas, usage limits |
| Operational Policy | Execution limits and availability rules |
| Evaluation Policy | Release thresholds and test requirements |
| Compliance Policy | Evidence and control requirements |

### 7.2 Policy Decision and Enforcement Components

The platform must distinguish:

**Policy Administration Point (PAP)**

- Creates policies.
- Edits draft policies.
- Manages versions.
- Submits changes for approval.
- Promotes approved policies.

**Policy Decision Point (PDP)**

- Evaluates requests.
- Resolves applicable policies.
- Returns structured decisions.
- Provides reason codes and obligations.

**Policy Enforcement Point (PEP)**

- Intercepts protected operations.
- Requests policy decisions.
- Enforces allow, deny, or approval requirements.
- Prevents unauthorized side effects.

### 7.3 Policy Decision Result

A policy decision should contain:

- Decision ID.
- Allow, deny, or approval-required outcome.
- Applicable policy IDs and versions.
- Reason codes.
- Required obligations.
- Evaluation timestamp.
- Context reference.
- Expiration or validity boundary where applicable.

A decision must be bound to the operation and context it evaluated.

## 8. Policy Precedence and Inheritance

The platform must define predictable policy inheritance.

Recommended precedence:

1. Mandatory platform security controls.
2. Tenant security policies.
3. Environment-specific restrictions.
4. Project-specific policies.
5. Workflow-specific policies.
6. Agent-specific configuration.

This is not a simple override hierarchy.

A more restrictive policy must prevail when policies conflict.

For example:

- Platform policy denies external disclosure of restricted data.
- Tenant policy permits an approved provider for confidential data.
- Agent configuration requests a general-purpose external model.

The platform restriction must prevail.

### 8.1 Policy Composition

Policy composition should use explicit rules:

- Deny overrides allow for protected operations.
- Mandatory approval requirements cannot be removed by lower-level configuration.
- Environment restrictions may strengthen tenant restrictions.
- Agent definitions cannot grant permissions.
- Workflow configuration cannot bypass tool authorization.
- Missing or ambiguous policy must fail closed for sensitive operations.

## 9. Policy Lifecycle

Policies must follow a governed lifecycle.

### 9.1 Lifecycle States

```mermaid id="w8v3p1"
stateDiagram-v2
    [*] --> Draft
    Draft --> Validation
    Validation --> Rejected
    Validation --> PendingApproval
    PendingApproval --> Approved
    PendingApproval --> Rejected
    Approved --> Staged
    Staged --> Active
    Active --> Superseded
    Active --> Suspended
    Suspended --> Active
    Superseded --> Archived
    Rejected --> Draft
    Archived --> [*]
```

### 9.2 Lifecycle Activities

**Draft**

Policy author creates or modifies a policy.

**Validation**

The system checks:

- Schema validity.
- Semantic correctness.
- Conflicts with mandatory controls.
- Permission escalation.
- Compatibility.
- Test results.

**Approval**

Authorized governance roles review the proposed change.

**Staging**

The policy is deployed into a controlled environment.

**Activation**

The approved immutable version becomes effective.

**Monitoring**

Policy decisions and enforcement outcomes are monitored.

**Supersession**

A newer version replaces the active policy.

**Suspension**

A policy is disabled under controlled emergency or remediation procedures.

## 10. Policy Change Management

Every policy change must have a traceable change record.

### 10.1 Change Record

- Change ID.
- Policy ID.
- Previous version.
- Proposed version.
- Change description.
- Business justification.
- Risk assessment.
- Test results.
- Author.
- Reviewer.
- Approver.
- Approval timestamp.
- Deployment environment.
- Activation timestamp.
- Rollback reference.

### 10.2 Change Categories

| Change Type | Example | Approval |
|---|---|---|
| Low Risk | Description update | Policy owner |
| Medium Risk | Restricting tool usage | Governance reviewer |
| High Risk | Changing LLM disclosure rules | Security and privacy approval |
| Critical | Modifying tenant isolation or authorization enforcement | Formal platform security governance |

The risk classification must reflect actual impact, not just the number of configuration fields changed.

### 10.3 Testing Before Activation

Policy changes must pass:

- Syntax validation.
- Schema validation.
- Unit tests.
- Policy conflict tests.
- Authorization tests.
- Security regression tests.
- Tenant isolation tests where relevant.
- Simulation against representative historical scenarios.

Production policy activation must be blocked if mandatory tests fail.

## 11. Policy Deployment and Versioning

Policies must be versioned and immutable after publication.

### 11.1 Policy Versioning

Each published policy should have:

- Policy ID.
- Version.
- Checksum.
- Owner.
- Scope.
- Effective date.
- Approval reference.
- Previous version.
- Status.

### 11.2 Execution Consistency

An execution must record the policy versions relevant to its decisions.

Policy changes must not silently change the historical execution context.

However, some security conditions must be revalidated immediately before a sensitive external side effect, including:

- Current authorization.
- Approval validity.
- Current resource version.
- Current mandatory security policy.
- Revoked identity or connector credentials.

This ensures reproducibility without allowing historical permissions to override current security controls.

## 12. Emergency Policy Changes

Security incidents may require urgent policy changes.

Examples:

- Disable a compromised connector.
- Block a vulnerable model provider.
- Suspend a dangerous agent.
- Revoke an agent capability.
- Restrict an affected tenant.
- Disable a high-risk tool operation.

### 12.1 Emergency Process

1. Identify the security or operational trigger.
2. Select an authorized emergency operator.
3. Apply the minimum necessary restriction.
4. Record the reason and affected scope.
5. Notify appropriate stakeholders.
6. Perform retrospective review.
7. Replace emergency restrictions with a governed permanent change where necessary.

Emergency changes must be audited and must not be used to introduce uncontrolled privilege expansion.

## 13. Governance Exceptions

Exceptions must be formal, scoped, and time-bound.

### 13.1 Exception Record

- Exception ID.
- Policy ID.
- Tenant or platform scope.
- Requested deviation.
- Business justification.
- Risk assessment.
- Compensating controls.
- Requester.
- Approver.
- Start date.
- Expiration date.
- Review date.
- Remediation plan.

### 13.2 Exception Rules

- No anonymous exceptions.
- No indefinite temporary exceptions.
- No automatic approval through timeout.
- No exception may bypass mandatory platform isolation.
- No exception may silently grant broader access to an agent.
- Expiration must trigger reassessment.
- Exceptions must be visible to authorized auditors.

## 14. Agent Governance Lifecycle

Agents are governed assets.

### 14.1 Agent Lifecycle

```mermaid id="x7p8nm"
stateDiagram-v2
    [*] --> Proposed
    Proposed --> RiskAssessment
    RiskAssessment --> Design
    RiskAssessment --> Rejected
    Design --> Development
    Development --> Validation
    Validation --> Approved
    Validation --> Development
    Approved --> Published
    Published --> Active
    Active --> Suspended
    Suspended --> Active
    Active --> Deprecated
    Deprecated --> Retired
    Retired --> [*]
```

### 14.2 Required Agent Governance Record

- Agent ID and version.
- Business purpose.
- Owner.
- Tenant.
- Risk classification.
- Data sources.
- Model profile.
- Tool capabilities.
- Permissions.
- Autonomy level.
- Human oversight requirements.
- Evaluation results.
- Approval records.
- Applicable policies.
- Production deployment history.
- Monitoring requirements.
- Retirement criteria.

### 14.3 Agent Change Triggers

A reassessment is required when changing:

- Model provider.
- Model version.
- System instructions.
- Tool permissions.
- Knowledge sources.
- Data classification.
- Workflow.
- Autonomy.
- External side effects.
- Intended business purpose.

A documentation-only change may use a lighter review process if it does not affect behavior or risk.

## 15. Governance of Workflow and Tool Capabilities

Workflows and tools must be governed independently of agent definitions.

### 15.1 Workflow Governance

Workflow publication requires:

- Structural validation.
- Authorization validation.
- Policy compatibility.
- Approval gate validation.
- Resource-limit validation.
- Evaluation evidence.
- Versioning.
- Release approval.

### 15.2 Tool Governance

Tool registration requires:

- Owner.
- Purpose.
- Connector.
- Input and output schemas.
- Risk classification.
- Permission model.
- Side-effect classification.
- Idempotency strategy.
- Approval requirements.
- Monitoring requirements.

Sensitive tools must not be exposed to agents solely because they are declared in an agent definition.

## 16. Governance and Evaluation Integration

Evaluation is part of governance.

A candidate agent or workflow must satisfy applicable release gates before production activation.

Evaluation dimensions include:

- Functional correctness.
- Security.
- Policy compliance.
- Reliability.
- Data protection.
- Fairness where relevant.
- Cost efficiency.
- Human oversight behavior.

Critical security and privacy failures must be hard blockers. They must not be averaged against positive quality scores.

## 17. Continuous Governance Monitoring

The platform should monitor governance health.

Examples:

| Indicator | Purpose |
|---|---|
| Active agents without owners | Ownership gap |
| Agents with expired assessments | Governance gap |
| Policies without recent review | Policy lifecycle gap |
| Expired exceptions | Control gap |
| Failed policy enforcement | Security concern |
| Unauthorized tool attempts | Abuse or misconfiguration |
| Unapproved LLM provider use | Disclosure risk |
| Overdue access reviews | IAM governance gap |
| Missing evidence | Compliance gap |
| Unreviewed high-risk agents | AI governance gap |

### 17.1 Governance Review Frequency

Suggested review frequencies:

- Critical policies: after every material change and periodically.
- High-risk agents: before release and at defined intervals.
- Access assignments: periodically and after role changes.
- Exceptions: before expiration.
- Provider approvals: after material provider changes.
- Tenant governance: according to customer governance requirements.

Exact intervals must be defined by the responsible governance owners.

## 18. Governance Operating Meetings

A mature operating model should include:

### Platform Governance Review

Reviews:

- Platform-wide policies.
- Security risks.
- Architecture changes.
- Cross-tenant concerns.
- Major incidents.
- Platform governance exceptions.

### AI Governance Review

Reviews:

- New high-risk use cases.
- Agent autonomy.
- Model and provider changes.
- Evaluation results.
- Fairness and transparency findings.
- Human oversight requirements.

### Tenant Governance Review

Reviews:

- Tenant agent inventory.
- Business policies.
- Access reviews.
- Open exceptions.
- Agent performance.
- Business risk.

### Operational Governance Review

Reviews:

- Reliability.
- Incidents.
- Capacity.
- Cost.
- Recovery readiness.
- Operational exceptions.

Meeting frequency should be proportional to the organization's size and risk profile.

## 19. Frontend Governance Center

The frontend should provide a Governance Center.

### 19.1 Governance Dashboard

Display:

- Active policies.
- Pending policy approvals.
- High-risk agents.
- Open exceptions.
- Governance findings.
- Overdue reviews.
- Policy enforcement statistics.

### 19.2 Policy Management

Provide:

- Policy catalog.
- Policy editor.
- Version history.
- Policy diff.
- Validation results.
- Simulation.
- Approval workflow.
- Deployment status.
- Rollback history.

### 19.3 Agent Governance

Provide:

- Agent inventory.
- Ownership.
- Risk classification.
- Permission summary.
- Evaluation status.
- Approval history.
- Production status.

### 19.4 Exception Management

Provide:

- Exception requests.
- Risk assessment.
- Approvals.
- Expiration.
- Remediation tracking.

### 19.5 Governance Audit

Provide:

- Decision history.
- Policy change history.
- Approval history.
- Administrative actions.
- Evidence references.

## 20. API Design

Proposed APIs:

### Governance

- `GET /api/v1/governance/overview`
- `GET /api/v1/governance/roles`
- `GET /api/v1/governance/decisions`

### Policy Management

- `GET /api/v1/governance/policies`
- `POST /api/v1/governance/policies`
- `GET /api/v1/governance/policies/{policy_id}`
- `POST /api/v1/governance/policies/{policy_id}/versions`
- `POST /api/v1/governance/policies/{policy_id}/validate`
- `POST /api/v1/governance/policies/{policy_id}/submit`
- `POST /api/v1/governance/policies/{policy_id}/approve`
- `POST /api/v1/governance/policies/{policy_id}/activate`
- `POST /api/v1/governance/policies/{policy_id}/suspend`

### Exception Management

- `POST /api/v1/governance/exceptions`
- `GET /api/v1/governance/exceptions`
- `POST /api/v1/governance/exceptions/{exception_id}/approve`
- `POST /api/v1/governance/exceptions/{exception_id}/reject`
- `POST /api/v1/governance/exceptions/{exception_id}/close`

### Agent Governance

- `GET /api/v1/governance/agents`
- `GET /api/v1/governance/agents/{agent_id}`
- `POST /api/v1/governance/agents/{agent_id}/assess`
- `POST /api/v1/governance/agents/{agent_id}/approve`
- `POST /api/v1/governance/agents/{agent_id}/suspend`

All endpoints must enforce authorization and tenant scope. Approval endpoints must bind approval to the exact version or checksum being approved.

## 21. Data Model

Core entities:

| Entity | Purpose |
|---|---|
| GovernanceRole | Governance role definition |
| GovernanceAssignment | Role assignment |
| Policy | Logical policy identity |
| PolicyVersion | Immutable policy version |
| PolicyScope | Policy applicability |
| PolicyDecision | Policy evaluation result |
| PolicyChange | Policy change record |
| PolicyApproval | Approval record |
| PolicyDeployment | Deployment record |
| GovernanceException | Exception record |
| AgentGovernanceRecord | Agent governance metadata |
| GovernanceAssessment | Risk or compliance assessment |
| GovernanceReview | Periodic review |
| GovernanceFinding | Governance issue |
| GovernanceAction | Remediation activity |

## 22. Backend Structure

Proposed structure:

```text
backend/src/agent_harness/
└── governance/
    ├── domain/
    │   ├── policy.py
    │   ├── policy_version.py
    │   ├── policy_decision.py
    │   ├── governance_exception.py
    │   └── governance_assessment.py
    ├── policies/
    │   ├── policy_registry.py
    │   ├── policy_validator.py
    │   ├── policy_composer.py
    │   └── policy_lifecycle.py
    ├── decisions/
    │   └── policy_decision_service.py
    ├── approvals/
    │   └── policy_approval_service.py
    ├── exceptions/
    │   └── exception_service.py
    ├── assessments/
    │   └── governance_assessment_service.py
    ├── agents/
    │   └── agent_governance_service.py
    ├── monitoring/
    │   └── governance_monitor.py
    └── api/
        └── routes.py
```

Policy evaluation and enforcement must remain separate interfaces.

The Governance module owns policy lifecycle and governance records. The PDP evaluates policies, while PEPs enforce the resulting decisions at runtime boundaries.

## 23. Governance Requirements

| ID | Requirement | Priority |
|---|---|---|
| GOV-001 | Define platform governance roles. | Must |
| GOV-002 | Support tenant-level governance roles. | Must |
| GOV-003 | Separate platform and tenant governance responsibilities. | Must |
| GOV-004 | Maintain centralized policy registry. | Must |
| GOV-005 | Support immutable policy versions. | Must |
| GOV-006 | Support policy validation before approval. | Must |
| GOV-007 | Support policy approval workflows. | Must |
| GOV-008 | Support policy staging and controlled activation. | Must |
| GOV-009 | Preserve policy version references in executions. | Must |
| GOV-010 | Enforce mandatory platform policies. | Must |
| GOV-011 | Prevent tenant policies from weakening mandatory platform controls. | Must |
| GOV-012 | Support policy precedence and conflict resolution. | Must |
| GOV-013 | Support policy change history. | Must |
| GOV-014 | Support emergency policy restrictions. | Must |
| GOV-015 | Support time-bound governance exceptions. | Must |
| GOV-016 | Maintain agent governance records. | Must |
| GOV-017 | Require reassessment after material agent changes. | Must |
| GOV-018 | Govern tool and workflow publication. | Must |
| GOV-019 | Integrate governance with evaluation gates. | Must |
| GOV-020 | Support continuous governance monitoring. | Must |
| GOV-021 | Support governance dashboards. | Should |
| GOV-022 | Support governance decision audit history. | Must |
| GOV-023 | Enforce separation of duties. | Must |
| GOV-024 | Support periodic governance reviews. | Must |
| GOV-025 | Prevent agents from modifying production governance controls. | Must |
| GOV-026 | Support policy rollback and suspension. | Must |
| GOV-027 | Require current authorization before sensitive operations. | Must |
| GOV-028 | Ensure approvals are bound to exact policy versions and changes. | Must |

## 24. Implementation Roadmap

### Phase 1 — Governance Foundation

- Define governance roles.
- Define platform and tenant governance boundaries.
- Establish policy ownership.
- Define policy lifecycle.
- Establish policy registry.

### Phase 2 — Policy Management

- Implement policy versioning.
- Implement policy validation.
- Add approval workflows.
- Add policy activation.
- Integrate PDP and PEP interfaces.

### Phase 3 — Agent Governance

- Implement agent governance records.
- Add agent risk classification.
- Integrate evaluation gates.
- Implement agent approval and suspension.
- Add material-change reassessment.

### Phase 4 — Governance Operations

- Implement exception management.
- Add continuous governance monitoring.
- Add periodic reviews.
- Implement emergency policy restrictions.
- Build Governance Center.

### Phase 5 — Enterprise Governance

- Support tenant-specific governance models.
- Add advanced policy simulation.
- Add governance reporting.
- Integrate external governance and GRC systems.
- Mature automated evidence collection.

## 25. Definition of Done

The governance operating model is production-ready when:

- Platform and tenant governance boundaries are explicit.
- Roles and responsibilities are assigned.
- Policy ownership is established.
- Policy lifecycle is implemented.
- Published policies are immutable and versioned.
- Policy changes are validated and approved.
- Mandatory platform policies cannot be weakened by tenant configuration.
- PDP and PEP responsibilities are separated.
- Agent governance records are maintained.
- Material changes trigger reassessment.
- Exceptions are time-bound and auditable.
- Governance activities are monitored.
- Agents cannot autonomously modify production governance controls.

## 26. Open Decisions

| Decision | Status |
|---|---|
| Initial governance roles and permissions | To approve |
| Policy-as-code format | To select |
| Policy engine technology | To evaluate |
| Policy version storage | To define |
| Approval delegation rules | To define |
| Emergency change authority | To approve |
| Governance review frequency | To define |
| Tenant governance customization | To design |
| Policy simulation technology | To evaluate |
| External GRC integration | Future consideration |

---

**Architecture decision:** The Agent Harness will adopt a two-level governance operating model separating platform governance from tenant governance. Policies will be centrally registered, versioned, validated, approved, and deployed through controlled lifecycle management. Policy administration, evaluation, and enforcement will remain separate responsibilities. Mandatory platform security controls cannot be weakened by tenant configuration or agent behavior.
