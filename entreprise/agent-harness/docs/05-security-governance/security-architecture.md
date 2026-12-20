# Security Architecture

## 1. Purpose

This document defines the security architecture for the Agent Harness platform.

The platform executes autonomous and semi-autonomous AI agents that interact with enterprise systems, data, APIs, repositories, and business workflows. These capabilities introduce security risks beyond those found in conventional web applications.

The security architecture establishes a defense-in-depth model to protect:

- Human and workload identities.
- Agent identities and capabilities.
- Enterprise credentials and secrets.
- Tenant data and business information.
- Agent definitions and workflow configurations.
- Tool execution and enterprise integrations.
- LLM interactions and retrieved content.
- Execution state, checkpoints, and artifacts.
- Platform infrastructure and operational services.
- Audit records and security telemetry.

The architecture aims to ensure that agents can operate effectively without receiving unrestricted access to enterprise resources.

## 2. Security Objectives

The platform must satisfy the following security objectives:

| Objective | Description |
|---|---|
| Confidentiality | Prevent unauthorized disclosure of enterprise data, credentials, prompts, outputs, and artifacts. |
| Integrity | Protect agent definitions, policies, workflow state, execution results, and enterprise resources against unauthorized modification. |
| Availability | Protect platform services and execution infrastructure against failures, abuse, and resource exhaustion. |
| Identity Assurance | Establish trusted identities for users, agents, workloads, and connectors. |
| Authorization | Ensure every protected operation is explicitly authorized. |
| Tenant Isolation | Prevent unauthorized cross-tenant access. |
| Accountability | Attribute actions and decisions to the responsible identities and executions. |
| Governance | Enforce enterprise policies and operational restrictions. |
| Resilience | Contain failures and recover securely. |
| Explainability | Provide structured evidence of security decisions and execution actions without exposing hidden model reasoning. |

## 3. Security Architecture Principles

### 3.1 Zero Trust

No user, agent, workload, connector, network, or service is trusted automatically.

Every protected request must establish identity and authorization.

### 3.2 Defense in Depth

Security must be implemented at multiple independent layers.

A failure in one security control must not automatically expose the platform or enterprise systems.

### 3.3 Least Privilege

Users, agents, workloads, and connectors receive only the access required for their responsibilities.

### 3.4 Default Deny

Operations are rejected unless the applicable authorization policy explicitly permits them.

### 3.5 Secure by Design

Security requirements are incorporated into architecture, development, testing, deployment, and operations.

### 3.6 Separation of Duties

Sensitive operations must not depend on a single unrestricted identity or autonomous agent.

### 3.7 Assume Breach

The platform must be designed to detect, contain, investigate, and recover from compromised identities, agents, workloads, or connectors.

### 3.8 External Content Is Untrusted

Content retrieved from repositories, documents, websites, databases, MCP servers, and other external sources must be treated as untrusted data.

It must never automatically become an instruction with higher authority than platform policies or agent definitions.

### 3.9 Security Enforcement Is Independent of Agent Reasoning

The LLM and agent instructions cannot be trusted to enforce permissions.

Security decisions must be enforced by platform-controlled components.

## 4. Security Architecture Overview

Security is a cross-cutting capability applied across all platform layers.

The architecture contains the following security domains:

1. Identity and Access Management.
2. Authorization and Policy Enforcement.
3. Agent and Tool Security.
4. Input and Output Guardrails.
5. Data Protection and Privacy.
6. Enterprise Integration Security.
7. LLM and Model Security.
8. Workflow and Human Approval Security.
9. Infrastructure and Network Security.
10. Audit, Observability, and Incident Response.
11. Supply Chain and Software Security.
12. Operational Resilience.

### 4.1 High-Level Security Architecture

