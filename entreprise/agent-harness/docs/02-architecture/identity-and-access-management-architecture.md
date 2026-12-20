# Identity and Access Management Architecture

## 1. Purpose

This document defines the Identity and Access Management (IAM) architecture for the Agent Harness platform.

The IAM architecture establishes how human users, agents, platform services, and enterprise connectors are identified, authenticated, authorized, and audited.

IAM is a foundational platform capability. It applies consistently across the Control Plane, Agent Harness Core, Execution Plane, Workflow Engine, and Enterprise Integration Layer.

The objectives are to:

- Establish a trusted identity for every actor.
- Authenticate human users and platform workloads securely.
- Authorize every sensitive operation using explicit policies.
- Enforce tenant isolation.
- Support delegated user access and controlled service identities.
- Apply least-privilege access.
- Protect credentials, tokens, and secrets.
- Support identity lifecycle management and revocation.
- Provide complete security auditability.
- Prevent agents from inheriting unrestricted human or platform privileges.

## 2. Scope

This architecture covers:

- Human identity and authentication.
- Agent identity.
- Workload and service identity.
- Connector identity.
- Authentication protocols and token validation.
- Role-based and attribute-based authorization.
- Tenant and resource isolation.
- Identity propagation across asynchronous workflows.
- Delegated access to enterprise systems.
- Privileged access management.
- Service-to-service authentication.
- Authorization lifecycle and revocation.
- Approval and separation-of-duties controls.
- Security auditing and monitoring.

This document does not define the internal implementation of an enterprise identity provider or replace the security architecture of connected enterprise systems.

## 3. IAM Architectural Principles

| Principle | Description |
|---|---|
| Zero Trust | Never trust an identity or request solely because it originates inside the platform network. |
| Least Privilege | Grant only the permissions required for a specific operation. |
| Default Deny | Reject operations unless explicitly authorized. |
| Explicit Identity | Every human, agent, workload, and connector has a distinguishable identity. |
| Tenant Isolation | Every access decision considers tenant boundaries. |
| No Implicit Delegation | An agent does not automatically inherit the permissions of its initiating user. |
| Short-Lived Credentials | Prefer short-lived tokens and dynamically issued credentials. |
| Centralized Authorization | Use consistent authorization policies across platform boundaries. |
| Auditable Decisions | Record the identity, resource, action, decision, and policy context. |
| Revocability | Access must be revocable during an active execution where technically possible. |

## 4. Identity Model

The platform recognizes four primary identity types.

### 4.1 Human Identity

Represents an individual interacting with the platform.

Examples:

- Platform administrator.
- Tenant administrator.
- Agent developer.
- Workflow designer.
- Security administrator.
- Business user.
- Human approver.
- Auditor.

Human identities are authenticated through an external Identity Provider (IdP).

Recommended standards:

- OpenID Connect (OIDC) for authentication.
- OAuth 2.0 for delegated authorization.
- Multi-factor authentication for privileged operations.
- Enterprise identity federation where required.

The platform should not maintain independent user passwords when enterprise federation is available.

### 4.2 Agent Identity

Represents an autonomous or semi-autonomous agent registered in the platform.

Examples:

- Developer Agent.
- Code Review Agent.
- Data Analysis Agent.
- Architecture Assessment Agent.
- Security Review Agent.

Each registered agent must have:

- Unique agent identifier.
- Tenant ownership.
- Agent name and version.
- Agent definition reference.
- Assigned capabilities.
- Authorized tools.
- Execution limits.
- Applicable policies.
- Lifecycle status.

An agent identity is not equivalent to a human identity.

An agent must not automatically receive all permissions belonging to the user who initiated its execution.

Agent permissions must be explicitly assigned and evaluated at runtime.

### 4.3 Workload Identity

Represents a platform component or service executing operations on behalf of the platform.

Examples:

- FastAPI API service.
- Workflow worker.
- Agent runtime worker.
- Integration worker.
- Evaluation worker.
- Notification service.

Each workload must authenticate independently when communicating with another protected service.

Recommended mechanisms:

- Cloud-native workload identity.
- Kubernetes service accounts with workload federation.
- Mutual TLS (mTLS) where appropriate.
- OAuth 2.0 client credentials for supported service-to-service integrations.

Long-lived client secrets embedded in application configuration should be avoided.

### 4.4 Connector Identity

Represents the identity used to access an external enterprise system.

Examples:

- GitHub application or installation identity.
- GitLab service account.
- Database service account.
- SharePoint application identity.
- Cloud platform service principal.

