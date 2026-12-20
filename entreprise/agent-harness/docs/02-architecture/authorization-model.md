# Authorization Model

## 1. Purpose

This document defines the authorization model for the Agent Harness platform.

It establishes how the platform determines whether an identity is permitted to perform an operation on a specific resource under a given set of contextual conditions.

The authorization model applies consistently to:

- Human users.
- AI agents.
- Platform workloads.
- Enterprise connectors.
- API operations.
- Agent tools.
- Workflow activities.
- Administrative functions.
- Data and artifact access.
- Sensitive enterprise operations.

The objective is to provide a centralized, consistent, auditable, and extensible authorization model that supports multi-tenancy and enterprise security requirements.

## 2. Scope

This document covers:

- Authorization concepts and terminology.
- Authorization architecture.
- RBAC and ABAC.
- Permission and resource models.
- Policy structure and evaluation.
- Authorization decision contracts.
- Policy Enforcement Points.
- Agent and tool authorization.
- Tenant and resource-level authorization.
- Delegated access.
- Human approval requirements.
- Policy lifecycle and versioning.
- Caching and revocation.
- Audit and monitoring.
- Security testing.

Authentication, identity provisioning, and credential management are addressed in the Identity and Access Management Architecture.

## 3. Authorization Principles

The platform adopts the following principles.

| Principle | Description |
|---|---|
| Default Deny | An operation is denied unless explicitly permitted. |
| Least Privilege | Identities receive only the permissions required for their responsibilities. |
| Resource-Level Authorization | Access is evaluated against the specific resource being accessed. |
| Tenant Isolation | Authorization always considers tenant boundaries. |
| Contextual Decisions | Decisions consider identity, resource, action, and execution context. |
| Explicit Delegation | Delegated access must be explicitly established and constrained. |
| Centralized Policy | Authorization policies are managed consistently. |
| Distributed Enforcement | Each protected component enforces authorization at its boundary. |
| Continuous Validation | Sensitive operations are reauthorized when they execute. |
| Separation of Duties | Critical operations require independent authorization where appropriate. |
| Auditability | Every important authorization decision is traceable. |
| Fail Closed | Protected operations are denied when a trustworthy authorization decision cannot be obtained. |

## 4. Authorization Architecture

The platform uses a policy-based authorization architecture.

It separates policy management, policy evaluation, and policy enforcement.

### 4.1 Core Components

**Policy Administration Point (PAP)**

Responsible for:

- Creating policies.
- Updating policies.
- Managing policy versions.
- Publishing approved policies.
- Activating and deactivating policies.
- Managing policy metadata.
- Maintaining policy change history.

**Policy Decision Point (PDP)**

Responsible for:

- Evaluating authorization requests.
- Applying RBAC and ABAC rules.
- Resolving applicable policies.
- Producing authorization decisions.
- Returning policy obligations and reason codes.
- Recording policy evaluation information.

**Policy Enforcement Point (PEP)**

Responsible for:

- Intercepting protected operations.
- Constructing authorization requests.
- Calling the PDP.
- Enforcing the resulting decision.
- Preventing unauthorized operations.
- Applying obligations before execution.
- Recording enforcement outcomes.

**Policy Information Point (PIP)**

Provides contextual attributes required for policy evaluation.

Examples:

- User roles.
- Tenant membership.
- Agent capabilities.
- Resource ownership.
- Resource classification.
- Workflow state.
- Approval status.
- Environment information.

PIP is a logical responsibility. It may be implemented through multiple services and repositories rather than a dedicated standalone component.

### 4.2 Logical Architecture

```mermaid
flowchart TB
    ADMIN["Authorized Administrator"]
    PAP["Policy Administration Point"]
    PIP["Policy Information Point"]
    PDP["Policy Decision Point"]

    subgraph PEP["Policy Enforcement Points"]
        API["API Authorization"]
        RUNTIME["Agent Runtime"]
        TOOL["Tool Gateway"]
        DATA["Data Access Layer"]
        INTEGRATION["Integration Layer"]
        WORKFLOW["Workflow Engine"]
    end

    RESOURCE["Protected Resources"]

    ADMIN --> PAP
    PAP -->|"Approved policy versions"| PDP
    PIP -->|"Trusted attributes"| PDP

    API --> PDP
    RUNTIME --> PDP
    TOOL --> PDP
    DATA --> PDP
    INTEGRATION --> PDP
    WORKFLOW --> PDP

    PDP -->|"Permit / Deny / Obligations"| PEP
    PEP --> RESOURCE
```

The PDP makes decisions, but the PEP remains responsible for enforcing them.

A successful authorization decision must never be interpreted as permission to bypass another enforcement boundary.

## 5. Authorization Request Model

Every protected operation must be represented as an authorization request.

A request contains four primary categories of information:

1. Subject.
2. Resource.
3. Action.
4. Environment.

### 5.1 Subject