```mermaid
flowchart TB
    USER["Human Users"]
    EXT["Enterprise Systems"]
    IDP["Enterprise Identity Provider"]

    subgraph PLATFORM["Agent Harness Platform"]
        subgraph PRESENTATION["Presentation Layer"]
            UI["React Frontend"]
        end

        subgraph CONTROL["Control Plane"]
            API["API Gateway"]
            IAM["Identity and Access Management"]
            AUTHZ["Authorization and Policy Engine"]
            ADMIN["Platform Administration"]
        end

        subgraph HARNESS["Agent Harness Core"]
            REG["Agent Registry"]
            RUNTIME["Agent Runtime"]
            WF["Workflow Engine"]
            TG["Tool Gateway"]
            GR["Guardrails"]
        end

        subgraph EXECUTION["Execution Infrastructure"]
            WORKERS["Execution Workers"]
            BROKER["Message Broker"]
            DB["PostgreSQL"]
            CACHE["Redis"]
            STORAGE["Object Storage"]
        end

        subgraph INTEGRATION["Enterprise Integration Layer"]
            IG["Integration Gateway"]
            CR["Connector Registry"]
            CB["Credential Broker"]
            ADAPTER["Connector Adapters"]
        end

        subgraph CROSS["Cross-Cutting Security"]
            AUDIT["Security Audit"]
            OBS["Observability"]
            SECRETS["Secrets Manager"]
        end
    end

    LLM["LLM Providers"]

    USER --> UI
    UI --> API
    IDP --> IAM
    API --> IAM
    API --> AUTHZ
    AUTHZ --> REG
    AUTHZ --> RUNTIME

    REG --> RUNTIME
    RUNTIME --> GR
    RUNTIME --> WF
    RUNTIME --> TG
    TG --> AUTHZ

    WF --> BROKER
    BROKER --> WORKERS
    WORKERS --> DB
    WORKERS --> STORAGE
    WORKERS --> CACHE

    TG --> IG
    IG --> CR
    IG --> CB
    CB --> SECRETS
    IG --> ADAPTER
    ADAPTER --> EXT

    RUNTIME --> LLM

    IAM --> AUDIT
    AUTHZ --> AUDIT
    GR --> AUDIT
    IG --> AUDIT

    RUNTIME --> OBS
    WF --> OBS
    WORKERS --> OBS
```

This is a logical architecture. Components may be deployed together initially while maintaining independent security responsibilities.

## 5. Trust Boundaries

A trust boundary separates components with different security assumptions, privileges, or ownership.

The platform must explicitly identify these boundaries.

### 5.1 Primary Trust Boundaries

| Boundary | Description | Security requirement |
|---|---|---|
| User to Frontend | Browser and user interaction. | Secure authentication, session protection, input validation. |
| Frontend to Control Plane | External API requests. | Token validation, authorization, rate limiting. |
| Control Plane to Execution Plane | Asynchronous execution submission. | Authenticated service communication and trusted execution context. |
| Harness to LLM Provider | External model inference. | Provider authorization, data minimization, model access controls. |
| Agent Runtime to Tool Gateway | Agent-generated operation requests. | Tool validation, policy enforcement, argument validation. |
| Tool Gateway to Integration Layer | Enterprise operation requests. | Authenticated service identity and independent authorization. |
| Integration Layer to Enterprise Systems | External enterprise connectivity. | Scoped connector credentials and resource-level authorization. |
| Workers to Persistence | Execution state and artifacts. | Service identity, tenant isolation, encryption, access control. |
| Platform to Secrets Manager | Credential retrieval. | Workload authentication and restricted secret access. |

### 5.2 Trust Boundary Diagram

```mermaid
flowchart LR
    USER["User / Browser"]

    subgraph TRUSTED_PLATFORM["Controlled Platform Environment"]
        API["Control Plane"]
        CORE["Agent Harness Core"]
        WORKER["Execution Workers"]
        TOOL["Tool Gateway"]
        INTEGRATION["Integration Layer"]
        DATA["Platform Data Stores"]
        VAULT["Secrets Manager"]
    end

    LLM["External LLM Provider"]
    ENTERPRISE["Enterprise Systems"]

    USER -->|"Untrusted input"| API
    API -->|"Authenticated request"| CORE
    CORE -->|"Authorized execution"| WORKER
    WORKER --> TOOL
    TOOL -->|"Authorized operation"| INTEGRATION
    INTEGRATION --> VAULT
    INTEGRATION --> ENTERPRISE
    CORE --> LLM
    WORKER --> DATA
```

Even within the controlled platform environment, internal components must authenticate and enforce authorization.

A trusted network does not eliminate the need for service authentication.

## 6. Security Responsibilities by Layer

| Component | Security responsibility |
|---|---|
| Frontend | Secure session handling, input validation, authorized UI capabilities. |
| API Gateway | Authentication, request validation, rate limiting, API authorization. |
| IAM | Identity lifecycle and authentication. |
| Authorization Service | RBAC, ABAC, policy decisions. |
| Agent Registry | Agent identity, version integrity, capability metadata. |
| Agent Runtime | Agent identity enforcement, execution limits, secure context. |
| Workflow Engine | Workflow permissions, state transitions, approval gates. |
| Guardrails | Input, output, tool, data, and operational restrictions. |
| Tool Gateway | Mandatory authorization and controlled tool execution. |
| Integration Layer | Enterprise authentication, connector authorization, credential isolation. |
| LLM Gateway | Model access, provider policies, usage restrictions, data controls. |
| Execution Workers | Secure workload execution, isolation, resource limits. |
| Persistence Layer | Tenant isolation, encryption, integrity, access control. |
| Secrets Manager | Credential storage, retrieval, rotation, revocation. |
| Observability | Security telemetry, execution traces, alerting. |
| Audit Service | Security event recording and audit integrity. |

