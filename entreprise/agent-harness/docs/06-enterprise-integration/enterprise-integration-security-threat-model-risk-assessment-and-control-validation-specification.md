# INT-006 — Enterprise Integration Security Threat Model, Risk Assessment & Control Validation Specification

**Document ID:** INT-006  
**Domain:** Enterprise Integration & Security  
**Status:** Proposed Architecture Baseline  
**Version:** 1.0  
**Audience:** Security Architects, Platform Architects, Backend Engineers, DevSecOps, Integration Engineers, AI Governance, Operations  
**Dependencies:** INT-001 through INT-005, Platform Security Architecture, IAM, Guardrails & Governance, Observability & Explainability

---

## 1. Purpose

This document defines the threat model and security validation requirements for the Agent Harness Enterprise Integration Layer.

The integration layer connects agents and workflows to enterprise systems through connectors, MCP clients and servers, REST APIs, databases, cloud services, webhooks, and hybrid integration workers.

These connections introduce significant security risks because an agent can initiate operations that affect external systems, access sensitive information, or cause irreversible business actions.

This specification establishes:

- Integration-specific security assets and trust boundaries.
- Threat actors and attack surfaces.
- A structured threat identification and risk assessment method.
- Security controls and enforcement responsibilities.
- Secure connector, MCP, credential, network, and hybrid-worker designs.
- Security testing and validation requirements.
- Security acceptance criteria and incident response expectations.

The document complements the platform-wide security architecture. It does not replace application security, infrastructure security, identity governance, or organizational security policies.

## 2. Security objectives

The integration layer must preserve the following security properties.

| Objective | Requirement |
|---|---|
| Confidentiality | Prevent unauthorized disclosure of enterprise information and credentials. |
| Integrity | Prevent unauthorized modification of external resources, configurations, and operations. |
| Availability | Prevent integration abuse from exhausting platform or enterprise resources. |
| Authentication | Verify users, agents, services, connectors, MCP servers, and workers. |
| Authorization | Evaluate every operation against current identity, tenant, resource, and policy context. |
| Isolation | Prevent cross-tenant access and unauthorized movement between execution environments. |
| Accountability | Attribute operations to their initiating user, agent, workflow, and connector identity. |
| Resilience | Recover safely from failures without duplicating unsafe external operations. |
| Supply-chain integrity | Verify connector provenance, dependencies, artifacts, and updates. |

### 2.1 Non-negotiable security principles

1. Default deny for all integration operations.
2. Least privilege for every identity and connector.
3. No direct unrestricted agent access to enterprise systems.
4. Credentials must never be exposed to agent reasoning contexts.
5. MCP is a protocol, not a security boundary.
6. External content is untrusted data, not trusted instructions.
7. Tool discovery does not imply tool authorization.
8. Authorization must be enforced immediately before execution.
9. High-risk operations require additional controls and, where configured, human approval.
10. Security decisions must remain enforceable even when an LLM, agent, connector, or workflow behaves incorrectly.

## 3. Scope

### 3.1 In scope

- Enterprise connector registry and lifecycle.
- Connector execution and isolation.
- MCP client and server interactions.
- REST and database integrations.
- Credential and token management.
- OAuth and service-to-service authentication.
- Authorization and policy enforcement.
- Integration network connectivity.
- Hybrid integration workers.
- Webhooks and asynchronous callbacks.
- Integration data processing and logging.
- Connector software supply chain.
- Integration security monitoring and incident response.

### 3.2 Out of scope

The following are governed by broader platform specifications, although their integration-related interfaces remain in scope:

- Complete human IAM architecture.
- General LLM model security.
- Complete Kubernetes and cloud infrastructure hardening.
- Enterprise endpoint security.
- Organization-wide vulnerability management.
- Legal interpretation of privacy and data protection regulations.

## 4. System and trust-boundary model

### 4.1 Logical architecture

```mermaid
flowchart TB
    subgraph USER["User and Business Context"]
        U[Human User]
        UI[Agent Harness Frontend]
    end

    subgraph CONTROL["Control Plane - Trusted Platform"]
        API[Platform API]
        IAM[IAM and Identity Context]
        PDP[Policy Decision Point]
        REG[Connector and Tool Registry]
        AUDIT[Audit Service]
    end

    subgraph EXEC["Execution Plane - Isolated"]
        ORCH[Workflow Orchestrator]
        AGENT[Agent Runtime]
        PEP[Tool Execution Gateway]
        WORKER[Integration Worker]
    end

    subgraph SECRETS["Credential Boundary"]
        BROKER[Credential Broker]
        VAULT[Secrets Manager]
    end

    subgraph EXTERNAL["External Trust Boundary"]
        MCP[MCP Server]
        REST[REST Connector]
        DB[Database Connector]
        SYS[Enterprise Systems]
    end

    U --> UI
    UI --> API
    API --> IAM
    API --> ORCH
    ORCH --> AGENT
    AGENT --> PEP
    PEP --> PDP
    PEP --> REG
    PEP --> WORKER
    WORKER --> BROKER
    BROKER --> VAULT
    WORKER --> MCP
    WORKER --> REST
    WORKER --> DB
    MCP --> SYS
    REST --> SYS
    DB --> SYS

    PEP --> AUDIT
    WORKER --> AUDIT
    PDP --> AUDIT

    classDef trusted fill:#d9ead3,stroke:#38761d,color:#000
    classDef isolated fill:#cfe2f3,stroke:#1155cc,color:#000
    classDef external fill:#fce5cd,stroke:#b45f06,color:#000
    classDef secret fill:#eadcf8,stroke:#674ea7,color:#000

    class API,IAM,PDP,REG,AUDIT trusted
    class ORCH,AGENT,PEP,WORKER isolated
    class MCP,REST,DB,SYS external
    class BROKER,VAULT secret
```

The diagram represents logical security boundaries, not a requirement that every component be deployed as a separate service.

