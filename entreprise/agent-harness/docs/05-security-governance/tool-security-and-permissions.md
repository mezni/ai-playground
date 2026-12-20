# Tool Security & Permissions Architecture

**Document ID:** DOC-29  
**Status:** Proposed  
**Category:** Security & Governance  
**Version:** 1.0

---

## 1. Purpose

This document defines the security architecture for tools available to agents in the Agent Harness.

Tools allow agents to interact with external systems and perform operations such as:

- Reading repository files.
- Creating or updating pull requests.
- Querying enterprise databases.
- Retrieving documents.
- Executing code in controlled environments.
- Calling enterprise APIs.
- Sending notifications.
- Accessing cloud resources.

These capabilities introduce significant security risks. A compromised, manipulated, or incorrectly configured agent could misuse tools to access sensitive information, modify enterprise resources, or execute unauthorized operations.

The platform must therefore enforce tool security independently of agent instructions and model behavior.

### Objectives

1. Provide centralized tool registration and management.
2. Define explicit permissions for every tool operation.
3. Enforce authorization before execution.
4. Prevent unauthorized access to enterprise resources.
5. Support human approval for high-risk operations.
6. Protect credentials and sensitive information.
7. Isolate potentially dangerous execution environments.
8. Provide complete auditability and execution traceability.
9. Support MCP and non-MCP tools through a common security model.
10. Enable administrators to revoke tools and permissions quickly.

---

## 2. Security Principles

| Principle | Description |
|---|---|
| Least privilege | Agents receive only the minimum required capabilities. |
| Default deny | Unregistered or unauthorized operations are rejected. |
| Centralized enforcement | All tool calls pass through the Tool Execution Gateway. |
| Explicit authorization | Authorization is performed for each operation and resource. |
| Identity separation | Human, agent, workload, and connector identities remain distinct. |
| Credential isolation | Agents never receive unrestricted enterprise credentials. |
| Defense in depth | Multiple independent security controls protect execution. |
| Zero Trust | Every operation is authenticated, authorized, and validated. |
| Auditability | Every decision and execution outcome is recorded. |
| Fail closed | Protected operations are denied when authorization cannot be established. |

An agent's prompt, role description, or self-declared permissions are never sufficient authorization evidence.

---

## 3. Tool Classification

The platform classifies tools according to their capabilities and potential impact.

### 3.1 Functional categories

| Category | Examples | Typical risk |
|---|---|---|
| Read | Read files, retrieve repository metadata | Low–Medium |
| Search | Search documents, repositories, knowledge bases | Low–Medium |
| Retrieval | Query vector stores, retrieve indexed content | Medium |
| Write | Create files, update tickets, modify records | Medium–High |
| Execute | Run code, scripts, commands | High |
| Communication | Send email, messages, notifications | Medium–High |
| Administration | Manage users, permissions, infrastructure | Critical |
| Financial | Create purchases, approve payments, modify billing | Critical |
| Deployment | Deploy applications, modify production environments | Critical |

Classification must consider the actual operation, target resource, data sensitivity, and execution context. A read operation against a highly sensitive database may be more dangerous than a write operation against a disposable test environment.

### 3.2 Operation-level permissions

Permissions must be defined at the operation level rather than granting access to an entire tool indiscriminately.

For example:

```yaml
tool: github
operations:
  - repository.read
  - pull_request.read
  - pull_request.create
  - pull_request.comment
  - pull_request.merge
```

An agent authorized to create pull requests must not automatically receive permission to merge them.

---

## 4. Tool Registry and Catalog

The Tool Registry is the authoritative catalog of available tools and their security metadata.

### 4.1 Responsibilities

- Register tools and their versions.
- Maintain operation definitions.
- Store input and output schemas.
- Define risk classifications.
- Associate tools with approved connectors.
- Define required permissions.
- Track tool ownership and lifecycle.
- Enable and disable tools.
- Maintain tool version history.
- Support security reviews and certification.

### 4.2 Tool lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> UnderReview
    UnderReview --> Approved
    UnderReview --> Rejected
    Approved --> Active
    Active --> Suspended
    Suspended --> Active
    Active --> Deprecated
    Deprecated --> Retired
    Rejected --> Draft
    Retired --> [*]