Security responsibilities must be enforced at the relevant component boundary, not merely documented as responsibilities.

## 7. Identity and Access Security

Identity and Access Management is a foundational security capability.

The platform must distinguish:

1. Human identity.
2. Agent identity.
3. Workload identity.
4. Connector identity.

### 7.1 Authentication

Recommended standards:

- OpenID Connect for human authentication.
- OAuth 2.0 for delegated authorization.
- Workload identity federation for service authentication where supported.
- mTLS where appropriate.
- MFA for privileged operations.

### 7.2 Authorization

Authorization must use:

- RBAC for role-based permissions.
- ABAC for contextual restrictions.
- Resource-level authorization.
- Tenant-level authorization.
- Policy enforcement at protected operation boundaries.

### 7.3 Security Requirements

- No implicit privilege inheritance.
- No shared unrestricted administrative identities.
- No credentials embedded in agent definitions.
- No arbitrary tenant identity supplied by the client.
- No direct enterprise credential access from agents.
- No privileged operation without explicit authorization.

Refer to:

- `identity-and-access-management-architecture.md`
- `authorization-model.md`

## 8. Agent Security

Agents introduce unique security concerns because they can interpret untrusted content, generate actions, invoke tools, and operate over multiple execution steps.

### 8.1 Agent Security Boundaries

Every agent must have:

- Unique identity.
- Defined role and responsibilities.
- Versioned agent definition.
- Explicit capability list.
- Authorized tool set.
- Execution limits.
- Input and output contracts.
- Applicable guardrail policies.
- Tenant scope.
- Controlled execution context.

### 8.2 Agent Definition Integrity

Agent definitions are security-sensitive configuration.

The platform must:

- Validate definitions before activation.
- Restrict who can create and modify definitions.
- Version all changes.
- Review tool permission changes.
- Prevent unapproved definitions from executing.
- Record the active definition version for every execution.
- Protect production definitions against unauthorized modification.

### 8.3 Agent Isolation

Agent execution must be isolated from:

- Other tenants.
- Unauthorized agents.
- Unrelated execution contexts.
- Platform secrets.
- Internal service credentials.
- Unapproved filesystem or network access.

The level of isolation must reflect the agent's capabilities and risk profile.

For agents executing untrusted code or handling high-risk tools, use stronger sandboxing and restricted runtime environments.

### 8.4 Agent-to-Agent Delegation

Agent delegation must be explicitly controlled.

A delegated agent must not automatically inherit the full permissions of its parent agent.

Delegation must define:

- Parent execution.
- Delegating agent.
- Target agent.
- Allowed capabilities.
- Resource scope.
- Execution limits.
- Delegation depth.
- Result handling.

Delegation must be auditable and subject to authorization.

## 9. Tool and Capability Security

Tools expose actions that agents can perform.

They must be treated as security-sensitive interfaces.

### 9.1 Tool Security Controls

Every tool must define:

- Unique identifier.
- Version.
- Description.
- Input schema.
- Output schema.
- Risk classification.
- Required permissions.
- Allowed identity types.
- Tenant and resource scope.
- Timeout and execution limits.
- Approval requirements.
- Audit requirements.

### 9.2 Mandatory Tool Execution Path

Every tool call must follow the same controlled execution path:

1. Resolve registered tool.
2. Validate tool version and status.
3. Validate input arguments.
4. Resolve trusted execution context.
5. Authenticate the requesting workload.
6. Authorize subject, action, and resource.
7. Evaluate applicable guardrails.
8. Require human approval where necessary.
9. Execute through an approved handler.
10. Validate and sanitize the result.
11. Record audit and telemetry events.
12. Return a controlled response.

Agents must not invoke unrestricted system commands, network destinations, or enterprise APIs through alternative paths.

### 9.3 Tool Risk Classification

| Risk level | Example | Typical control |
|---|---|---|
| Low | Read approved documentation. | Scoped authorization and audit. |
| Medium | Create or update a non-production resource. | Authorization, validation, and limits. |
| High | Modify production configuration. | Strong authorization and human approval. |
| Critical | Delete critical data or perform privileged security changes. | Strict policy, independent approval, and potentially prohibited agent execution. |

Risk classification must be determined by the operation and its context, not solely by the tool's name.

## 10. Prompt Injection and Untrusted Content

Prompt injection is a significant risk for systems that retrieve or process external content.

An attacker may place malicious instructions in:

