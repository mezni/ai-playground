# INT-004 — Enterprise Identity Federation, Credential Brokerage & Secrets Management Specification

**Document ID:** INT-004  
**Domain:** Enterprise Integration Layer  
**Status:** Proposed — Engineering Baseline  
**Version:** 1.0  
**Audience:** Platform architects, IAM engineers, security engineers, integration engineers, infrastructure engineers  
**Parent documents:**
- INT-001 — Client Integration Readiness & Onboarding Framework
- INT-002 — Enterprise Integration Layer Architecture & Connector Framework Specification
- INT-003 — Connector Development Standards & Reference Implementation Specification

---

## 1. Purpose

This document defines the identity federation, credential brokerage, and secrets management architecture for Agent Harness.

Agent Harness integrates with enterprise environments containing multiple identity providers, applications, APIs, databases, cloud platforms, and security boundaries.

These integrations require secure authentication without exposing credentials to agents, workflows, LLM providers, or unauthorized platform components.

The architecture must support:

- Enterprise identity federation.
- Human user authentication and identity propagation.
- Agent and workload identities.
- Connector-specific identities.
- Delegated access to enterprise resources.
- Credential acquisition and exchange.
- Centralized credential storage and retrieval.
- Short-lived credentials and token rotation.
- Tenant and environment isolation.
- Credential revocation.
- Comprehensive auditability.

The objective is to establish a consistent identity and credential model across all enterprise integrations.

## 2. Scope

### 2.1 In scope

- Identity domains and trust relationships.
- Enterprise identity federation.
- OIDC and OAuth 2.0 integration.
- Human and workload authentication.
- Agent identity management.
- Connector identity management.
- Delegated authorization.
- Credential brokerage.
- Secrets management.
- Token exchange and refresh.
- Credential rotation and revocation.
- Identity lifecycle management.
- Tenant isolation.
- Audit and monitoring.
- API contracts and backend modules.
- Security requirements and implementation roadmap.

### 2.2 Out of scope

- Building a proprietary identity provider.
- Replacing the client's enterprise IAM solution.
- Implementing a general-purpose enterprise directory.
- Defining the complete platform authorization policy language.
- Managing end-user passwords.
- Granting agents unrestricted enterprise access.

Agent Harness integrates with existing identity systems and provides a controlled execution identity layer.

## 3. Identity architecture principles

| Principle | Required behavior |
|---|---|
| Federated identity | Use approved enterprise identity providers. |
| Identity separation | Distinguish humans, agents, workloads, and connectors. |
| Least privilege | Grant only the permissions needed for an operation. |
| No agent credentials | Agents never receive access tokens, passwords, or secrets. |
| Delegation control | Delegated access must be explicit, scoped, and auditable. |
| Short-lived credentials | Prefer short-lived access tokens and temporary credentials. |
| Centralized brokerage | Credential acquisition is controlled by the Credential Broker. |
| Tenant isolation | Credentials and identity bindings are tenant-scoped. |
| Environment isolation | Credentials cannot be reused across environments without explicit approval. |
| Revocability | Access must be revocable independently of agent definitions. |
| Auditability | Identity and credential operations must be traceable. |
| Fail closed | Unavailable identity or authorization services must not result in unauthorized access. |

**Core rule:** Authentication establishes identity. Authorization determines permitted actions. Credential brokerage provides the technical means to perform approved operations. These are separate responsibilities.

## 4. Identity domains

Agent Harness must maintain four distinct identity domains.

### 4.1 Human identity

Represents a person interacting with Agent Harness.

Examples:

- Platform administrator.
- Tenant administrator.
- Project owner.
- Developer.
- Security reviewer.
- Human approver.

Human identity is normally established through enterprise federation using OIDC.

Attributes may include:

- Subject identifier.
- Identity provider.
- Tenant membership.
- User roles.
- Group membership.
- Authentication assurance information.
- Account status.

The platform must use stable identity-provider subject identifiers rather than relying exclusively on email addresses.

### 4.2 Agent identity

Represents an individual registered agent.

Examples:

- Software Developer Agent.
- Code Review Agent.
- Data Analyst Agent.
- Architecture Assessment Agent.

Each agent must have a unique platform identity.

An agent identity is not a human account and must not inherit unrestricted permissions from the user who created it.

Agent identity attributes include:

- Agent ID.
- Tenant ID.
- Agent definition ID.
- Agent definition version.
- Approved capabilities.
- Environment.
- Lifecycle status.
- Owner or responsible team.
- Associated policy references.

An agent identity determines which capabilities it may request. It does not independently authorize external operations.

### 4.3 Platform workload identity

Represents a running Agent Harness service or workload.

Examples:

- API service.
- Workflow worker.
- Agent execution worker.
- Integration worker.
- Credential Broker.
- Observability service.

Workload identities authenticate services to other platform or enterprise services.

Preferred mechanisms include:

- Kubernetes workload identity.
- Cloud-native managed identity.
- Workload identity federation.
- SPIFFE/SPIRE where justified.
- Mutual TLS for appropriate service-to-service communication.