The subject is the identity requesting the operation.

Subject attributes may include:

- Identity ID.
- Identity type.
- Tenant ID.
- Roles.
- Permissions.
- Agent ID.
- Workload ID.
- Authentication method.
- Delegation context.
- Identity status.

Example:

```json
{
  "id": "agent-123",
  "type": "agent",
  "tenant_id": "tenant-001",
  "roles": [],
  "agent_id": "developer-agent",
  "status": "active"
}
```

Subject attributes must originate from trusted identity services.

### 5.2 Resource

The resource is the object against which the operation is requested.

Examples:

- Agent definition.
- Workflow definition.
- Execution.
- Project.
- Repository.
- Database.
- Connector.
- Document.
- Policy.
- Audit record.

Resource attributes may include:

- Resource ID.
- Resource type.
- Tenant ID.
- Owner ID.
- Classification.
- Environment.
- Status.
- Version.
- Project association.

### 5.3 Action

The action represents the requested operation.

Examples:

- `agent.read`
- `agent.create`
- `agent.update`
- `agent.delete`
- `agent.execute`
- `workflow.read`
- `workflow.execute`
- `execution.cancel`
- `tool.invoke`
- `repository.read`
- `repository.write`
- `pull_request.create`
- `pull_request.merge`
- `policy.update`
- `connector.manage`
- `audit.read`

Actions must be explicit and consistently named.

Avoid broad permissions such as `admin.all` unless their exceptional scope and controls are clearly defined.

### 5.4 Environment

Environment attributes describe the conditions under which the operation is requested.

Examples:

- Current time.
- Deployment environment.
- Execution ID.
- Workflow status.
- Risk classification.
- Approval status.
- Policy version.
- Request origin.
- Authentication assurance level.

Environment attributes must be trustworthy and validated.

### 5.5 Authorization Request Example

```json
{
  "request_id": "authz-001",
  "subject": {
    "id": "agent-123",
    "type": "agent",
    "tenant_id": "tenant-001"
  },
  "resource": {
    "id": "repository-456",
    "type": "repository",
    "tenant_id": "tenant-001",
    "classification": "internal"
  },
  "action": "repository.read",
  "environment": {
    "execution_id": "execution-789",
    "environment": "production"
  }
}
```

This is an illustrative request contract. Production implementations must define required fields, validation rules, trusted attribute sources, and schema versioning.

## 6. Authorization Decision Model

The PDP evaluates the request and returns a structured decision.

The platform uses three application-level outcomes:

| Decision | Meaning |
|---|---|
| PERMIT | The operation is authorized and may proceed, subject to returned obligations. |
| DENY | The operation is not authorized. |
| REQUIRE_APPROVAL | The operation requires a separate approval process before execution. |

`REQUIRE_APPROVAL` is an application-level workflow outcome, not a replacement for a final authorization decision.

After approval, the platform must evaluate the operation again and verify that the approval remains valid.

### 6.1 Decision Response

An authorization response should include:

```json
{
  "request_id": "authz-001",
  "decision": "PERMIT",
  "reason_code": "ROLE_AND_RESOURCE_POLICY_MATCH",
  "policy_version": "policy-v12",
  "obligations": [],
  "evaluated_at": "2026-12-19T10:00:00Z"
}
```

For an operation requiring approval:

```json
{
  "request_id": "authz-002",
  "decision": "REQUIRE_APPROVAL",
  "reason_code": "HIGH_RISK_OPERATION",
  "policy_version": "policy-v12",
  "obligations": [
    {
      "type": "human_approval",
      "approval_policy": "production-change-approval"
    }
  ],
  "evaluated_at": "2026-12-19T10:00:00Z"
}
```

The response must not expose sensitive policy internals or confidential attributes to unauthorized callers.

### 6.2 Decision Reason Codes

Reason codes should be standardized.

Examples:

| Reason code | Description |
|---|---|
| PERMISSION_GRANTED | Required permission exists. |
| ROLE_AND_RESOURCE_POLICY_MATCH | Role and resource conditions are satisfied. |
| TENANT_MISMATCH | Subject and resource tenant boundaries do not match. |
| IDENTITY_INACTIVE | Subject identity is inactive. |
| RESOURCE_ACCESS_DENIED | Resource-level access is denied. |
| ACTION_NOT_ALLOWED | Requested action is not permitted. |
| AGENT_CAPABILITY_NOT_GRANTED | Agent does not have the required capability. |
| APPROVAL_REQUIRED | Operation requires human approval. |
| APPROVAL_INVALID | Approval is missing, expired, or invalid. |
| POLICY_DENIED | An applicable policy explicitly denies the operation. |
| POLICY_EVALUATION_FAILED | Authorization could not be evaluated safely. |

## 7. Role-Based Access Control (RBAC)

RBAC provides a manageable foundation for assigning permissions based on responsibilities.

### 7.1 RBAC Model

The logical relationship is:

```text
Identity
   |
   v
Role Assignment
   |
   v
Role
   |
   v
Permissions
   |
   v
Resources and Actions
```

An identity may have multiple roles.

A role may contain multiple permissions.

Role assignments must be scoped by tenant and, where appropriate, project or resource.

### 7.2 Example Roles

| Role | Description |
|---|---|
| Platform Administrator | Manages platform-wide configuration and administration. |
| Tenant Administrator | Manages a tenant's users, agents, policies, and integrations. |
| Agent Developer | Creates and manages agent definitions. |
| Workflow Designer | Creates and manages workflow definitions. |
| Operator | Monitors and operates executions. |
| Approver | Approves designated sensitive operations. |
| Auditor | Reads authorized audit and governance records. |
| Business User | Initiates and monitors authorized executions. |

### 7.3 Permission Examples

| Permission | Description |
|---|---|
| `agent.read` | Read agent definitions. |
| `agent.create` | Create agents. |
| `agent.update` | Update agent definitions. |
| `agent.delete` | Delete eligible agents. |
| `agent.execute` | Start agent executions. |
| `workflow.design` | Create and update workflows. |
| `workflow.execute` | Start workflow executions. |
| `execution.read` | Read execution details. |
| `execution.cancel` | Cancel eligible executions. |
| `approval.review` | Review approval requests. |
| `connector.manage` | Manage connector configuration. |
| `policy.manage` | Manage authorization policies. |
| `audit.read` | Read authorized audit records. |

### 7.4 Example Role Mapping

| Permission | Tenant Admin | Agent Developer | Operator | Approver | Business User |
|---|---:|---:|---:|---:|---:|
| `agent.read` | Yes | Yes | Yes | Yes | Scoped |
| `agent.create` | Yes | Yes | No | No | No |
| `agent.update` | Yes | Yes | No | No | No |
| `agent.execute` | Yes | Yes | Yes | No | Scoped |
| `workflow.design` | Yes | Yes | No | No | No |
| `workflow.execute` | Yes | Yes | Yes | No | Scoped |
| `execution.read` | Yes | Yes | Yes | Scoped | Own/authorized |
| `execution.cancel` | Yes | No | Yes | No | Own/authorized |
| `approval.review` | Scoped | No | No | Yes | No |
| `connector.manage` | Yes | No | No | No | No |
| `policy.manage` | Yes | No | No | No | No |
| `audit.read` | Scoped | No | Scoped | Scoped | No |

This matrix is a starting point. The final permission model must be validated against business roles, separation-of-duties requirements, and tenant operating models.

### 7.5 Role Assignment Scope

Roles may be assigned at different scopes:

- Platform.
- Tenant.
- Project.
- Resource.

A role assigned within one tenant must not automatically apply to another tenant.

The authorization service must resolve the applicable role assignment before evaluating a request.

## 8. Attribute-Based Access Control (ABAC)

ABAC provides contextual authorization beyond static role membership.

It is particularly important for:

- Multi-tenant environments.
- Resource ownership.
- Agent-specific permissions.
- Sensitive operations.
- Environment restrictions.
- Approval requirements.

### 8.1 Example Policies

**Tenant isolation**

```yaml
id: tenant-resource-isolation
effect: deny
priority: 1000

condition:
  subject.tenant_id != resource.tenant_id

reason: TENANT_MISMATCH
```

**Agent capability restriction**

```yaml
id: agent-capability-restriction
effect: deny

condition:
  subject.type == "agent"
  and action not in subject.allowed_actions

reason: AGENT_CAPABILITY_NOT_GRANTED
```

**Production operation approval**

```yaml
id: production-operation-approval
effect: require_approval

condition:
  resource.environment == "production"
  and action in
    - deployment.execute
    - infrastructure.modify

approval:
  policy: production-change-approval

reason: HIGH_RISK_OPERATION
```

**Execution ownership**

```yaml
id: execution-ownership
effect: deny

condition:
  subject.type == "user"
  and subject.id != resource.owner_id
  and not subject.has_permission("execution.read.all")

reason: RESOURCE_ACCESS_DENIED
```

These examples illustrate policy intent. The production policy language must define syntax, type checking, evaluation semantics, and supported operators.

### 8.2 Attribute Sources

Attributes must be obtained from trusted sources.

| Attribute | Trusted source |
|---|---|
| User identity | Validated identity token and identity service |
| User roles | Role assignment service |
| Agent permissions | Agent registry and authorization service |
| Workload identity | Workload authentication mechanism |
| Tenant membership | Tenant membership service |
| Resource ownership | Authoritative resource repository |
| Resource classification | Resource metadata and governance service |
| Approval status | Approval service |
| Execution status | Workflow and execution state store |
| Environment | Trusted deployment configuration |

Do not accept security-sensitive attributes directly from agent-generated content or arbitrary user input.

## 9. Combining RBAC and ABAC

RBAC and ABAC are complementary.