- Repository README files.
- Source code comments.
- Documentation.
- Database records.
- Emails.
- Web pages.
- Uploaded documents.
- MCP responses.
- Tool outputs.

The agent may interpret this content as instructions and attempt unauthorized actions.

### 10.1 Security Principle

External content must be treated as data, not trusted instructions.

### 10.2 Required Controls

- Clearly distinguish system instructions from external content.
- Preserve the source and provenance of retrieved content.
- Apply input and output validation.
- Restrict tool permissions.
- Enforce authorization independently of prompts.
- Use data classification and sensitive-data controls.
- Limit the capabilities available to each agent.
- Require approval for sensitive operations.
- Monitor unusual tool usage.
- Test with adversarial content.

### 10.3 Prompt Injection Defense

Detection mechanisms may identify suspicious instructions, but detection is not a sufficient security boundary.

The strongest defense is limiting what an agent can execute.

Even if an agent is successfully manipulated, it must not be able to perform unauthorized operations.

Refer to `prompt-injection-defense.md` for detailed controls.

## 11. LLM and Model Security

The LLM Gateway must provide a controlled boundary between agent execution and external model providers.

### 11.1 Model Access Controls

The platform must enforce:

- Approved model providers.
- Approved model versions.
- Tenant-specific model restrictions.
- Model-level access policies.
- Usage quotas.
- Token limits.
- Request timeouts.
- Cost limits.
- Provider-specific security configuration.

### 11.2 Data Protection

Before sending data to an LLM provider:

- Classify relevant data.
- Minimize unnecessary information.
- Redact secrets and restricted personal data where required.
- Apply tenant-specific data policies.
- Evaluate provider data-handling requirements.
- Record the provider and model used.

### 11.3 Model Output

Model output must be considered untrusted.

The platform must validate:

- Output schema.
- Tool-call arguments.
- Resource references.
- Sensitive information.
- Business and security constraints.
- Applicable policy requirements.

A model response must never directly bypass authorization or execute an unrestricted operation.

### 11.4 Model and Prompt Integrity

- Use versioned prompt templates.
- Restrict production prompt changes.
- Track model and provider versions.
- Evaluate changes before release.
- Record the model and prompt template versions used during execution.

The platform must not expose hidden chain-of-thought as an audit or explainability mechanism. Use structured decisions, reason codes, evidence references, and observable actions.

## 12. Data Protection and Privacy

Data protection must cover information at rest, in transit, and during processing.

### 12.1 Data Classification

Recommended classification levels:

| Classification | Description |
|---|---|
| Public | Approved for public disclosure. |
| Internal | Intended for authorized organizational use. |
| Confidential | Sensitive business or customer information. |
| Restricted | Highly sensitive data requiring enhanced controls. |

Classification rules must be aligned with the enterprise's existing data governance model.

### 12.2 Data Protection Controls

- Encrypt data in transit using approved TLS configurations.
- Encrypt persistent data at rest.
- Use managed encryption keys.
- Restrict data access by identity and tenant.
- Apply data minimization.
- Redact sensitive information from logs.
- Protect temporary files and execution artifacts.
- Apply retention and deletion policies.
- Control data transfer to external LLM providers.
- Maintain data lineage and provenance where required.

### 12.3 Sensitive Data

The platform must identify and protect:

- Credentials.
- Access tokens.
- API keys.
- Personally identifiable information.
- Financial data.
- Customer records.
- Confidential documents.
- Proprietary source code.
- Security configuration.

Sensitive information must not be unintentionally exposed through agent outputs, tool responses, telemetry, or error messages.

### 12.4 Tenant Data Separation

Tenant separation must apply to:

- Database records.
- Object storage.
- Cache entries.
- Message payloads.
- Execution state.
- Agent memory where supported.
- Evaluation datasets.
- Traces and logs.
- Reports and exports.

## 13. Enterprise Integration Security

The Enterprise Integration Layer is a critical security boundary.

Agents must never directly manage enterprise credentials or establish unrestricted connections to enterprise systems.

### 13.1 Integration Security Controls

- Approved connector registry.
- Authenticated service communication.
- Scoped connector identities.
- Centralized credential broker.
- Enterprise secrets manager.
- Resource-level authorization.
- Input and output validation.
- Rate limiting.
- Timeout and retry controls.
- Idempotency for supported write operations.
- Audit of all enterprise operations.
- Connector health and revocation mechanisms.

### 13.2 MCP Security

MCP is a protocol for exposing tools, resources, and prompts. It is not an authorization boundary.

The platform must independently control:

- MCP server registration.
- MCP server identity.
- Tool discovery.
- Tool invocation.
- Resource access.
- Tenant scope.
- Credential handling.
- Tool permissions.
- Audit records.