Connector identities are managed by the Enterprise Integration Layer.

They must be isolated from agent definitions and agent runtime environments.

The connector identity must not expose raw credentials to agents.

## 5. Identity Relationships

A single execution can involve multiple identities.

For example:

1. A human user authenticates to the platform.
2. The user requests execution of a Developer Agent.
3. The platform authenticates its execution workload.
4. The Agent Runtime executes under a registered agent identity.
5. The Integration Layer evaluates the operation against the user, agent, tenant, and connector policies.
6. The Connector Adapter accesses GitHub using an authorized connector identity.

The platform must preserve the distinction between the initiating user, executing agent, platform workload, and external connector identity.

### Identity relationship diagram

```mermaid
flowchart TB
    USER["Human User"]
    IDP["Enterprise Identity Provider"]
    API["Agent Harness API"]
    AGENT["Agent Identity"]
    WORKLOAD["Workload Identity"]
    INTEGRATION["Enterprise Integration Layer"]
    CONNECTOR["Connector Identity"]
    SYSTEM["Enterprise System"]

    USER -->|"OIDC authentication"| IDP
    IDP -->|"Identity token"| API

    API -->|"Initiates execution"| AGENT
    API -->|"Authenticated service request"| WORKLOAD

    AGENT -->|"Authorized operation request"| INTEGRATION
    WORKLOAD -->|"Trusted execution context"| INTEGRATION

    INTEGRATION -->|"Resolve approved credentials"| CONNECTOR
    CONNECTOR -->|"Authenticated operation"| SYSTEM
```

The diagram represents logical relationships, not direct credential sharing. Identity and authorization context must be propagated through trusted platform mechanisms.

## 6. Authentication Architecture

Authentication establishes the identity of an actor.

It does not, by itself, authorize access to a resource.

### 6.1 Human Authentication

The platform uses an external Identity Provider.

Typical authentication flow:

1. User opens the Agent Harness frontend.
2. Frontend redirects the user to the enterprise IdP.
3. User authenticates with the IdP.
4. IdP completes authentication and returns an authorization response.
5. Frontend obtains the appropriate tokens using a supported OIDC flow.
6. Frontend calls the platform API.
7. API validates the access token.
8. API establishes a trusted security context.

Recommended browser authentication:

- Authorization Code Flow with PKCE.
- Secure token handling.
- Short-lived access tokens.
- Secure, HttpOnly, SameSite cookies where a backend-for-frontend pattern is adopted.
- No client secrets embedded in browser applications.

The API must validate:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Not-before time.
- Required scopes or claims.
- Approved signing algorithms.
- Relevant tenant and identity claims.

The API must not accept an unvalidated identity claim supplied by the frontend.

### 6.2 Service-to-Service Authentication

Platform services must authenticate independently.

Example:

- API service requests an execution.
- Workflow service publishes an execution message.
- Worker retrieves the execution.
- Integration worker calls the Integration Layer.

Each service communication must establish a trusted workload identity.

Recommended controls:

- Workload identity federation.
- mTLS where appropriate.
- Short-lived service tokens.
- Explicit service audiences.
- Restricted service permissions.
- Network segmentation as an additional control.

Network location alone is not proof of identity.

### 6.3 Token Types

The platform should distinguish the following token categories:

| Token | Purpose |
|---|---|
| Human access token | Authorizes API access on behalf of an authenticated user. |
| ID token | Communicates authentication information to the OIDC client; not a general API authorization token. |
| Workload token | Authenticates a platform service. |
| Delegated access token | Represents authorized delegated access to an external resource. |
| Connector access token | Used by the Integration Layer to access an enterprise system. |
| Internal execution credential | Short-lived, scoped credential or signed context used for controlled internal execution. |

Tokens must not be interchangeable.

An ID token must not be accepted as an API access token.

## 7. Authorization Architecture

Authorization determines whether an authenticated identity can perform a specific action on a resource.

The platform uses a combination of:

- Role-Based Access Control (RBAC).
- Attribute-Based Access Control (ABAC).
- Policy-based authorization.
- Resource-level authorization.

RBAC defines broad responsibilities.

ABAC evaluates contextual attributes and conditions.

### 7.1 RBAC

RBAC assigns permissions through roles.

Example platform roles:

| Role | Typical responsibilities |
|---|---|
| Platform Administrator | Manage platform-wide configuration and administration. |
| Tenant Administrator | Manage tenant users, agents, policies, and integrations. |
| Agent Developer | Create and manage agent definitions. |
| Workflow Designer | Design and manage workflows. |
| Operator | Monitor and operate executions. |
| Approver | Approve designated sensitive operations. |
| Auditor | Read authorized audit and execution records. |
| Business User | Initiate and monitor authorized executions. |

