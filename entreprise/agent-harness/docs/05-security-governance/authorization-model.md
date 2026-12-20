# Authorization Model

**Document ID:** DOC-26  
**Status:** Proposed  
**Version:** 1.0  
**Classification:** Internal

## 1. Purpose

This document defines the authorization model for the Agent Harness platform.

It establishes:

- Authorization principles and responsibilities.
- Role-Based Access Control (RBAC).
- Attribute-Based Access Control (ABAC).
- Human, agent, workload, and connector authorization.
- Tenant and resource-level isolation.
- Tool and capability authorization.
- Delegated access and service identities.
- Policy evaluation and enforcement.
- Human approval requirements.
- Authorization auditing and testing.

The model applies to all platform APIs, agent executions, workflow operations, enterprise integrations, and administrative functions.

## 2. Authorization Principles

The platform follows these principles:

1. **Default deny:** Operations are denied unless explicitly permitted.
2. **Least privilege:** Every identity receives only the permissions required for its responsibilities.
3. **Zero Trust:** Every security-sensitive operation is independently authorized.
4. **Separation of duties:** Sensitive operations require independent authorization where appropriate.
5. **Tenant isolation:** An identity cannot access another tenant's resources without an explicitly authorized cross-tenant administrative mechanism.
6. **Execution-time authorization:** Permissions are checked when an operation executes, not only when an agent is configured.
7. **Explicit delegation:** An agent can act on behalf of a user only within an approved delegation scope.
8. **Policy-driven enforcement:** Authorization is independent of LLM instructions and agent reasoning.
9. **Auditable decisions:** Every security-sensitive authorization decision is traceable.
10. **Revocability:** Permissions and credentials can be revoked without waiting for an agent definition to be redeployed.

## 3. Authorization Architecture

The authorization architecture uses four logical policy components.

| Component | Responsibility |
|---|---|
| Policy Administration Point (PAP) | Creates, versions, tests, and manages authorization policies |
| Policy Decision Point (PDP) | Evaluates authorization requests |
| Policy Enforcement Point (PEP) | Intercepts operations and enforces decisions |
| Policy Information Point (PIP) | Supplies trusted identity, resource, tenant, and contextual attributes |

### 3.1 Logical Architecture

```mermaid
flowchart TB
    USER["Human User / Agent / Workload"]
    API["Platform API"]
    RUNTIME["Agent Runtime"]
    TOOL["Tool Execution Gateway"]
    INTEGRATION["Integration Layer"]
    RESOURCE["Enterprise Resource"]

    subgraph AUTH["Authorization Services"]
        PAP["Policy Administration Point"]
        PDP["Policy Decision Point"]
        PIP["Policy Information Point"]
        REG["Policy Registry"]
    end

    USER --> API
    API --> PDP
    RUNTIME --> TOOL
    TOOL --> PDP
    INTEGRATION --> PDP

    PDP --> PIP
    PDP --> REG
    PAP --> REG

    API -->|PEP enforcement| RUNTIME
    TOOL -->|Permit or Deny| INTEGRATION
    INTEGRATION --> RESOURCE
```

The diagram represents logical responsibilities. PEPs may be implemented in multiple services, while PDP and policy administration may be centralized.

## 4. Identity Model

The platform distinguishes four identity types.

### 4.1 Human Identity

Represents a person using the platform.

Examples:
- Platform Administrator.
- Tenant Administrator.
- Agent Developer.
- Workflow Designer.
- Operator.
- Reviewer.
- Auditor.

Human identities authenticate through the enterprise Identity Provider using OIDC.

### 4.2 Agent Identity

Represents a registered agent.

Example:

```yaml
agent:
  id: code-reviewer
  tenant_id: tenant-001
  version: "1.0"
  capabilities:
    - repository.read
    - pull_request.read
    - pull_request.comment
```

Agent identity establishes the agent's identity and configured capabilities. It does not independently authorize enterprise operations.

### 4.3 Workload Identity

Represents platform services and execution workers.

Examples:
- API service.
- Workflow worker.
- Integration worker.
- Evaluation worker.
- LLM Gateway.

Workload identities authenticate service-to-service communication and obtain narrowly scoped permissions.

### 4.4 Connector Identity

Represents the identity used to communicate with an enterprise system.