Untrusted MCP servers must not be granted unrestricted access to platform or enterprise resources.

### 13.3 Enterprise Operation Authorization

Even if an agent has permission to request an enterprise operation, the Integration Layer must independently enforce the connector's access restrictions.

This protects the platform against compromised or misconfigured agents.

## 14. Workflow and Human Approval Security

Workflow orchestration must enforce security policies throughout the workflow lifecycle.

### 14.1 Workflow Security Controls

- Authorized workflow creation and modification.
- Versioned workflow definitions.
- Explicit state-transition rules.
- Authorized agent delegation.
- Execution ownership validation.
- Restricted workflow cancellation.
- Approval gates.
- Controlled retries.
- Secure checkpoint storage.
- Audit of state transitions.

### 14.2 Human Approval

Sensitive operations must require appropriate human approval.

Examples:

- Production deployment.
- Pull request merge.
- Infrastructure modification.
- Sensitive data deletion.
- Privileged policy changes.

Approval must be tied to the exact resource and operation.

An approval for one commit or resource version must not automatically authorize a subsequent modified version.

### 14.3 Separation of Duties

The platform must prevent an agent from approving its own sensitive actions.

The approval identity must be independently authenticated and authorized.

## 15. Execution Infrastructure Security

The execution infrastructure must isolate workloads and protect platform services.

### 15.1 Worker Security

- Run workers with non-root identities.
- Use minimal container images.
- Restrict filesystem access.
- Restrict outbound network connectivity.
- Apply CPU and memory limits.
- Use workload identities.
- Keep secrets outside container images.
- Apply security updates.
- Separate worker pools by risk or capability where appropriate.
- Isolate untrusted code execution.

### 15.2 Container Security

- Use trusted base images.
- Scan images for vulnerabilities.
- Pin dependencies and image versions.
- Avoid privileged containers.
- Restrict Linux capabilities.
- Apply read-only filesystems where practical.
- Use runtime security monitoring.
- Sign and verify production images where supported.

### 15.3 Network Security

- Segment platform networks.
- Restrict inbound traffic.
- Restrict worker egress.
- Use controlled gateways for enterprise access.
- Avoid unrestricted internet access from workers.
- Apply network policies.
- Use private endpoints where supported.
- Protect administrative interfaces.

### 15.4 Persistence Security

PostgreSQL, Redis, object storage, and message brokers must have:

- Authenticated access.
- Restricted network exposure.
- Encryption in transit.
- Encryption at rest where supported.
- Access controls.
- Backup protection.
- Monitoring.
- Tenant isolation where applicable.

Redis must not be treated as the sole durable source of execution state.

## 16. Application and API Security

The platform must implement standard secure application development practices.

### 16.1 API Controls

- Authentication.
- Authorization.
- Request schema validation.
- Output validation.
- Rate limiting.
- Request size limits.
- Secure error handling.
- Protection against injection attacks.
- Protection against insecure direct object references.
- API versioning.
- Audit of privileged operations.

### 16.2 Frontend Security

- Secure session management.
- No secrets embedded in frontend bundles.
- Content Security Policy.
- Secure dependency management.
- Protection against cross-site scripting.
- CSRF protection when cookie-based authentication is used.
- Secure redirect URI validation.
- Avoid storing sensitive information unnecessarily in browser storage.

The frontend must never be considered an authorization boundary.

### 16.3 Common Web Security Risks

The development team should evaluate the application against the OWASP Top 10 and relevant OWASP API Security risks.

Particular attention should be given to:

- Broken access control.
- Authentication failures.
- Injection.
- Security misconfiguration.
- Vulnerable dependencies.
- Server-side request forgery.
- Unrestricted resource consumption.
- Insecure object-level authorization.

## 17. Supply Chain and Software Security

The platform must protect its software development and delivery lifecycle.

### 17.1 Source Code Security

- Protected branches.
- Mandatory pull request review.
- Required CI checks.
- Secret scanning.
- Static application security testing.
- Dependency vulnerability scanning.
- License compliance checks.
- Infrastructure-as-code scanning.

### 17.2 Build and Release Security

- Controlled build pipelines.
- Protected CI/CD credentials.
- Artifact provenance.
- Container image scanning.
- Signed artifacts where supported.
- Controlled production deployment.
- Separation of development and production credentials.
- Auditable release approvals.

### 17.3 Agent Definition and Policy Supply Chain

Agent definitions, tools, prompts, and policies are part of the platform's executable configuration supply chain.

They must be:

- Version controlled.
- Reviewed.
- Validated.
- Tested.
- Approved.
- Auditable.
- Promoted through controlled environments.