Roles must be scoped appropriately.

For example, a Tenant Administrator in Tenant A must not automatically have administrative access to Tenant B.

### 7.2 ABAC

ABAC evaluates attributes associated with the subject, resource, action, and environment.

Examples:

**Subject attributes**

- User ID.
- Tenant ID.
- Roles.
- Department.
- Clearance level.
- Agent ID.
- Workload identity.

**Resource attributes**

- Resource ID.
- Tenant ID.
- Classification.
- Ownership.
- Environment.
- Sensitivity.

**Action attributes**

- Read.
- Create.
- Update.
- Delete.
- Execute.
- Approve.
- Deploy.
- Merge.

**Environment attributes**

- Execution environment.
- Request time.
- Risk level.
- Approval status.
- Execution state.
- Policy version.

Example authorization rule:

```yaml
policy:
  id: github-pull-request-merge
  description: Restrict pull request merge operations

  effect: deny

  conditions:
    - subject.type == "agent"
    - action == "pull_request.merge"

  reason: "Agents cannot merge pull requests."
```

This is an illustrative policy representation. The actual policy language and evaluation engine must be selected and standardized separately.

### 7.3 Authorization Decision Model

Use the following logical components:

- **Policy Administration Point (PAP):** Manages policies and versions.
- **Policy Decision Point (PDP):** Evaluates authorization requests.
- **Policy Enforcement Point (PEP):** Intercepts operations and enforces decisions.

The policy engine evaluates the request. The enforcement point prevents execution when the decision is denied or unavailable.

```mermaid
flowchart LR
    ACTOR["User / Agent / Workload"]
    PEP["Policy Enforcement Point"]
    PDP["Policy Decision Point"]
    PAP["Policy Administration Point"]
    RESOURCE["Protected Resource"]

    ACTOR --> PEP
    PEP -->|"Authorization request"| PDP
    PAP -->|"Active policy versions"| PDP
    PDP -->|"Permit / Deny / Require Approval"| PEP
    PEP -->|"Permit"| RESOURCE
    PEP -->|"Reject"| ACTOR
```

Protected operations must fail closed if the authorization service cannot make a trustworthy decision.

## 8. Trusted Execution Context

The platform must establish a trusted execution context when a workflow is initiated.

This context is propagated through workflow orchestration, agent execution, tool invocation, and integration operations.

A conceptual execution context contains:

```json
{
  "tenant_id": "tenant-123",
  "initiating_user_id": "user-456",
  "agent_id": "developer-agent",
  "workflow_id": "workflow-789",
  "execution_id": "execution-001",
  "workload_id": "agent-worker",
  "delegation_mode": "service_identity",
  "correlation_id": "correlation-001",
  "policy_version": "policy-12"
}
```

This is a conceptual structure, not a token format or a complete authorization contract.

### 8.1 Trust Requirements

- Tenant identity must originate from a trusted authentication and authorization context.
- Do not trust `tenant_id` supplied in an arbitrary request body.
- Execution context must be created by trusted platform services.
- Context integrity must be protected across service boundaries.
- Workers must validate the authenticity and intended audience of internal messages or signed context.
- Agents must not be allowed to modify security-critical context fields.
- Context must be bound to the execution and its authorized scope.
- Context must not contain raw credentials or unnecessary sensitive information.

### 8.2 Asynchronous Execution

Because workflows execute asynchronously, identity context must survive the transition from API request to worker execution.

The platform should persist the initiating identity and authorization context as part of execution metadata.

Workers must:

1. Authenticate themselves.
2. Retrieve the execution using an authorized workload identity.
3. validate the execution's tenant and ownership context.
4. Verify the relevant policy and execution status.
5. Re-evaluate authorization before sensitive operations.

Do not rely solely on authorization performed when the workflow was originally submitted.

## 9. Delegated Access and Service Identity

The platform supports two primary approaches for accessing enterprise systems.

### 9.1 Delegated User Access

The operation is performed using access delegated by the initiating user.

Example:

A user requests that an agent inspect a GitHub repository.

The Integration Layer obtains or uses a delegated credential with permissions limited to the user's authorized repository access.

Advantages:

- Preserves user-level access restrictions.
- Supports individual accountability.
- Aligns with enterprise delegation models.

Considerations:

- Token lifecycle and refresh.
- User consent.
- Delegation scope.
- Revocation.
- External provider limitations.

### 9.2 Service Identity Access

The operation is performed using an approved application or service identity.

Example:

A workflow worker accesses an approved repository using a GitHub App installation identity.

Advantages:

- Suitable for automated workflows.
- Independent of user session lifetime.
- Supports controlled platform-managed operations.

Considerations:

- Explicit ownership and accountability.
- Narrowly scoped permissions.
- Tenant and project mapping.
- Credential rotation.
- Audit attribution.

### 9.3 Delegation Policy

The platform must explicitly define which identity mode applies to each connector operation.

| Scenario | Recommended identity |
|---|---|
| User reads a personal resource | Delegated user identity |
| Automated repository analysis | Approved service identity or delegated identity |
| Scheduled enterprise workflow | Approved service identity |
| Sensitive user-specific operation | Delegated user identity where supported |
| Administrative platform operation | Authorized administrative identity |
| Agent attempts privileged operation | Deny unless explicitly authorized through a controlled approval process |

A service identity must not be treated as a way to bypass a user's authorization restrictions.

Where an operation is performed by a service identity, the platform must preserve the initiating user's identity and the reason for the operation in the audit record.

## 10. Tenant Isolation

Tenant isolation is a fundamental security requirement.

Every tenant-owned resource must be associated with a trusted tenant identifier.

Examples:

- Users.
- Agent definitions.
- Agent instances.
- Workflow definitions.
- Workflow executions.
- Integration configurations.
- Credentials.
- Policies.
- Evaluation datasets.
- Execution traces.
- Usage records.
- Audit records.

### 10.1 Tenant Isolation Controls

The platform must enforce tenant isolation at multiple levels:

1. API authorization.
2. Application service layer.
3. Repository and data access layer.
4. Database constraints and, where appropriate, row-level security.
5. Object storage access policies.
6. Cache key namespaces.
7. Message and worker context validation.
8. Integration resource authorization.
9. Observability and audit access.

Tenant filtering must not be implemented only in the frontend.

### 10.2 Database Requirements

For tenant-owned data:

- Include `tenant_id` in the data model where applicable.
- Apply tenant-aware repository queries.
- Consider composite keys or constraints that prevent cross-tenant references.
- Use PostgreSQL Row-Level Security where it adds meaningful defense in depth.
- Ensure background jobs and privileged service accounts cannot unintentionally bypass tenant restrictions.
- Test tenant isolation under normal and privileged execution paths.

### 10.3 Tenant Isolation Diagram

```mermaid
flowchart TB
    API["Platform API"]
    AUTH["Trusted Identity Context"]
    AUTHZ["Authorization Service"]
    DB["Tenant-Aware Data Access"]

    API --> AUTH
    AUTH --> AUTHZ
    AUTHZ -->|"Authorized tenant scope"| DB

    subgraph TENANT_A["Tenant A"]
        A1["Agents"]
        A2["Workflows"]
        A3["Executions"]
        A4["Credentials"]
    end

    subgraph TENANT_B["Tenant B"]
        B1["Agents"]
        B2["Workflows"]
        B3["Executions"]
        B4["Credentials"]
    end

    DB --> TENANT_A
    DB --> TENANT_B
```

The platform must reject cross-tenant access even when an attacker knows or guesses another tenant's resource identifier.

## 11. Privileged Access Management

Privileged operations require additional controls.

Examples:

- Creating or modifying tenant administrators.
- Changing platform security policies.
- Managing connector credentials.
- Modifying agent permissions.
- Disabling guardrails.
- Changing production configuration.
- Accessing sensitive audit records.
- Revoking platform identities.

Recommended controls:

- MFA for privileged human users.
- Dedicated administrative roles.
- Just-in-time privilege elevation where supported.
- Time-limited access.
- Explicit approval for high-risk changes.
- Separation of duties.
- Detailed audit events.
- Emergency access procedures.
- Periodic access reviews.

Agents must not be permitted to grant themselves permissions, elevate their privileges, or modify production security policies.

## 12. Identity and Authorization Lifecycle

IAM must support the full lifecycle of identities and permissions.

### 12.1 Human Identity Lifecycle

- Provision user through enterprise identity federation or approved provisioning.
- Assign tenant membership and roles.
- Review permissions periodically.
- Update permissions when responsibilities change.
- Suspend or deactivate access when employment or authorization ends.
- Revoke active sessions and credentials where supported.

### 12.2 Agent Identity Lifecycle

Agent identities should support:

- Registration.
- Activation.
- Version updates.
- Permission assignment.
- Suspension.
- Revocation.
- Retirement.

An agent version change must not automatically grant new permissions.

Changes to agent capabilities and tool access must pass authorization and governance controls.

### 12.3 Workload Identity Lifecycle

Workload identities should support:

- Automated provisioning.
- Service authentication.
- Credential rotation where credentials are used.
- Permission updates.
- Service decommissioning.
- Immediate revocation when compromise is suspected.

### 12.4 Connector Identity Lifecycle

Connector identity management includes:

- Connector registration.
- Credential provisioning.
- Permission validation.
- Credential rotation.
- Expiration monitoring.
- Revocation.
- Connector suspension.
- Credential deletion according to retention and security requirements.

### 12.5 Revocation

Revocation must be effective across the relevant execution boundaries.

Examples:

- A user loses tenant access.
- An agent is suspended.
- A connector credential is compromised.
- A service workload is decommissioned.
- A policy is revoked.

The platform should use short-lived credentials, revocation checks, policy re-evaluation, and bounded token lifetimes to limit the impact of stale authorization.

For long-running executions, revocation must be checked before sensitive operations and at appropriate execution boundaries.

## 13. Human Approval and Separation of Duties

Some operations require human authorization even when an agent or service identity is otherwise authorized to perform them.

Examples:

- Merging a pull request.
- Deploying to production.
- Modifying infrastructure.
- Deleting enterprise data.
- Changing security configuration.
- Performing sensitive financial or administrative operations.

An approval must be bound to the exact operation and resource.

The approval record should include:

- Approval ID.
- Tenant ID.
- Initiating user.
- Approver identity.
- Agent and workflow identity.
- Resource identifier.
- Requested operation.
- Relevant resource version or commit SHA.
- Policy version.
- Decision.
- Timestamp.
- Expiration.
- Execution identifier.

Approval must not be treated as a general permission grant.

A changed resource version or operation must invalidate the previous approval when it changes the risk or scope of the approved action.

Separation-of-duties controls should prevent a user from approving an operation that they are prohibited from approving under the applicable policy.

For example, an agent may create and update a pull request, but a designated human reviewer retains the merge authority.

## 14. IAM Integration with the Agent Harness

IAM must integrate with every major platform component.

| Component | IAM responsibility |
|---|---|
| Frontend | Authenticate users and present authorized capabilities. |
| API Gateway | Validate access tokens and establish security context. |
| Control Plane | Enforce tenant, role, and resource authorization. |
| Agent Registry | Control who can register and modify agents. |
| Agent Runtime | Execute using an authorized agent identity and trusted context. |
| Workflow Engine | Preserve execution identity and enforce workflow permissions. |
| Tool Gateway | Authorize each tool operation. |
| Integration Layer | Resolve and enforce connector access identities. |
| LLM Gateway | Authenticate workloads and enforce provider/model access policies. |
| Evaluation Service | Isolate evaluation identities, datasets, and execution resources. |
| Observability | Restrict trace, metric, and audit access. |
| FinOps | Enforce tenant and project access to usage and cost records. |

IAM is not implemented as a single login module. It is a platform-wide capability with consistent enforcement.

## 15. Authorization Flow for Tool Execution

Every agent tool call must pass through a controlled authorization path.

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant TG as Tool Gateway
    participant PDP as Policy Decision Point
    participant AP as Approval Service
    participant IL as Integration Layer
    participant ES as Enterprise System
    participant AUD as Audit Service

    A->>TG: Request tool operation
    TG->>TG: Validate tool and arguments
    TG->>PDP: Evaluate identity, tenant, resource and action
    PDP-->>TG: Authorization decision

    alt Denied
        TG->>AUD: Record denied operation
        TG-->>A: Reject operation
    else Approval required
        TG->>AP: Request human approval
        AP-->>TG: Approval decision
        alt Approved
            TG->>IL: Execute authorized operation
            IL->>ES: Access enterprise resource
            ES-->>IL: Operation result
            IL-->>TG: Normalized result
            TG->>AUD: Record operation and approval
            TG-->>A: Return result
        else Rejected or expired
            TG->>AUD: Record rejected approval
            TG-->>A: Reject operation
        end
    else Permitted
        TG->>IL: Execute authorized operation
        IL->>ES: Access enterprise resource
        ES-->>IL: Operation result
        IL-->>TG: Normalized result
        TG->>AUD: Record operation
        TG-->>A: Return result
    end