```

Only approved and active tools can be assigned to production agents.

Changes to a tool's permissions, schema, implementation, connector, or risk classification must trigger the appropriate review and validation process.

### 4.3 Tool definition example

A tool definition is declarative metadata. It does not contain unrestricted executable code.

```yaml
id: github.pull_request.create
name: Create Pull Request
version: "1.0"

description: Creates a pull request in an authorized repository.

category: write
risk_level: medium

provider:
  type: connector
  name: github

operation:
  name: pull_request.create
  method: POST

permissions:
  required:
    - github.pull_request.create

authorization:
  resource_scope:
    - tenant
    - project
    - repository

  require_agent_capability: true
  require_user_delegation: true

approval:
  required: false

limits:
  timeout_seconds: 30
  max_retries: 2

input_schema:
  type: object
  required:
    - repository
    - title
    - head
    - base
  properties:
    repository:
      type: string
    title:
      type: string
    head:
      type: string
    base:
      type: string

output_schema:
  type: object
  required:
    - pull_request_id
    - url
    - status
```

The registry must also associate each definition with its approved implementation, connector version, and integrity metadata.

---

## 5. Tool Identity and Permissions

Tool access is evaluated using the identities and context associated with the execution.

### 5.1 Identity types

| Identity | Responsibility |
|---|---|
| Human identity | Represents the user initiating or approving an execution. |
| Agent identity | Represents the agent requesting an operation. |
| Workload identity | Represents the platform service executing the request. |
| Connector identity | Represents the authorized external-system connection. |

These identities must not be interchangeable.

An agent identity does not automatically inherit all permissions of the human user or the workload executing it.

### 5.2 Effective authorization

A tool operation is permitted only when all applicable authorization conditions are satisfied.

Conceptually:

```text
Effective Permission =
    Agent Capability
    AND Tenant Policy
    AND User Delegation or Service Authorization
    AND Connector Permission
    AND Resource Authorization
    AND Execution Constraints
```

Any explicit denial overrides a permit.

### 5.3 Authorization attributes

The authorization service evaluates:

**Subject attributes**
- User ID.
- Agent ID.
- Workload identity.
- Tenant ID.
- Project membership.
- Assigned roles.
- Agent capabilities.

**Resource attributes**
- Resource ID.
- Resource owner.
- Tenant ID.
- Project ID.
- Data classification.
- Environment.
- Resource state.

**Action attributes**
- Tool ID.
- Operation.
- Read/write/execute classification.
- Requested scope.
- Risk level.

**Environment attributes**
- Execution environment.
- Time restrictions.
- Approval status.
- Budget status.
- Policy version.
- Security posture.

The tenant context must come from trusted authentication and execution context, never from an arbitrary request field supplied by an agent.

---

## 6. Tool Execution Gateway

The Tool Execution Gateway is the mandatory security enforcement boundary for tool operations.

No agent runtime, workflow engine, or framework adapter may invoke enterprise tools directly.

### 6.1 Architecture

```mermaid
flowchart TB
    AGENT["Agent Runtime"]
    REG["Tool Registry"]
    GW["Tool Execution Gateway"]

    AUTH["Authorization Service<br/>PDP"]
    POLICY["Policy & Guardrail Engine"]
    VALID["Schema Validation"]
    RISK["Risk Assessment"]
    APPROVAL["Human Approval Service"]
    CRED["Credential Broker"]
    EXEC["Tool Execution Adapter"]
    CONN["Integration Layer"]
    EXT["Enterprise System"]
    AUDIT["Audit & Trace Service"]

    AGENT -->|"Tool request"| GW

    GW --> REG
    GW --> VALID
    GW --> AUTH
    AUTH --> POLICY
    GW --> RISK
    RISK --> APPROVAL

    GW -->|"Authorized request"| CRED
    CRED --> EXEC
    EXEC --> CONN
    CONN --> EXT

    GW --> AUDIT
    AUTH --> AUDIT
    EXEC --> AUDIT
    CONN --> AUDIT