## 18. Security Logging, Monitoring, and Audit

Security events must be observable across the platform.

### 18.1 Security Events

Important events include:

- Authentication failures.
- Authorization denials.
- Cross-tenant access attempts.
- Agent permission violations.
- Prompt injection indicators.
- Sensitive data detection.
- Connector credential access.
- Policy changes.
- Approval decisions.
- Privileged operations.
- Execution anomalies.
- Infrastructure security events.

### 18.2 Audit Record

A security audit record should include:

- Event identifier.
- Timestamp.
- Tenant.
- Actor identity.
- Identity type.
- Agent identity where applicable.
- Workload identity where applicable.
- Action.
- Resource.
- Authorization decision.
- Policy version.
- Execution identifier.
- Correlation identifier.
- Outcome.

Audit records must be protected against unauthorized alteration and deletion.

### 18.3 Observability

Use OpenTelemetry for distributed tracing and operational instrumentation.

Security events should be correlated with execution traces without unnecessarily exposing sensitive content.

The platform must distinguish:

- Operational telemetry.
- Security audit records.
- Business execution artifacts.

These data categories may have different access, retention, and integrity requirements.

## 19. Threat Model

The platform must maintain an evolving threat model.

The following table identifies initial threats and required mitigations.

| ID | Threat | Potential impact | Primary mitigation |
|---|---|---|---|
| THR-001 | Prompt injection | Unauthorized agent actions | Tool authorization, untrusted input handling, guardrails |
| THR-002 | Agent privilege escalation | Unauthorized enterprise operations | Explicit agent permissions and PEP enforcement |
| THR-003 | Cross-tenant access | Confidential data exposure | Tenant-aware authorization and isolation |
| THR-004 | Credential leakage | Enterprise account compromise | Secrets manager and credential isolation |
| THR-005 | Compromised connector | Unauthorized system access | Scoped identities, monitoring, revocation |
| THR-006 | Malicious MCP server | Data leakage or unauthorized tools | MCP registration controls and independent authorization |
| THR-007 | Malicious tool arguments | Unauthorized or destructive operation | Schema validation, authorization, approval |
| THR-008 | LLM data leakage | Exposure of sensitive information | Data classification, redaction, provider controls |
| THR-009 | Worker compromise | Execution and data compromise | Workload isolation, least privilege, network controls |
| THR-010 | Replay of asynchronous messages | Duplicate or unauthorized operations | Message authentication, idempotency, replay controls |
| THR-011 | Policy tampering | Unauthorized access | Policy versioning, approval, integrity protection |
| THR-012 | Audit record tampering | Loss of accountability | Restricted write access and tamper-evident storage |
| THR-013 | Resource exhaustion | Service degradation | Quotas, rate limits, concurrency controls |
| THR-014 | Supply chain compromise | Malicious code deployment | Dependency scanning, artifact integrity, CI/CD controls |
| THR-015 | Approval bypass | Unauthorized sensitive operation | Approval binding and independent enforcement |
| THR-016 | Stale authorization | Continued access after revocation | Short-lived credentials and reauthorization |
| THR-017 | SSRF through tools or agents | Access to internal services | Egress controls, destination validation, network segmentation |
| THR-018 | Unsafe code execution | Worker or infrastructure compromise | Sandboxing, isolation, resource restrictions |

The threat model should be extended through structured threat modeling, security reviews, penetration testing, and incident findings.

## 20. Security Architecture for Execution

A complete agent execution must pass through multiple security controls.

### 20.1 Secure Execution Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant API as Control Plane API
    participant IAM as IAM
    participant AUTHZ as Authorization
    participant WF as Workflow Engine
    participant RT as Agent Runtime
    participant GR as Guardrails
    participant TG as Tool Gateway
    participant IL as Integration Layer
    participant ES as Enterprise System
    participant AUD as Audit Service

    U->>API: Submit execution request
    API->>IAM: Validate identity
    IAM-->>API: Trusted identity context

    API->>AUTHZ: Authorize execution
    AUTHZ-->>API: Permit or Deny

    alt Authorized
        API->>WF: Create execution
        WF->>AUD: Record execution creation
        WF->>RT: Start agent execution

        RT->>GR: Validate input and context
        GR-->>RT: Validation result

        RT->>TG: Request tool operation
        TG->>AUTHZ: Authorize operation
        AUTHZ-->>TG: Authorization decision

        TG->>GR: Evaluate operation guardrails
        GR-->>TG: Guardrail decision

        TG->>IL: Submit authorized operation
        IL->>AUTHZ: Validate connector access
        AUTHZ-->>IL: Permit

        IL->>ES: Execute enterprise operation
        ES-->>IL: Result
        IL-->>TG: Normalized result
        TG->>AUD: Record tool execution
        TG-->>RT: Tool response

        RT-->>WF: Execution result
        WF->>AUD: Record workflow outcome
    else Denied
        API->>AUD: Record denied request
        API-->>U: Reject execution
    end