```

The sequence is conceptual. The exact location of approval enforcement may vary by operation, but the protected operation must not execute before the required authorization and approval checks have succeeded.

## 16. Credentials and Secrets Management

Credentials must be managed independently from agent definitions and application source code.

Recommended approach:

- Use an enterprise secrets manager or cloud-native vault.
- Store connector credentials centrally.
- Use short-lived credentials where supported.
- Restrict secret retrieval to authorized Integration Layer workloads.
- Apply encryption in transit and at rest.
- Rotate credentials according to enterprise policy.
- Audit credential access.
- Never expose raw credentials to agent prompts, tool responses, logs, or frontend clients.
- Prevent credentials from being included in execution artifacts.

Agent definitions may reference an approved connector or capability, but must never contain secret values.

Example:

```yaml
tools:
  - name: github.repository.read
    connector: github
    authorization:
      mode: delegated_or_service_identity
```

This is a logical tool configuration. Credential resolution and authorization remain responsibilities of the Integration Layer.

## 17. IAM Audit and Security Monitoring

IAM-related events must be auditable.

Important event categories include:

- Authentication success and failure.
- Token validation failure.
- User provisioning and deactivation.
- Role assignment and removal.
- Agent registration and suspension.
- Workload identity creation and revocation.
- Connector credential access.
- Authorization permit and deny decisions.
- Approval requests and decisions.
- Privilege elevation.
- Policy modifications.
- Cross-tenant access attempts.
- Revocation events.

An audit event should capture:

- Event ID.
- Timestamp.
- Tenant ID, where applicable.
- Actor identity and identity type.
- Workload identity.
- Agent identity.
- Action.
- Resource.
- Authorization decision.
- Policy identifier and version.
- Correlation ID.
- Execution ID.
- Outcome.
- Reason code.

Audit records must be protected against unauthorized modification and deletion.

Sensitive credentials, access tokens, and unnecessary personal information must never be recorded in audit events.

## 18. Security Failure Handling

The platform must define explicit behavior for IAM failures.

| Failure | Expected behavior |
|---|---|
| Invalid or expired access token | Reject request and require re-authentication. |
| Invalid token issuer or audience | Reject request. |
| Missing tenant context | Reject tenant-scoped operation. |
| Authorization denied | Reject operation and audit the decision. |
| Authorization service unavailable | Fail closed for protected operations. |
| Connector credential expired | Stop the operation and initiate controlled credential recovery. |
| User access revoked | Prevent further authorized operations. |
| Agent identity suspended | Prevent new execution and block sensitive operations in active executions. |
| Workload identity invalid | Reject service request. |
| Approval expired | Reject protected operation. |
| Tenant mismatch | Reject request and generate a security event. |

The system should distinguish authentication failures, authorization failures, policy-service failures, and connector authentication failures for monitoring and incident response.

## 19. Recommended Backend Components

Suggested logical package structure:

```text
iam/
├── domain/
│   ├── identity.py
│   ├── identity_type.py
│   ├── principal.py
│   ├── role.py
│   ├── permission.py
│   ├── tenant.py
│   └── security_context.py
│
├── authentication/
│   ├── oidc_provider.py
│   ├── token_validator.py
│   ├── authentication_service.py
│   └── workload_authentication.py
│
├── authorization/
│   ├── authorization_service.py
│   ├── authorization_request.py
│   ├── authorization_decision.py
│   ├── rbac.py
│   ├── abac.py
│   └── resource_authorizer.py
│
├── identity/
│   ├── human_identity_service.py
│   ├── agent_identity_service.py
│   ├── workload_identity_service.py
│   └── connector_identity_service.py
│
├── context/
│   ├── execution_context.py
│   ├── context_propagation.py
│   └── context_validator.py
│
├── tenancy/
│   ├── tenant_context.py
│   ├── tenant_resolver.py
│   └── tenant_access_guard.py
│
├── delegation/
│   ├── delegation_service.py
│   ├── delegated_access.py
│   └── service_identity_access.py
│
├── lifecycle/
│   ├── identity_lifecycle.py
│   ├── access_revocation.py
│   └── access_review.py
│
└── audit/
    ├── iam_audit_service.py
    └── iam_event.py