Long-lived static service credentials should be avoided.

### 4.4 Connector identity

Represents the identity used by a connector when accessing an external enterprise system.

Examples:

- GitHub application installation identity.
- Jira integration service account.
- Cloud managed identity.
- Database service principal.
- Microsoft Graph application identity.

Connector identities must be explicitly registered, scoped, and associated with tenant and environment bindings.

A connector identity does not automatically represent the human who initiated the execution.

## 5. Identity relationship model

An execution may involve several identities simultaneously.

Example:

A developer asks Agent Harness to review a pull request.

| Identity | Role |
|---|---|
| Human user | Initiates the workflow |
| Agent identity | Performs the code review |
| Platform workload identity | Executes the workflow |
| Connector identity | Reads repository and pull request data |
| Enterprise identity provider | Establishes and validates identity |

The authorization decision must consider the relevant identities and their relationships.

A valid human session does not automatically grant an agent access to every enterprise resource.

An authorized agent does not automatically grant the workflow worker permission to perform every operation.

A connector credential must not be used outside its approved tenant, environment, and capability scope.

## 6. High-level architecture

```mermaid
flowchart TD
    U[Human User] --> IDP[Enterprise Identity Provider]
    IDP --> AUTH[Identity Federation Service]
    AUTH --> IAM[Platform IAM]

    IAM --> AC[Agent Context]
    AC --> RT[Agent Runtime]
    RT --> TG[Tool Execution Gateway]

    TG --> PDP[Policy Decision Point]
    PDP -->|Authorized| CB[Credential Broker]

    CB --> SM[Secrets Manager]
    CB --> EX[Token Exchange / Delegation]

    EX --> EIDP[Enterprise Identity Provider]
    SM --> CB

    CB --> CR[Connector Runtime]
    CR --> ES[Enterprise Systems]

    TG --> AUD[Audit Service]
    CB --> AUD
    IAM --> AUD
```

### 6.1 Architectural responsibilities

| Component | Responsibility |
|---|---|
| Identity Federation Service | Validates federated identity and establishes platform sessions. |
| Platform IAM | Manages users, roles, agent identities, and workload identities. |
| Policy Decision Point | Determines whether an operation is authorized. |
| Credential Broker | Resolves approved credential requests and performs supported token exchanges. |
| Secrets Manager | Securely stores and retrieves protected secrets. |
| Connector Runtime | Executes operations using credentials provided through approved interfaces. |
| Audit Service | Records identity, delegation, credential, and access events. |

The Credential Broker must not independently approve business operations. It must enforce the authorization result and credential constraints supplied by the platform.

## 7. Enterprise identity federation

### 7.1 Supported federation standards

The initial architecture should support:

| Standard | Purpose |
|---|---|
| OpenID Connect (OIDC) | Human authentication and identity federation |
| OAuth 2.0 | Delegated and application authorization |
| OAuth 2.0 Token Exchange | Controlled exchange of security tokens where supported |
| SAML 2.0 | Enterprise federation where required |
| SCIM 2.0 | User and group provisioning where required |
| Mutual TLS | Service-to-service authentication |
| Workload identity federation | Cloud and infrastructure workload authentication |

Not every enterprise provider supports every capability. Integration profiles must be validated during client onboarding.

### 7.2 OIDC authentication flow

The recommended human authentication flow is Authorization Code with PKCE.

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Harness as Agent Harness
    participant IdP as Enterprise IdP

    User->>Browser: Open Agent Harness
    Browser->>Harness: Request login
    Harness->>Browser: Redirect to IdP
    Browser->>IdP: Authorization request + PKCE
    User->>IdP: Authenticate
    IdP->>Browser: Authorization code
    Browser->>Harness: Callback with code
    Harness->>IdP: Exchange code
    IdP->>Harness: ID token + access token
    Harness->>Harness: Validate issuer, audience, signature, nonce
    Harness->>Harness: Establish platform session
    Harness->>Browser: Secure session
```

Requirements:

- Validate token signature using trusted issuer keys.
- Validate issuer and audience.
- Validate expiration and relevant time claims.
- Validate nonce and state.
- Validate PKCE.
- Apply tenant membership and account status checks.
- Support key rotation and JWKS refresh.
- Prevent token replay where applicable.
- Avoid storing unnecessary identity-provider tokens.

The platform should use secure, HTTP-only, appropriately configured session cookies for browser sessions where this session model is adopted.

Access and refresh tokens must never be stored in browser local storage as a default authentication design.

### 7.3 Tenant identity mapping

A federated identity must be mapped to an internal tenant membership.

Mapping should consider:

- Identity provider issuer.
- Stable subject identifier.
- Enterprise tenant or directory identifier.
- Approved group or role mapping.
- Provisioning status.

Email domain matching alone is not sufficient for tenant authorization.

A user may belong to multiple tenants. The active tenant must be selected and validated through the platform IAM layer.

## 8. Agent identity lifecycle

### 8.1 Identity creation

An agent identity is created when an approved agent definition is registered or activated.

The platform must associate the identity with:

- Tenant.
- Agent definition.
- Version.
- Environment.
- Approved capability set.
- Owner.
- Applicable policies.

Agent identity creation must be an administrative platform operation, not an autonomous action performed by another agent.

### 8.2 Identity lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> ACTIVE
    PENDING --> REJECTED
    ACTIVE --> SUSPENDED
    SUSPENDED --> ACTIVE
    ACTIVE --> REVOKED
    SUSPENDED --> REVOKED
    REJECTED --> [*]
    REVOKED --> [*]
```

