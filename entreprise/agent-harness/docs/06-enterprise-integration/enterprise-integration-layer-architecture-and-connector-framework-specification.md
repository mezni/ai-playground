# Enterprise Integration Layer Architecture & Connector Framework Specification

**Document ID:** INT-002  
**Project:** Agent Harness  
**Version:** 1.0  
**Status:** Proposed Architecture Baseline  
**Category:** Enterprise Integration  
**Audience:** Solution Architects, Backend Engineers, AI Engineers, Security Engineers, DevOps and Integration Engineers

---

# 1. Purpose

This document defines the architecture and technical implementation standards for the Enterprise Integration Layer.

The Integration Layer provides a controlled abstraction between Agent Harness and external enterprise systems.

It is responsible for:

- Connector registration and lifecycle management.
- Standardized connector contracts.
- Enterprise API connectivity.
- MCP integration.
- Credential retrieval and isolation.
- Tool execution authorization.
- Input and output validation.
- Integration policies.
- Rate limiting and resilience.
- Integration audit and observability.
- Remote integration worker execution.

The objective is to support multiple enterprise ecosystems without introducing client-specific dependencies into the Agent Harness Core.

## 1.1 Architectural objectives

The Integration Layer must:

1. Isolate the Agent Runtime from enterprise-specific APIs.
2. Provide a standardized connector contract.
3. Support multiple integration protocols.
4. Enforce authorization before executing external operations.
5. Prevent direct credential access by agents.
6. Support delegated and workload identities.
7. Support centralized and hybrid deployment.
8. Provide consistent error handling.
9. Support retries and idempotency.
10. Generate correlated audit and telemetry events.
11. Support connector versioning.
12. Allow connectors to be added independently.

## 1.2 Scope

In scope:

- Integration architecture.
- Connector abstractions.
- Connector registry.
- Connector lifecycle.
- Tool Execution Gateway.
- Credential Broker abstraction.
- MCP adapter.
- REST and SDK adapters.
- Remote integration workers.
- Authorization and policy enforcement.
- Resilience and observability.

Out of scope:

- Detailed implementation of every enterprise connector.
- Client-specific business workflows.
- Implementation of a complete enterprise secrets manager.
- Replacement of external API gateways.
- Development of an independent MCP protocol implementation.

---

# 2. Architectural Principles

| ID | Principle | Description |
|---|---|---|
| INT-002-PR-001 | Integration Isolation | Enterprise connectivity must be isolated from the Core. |
| INT-002-PR-002 | Standard Contracts | All connectors must implement platform-owned contracts. |
| INT-002-PR-003 | Default Deny | Unregistered or unauthorized operations are rejected. |
| INT-002-PR-004 | Credential Isolation | Credentials are never exposed to agent instructions or model context. |
| INT-002-PR-005 | Runtime Authorization | Authorization is evaluated for every protected operation. |
| INT-002-PR-006 | Protocol Abstraction | REST, SDK, MCP and other protocols are isolated behind adapters. |
| INT-002-PR-007 | Tenant Isolation | Connector configurations and executions are tenant-scoped. |
| INT-002-PR-008 | Execution Isolation | Connector execution is isolated according to risk and trust level. |
| INT-002-PR-009 | Auditability | Sensitive operations generate immutable or tamper-evident audit records. |
| INT-002-PR-010 | Observability | Connector operations are correlated with workflow and execution traces. |
| INT-002-PR-011 | Resilience | External failures must not compromise workflow durability. |
| INT-002-PR-012 | Versioning | Connector definitions and implementations are versioned. |

---

# 3. Integration Layer Architecture

## 3.1 Logical architecture

