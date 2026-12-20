# INT-013 — Enterprise Integration API Security, Authentication, Authorization & Zero-Trust Enforcement

## 1. Document Control

| Attribute | Value |
|---|---|
| Document ID | INT-013 |
| Domain | Enterprise Integration Layer |
| Document type | Security Architecture Specification |
| Status | Proposed — Architecture Baseline |
| Priority | Critical |
| Owner | Platform Security Architecture |
| Reviewers | IAM, Security Engineering, Backend, Platform Operations |
| Related documents | INT-001 through INT-012 |

## 2. Purpose

This document defines the security requirements and implementation patterns for the Enterprise Integration Layer.

It establishes how the platform:

- Authenticates users, agents, services, and connector identities.
- Propagates trusted identity and tenant context.
- Authorizes access to connectors, capabilities, and external resources.
- Manages delegated access and credential acquisition.
- Protects APIs and internal service communication.
- Enforces policy at the integration execution boundary.
- Secures MCP servers, clients, tools, and transport.
- Controls network access and outbound connectivity.
- Prevents credential leakage and unauthorized operations.
- Produces security evidence for audit and investigation.

The design follows Zero Trust principles and assumes that any component, identity, request, or external content may be compromised or malicious.

## 3. Security Principles

The Integration Layer must follow these principles:

1. **Never trust by network location:** Internal network access does not establish authorization.
2. **Authenticate every caller:** Every API and service-to-service request must have an authenticated identity.
3. **Authorize every operation:** Authorization must be evaluated at the point of execution.
4. **Default deny:** Unrecognized identities, capabilities, resources, or operations are rejected.
5. **Least privilege:** Grant only the permissions required for the specific operation.
6. **Tenant isolation:** Tenant context must be trusted, propagated, and enforced.
7. **Credential isolation:** Agents never receive raw connector credentials.
8. **Separation of duties:** Sensitive operations require independent authorization or human approval.
9. **Defense in depth:** Security controls must exist at API, application, policy, connector, and network boundaries.
10. **Assume compromise:** Limit the impact of compromised agents, workers, connectors, and credentials.
11. **Auditable decisions:** Authorization and policy decisions must be traceable.
12. **Fail safely:** Security dependencies must not fail open for protected operations.

## 4. Identity Architecture

The platform must distinguish the following identities.

| Identity | Description | Example |
|---|---|---|
| Human identity | User interacting with the platform | Platform administrator |
| Agent identity | Logical identity of an agent | Developer Agent |
| Workload identity | Runtime or service identity | Integration worker |
| Connector identity | Identity used to access an external system | GitHub application |
| External service identity | Identity of a remote service | MCP server |

These identities are related but must not be interchangeable.

### 4.1 Human identity

Human authentication should use an enterprise identity provider through OpenID Connect (OIDC).

Required controls:

- Authorization Code Flow with PKCE for browser-based clients.
- Secure redirect URI validation.
- Strong authentication and MFA according to enterprise policy.
- Short-lived access tokens.
- Secure refresh-token handling.
- Token audience and issuer validation.
- Account lifecycle and revocation support.
- Session expiration and reauthentication for sensitive actions.

The frontend must not store long-lived credentials in browser local storage.

### 4.2 Agent identity

Each registered agent must have a stable platform identity.

An agent identity represents a workload capability, not a human user.

Agent identity attributes should include:

- Agent ID.
- Tenant ID.
- Agent definition ID and version.
- Agent owner.
- Approved capability set.
- Environment.
- Lifecycle status.
- Execution restrictions.

An agent must not be allowed to select arbitrary identities or impersonate other agents.

### 4.3 Workload identity

Platform services and workers must use workload identity for service-to-service authentication.

Preferred mechanisms:

- Cloud workload identity.
- Kubernetes service account federation.
- SPIFFE/SPIRE where appropriate.
- Mutual TLS with managed certificates.
- Short-lived service tokens.

Avoid static service credentials embedded in environment files or container images.

### 4.4 Connector identity

Connector identities represent the credentials or delegated identity used against external systems.

Examples:

- OAuth client identity.
- GitHub App installation identity.
- Cloud workload identity.
- Database service account.
- Tenant-delegated user identity.