### 8.3 Lifecycle controls

- Agent identities must be unique.
- Agent permissions must be reviewed when definitions change.
- Capability changes require policy evaluation.
- Suspended agents cannot initiate new protected operations.
- Revoked identities cannot be reactivated without an approved lifecycle process.
- Existing executions must be evaluated against revocation policy.
- Agent identity changes must be audited.

An agent definition version change must not silently inherit additional privileges.

## 9. Workload identity

### 9.1 Requirements

Every platform service that accesses protected resources must authenticate using an explicit workload identity.

Workload identity must be:

- Unique to the service or workload class.
- Scoped to required resources.
- Environment-specific.
- Rotatable or renewable.
- Independently revocable.
- Auditable.

### 9.2 Preferred approaches

| Deployment environment | Preferred approach |
|---|---|
| AWS | IAM roles and workload identity federation |
| Microsoft Azure | Managed identities or workload identity federation |
| Google Cloud | Workload Identity Federation |
| Kubernetes | Cloud workload identity or SPIFFE-based identity where appropriate |
| On-premises | Certificate-based workload identity or approved identity infrastructure |

The architecture must use a provider abstraction so the core Credential Broker does not depend directly on one cloud vendor.

### 9.3 Service-to-service access

Internal services must authenticate and authorize each other.

Network location alone is not sufficient proof of identity.

Use mutual TLS or an approved workload identity mechanism for sensitive service-to-service communication.

Service authorization must be based on explicit service identity and operation scope.

## 10. Credential Broker architecture

### 10.1 Purpose

The Credential Broker is the only approved platform component responsible for resolving credentials for connector execution.

It provides a controlled interface between:

- Execution context.
- Authorization decisions.
- Connector registration.
- Enterprise identity providers.
- Secrets managers.
- External enterprise systems.

It must not expose raw credentials to agents or LLM providers.

### 10.2 Responsibilities

- Validate credential requests.
- Validate connector and tenant bindings.
- Resolve the approved credential reference.
- Obtain or exchange credentials using supported mechanisms.
- Enforce scope and environment restrictions.
- Handle expiration and refresh.
- Apply credential caching rules.
- Support rotation and revocation.
- Record credential access events.
- Return credentials only to approved execution components.

### 10.3 Credential request

A credential request should include:

- Tenant ID.
- Execution ID.
- Connector ID and version.
- Capability ID and version.
- Environment.
- Workload identity.
- Agent identity.
- User identity where relevant.
- Authorization decision reference.
- Required scope.
- Credential binding reference.

The request must not allow an agent to specify an arbitrary secrets-manager path or credential identifier.

### 10.4 Credential resolution flow

```mermaid
sequenceDiagram
    participant Agent
    participant Gateway as Tool Execution Gateway
    participant PDP as Policy Engine
    participant Broker as Credential Broker
    participant Vault as Secrets Manager
    participant Connector

    Agent->>Gateway: Request capability
    Gateway->>Gateway: Validate execution context
    Gateway->>PDP: Authorize operation
    PDP-->>Gateway: Permit + constraints

    Gateway->>Broker: Request approved credential
    Broker->>Broker: Validate tenant and connector binding
    Broker->>Vault: Resolve credential reference
    Vault-->>Broker: Credential material

    Broker->>Broker: Validate scope and expiration
    Broker-->>Connector: Scoped credential
    Connector->>Connector: Execute approved operation
    Connector-->>Gateway: Operation result

    Gateway->>Gateway: Record audit and telemetry
    Gateway-->>Agent: Sanitized result
```

### 10.5 Credential access restrictions

- Only approved connector execution components may receive connector credentials.
- Agent runtime must not receive raw secrets.
- Credential values must not appear in agent context.
- Credential values must not be included in tool arguments.
- Credential values must not be included in LLM prompts.
- Credential values must not be persisted in execution checkpoints.
- Credential values must not be written to application logs.
- Credential values must not be exposed through administrative APIs.

## 11. Credential types and authentication strategies

Different enterprise systems require different authentication methods.

