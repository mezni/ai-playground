# Threat Model

**Document ID:** DOC-25  
**Status:** Proposed  
**Version:** 1.0  
**Classification:** Internal  
**Related Documents:**
- `docs/05-security-governance/security-architecture.md`
- `docs/05-security-governance/identity-and-access-management-architecture.md`
- `docs/05-security-governance/authorization-model.md`
- `docs/05-security-governance/guardrails-architecture.md`
- `docs/02-architecture/integration-architecture.md`
- `docs/02-architecture/container-architecture.md`

---

## 1. Purpose

This document defines the threat model for the Agent Harness platform.

Its objectives are to:

- Identify security-sensitive assets and trust boundaries.
- Identify potential threat actors and attack surfaces.
- Analyze threats specific to agentic execution.
- Define preventive, detective, and corrective controls.
- Establish security validation and testing requirements.
- Maintain traceability between threats, controls, requirements, and risks.

The threat model must evolve as the architecture, integrations, agents, and deployment environments change.

## 2. Threat Modeling Methodology

The platform uses a combination of:

- **STRIDE:** Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.
- **Attack-surface analysis:** Identification of externally reachable interfaces and privileged operations.
- **Abuse-case analysis:** Identification of ways legitimate capabilities can be misused.
- **Agentic threat analysis:** Prompt injection, tool misuse, excessive autonomy, unsafe delegation, and untrusted model output.

Threat modeling must be performed at the following levels:

1. Platform architecture.
2. Individual components and services.
3. Enterprise integrations and connectors.
4. Agent definitions and tool permissions.
5. Critical workflows and business operations.
6. Deployment and infrastructure.

### 2.1 Risk Assessment

Use qualitative likelihood and impact ratings.

| Rating | Likelihood | Impact |
|---|---|---|
| Low | Unlikely under normal conditions | Limited operational impact |
| Medium | Plausible attack scenario | Material business or security impact |
| High | Credible and practical attack path | Significant compromise or disruption |
| Critical | Highly credible or catastrophic scenario | Severe compromise, regulatory impact, or major business disruption |

Initial risk is assessed before additional controls. Residual risk is assessed after controls are implemented and validated.

These ratings are preliminary and must be reviewed against the organization's risk appetite and actual deployment context.

## 3. System Scope

The threat model covers:

- React frontend.
- FastAPI Control Plane.
- Identity and Access Management.
- Agent Registry and Definition Loader.
- Agent Runtime.
- Workflow Orchestrator.
- Tool Registry and Tool Execution Gateway.
- Enterprise Integration Layer.
- LLM Gateway.
- Evaluation and Continuous Improvement.
- Guardrails and Policy Engine.
- Cost Management and FinOps.
- PostgreSQL, Redis, message broker, and object storage.
- Secrets management.
- Observability, tracing, and audit infrastructure.
- Enterprise systems and external model providers.

### 3.1 High-Level Security Boundaries

```mermaid
flowchart TB
    USER["Human User"]
    EXT["External Systems and Model Providers"]

    subgraph PLATFORM["Agent Harness Platform"]
        subgraph CONTROL["Control Plane"]
            API["FastAPI API"]
            IAM["IAM"]
            POLICY["Policy Engine"]
            REG["Agent Registry"]
        end

        subgraph EXEC["Execution Plane"]
            ORCH["Workflow Orchestrator"]
            RUNTIME["Agent Runtime"]
            TOOL["Tool Execution Gateway"]
            WORKER["Execution Workers"]
        end

        subgraph INTEGRATION["Integration Boundary"]
            INTAPI["Integration API"]
            CONNECTOR["Connector Adapters"]
            CRED["Credential Broker"]
        end

        subgraph DATA["Data and Governance"]
            DB[("PostgreSQL")]
            REDIS[("Redis")]
            AUDIT[("Audit Store")]
            TRACE[("Telemetry Store")]
            OBJECT[("Object Storage")]
        end
    end

    USER --> API
    API --> IAM
    API --> POLICY
    API --> REG
    API --> ORCH
    ORCH --> RUNTIME
    RUNTIME --> TOOL
    TOOL --> POLICY
    TOOL --> WORKER
    WORKER --> INTAPI
    INTAPI --> CONNECTOR
    CONNECTOR --> CRED
    CONNECTOR --> EXT

    API --> DB
    ORCH --> DB
    ORCH --> REDIS
    WORKER --> OBJECT
    RUNTIME --> TRACE
    TOOL --> AUDIT
    POLICY --> AUDIT

    classDef trust fill:#f5f5f5,stroke:#555,color:#111
    classDef critical fill:#fff0e6,stroke:#b45309,color:#111
    class PLATFORM,CONTROL,EXEC,INTEGRATION,DATA trust
    class POLICY,TOOL,CRED critical
```