```mermaid
flowchart TB
    subgraph HARNESS["Agent Harness"]
        AR[Agent Runtime]
        WF[Workflow Engine]
        TR[Tool Registry]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        GW[Tool Execution Gateway]

        VAL[Schema Validation]
        AUTH[Authorization Service]
        PDP[Policy Decision Point]
        LIMIT[Rate Limiting]

        REG[Connector Registry]
        RES[Connector Resolver]

        EXEC[Connector Execution Engine]

        subgraph ADAPTERS["Protocol Adapters"]
            REST[REST Adapter]
            SDK[SDK Adapter]
            MCP[MCP Adapter]
            SQL[Approved Database Adapter]
            EVENT[Event Adapter]
        end

        CRED[Credential Broker]
        AUDIT[Audit Service]
        OBS[Observability]
    end

    subgraph EXTERNAL["Enterprise Ecosystem"]
        GIT[GitHub / GitLab]
        ITSM[ServiceNow / Jira]
        DATA[Data Platforms]
        DB[(Enterprise Databases)]
        MCP_SERVER[MCP Servers]
        CLOUD[Cloud Services]
    end

    AR --> GW
    WF --> GW
    TR --> GW

    GW --> VAL
    VAL --> AUTH
    AUTH --> PDP
    PDP --> LIMIT
    LIMIT --> RES

    REG --> RES
    RES --> EXEC
    EXEC --> ADAPTERS

    EXEC --> CRED
    EXEC --> AUDIT
    EXEC --> OBS

    REST --> GIT
    REST --> ITSM
    SDK --> CLOUD
    MCP --> MCP_SERVER
    SQL --> DB
    EVENT --> DATA
```

## 3.2 Component responsibilities

| Component | Responsibility |
|---|---|
| Tool Execution Gateway | Entry point for all tool operations |
| Schema Validator | Validates tool inputs and outputs |
| Authorization Service | Evaluates identity and resource permissions |
| Policy Decision Point | Determines whether an operation is allowed |
| Rate Limiter | Enforces quotas and concurrency limits |
| Connector Registry | Stores approved connector metadata |
| Connector Resolver | Resolves connector and operation versions |
| Execution Engine | Executes connector operations |
| Protocol Adapter | Implements protocol-specific communication |
| Credential Broker | Resolves approved credential references |
| Audit Service | Records security-relevant operations |
| Observability | Publishes traces, metrics and logs |

## 3.3 Mandatory execution path

Every enterprise operation must follow this path:

```text
Agent Runtime
     |
     v
Tool Execution Gateway
     |
     v
Input Schema Validation
     |
     v
Identity and Context Validation
     |
     v
Authorization and Policy Evaluation
     |
     v
Quota and Rate Limit Enforcement
     |
     v
Connector Resolution
     |
     v
Credential Resolution
     |
     v
Connector Execution
     |
     v
Output Validation
     |
     v
Audit and Telemetry
     |
     v
Agent Runtime
```

No agent or framework adapter may bypass this execution path.

---

# 4. Connector Domain Model

## 4.1 Core entities

The Integration Layer uses the following domain concepts.

| Entity | Description |
|---|---|
| Connector Definition | Describes a connector implementation |
| Connector Instance | Configured instance for a tenant and environment |
| Connector Version | Version of the connector implementation |
| Connector Capability | An operation exposed by a connector |
| Connector Configuration | Environment-specific non-secret configuration |
| Credential Reference | Reference to an externally managed credential |
| Connector Execution | An individual connector operation |
| Integration Policy | Rules controlling connector usage |
| Connector Health | Availability and operational state |
| Connector Registration | Approval and activation record |

## 4.2 Connector Definition

A Connector Definition describes what a connector can do.

Example:

```yaml
connector:
  id: github
  name: GitHub Enterprise
  version: "1.0.0"

  protocol:
    type: rest

  capabilities:
    - id: repository.read
      risk: low
      operation: read

    - id: pull_request.create
      risk: medium
      operation: write

    - id: pull_request.merge
      risk: critical
      operation: destructive

  authentication:
    supported:
      - oauth2
      - application_identity

  execution:
    timeout_seconds: 30
    retry_policy: bounded
```

The definition must not contain secrets, access tokens or private keys.

## 4.3 Connector Instance

A Connector Instance represents a configured connection for a particular tenant and environment.

Example:

```yaml
instance:
  id: github-development
  connector_id: github
  connector_version: "1.0.0"

  tenant_id: tenant-001
  environment: development

  configuration:
    base_url: https://github.example.internal

  credential_reference:
    provider: enterprise-vault
    reference: secret://tenant-001/github-dev

  status: active
```