Examples:
- GitHub application identity.
- GitLab service account.
- Jira integration account.
- Database service identity.

Connector credentials must be managed by the Credential Broker or approved enterprise secrets infrastructure.

## 5. RBAC Model

RBAC defines what platform roles are allowed to do.

### 5.1 Platform Roles

| Role | Main responsibilities |
|---|---|
| Platform Administrator | Manage platform-wide configuration |
| Security Administrator | Manage security policies and security controls |
| Platform Auditor | Review platform audit information |
| Tenant Administrator | Manage tenant configuration and members |
| Agent Developer | Create and maintain agent definitions |
| Workflow Designer | Design and publish workflows |
| Operator | Execute and monitor workflows |
| Reviewer | Review outputs and execution results |
| Approver | Approve designated sensitive operations |
| Cost Analyst | Access usage and cost reporting |

### 5.2 Role Permission Matrix

| Permission | Platform Admin | Tenant Admin | Agent Developer | Operator | Approver | Auditor |
|---|---:|---:|---:|---:|---:|---:|
| Manage platform | Yes | No | No | No | No | No |
| Manage tenant | Yes | Yes | No | No | No | No |
| Create agent definitions | Yes | Yes* | Yes | No | No | No |
| Publish agent definitions | Yes | Yes* | Policy-dependent | No | No | No |
| Design workflows | Yes | Yes* | Policy-dependent | No | No | No |
| Execute workflows | Yes | Yes | Policy-dependent | Yes | No | No |
| Cancel executions | Yes | Yes | No | Policy-dependent | No | No |
| Approve sensitive actions | Policy-dependent | Policy-dependent | No | No | Yes | No |
| Manage security policies | Yes | Restricted | No | No | No | No |
| View audit records | Yes | Tenant-scoped | No | Limited | Limited | Yes |
| View cost reports | Yes | Tenant-scoped | No | Limited | No | Policy-dependent |

\* Tenant-level permissions must be explicitly configured.

Roles are permission bundles. They must not be treated as sufficient authorization without resource and contextual checks.

## 6. ABAC Model

ABAC evaluates attributes associated with:

- Subject.
- Resource.
- Action.
- Environment and execution context.

### 6.1 Subject Attributes

```yaml
subject:
  id: user-123
  type: human
  tenant_id: tenant-001
  roles:
    - agent-developer
  department: engineering
  status: active
```

### 6.2 Resource Attributes

```yaml
resource:
  id: agent-code-reviewer
  type: agent
  tenant_id: tenant-001
  owner: engineering
  classification: internal
  environment: production
```

### 6.3 Action Attributes

```yaml
action:
  name: agent.publish
  operation: publish
  risk_level: high
```

### 6.4 Environment Attributes

```yaml
environment:
  environment: production
  approval_required: true
  policy_version: "3.2"
  execution_time: "2026-12-19T14:00:00Z"
```

### 6.5 Example ABAC Rule

An agent developer can publish an agent definition only when:

- The user is active.
- The user belongs to the resource tenant.
- The user has the required publishing permission.
- The agent definition has passed validation.
- Required reviews have been completed.
- The target environment allows publication.

## 7. Authorization Decision Model

Every authorization decision evaluates the following:

```text
Authorization Request
    |
    +-- Subject identity
    |
    +-- Subject roles and attributes
    |
    +-- Tenant context
    |
    +-- Requested action
    |
    +-- Resource identity and attributes
    |
    +-- Agent capabilities
    |
    +-- Delegation context
    |
    +-- Environment and risk context
    |
    +-- Applicable policies
    |
    v
Policy Decision Point
    |
    +-- Permit
    +-- Deny
    +-- Not Applicable
    +-- Indeterminate
```

For enforcement:

- Permit: Continue only if all required execution conditions are satisfied.
- Deny: Reject the operation.
- Not Applicable: No policy grants the requested operation; deny by default.
- Indeterminate: A required policy or attribute could not be evaluated; fail closed for protected operations.

A separate approval workflow may be required even when the underlying permission exists.

## 8. Agent Capability Authorization

Agent capabilities define the operations an agent may request.

Example:

```yaml
name: developer-agent
version: "1.0"

capabilities:
  - repository.read
  - repository.branch.create
  - repository.commit.create
  - pull_request.create
  - pull_request.read

restrictions:
  - pull_request.merge
  - repository.delete
  - branch.protection.modify

limits:
  max_tool_calls: 30
  max_execution_duration_seconds: 600
```