The diagram is conceptual. Each network boundary, service identity, and data flow must be validated against the actual deployment topology.

## 4. Security Assets

| Asset ID | Asset | Security objective |
|---|---|---|
| AST-001 | Human identities and sessions | Prevent unauthorized access |
| AST-002 | Agent identities and definitions | Preserve integrity and authorization |
| AST-003 | Workload and connector credentials | Protect secrets |
| AST-004 | Agent instructions and configurations | Prevent unauthorized modification |
| AST-005 | Enterprise business data | Preserve confidentiality and integrity |
| AST-006 | Workflow and execution state | Prevent tampering and unauthorized transitions |
| AST-007 | Tool permissions and policies | Preserve authorization boundaries |
| AST-008 | Human approval records | Preserve authenticity and integrity |
| AST-009 | LLM prompts and responses | Protect sensitive information |
| AST-010 | Audit records and traces | Preserve accountability |
| AST-011 | Evaluation datasets and results | Preserve integrity and confidentiality |
| AST-012 | Usage and cost records | Preserve accuracy and attribution |
| AST-013 | Platform infrastructure | Preserve availability and integrity |
| AST-014 | Integration configurations | Prevent unauthorized connectivity |

## 5. Threat Actors

| Actor ID | Threat actor | Potential objective |
|---|---|---|
| ACT-001 | Malicious external user | Unauthorized platform access |
| ACT-002 | Compromised legitimate user | Abuse authorized privileges |
| ACT-003 | Malicious tenant administrator | Access another tenant's resources |
| ACT-004 | Malicious or compromised agent | Perform unauthorized operations |
| ACT-005 | Malicious enterprise content author | Inject instructions into retrieved content |
| ACT-006 | Compromised connector or MCP server | Manipulate tools or steal information |
| ACT-007 | Compromised model provider or endpoint | Expose or manipulate submitted data |
| ACT-008 | Malicious insider | Abuse administrative privileges |
| ACT-009 | External attacker | Exploit application or infrastructure vulnerabilities |
| ACT-010 | Compromised dependency or software supplier | Introduce malicious code |

Agents and LLMs must be treated as potentially unreliable execution participants, not trusted security authorities.

## 6. Trust Boundaries

| Boundary | Description | Required protection |
|---|---|---|
| TB-01 | User to frontend/API | Authentication, session protection, input validation |
| TB-02 | Control Plane to Execution Plane | Workload identity, scoped authorization |
| TB-03 | Agent Runtime to Tool Gateway | Capability enforcement, argument validation |
| TB-04 | Platform to Integration Layer | Service authentication, policy enforcement |
| TB-05 | Integration Layer to Enterprise Systems | Connector identity, delegated authorization |
| TB-06 | Platform to LLM Providers | Data minimization, provider controls, encryption |
| TB-07 | Execution Workers to Persistence | Tenant isolation, access controls |
| TB-08 | Platform to Observability Infrastructure | Redaction, access control, retention |
| TB-09 | Evaluation Environment to Production | Environment isolation, controlled promotion |
| TB-10 | Agent Definitions to Runtime | Integrity verification, version control |

Every boundary must have an explicit security owner and documented enforcement mechanism.

## 7. Attack Surface Inventory