The secret reference is resolved through the Credential Broker at execution time.

Actual credential values must never be stored in this configuration.

## 4.4 Connector Capability

A capability represents a specific operation that can be invoked.

Example:

```yaml
capability:
  id: pull_request.create
  connector_id: github

  input_schema:
    type: object
    required:
      - repository
      - title
      - head
      - base

  output_schema:
    type: object

  security:
    operation: write
    risk: medium
    approval_required: false

  limits:
    timeout_seconds: 30
```

A connector may expose multiple capabilities, each with independent authorization and risk policies.

---

# 5. Standard Connector Contract

## 5.1 Design objective

The Agent Harness Core must interact with connectors through a stable, platform-owned contract.

The contract must not expose implementation details from REST SDKs, MCP libraries or individual enterprise vendors.

## 5.2 Python interface

Illustrative interface:

```python
from typing import Protocol

class EnterpriseConnector(Protocol):

    async def initialize(
        self,
        context: "ConnectorContext",
    ) -> None:
        ...

    async def health_check(
        self,
    ) -> "ConnectorHealth":
        ...

    async def get_capabilities(
        self,
    ) -> list["ConnectorCapability"]:
        ...

    async def execute(
        self,
        request: "ConnectorRequest",
        context: "ConnectorExecutionContext",
    ) -> "ConnectorResult":
        ...

    async def close(self) -> None:
        ...
```

## 5.3 Connector request

Every connector request must contain:

- Execution ID.
- Trace ID.
- Correlation ID.
- Tenant ID.
- User identity reference.
- Agent identity.
- Connector instance ID.
- Capability ID.
- Validated input.
- Authorization decision reference.
- Credential reference.
- Idempotency key where applicable.
- Deadline or timeout.
- Cancellation context.

## 5.4 Connector result

The result must contain:

- Execution status.
- Structured output.
- External resource reference.
- Operation identifier.
- Duration.
- Retry count.
- Error classification if applicable.
- External response metadata.
- Correlation information.

Sensitive information must be removed before the result is returned to the agent.

## 5.5 Error contract

The Integration Layer must normalize external errors.

| Error category | Example | Retry |
|---|---|---|
| Authentication | Invalid or expired token | Only after approved credential refresh |
| Authorization | Forbidden operation | No |
| Validation | Invalid parameters | No |
| Rate Limit | HTTP 429 | Conditional, bounded |
| Timeout | External operation timed out | Reconcile before retry |
| Unavailable | HTTP 503 | Conditional, bounded |
| Not Found | Resource missing | No |
| Conflict | Resource already modified | Reconcile |
| Internal | Connector failure | Conditional |

The platform must distinguish:

- Operation rejected.
- Operation definitely failed.
- Operation outcome unknown.

Unknown outcomes require reconciliation before replaying non-idempotent operations.

---

# 6. Tool Execution Gateway

## 6.1 Purpose

The Tool Execution Gateway is the mandatory enforcement boundary between agents and enterprise capabilities.

It is responsible for:

- Resolving the requested capability.
- Validating the request.
- Verifying the execution context.
- Evaluating authorization.
- Applying guardrails.
- Applying rate limits.
- Resolving the connector.
- Initiating execution.
- Recording the outcome.

## 6.2 Execution sequence

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway
    participant V as Schema Validator
    participant P as Policy Engine
    participant C as Credential Broker
    participant X as Connector Executor
    participant E as Enterprise System
    participant U as Audit Service

    A->>G: Execute capability
    G->>V: Validate input
    V-->>G: Validated request
    G->>P: Authorize operation
    P-->>G: Policy decision

    alt Operation denied
        G->>U: Record denial
        G-->>A: Authorization error
    else Operation allowed
        G->>C: Resolve credential reference
        C-->>G: Secure credential handle
        G->>X: Execute connector operation
        X->>E: External request
        E-->>X: External response
        X-->>G: Structured result
        G->>U: Record execution outcome
        G-->>A: Validated result
    end