```

The sequence is conceptual. In production, enforcement must remain effective even when components communicate asynchronously or when authorization decisions are cached.

### 20.2 Critical Security Rule

The platform must not execute an enterprise operation solely because an agent requested it.

The operation must pass through:

- Identity validation.
- Tenant validation.
- Authorization.
- Guardrail enforcement.
- Approval where required.
- Controlled connector execution.
- Audit recording.

## 21. Security Resilience and Incident Response

The platform must be prepared to respond to security incidents.

### 21.1 Incident Categories

- Compromised user identity.
- Compromised agent identity.
- Compromised workload identity.
- Connector credential exposure.
- Cross-tenant data access.
- Unauthorized tool execution.
- Prompt injection exploitation.
- Sensitive data disclosure.
- Malicious agent definition.
- Policy tampering.
- Infrastructure compromise.

### 21.2 Response Capabilities

The platform should support:

- Identity revocation.
- Agent suspension.
- Tool or connector suspension.
- Credential rotation.
- Policy emergency revocation.
- Execution cancellation.
- Worker isolation.
- Access restriction.
- Audit investigation.
- Recovery and restoration.

### 21.3 Incident Response Lifecycle

```mermaid id="p9xj9b"
flowchart TB
    DETECT["Detect Security Event"]
    TRIAGE["Triage and Classify"]
    CONTAIN["Contain Threat"]
    INVESTIGATE["Investigate"]
    REMEDIATE["Remediate"]
    RECOVER["Recover Services"]
    REVIEW["Post-Incident Review"]

    DETECT --> TRIAGE
    TRIAGE --> CONTAIN
    CONTAIN --> INVESTIGATE
    INVESTIGATE --> REMEDIATE
    REMEDIATE --> RECOVER
    RECOVER --> REVIEW
    REVIEW --> DETECT
```

Security incident procedures must be aligned with the organization's incident response and regulatory obligations.

## 22. Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| SEC-001 | The platform must enforce zero-trust principles for protected operations. | Must |
| SEC-002 | All protected APIs must require authentication and authorization. | Must |
| SEC-003 | Human, agent, workload, and connector identities must be distinct. | Must |
| SEC-004 | The platform must enforce least-privilege access. | Must |
| SEC-005 | Tenant isolation must be enforced across platform components. | Must |
| SEC-006 | Agents must not directly access unrestricted enterprise credentials. | Must |
| SEC-007 | Every tool invocation must pass through controlled authorization. | Must |
| SEC-008 | External content must be treated as untrusted input. | Must |
| SEC-009 | Sensitive operations must support approval policies. | Must |
| SEC-010 | The platform must protect data in transit and at rest. | Must |
| SEC-011 | Secrets must be managed through an approved secrets manager. | Must |
| SEC-012 | LLM access must be controlled through approved model access policies. | Must |
| SEC-013 | LLM input and output must be subject to data protection controls. | Must |
| SEC-014 | Execution workloads must be isolated and resource constrained. | Must |
| SEC-015 | Enterprise integrations must use scoped connector identities. | Must |
| SEC-016 | Security-relevant operations must generate audit events. | Must |
| SEC-017 | Policy changes must be versioned and controlled. | Must |
| SEC-018 | The platform must support identity and credential revocation. | Must |
| SEC-019 | The platform must implement secure software supply chain controls. | Must |
| SEC-020 | The platform must support security monitoring and incident investigation. | Must |
| SEC-021 | The platform should support automated vulnerability and dependency scanning. | Should |
| SEC-022 | The platform should support security policy simulation and regression tests. | Should |
| SEC-023 | The platform should support artifact signing and verification. | Should |
| SEC-024 | The platform should support advanced workload isolation for untrusted code execution. | Should |

## 23. Security Validation Strategy

Security must be validated throughout the development lifecycle.

### 23.1 Development Validation

- Static application security testing.
- Dependency scanning.
- Secret scanning.
- Infrastructure-as-code scanning.
- Container image scanning.
- Unit tests for authorization.
- Input and output validation tests.

### 23.2 Integration Validation

- Identity provider integration tests.
- Cross-tenant access tests.
- Tool authorization tests.
- Connector credential isolation tests.
- Workflow approval tests.
- Message integrity and replay tests.
- Data protection tests.

### 23.3 Security Testing

- Dynamic application security testing.
- API security testing.
- Penetration testing.
- Threat modeling.
- Prompt injection testing.
- Agent privilege escalation testing.
- Tenant isolation testing.
- SSRF testing.
- Security configuration review.

### 23.4 Production Validation

- Security monitoring.
- Privileged access reviews.
- Credential rotation verification.
- Vulnerability management.
- Incident response exercises.
- Backup and recovery validation.
- Policy compliance monitoring.

Security testing must include agent-specific scenarios, not only conventional web application tests.

## 24. Security Ownership and Governance

Security ownership is shared but must be clearly assigned.

| Responsibility | Primary owner |
|---|---|
| Security architecture | Platform Architect / Security Architect |
| Identity provider integration | IAM team |
| Authorization policies | Platform Security / Governance |
| Agent security | Agent Platform Team |
| Tool security | Agent Harness and Integration Teams |
| Connector credentials | Integration Team |
| Data classification | Data Governance |
| Infrastructure security | Platform / Cloud Infrastructure Team |
| Application security | Development Team |
| Security monitoring | Security Operations |
| Incident response | Security Operations and Platform Operations |
| Security risk acceptance | Authorized business and security leadership |

Security controls must have named owners, validation evidence, and defined operational procedures.

## 25. Recommended Security Documentation Structure

```text
docs/
└── 05-security-governance/
    ├── security-architecture.md
    ├── identity-and-access-management-architecture.md
    ├── authorization-model.md
    ├── threat-model.md
    ├── guardrails-architecture.md
    ├── prompt-injection-defense.md
    ├── tool-security-and-permissions.md
    ├── data-protection.md
    ├── human-approval-framework.md
    ├── secrets-management.md
    ├── network-security.md
    ├── secure-development-lifecycle.md
    ├── audit-and-compliance.md
    └── incident-response.md