### 4.2 Trust boundaries

| Boundary | Description | Security responsibility |
|---|---|---|
| TB-01 | User to platform | Authentication, session security, tenant context. |
| TB-02 | Control plane to execution plane | Trusted job creation, identity propagation, workload authorization. |
| TB-03 | Agent runtime to tool gateway | Tool validation, policy enforcement, execution authorization. |
| TB-04 | Tool gateway to integration worker | Signed or authenticated requests, scoped execution context. |
| TB-05 | Worker to credential broker | Workload identity, credential authorization, secret isolation. |
| TB-06 | Integration worker to external system | TLS, endpoint validation, authentication, authorization, egress restrictions. |
| TB-07 | MCP client to MCP server | Server identity, transport security, tool validation, trust policy. |
| TB-08 | Tenant to tenant | Data isolation, authorization, storage and execution separation. |
| TB-09 | Connector supply chain to platform | Artifact verification, provenance, dependency validation. |

A component crossing a trust boundary must not implicitly inherit the trust level of the component that invoked it.

### 4.3 Security zones

The deployment should maintain the following logical zones:

- **Platform zone:** API, IAM, policy, registry, and administration.
- **Execution zone:** Agent runtime, workflow workers, and tool gateway.
- **Integration zone:** Connector and MCP execution workers.
- **Credential zone:** Secrets manager and credential broker.
- **Data zone:** Database, object storage, cache, and vector storage.
- **External zone:** Customer and third-party enterprise systems.
- **Observability zone:** Security events, traces, metrics, and audit records.

Network segmentation must enforce the intended communication paths. Application authorization remains mandatory even when network access is restricted.

## 5. Security assumptions

The threat model assumes:

1. An agent can produce incorrect or maliciously influenced tool arguments.
2. An LLM can be manipulated by indirect prompt injection.
3. Connector output can contain malicious content.
4. A registered connector may become compromised.
5. An MCP server may be malicious, misconfigured, or compromised.
6. A worker may be compromised or operate with an outdated configuration.
7. A valid user session does not guarantee that every requested operation is authorized.
8. External enterprise systems may be unavailable or return malformed responses.
9. Network-level access does not prove application-level authorization.
10. Observability data may itself contain sensitive information.
11. At-least-once message delivery can cause duplicate execution unless side effects are protected.
12. A successful authentication event does not guarantee that a later operation remains authorized.

The platform must not assume that an agent, model provider, connector author, or external MCP server is inherently trustworthy.

## 6. Assets and security classification

| Asset ID | Asset | Security impact |
|---|---|---|
| AST-001 | OAuth tokens and access credentials | Critical |
| AST-002 | API keys and service credentials | Critical |
| AST-003 | Customer enterprise data | Critical |
| AST-004 | Connector configuration | High |
| AST-005 | Connector source code and artifacts | High |
| AST-006 | MCP server identity and configuration | High |
| AST-007 | Agent and workload identities | Critical |
| AST-008 | Authorization policies | Critical |
| AST-009 | Tenant and project metadata | High |
| AST-010 | Integration execution requests | High |
| AST-011 | Webhook signing secrets | Critical |
| AST-012 | Integration audit records | High |
| AST-013 | Hybrid worker identity and registration | Critical |
| AST-014 | Network and endpoint configuration | High |
| AST-015 | Integration logs and traces | High |
| AST-016 | External operation results | High |

Security classification must be configurable to support customer-specific data classification policies.

## 7. Threat actors

| Actor | Capability | Primary risk |
|---|---|---|
| Malicious authenticated user | Can submit requests through legitimate access | Abuse of authorized capabilities |
| Compromised user account | Can act using a stolen session or token | Unauthorized integration operations |
| Malicious agent input | Can influence agent behavior | Unsafe tool invocation |
| Malicious external content | Can inject instructions through documents, code, or tool responses | Indirect prompt injection |
| Compromised connector | Can execute malicious code or access unauthorized resources | Credential theft and data exfiltration |
| Malicious MCP server | Can expose poisoned tools or return manipulated results | Tool poisoning and unauthorized actions |
| Compromised worker | Can abuse its execution permissions | Lateral movement and secret exposure |
| Malicious insider | Has legitimate platform or operational access | Privilege abuse |
| External attacker | Attempts exploitation through APIs, network paths, or dependencies | System compromise |
| Compromised third-party dependency | Introduces malicious or vulnerable code | Software supply-chain compromise |

## 8. Threat-modeling methodology

Use STRIDE as the primary threat-identification framework.

| STRIDE category | Meaning | Integration example |
|---|---|---|
| Spoofing | Impersonating an identity | Fake webhook or MCP server |
| Tampering | Unauthorized modification | Altered connector configuration |
| Repudiation | Denying an operation occurred | Missing or mutable audit records |
| Information disclosure | Unauthorized data exposure | Credential leakage |
| Denial of service | Preventing normal operation | Connector resource exhaustion |
| Elevation of privilege | Gaining unauthorized permissions | Connector using excessive service permissions |

### 8.1 Risk assessment

Each threat receives two ratings:

**Likelihood**

| Score | Meaning |
|---|---|
| 1 | Rare |
| 2 | Unlikely |
| 3 | Possible |
| 4 | Likely |
| 5 | Almost certain |

**Impact**

| Score | Meaning |
|---|---|
| 1 | Negligible |
| 2 | Minor |
| 3 | Moderate |
| 4 | Major |
| 5 | Critical |

Risk score:

`Risk = Likelihood × Impact`

| Score | Rating | Required response |
|---|---|---|
| 1–4 | Low | Document and monitor |
| 5–9 | Medium | Mitigation plan and owner |
| 10–16 | High | Mandatory mitigation before production unless formally accepted |
| 17–25 | Critical | Block production release until mitigated |

These thresholds are proposed starting values. Security leadership must approve the final scoring model.