```

## 6.3 Security requirements

- No direct connector invocation from agents.
- No direct secret access from agents.
- No authorization based only on agent instructions.
- No authorization based only on the connector definition.
- No untrusted capability registration in production.
- No arbitrary endpoint supplied by the agent.
- No unrestricted dynamic tool discovery.
- No bypass of tenant and environment checks.

The Gateway must validate the connector instance and endpoint against registered configuration to prevent arbitrary endpoint invocation and SSRF.

---

# 7. Credential Broker

## 7.1 Purpose

The Credential Broker abstracts access to client-approved secret management systems.

It must support different providers without introducing vendor-specific dependencies into the Integration Layer.

Potential providers:

- HashiCorp Vault.
- Azure Key Vault.
- AWS Secrets Manager.
- Google Secret Manager.
- Client-managed credential services.

## 7.2 Credential lifecycle

```mermaid
flowchart TD
    A[Connector Execution Request]
    B[Credential Reference]
    C[Credential Broker]
    D[Authorization Check]
    E[Approved Secret Provider]
    F[Secure Credential Handle]
    G[Connector Execution]
    H[Credential Release / Cleanup]

    A --> B --> C --> D
    D --> E --> F --> G --> H
```

## 7.3 Requirements

- Credentials are never stored in agent definitions.
- Credentials are never included in LLM prompts.
- Credentials are never written to logs or traces.
- Credential access is tenant-scoped.
- Credential access is audited.
- Credentials are rotated according to client policies.
- Short-lived credentials are preferred.
- The connector receives only the credential material required for its operation.
- Credential retrieval must use a trusted workload identity.
- Credential revocation must prevent subsequent use.

## 7.4 Credential abstraction

```python
from typing import Protocol

class CredentialProvider(Protocol):

    async def resolve(
        self,
        reference: "CredentialReference",
        context: "CredentialContext",
    ) -> "CredentialHandle":
        ...

    async def revoke(
        self,
        handle: "CredentialHandle",
    ) -> None:
        ...
```

The exact credential handling mechanism must avoid unnecessary copying of secret material and ensure cleanup after execution.

---

# 8. Protocol Adapter Architecture

## 8.1 REST Adapter

Responsibilities:

- HTTP request construction.
- Authentication integration.
- Request and response validation.
- Timeout enforcement.
- Retry handling.
- Rate-limit handling.
- Error normalization.

REST connectors should use approved base URLs and endpoint allowlists.

## 8.2 SDK Adapter

Responsibilities:

- Encapsulate vendor SDKs.
- Normalize vendor-specific results.
- Control authentication.
- Enforce execution deadlines.
- Translate exceptions into platform errors.

SDK versions must be pinned and reviewed.

## 8.3 MCP Adapter

The MCP Adapter provides access to approved MCP servers.

Responsibilities:

- MCP client lifecycle.
- Server registration.
- Tool discovery.
- Tool schema validation.
- Authentication.
- Authorization integration.
- Request execution.
- Response normalization.
- Server health monitoring.

MCP tools must be registered and approved before becoming available to agents.

Discovered tools must not automatically become authorized tools.

MCP resources and prompts are untrusted external content and must be handled according to the platform's data and prompt-injection policies.

## 8.4 Database Adapter

Database integrations must follow stricter controls.

Requirements:

- Approved database endpoints.
- Read-only access by default.
- Parameterized queries.
- Query allowlists or controlled query interfaces.
- Query timeouts.
- Row and result-size limits.
- Sensitive-column restrictions.
- No unrestricted administrative access.
- Full audit of write operations.

## 8.5 Event Adapter

Event-based integrations may support:

- Event publishing.
- Event consumption.
- Webhook processing.
- Event normalization.
- Deduplication.
- Schema validation.

Webhook signatures, replay protection and idempotency must be implemented.

---

# 9. Connector Registry and Lifecycle

## 9.1 Connector lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Approved
    Validating --> Rejected
    Rejected --> Draft
    Approved --> Active
    Active --> Suspended
    Suspended --> Active
    Active --> Deprecated
    Deprecated --> Retired
    Retired --> [*]
```

Only approved and active connector instances can be used in production executions.