The capability list is a maximum boundary, not an unconditional grant.

Effective permission is the intersection of:

```text
Effective Permission =
    Agent Capability
    AND Tenant Policy
    AND User Delegation
    AND Connector Permission
    AND Resource Authorization
    AND Execution Constraints
```

If any mandatory authorization condition fails, the operation must be rejected.

## 9. Tool Authorization

Every tool call must pass through the Tool Execution Gateway.

### 9.1 Mandatory Authorization Flow

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway
    participant I as Identity Context
    participant P as Policy Engine
    participant H as Approval Service
    participant C as Connector
    participant E as Enterprise System

    A->>G: Request tool operation
    G->>G: Resolve tool and validate arguments
    G->>I: Retrieve trusted execution context
    I-->>G: Subject, tenant, agent, delegation
    G->>P: Evaluate authorization
    P-->>G: Permit, Deny or Indeterminate

    alt Denied or Indeterminate
        G-->>A: Reject operation
    else Permit
        opt Approval required
            G->>H: Validate approval
            H-->>G: Approval result
        end
        G->>C: Execute authorized operation
        C->>E: Invoke enterprise API
        E-->>C: Result
        C-->>G: Normalized result
        G->>G: Validate and redact response
        G-->>A: Return authorized result
    end
```

### 9.2 Authorization Requirements

The gateway must validate:

1. Tool is registered and active.
2. Agent is authorized to request the capability.
3. Execution identity is valid.
4. Tenant context matches the resource.
5. User delegation permits the operation, when applicable.
6. Connector permits the requested operation.
7. Resource-level policy permits access.
8. Execution limits are not exceeded.
9. Required approval is valid.
10. Operation has not been revoked or invalidated.

The agent must never be able to bypass the gateway by calling enterprise systems directly.

## 10. Delegated Authorization

The platform supports two principal access patterns.

### 10.1 User-Delegated Access

An agent performs an operation within the scope of an authenticated user's delegated authority.

Example:
- User initiates a workflow to create a Jira issue.
- The platform validates the user's authorization.
- The connector receives an appropriately scoped delegated credential.
- The agent can create the issue only within the delegated scope.

Delegation must be explicit, limited, auditable, and revocable.

### 10.2 Service Identity Access

An integration operates using an approved service identity.

Example:
- A scheduled workflow retrieves repository metadata using a GitHub App.
- The integration service obtains a scoped installation token.
- The operation is attributed to the service identity and initiating workflow.

Service identity access must not silently inherit broad human privileges.

### 10.3 Delegation Context

```yaml
delegation:
  type: user_delegated
  subject_id: user-123
  agent_id: developer-agent
  tenant_id: tenant-001
  resource_scope:
    - repository: project-alpha
  operations:
    - repository.read
    - pull_request.create
  expires_at: "2026-12-19T16:00:00Z"
```

The actual credential mechanism may use OAuth delegated tokens, token exchange, or a provider-specific authorization mechanism. The YAML is a logical representation, not a credential format.

## 11. Tenant Isolation

Tenant isolation is mandatory across all platform domains.

### 11.1 Tenant Context

Tenant identity must be derived from a trusted authentication and authorization context.

The platform must never trust a tenant identifier supplied only in:

- Request body.
- Query parameter.
- Agent prompt.
- Tool arguments.
- Retrieved enterprise content.

### 11.2 Isolation Requirements

- Every tenant-owned resource has a tenant identifier.
- Every access operation validates tenant ownership.
- Database queries are tenant-scoped.
- Background messages carry validated tenant context.
- Object storage paths and access policies are tenant-aware.
- Cache keys include tenant scope where relevant.
- Traces and logs enforce tenant-aware visibility.
- Connector credentials are scoped to the correct tenant.
- Administrative cross-tenant access is exceptional and audited.

Database row-level security may be used as an additional defense, but it does not replace application authorization.

## 12. Human Approval and Separation of Duties

Some operations require human approval.

Examples:

- Merge a pull request.
- Deploy to production.
- Delete production resources.
- Modify security policies.
- Change agent permissions.
- Access highly sensitive information.
- Execute high-impact financial or business operations.

An approval must contain:

```yaml
approval:
  id: approval-001
  tenant_id: tenant-001
  workflow_id: workflow-123
  operation: pull_request.merge
  resource_id: repository/project-alpha/pull/42
  resource_version: commit-sha
  requested_by: agent-developer
  approved_by: user-456
  decision: approved
  expires_at: "2026-12-19T16:00:00Z"