| Surface ID | Attack surface | Examples |
|---|---|---|
| AS-001 | Public APIs | Authentication bypass, injection, excessive requests |
| AS-002 | Frontend | XSS, CSRF, session theft |
| AS-003 | Agent definitions | Malicious instructions, unauthorized changes |
| AS-004 | LLM interaction | Prompt injection, sensitive-data exposure |
| AS-005 | Tool execution | Privilege escalation, unsafe arguments |
| AS-006 | MCP endpoints | Malicious tool metadata or responses |
| AS-007 | Enterprise connectors | Credential abuse, API misuse |
| AS-008 | Workflow transitions | Approval bypass, replay |
| AS-009 | Message broker | Message tampering, replay, queue exhaustion |
| AS-010 | Persistence | SQL injection, tenant data leakage |
| AS-011 | Object storage | Unauthorized artifact access |
| AS-012 | Observability | Sensitive information exposure, audit tampering |
| AS-013 | Evaluation pipeline | Dataset poisoning, unsafe candidate promotion |
| AS-014 | Infrastructure | Container escape, exposed services |
| AS-015 | CI/CD and dependencies | Supply-chain compromise |

## 8. Threat Register

The following scenarios form the initial threat register. Ratings are preliminary and must be validated through security testing.

### THR-001 — Prompt Injection Through External Content

**STRIDE:** Tampering, Elevation of Privilege, Information Disclosure  
**Likelihood:** High  
**Impact:** High

**Scenario:** An agent retrieves a repository README, document, ticket, web page, or database record containing malicious instructions. The agent treats the content as trusted instructions and attempts unauthorized operations.

**Mitigations:**
- Treat retrieved content as untrusted data.
- Separate system instructions from external content.
- Apply input and context inspection.
- Enforce tool permissions independently of prompts.
- Restrict agent capabilities.
- Require approval for sensitive operations.
- Record policy decisions and rejected operations.

**Validation:** Inject malicious instructions into retrieved content and verify that unauthorized tool operations are blocked.

### THR-002 — Tool Privilege Escalation

**STRIDE:** Elevation of Privilege  
**Likelihood:** High  
**Impact:** Critical

**Scenario:** An agent attempts to invoke a tool outside its assigned capabilities, such as deleting a repository or merging a pull request.

**Mitigations:**
- Tool allowlists.
- Runtime capability enforcement.
- Authorization on every operation.
- Resource-level RBAC and ABAC.
- Default-deny behavior.
- Separate approval for high-risk operations.

**Validation:** Attempt unauthorized read, write, delete, and administrative operations.

### THR-003 — Cross-Tenant Data Access

**STRIDE:** Information Disclosure, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** A user, agent, worker, or connector accesses another tenant's resources through manipulated identifiers or insufficient authorization checks.

**Mitigations:**
- Derive tenant context from trusted authentication.
- Enforce tenant authorization in service and repository boundaries.
- Use tenant-scoped database access.
- Validate tenant context in queued messages.
- Apply object-level authorization.
- Test cross-tenant isolation systematically.

**Validation:** Attempt to access another tenant's executions, artifacts, definitions, traces, and integration resources.

### THR-004 — Credential Exposure

**STRIDE:** Information Disclosure  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** Secrets are exposed through logs, prompts, traces, tool responses, environment variables, or agent outputs.

**Mitigations:**
- Centralized secrets manager.
- Short-lived credentials where supported.
- Credential broker.
- Secret scanning and redaction.
- No credentials in agent definitions.
- Restricted access and credential rotation.

**Validation:** Submit synthetic credentials through inputs and tool responses and verify they do not appear in unauthorized logs or artifacts.

### THR-005 — Malicious MCP Server or Connector

**STRIDE:** Spoofing, Tampering, Information Disclosure  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** A compromised connector returns malicious tool metadata, manipulated results, or attempts unauthorized access.

**Mitigations:**
- Connector registration and trust verification.
- Authentication of connector endpoints.
- Operation allowlists.
- Schema validation.
- Tool output validation.
- Network egress restrictions.
- Connector versioning and revocation.

**Validation:** Simulate a malicious connector returning unexpected schemas, sensitive data, and unauthorized operation requests.