Connector identity selection must be governed by tenant configuration and policy.

The agent must never directly select a credential reference or obtain the underlying secret.

## 5. Trusted Identity Context

Every integration request must carry a trusted execution context.

Recommended logical contract:

```json
{
  "tenant_id": "tenant-uuid",
  "initiating_user_id": "user-uuid",
  "agent_id": "agent-uuid",
  "workflow_id": "workflow-uuid",
  "execution_id": "execution-uuid",
  "workload_identity": "integration-worker",
  "environment": "production",
  "correlation_id": "correlation-uuid",
  "trace_id": "trace-id"
}
```

This is an internal logical contract, not a request body that an external caller can freely populate.

### 5.1 Context creation

The trusted context must be created or validated by the platform.

The API gateway or control plane should:

1. Validate the user's authentication token.
2. Resolve the user's tenant membership.
3. Validate agent and workflow ownership.
4. Resolve the execution identity.
5. Construct a trusted context.
6. Sign or otherwise protect context propagation where appropriate.
7. Pass the context to the Integration Layer.

### 5.2 Context propagation

The context must remain consistent across:

- API gateway.
- Integration API.
- Policy service.
- Credential broker.
- Message broker.
- Integration workers.
- Connector runtime.
- Audit service.
- Observability platform.

Workers must not trust tenant identifiers or subject identifiers embedded in arbitrary message payloads without validating the message's origin and integrity.

### 5.3 Context integrity

Use authenticated service communication and trusted message metadata.

Do not rely solely on unsigned headers such as:

```text
X-Tenant-ID
X-Agent-ID
X-User-ID
```

These may be useful as routing metadata, but they are not authoritative identity evidence.

## 6. Authentication Architecture

### 6.1 External API authentication

All public or tenant-facing API requests must authenticate using approved enterprise mechanisms.

Recommended baseline:

- OIDC for human users.
- OAuth 2.0 client credentials or workload identity for services.
- Short-lived signed access tokens.
- Strict issuer and audience validation.
- Approved signing algorithms.
- Key rotation and JWKS refresh.
- Token revocation or short expiry for compromised identities.

### 6.2 Service-to-service authentication

Every internal service must authenticate independently.

Example:

```mermaid
sequenceDiagram
    participant API as Integration API
    participant IAM as Identity Provider
    participant Worker as Integration Worker
    participant Broker as Message Broker

    API->>IAM: Authenticate workload
    IAM-->>API: Short-lived service token
    API->>Broker: Publish authenticated command
    Worker->>IAM: Authenticate workload
    IAM-->>Worker: Short-lived service token
    Worker->>Broker: Authenticate and consume
    Worker->>Worker: Validate execution context
```

Use TLS for all service communication. Use mTLS where service identity assurance and infrastructure support justify it.

### 6.3 Token validation

Validate:

- Signature.
- Issuer.
- Audience.
- Expiration.
- Not-before timestamp.
- Authorized algorithm.
- Required scopes or claims.
- Tenant membership where applicable.
- Token revocation or session status where required.

Reject tokens with missing or invalid mandatory claims.

## 7. Authorization Model

Authentication establishes identity. Authorization determines what that identity may do.

The Integration Layer must use centralized policy evaluation with local enforcement.

### 7.1 Authorization dimensions

Authorization decisions should consider:

| Dimension | Example |
|---|---|
| Tenant | Tenant A |
| Initiating user | User 123 |
| Agent | Developer Agent |
| Workflow | PR Review Workflow |
| Connector | GitHub |
| Connector configuration | Production GitHub |
| Capability | pull_request.create |
| Resource | Repository X |
| Operation | Create pull request |
| Environment | Production |
| Risk level | Medium |
| Approval | Required or not |
| Context | Time, network, execution state |

### 7.2 RBAC and ABAC

Use RBAC for coarse-grained permissions and ABAC for contextual authorization.

Example roles:

- Tenant Administrator.
- Integration Administrator.
- Integration Developer.
- Integration Operator.
- Security Administrator.
- Auditor.
- Agent Runtime.

Example attributes:

- Tenant ID.
- Agent risk classification.
- Connector environment.
- Resource ownership.
- Operation type.
- Data classification.
- Approval state.
- Time restrictions.

RBAC alone is insufficient for fine-grained enterprise connector access.

### 7.3 Authorization decision contract

The Policy Decision Point (PDP) should return a structured decision.

```json
{
  "decision": "DENY",
  "policy_id": "policy-123",
  "policy_version": "2.1.0",
  "reason_code": "RESOURCE_SCOPE_NOT_ALLOWED",
  "obligations": [],
  "evaluated_at": "2026-12-19T12:00:00Z",
  "decision_id": "decision-uuid"
}
```

Supported decisions:

- PERMIT.
- DENY.
- INDETERMINATE.

An indeterminate decision must not be treated as permit.

### 7.4 Policy Enforcement Point

The Tool Execution Gateway acts as a mandatory Policy Enforcement Point.

It must:

1. Authenticate the caller.
2. Validate trusted execution context.
3. Validate connector and capability status.
4. Validate input schema.
5. Resolve the target resource.
6. Request policy evaluation.
7. Enforce obligations and approval requirements.
8. Obtain authorized credentials.
9. Execute the operation.
10. Record outcome and audit evidence.

No agent or connector adapter may bypass this boundary.

## 8. Tool-Level Authorization

Authorization must be performed for every tool operation.

A general connector grant does not automatically authorize every capability.

For example, a tenant may permit:

- Read repository.
- Read pull requests.
- Create branches.

But prohibit:

- Merge pull requests.
- Delete repositories.
- Modify organization settings.

Tool-level policy must distinguish read, write, administrative, and destructive actions.

### 8.1 Resource-level authorization

Authorization must include the actual target resource.

For example:

- Repository owner and name.
- Database and schema.
- Cloud account and subscription.
- Jira project.
- SharePoint site.

Do not authorize a tool only by its name while ignoring its target resource.

### 8.2 Input validation

Validate arguments against the approved capability schema.

Reject:

- Unexpected fields.
- Invalid identifiers.
- Unsupported operations.
- Oversized payloads.
- Dangerous parameter combinations.
- Unapproved resource targets.
- Attempts to override trusted execution context.

Schema validation is not authorization; both are required.

## 9. Credential Broker Architecture

The Credential Broker is the only approved component that obtains connector credentials.

### 9.1 Responsibilities

- Resolve approved credential references.
- Authenticate to the secrets manager.
- Verify tenant and connector binding.
- Obtain short-lived credentials where supported.
- Apply credential scope.
- Prevent unauthorized credential selection.
- Avoid exposing credentials to agent runtime.
- Record credential acquisition metadata.
- Support revocation and rotation.

### 9.2 Credential acquisition sequence

```mermaid
sequenceDiagram
    participant Agent
    participant Gateway as Tool Execution Gateway
    participant PDP as Policy Service
    participant Broker as Credential Broker
    participant Vault as Secrets Manager
    participant Connector as Connector Runtime
    participant External as External System

    Agent->>Gateway: Request capability execution
    Gateway->>PDP: Evaluate authorization
    PDP-->>Gateway: Permit with obligations
    Gateway->>Broker: Request authorized credential
    Broker->>Vault: Resolve approved credential reference
    Vault-->>Broker: Credential
    Broker->>Connector: Provide protected execution context
    Connector->>External: Execute authorized operation
    External-->>Connector: Result
    Connector-->>Gateway: Sanitized result
    Gateway-->>Agent: Structured response
```

### 9.3 Credential handling rules

- Credentials must never be returned to the agent.
- Credentials must not be written to logs or traces.
- Credential values must not be included in exceptions.
- Use in-memory handling with minimal lifetime.
- Avoid persistent local credential files.
- Apply short-lived tokens where supported.
- Rotate credentials according to enterprise policy.
- Revoke credentials immediately when compromise is suspected.

### 9.4 Delegated identity

Some integrations require acting on behalf of a user.

Delegated access must use approved OAuth mechanisms or equivalent provider-supported delegation.

The platform must distinguish:

- Application permissions.
- User-delegated permissions.
- Workload permissions.

Do not silently substitute application privileges when delegated user access is required.

## 10. API Security Requirements