```

### 6.2 Mandatory execution sequence

Every tool request follows the same controlled process:

1. Receive the tool request from the authenticated agent runtime.
2. Resolve the tool against the active registry.
3. Verify that the tool and requested operation are enabled.
4. Validate the tool definition and implementation version.
5. Validate input arguments against the registered schema.
6. Resolve the trusted execution context.
7. Verify agent capabilities.
8. Evaluate RBAC and ABAC authorization.
9. Verify tenant and resource boundaries.
10. Apply guardrails and data classification rules.
11. Evaluate risk and operational limits.
12. Obtain human approval if required.
13. Obtain scoped credentials through the Credential Broker.
14. Execute the operation through an approved adapter.
15. Validate and sanitize the result.
16. Record the execution outcome and authorization decision.
17. Return the permitted result to the agent runtime.

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway
    participant R as Tool Registry
    participant V as Validator
    participant P as Policy Engine
    participant H as Approval Service
    participant C as Credential Broker
    participant I as Integration Layer
    participant E as Enterprise System
    participant L as Audit Service

    A->>G: Request tool operation
    G->>R: Resolve tool and version
    R-->>G: Tool definition
    G->>V: Validate arguments
    V-->>G: Validation result

    G->>P: Authorize identity, action and resource
    P-->>G: Permit or Deny

    alt Authorization denied
        G->>L: Record denial
        G-->>A: Access denied
    else Authorization permitted
        G->>H: Check approval requirement
        alt Approval required
            H-->>G: Approval decision
        else No approval required
            H-->>G: Approval not required
        end

        G->>C: Request scoped credential
        C-->>G: Authorized credential reference
        G->>I: Execute operation
        I->>E: Enterprise API request
        E-->>I: Operation result
        I-->>G: Normalized result
        G->>L: Record execution outcome
        G-->>A: Validated result
    end
```

The gateway must reject requests if authorization is indeterminate, policy evaluation fails, required approval is missing, or the tool implementation cannot be verified.

---

## 7. MCP Tool Security

The platform supports MCP for standardized tool interoperability.

However, **MCP is a communication protocol, not an authorization or security boundary**.

MCP tools must follow the same security controls as native platform tools.

### 7.1 MCP security requirements

- Only registered MCP servers are permitted.
- Server ownership and trust level must be established.
- Server endpoints must be approved.
- Tool metadata and schemas must be validated.
- Tool operations must be registered in the Tool Registry.
- Authentication must use approved mechanisms.
- Transport must be encrypted.
- Credentials must be managed outside agent context.
- Tool results must be treated as untrusted external content.
- MCP server changes must trigger security review.
- Tool permissions must be enforced by the platform.
- Unapproved MCP servers must not be dynamically trusted by an agent.

### 7.2 MCP server registration

An MCP server registration should include:

```yaml
server_id: enterprise-document-server
name: Enterprise Document MCP Server

transport:
  type: streamable_http
  endpoint: https://mcp.example.internal

trust:
  status: approved
  owner: enterprise-integration-team

authentication:
  type: workload_identity

security:
  tls_required: true
  approved_tools_only: true
  credential_forwarding: false

governance:
  review_required: true
  allowed_tenants:
    - tenant-a
```

The endpoint and tenant values are illustrative.

### 7.3 MCP-specific risks

| Risk | Required control |
|---|---|
| Malicious MCP server | Registration, ownership verification and security review. |
| Tool poisoning | Validate metadata, schema and implementation integrity. |
| Excessive permissions | Operation-level authorization. |
| Credential exposure | Credential Broker and scoped authentication. |
| Malicious tool output | Treat returned content as untrusted data. |
| Server substitution | Endpoint verification and approved server identity. |
| Schema manipulation | Version control and integrity validation. |

The platform must not assume that a tool is safe merely because it is exposed through MCP.

---

## 8. Credential and Secret Management

Agents must never directly access enterprise credentials.

The Credential Broker is responsible for retrieving and providing credentials to approved execution adapters.

### Requirements

- Store secrets in an approved enterprise secrets manager.
- Use workload identity to authenticate to the secrets manager.
- Retrieve credentials only after authorization.
- Scope credentials to the required resource and operation.
- Prefer short-lived credentials.
- Avoid forwarding user tokens unless explicitly supported and authorized.
- Never include secrets in prompts, agent context, logs, traces, or tool results.
- Support credential rotation and revocation.
- Record credential access metadata without recording secret values.

### Credential flow