| Credential type | Typical use | Preferred handling |
|---|---|---|
| OAuth access token | API access | Short-lived, scoped token |
| OAuth refresh token | Renew access | Protected server-side storage |
| Client secret | OAuth client authentication | Secrets Manager |
| API key | Legacy API integration | Restricted secret reference |
| Private key | Client assertion or signing | Managed key service |
| X.509 certificate | Mutual TLS | Certificate manager |
| Cloud temporary credentials | Cloud API access | Workload identity federation |
| Database credentials | Database connection | Dedicated least-privilege identity |
| Service account | Legacy enterprise integration | Restricted, monitored account |

Static API keys and long-lived passwords should be used only when stronger authentication options are unavailable and an approved risk exception exists.

## 12. Delegated access

### 12.1 Purpose

Some integrations require operations to execute under the permissions of the human user who initiated the workflow.

This is delegated access.

Example:

A user requests an agent to retrieve files from a SharePoint site. The agent must access only files the initiating user is authorized to access, subject to the platform's policies.

### 12.2 Delegation models

| Model | Description | Suitable scenarios |
|---|---|---|
| User-delegated access | External operation uses delegated user permissions | User-specific data access |
| Application identity | Connector uses a dedicated application identity | System-to-system operations |
| Workload identity | Platform workload authenticates directly | Cloud-native service access |
| Hybrid | Platform identity plus user delegation or resource constraints | Enterprise workflows with mixed access |

The model must be selected per connector and capability.

### 12.3 Delegation requirements

- Delegation must be explicitly configured.
- The external provider must support the required delegation flow.
- Requested scopes must be minimal.
- Delegation must not exceed the initiating user's authorized access.
- Delegation must be tenant-bound.
- Token exchange must validate the intended audience and target service.
- Delegation must have expiration and revocation behavior.
- Delegation must be recorded in audit events.

A connector must never silently substitute an application identity when user-delegated access fails if that substitution could increase data access.

### 12.4 Delegated execution flow

```mermaid
sequenceDiagram
    actor User
    participant Harness
    participant PDP as Policy Engine
    participant Broker as Credential Broker
    participant IdP as Enterprise IdP
    participant Connector
    participant API as Enterprise API

    User->>Harness: Initiate execution
    Harness->>Harness: Establish trusted user context
    Harness->>PDP: Evaluate requested operation
    PDP-->>Harness: Permit with delegation constraints
    Harness->>Broker: Request delegated credential
    Broker->>IdP: Exchange approved token
    IdP-->>Broker: Scoped delegated token
    Broker->>Connector: Provide token
    Connector->>API: Execute operation
    API-->>Connector: Authorized result
    Connector-->>Harness: Sanitized result
    Harness-->>User: Execution outcome
```

### 12.5 On-behalf-of and token exchange

Where supported by the identity provider, use a standardized token exchange or on-behalf-of mechanism.

Do not assume that an access token issued for Agent Harness is automatically valid for an external API.

The audience, scope, issuer, and token-exchange trust relationship must be explicitly configured.

## 13. Secrets management

### 13.1 Architecture

Agent Harness must integrate with an enterprise-grade secrets manager through a provider abstraction.

Potential implementations include:

- HashiCorp Vault.
- AWS Secrets Manager.
- Azure Key Vault.
- Google Secret Manager.
- Approved customer-managed secrets infrastructure.

The platform must not require one specific vendor.

### 13.2 Secrets management requirements

- Encrypt secrets at rest.
- Encrypt secrets in transit.
- Restrict secret access by workload identity.
- Enforce tenant and environment boundaries.
- Support secret versioning.
- Support rotation.
- Support revocation.
- Maintain access audit records.
- Avoid unnecessary secret duplication.
- Prevent secret values from entering logs, traces, artifacts, and checkpoints.
- Use managed encryption keys where available.
- Define backup and recovery controls.

### 13.3 Secret references

Connector configuration should store references rather than secret values.

Example:

```yaml
connector_binding:
  connector_id: github
  tenant_id: tenant-001
  environment: production

  authentication:
    type: oauth_client
    credential_reference: vault://tenant-001/github/production

  allowed_capabilities:
    - github.repository.read
    - github.pull_request.read
```

The example illustrates a logical reference. The actual URI format must be defined by the configured secrets-manager provider.

The credential reference must be validated against the tenant's approved secret namespace. An agent must never be allowed to construct or override this reference.

### 13.4 Secret rotation

Rotation must support:

1. New secret or credential creation.
2. Validation of the new credential.
3. Controlled activation.
4. Transition from old to new credential.
5. Revocation of the old credential.
6. Audit event creation.
7. Failure recovery.

For systems supporting overlapping credentials, use a controlled overlap period. Where overlap is not supported, define a maintenance and recovery procedure.

### 13.5 Credential caching

Caching may be used to reduce unnecessary credential acquisition.

Requirements:

- Cache keys must include tenant, connector, environment, identity, and relevant scope.
- Tokens must expire from cache no later than their actual expiration.
- Revocation and policy changes must invalidate affected cached credentials.
- Credentials must never be shared across tenants.
- Cache access must be protected.
- Cached credentials must not be persisted in ordinary application caches or execution state.

Credential caching must not bypass current authorization checks.

## 14. Credential lifecycle and revocation