### 10.1 API gateway

The gateway must enforce:

- Authentication.
- Token validation.
- Request size limits.
- Rate limits.
- Tenant context resolution.
- Request schema validation.
- Security headers.
- Correlation identifiers.
- API version compatibility.
- Centralized error handling.

### 10.2 API authorization

Every endpoint must define:

- Required identity type.
- Required permission.
- Tenant scope.
- Resource scope.
- Environment restrictions.
- Approval requirement.
- Audit requirement.

Do not rely on frontend controls to restrict API operations.

### 10.3 Rate limiting

Apply limits at multiple dimensions:

- Tenant.
- User.
- Agent.
- Connector.
- Capability.
- API client.
- External provider.

Use stricter limits for expensive or high-risk operations.

### 10.4 Request validation

Validate:

- Content type.
- Payload size.
- JSON schema.
- Identifier formats.
- Pagination parameters.
- Query filters.
- File types and sizes.
- URL and endpoint restrictions.

Avoid accepting arbitrary remote URLs from untrusted callers.

## 11. MCP Security

MCP provides a standardized protocol for tool and resource access. It does not establish trust or authorization by itself.

### 11.1 MCP trust model

Treat MCP servers and their returned content as external trust boundaries.

A registered MCP server must not automatically become trusted for all tenants or agents.

### 11.2 Server registration

Before activation:

- Authenticate the server where supported.
- Validate endpoint ownership.
- Validate transport security.
- Validate server identity.
- Inspect exposed tools.
- Validate tool schemas.
- Review tool risk.
- Define tenant scope.
- Define credential handling.
- Apply network restrictions.
- Complete certification where required.

### 11.3 Tool discovery

Tool discovery must be treated as untrusted metadata.

The platform must:

1. Discover the tool.
2. Validate the schema.
3. Calculate a schema fingerprint.
4. Compare against the approved snapshot.
5. Require review for material changes.
6. Activate only approved tool definitions.

A tool description must never be treated as an authorization policy.

### 11.4 MCP authentication

Use the MCP transport and authentication mechanisms supported by the selected protocol version and deployment.

For remote HTTP-based MCP servers:

- Validate server identity.
- Use approved OAuth or service authentication.
- Validate audience and scopes.
- Protect token exchange.
- Prevent token forwarding to untrusted destinations.
- Restrict redirect behavior.
- Enforce tenant and resource scope.

For local or process-based MCP servers:

- Run with restricted OS identity.
- Restrict filesystem access.
- Restrict network access.
- Protect process communication.
- Limit resources.
- Validate package integrity.

### 11.5 MCP tool execution

All MCP tool calls must pass through the same authorization and policy enforcement boundary as native connectors.

Do not allow an agent to call an MCP server directly with unrestricted credentials or network access.

## 12. Network Security and Egress Control

### 12.1 Network segmentation

Recommended logical zones:

```text
Internet / Enterprise Networks
            |
      API Gateway
            |
      Control Plane
            |
  Tool Execution Gateway
            |
   Integration Workers
            |
   Connector Runtime Zone
            |
 Approved External Systems
```

Database, secrets manager, broker, and observability services must be accessible only through approved network paths.

### 12.2 Outbound network controls

Connector workers must use an egress control mechanism.

Controls include:

- Destination allowlists.
- DNS validation.
- Private network restrictions.
- IP range restrictions where appropriate.
- TLS certificate validation.
- Redirect restrictions.
- DNS rebinding protection.
- Metadata service protection.
- Connection and response timeouts.
- Payload size limits.

Block access to:

- Cloud metadata endpoints unless explicitly required and protected.
- Localhost and internal administrative services.
- Unapproved private network ranges.
- Unapproved management interfaces.
- Untrusted external destinations.

### 12.3 SSRF protection

Any connector or MCP integration accepting URLs must defend against server-side request forgery.

Validation must occur after DNS resolution and for every redirect.

Do not rely exclusively on string-based URL validation.

## 13. Execution Isolation

Connector runtime isolation must limit the impact of a compromised connector.

Recommended controls:

- Dedicated worker pools for different trust levels.
- Non-root execution.
- Read-only root filesystem where practical.
- Restricted capabilities.
- CPU and memory limits.
- Execution timeout.
- Restricted network access.
- No Docker socket access.
- No host filesystem access.
- Temporary workspace cleanup.
- Package signature and integrity validation.

High-risk or third-party connector code should run in stronger isolation, potentially using dedicated containers or sandboxed execution environments.

## 14. Human Approval and Separation of Duties

Sensitive operations require human approval according to risk policy.

Examples:

- Delete production resources.
- Modify cloud infrastructure.
- Execute destructive database operations.
- Change connector credentials.
- Modify integration permissions.
- Publish a high-risk connector.
- Perform irreversible external actions.

Approval must bind to:

- Tenant.
- Initiating user.
- Agent and workflow.
- Connector and capability.
- Target resource.
- Operation digest.
- Relevant configuration/version.
- Expiration.
- Approver identity.

A change to the approved operation must invalidate the approval.

The approver must have the authority to approve the requested operation.

Where required, the approver must be independent of the initiating actor.

## 15. Security Logging and Audit

Record security-relevant events:

- Authentication success and failure.
- Token validation failure.
- Authorization decision.
- Policy denial.
- Credential acquisition.
- Connector execution.
- MCP server registration.
- Tool schema change.
- Permission modification.
- Approval decision.
- Credential revocation.
- Connector suspension.
- Suspicious network activity.
- Security configuration change.

Audit events must include:

- Event ID.
- Tenant.
- Actor identity.
- Agent and workload references.
- Operation.
- Target resource.
- Decision.
- Policy reference.
- Timestamp.
- Correlation ID.
- Trace ID.
- Outcome.

Never include raw credentials or unrestricted sensitive payloads in security events.

## 16. Security Error Handling

Use structured, sanitized errors.

Suggested error categories:

| Code | Meaning |
|---|---|
| AUTHENTICATION_REQUIRED | Caller is not authenticated |
| INVALID_TOKEN | Token is invalid |
| TOKEN_EXPIRED | Token expired |
| TENANT_CONTEXT_INVALID | Trusted tenant context missing or invalid |
| AUTHORIZATION_DENIED | Operation is not permitted |
| POLICY_INDETERMINATE | Policy decision unavailable or incomplete |
| APPROVAL_REQUIRED | Human approval is required |
| APPROVAL_INVALID | Approval is expired or does not match operation |
| CONNECTOR_SUSPENDED | Connector is unavailable due to governance action |
| CREDENTIAL_UNAVAILABLE | Authorized credential cannot be obtained |
| RESOURCE_SCOPE_INVALID | Target resource is outside permitted scope |
| SECURITY_VALIDATION_FAILED | Request failed a security validation |

Do not reveal internal secrets, policy implementation details, credential references, or sensitive system topology through error messages.

## 17. Threat Model

| ID | Threat | Primary mitigation |
|---|---|---|
| INT-THR-001 | Stolen user token | Short-lived tokens, MFA, revocation |
| INT-THR-002 | Agent identity impersonation | Stable identity, signed context |
| INT-THR-003 | Tenant spoofing | Trusted tenant context, RLS |
| INT-THR-004 | Privilege escalation | Central policy enforcement |
| INT-THR-005 | Credential leakage | Credential broker, redaction |
| INT-THR-006 | Unauthorized connector invocation | Capability-level authorization |
| INT-THR-007 | Unauthorized resource access | Resource-level ABAC |
| INT-THR-008 | MCP server compromise | Registration, isolation, certification |
| INT-THR-009 | MCP tool schema poisoning | Approved snapshots and fingerprints |
| INT-THR-010 | SSRF | Egress controls and DNS validation |
| INT-THR-011 | Prompt injection through external content | Treat content as untrusted data |
| INT-THR-012 | Replay of sensitive operation | Idempotency and expiry |
| INT-THR-013 | Duplicate external side effect | Reconciliation and idempotency |
| INT-THR-014 | Worker compromise | Runtime isolation and least privilege |
| INT-THR-015 | Internal service impersonation | Workload identity and mTLS |
| INT-THR-016 | Approval replay | Operation-bound approval |
| INT-THR-017 | Cross-tenant data exposure | RLS and tenant-aware constraints |
| INT-THR-018 | Audit tampering | Authoritative protected audit service |
| INT-THR-019 | Malicious connector package | Signing, SBOM, scanning, certification |
| INT-THR-020 | Policy service outage | Fail closed for protected operations |
| INT-THR-021 | Unrestricted network access | Egress allowlists and segmentation |
| INT-THR-022 | Excessive permissions | Least privilege and periodic review |