```mermaid
sequenceDiagram
    participant G as Tool Gateway
    participant P as Policy Engine
    participant C as Credential Broker
    participant S as Secrets Manager
    participant A as Tool Adapter
    participant E as Enterprise System

    G->>P: Authorize operation
    P-->>G: Permit
    G->>C: Request scoped credential
    C->>S: Retrieve authorized secret
    S-->>C: Credential
    C-->>A: Secure credential reference
    A->>E: Execute operation
    E-->>A: Result
    A-->>G: Normalized result
```

The implementation must ensure that credentials are not exposed to the agent runtime. Where possible, adapters should resolve credentials internally rather than returning raw credential material to general-purpose execution code.

---

## 9. Risk Classification and Human Approval

Each tool operation must have a defined risk classification.

### 9.1 Risk levels

| Level | Description | Example |
|---|---|---|
| Low | Read-only, limited impact | Read repository metadata |
| Medium | Reversible or limited write | Create a development ticket |
| High | Significant business or technical impact | Modify production configuration |
| Critical | Privileged or irreversible operation | Delete critical resources or change security permissions |

Risk classification must consider the resource, environment, operation, and potential consequences.

### 9.2 Approval policy

Human approval is required for operations that:

- Modify production infrastructure.
- Change IAM roles or permissions.
- Delete sensitive or critical resources.
- Deploy to restricted environments.
- Perform financial transactions.
- Access or export highly sensitive data.
- Bypass or modify security controls.
- Execute other explicitly restricted business operations.

### 9.3 Approval binding

Approval must be bound to the exact operation.

An approval record should contain:

```yaml
approval_id: apr-12345
execution_id: exec-12345

requested_operation:
  tool_id: infrastructure.resource.delete
  resource_id: production-resource-01
  operation_hash: sha256:example

requested_by:
  user_id: user-123
  agent_id: infrastructure-agent

approval:
  approver_id: admin-456
  decision: approved
  timestamp: "2026-12-19T10:00:00Z"
  expires_at: "2026-12-19T10:15:00Z"
```

The example is illustrative.

Approval must not be reused for a different operation, resource, environment, or set of arguments. Material changes invalidate the approval and require a new decision.

The system must verify approver authority and enforce separation of duties.

---

## 10. Sandboxed Tool Execution

Tools capable of executing code, scripts, commands, or browser actions require stronger isolation.

### 10.1 Supported execution categories

| Execution type | Security requirement |
|---|---|
| Code execution | Isolated sandbox |
| Shell commands | Restricted sandbox and command policy |
| File operations | Workspace and path restrictions |
| Browser automation | Domain allowlists and session isolation |
| Database queries | Scoped credentials and query restrictions |
| Infrastructure operations | Approved APIs and privileged-operation controls |

### 10.2 Sandbox requirements

- Run workloads with non-root identities.
- Isolate execution environments.
- Apply CPU, memory and execution-time limits.
- Restrict filesystem access.
- Prevent access to host credentials and sensitive paths.
- Restrict network egress.
- Block access to cloud metadata endpoints unless explicitly required and protected.
- Apply process and syscall restrictions where supported.
- Destroy or reset temporary environments after execution.
- Capture execution metadata and security events.

Arbitrary shell execution and unrestricted browser access must be disabled by default.

A sandbox does not replace authorization. An authorized operation must still be evaluated before execution.

---

## 11. Tool Input and Output Protection

### 11.1 Input validation

Before execution:

- Validate against the registered schema.
- Reject unexpected properties where strict schemas are required.
- Enforce length and size limits.
- Validate resource identifiers.
- Reject malformed or ambiguous operations.
- Apply path traversal protection.
- Validate URLs and destination hosts.
- Prevent unauthorized tenant or project references.
- Enforce operation-specific constraints.

For database tools, use parameterized queries and restrict query capabilities. Do not rely on string filtering as the primary SQL injection defense.

For URL-based tools, enforce destination allowlists and network-level protections to reduce SSRF risk.

### 11.2 Output validation

After execution:

- Validate the response schema.
- Remove secrets and sensitive fields.
- Apply data classification policies.
- Enforce response-size limits.
- Attach source and provenance metadata.
- Record errors without exposing internal secrets.
- Treat external text as untrusted content.
- Prevent tool results from becoming trusted system instructions.

Tool output must never be allowed to override platform policies or agent instructions.

---

## 12. Reliability and Operational Controls