Credential lifecycle events include:

- Creation.
- Registration.
- Validation.
- Activation.
- Renewal.
- Rotation.
- Suspension.
- Revocation.
- Expiration.
- Retirement.

### 14.1 Revocation scenarios

The platform must support revocation when:

- A user leaves the organization.
- An agent is suspended.
- A connector is disabled.
- A credential is compromised.
- A tenant is suspended.
- A workload identity is compromised.
- A security policy changes.
- A client requests removal of an integration.

### 14.2 Revocation behavior

Revocation must address:

- New execution requests.
- Running executions.
- Cached credentials.
- Refresh tokens.
- Delegated sessions.
- Connector bindings.
- Workload credentials.

The platform must define whether running operations are cancelled, allowed to finish, or placed into a controlled state based on operation risk.

For high-risk operations, revoked authorization must prevent subsequent protected side effects.

Token revocation at an identity provider may not invalidate already-issued self-contained access tokens immediately. Token lifetime, introspection, revocation events, and resource-server behavior must be considered when defining the effective revocation window.

## 15. Tenant and environment isolation

Credential isolation is a mandatory multi-tenancy control.

### 15.1 Tenant isolation

Every credential binding must be associated with exactly one tenant unless an explicitly approved shared-service model exists.

A tenant must not be able to:

- Read another tenant's credential metadata.
- Resolve another tenant's secret reference.
- Reuse another tenant's access token.
- Modify another tenant's connector identity.
- Access another tenant's delegated session.
- Trigger credential rotation for another tenant.

### 15.2 Environment isolation

Credentials must be independently configured for development, staging, and production.

A production execution must not use development credentials.

A staging connector must not automatically resolve production secrets.

### 15.3 Isolation model

```mermaid
flowchart TD
    A[Credential Broker] --> B[Tenant Validation]
    B --> C[Environment Validation]
    C --> D[Connector Binding Validation]
    D --> E[Identity and Scope Validation]
    E --> F[Secret Namespace Resolution]

    F --> G[Approved Credential]
    F --> H[Access Denied]

    subgraph Tenant_A
        I[Development Secrets]
        J[Staging Secrets]
        K[Production Secrets]
    end

    G --> I
    G --> J
    G --> K
```

The diagram represents logical isolation. Production deployments must enforce isolation using the actual capabilities of the selected secrets manager, IAM provider, and runtime infrastructure.

## 16. Authorization integration

Identity and credential management must integrate with the Guardrails and Governance architecture.

### 16.1 Authorization inputs

Authorization decisions should consider:

- Tenant.
- Human user.
- Agent identity.
- Agent definition version.
- Workload identity.
- Connector identity.
- Capability.
- Resource.
- Environment.
- Data classification.
- Operation risk.
- Approval status.
- Current policy version.

### 16.2 Policy enforcement

The Tool Execution Gateway is the primary policy enforcement point for connector execution.

The Credential Broker must independently validate that the credential request matches the authorized operation and its constraints.

This creates defense in depth without duplicating business authorization responsibilities.

### 16.3 Approval and delegation

High-risk operations may require human approval.

Approval must bind to:

- Tenant.
- Initiating user.
- Agent identity.
- Connector.
- Capability.
- Resource.
- Requested operation.
- Relevant resource or artifact version.
- Expiration.
- Approval decision.

A changed operation or resource version must trigger a fresh authorization or approval evaluation where the original approval no longer applies.

## 17. API contracts

The following are logical platform API contracts. They are not necessarily public REST endpoints; internal service interfaces may be preferable.

### 17.1 Identity federation

```text
GET    /identity/providers
POST   /identity/providers
PUT    /identity/providers/{provider_id}
DELETE /identity/providers/{provider_id}

GET    /identity/users/me
GET    /identity/tenants/{tenant_id}/members
```

### 17.2 Agent identities

```text
POST   /identities/agents
GET    /identities/agents/{agent_id}
PATCH  /identities/agents/{agent_id}
POST   /identities/agents/{agent_id}/suspend
POST   /identities/agents/{agent_id}/revoke
```

### 17.3 Connector credential bindings

```text
POST   /integrations/credential-bindings
GET    /integrations/credential-bindings
GET    /integrations/credential-bindings/{binding_id}
POST   /integrations/credential-bindings/{binding_id}/validate
POST   /integrations/credential-bindings/{binding_id}/rotate
POST   /integrations/credential-bindings/{binding_id}/revoke
```

These administrative APIs must be protected by appropriate tenant administration permissions.

### 17.4 Internal Credential Broker interface

```python
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class CredentialRequest:
    tenant_id: str
    environment: str
    connector_id: str
    capability_id: str
    execution_id: str
    authorization_decision_id: str
    credential_binding_id: str
    requested_scopes: tuple[str, ...]


@dataclass(frozen=True)
class CredentialLease:
    credential_type: str
    expires_at: str
    credential_reference: str
    lease_id: str


class CredentialBroker(Protocol):

    async def acquire(
        self,
        request: CredentialRequest,
    ) -> CredentialLease:
        ...

    async def renew(
        self,
        lease_id: str,
    ) -> CredentialLease:
        ...

    async def revoke(
        self,
        lease_id: str,
    ) -> None:
        ...
```