## 9.2 Lifecycle responsibilities

| State | Description |
|---|---|
| Draft | Connector being configured |
| Validating | Technical and security validation |
| Approved | Connector approved for activation |
| Active | Connector available for authorized use |
| Suspended | Temporarily unavailable |
| Deprecated | No longer recommended |
| Retired | Permanently removed |

## 9.3 Versioning

Connector versioning must distinguish:

- Connector implementation version.
- Connector definition version.
- API version.
- Configuration version.
- Capability schema version.

A workflow execution must resolve a stable connector and capability version.

A connector update must not silently change the behavior of an already-running execution.

---

# 10. Authorization and Policy Enforcement

## 10.1 Authorization model

The Integration Layer must use RBAC and ABAC.

RBAC determines whether a principal has a role or permission.

ABAC evaluates contextual attributes, including:

- Tenant.
- User.
- Agent.
- Environment.
- Resource.
- Operation.
- Data classification.
- Risk level.
- Approval state.

## 10.2 Policy Decision Point

The PDP evaluates whether an operation is permitted.

Example:

```json
{
  "principal": {
    "tenant_id": "tenant-001",
    "user_id": "user-123",
    "agent_id": "developer-agent"
  },
  "resource": {
    "system": "github",
    "repository": "project-alpha"
  },
  "operation": "pull_request.merge",
  "environment": "production",
  "risk": "critical"
}
```

Possible outcomes:

- PERMIT.
- DENY.
- REQUIRE_APPROVAL.

An approval requirement is not permission to execute. The operation must be evaluated again after approval, using current authorization and policy state.

## 10.3 Enforcement requirements

- Default deny.
- Policy version recorded.
- Decision reason recorded.
- Authorization evaluated for each operation.
- Approval bound to exact operation and resource.
- Expired approvals rejected.
- Revoked permissions take effect.
- Policy service failure causes protected operations to fail closed.
- Policy evaluation must be auditable.

---

# 11. Execution Isolation and Remote Workers

## 11.1 Isolation requirements

Connector execution must be isolated according to:

- Tenant.
- Environment.
- Connector trust level.
- Data classification.
- Operation risk.
- Required network access.

A connector that requires access to sensitive client systems should not automatically share an unrestricted runtime with unrelated connectors.

## 11.2 Remote integration workers

Hybrid deployments may require workers running inside client networks.

Responsibilities:

- Establish authenticated connection to the platform.
- Register worker identity.
- Receive authorized execution requests.
- Execute approved connectors.
- Retrieve credentials through approved local mechanisms.
- Return structured results.
- Publish telemetry.
- Support cancellation and health monitoring.

Remote workers must not expose unrestricted inbound administration endpoints.

## 11.3 Worker communication

Requirements:

- Mutual authentication.
- Encrypted communication.
- Workload identity.
- Tenant and environment binding.
- Signed or authenticated task messages.
- Replay protection.
- Execution deadlines.
- Cancellation support.
- Worker registration and revocation.
- Policy version consistency.

Worker authorization must be validated independently of the agent's authorization.

---

# 12. Resilience and Reliability

## 12.1 Mandatory mechanisms

| Mechanism | Requirement |
|---|---|
| Timeout | Every connector operation has a bounded deadline |
| Retry | Only retryable operations are retried |
| Backoff | Exponential backoff with jitter |
| Circuit Breaker | Isolate failing external systems |
| Bulkhead | Limit resource consumption |
| Rate Limiting | Respect external API quotas |
| Idempotency | Prevent duplicate side effects where supported |
| Reconciliation | Resolve unknown operation outcomes |
| Cancellation | Propagate cancellation where possible |
| DLQ | Isolate messages that cannot be processed |

## 12.2 Retry rules

A connector must not retry:

- Authorization failures.
- Validation failures.
- Prohibited operations.
- Invalid credentials without an approved refresh path.
- Non-idempotent operations with an unknown outcome.

For HTTP 429 or temporary service failures, retry behavior must respect the provider's guidance and the execution deadline.

## 12.3 Error normalization

The Integration Layer must expose stable platform error codes independent of the external provider.