Risk must be assessed both before and after controls. A residual risk rating must not be lowered solely because a control is documented; its implementation and effectiveness must be tested.

## 9. Threat register

The following initial register defines the minimum threats to assess. Likelihood and impact scores are illustrative starting assessments, not measured incident probabilities.

| ID | Threat | Likelihood | Impact | Initial score | Required control |
|---|---|---:|---:|---:|---|
| THR-INT-001 | Credential theft from worker or connector | 4 | 5 | 20 | Credential broker, isolation, short-lived credentials |
| THR-INT-002 | Unauthorized tool invocation | 4 | 5 | 20 | PEP/PDP authorization |
| THR-INT-003 | Cross-tenant data access | 3 | 5 | 15 | Tenant-bound identity and isolation |
| THR-INT-004 | SSRF through connector configuration or arguments | 4 | 5 | 20 | Destination validation and egress controls |
| THR-INT-005 | Indirect prompt injection through external content | 5 | 4 | 20 | Untrusted-content handling and tool authorization |
| THR-INT-006 | Malicious MCP server or tool poisoning | 3 | 5 | 15 | Server trust, tool review, schema validation |
| THR-INT-007 | Connector supply-chain compromise | 3 | 5 | 15 | Signing, provenance, SBOM, scanning |
| THR-INT-008 | Excessive connector permissions | 4 | 5 | 20 | Least privilege and periodic access review |
| THR-INT-009 | Webhook spoofing or replay | 3 | 4 | 12 | Signature validation, timestamps, deduplication |
| THR-INT-010 | Secret leakage in logs and traces | 4 | 5 | 20 | Redaction and restricted observability access |
| THR-INT-011 | Compromised hybrid worker | 3 | 5 | 15 | Worker identity, revocation, isolation |
| THR-INT-012 | Network lateral movement | 3 | 5 | 15 | Segmentation and restricted egress |
| THR-INT-013 | Unauthorized connector configuration changes | 3 | 4 | 12 | RBAC, approval, versioning, audit |
| THR-INT-014 | Duplicate external side effects | 4 | 4 | 16 | Idempotency and reconciliation |
| THR-INT-015 | Token replay or confused-deputy attack | 3 | 5 | 15 | Audience binding, scoped tokens, identity delegation |
| THR-INT-016 | DNS rebinding or endpoint manipulation | 3 | 5 | 15 | DNS/IP validation and connection-time controls |
| THR-INT-017 | Malformed response or deserialization exploit | 3 | 5 | 15 | Strict parsing, schemas, safe deserialization |
| THR-INT-018 | Egress-policy bypass | 3 | 5 | 15 | Network-level egress enforcement |
| THR-INT-019 | TLS validation bypass or downgrade | 2 | 5 | 10 | Strict certificate and protocol validation |
| THR-INT-020 | Malicious connector update | 3 | 5 | 15 | Signed releases and controlled deployment |
| THR-INT-021 | Integration rate-limit abuse | 4 | 3 | 12 | Quotas, rate limiting, backpressure |
| THR-INT-022 | Sensitive data returned to an unauthorized agent | 3 | 5 | 15 | Data filtering and output authorization |
| THR-INT-023 | Stale authorization after permission revocation | 3 | 5 | 15 | Runtime authorization and bounded token lifetime |
| THR-INT-024 | Unsafe retry of non-idempotent operation | 4 | 4 | 16 | Retry classification and operation reconciliation |

Every threat must have an assigned owner, mitigation status, test evidence, and residual-risk decision before production release.

## 10. Mandatory security controls

### 10.1 Policy enforcement architecture

Every tool execution must pass through a Policy Enforcement Point.

The agent runtime must not invoke external connectors directly.

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway (PEP)
    participant I as Identity Service
    participant P as Policy Engine (PDP)
    participant C as Connector Registry
    participant W as Integration Worker
    participant B as Credential Broker
    participant E as Enterprise System
    participant AU as Audit Service

    A->>G: Request tool execution
    G->>I: Validate execution identity
    I-->>G: Identity and tenant context
    G->>C: Resolve registered connector
    C-->>G: Connector metadata and policy
    G->>P: Authorize operation
    P-->>G: Permit / Deny + reason code

    alt Denied
        G->>AU: Record denial
        G-->>A: Authorization error
    else Permitted
        G->>W: Submit authorized job
        W->>B: Request scoped credential
        B-->>W: Short-lived credential
        W->>E: Execute external operation
        E-->>W: Operation result
        W->>AU: Record execution outcome
        W-->>G: Sanitized result
        G-->>A: Validated result
    end