## 18. Security Monitoring

Security metrics should include:

- Authentication failure rate.
- Authorization denial rate.
- Policy indeterminate rate.
- Credential acquisition failures.
- Expired or revoked credential usage attempts.
- Cross-tenant access attempts.
- MCP schema change frequency.
- Suspicious endpoint attempts.
- Repeated failed tool calls.
- Unusual connector usage.
- High-risk operation volume.
- Approval rejection and expiry rates.

Alert thresholds must be configurable and validated against baseline traffic.

## 19. Security Testing Strategy

### 19.1 Authentication tests

- Invalid token.
- Expired token.
- Wrong audience.
- Wrong issuer.
- Invalid signature.
- Missing required claims.
- Revoked session.
- Workload identity impersonation.

### 19.2 Authorization tests

- Unauthorized capability.
- Unauthorized resource.
- Wrong tenant.
- Expired grant.
- Revoked grant.
- Insufficient role.
- Missing approval.
- Approval for modified operation.

### 19.3 MCP tests

- Malicious tool description.
- Modified tool schema.
- Untrusted MCP server.
- Invalid transport certificate.
- Unauthorized server access.
- Token forwarding attempt.
- Tool execution outside approved scope.

### 19.4 Network tests

- SSRF.
- DNS rebinding.
- Redirect to private IP.
- Access to metadata endpoints.
- Unauthorized internal service access.
- Unapproved outbound destination.

### 19.5 Runtime tests

- Credential leakage through exceptions.
- Credential leakage through logs.
- Worker filesystem access.
- Privilege escalation.
- Resource exhaustion.
- Malicious connector package execution.

### 19.6 Tenant isolation tests

Run automated negative tests against all tenant-owned persistence and API operations.

## 20. Implementation Roadmap

### Phase 1 — Identity foundation

- Integrate OIDC.
- Establish workload identity.
- Define trusted execution context.
- Implement token validation.
- Define identity propagation contracts.

### Phase 2 — Authorization foundation

- Implement centralized PDP integration.
- Implement mandatory PEP in Tool Execution Gateway.
- Define RBAC and ABAC attributes.
- Implement capability-level authorization.
- Implement resource-level authorization.

### Phase 3 — Credential security

- Integrate secrets manager.
- Implement Credential Broker.
- Implement credential reference resolution.
- Implement credential scope validation.
- Implement credential rotation and revocation.

### Phase 4 — MCP and connector hardening

- Implement MCP server registration security.
- Implement tool schema approval.
- Implement network egress controls.
- Implement connector runtime isolation.
- Implement package verification.

### Phase 5 — Governance and approval

- Implement operation-bound approvals.
- Implement separation-of-duties rules.
- Implement approval expiry and invalidation.
- Integrate audit events.

### Phase 6 — Production security validation

- Complete threat-model review.
- Execute penetration testing.
- Complete tenant isolation testing.
- Execute credential leakage tests.
- Validate security monitoring.
- Validate incident response procedures.