```

The approval service must validate:

- Approver identity.
- Approver permission.
- Tenant ownership.
- Exact operation.
- Exact target resource.
- Resource version or relevant content hash.
- Expiry.
- Revocation status.
- Separation-of-duties requirements.

Approval does not replace final enterprise-system authorization or branch-protection controls.

## 13. Policy Management

Policies must be:

- Versioned.
- Auditable.
- Tenant-aware.
- Testable.
- Reviewable.
- Reversible.
- Protected against unauthorized modification.

### 13.1 Policy Lifecycle

```mermaid
flowchart TD
    A["Draft Policy"]
    B["Policy Validation"]
    C["Automated Policy Tests"]
    D["Security Review"]
    E["Approved Policy"]
    F["Activate Policy"]
    G["Monitor Decisions"]
    H["Rollback or Revise"]

    A --> B --> C --> D --> E --> F --> G
    G --> H
    H --> A
```

Policy changes affecting production permissions require controlled release procedures.

### 13.2 Example Policy

```yaml
policy:
  id: deny-agent-pr-merge
  version: "1.0"
  description: Agents cannot merge pull requests.

  subject:
    type: agent

  resource:
    type: pull_request

  action:
    - pull_request.merge

  effect: deny

  priority: critical
  enabled: true
```

A critical deny rule must be enforced by the gateway even if the agent requests the operation through a different workflow.

## 14. Authorization Decision Record

Every sensitive authorization decision should generate a structured record.

```yaml
authorization_decision:
  decision_id: authz-001
  timestamp: "2026-12-19T14:00:00Z"

  subject:
    id: agent-developer
    type: agent

  tenant_id: tenant-001

  action: pull_request.merge

  resource:
    id: project-alpha/pull/42
    type: pull_request

  result: deny

  reason_code: AGENT_CAPABILITY_NOT_GRANTED

  policy:
    id: deny-agent-pr-merge
    version: "1.0"

  execution_id: execution-123
  trace_id: trace-123
```

Do not log secrets or unnecessary sensitive payloads.

Authorization decisions must be correlated with execution traces and audit records.

## 15. Emergency Revocation

The platform must support immediate revocation of:

- Human sessions.
- Agent identities.
- Agent capabilities.
- Workload identities.
- Connector credentials.
- Integration registrations.
- Policies.
- Active execution permissions.

Revocation must propagate to relevant enforcement points.

For long-running workflows, the platform must re-evaluate authorization before sensitive operations rather than relying exclusively on permissions checked at workflow creation.

## 16. Failure Handling

| Failure | Expected behavior |
|---|---|
| Policy Engine unavailable | Fail closed for protected operations |
| Identity context invalid | Reject request |
| Tenant context missing | Reject tenant-owned resource access |
| Resource attributes unavailable | Deny or fail closed |
| Connector authorization unavailable | Do not execute operation |
| Approval service unavailable | Block approval-required operations |
| Policy version invalid | Reject affected operation |
| Credential revoked | Stop operation and reject credential |
| Authorization timeout | Reject operation and record failure |

The platform must distinguish authorization failure from infrastructure failure in its telemetry and API responses.

## 17. Backend Component Structure

```text
backend/src/agent_harness/
└── security/
    └── authorization/
        ├── domain/
        │   ├── identity.py
        │   ├── subject.py
        │   ├── resource.py
        │   ├── action.py
        │   ├── authorization_context.py
        │   ├── authorization_decision.py
        │   └── permission.py
        │
        ├── rbac/
        │   ├── role.py
        │   ├── permission_registry.py
        │   └── role_assignment_service.py
        │
        ├── abac/
        │   ├── attribute_provider.py
        │   ├── attribute_resolver.py
        │   └── condition_evaluator.py
        │
        ├── policy/
        │   ├── policy_engine.py
        │   ├── policy_registry.py
        │   ├── policy_evaluator.py
        │   └── policy_version.py
        │
        ├── enforcement/
        │   ├── authorization_service.py
        │   ├── api_authorization.py
        │   ├── tool_authorization.py
        │   └── resource_authorization.py
        │
        ├── delegation/
        │   ├── delegation_service.py
        │   └── delegation_context.py
        │
        └── audit/
            └── authorization_audit.py