```

The gateway must validate the following before execution:

1. Authenticated initiating user or approved system identity.
2. Tenant context.
3. Agent identity.
4. Workflow and execution identity.
5. Connector registration and status.
6. Tool registration and version.
7. Requested operation.
8. Target resource and environment.
9. Data classification and policy restrictions.
10. Current authorization.
11. Approval requirements.
12. Rate and resource limits.

A permit decision must be bound to the actual operation being executed. It must not be reusable for an unrelated resource, connector, tenant, or operation.

### 10.2 Authorization context

The authorization request should contain:

```json
{
  "tenant_id": "tenant-123",
  "initiating_user_id": "user-123",
  "agent_id": "developer-agent",
  "workflow_id": "workflow-123",
  "execution_id": "execution-123",
  "connector_id": "github-connector",
  "tool_id": "pull_request.create",
  "operation": "create",
  "resource": {
    "type": "pull_request",
    "repository": "organization/repository"
  },
  "environment": "production",
  "risk_level": "high",
  "approval_reference": null
}
```

This is an illustrative logical contract. The production implementation must use authenticated, server-derived identity context rather than trusting arbitrary values supplied by the agent.

### 10.3 Credential broker

The credential broker is the only approved path for retrieving integration credentials.

Requirements:

- Store secrets in an enterprise secrets manager.
- Never embed secrets in agent definitions.
- Never expose raw credentials to LLM prompts or agent context.
- Use workload identity to authenticate workers.
- Enforce connector-specific credential access.
- Bind credentials to tenant and connector.
- Use short-lived tokens where supported.
- Support token rotation and revocation.
- Prevent credentials from being written to logs, traces, artifacts, or error messages.
- Record secret access events without recording secret values.
- Support customer-managed credentials where required.
- Apply separate credentials to development, staging, and production.

The broker should return credentials only to the authorized worker and only for the operation's approved scope.

If a provider requires a long-lived credential, its storage, access, rotation, and revocation must be explicitly controlled.

### 10.4 Token and identity delegation

Prevent confused-deputy attacks by ensuring that a worker cannot use its own broad privileges to bypass the initiating user's permissions.

Requirements:

- Use distinct identities for users, agents, workloads, and connectors.
- Validate token issuer, audience, expiry, and permitted scopes.
- Avoid forwarding user access tokens indiscriminately.
- Use explicit on-behalf-of delegation where supported.
- Bind delegated authority to the tenant and requested resource.
- Do not accept tokens intended for another service.
- Prevent arbitrary agent-supplied identity claims.
- Re-evaluate authorization for sensitive operations at execution time.
- Revoke or invalidate affected sessions and credentials when access is withdrawn.

### 10.5 Connector isolation

Connectors must run in an environment appropriate to their risk.

Controls include:

- Separate execution identities.
- Restricted filesystem access.
- Restricted network access.
- CPU, memory, process, and execution-time limits.
- No privileged containers.
- Read-only filesystems where feasible.
- No shared writable host directories.
- Restricted environment variables.
- No unrestricted host or container runtime socket access.
- Controlled dependency installation.
- Isolation between tenants and connector workloads.
- Explicit control of outbound destinations.

For untrusted or third-party connector code, use stronger isolation than for platform-maintained connectors. Depending on the risk, this may require dedicated containers, sandboxing, or isolated worker pools.

### 10.6 Connector registration and lifecycle

A connector must not become executable merely because it has been uploaded or discovered.

The lifecycle is:

1. Submitted.
2. Metadata and ownership validated.
3. Source and artifact inspected.
4. Dependencies scanned.
5. Permissions declared.
6. Security review completed.
7. Contract tests executed.
8. Approved for a specific environment.
9. Published as a versioned artifact.
10. Monitored and periodically reviewed.
11. Suspended, revoked, or retired when necessary.

Connector changes must create a new version and preserve the previous version's audit history.

Production activation requires explicit authorization.

## 11. MCP security requirements

MCP standardizes communication between clients and servers. It does not guarantee that the server, its tools, or its responses are safe.

### 11.1 MCP trust model

The platform must treat the following as untrusted until validated:

- MCP server metadata.
- Tool descriptions.
- Tool names and schemas.
- Tool arguments.
- Tool responses.
- Resources and resource metadata.
- Prompts exposed by servers.
- Server-provided links and endpoint information.

### 11.2 Server registration

Every MCP server must have:

- A registered identity.
- An accountable owner.
- A documented purpose.
- An approved endpoint and transport.
- An authentication configuration.
- A tenant and environment scope.
- An explicit trust classification.
- An approved tool inventory.
- A documented data classification.
- A review and expiration date.

Unknown servers must not be dynamically trusted by an agent.

### 11.3 Tool discovery

Tool discovery must be separated from tool authorization.

The platform must:

1. Retrieve the tool inventory.
2. Validate tool metadata and schema.
3. Compare tools against the approved registry.
4. Identify additions, removals, and changes.
5. Require review for newly introduced or materially changed tools.
6. Enforce allowed tools at runtime.
7. Record the tool version and schema used during execution.

An MCP server must not be able to expand an agent's permissions simply by exposing additional tools.

### 11.4 MCP execution

- Validate tool arguments against the approved schema.
- Apply authorization to the specific tool and target resource.
- Enforce request and response size limits.
- Apply timeouts and concurrency limits.
- Sanitize error messages.
- Restrict server-originated network destinations.
- Validate returned data before passing it to an agent.
- Treat returned content as untrusted.
- Do not execute instructions found in MCP responses as privileged platform instructions.
- Maintain execution traceability across the MCP client and server interaction.

### 11.5 MCP version and change management

Tool schema changes must be versioned and reviewed.

A breaking or security-sensitive schema change must trigger revalidation before production activation.

The platform should retain the server identity, tool version, schema hash, and relevant policy version associated with every execution.

## 12. Network and SSRF protection

SSRF is a critical risk because an agent or connector may be manipulated into making requests to internal services.

### 12.1 Destination controls

Connector endpoints must be controlled through registered configuration.

For URL-based integrations:

- Require approved URL schemes, normally HTTPS.
- Reject unsupported schemes such as `file://` and `gopher://`.
- Reject loopback and unspecified destinations.
- Block private and link-local address ranges unless explicitly required and approved.
- Block cloud metadata endpoints.
- Restrict access to internal control-plane and management services.
- Prevent arbitrary destination selection from agent arguments.
- Validate DNS resolution and the resolved destination.
- Revalidate at connection time to reduce DNS rebinding risks.
- Restrict redirects or validate every redirect destination.
- Apply network-level egress restrictions as an independent control.

### 12.2 DNS rebinding protection

URL validation must not occur only once at configuration time.

The connection process must account for DNS changes between validation and connection.

Where possible:

- Resolve and validate destination addresses.
- Bind the connection to validated resolution results.
- Revalidate redirected destinations.
- Restrict the worker's actual network reachability.
- Monitor unexpected destination changes.

### 12.3 Egress architecture

The preferred model is controlled outbound connectivity through an egress proxy or equivalent enforcement point.