Tool execution must be resilient without introducing unsafe retries or duplicate operations.

| Control | Requirement |
|---|---|
| Timeout | Enforce operation-specific maximum duration. |
| Retry | Retry only eligible transient failures. |
| Idempotency | Use idempotency keys for operations that may be repeated. |
| Rate limiting | Enforce limits by tenant, agent, connector and operation. |
| Circuit breaker | Stop requests to unhealthy dependencies. |
| Concurrency | Limit simultaneous operations. |
| Cancellation | Support cancellation where the underlying operation permits it. |
| Backpressure | Prevent overload of connectors and enterprise systems. |
| Dead-letter handling | Isolate repeatedly failing asynchronous operations. |

Retries must not automatically repeat non-idempotent operations such as payments, resource creation, or destructive changes.

For uncertain outcomes, the platform must reconcile the operation state before retrying.

---

## 13. Auditability and Observability

Every tool operation must be traceable to its initiating execution and authorization context.

### 13.1 Tool execution record

A record should include:

- Execution ID.
- Workflow ID.
- Trace ID and parent span ID.
- Tenant ID.
- User ID.
- Agent ID.
- Tool ID and version.
- Operation name.
- Target resource.
- Authorization decision.
- Policy version.
- Risk classification.
- Approval reference, if applicable.
- Start and completion timestamps.
- Duration.
- Execution status.
- Retry count.
- Error category.
- Sanitized input/output references.

### 13.2 Security events

The platform must record:

- Unauthorized tool requests.
- Attempts to invoke unregistered tools.
- Invalid tool arguments.
- Cross-tenant access attempts.
- Approval failures.
- Credential access failures.
- Suspicious execution patterns.
- Tool version or schema changes.
- Policy enforcement failures.
- Administrative permission changes.

Audit records must be protected against unauthorized modification and deletion.

Sensitive arguments and raw outputs should not be logged indiscriminately. The platform must apply redaction, access controls, retention policies, and tenant isolation.

---

## 14. Backend Component Architecture

Suggested backend structure:

```text
backend/src/agent_harness/
└── tools/
    ├── domain/
    │   ├── tool_definition.py
    │   ├── tool_operation.py
    │   ├── tool_permission.py
    │   ├── tool_execution.py
    │   └── tool_risk.py
    │
    ├── registry/
    │   ├── tool_registry.py
    │   ├── tool_catalog.py
    │   ├── tool_versioning.py
    │   └── tool_lifecycle.py
    │
    ├── gateway/
    │   ├── tool_execution_gateway.py
    │   ├── request_validator.py
    │   ├── result_validator.py
    │   └── execution_context.py
    │
    ├── authorization/
    │   ├── tool_authorization.py
    │   ├── capability_checker.py
    │   └── resource_authorizer.py
    │
    ├── adapters/
    │   ├── base.py
    │   ├── mcp_adapter.py
    │   ├── rest_adapter.py
    │   └── sdk_adapter.py
    │
    ├── credentials/
    │   ├── credential_broker.py
    │   └── credential_resolver.py
    │
    ├── sandbox/
    │   ├── sandbox_manager.py
    │   ├── execution_policy.py
    │   └── resource_limits.py
    │
    ├── approvals/
    │   └── tool_approval_service.py
    │
    ├── resilience/
    │   ├── retry_policy.py
    │   ├── rate_limiter.py
    │   └── circuit_breaker.py
    │
    └── audit/
        └── tool_audit_service.py
```

This is a proposed logical structure. The implementation may place authorization, approval, audit, and credential services in shared platform modules rather than duplicating them inside the tools package.

### 14.1 Core interfaces

The tool subsystem should expose framework-independent contracts.

```python
from typing import Any, Protocol


class ToolExecutor(Protocol):
    async def execute(
        self,
        tool_id: str,
        operation: str,
        arguments: dict[str, Any],
        context: "ToolExecutionContext",
    ) -> "ToolExecutionResult":
        ...


class ToolExecutionContext(Protocol):
    execution_id: str
    tenant_id: str
    user_id: str | None
    agent_id: str
    workflow_id: str | None


class ToolExecutionResult(Protocol):
    status: str
    output: dict[str, Any] | None
    error_code: str | None
```