Example:

```json
{
  "error": {
    "code": "CONNECTOR_RATE_LIMITED",
    "category": "transient",
    "retryable": true,
    "connector_id": "github",
    "operation": "repository.read",
    "correlation_id": "corr-123"
  }
}
```

The response must not expose credentials, internal network details or sensitive provider responses.

---

# 13. Observability and Audit

## 13.1 Trace model

Every connector execution must be correlated with:

- Workflow execution.
- Agent invocation.
- Tool call.
- Connector instance.
- External operation.

Recommended span hierarchy:

```text
Workflow Execution
    |
    +-- Agent Invocation
          |
          +-- Tool Execution Gateway
                |
                +-- Authorization Evaluation
                |
                +-- Credential Resolution
                |
                +-- Connector Execution
                      |
                      +-- External API Call
```

## 13.2 Required metrics

- Connector execution count.
- Success and failure rate.
- Latency.
- Timeout rate.
- Retry count.
- Rate-limit events.
- Authentication failures.
- Authorization denials.
- Credential resolution failures.
- Connector availability.
- External API error distribution.

## 13.3 Audit events

At minimum:

- Connector registered.
- Connector configuration changed.
- Connector activated.
- Connector suspended.
- Capability approved.
- Authorization granted.
- Authorization denied.
- Credential reference accessed.
- Connector operation executed.
- Sensitive operation approved.
- Integration policy changed.

Audit records must be protected against unauthorized modification and must follow the agreed retention policy.

---

# 14. Data Model

The following entities represent the initial logical data model.

```mermaid
erDiagram
    TENANT ||--o{ CLIENT_ENVIRONMENT : owns
    CLIENT_ENVIRONMENT ||--o{ CONNECTOR_INSTANCE : contains

    CONNECTOR_DEFINITION ||--o{ CONNECTOR_VERSION : has
    CONNECTOR_VERSION ||--o{ CONNECTOR_CAPABILITY : exposes

    CONNECTOR_DEFINITION ||--o{ CONNECTOR_INSTANCE : instantiates
    CONNECTOR_INSTANCE ||--o{ CONNECTOR_EXECUTION : executes

    CONNECTOR_INSTANCE ||--o{ CREDENTIAL_REFERENCE : uses
    CONNECTOR_CAPABILITY ||--o{ INTEGRATION_POLICY : governed_by

    CONNECTOR_EXECUTION ||--o{ INTEGRATION_AUDIT : generates
```

Core entities:

- `client_environment`
- `connector_definition`
- `connector_version`
- `connector_instance`
- `connector_capability`
- `connector_configuration`
- `credential_reference`
- `integration_policy`
- `connector_execution`
- `connector_health`
- `integration_audit`

The physical schema must be designed with tenant isolation, foreign-key integrity, versioning and audit retention in mind.

---

# 15. API Design

The Control Plane exposes management APIs. The execution gateway exposes a separate internal execution contract.

## 15.1 Management APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/connectors` | Register connector |
| GET | `/api/v1/connectors` | List connectors |
| GET | `/api/v1/connectors/{id}` | Retrieve connector |
| POST | `/api/v1/connectors/{id}/validate` | Validate connector |
| POST | `/api/v1/connectors/{id}/activate` | Activate connector |
| POST | `/api/v1/connectors/{id}/suspend` | Suspend connector |
| GET | `/api/v1/connectors/{id}/health` | Connector health |
| GET | `/api/v1/connectors/{id}/capabilities` | List capabilities |
| POST | `/api/v1/connector-instances` | Configure instance |
| GET | `/api/v1/connector-instances` | List instances |
| POST | `/api/v1/connector-instances/{id}/test` | Test connectivity |

## 15.2 Internal execution API

Conceptual contract:

```http
POST /internal/v1/tool-executions
```

Request:

```json
{
  "execution_id": "execution-123",
  "connector_instance_id": "github-development",
  "capability_id": "repository.read",
  "input": {
    "repository": "project-alpha"
  },
  "idempotency_key": "operation-456"
}
```

The actual authenticated execution context must be established by trusted platform services, not accepted from arbitrary agent-supplied fields.