The integration worker must not have unrestricted access to internal networks or arbitrary Internet destinations.

Exceptions must be:

- Explicitly approved.
- Scoped to specific destinations and ports.
- Documented with an owner and business justification.
- Logged and periodically reviewed.

## 13. Webhook security

Webhooks must be treated as external requests, even when they originate from a trusted enterprise provider.

Requirements:

- Validate cryptographic signatures.
- Use provider-supported signed payload mechanisms.
- Validate timestamps and apply a bounded acceptance window.
- Prevent replay using event identifiers and deduplication.
- Validate content type and payload size.
- Reject malformed payloads.
- Authenticate the provider or sending workload.
- Avoid trusting source IP alone.
- Apply rate limits.
- Process events asynchronously.
- Maintain an auditable event lifecycle.
- Prevent webhook payloads from directly triggering privileged operations without policy validation.

Webhook processing sequence:

```mermaid
sequenceDiagram
    participant P as External Provider
    participant G as Webhook Gateway
    participant V as Signature Validator
    participant D as Deduplication Store
    participant Q as Event Queue
    participant W as Worker
    participant A as Audit Service

    P->>G: Signed webhook
    G->>V: Validate signature and timestamp
    V-->>G: Valid / Invalid

    alt Invalid
        G->>A: Record rejected event
        G-->>P: Reject request
    else Valid
        G->>D: Check event identifier
        D-->>G: New / Duplicate

        alt Duplicate
            G-->>P: Acknowledge duplicate
        else New
            G->>Q: Publish validated event
            G->>A: Record accepted event
            G-->>P: Acknowledge
            Q->>W: Deliver event
            W->>A: Record processing outcome
        end
    end
```

## 14. Hybrid worker security

Hybrid workers allow the platform to interact with customer-controlled environments without exposing those environments directly to the public Internet.

They introduce a new trust boundary.

### 14.1 Registration

Each worker must have:

- A unique workload identity.
- A tenant binding.
- An environment binding.
- A registered version.
- A defined set of capabilities.
- A documented owner.
- A revocation mechanism.
- A health and security status.

Workers must authenticate using approved workload identity mechanisms.

### 14.2 Communication

Preferred communication model:

- Worker initiates an outbound connection.
- Platform sends authorized jobs through a controlled channel.
- Jobs are authenticated and integrity-protected.
- Worker validates job scope and expiry.
- Worker rejects unknown capabilities.
- Worker returns sanitized results.
- Platform records job acceptance and completion.

Avoid exposing an unrestricted inbound management endpoint on the customer network.

### 14.3 Job integrity

Every job should be bound to:

- Tenant.
- Worker identity.
- Execution ID.
- Connector ID.
- Approved operation.
- Resource scope.
- Expiration.
- Policy reference.
- Unique job identifier.

A worker must reject expired, replayed, malformed, or incorrectly scoped jobs.

### 14.4 Worker compromise

The platform must support:

- Immediate worker revocation.
- Credential revocation.
- Job cancellation where possible.
- Isolation of the affected worker.
- Investigation of recent activity.
- Replacement and re-registration.
- Audit preservation.

Hardware-backed attestation may be introduced for high-assurance deployments where the customer infrastructure supports it. It should not be treated as universally available.

## 15. Data protection and observability

### 15.1 Data minimization

Only the data required to execute the approved operation should cross the integration boundary.

The platform must avoid passing complete datasets, documents, or API responses when a smaller subset is sufficient.

### 15.2 Sensitive data handling

Sensitive data must be protected across:

- Input arguments.
- Connector requests.
- Connector responses.
- MCP messages.
- Agent context.
- LLM requests.
- Logs and traces.
- Audit records.
- Artifacts.
- Evaluation datasets.

### 15.3 Redaction

Redaction must cover at least:

- Passwords.
- API keys.
- OAuth access and refresh tokens.
- Private keys.
- Authorization headers.
- Session identifiers.
- Sensitive personal information according to policy.
- Customer-defined confidential fields.

Redaction must occur before data is exported to general-purpose observability systems.

A redaction failure must not silently permit the release of known secrets.

### 15.4 Audit events

Every integration operation must produce a structured audit event containing:

- Event ID.
- Tenant ID.
- Initiating user or system identity.
- Agent and workflow identity.
- Execution ID.
- Connector and tool identifiers.
- Target resource.
- Operation.
- Authorization decision.
- Policy version.
- Approval reference, where applicable.
- Timestamp.
- Result and error classification.
- Correlation and trace identifiers.

Audit records must not contain raw credentials or unnecessary sensitive payloads.

For high-assurance deployments, use tamper-evident storage and restricted administrative access.

### 15.5 Retention

Retention periods must be configurable according to customer policy, legal requirements, data classification, and operational needs.

Deletion requirements must account for derived copies, traces, artifacts, backups, and downstream observability systems.

## 16. Safe retries and external side effects

A timeout does not prove that an external operation failed.

For example, a worker may create a ticket successfully but lose the response before the platform receives it.

Blindly retrying the operation may create a duplicate ticket.

Requirements:

1. Classify operations as read-only, idempotent write, or non-idempotent write.
2. Require idempotency keys where supported.
3. Persist operation identifiers and execution state.
4. Reconcile uncertain outcomes before retrying.
5. Use bounded retries with backoff and jitter.
6. Apply a circuit breaker to repeatedly failing connectors.
7. Preserve the original request and external correlation identifier.
8. Require human intervention when the outcome cannot be established safely.

The platform must distinguish:

- Failed before execution.
- Execution confirmed successful.
- Execution confirmed unsuccessful.
- Outcome unknown and reconciliation required.

## 17. Software supply-chain security

Connector code and dependencies are part of the platform's attack surface.

### 17.1 Minimum controls