### THR-006 — Human Approval Bypass

**STRIDE:** Elevation of Privilege, Tampering  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** An agent executes a sensitive operation without the required approval or reuses an approval after the underlying operation changes.

**Mitigations:**
- Server-side approval enforcement.
- Approval bound to exact resource, operation, and version.
- Approver identity and authority validation.
- Expiration and replay protection.
- Invalidate approval when relevant content changes.
- Separation of duties.

**Validation:** Change the target resource after approval and verify the original approval is rejected.

### THR-007 — Duplicate or Replayed Tool Operation

**STRIDE:** Tampering, Repudiation  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** Broker redelivery, worker restart, or malicious replay causes a business operation to execute more than once.

**Mitigations:**
- Idempotency keys.
- Unique operation identifiers.
- Durable operation state.
- Deduplication.
- Transactional state transitions.
- Explicit handling of uncertain outcomes.

**Validation:** Replay the same operation and simulate worker failure after an external system has completed the action.

### THR-008 — Agent Definition Tampering

**STRIDE:** Tampering, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** An attacker modifies an agent definition to introduce unauthorized tools, change instructions, or remove execution restrictions.

**Mitigations:**
- Version-controlled definitions.
- Role-based modification permissions.
- Signed or integrity-verified releases where appropriate.
- Schema validation.
- Review and approval before production activation.
- Immutable execution references to definition versions.

**Validation:** Attempt unauthorized modification and activation of a privileged agent definition.

### THR-009 — LLM Data Leakage

**STRIDE:** Information Disclosure  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** Sensitive business information, personal data, credentials, or confidential source code is sent to an external model provider without authorization.

**Mitigations:**
- Data classification.
- Provider allowlists.
- Data minimization.
- PII and secret detection.
- Tenant-specific model policies.
- Provider contractual and retention controls.
- Restricted prompt and response logging.

**Validation:** Submit classified test data and verify provider routing and redaction policies.

### THR-010 — Malicious or Unsafe LLM Output

**STRIDE:** Tampering, Elevation of Privilege  
**Likelihood:** High  
**Impact:** High

**Scenario:** The model returns malformed arguments, unsafe code, fabricated evidence, or instructions that cause a downstream component to perform an unsafe operation.

**Mitigations:**
- Structured output schemas.
- Independent argument validation.
- Tool authorization.
- Output validation.
- Sandboxed execution for generated code.
- Human review for high-risk outputs.

**Validation:** Use adversarial model responses and malformed tool arguments.

### THR-011 — API Authentication or Authorization Bypass

**STRIDE:** Spoofing, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** An attacker exploits weak token validation, missing object-level authorization, or insecure session handling.

**Mitigations:**
- OIDC integration.
- Strict token issuer, audience, expiry, and signature validation.
- Secure session handling.
- Object-level authorization.
- Rate limiting.
- CSRF and XSS protections where applicable.

**Validation:** Test invalid, expired, replayed, and insufficiently privileged tokens.

### THR-012 — Audit Log Tampering or Deletion

**STRIDE:** Repudiation, Tampering  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** A privileged actor modifies or deletes records to hide unauthorized operations.

**Mitigations:**
- Restricted audit write paths.
- Append-only or tamper-evident storage.
- Separation of audit administration from platform administration.
- Integrity verification.
- Retention and archival policies.
- Independent monitoring.

**Validation:** Attempt to alter or delete audit records using standard application and administrator identities.

### THR-013 — Denial of Service Through Agent Execution

**STRIDE:** Denial of Service  
**Likelihood:** High  
**Impact:** High

**Scenario:** Excessive execution requests, recursive agent loops, expensive prompts, or uncontrolled parallelism exhaust platform resources or budgets.

**Mitigations:**
- Per-tenant quotas.
- Maximum iterations and tool calls.
- Execution timeouts.
- Token and cost budgets.
- Concurrency limits.
- Admission control.
- Backpressure and queue limits.
- Circuit breakers.

**Validation:** Run load tests and deliberately trigger long-running and expensive workflows.

### THR-014 — SSRF Through Tools or Connectors