The execution gateway must verify that the referenced execution, tenant, agent and connector are consistent.

## 15.3 API requirements

- Versioned endpoints.
- Consistent error responses.
- Strong request validation.
- Authorization on every management operation.
- Tenant-scoped resource access.
- Idempotency where appropriate.
- Correlation IDs.
- Pagination.
- Rate limiting.
- OpenAPI documentation.

---

# 16. Backend Implementation Structure

Proposed structure:

```text
backend/src/agent_harness/
└── enterprise_integration/
    ├── domain/
    │   ├── connector_definition.py
    │   ├── connector_instance.py
    │   ├── connector_version.py
    │   ├── connector_capability.py
    │   ├── connector_execution.py
    │   └── integration_policy.py
    │
    ├── contracts/
    │   ├── connector.py
    │   ├── credential_provider.py
    │   └── protocol_adapter.py
    │
    ├── registry/
    │   ├── connector_registry.py
    │   └── connector_resolver.py
    │
    ├── gateway/
    │   ├── tool_execution_gateway.py
    │   ├── request_validator.py
    │   └── output_validator.py
    │
    ├── authorization/
    │   ├── authorization_service.py
    │   └── policy_enforcer.py
    │
    ├── credentials/
    │   ├── credential_broker.py
    │   └── providers/
    │
    ├── adapters/
    │   ├── rest/
    │   ├── sdk/
    │   ├── mcp/
    │   ├── database/
    │   └── events/
    │
    ├── execution/
    │   ├── connector_executor.py
    │   └── execution_context.py
    │
    ├── workers/
    │   ├── integration_worker.py
    │   └── worker_registry.py
    │
    ├── resilience/
    │   ├── retry_policy.py
    │   ├── circuit_breaker.py
    │   └── idempotency.py
    │
    ├── monitoring/
    │   ├── metrics.py
    │   └── health.py
    │
    └── audit/
        └── audit_service.py
```

This structure is a logical starting point. It must be reconciled with the existing backend package boundaries and dependency rules.

---

# 17. Testing Strategy

## 17.1 Unit testing

Test:

- Connector registration.
- Connector resolution.
- Capability validation.
- Request validation.
- Authorization decisions.
- Credential reference handling.
- Error normalization.
- Retry classification.
- Idempotency behavior.

## 17.2 Contract testing

Each connector must be tested against:

- Input schema.
- Output schema.
- Error contract.
- Timeout behavior.
- Authentication behavior.
- Capability metadata.
- API version compatibility.

## 17.3 Integration testing

Use sandbox environments and controlled test systems.

Validate:

- Successful API operations.
- Authentication failures.
- Authorization denials.
- Rate limits.
- API timeouts.
- External system unavailability.
- Duplicate requests.
- Credential rotation.
- Connector suspension.

## 17.4 Security testing

Mandatory scenarios:

- Unauthorized connector invocation.
- Cross-tenant connector access.
- Credential disclosure attempts.
- Arbitrary endpoint / SSRF attempts.
- Malicious MCP server responses.
- Tool schema manipulation.
- Replay attacks.
- Unauthorized capability registration.
- Policy bypass attempts.
- Secret exposure in telemetry.

## 17.5 Resilience testing

Validate:

- Worker restart during execution.
- Broker interruption.
- External API timeout.
- Duplicate message delivery.
- Credential provider outage.
- Connector suspension during operation.
- Unknown external operation outcome.

---

# 18. Requirements Traceability