## 21. Functional and Technical Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-013-001 | All integration APIs shall require authenticated callers. | MUST |
| INT-013-002 | Human authentication shall use an approved OIDC provider. | MUST |
| INT-013-003 | Workload identities shall be independently authenticated. | MUST |
| INT-013-004 | Agent identities shall be distinct from human identities. | MUST |
| INT-013-005 | Trusted tenant context shall be established by the platform. | MUST |
| INT-013-006 | Tenant context shall be protected against spoofing. | MUST |
| INT-013-007 | All connector operations shall undergo authorization evaluation. | MUST |
| INT-013-008 | Tool-level authorization shall be enforced. | MUST |
| INT-013-009 | Resource-level authorization shall be supported. | MUST |
| INT-013-010 | The Tool Execution Gateway shall act as a mandatory PEP. | MUST |
| INT-013-011 | Policy indeterminate results shall not be treated as permit. | MUST |
| INT-013-012 | The Credential Broker shall be the approved credential acquisition boundary. | MUST |
| INT-013-013 | Agents shall never receive raw connector credentials. | MUST |
| INT-013-014 | Credentials shall not be persisted in application tables or logs. | MUST |
| INT-013-015 | Sensitive operations shall support human approval. | MUST |
| INT-013-016 | Approval decisions shall be bound to the exact operation. | MUST |
| INT-013-017 | MCP tool calls shall pass through centralized enforcement. | MUST |
| INT-013-018 | MCP tool schema changes shall trigger validation and approval. | MUST |
| INT-013-019 | Outbound network access shall be restricted. | MUST |
| INT-013-020 | URL-based connectors shall protect against SSRF. | MUST |
| INT-013-021 | Connector runtimes shall be isolated according to risk. | MUST |
| INT-013-022 | Security-relevant events shall be auditable. | MUST |
| INT-013-023 | Security errors shall be sanitized. | MUST |
| INT-013-024 | Tenant isolation shall be validated through automated security tests. | MUST |
| INT-013-025 | The platform shall support credential revocation and rotation. | MUST |
| INT-013-026 | The platform shall support workload identity federation where available. | SHOULD |
| INT-013-027 | The platform shall support periodic permission reviews. | SHOULD |
| INT-013-028 | The platform shall support security anomaly detection. | SHOULD |

## 22. Definition of Done

- [ ] Human authentication is integrated.
- [ ] Workload identity is implemented.
- [ ] Agent identity is distinct and governed.
- [ ] Trusted execution context is established.
- [ ] Tenant context cannot be spoofed.
- [ ] Tool-level authorization is enforced.
- [ ] Resource-level authorization is enforced.
- [ ] Policy enforcement cannot be bypassed.
- [ ] Policy failures fail safely.
- [ ] Credential Broker is implemented.
- [ ] Agents cannot access raw credentials.
- [ ] Credential rotation and revocation are supported.
- [ ] Sensitive operations require appropriate approval.
- [ ] Approval is bound to the operation digest.
- [ ] MCP server registration is secured.
- [ ] MCP tool schema changes are controlled.
- [ ] Egress restrictions are implemented.
- [ ] SSRF protections are tested.
- [ ] Connector runtime isolation is implemented.
- [ ] Security audit events are emitted.
- [ ] Sensitive information is redacted.
- [ ] Tenant isolation tests pass.
- [ ] Penetration testing findings are resolved or formally accepted.

## 23. Architecture Decisions to Record

| ADR | Decision | Status |
|---|---|---|
| ADR-INT-013-01 | Use OIDC for human authentication. | Proposed |
| ADR-INT-013-02 | Use workload identity for internal services. | Proposed |
| ADR-INT-013-03 | Use RBAC and ABAC together. | Proposed |
| ADR-INT-013-04 | Enforce every tool operation through a mandatory PEP. | Proposed |
| ADR-INT-013-05 | Use a Credential Broker for connector credentials. | Proposed |
| ADR-INT-013-06 | Never expose raw connector credentials to agents. | Proposed |
| ADR-INT-013-07 | Treat MCP as a protocol, not a security boundary. | Proposed |
| ADR-INT-013-08 | Restrict outbound connectivity through controlled egress. | Proposed |
| ADR-INT-013-09 | Require operation-bound approvals for sensitive actions. | Proposed |
| ADR-INT-013-10 | Fail closed for protected operations when authorization cannot be established. | Proposed |

## 24. Final Architecture Recommendation

Adopt a Zero Trust security model in which every integration request is independently authenticated, authorized, validated, and enforced at the execution boundary.

The Tool Execution Gateway must be the mandatory enforcement point. The Credential Broker must be the only approved credential acquisition boundary. Agents must never receive unrestricted enterprise credentials or bypass centralized authorization.

The Integration Layer must assume that agents, connector packages, MCP servers, external content, and even internal services can be compromised.

**The objective is to enable agents to perform useful enterprise operations without granting them autonomous control over enterprise security boundaries.**