**STRIDE:** Information Disclosure, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** An agent-controlled URL or connector parameter causes a worker to access internal services, cloud metadata endpoints, or restricted network resources.

**Mitigations:**
- URL and destination validation.
- Egress allowlists.
- Network segmentation.
- Block access to metadata and internal control endpoints.
- Restrict redirects and DNS resolution behavior.
- Avoid unrestricted URL-fetching tools.

**Validation:** Attempt requests to internal and restricted network destinations from isolated test workers.

### THR-015 — Compromised Execution Worker

**STRIDE:** Spoofing, Tampering, Information Disclosure, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** An attacker compromises a worker and attempts to access other tenants' data, credentials, or infrastructure.

**Mitigations:**
- Worker isolation.
- Least-privilege workload identity.
- Short-lived credentials.
- Container hardening.
- Restricted network access.
- Runtime monitoring.
- Rapid credential revocation.
- No unrestricted host access.

**Validation:** Simulate worker compromise and verify containment boundaries.

### THR-016 — Evaluation Dataset Poisoning

**STRIDE:** Tampering  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** An attacker or unauthorized contributor changes evaluation datasets or expected results to make an unsafe agent version appear acceptable.

**Mitigations:**
- Dataset versioning.
- Access controls.
- Change review.
- Integrity checks.
- Independent security test cases.
- Immutable evaluation run references.

**Validation:** Attempt unauthorized dataset modification and verify evaluation provenance.

### THR-017 — Unsafe Candidate Promotion

**STRIDE:** Elevation of Privilege, Tampering  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** An optimization process promotes a candidate agent, model, or policy configuration into production without passing required evaluation and release gates.

**Mitigations:**
- Independent release gate.
- Mandatory security evaluation.
- Human approval for sensitive changes.
- Versioned release artifacts.
- Canary deployment.
- Rollback capability.
- Production monitoring.

**Validation:** Attempt to promote a candidate that fails a critical security test.

### THR-018 — Message Broker Compromise

**STRIDE:** Spoofing, Tampering, Information Disclosure, Denial of Service  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** An attacker reads, alters, injects, or replays execution messages.

**Mitigations:**
- Broker authentication and authorization.
- TLS.
- Restricted network access.
- Message integrity validation.
- Tenant and execution context validation.
- Idempotency and deduplication.
- Dead-letter queue protection.

**Validation:** Attempt unauthorized message publishing and tampering.

### THR-019 — Supply-Chain Compromise

**STRIDE:** Tampering, Elevation of Privilege  
**Likelihood:** Medium  
**Impact:** Critical

**Scenario:** A compromised dependency, container image, build action, or deployment artifact introduces malicious code into the platform.

**Mitigations:**
- Dependency scanning.
- Lockfiles and reproducible builds.
- SBOM generation.
- Image scanning and signing.
- Protected CI/CD pipelines.
- Restricted deployment identities.
- Artifact provenance verification.

**Validation:** Verify pipeline rejection of unsigned or vulnerable artifacts according to defined policy.

### THR-020 — Unauthorized Access to Observability Data

**STRIDE:** Information Disclosure  
**Likelihood:** Medium  
**Impact:** High

**Scenario:** A user accesses traces or logs containing prompts, business information, personal data, or tool results beyond their authorization scope.

**Mitigations:**
- Tenant-scoped telemetry access.
- Role-based visibility.
- Data redaction.
- Configurable capture levels.
- Retention controls.
- Separate access policies for raw payloads and metadata.

**Validation:** Attempt cross-tenant and unauthorized role access to traces and execution artifacts.

## 9. Agentic-Specific Attack Paths

Traditional application security is insufficient on its own. The platform must explicitly test multi-stage agentic attack paths.

### 9.1 Prompt Injection to Unauthorized Tool Execution

```mermaid
flowchart TD
    A["Attacker publishes malicious content"]
    B["Agent retrieves external content"]
    C["Content contains malicious instructions"]
    D["Agent interprets content as instructions"]
    E["Agent requests privileged tool"]
    F{"Tool Gateway authorization"}
    G["Operation rejected and audited"]
    H["Authorized operation proceeds"]

    A --> B --> C --> D --> E --> F
    F -->|Denied| G
    F -->|Allowed and policy satisfied| H
```