```

This is a logical organization. Implementation may be split across existing platform modules, especially where authorization is enforced by the API, Tool Gateway, and Integration Layer.

## 20. API Capabilities

The Control Plane should expose controlled IAM management APIs.

Illustrative endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/iam/me` | Retrieve current authenticated identity and authorized context. |
| GET | `/api/v1/tenants/{tenant_id}/members` | List tenant members. |
| POST | `/api/v1/tenants/{tenant_id}/members` | Provision or invite a tenant member. |
| PATCH | `/api/v1/tenants/{tenant_id}/members/{user_id}/roles` | Update tenant roles. |
| GET | `/api/v1/agents/{agent_id}/permissions` | Retrieve agent permissions. |
| PUT | `/api/v1/agents/{agent_id}/permissions` | Update agent permissions. |
| GET | `/api/v1/iam/audit-events` | Retrieve authorized IAM audit events. |
| POST | `/api/v1/iam/identities/{identity_id}/revoke` | Revoke an identity or access grant. |

These endpoints are illustrative. API design must include resource ownership, tenant scope, permission checks, pagination, validation, and audit behavior.

The platform should not expose arbitrary token issuance or unrestricted credential retrieval endpoints.

## 21. IAM Data Model

The logical data model should support the following entities:

| Entity | Purpose |
|---|---|
| Identity | Represents a human, agent, workload, or connector identity. |
| Tenant | Represents the security and administrative boundary. |
| Tenant Membership | Associates a human identity with a tenant. |
| Role | Defines a named set of permissions. |
| Permission | Defines an allowed operation on a resource type. |
| Role Assignment | Assigns a role to an identity within a scope. |
| Agent Permission | Defines the capabilities assigned to an agent. |
| Delegation Grant | Records approved delegated access. |
| Policy | Stores authorization policy metadata and versions. |
| Approval | Stores human authorization decisions. |
| Identity Revocation | Records revoked identities or access grants. |
| IAM Audit Event | Records identity and authorization activities. |

Credentials should be stored in the enterprise secrets manager rather than in the IAM relational tables. The database may store references and metadata needed to resolve credentials securely.

## 22. Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| IAM-001 | The platform must support OIDC-based human authentication. | Must |
| IAM-002 | The platform must validate access-token signatures, issuer, audience, and validity. | Must |
| IAM-003 | The platform must distinguish human, agent, workload, and connector identities. | Must |
| IAM-004 | Every protected operation must be authorized before execution. | Must |
| IAM-005 | Authorization must support RBAC and contextual ABAC rules. | Must |
| IAM-006 | Tenant context must be derived from trusted authentication and authorization data. | Must |
| IAM-007 | Tenant-owned resources must be isolated across tenants. | Must |
| IAM-008 | Agent permissions must be explicitly assigned and independently enforced. | Must |
| IAM-009 | Agents must not automatically inherit initiating-user permissions. | Must |
| IAM-010 | Connector credentials must be isolated from agent runtime environments. | Must |
| IAM-011 | The platform must support workload authentication for service-to-service communication. | Must |
| IAM-012 | The platform must support delegated user access and service identity access where appropriate. | Must |
| IAM-013 | The platform must support identity and permission revocation. | Must |
| IAM-014 | Sensitive operations must support human approval policies. | Must |
| IAM-015 | IAM events and authorization decisions must be auditable. | Must |
| IAM-016 | Privileged operations must support additional security controls. | Must |
| IAM-017 | The platform must enforce least-privilege access and default-deny behavior. | Must |
| IAM-018 | Long-running executions must revalidate authorization before sensitive operations. | Must |
| IAM-019 | The platform must support periodic access reviews. | Should |
| IAM-020 | The platform should support enterprise identity provisioning and federation. | Should |

## 23. IAM Security Test Scenarios

The following scenarios must be included in the security test strategy.

| ID | Scenario | Expected result |
|---|---|---|
| IAM-T01 | Request with an expired access token. | Request rejected. |
| IAM-T02 | Request with an invalid token signature. | Request rejected. |
| IAM-T03 | Token issued by an untrusted issuer. | Request rejected. |
| IAM-T04 | User attempts to access another tenant's resource. | Access denied. |
| IAM-T05 | Agent attempts an unauthorized tool operation. | Operation denied. |
| IAM-T06 | Agent attempts to use another agent's identity. | Operation denied. |
| IAM-T07 | Agent attempts to retrieve connector credentials. | Operation denied. |
| IAM-T08 | Worker processes a message with an invalid tenant context. | Message rejected and audited. |
| IAM-T09 | User permission is revoked during a workflow. | Subsequent protected operations denied. |
| IAM-T10 | Connector credential expires during execution. | Operation fails securely. |
| IAM-T11 | Approval is used after expiration. | Operation denied. |
| IAM-T12 | Approved resource changes before execution. | Approval revalidated or invalidated. |
| IAM-T13 | Authorization service is unavailable. | Protected operation fails closed. |
| IAM-T14 | User attempts a privileged operation without required MFA or role. | Operation denied. |
| IAM-T15 | Tenant administrator attempts to access another tenant. | Access denied. |
| IAM-T16 | Agent attempts to modify its own permissions. | Operation denied. |
| IAM-T17 | Service identity attempts to access an unauthorized connector. | Operation denied. |
| IAM-T18 | Audit user attempts to modify audit records. | Operation denied. |