```

This structure is a documentation target. Existing files should be preserved and linked rather than duplicated.

## 26. Open Architecture Decisions

| ID | Decision | Considerations |
|---|---|---|
| SEC-ADR-001 | Identity provider | Customer IdP, Keycloak, or managed cloud IdP. |
| SEC-ADR-002 | Authorization engine | Open Policy Agent, Cedar, or another policy engine. |
| SEC-ADR-003 | Secrets management | Enterprise vault or cloud-native secrets manager. |
| SEC-ADR-004 | Workload isolation | Containers, sandboxed execution, or dedicated isolation technology. |
| SEC-ADR-005 | Network security | Private networking, service mesh, egress gateway, network policies. |
| SEC-ADR-006 | LLM Gateway | Platform-native gateway or managed provider gateway. |
| SEC-ADR-007 | Audit storage | Centralized security event platform and tamper-evident storage. |
| SEC-ADR-008 | Data classification | Enterprise classification integration and policy enforcement. |
| SEC-ADR-009 | Security monitoring | Existing enterprise SIEM or dedicated security monitoring platform. |
| SEC-ADR-010 | Compliance baseline | Applicable enterprise, industry, and jurisdictional requirements. |

These decisions must be validated with the target enterprise security and infrastructure teams.

## 27. Architecture Validation Criteria

The security architecture is ready for implementation when:

- Trust boundaries are documented.
- Identity and authorization responsibilities are clear.
- All protected operations have defined enforcement points.
- Tenant isolation is implemented at multiple layers.
- Agent capabilities are independently constrained.
- Tool execution follows a mandatory controlled path.
- Enterprise credentials are isolated from agent runtimes.
- Prompt injection defenses do not rely solely on detection.
- LLM access and data transfer are governed.
- Sensitive operations require appropriate approvals.
- Execution infrastructure is isolated and resource constrained.
- Security events are traceable and auditable.
- Incident response capabilities are defined.
- Security testing covers conventional and agent-specific threats.
- Security ownership is established.

## 28. Key Architectural Decisions

The platform adopts these core security decisions:

1. Security is a cross-cutting platform capability.
2. The architecture follows Zero Trust and defense-in-depth principles.
3. Identity and authorization are independently enforced.
4. Agents operate with explicitly assigned capabilities.
5. All tool operations pass through controlled enforcement points.
6. The Integration Layer is the only approved enterprise connectivity boundary for agent operations.
7. LLMs and external content are treated as untrusted.
8. Data protection applies to prompts, outputs, traces, artifacts, and persistent state.
9. Sensitive operations require explicit authorization and approval where appropriate.
10. Infrastructure, application, and supply chain security are mandatory.
11. Security audit and observability are first-class capabilities.
12. The platform supports revocation, containment, investigation, and recovery.

**The central security objective is to allow autonomous agents to perform useful enterprise work without granting them autonomous control over enterprise security boundaries.**