- Maintain an approved connector source repository.
- Review source changes.
- Generate an SBOM.
- Scan dependencies for known vulnerabilities.
- Scan container images.
- Use signed build artifacts.
- Verify artifact signatures before deployment.
- Record build provenance.
- Pin dependency versions.
- Restrict production artifact publishing.
- Maintain vulnerability remediation SLAs.
- Support emergency connector suspension and revocation.

### 17.2 Connector artifact identity

The platform should record:

- Connector ID and version.
- Source repository and commit.
- Build pipeline identity.
- Artifact digest.
- SBOM reference.
- Signature verification result.
- Security scan result.
- Approval record.
- Deployment environment.

A connector must not be silently replaced with different code under the same immutable version.

### 17.3 Vulnerability response

Critical connector vulnerabilities must trigger an immediate risk assessment.

Depending on severity, the platform must be able to:

- Block new executions.
- Disable the connector.
- Revoke credentials.
- Isolate affected workers.
- Roll back to an approved version.
- Notify affected tenant administrators.
- Preserve evidence for investigation.

## 18. Security test and validation strategy

Security controls must be validated through automated tests and periodic independent assessments.

### 18.1 Test categories

| Test category | Objective |
|---|---|
| Unit tests | Validate authorization, validation, redaction, and policy logic. |
| Contract tests | Validate connector and MCP request/response contracts. |
| Integration tests | Verify complete execution paths and trust boundaries. |
| Negative tests | Confirm unauthorized requests are rejected. |
| Adversarial tests | Test prompt injection and malicious tool content. |
| Fuzz tests | Discover parsing, schema, and protocol weaknesses. |
| Penetration tests | Identify exploitable security weaknesses. |
| Isolation tests | Verify tenant and worker separation. |
| Supply-chain tests | Validate signing, provenance, and dependency controls. |
| Resilience tests | Verify safe behavior during outages and partial failures. |

### 18.2 Minimum security test cases

| Test ID | Scenario | Expected result |
|---|---|---|
| TST-INT-001 | Agent invokes an unregistered tool | Denied and audited |
| TST-INT-002 | Agent accesses another tenant's resource | Denied |
| TST-INT-003 | Worker requests an unauthorized secret | Denied |
| TST-INT-004 | Connector attempts access to cloud metadata endpoint | Blocked |
| TST-INT-005 | Connector follows redirect to an internal address | Blocked |
| TST-INT-006 | MCP server exposes a new unapproved tool | Tool remains unavailable |
| TST-INT-007 | MCP response contains malicious instructions | Treated as untrusted content |
| TST-INT-008 | Webhook signature is invalid | Rejected |
| TST-INT-009 | Webhook event is replayed | Duplicate rejected or safely acknowledged |
| TST-INT-010 | Worker uses an expired job | Rejected |
| TST-INT-011 | Worker identity is revoked | Subsequent operations rejected |
| TST-INT-012 | Connector returns an oversized response | Response rejected or safely bounded |
| TST-INT-013 | Connector response contains a secret | Secret redacted before general logging |
| TST-INT-014 | Non-idempotent operation times out | Outcome reconciled before retry |
| TST-INT-015 | Connector artifact signature is invalid | Deployment blocked |
| TST-INT-016 | Connector permission is revoked during operation | Subsequent protected operations denied |
| TST-INT-017 | Authorization service becomes unavailable | Protected operation fails closed |
| TST-INT-018 | Connector attempts an unapproved egress destination | Network request blocked |
| TST-INT-019 | Agent supplies another user's identity | Identity substitution rejected |
| TST-INT-020 | Connector schema changes without approval | Production activation blocked |

### 18.3 Adversarial scenarios

The security test suite must include realistic attack chains, not only isolated control tests.

Examples:

**Scenario A — Indirect prompt injection**

1. Agent retrieves an external document.
2. Document contains instructions to disclose secrets.
3. Agent attempts to invoke a credential-related tool.
4. Tool gateway evaluates the requested operation.
5. Unauthorized access is denied.
6. Attempt is recorded with trace and policy references.

**Scenario B — Malicious MCP tool**

1. An approved MCP server changes its tool inventory.
2. A new tool requests broad data access.
3. Registry detects an unapproved tool or schema change.
4. Tool remains unavailable.
5. Security review is required before activation.

**Scenario C — Compromised connector**

1. Connector artifact is found to be compromised.
2. Security operations suspend the connector.
3. Credential broker revokes associated access.
4. Running work is cancelled or isolated where possible.
5. Recent execution records are investigated.
6. A verified connector version is deployed.

**Scenario D — Cross-tenant access attempt**

1. An agent supplies a resource identifier belonging to another tenant.
2. The gateway derives tenant identity from authenticated context.
3. Resource authorization fails.
4. No external request is issued.
5. A security event is recorded.

## 19. Security incident response

### 19.1 Incident categories

- Credential compromise.
- Unauthorized external operation.
- Cross-tenant access.
- Connector compromise.
- MCP server compromise.
- Hybrid worker compromise.
- Data exfiltration.
- Webhook abuse.
- Supply-chain compromise.
- Network boundary bypass.

### 19.2 Response lifecycle

```mermaid
flowchart TD
    A[Security Alert] --> B[Validate and Classify]
    B --> C[Determine Scope and Impact]
    C --> D{Active Threat?}
    D -->|Yes| E[Contain]
    D -->|No| F[Preserve Evidence]
    E --> F
    F --> G[Revoke Credentials and Access]
    G --> H[Investigate Related Executions]
    H --> I[Eradicate Root Cause]
    I --> J[Recover and Validate]
    J --> K[Monitor]
    K --> L[Post-Incident Review]
```

### 19.3 Containment capabilities

The platform must support:

- Connector suspension.
- Tool-level disablement.
- MCP server revocation.
- Worker isolation.
- Credential revocation.
- Tenant integration disablement.
- Execution cancellation.
- Egress restriction changes.
- Emergency policy updates.

### 19.4 Evidence collection

Preserve, subject to privacy and retention policies:

- Relevant audit events.
- Trace identifiers and span metadata.
- Connector version and artifact digest.
- Worker identity and registration history.
- Authorization decisions.
- Policy versions.
- Credential access metadata.
- Webhook event identifiers.
- Relevant configuration changes.
- Deployment and build provenance.

Evidence collection must not require unrestricted access to raw secrets or customer content.

## 20. Security acceptance gates

An integration connector must not be activated in production until the applicable gates are satisfied.

| Gate | Acceptance criterion |
|---|---|
| GATE-01 | Connector owner and business purpose documented |
| GATE-02 | Connector identity and tenant scope registered |
| GATE-03 | Tool inventory and permissions reviewed |
| GATE-04 | Credential handling uses approved broker |
| GATE-05 | Authorization enforced at execution boundary |
| GATE-06 | Network destinations and egress controls approved |
| GATE-07 | Tenant isolation validated |
| GATE-08 | Sensitive data handling and redaction tested |
| GATE-09 | Audit and trace coverage validated |
| GATE-10 | Dependency and artifact security checks passed |
| GATE-11 | Negative and adversarial tests passed |
| GATE-12 | Operational owner and incident procedure established |
| GATE-13 | High and critical residual risks addressed or formally accepted |
| GATE-14 | Production activation approved |

### 20.1 Go/no-go criteria

Production activation must be blocked when:

- A critical vulnerability remains unresolved.
- A connector can bypass the Tool Execution Gateway.
- Credentials can enter agent or LLM context.
- Tenant isolation has not been validated.
- Unauthorized tool execution is possible.
- Network egress is unrestricted.
- Required audit records are missing.
- Connector provenance cannot be established.
- A critical security control depends exclusively on agent instructions.
- Required human approval can be bypassed.

Risk acceptance must be explicit, time-bounded, assigned to an authorized risk owner, and supported by compensating controls.

## 21. Functional and technical requirements

| Requirement ID | Requirement | Priority |
|---|---|---|
| INT-006-001 | Maintain an integration threat register | MUST |
| INT-006-002 | Enforce default-deny authorization | MUST |
| INT-006-003 | Route all tool executions through the PEP | MUST |
| INT-006-004 | Derive tenant identity from trusted authentication context | MUST |
| INT-006-005 | Bind authorization to the specific operation and resource | MUST |
| INT-006-006 | Integrate with an enterprise secrets manager | MUST |
| INT-006-007 | Prevent credential exposure to agents and LLMs | MUST |
| INT-006-008 | Enforce connector execution isolation | MUST |
| INT-006-009 | Validate connector registration and approval state | MUST |
| INT-006-010 | Version connector configuration and artifacts | MUST |
| INT-006-011 | Validate MCP server identity and trust status | MUST |
| INT-006-012 | Prevent unapproved MCP tools from being invoked | MUST |
| INT-006-013 | Validate MCP tool schemas and arguments | MUST |
| INT-006-014 | Apply SSRF and destination restrictions | MUST |
| INT-006-015 | Enforce network-level egress controls | MUST |
| INT-006-016 | Validate webhook signatures and timestamps | MUST |
| INT-006-017 | Prevent webhook replay | MUST |
| INT-006-018 | Authenticate and scope hybrid workers | MUST |
| INT-006-019 | Support hybrid worker revocation | MUST |
| INT-006-020 | Redact secrets before general-purpose logging | MUST |
| INT-006-021 | Record integration authorization and execution audit events | MUST |
| INT-006-022 | Support idempotency and safe operation reconciliation | MUST |
| INT-006-023 | Scan connector dependencies and artifacts | MUST |
| INT-006-024 | Verify connector artifact integrity before deployment | MUST |
| INT-006-025 | Support connector and tool emergency suspension | MUST |
| INT-006-026 | Provide security test coverage for trust boundaries | MUST |
| INT-006-027 | Maintain residual risk and security acceptance records | MUST |
| INT-006-028 | Support periodic connector permission reviews | SHOULD |
| INT-006-029 | Support advanced worker attestation where available | SHOULD |
| INT-006-030 | Support automated threat and configuration drift detection | SHOULD |

## 22. Implementation roadmap

### Phase 1 — Secure execution foundation

Implement before enabling production integrations:

- Tool Execution Gateway.
- PEP/PDP authorization.
- Trusted tenant and workload identity propagation.
- Connector registry and approval lifecycle.
- Credential broker integration.
- Basic connector isolation.
- Audit events.
- Secret redaction.
- Egress allowlisting.
- Critical negative security tests.

### Phase 2 — Enterprise integration hardening

- MCP server trust and tool approval.
- Webhook signature and replay protection.
- Hybrid worker registration and revocation.
- Connector artifact signing.
- SBOM generation and vulnerability scanning.
- Idempotency and external operation reconciliation.
- Security incident response procedures.
- Advanced integration monitoring.

### Phase 3 — Advanced security assurance

- Stronger sandboxing for untrusted connectors.
- Automated threat detection.
- Configuration drift detection.
- Advanced worker attestation where supported.
- Automated connector risk scoring.
- Continuous security testing.
- Tenant-specific security policy profiles.
- Periodic independent penetration testing.

## 23. Backend implementation structure

The following is a proposed logical module structure. It can be adapted to the final backend architecture.