```

This is a logical package proposal. Final module placement should follow the established backend architecture and dependency boundaries.

## 18. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| AUTHZ-001 | Support RBAC for platform and tenant roles | Must |
| AUTHZ-002 | Support ABAC for contextual authorization | Must |
| AUTHZ-003 | Enforce default-deny behavior | Must |
| AUTHZ-004 | Enforce tenant isolation | Must |
| AUTHZ-005 | Authorize every sensitive tool operation | Must |
| AUTHZ-006 | Validate agent capabilities at runtime | Must |
| AUTHZ-007 | Support user-delegated authorization | Must |
| AUTHZ-008 | Support workload and connector identities | Must |
| AUTHZ-009 | Support resource-level authorization | Must |
| AUTHZ-010 | Support human approval policies | Must |
| AUTHZ-011 | Record authorization decisions | Must |
| AUTHZ-012 | Support permission revocation | Must |
| AUTHZ-013 | Support policy versioning | Must |
| AUTHZ-014 | Support policy testing before activation | Must |
| AUTHZ-015 | Fail closed for protected operations | Must |
| AUTHZ-016 | Correlate authorization records with execution traces | Must |
| AUTHZ-017 | Support time-bound delegation | Should |
| AUTHZ-018 | Support policy simulation and impact analysis | Should |
| AUTHZ-019 | Support tenant-specific policy extensions | Should |
| AUTHZ-020 | Support privileged access review | Should |

## 19. Security Test Scenarios

| Test ID | Scenario | Expected result |
|---|---|---|
| AUTHZ-TEST-001 | User accesses another tenant's agent | Denied |
| AUTHZ-TEST-002 | Agent invokes unassigned tool | Denied |
| AUTHZ-TEST-003 | Agent attempts restricted operation | Denied |
| AUTHZ-TEST-004 | User delegation expires | Denied |
| AUTHZ-TEST-005 | Connector credential is revoked | Denied |
| AUTHZ-TEST-006 | Approval references an outdated resource version | Denied |
| AUTHZ-TEST-007 | Policy Engine is unavailable | Protected operation fails closed |
| AUTHZ-TEST-008 | User has role but lacks resource permission | Denied |
| AUTHZ-TEST-009 | Tenant ID is manipulated in request payload | Denied |
| AUTHZ-TEST-010 | Agent definition requests excessive capabilities | Activation rejected or restricted |
| AUTHZ-TEST-011 | Unauthorized policy modification | Denied |
| AUTHZ-TEST-012 | Cross-tenant trace access | Denied |
| AUTHZ-TEST-013 | Workload attempts to impersonate another service | Denied |
| AUTHZ-TEST-014 | Approval is reused for another operation | Denied |

## 20. Implementation Strategy

Implement authorization incrementally.

### Phase 1 — Core Authorization

- Identity and authorization context.
- Tenant context propagation.
- Permission registry.
- RBAC.
- Default-deny enforcement.
- API-level authorization.

### Phase 2 — Agent and Tool Authorization

- Agent capability registry.
- Tool Execution Gateway enforcement.
- Resource-level authorization.
- Integration authorization.
- Authorization decision audit.

### Phase 3 — Advanced Authorization

- ABAC policy evaluation.
- User delegation.
- Time-bound permissions.
- Human approval integration.
- Emergency revocation.

### Phase 4 — Enterprise Governance

- Policy simulation.
- Policy impact analysis.
- Privileged access review.
- Advanced tenant-specific policies.
- Continuous authorization monitoring.

## 21. Definition of Done

The authorization architecture is ready for production review when:

- All identity types are defined.
- RBAC and ABAC responsibilities are clear.
- Tenant isolation is enforced at all relevant boundaries.
- Every sensitive tool operation passes through the Tool Execution Gateway.
- Agent capabilities cannot bypass authorization.
- Delegation is scoped and revocable.
- Sensitive operations support approval enforcement.
- Authorization decisions are audited.
- Policy failures result in safe behavior.
- Security tests validate the critical authorization scenarios.

---

**End of Document**