The interface intentionally returns a credential lease rather than raw credential material.

The connector execution adapter obtains the actual credential through a protected mechanism available only to the authorized runtime component.

The production design must ensure that the lease cannot be used outside its intended tenant, connector, environment, scope, and execution context.

## 18. Data model

Recommended logical entities:

| Entity | Purpose |
|---|---|
| `identity_provider` | Enterprise federation provider configuration |
| `user_identity` | Federated human identity mapping |
| `tenant_membership` | User membership and tenant roles |
| `agent_identity` | Registered agent identity |
| `workload_identity` | Platform service identity |
| `connector_identity` | External connector identity |
| `credential_binding` | Binding between connector, tenant, environment, and credential reference |
| `credential_lease` | Temporary credential access metadata |
| `delegation_grant` | Approved delegated access relationship |
| `credential_rotation_event` | Rotation history |
| `credential_revocation_event` | Revocation history |
| `identity_audit_event` | Identity and credential audit records |

### 18.1 Data protection

- Store secret references, not secret values.
- Encrypt sensitive identity metadata.
- Restrict access to identity mappings.
- Avoid storing unnecessary token claims.
- Never persist raw access tokens in ordinary business tables.
- Apply retention policies to identity and credential audit records.
- Ensure deletion and revocation behavior is documented.

## 19. Backend module structure

Recommended logical structure:

```text
backend/
└── src/
    └── agent_harness/
        ├── iam/
        │   ├── federation/
        │   ├── providers/
        │   ├── users/
        │   ├── tenants/
        │   ├── agents/
        │   └── workloads/
        │
        └── integrations/
            ├── credential_broker/
            │   ├── broker.py
            │   ├── requests.py
            │   ├── leases.py
            │   ├── providers/
            │   ├── exchange/
            │   ├── rotation/
            │   └── revocation/
            │
            ├── secrets/
            │   ├── provider.py
            │   ├── vault/
            │   ├── aws/
            │   ├── azure/
            │   └── gcp/
            │
            └── identity/
                ├── delegation.py
                ├── bindings.py
                └── validation.py
```

The module boundaries should preserve separation between:

- Human authentication.
- Platform authorization.
- Agent identity.
- Workload identity.
- Credential brokerage.
- Secret storage.

## 20. Frontend requirements

The administration interface must expose identity and credential configuration without exposing secret values.

### 20.1 Identity providers

Administrators should be able to:

- Register an identity provider.
- Configure federation metadata.
- Validate provider connectivity.
- Configure tenant mapping.
- Manage approved group and role mappings.
- Inspect authentication status.
- Disable a provider through an authorized workflow.

### 20.2 Agent identities

The UI should display:

- Agent ID.
- Tenant.
- Environment.
- Definition version.
- Status.
- Approved capabilities.
- Owner.
- Last activity.
- Associated policies.

### 20.3 Connector credential bindings

The UI should display:

- Connector.
- Tenant.
- Environment.
- Authentication type.
- Credential reference identifier.
- Credential health.
- Expiration or rotation status, where available.
- Last validation.
- Last rotation.
- Current binding status.

The UI must never display raw secret values or access tokens.

### 20.4 Security operations

Authorized administrators should be able to:

- Validate a credential binding.
- Trigger credential rotation.
- Revoke a binding.
- Suspend an agent identity.
- Inspect delegation records.
- Review credential access audit events.
- Investigate identity-related execution failures.

High-impact changes must require appropriate authorization and generate audit events.

## 21. Observability and audit

Identity and credential operations must integrate with the platform's observability and audit architecture.

### 21.1 Required audit events

| Event | Required information |
|---|---|
| `identity.federation.success` | Provider, subject reference, tenant |
| `identity.federation.failure` | Provider, failure category |
| `identity.agent.created` | Agent, tenant, owner |
| `identity.agent.suspended` | Agent, actor, reason |
| `identity.agent.revoked` | Agent, actor, reason |
| `credential.binding.created` | Connector, tenant, environment |
| `credential.acquired` | Binding, execution, requesting workload |
| `credential.renewed` | Lease reference, outcome |
| `credential.rotated` | Binding, version transition |
| `credential.revoked` | Binding, actor, reason |
| `delegation.created` | User, connector, scope, expiration |
| `delegation.revoked` | Delegation reference, actor, reason |
| `credential.access.denied` | Request context and denial category |

Audit events must not contain raw credentials, tokens, passwords, or private keys.

### 21.2 Monitoring metrics

Recommended metrics:

- Authentication success and failure rates.
- Token exchange success and failure rates.
- Credential acquisition latency.
- Credential renewal failures.
- Expiring credential count.
- Rotation success and failure rates.
- Revocation propagation time.
- Invalid tenant binding attempts.
- Unauthorized credential access attempts.
- Delegated access usage.