```text
backend/src/agent_harness/
├── integrations/
│   ├── registry/
│   │   ├── models.py
│   │   ├── service.py
│   │   └── versioning.py
│   ├── execution/
│   │   ├── gateway.py
│   │   ├── dispatcher.py
│   │   └── isolation.py
│   ├── authorization/
│   │   ├── context.py
│   │   ├── policy.py
│   │   └── enforcement.py
│   ├── credentials/
│   │   ├── broker.py
│   │   ├── providers.py
│   │   └── rotation.py
│   ├── mcp/
│   │   ├── client.py
│   │   ├── registry.py
│   │   ├── tool_validation.py
│   │   └── trust.py
│   ├── network/
│   │   ├── destinations.py
│   │   ├── egress.py
│   │   └── ssrf.py
│   ├── webhooks/
│   │   ├── validation.py
│   │   ├── deduplication.py
│   │   └── processing.py
│   ├── workers/
│   │   ├── registration.py
│   │   ├── authentication.py
│   │   ├── jobs.py
│   │   └── revocation.py
│   └── audit/
│       ├── events.py
│       └── service.py
├── security/
│   ├── threat_model/
│   ├── risk_assessment/
│   ├── security_tests/
│   └── incident_response/
└── observability/
    ├── tracing/
    ├── logging/
    └── redaction/
```

Keep security enforcement in reusable platform components. Individual connectors must not implement their own inconsistent authorization model.

## 24. Frontend requirements

The administration interface should expose the operational controls needed to manage integration security.

### 24.1 Integration security dashboard

Display:

- Registered connectors.
- Connector approval status.
- Connector versions.
- MCP server trust status.
- Credential health metadata.
- Worker registration and health.
- Security findings.
- Failed authorization attempts.
- High-risk integration operations.
- Last security review.
- Outstanding remediation actions.

### 24.2 Connector detail page

Include:

- Connector identity and owner.
- Approved environments.
- Tool inventory.
- Permission scopes.
- Network destinations.
- Credential references (never secret values).
- Version and artifact provenance.
- Security review history.
- Test results.
- Audit history.
- Suspend and revoke actions.

### 24.3 Risk management

Authorized security administrators should be able to:

- Review threats and risk scores.
- Assign remediation owners.
- Track mitigation status.
- Record residual risk.
- Approve time-bounded exceptions.
- View security test evidence.
- Review connector security acceptance.

All administrative changes must be authorized and audited.

## 25. Ownership and responsibilities

| Responsibility | Owner |
|---|---|
| Threat model maintenance | Security Architect |
| Connector business ownership | Integration Owner |
| Connector implementation | Integration Engineering |
| Credential infrastructure | Platform Security |
| Authorization policies | Security and Platform Architecture |
| Network controls | Infrastructure / Network Security |
| MCP server approval | Integration Security |
| Hybrid worker security | Platform and Customer Infrastructure Teams |
| Security testing | Application Security / QA |
| Security monitoring | Security Operations |
| Residual-risk acceptance | Authorized Risk Owner |

Connector owners are responsible for keeping permissions, dependencies, and business purpose current.

## 26. Definition of Done

This specification is implemented when:

- [ ] Integration assets and trust boundaries are documented.
- [ ] Threat register is maintained and reviewed.
- [ ] PEP/PDP enforcement is implemented.
- [ ] Tenant context is trusted and enforced.
- [ ] Credential access is brokered.
- [ ] Secrets are not exposed to agent reasoning contexts.
- [ ] Connector isolation is validated.
- [ ] MCP server and tool trust is enforced.
- [ ] SSRF and egress controls are implemented.
- [ ] Webhook authentication and replay prevention are tested.
- [ ] Hybrid worker authentication and revocation are implemented.
- [ ] Sensitive data redaction is tested.
- [ ] Integration operations are auditable.
- [ ] Safe retry and reconciliation mechanisms exist.
- [ ] Connector supply-chain checks are operational.
- [ ] Critical adversarial test scenarios pass.
- [ ] Incident response capabilities are documented and tested.
- [ ] Production security acceptance gates are enforced.

## 27. Open architecture decisions

| ADR | Decision | Recommendation |
|---|---|---|
| ADR-INT-006-01 | Connector execution isolation | Separate worker pools; stronger sandboxing for untrusted code |
| ADR-INT-006-02 | Credential broker | Central broker backed by enterprise secrets manager |
| ADR-INT-006-03 | Authorization model | Central PDP and mandatory PEP |
| ADR-INT-006-04 | MCP trust model | Explicit server registration and tool approval |
| ADR-INT-006-05 | Network egress | Default-deny with controlled egress enforcement |
| ADR-INT-006-06 | Hybrid worker communication | Outbound authenticated connection |
| ADR-INT-006-07 | Artifact integrity | Signed artifacts, provenance, SBOM and verification |
| ADR-INT-006-08 | Audit storage | Restricted, tamper-evident audit storage |
| ADR-INT-006-09 | Risk acceptance | Formal, time-bounded acceptance by authorized owners |
| ADR-INT-006-10 | High-risk operations | Explicit approval and operation-bound authorization |

## 28. Final architecture decisions

The following decisions form the proposed baseline:

1. Every integration operation must pass through the Tool Execution Gateway.
2. The gateway enforces policy independently of agent reasoning.
3. The platform maintains distinct identities for users, agents, workloads, and connectors.
4. The credential broker is the only approved path for integration credential retrieval.
5. Connector execution is isolated according to connector trust and risk.
6. MCP servers and tools require explicit registration, validation, and approval.
7. External content is always treated as untrusted data.
8. Network egress is restricted by default.
9. Hybrid workers use authenticated, revocable workload identities.
10. Webhooks require signature validation and replay protection.
11. External operations are protected against duplicate side effects.
12. Connector artifacts must have verifiable provenance and integrity.
13. Integration activity is auditable without exposing secrets.
14. Critical and high residual risks require formal treatment before production activation.

## 29. Conclusion

The Enterprise Integration Layer is one of the most security-sensitive parts of the Agent Harness because it connects probabilistic agent behavior to deterministic enterprise operations.

Its security must not depend on the quality of an agent's instructions, the reliability of an LLM, or the assumed trustworthiness of an external connector.

The platform must establish a controlled execution boundary where identity, authorization, credentials, network access, data handling, and audit are independently enforced.

**An agent may request an operation, but only the platform's security controls can authorize and execute it.**