Tests must cover API, database, worker, tool gateway, integration, and administrative paths. Tenant isolation must be tested under concurrent execution and background processing as well as normal API requests.

## 24. Implementation Roadmap

IAM should be delivered incrementally without weakening the target security architecture.

### Phase 1 — Authentication Foundation

- Integrate an OIDC provider.
- Implement access-token validation.
- Establish trusted user identity context.
- Implement tenant membership.
- Protect platform APIs.

### Phase 2 — Authorization Foundation

- Define permission and role models.
- Implement RBAC.
- Introduce ABAC for resource and tenant conditions.
- Add centralized authorization interfaces.
- Enforce authorization at API and service boundaries.

### Phase 3 — Agent and Workload Identity

- Register agent identities.
- Establish workload authentication.
- Introduce trusted execution context.
- Propagate identity through asynchronous workflows.
- Enforce agent-specific permissions.

### Phase 4 — Enterprise Connector Identity

- Integrate the secrets manager.
- Implement connector identity management.
- Support delegated and service identity access.
- Enforce connector-level authorization.
- Audit credential usage.

### Phase 5 — Advanced IAM Governance

- Implement access reviews.
- Introduce privileged access workflows.
- Add advanced revocation controls.
- Integrate approval and separation-of-duties policies.
- Expand security monitoring and reporting.

## 25. Open Architecture Decisions

The following decisions must be validated before implementation:

| ID | Decision | Options / Considerations |
|---|---|---|
| IAM-ADR-001 | Identity provider | Customer enterprise IdP, Keycloak, or managed cloud IdP. |
| IAM-ADR-002 | Authorization engine | Custom policy service, Open Policy Agent, or another policy engine. |
| IAM-ADR-003 | Token strategy | Direct OIDC validation or a backend-for-frontend architecture. |
| IAM-ADR-004 | Workload identity | Cloud-native federation, Kubernetes workload identity, or mTLS. |
| IAM-ADR-005 | Tenant isolation | Shared database with RLS, schema isolation, or database-per-tenant for specific requirements. |
| IAM-ADR-006 | Delegated access | Provider-specific OAuth delegation and token exchange capabilities. |
| IAM-ADR-007 | Secrets management | Customer-managed vault or cloud-native secrets manager. |
| IAM-ADR-008 | Provisioning | OIDC claims, SCIM, or controlled administrative provisioning. |

These decisions depend on the target deployment environment, customer identity infrastructure, compliance requirements, and operational constraints.

## 26. Architecture Validation Criteria

The IAM architecture is considered ready for implementation when:

- Human authentication is based on a trusted identity provider.
- Token validation is implemented consistently.
- All four identity types are represented in the platform model.
- Authorization is independent of agent instructions.
- Tenant context cannot be arbitrarily supplied or modified by callers.
- Tenant isolation is enforced beyond the frontend.
- Agent and workload identities are independently authenticated.
- Connector credentials are isolated in a controlled secrets-management boundary.
- Every sensitive tool operation passes through authorization enforcement.
- Long-running workflows support authorization revalidation.
- Revocation and approval behavior are defined.
- IAM security events are auditable.
- Cross-tenant and privilege-escalation tests are included in the delivery pipeline.

## 27. Key Architectural Decisions

The following decisions are fundamental to the platform:

1. Human authentication is delegated to an enterprise-compatible OIDC provider.
2. Human, agent, workload, and connector identities remain distinct.
3. Authorization combines RBAC, ABAC, and policy-based enforcement.
4. Tenant context is established by trusted platform components.
5. Agents do not inherit unrestricted human permissions.
6. Workloads authenticate independently.
7. Enterprise credentials are managed by the Integration Layer and secrets manager.
8. Every protected operation is authorized at its enforcement boundary.
9. Sensitive operations may require explicit human approval.
10. IAM decisions and lifecycle events are auditable.

**The central security rule is that an agent's instructions do not define its authority. Its registered identity, explicitly granted capabilities, trusted execution context, and platform-enforced authorization policies define what it can do.**