| ID | Requirement | Priority |
|---|---|---|
| INT-002-001 | Standard connector contract | P0 |
| INT-002-002 | Connector Registry | P0 |
| INT-002-003 | Connector Instance Management | P0 |
| INT-002-004 | Capability Registry | P0 |
| INT-002-005 | Tool Execution Gateway | P0 |
| INT-002-006 | Input and output schema validation | P0 |
| INT-002-007 | Runtime authorization | P0 |
| INT-002-008 | Credential Broker abstraction | P0 |
| INT-002-009 | REST adapter | P0 |
| INT-002-010 | MCP adapter | P1 |
| INT-002-011 | SDK adapter | P1 |
| INT-002-012 | Database adapter | P1 |
| INT-002-013 | Connector versioning | P0 |
| INT-002-014 | Connector lifecycle management | P0 |
| INT-002-015 | Connector health monitoring | P1 |
| INT-002-016 | Connector execution audit | P0 |
| INT-002-017 | Execution tracing | P0 |
| INT-002-018 | Rate limiting | P0 |
| INT-002-019 | Bounded retries | P0 |
| INT-002-020 | Idempotency and reconciliation | P0 |
| INT-002-021 | Tenant isolation | P0 |
| INT-002-022 | Remote integration workers | P1 |
| INT-002-023 | Connector suspension and revocation | P0 |
| INT-002-024 | SSRF and endpoint validation | P0 |
| INT-002-025 | Integration contract tests | P0 |

---

# 19. Implementation Roadmap

## Phase 1 — Connector Foundation

- Define connector contracts.
- Implement connector registry.
- Implement connector definitions and instances.
- Implement capability registry.
- Implement connector configuration validation.

## Phase 2 — Secure Execution Gateway

- Implement Tool Execution Gateway.
- Implement request validation.
- Integrate authorization.
- Integrate policy enforcement.
- Integrate audit.
- Implement credential provider abstraction.

## Phase 3 — First Connector

Implement one initial REST connector.

Recommended: GitHub Enterprise or an equivalent controlled source-code platform.

Capabilities:

- Read repository.
- Read pull requests.
- Create pull requests.
- Publish review comments.

Sensitive operations such as merging remain separately controlled.

## Phase 4 — Protocol Expansion

- MCP Adapter.
- SDK Adapter.
- Database Adapter.
- Event Adapter.

## Phase 5 — Enterprise Deployment

- Remote integration workers.
- Hybrid connectivity.
- Advanced credential integration.
- Connector health management.
- Advanced operational monitoring.

---

# 20. Definition of Done

The first production-capable connector framework must satisfy the following:

- Connector contract implemented.
- Connector registry operational.
- Connector instance management implemented.
- Capability schemas validated.
- Tool Execution Gateway implemented.
- Authorization integrated.
- Credential Broker abstraction available.
- At least one REST connector implemented.
- Connector operations are tenant-scoped.
- Unauthorized operations are rejected.
- Secrets do not enter prompts or logs.
- Connector operations are traceable and auditable.
- Timeouts and bounded retries are enforced.
- Unknown external operation outcomes are handled safely.
- Connector suspension is supported.
- Unit, contract, integration and security tests pass.
- Operational documentation exists.

---

# 21. Open Architecture Decisions

| ADR | Decision | Status |
|---|---|---|
| ADR-INT-011 | Connector execution isolation model | Proposed |
| ADR-INT-012 | Credential handle implementation | Proposed |
| ADR-INT-013 | Connector Registry storage model | Proposed |
| ADR-INT-014 | Connector packaging and distribution | Proposed |
| ADR-INT-015 | MCP server registration and trust model | Proposed |
| ADR-INT-016 | Remote worker communication protocol | Proposed |
| ADR-INT-017 | Connector contract compatibility strategy | Proposed |
| ADR-INT-018 | Integration execution persistence | Proposed |
| ADR-INT-019 | Connector health and availability model | Proposed |

These decisions must be resolved before the relevant capabilities enter production.

---

# 22. Final Architecture Decision

The Enterprise Integration Layer is a dedicated platform domain.

Its mandatory architecture consists of:

1. Connector Registry.
2. Connector Contract.
3. Tool Execution Gateway.
4. Authorization and Policy Enforcement.
5. Credential Broker.
6. Protocol Adapters.
7. Connector Execution Engine.
8. Integration Workers.
9. Audit and Observability.

The Agent Runtime interacts only with approved capabilities through the Tool Execution Gateway.

Enterprise-specific implementations remain isolated behind connector contracts.

**Architecture principle:**

> Agents request capabilities. The Harness authorizes operations. Connectors execute approved actions. Enterprise systems remain protected by the client's security boundaries.