Avoid high-cardinality identity values as metric labels.

### 21.3 Security alerts

Alert on:

- Repeated credential acquisition failures.
- Unexpected credential access patterns.
- Cross-tenant credential access attempts.
- Excessive token exchange activity.
- Expired or revoked credential use.
- Unusual changes to connector bindings.
- Failed credential rotation.
- Workload identity anomalies.

## 22. Client onboarding requirements

The client must provide or approve the required identity and credential integration information.

### 22.1 Identity provider information

- Identity provider type.
- Issuer URL.
- OIDC or SAML metadata.
- Client registration details.
- Required redirect URIs.
- Tenant and directory identifiers.
- Group and role mapping rules.
- MFA and authentication assurance requirements.
- Relevant token and session lifetimes.

### 22.2 Enterprise connector authentication information

For each target system:

- System name and environment.
- Authentication mechanism.
- Application registration or service account.
- Approved permissions and scopes.
- Required resource-level restrictions.
- Credential owner.
- Credential rotation policy.
- Token exchange or delegation support.
- Network requirements.
- Expected revocation behavior.

### 22.3 Secrets infrastructure information

- Secrets manager product.
- Access method.
- Workload identity configuration.
- Secret namespace strategy.
- Encryption requirements.
- Rotation capabilities.
- Audit capabilities.
- Availability and recovery expectations.

### 22.4 Approval responsibilities

The client must approve:

- Application registrations.
- API permissions.
- Service principals.
- Delegated scopes.
- Database roles.
- Cloud workload permissions.
- Network access.
- Production credential activation.

Agent Harness must not assume these permissions have been approved simply because a credential can be technically obtained.

## 23. Functional and non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-004-001 | The platform must support enterprise identity federation. | P0 |
| INT-004-002 | Human identity must be separated from agent identity. | P0 |
| INT-004-003 | Workload identities must be explicit and independently managed. | P0 |
| INT-004-004 | Connector identities must be tenant- and environment-bound. | P0 |
| INT-004-005 | Human authentication must validate identity-provider token claims. | P0 |
| INT-004-006 | Tenant membership must be validated independently of email domain. | P0 |
| INT-004-007 | Agent identities must have independent lifecycle management. | P0 |
| INT-004-008 | Agent permissions must be explicitly declared and approved. | P0 |
| INT-004-009 | Connector credentials must be resolved through the Credential Broker. | P0 |
| INT-004-010 | Agents must never receive raw connector credentials. | P0 |
| INT-004-011 | Credential references must be tenant- and environment-scoped. | P0 |
| INT-004-012 | Credential requests must be validated against authorization decisions. | P0 |
| INT-004-013 | The platform must support approved secrets-manager integrations. | P0 |
| INT-004-014 | Secrets must be encrypted at rest and in transit. | P0 |
| INT-004-015 | Credential access must be auditable. | P0 |
| INT-004-016 | Credential rotation must be supported. | P0 |
| INT-004-017 | Credential revocation must be supported. | P0 |
| INT-004-018 | Credential caching must not bypass authorization. | P0 |
| INT-004-019 | Delegated access must be explicitly configured and scoped. | P0 |
| INT-004-020 | Token exchange must validate audience and scope. | P0 |
| INT-004-021 | Credential values must not enter prompts, checkpoints, or ordinary logs. | P0 |
| INT-004-022 | Cross-tenant credential access must be prevented. | P0 |
| INT-004-023 | Production credentials must be isolated from non-production environments. | P0 |
| INT-004-024 | Identity and credential lifecycle changes must be auditable. | P0 |
| INT-004-025 | The platform must monitor credential expiration and rotation failures. | P1 |
| INT-004-026 | The platform should support SCIM provisioning where required. | P1 |
| INT-004-027 | The platform should support workload identity federation. | P1 |
| INT-004-028 | The platform should support automated revocation propagation. | P1 |
| INT-004-029 | Administrators must be able to inspect credential binding status without seeing secrets. | P1 |
| INT-004-030 | Identity and credential operations must integrate with security alerting. | P1 |

## 24. Implementation roadmap

### Phase 1 — Identity foundation

- Define identity domain contracts.
- Implement OIDC federation.
- Implement tenant membership mapping.
- Implement agent identity lifecycle.
- Define workload identity abstraction.
- Establish identity audit events.

**Exit criteria:** Users authenticate through an approved identity provider, and agents and workloads have distinct identities.

### Phase 2 — Secrets and credential brokerage

- Define Credential Broker contracts.
- Integrate one secrets-manager provider.
- Implement tenant and environment credential bindings.
- Implement credential acquisition.
- Implement expiration and renewal handling.
- Implement secret access audit events.
- Prevent credentials from entering execution context.

**Exit criteria:** A connector can obtain a protected credential through the Credential Broker without exposing it to an agent.

### Phase 3 — Delegation and advanced identity