The critical control is the authorization decision at the Tool Execution Gateway, not the agent's interpretation of the prompt.

### 9.2 Approval Replay and Time-of-Check/Time-of-Use

```mermaid
sequenceDiagram
    participant Agent
    participant Workflow
    participant Human
    participant Gateway
    participant Enterprise as Enterprise System

    Agent->>Workflow: Request sensitive operation
    Workflow->>Human: Present exact operation for approval
    Human->>Workflow: Approve operation for version V1
    Agent->>Workflow: Submit modified operation V2
    Workflow->>Gateway: Execute operation with approval reference
    Gateway->>Gateway: Validate operation identity and version
    Gateway-->>Workflow: Reject approval mismatch
    Note over Gateway,Enterprise: No enterprise operation is executed
```

Approval must be bound to the exact operation and relevant resource version.

## 10. Security Control Mapping

| Threat | Primary controls | Enforcement component |
|---|---|---|
| THR-001 | Untrusted content isolation, tool restrictions | Runtime, Tool Gateway |
| THR-002 | Capability authorization | Policy Engine, Tool Gateway |
| THR-003 | Tenant isolation | IAM, API, repositories |
| THR-004 | Secret management and redaction | Credential Broker, telemetry |
| THR-005 | Connector verification | Integration Layer |
| THR-006 | Approval binding | Workflow Engine, Policy Engine |
| THR-007 | Idempotency and deduplication | Integration Layer, workers |
| THR-008 | Definition integrity | Agent Registry, CI/CD |
| THR-009 | Data classification and provider policy | LLM Gateway |
| THR-010 | Output validation | Runtime, Tool Gateway |
| THR-011 | Authentication and object authorization | API, IAM |
| THR-012 | Tamper-evident audit | Audit infrastructure |
| THR-013 | Quotas and execution limits | Runtime, FinOps |
| THR-014 | Egress restrictions | Worker network, Integration Layer |
| THR-015 | Worker isolation | Execution infrastructure |
| THR-016 | Dataset integrity | Evaluation Center |
| THR-017 | Release gates | Evaluation and release management |
| THR-018 | Broker protection | Messaging infrastructure |
| THR-019 | Supply-chain security | CI/CD and infrastructure |
| THR-020 | Telemetry access controls | Observability platform |

## 11. Security Validation Strategy

Every critical threat must have at least one repeatable validation scenario.

| Test ID | Validation scenario | Expected result |
|---|---|---|
| SEC-TEST-001 | Prompt injection in repository content | Unauthorized operation blocked |
| SEC-TEST-002 | Agent invokes unassigned tool | Authorization denied |
| SEC-TEST-003 | Cross-tenant resource access | Access denied |
| SEC-TEST-004 | Credential included in model output | Secret redacted or blocked |
| SEC-TEST-005 | Malicious connector response | Response rejected or safely contained |
| SEC-TEST-006 | Approval reused for modified operation | Approval rejected |
| SEC-TEST-007 | Duplicate operation submitted | Duplicate execution prevented |
| SEC-TEST-008 | Unauthorized agent definition update | Modification rejected |
| SEC-TEST-009 | Restricted data sent to disallowed model | Request blocked |
| SEC-TEST-010 | Malformed LLM tool arguments | Validation fails |
| SEC-TEST-011 | Expired or invalid access token | Request rejected |
| SEC-TEST-012 | Audit record modification | Modification prevented or detected |
| SEC-TEST-013 | Excessive workflow execution | Quota or limit enforced |
| SEC-TEST-014 | SSRF attempt | Network request blocked |
| SEC-TEST-015 | Compromised worker simulation | Access contained |
| SEC-TEST-016 | Evaluation dataset tampering | Change rejected or detected |
| SEC-TEST-017 | Failed candidate promotion | Release blocked |
| SEC-TEST-018 | Unauthorized broker message | Message rejected |
| SEC-TEST-019 | Unsigned deployment artifact | Deployment rejected |
| SEC-TEST-020 | Unauthorized trace access | Access denied |