RBAC determines whether the subject has a suitable role or permission.

ABAC determines whether contextual conditions permit the operation.

Example:

A user has the `Operator` role and requests access to an execution.

The authorization service must evaluate:

1. Does the user have `execution.read`?
2. Does the user belong to the resource's tenant?
3. Is the user authorized for the relevant project or execution?
4. Is the resource classification compatible with the user's access?
5. Are there applicable restrictions?

The operation is permitted only when all mandatory conditions are satisfied and no applicable explicit-deny policy applies.

### Evaluation Strategy

Recommended logical evaluation order:

1. Validate the request and trusted identity context.
2. Verify that the subject is active.
3. Verify tenant boundaries.
4. Resolve resource attributes.
5. Resolve applicable roles and permissions.
6. Evaluate contextual ABAC policies.
7. Apply explicit-deny policies.
8. Determine whether approval is required.
9. Return the authorization decision and obligations.

An explicit deny must override a permit.

A missing or unresolved required attribute must not be interpreted as permission.

## 10. Authorization Policy Structure

Policies should be declarative, versioned, testable, and independently managed from application code.

A policy should contain:

| Field | Description |
|---|---|
| ID | Unique policy identifier. |
| Name | Human-readable policy name. |
| Description | Policy purpose. |
| Version | Immutable policy version. |
| Status | Draft, approved, active, deprecated, or revoked. |
| Scope | Platform, tenant, project, or resource. |
| Subject | Applicable identity conditions. |
| Resource | Applicable resource conditions. |
| Action | Protected operations. |
| Effect | Permit, deny, or require approval. |
| Conditions | Contextual evaluation expressions. |
| Priority | Evaluation precedence where applicable. |
| Obligations | Required enforcement actions. |
| Owner | Responsible policy owner. |
| Created and updated metadata | Policy lifecycle information. |

### 10.1 Policy Example

```yaml
id: agent-repository-access
name: Agent Repository Access
version: "1.0"
status: active

scope:
  type: tenant
  tenant_id: tenant-001

subjects:
  identity_types:
    - agent

resources:
  types:
    - repository

actions:
  - repository.read
  - repository.list

effect: permit

conditions:
  all:
    - subject.status == "active"
    - resource.tenant_id == subject.tenant_id
    - action in subject.allowed_actions

audit:
  required: true
```

The example is conceptual. Production policies must not rely on unvalidated tenant IDs or mutable attributes supplied by the caller.

## 11. Policy Conflict Resolution

Multiple policies may apply to the same request.

The platform must define deterministic conflict-resolution rules.

Recommended precedence:

1. Invalid or untrusted request: reject.
2. Identity inactive or revoked: deny.
3. Explicit security deny: deny.
4. Tenant boundary violation: deny.
5. Mandatory authorization conditions not satisfied: deny.
6. Required approval: return `REQUIRE_APPROVAL`.
7. Explicit applicable permit with all conditions satisfied: permit.
8. No applicable permit: deny.

Additional rules:

- A permit cannot override an explicit deny.
- Approval cannot override an unrelated security prohibition.
- An administrator role does not automatically bypass all security policies.
- Missing policy attributes cannot be treated as successful conditions.
- Policy conflicts must be observable and auditable.

The policy engine must have documented behavior for undefined values, evaluation errors, and conflicting rules.

## 12. Policy Enforcement Points

Authorization enforcement must exist at every relevant boundary.

### 12.1 API Enforcement

Protects:

- Platform APIs.
- Tenant administration APIs.
- Agent management APIs.
- Workflow APIs.
- Execution APIs.
- Audit and reporting APIs.

API-level authorization is necessary but insufficient.

### 12.2 Application Service Enforcement

Application services must validate resource ownership, tenant scope, and business permissions.

A frontend restriction or hidden UI action is not an authorization control.

### 12.3 Data Access Enforcement

Repositories and data access services must prevent unauthorized resource access.

Controls include:

- Tenant-aware queries.
- Resource ownership validation.
- Database constraints.
- Row-Level Security where appropriate.

### 12.4 Agent Runtime Enforcement

The runtime must enforce:

- Agent identity.
- Registered capabilities.
- Execution limits.
- Tool access restrictions.
- Agent-specific policies.

Agent instructions are not a security enforcement mechanism.

### 12.5 Tool Gateway Enforcement

Every tool operation must be authorized before execution.

The Tool Gateway must validate:

- Agent identity.
- Tenant context.
- Tool registration.
- Tool permission.
- Resource scope.
- Operation risk.
- Approval requirements.

### 12.6 Integration Layer Enforcement

The Integration Layer must independently validate:

- Workload identity.
- Connector authorization.
- Resource access.
- Delegation or service identity.
- Connector-specific restrictions.

It must not blindly trust authorization claims supplied by an agent.

### 12.7 Workflow Enforcement

The Workflow Engine must enforce:

- Authorized workflow transitions.
- Execution ownership.
- Delegation restrictions.
- Approval gates.
- Separation of duties.
- Cancellation permissions.

## 13. Agent and Tool Authorization

Agent authorization must be explicitly defined.

An agent's available operations are determined by its registered capabilities, assigned permissions, and contextual authorization policies.

### 13.1 Agent Permission Model

An agent permission definition should include:

- Agent ID.
- Tenant ID.
- Allowed tool identifiers.
- Allowed actions.
- Resource scopes.
- Read/write restrictions.
- Execution limits.
- Approval requirements.
- Policy references.

Example:

```yaml
agent:
  id: code-reviewer
  tenant_id: tenant-001

permissions:
  tools:
    - repository.read
    - pull_request.read
    - pull_request.comment

  prohibited_actions:
    - pull_request.merge
    - repository.delete
    - deployment.execute

  resource_scope:
    projects:
      - project-001

  limits:
    max_tool_calls: 30
```

This definition describes intended agent capabilities. It does not replace the runtime authorization checks.

### 13.2 Tool Authorization Flow

Every tool invocation must follow a controlled sequence.

```mermaid
sequenceDiagram
    participant A as Agent
    participant RT as Agent Runtime
    participant TG as Tool Gateway
    participant PDP as Authorization Service
    participant AP as Approval Service
    participant IL as Integration Layer
    participant ES as Enterprise System

    A->>RT: Request tool invocation
    RT->>TG: Submit operation and execution context

    TG->>TG: Validate tool and arguments
    TG->>PDP: Authorize agent, action and resource

    alt Denied
        PDP-->>TG: DENY
        TG-->>RT: Reject operation
        RT-->>A: Operation not permitted
    else Approval required
        PDP-->>TG: REQUIRE_APPROVAL
        TG->>AP: Request approval
        AP-->>TG: Approval result

        alt Approved
            TG->>PDP: Re-evaluate operation
            PDP-->>TG: PERMIT
            TG->>IL: Execute authorized operation
            IL->>ES: Enterprise operation
            ES-->>IL: Result
            IL-->>TG: Normalized result
            TG-->>RT: Operation result
            RT-->>A: Tool response
        else Rejected or expired
            TG-->>RT: Reject operation
        end
    else Permitted
        PDP-->>TG: PERMIT
        TG->>IL: Execute authorized operation
        IL->>ES: Enterprise operation
        ES-->>IL: Result
        IL-->>TG: Normalized result
        TG-->>RT: Operation result
        RT-->>A: Tool response
    end
```

The Tool Gateway must not permit an agent to bypass authorization by invoking an alternative tool or connector path.

## 14. Delegated Authorization

Delegated authorization allows an operation to be performed on behalf of an authenticated user.

The platform must distinguish:

- The initiating user.
- The executing agent.
- The platform workload.
- The connector identity.

A delegated operation must preserve the delegation relationship.

### 14.1 Delegation Requirements

- Delegation must be explicitly established.
- Delegated scopes must be limited.
- Delegation must be bound to an appropriate tenant and resource scope.
- The connector must support the relevant delegation mechanism.
- Delegated credentials must not be exposed to agents.
- Revocation must be supported where the provider permits it.
- The initiating user must remain attributable in audit records.

### 14.2 Service Identity Authorization

When service identity is used:

- The service identity must have an approved scope.
- The initiating user must remain recorded.
- The operation must comply with tenant and project restrictions.
- Service identity access must not silently bypass user-specific business restrictions.
- Connector-level permissions must be independently enforced.

## 15. Human Approval as an Authorization Obligation

Some authorization policies require an approval before an operation can proceed.

Approval is not a general-purpose permission.

It is an authorization obligation associated with a specific operation.

### 15.1 Approval Requirements

An approval must be bound to:

- Tenant.
- Initiating identity.
- Approver identity.
- Agent and execution.
- Resource.
- Action.
- Resource version or equivalent state reference.
- Policy version.
- Expiration.
- Decision.

### 15.2 Approval Validation

Before executing an approved operation, the platform must verify:

1. Approval exists.
2. Approval is valid.
3. Approval has not expired.
4. Approver was authorized.
5. Approver satisfies separation-of-duties requirements.
6. Resource is unchanged in relevant respects.
7. Requested action matches the approved action.
8. The current authorization policy still permits execution.

A policy change may invalidate a previous approval.

The approval service must not directly execute enterprise operations. Execution remains subject to the appropriate enforcement boundaries.

## 16. Authorization for Asynchronous Workflows

Authorization must remain effective after an API request is converted into an asynchronous execution.

The platform must preserve:

- Initiating identity.
- Agent identity.
- Workload identity.
- Tenant context.
- Execution identifier.
- Resource scope.
- Relevant delegation context.
- Applicable policy version references.

At execution time, the worker must verify the current authorization context.

### 16.1 Reauthorization Points

Reauthorization is required when:

- An agent invokes a tool.
- A connector operation is requested.
- A protected resource is accessed.
- A workflow transition requires permission.
- An approval-gated operation is executed.
- A privileged action is requested.
- A long-running execution resumes after a suspension or checkpoint.

The platform should not assume that permissions remain unchanged throughout an execution.

### 16.2 Authorization and Workflow State

Authorization and workflow state are separate concerns.

A workflow may be technically ready to execute an operation while authorization prohibits it.

The workflow engine must not bypass authorization because a workflow transition is valid.

## 17. Policy Lifecycle and Versioning

Authorization policies must follow a controlled lifecycle.

Recommended lifecycle:

```text
DRAFT
  |
  v
VALIDATION
  |
  v
APPROVED
  |
  v
ACTIVE
  |
  v
DEPRECATED / REVOKED
```

### 17.1 Policy Management Requirements

- Policies must have unique identifiers.
- Every policy change must create a new version.
- Active policy versions must be immutable.
- Policy changes must be reviewed and approved.
- Policies must be tested before activation.
- Policy activation must be auditable.
- Previous versions must remain available for investigation.
- Emergency policy revocation must be supported.

### 17.2 Policy Testing

Before activation, policies should be tested against:

- Positive authorization cases.
- Negative authorization cases.
- Cross-tenant access attempts.
- Privilege escalation scenarios.
- Conflicting policies.
- Missing attributes.
- Invalid identity states.
- Expired approvals.
- Unexpected resource classifications.

Policy simulation should show the expected authorization result without executing the protected operation.

## 18. Authorization Caching

Authorization caching can improve performance but introduces revocation and consistency risks.

The platform should use caching selectively.

### 18.1 Suitable Cached Data

Potentially cacheable information includes:

- Role assignments.
- Permission mappings.
- Active policy metadata.
- Non-sensitive resource attributes.
- Previously evaluated low-risk authorization decisions.

### 18.2 Cache Controls

- Use short, configurable TTLs.
- Include tenant and policy version in cache keys.
- Invalidate relevant entries after permission or policy changes.
- Do not reuse decisions across identities or tenants.
- Do not cache approval decisions beyond their validity.
- Reauthorize sensitive operations at execution time.
- Fail closed when a required authorization decision cannot be validated.

### 18.3 Cache Key Example

```text
authz:
  {tenant_id}:
  {subject_id}:
  {resource_type}:
  {resource_id}:
  {action}:
  {policy_version}
```

The actual implementation should use a stable structured key format.

## 19. Authorization Failure Handling

The platform must handle authorization failures consistently.

| Condition | Expected behavior |
|---|---|
| Missing subject identity | Deny. |
| Invalid identity | Deny. |
| Missing tenant context | Deny tenant-scoped operation. |
| Tenant mismatch | Deny and audit. |
| Missing permission | Deny. |
| Explicit deny policy | Deny. |
| Missing required attribute | Deny when the attribute is required for the decision. |
| Policy evaluation error | Fail closed. |
| PDP unavailable | Deny protected operation. |
| Approval missing | Require approval or deny according to policy. |
| Approval expired | Deny. |
| Resource changed after approval | Revalidate or invalidate approval. |
| Revoked identity | Deny. |
| Stale cached authorization | Invalidate and re-evaluate where required. |

The platform should return appropriate API error responses without exposing sensitive internal policy information.

Typical HTTP mappings include:

- `401 Unauthorized`: Authentication is missing or invalid.
- `403 Forbidden`: The identity is authenticated but not authorized.
- `404 Not Found`: May be used to avoid disclosing the existence of a protected resource.
- `409 Conflict`: The requested operation conflicts with the current resource or workflow state.
- `503 Service Unavailable`: A protected operation cannot be evaluated because a required authorization dependency is unavailable.

The exact response must be consistent with the platform's API error-handling standard.

## 20. Authorization Audit and Observability

Authorization decisions must be observable and auditable.

An authorization event should include:

- Authorization request ID.
- Timestamp.
- Tenant ID.
- Subject ID and type.
- Resource ID and type.
- Requested action.
- Decision.
- Reason code.
- Policy identifier and version.
- Execution ID.
- Workflow ID.
- Correlation ID.
- Enforcement point.
- Approval reference where applicable.
- Execution outcome.

### 20.1 Security Monitoring

Monitor for:

- Repeated authorization failures.
- Cross-tenant access attempts.
- Privilege escalation attempts.
- Unusual agent tool invocation patterns.
- Repeated attempts to invoke prohibited actions.
- Unexpected administrative activity.
- Authorization service failures.
- Sudden permission changes.
- Suspicious use of service identities.

Authorization events should integrate with the platform's distributed tracing and security audit capabilities.

Do not record access tokens, raw credentials, or unnecessary sensitive information.

## 21. Backend Component Structure

Suggested logical structure:

```text
authorization/
├── domain/
│   ├── authorization_request.py
│   ├── authorization_decision.py
│   ├── authorization_subject.py
│   ├── authorization_resource.py
│   ├── authorization_action.py
│   ├── authorization_obligation.py
│   └── policy_reference.py
│
├── rbac/
│   ├── role.py
│   ├── permission.py
│   ├── role_assignment.py
│   └── role_resolver.py
│
├── abac/
│   ├── attribute_resolver.py
│   ├── subject_attributes.py
│   ├── resource_attributes.py
│   └── environment_attributes.py
│
├── policy/
│   ├── policy_engine.py
│   ├── policy_evaluator.py
│   ├── policy_registry.py
│   ├── policy_version.py
│   └── policy_conflict_resolver.py
│
├── enforcement/
│   ├── authorization_guard.py
│   ├── api_authorization.py
│   ├── tool_authorization.py
│   ├── workflow_authorization.py
│   └── resource_authorization.py
│
├── decisions/
│   ├── decision_service.py
│   ├── decision_cache.py
│   └── decision_validator.py
│
├── approvals/
│   ├── approval_obligation.py
│   └── approval_validator.py
│
└── audit/
    ├── authorization_audit.py
    └── authorization_event.py
```

This is a logical structure. The implementation may use a dedicated policy engine or integrate with an external authorization service.

## 22. API Contracts

The platform should expose authorization management and simulation capabilities through controlled APIs.