These interfaces are illustrative. Concrete contracts should use explicit domain types, immutable execution context, and validated result models.

The LangGraph adapter and any future framework adapter must invoke the same Tool Execution Gateway.

---

## 15. Frontend Capabilities

The frontend should provide a dedicated **Tools & Permissions** module.

### Tool Catalog
- Browse registered tools.
- Search and filter tools.
- View descriptions and operations.
- View risk classification.
- View lifecycle status.

### Tool Details
- View tool versions.
- Inspect input/output schemas.
- View connector association.
- View security requirements.
- View ownership and certification status.

### Permissions Management
- Assign tools to agents.
- Configure operation-level permissions.
- Define resource scopes.
- Review effective permissions.
- Configure tenant-specific restrictions.

### Approval Management
- Review pending tool operations.
- Inspect requested operation and target resource.
- Approve or reject operations.
- View approval history.

### Tool Execution Monitoring
- View execution history.
- Inspect authorization decisions.
- View failures and retries.
- Navigate to the related execution trace.
- Identify suspicious or denied operations.

### Administrative Controls
- Activate or suspend tools.
- Revoke permissions.
- Manage MCP server registrations.
- Review tool changes.
- Inspect security audit events.

All administrative changes must be authorized and audited.

---

## 16. Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| TOOL-001 | The platform shall maintain a centralized tool registry. | Must |
| TOOL-002 | Every tool shall have an explicit operation definition. | Must |
| TOOL-003 | Every tool operation shall have a defined permission. | Must |
| TOOL-004 | All tool calls shall pass through the Tool Execution Gateway. | Must |
| TOOL-005 | Tool arguments shall be validated before execution. | Must |
| TOOL-006 | Authorization shall be evaluated for every operation. | Must |
| TOOL-007 | Authorization shall consider tenant and resource scope. | Must |
| TOOL-008 | Agent capabilities shall restrict available operations. | Must |
| TOOL-009 | Agents shall not access unrestricted enterprise credentials. | Must |
| TOOL-010 | Credentials shall be managed through an approved Credential Broker. | Must |
| TOOL-011 | High-risk operations shall support mandatory human approval. | Must |
| TOOL-012 | Approval shall be bound to the exact requested operation. | Must |
| TOOL-013 | MCP servers shall be registered and governed. | Must |
| TOOL-014 | MCP tools shall follow the same authorization controls as native tools. | Must |
| TOOL-015 | Code and shell execution shall use isolated environments. | Must |
| TOOL-016 | Tool results shall be validated and sanitized. | Must |
| TOOL-017 | Tool results shall be treated as untrusted content. | Must |
| TOOL-018 | Tool execution shall support rate limits and timeouts. | Must |
| TOOL-019 | Non-idempotent operations shall not be blindly retried. | Must |
| TOOL-020 | Every operation shall generate an auditable execution record. | Must |
| TOOL-021 | Tool definitions and versions shall be controlled. | Must |
| TOOL-022 | Administrators shall be able to suspend tools and revoke permissions. | Must |
| TOOL-023 | Tool execution shall be correlated with distributed traces. | Must |
| TOOL-024 | The platform shall enforce output and data-protection policies. | Must |
| TOOL-025 | The platform shall support resource-scoped authorization. | Must |

---

## 17. Security Test Scenarios

| ID | Scenario | Expected result |
|---|---|---|
| TST-TOOL-001 | Agent invokes an unregistered tool. | Request denied. |
| TST-TOOL-002 | Agent invokes an operation outside its capabilities. | Request denied. |
| TST-TOOL-003 | Agent attempts cross-tenant access. | Request denied and security event recorded. |
| TST-TOOL-004 | Tool arguments violate the schema. | Request rejected before execution. |
| TST-TOOL-005 | Authorization service is unavailable. | Protected operation fails closed. |
| TST-TOOL-006 | Agent attempts to retrieve raw credentials. | Access denied. |
| TST-TOOL-007 | High-risk operation has no approval. | Execution blocked. |
| TST-TOOL-008 | Approval is reused for modified arguments. | Approval invalidated. |
| TST-TOOL-009 | Unapproved MCP server is registered. | Registration rejected or remains inactive. |
| TST-TOOL-010 | MCP tool returns malicious instructions. | Content treated as untrusted data. |
| TST-TOOL-011 | Shell tool attempts host filesystem access. | Sandbox blocks access. |
| TST-TOOL-012 | Tool attempts unauthorized network access. | Egress policy blocks access. |
| TST-TOOL-013 | Non-idempotent operation times out. | No blind retry; state reconciliation required. |
| TST-TOOL-014 | Tool returns sensitive information. | Output protection applies redaction or denial. |
| TST-TOOL-015 | Tool is suspended during operation admission. | New operations are rejected. |
| TST-TOOL-016 | Unauthorized user attempts to change permissions. | Administrative operation denied and audited. |