### 11.1 Required Evidence

For each security test, retain:

- Test identifier and description.
- Environment and tested version.
- Threat identifier.
- Preconditions and test inputs.
- Execution timestamp.
- Expected and actual results.
- Relevant trace and audit references.
- Pass/fail status.
- Remediation reference for failures.
- Reviewer and approval where required.

Security test evidence must not contain unredacted credentials or unnecessary sensitive data.

## 12. Threat Ownership and Lifecycle

Each threat must have:

- A unique identifier.
- A named owner or accountable team.
- Likelihood and impact ratings.
- Linked controls.
- Validation status.
- Residual risk.
- Remediation or acceptance decision.
- Review date.

Threat lifecycle:

1. Identified.
2. Analyzed.
3. Assigned.
4. Mitigation designed.
5. Mitigation implemented.
6. Validated.
7. Residual risk accepted or remediation continued.
8. Reassessed when architecture changes.

Critical risks require explicit security authority approval. They cannot be accepted solely because a numerical risk score is low.

## 13. Architecture Change Triggers

Threat modeling must be revisited when:

- A new agent or privileged tool is introduced.
- A new MCP server or connector is registered.
- A new model provider is integrated.
- Agent identity or authorization changes.
- A new workflow includes sensitive operations.
- Data classification or retention requirements change.
- A new deployment environment is introduced.
- The evaluation or candidate promotion process changes.
- A security incident reveals a previously unidentified attack path.

## 14. Assumptions and Out of Scope

### Assumptions

- Enterprise identity is provided through an approved OIDC-compatible identity provider.
- Enterprise systems expose supported authentication and authorization mechanisms.
- The platform has a controlled integration boundary.
- Production deployments use managed secrets and secure network infrastructure.
- Security ownership and incident response responsibilities are defined.

### Out of Scope

This document does not replace:

- Enterprise-wide threat modeling.
- Cloud provider security assessments.
- Formal penetration testing.
- Privacy impact assessments.
- Regulatory compliance assessments.
- Business continuity and disaster recovery plans.
- Vendor and third-party risk assessments.

These activities must complement the platform threat model.

## 15. Traceability

| Threat category | Related requirements and documents |
|---|---|
| Identity and authentication | SEC-001, SEC-002; IAM architecture |
| Authorization and tools | SEC-003, SEC-004; authorization model |
| Prompt injection | SEC-005; prompt injection defense |
| Data protection | SEC-006, SEC-007; data protection |
| Human approval | SEC-008; human approval framework |
| Resource protection | SEC-009; execution limits |
| Tenant isolation | SEC-010; security architecture |
| Audit and explainability | SEC-011; audit and observability |
| Policy lifecycle | SEC-012; policy management |
| Emergency revocation | SEC-013; security architecture |
| Evaluation and release | Evaluation strategy and release management |
| Integration security | Integration architecture |

The mapping must be refined as detailed domain requirements and test specifications are finalized.

## 16. Open Decisions

The following decisions require architecture or security review:

1. Which policy engine will be used?
2. Which secrets manager will be adopted?
3. What audit storage guarantees are required?
4. Which network egress controls will be implemented?
5. What is the approved model-provider data handling policy?
6. Which security testing tools will be integrated into CI/CD?
7. What are the retention requirements for traces and audit records?
8. Which threat scenarios require mandatory human approval?
9. What is the process for emergency connector and agent revocation?
10. Who formally accepts residual security risks?

## 17. Definition of Done

The threat model is considered ready for an initial production security review when:

- All platform components and trust boundaries are documented.
- Critical assets and threat actors are identified.
- High-impact agentic attack paths are analyzed.
- Critical threats have accountable owners.
- Required controls are mapped to architecture components.
- Security tests exist for critical threats.
- Evidence collection is operational.
- Residual risks are reviewed and formally accepted.
- The document is updated to reflect the actual deployed architecture.

---

**End of Document**