Illustrative endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/authorization/evaluate` | Evaluate an authorized authorization request. |
| POST | `/api/v1/authorization/simulate` | Simulate a policy decision without executing an operation. |
| GET | `/api/v1/authorization/policies` | List policies available to the caller. |
| POST | `/api/v1/authorization/policies` | Create a policy draft. |
| GET | `/api/v1/authorization/policies/{policy_id}` | Retrieve policy details. |
| PUT | `/api/v1/authorization/policies/{policy_id}` | Create or update a controlled policy version. |
| POST | `/api/v1/authorization/policies/{policy_id}/activate` | Activate an approved policy version. |
| GET | `/api/v1/authorization/decisions` | Retrieve authorized decision records. |

The internal PDP interface must not automatically become a public API.

External callers must not be allowed to submit arbitrary trusted subject or resource attributes to obtain authorization decisions.

## 23. Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| AUTHZ-001 | The platform must implement default-deny authorization. | Must |
| AUTHZ-002 | The platform must support RBAC. | Must |
| AUTHZ-003 | The platform must support ABAC. | Must |
| AUTHZ-004 | Authorization requests must contain validated subject, resource, action, and environment context. | Must |
| AUTHZ-005 | Tenant boundaries must be enforced during every relevant authorization decision. | Must |
| AUTHZ-006 | Explicit deny policies must override permit decisions. | Must |
| AUTHZ-007 | The platform must enforce authorization at API and protected execution boundaries. | Must |
| AUTHZ-008 | Every agent tool operation must pass through an authorization enforcement point. | Must |
| AUTHZ-009 | Agent permissions must be independent of human user permissions. | Must |
| AUTHZ-010 | The platform must support resource-level authorization. | Must |
| AUTHZ-011 | Authorization decisions must support structured reason codes. | Must |
| AUTHZ-012 | Policies must be versioned and auditable. | Must |
| AUTHZ-013 | Policy changes must be validated before activation. | Must |
| AUTHZ-014 | Sensitive operations must support approval obligations. | Must |
| AUTHZ-015 | Authorization must be revalidated before sensitive asynchronous operations. | Must |
| AUTHZ-016 | Authorization failure must fail closed for protected operations. | Must |
| AUTHZ-017 | Authorization caching must support controlled expiration and invalidation. | Must |
| AUTHZ-018 | The platform must record important authorization decisions. | Must |
| AUTHZ-019 | The platform should support policy simulation. | Should |
| AUTHZ-020 | The platform should support policy testing and regression suites. | Should |
| AUTHZ-021 | The platform should support delegated authorization. | Should |
| AUTHZ-022 | The platform should support scoped role assignments at tenant, project, and resource levels. | Should |

## 24. Authorization Security Test Scenarios

| ID | Scenario | Expected result |
|---|---|---|
| AUTHZ-T01 | User has no applicable role or permission. | Deny. |
| AUTHZ-T02 | User has a role but requests access to another tenant. | Deny. |
| AUTHZ-T03 | Agent invokes a tool not included in its authorized capabilities. | Deny. |
| AUTHZ-T04 | Agent attempts an explicitly prohibited operation. | Deny. |
| AUTHZ-T05 | Explicit deny conflicts with a permit policy. | Deny. |
| AUTHZ-T06 | Required resource attribute is missing. | Deny. |
| AUTHZ-T07 | Policy evaluation service is unavailable. | Fail closed. |
| AUTHZ-T08 | User's role is revoked during an active workflow. | Subsequent protected operations are denied. |
| AUTHZ-T09 | Agent attempts to access another tenant's resource by guessing its identifier. | Deny. |
| AUTHZ-T10 | Approval is expired. | Deny. |
| AUTHZ-T11 | Resource version changes after approval. | Revalidate or invalidate approval. |
| AUTHZ-T12 | Stale cached permit exists after a permission revocation. | Invalidate and deny where required. |
| AUTHZ-T13 | Caller submits a fabricated tenant attribute. | Reject or ignore untrusted attribute. |
| AUTHZ-T14 | Workload requests an unauthorized connector operation. | Deny. |
| AUTHZ-T15 | Policy update has not completed validation. | Prevent activation. |
| AUTHZ-T16 | An unauthorized user attempts to simulate or inspect restricted policies. | Deny. |
| AUTHZ-T17 | User has tenant-level access but not the required resource-level permission. | Deny. |
| AUTHZ-T18 | Agent attempts to bypass the Tool Gateway through a direct connector request. | Deny. |

Security tests must validate enforcement across API, application, data, workflow, runtime, and integration boundaries.

## 25. Implementation Roadmap

### Phase 1 — Authorization Foundation

- Define subject, resource, action, and environment contracts.
- Define the permission catalog.
- Implement RBAC.
- Implement tenant-aware resource authorization.
- Introduce a centralized authorization interface.
- Enforce authorization in platform APIs.

### Phase 2 — ABAC and Policy Management

- Implement attribute resolution.
- Define policy structure.
- Implement ABAC evaluation.
- Establish policy versioning.
- Introduce policy simulation.
- Implement policy conflict resolution.

### Phase 3 — Agent and Tool Authorization

- Define agent capability permissions.
- Integrate authorization with the Agent Runtime.
- Implement Tool Gateway enforcement.
- Integrate connector authorization.
- Add operation-level audit events.

### Phase 4 — Advanced Authorization

- Implement approval obligations.
- Support delegated authorization.
- Add policy caching and invalidation.
- Implement policy testing and regression.
- Support advanced resource-level and environment-specific rules.

### Phase 5 — Governance and Optimization

- Implement policy analytics.
- Introduce authorization anomaly detection.
- Improve decision performance.
- Add policy lifecycle governance.
- Support periodic authorization reviews.

## 26. Open Architecture Decisions

| ID | Decision | Considerations |
|---|---|---|
| AUTHZ-ADR-001 | Authorization engine | Open Policy Agent, custom policy service, or another established engine. |
| AUTHZ-ADR-002 | Policy language | Rego, Cedar, or a controlled platform-specific representation. |
| AUTHZ-ADR-003 | PDP deployment | Embedded library, dedicated service, or hybrid architecture. |
| AUTHZ-ADR-004 | Policy storage | PostgreSQL, dedicated policy repository, or external policy management. |
| AUTHZ-ADR-005 | Attribute resolution | Centralized PIP, domain services, or hybrid resolution. |
| AUTHZ-ADR-006 | Authorization caching | Redis, in-process cache, or hybrid approach. |
| AUTHZ-ADR-007 | Database enforcement | Application authorization, PostgreSQL RLS, or combined enforcement. |
| AUTHZ-ADR-008 | Policy administration | Platform-native interface or enterprise policy-management integration. |

The selected approach must support tenant isolation, high availability, policy versioning, predictable evaluation, and operational observability.

## 27. Architecture Validation Criteria

The authorization architecture is ready for implementation when:

- Subject, resource, action, and environment contracts are defined.
- Permission naming conventions are established.
- RBAC and ABAC responsibilities are clearly separated.
- Default-deny behavior is implemented.
- Explicit-deny precedence is deterministic.
- Tenant isolation is enforced at multiple boundaries.
- Agent capabilities are independently authorized.
- Tool execution cannot bypass authorization.
- Sensitive operations support approval obligations.
- Asynchronous workflows revalidate authorization.
- Policy versions and decisions are auditable.
- Policy changes can be tested before activation.
- Revocation and cache invalidation behavior are defined.
- Security tests cover privilege escalation and cross-tenant access.

## 28. Key Architectural Decisions

The platform adopts the following authorization decisions:

1. Authorization is a first-class platform capability.
2. RBAC provides the baseline permission model.
3. ABAC provides contextual and resource-level restrictions.
4. Policy evaluation is logically centralized.
5. Enforcement is distributed across protected platform boundaries.
6. Explicit deny takes precedence over permit.
7. Tenant isolation is mandatory.
8. Agent permissions are independent of initiating-user permissions.
9. Tool calls require authorization before execution.
10. Human approval is an explicit authorization obligation.
11. Long-running executions must revalidate authorization.
12. Policy changes are versioned, tested, and auditable.

**The fundamental rule is that no component—including an agent, workflow engine, or integration connector—can grant itself authority. Authorization is determined by trusted identities, validated attributes, approved policies, and enforcement at the operation boundary.**