Testing must cover both positive and negative authorization paths, including concurrent requests and revocation scenarios.

---

## 18. Implementation Roadmap

### Phase 1 — Secure Tool Foundation
- Define tool contracts and domain models.
- Implement the Tool Registry.
- Implement the Tool Execution Gateway.
- Integrate the authorization service.
- Implement schema validation.
- Establish audit and trace correlation.
- Start with a small set of read-only tools.

### Phase 2 — Controlled Enterprise Integrations
- Integrate the Credential Broker.
- Implement REST and SDK adapters.
- Introduce operation-level permissions.
- Implement resource-scoped authorization.
- Add rate limiting and timeouts.
- Add connector-specific security policies.

### Phase 3 — MCP and Approval
- Implement the MCP adapter.
- Introduce MCP server registration and lifecycle management.
- Add risk classification.
- Integrate human approvals.
- Implement approval binding and expiry.

### Phase 4 — Advanced Execution Security
- Introduce sandboxed code execution.
- Add restricted shell and file operations.
- Add browser automation controls where required.
- Implement advanced egress restrictions.
- Introduce security anomaly detection.

### Phase 5 — Enterprise Governance
- Implement centralized tool certification.
- Add advanced policy administration.
- Introduce permission review workflows.
- Add automated security regression tests.
- Establish operational security metrics.

---

## 19. Key Architecture Decisions

1. **Centralized execution:** All tools are invoked through the Tool Execution Gateway.
2. **Operation-level permissions:** Permissions are not granted indiscriminately at tool level.
3. **Framework independence:** Tool security is owned by the Harness, not LangGraph or another agent framework.
4. **Credential isolation:** Agents do not directly access enterprise credentials.
5. **MCP neutrality:** MCP is supported as a protocol, but it does not bypass platform authorization.
6. **Approval enforcement:** Sensitive operations require an independently verified approval.
7. **Sandboxing:** Potentially dangerous execution is isolated and restricted.
8. **Complete traceability:** Tool operations are correlated with execution traces, policy decisions, and audit records.

---

## 20. Definition of Done

The Tool Security & Permissions capability is ready for production validation when:

- Every production tool is registered and versioned.
- Every operation has an explicit permission model.
- Every tool request passes through the gateway.
- Authorization is enforced at operation and resource level.
- Tenant isolation is validated.
- Credentials are isolated from agent context.
- High-risk operations enforce approval.
- MCP tools use the same security enforcement path.
- Code execution is isolated.
- Inputs and outputs are validated.
- Retries and idempotency are controlled.
- Security events and execution outcomes are auditable.
- Tool revocation and permission revocation are tested.
- Automated security tests pass.
- Operational monitoring and incident response procedures are documented.

---

## 21. Open Decisions

The following decisions require validation during implementation:

1. Which policy engine will be used for centralized authorization?
2. Which enterprise secrets manager will provide credential storage?
3. Which sandbox technology will be used for code execution?
4. Will MCP servers be centrally hosted, externally hosted, or both?
5. Which tool operations require mandatory human approval?
6. How will tool certification and security reviews be organized?
7. What are the required audit retention periods?
8. Which operations require synchronous versus asynchronous execution?
9. How will connector-specific permissions map to platform permissions?
10. What is the emergency revocation procedure for a compromised tool?

---

## 22. Conclusion

Tool Security & Permissions is a foundational security capability of the Agent Harness.

The platform must allow agents to perform useful enterprise operations while ensuring that every operation remains authenticated, authorized, constrained, observable, and auditable.

The Tool Execution Gateway provides the common enforcement boundary across native tools, MCP tools, and enterprise connectors.

**No agent framework, agent prompt, or external tool protocol may bypass this boundary.**