- Implement supported OAuth token exchange.
- Add user-delegated access for an initial connector.
- Implement credential rotation.
- Implement revocation.
- Add workload identity federation.
- Add security alerts.

**Exit criteria:** Delegated and application-based authentication work under explicit policies and can be revoked.

### Phase 4 — Enterprise operations

- Add additional secrets-manager providers.
- Add SCIM where required.
- Build administration UI.
- Add credential health and rotation dashboards.
- Implement enterprise onboarding workflows.
- Validate cross-tenant isolation and disaster recovery.

**Exit criteria:** Administrators can manage identity federation and credential bindings across tenants and environments.

## 25. Definition of Done

The identity and credential foundation is ready for production when:

- [ ] Human identity federation is implemented.
- [ ] Tenant membership mapping is enforced.
- [ ] Agent identities are independent of human identities.
- [ ] Workload identities are explicit.
- [ ] Connector identities are registered and scoped.
- [ ] Credential requests are validated against authorization decisions.
- [ ] The Credential Broker is integrated with an approved secrets manager.
- [ ] Agents cannot access raw credentials.
- [ ] Credentials are isolated by tenant and environment.
- [ ] Credential rotation is tested.
- [ ] Credential revocation is tested.
- [ ] Delegation behavior is documented and tested.
- [ ] Token audiences and scopes are validated.
- [ ] Sensitive values are excluded from prompts, logs, traces, and checkpoints.
- [ ] Identity and credential operations generate audit events.
- [ ] Cross-tenant isolation tests pass.
- [ ] Incident and credential-compromise procedures are documented.
- [ ] Client responsibilities and approvals are established.

## 26. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Human and agent identities are conflated | Excessive access | Separate identity domains and authorization |
| Static credentials are widely reused | Credential compromise | Short-lived credentials and scoped identities |
| Agent receives access token | Secret exposure | Credential Broker and protected execution boundary |
| Cross-tenant credential resolution | Data breach | Tenant-scoped bindings and isolation tests |
| Incorrect OAuth audience | Unauthorized or failed API access | Strict audience and scope validation |
| Delegation silently falls back to application identity | Privilege escalation | Explicit delegation policy and fail-closed behavior |
| Revocation does not propagate | Continued unauthorized access | Short token lifetimes, revocation controls, and monitoring |
| Secret rotation fails | Integration outage | Staged rotation and recovery procedures |
| Workload identity is overprivileged | Platform compromise | Least privilege and periodic review |
| Secrets appear in telemetry | Credential leakage | Centralized redaction and security tests |

## 27. Architecture decisions

| Decision | Selected approach | Rationale |
|---|---|---|
| Human authentication | OIDC federation | Standard enterprise integration |
| Browser authentication | Authorization Code with PKCE | Secure modern authentication flow |
| Agent identity | Independent platform identity | Prevent inherited human privileges |
| Workload authentication | Workload identity abstraction | Avoid static service credentials |
| Connector identity | Tenant- and environment-bound identity | Controlled enterprise access |
| Credential management | Dedicated Credential Broker | Centralized enforcement and lifecycle |
| Secret storage | External enterprise secrets manager | Avoid embedding secrets in application data |
| Delegation | Explicit OAuth delegation/token exchange where supported | Preserve user-level access boundaries |
| Token lifetime | Short-lived credentials where supported | Reduce compromise impact |
| Authorization | Central PDP with gateway enforcement | Consistent access control |
| Audit | Dedicated identity and credential events | Accountability and investigation |
| Provider integration | Provider abstraction | Avoid vendor lock-in |

## 28. Open architecture decisions

The following decisions require separate ADRs:

1. Which identity provider integrations must be supported in the first release?
2. Will Agent Harness support multiple identity providers per tenant?
3. Which secrets manager will be used for the initial deployment?
4. Will the Credential Broker support token exchange in the first MVP?
5. Which connectors require user-delegated access?
6. What is the maximum acceptable credential revocation propagation time?
7. Will the platform use an external identity service or implement its own federation integration?
8. Which workload identity mechanism will be adopted for each deployment environment?
9. How will customer-managed encryption keys be supported?
10. What is the credential lease and caching policy for each credential type?
11. What is the operational recovery procedure for a compromised connector identity?
12. Which credential and identity audit records must be retained, and for how long?

These decisions must be validated against client infrastructure, deployment model, compliance requirements, and the threat model.

## 29. Final architecture position

Agent Harness must treat identity and credentials as foundational security capabilities rather than implementation details inside connectors.

Human users, agents, platform workloads, and connector identities must remain distinct. Enterprise identity providers establish trusted identities. The policy engine authorizes operations. The Credential Broker resolves approved credentials. The secrets manager protects credential material. Connectors execute only the operations permitted by the platform.

The architecture must preserve the client's existing identity and security boundaries instead of creating a parallel, uncontrolled authorization system.

**Final principle:**

> Identity establishes who is acting. Policy determines what is allowed. Credential brokerage provides only the access required to perform the approved operation. No agent receives direct control of enterprise credentials.


