# Integration Architecture

## 1. Purpose

This document defines the integration architecture of the Agent Harness platform.

It describes how the platform connects to enterprise systems, exposes controlled capabilities to agents, manages connector identities and credentials, and enforces security policies across integration operations.

The architecture supports integration with:

- Source control platforms.
- Software development and project management systems.
- Databases and data platforms.
- Business intelligence platforms.
- Enterprise collaboration systems.
- Cloud services.
- Internal enterprise APIs.
- MCP-compatible servers and tools.

The Integration Layer is designed to be extensible, secure, observable, and independent of individual agent frameworks.

## 2. Architecture principles

The integration architecture follows these principles:

1. **Centralized integration boundary:** Agents must not directly connect to enterprise systems.
2. **Least privilege:** Every connector receives only the permissions required for its operations.
3. **Identity propagation:** Integration authorization considers the initiating user, agent, tenant, and connector identity.
4. **Credential isolation:** Credentials are managed by a secure credential broker.
5. **Explicit capabilities:** Connectors expose registered and approved operations.
6. **Protocol independence:** The platform supports REST, native SDKs, and MCP without coupling its core to one protocol.
7. **Policy enforcement:** Every protected operation is authorized at execution time.
8. **Auditability:** External operations are traceable to their initiating execution.
9. **Resilience:** Integration failures are handled through bounded retries, timeouts, and circuit breakers.
10. **Extensibility:** New connectors can be added without modifying Agent Harness Core business logic.

## 3. Integration architecture overview

The Integration Layer is positioned between the Agent Harness Core and enterprise systems.

```mermaid id="n7w2dq"
flowchart TB
    subgraph AGENT["Agent Harness"]
        RUNTIME["Agent Runtime"]
        TOOLGATEWAY["Tool Execution Gateway"]
        TOOLREG["Tool Registry"]
    end

    subgraph SECURITY["Security and Governance"]
        AUTHZ["Authorization Service"]
        POLICY["Policy Engine"]
        APPROVAL["Approval Service"]
        AUDIT["Audit Service"]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        IAPI["Integration API"]
        ROUTER["Operation Router"]
        REGISTRY["Connector Registry"]
        BROKER["Credential Broker"]
        MCP["MCP Gateway"]
        REST["REST / SDK Adapters"]
        WORKERS["Integration Workers"]
        NORMALIZE["Response Normalizer"]
    end

    subgraph INFRA["Integration Infrastructure"]
        QUEUE[["Integration Message Broker"]]
        SECRETS["Secrets Manager"]
        CACHE[("Connector Metadata Cache")]
        TELEMETRY["Integration Telemetry"]
    end

    subgraph SYSTEMS["Enterprise Systems"]
        GIT["GitHub / GitLab"]
        DATA["Databases / Data Platforms"]
        PM["Jira / Project Management"]
        BI["Power BI / BI Platforms"]
        DOCS["SharePoint / Document Platforms"]
        CLOUD["Cloud Services"]
        INTERNAL["Internal Enterprise APIs"]
    end

    RUNTIME --> TOOLGATEWAY
    TOOLGATEWAY --> TOOLREG
    TOOLGATEWAY --> AUTHZ
    TOOLGATEWAY --> POLICY
    TOOLGATEWAY --> APPROVAL
    TOOLGATEWAY --> IAPI

    IAPI --> ROUTER
    ROUTER --> REGISTRY
    ROUTER --> MCP
    ROUTER --> REST
    ROUTER --> WORKERS

    WORKERS --> QUEUE
    WORKERS --> BROKER
    BROKER --> SECRETS

    REGISTRY --> CACHE

    MCP --> GIT
    REST --> DATA
    REST --> PM
    REST --> BI
    REST --> DOCS
    REST --> CLOUD
    REST --> INTERNAL

    WORKERS --> NORMALIZE
    NORMALIZE --> RUNTIME

    IAPI --> AUDIT
    WORKERS --> TELEMETRY
```

The diagram represents logical components. The final implementation may distribute these components across separate deployments as integration workload and security requirements evolve.

## 4. Integration Layer responsibilities

The Integration Layer owns enterprise connectivity and connector execution.

Its responsibilities include:

- Connector registration and lifecycle management.
- Operation discovery and routing.
- Protocol adaptation.
- Secure credential retrieval.
- Connector-specific authorization enforcement.
- Rate limiting.
- Request and response validation.
- Retry and timeout management.
- External API error normalization.
- Integration audit and telemetry.

It does not own:

- Agent reasoning.
- Agent instructions.
- Workflow orchestration.
- Model selection and inference.
- Agent memory.
- Business decisions made by the agent.

These responsibilities remain with the Agent Harness Core and other platform domains.

## 5. Core integration components

### 5.1 Integration API

The Integration API is the controlled entry point for integration requests.

Responsibilities:

- Receive authorized integration requests.
- Validate request contracts.
- Resolve tenant and execution context.
- Resolve connector and operation identifiers.
- Route requests to the appropriate adapter.
- Return normalized responses.
- Support synchronous and asynchronous operations.

Example conceptual request:

```json
{
  "execution_id": "exec-123",
  "tenant_id": "tenant-001",
  "agent_id": "code-reviewer",
  "connector": "github",
  "operation": "pull_request.get",
  "resource": {
    "repository": "example/project",
    "pull_request": 42
  },
  "arguments": {
    "include_diff": true
  }
}
```

The tenant and identity context must be derived from trusted platform context, not accepted as authoritative merely because they appear in the request body.

The Integration API must verify the request's authenticated workload identity and trusted execution context.

### 5.2 Connector Registry

The Connector Registry maintains connector metadata and supported capabilities.

Responsibilities:

- Register connectors.
- Maintain connector versions.
- Define connector capabilities.
- Define operation schemas.
- Maintain connector configuration.
- Associate connectors with authentication requirements.
- Control connector lifecycle.

Connector lifecycle:

```text
DRAFT
  |
  v
VALIDATING
  |
  v
APPROVED
  |
  v
ACTIVE
  |
  v
SUSPENDED / DEPRECATED
  |
  v
RETIRED
```

Only approved and active connectors should be available for production execution.

### 5.3 Operation Router

Responsibilities:

- Resolve connector and operation identifiers.
- Select the appropriate connector implementation.
- Validate operation availability.
- Route requests to synchronous adapters or asynchronous workers.
- Apply routing and execution metadata.
- Handle connector version compatibility.

The router must not dynamically expose arbitrary connector methods to agents.

### 5.4 Connector Adapters

Connector adapters translate platform operations into external system requests.

Each adapter should implement a common contract.

Conceptual interface:

```python
from typing import Protocol

class ConnectorAdapter(Protocol):
    async def execute(
        self,
        operation: str,
        arguments: dict,
        context: "IntegrationContext",
    ) -> "IntegrationResult":
        ...
```

The contract should support:

- Input validation.
- Authentication context.
- Operation execution.
- Response normalization.
- Error normalization.
- Timeout handling.
- Cancellation where supported.

Connector-specific details remain inside the adapter implementation.

### 5.5 Credential Broker

The Credential Broker retrieves credentials from an approved secrets manager.

Responsibilities:

- Resolve connector credentials.
- Validate the requesting workload identity.
- Enforce credential access policies.
- Retrieve short-lived credentials where supported.
- Support token refresh.
- Support credential rotation and revocation.
- Prevent credentials from being returned to agents.

The broker should retrieve only the credential needed for the authorized operation.

Credentials must never be placed in agent definitions, LLM prompts, workflow inputs, or ordinary execution logs.

### 5.6 Integration Workers

Integration Workers execute operations that should not block API or agent runtime processes.

Responsibilities:

- Consume integration tasks.
- Execute connector operations.
- Apply retries and timeouts.
- Enforce rate limits.
- Publish execution results.
- Record telemetry and audit events.

Separate worker pools may be introduced for connectors with different resource requirements or security profiles.

### 5.7 Response Normalizer

Responsibilities:

- Convert external responses into platform-defined result contracts.
- Remove unnecessary provider-specific details.
- Validate response schemas.
- Redact sensitive values.
- Normalize error information.

External content must be treated as untrusted data.

Normalization does not make external content trusted instructions.

## 6. Connector architecture

### 6.1 Connector model

A connector represents a controlled integration with an external system.

A connector definition should contain:

| Attribute | Description |
|---|---|
| Connector ID | Unique identifier |
| Name | Human-readable name |
| Version | Connector implementation version |
| System | External system name |
| Protocol | REST, SDK, MCP, or other supported protocol |
| Authentication | Supported authentication mechanism |
| Operations | Registered capabilities |
| Input schemas | Operation request contracts |
| Output schemas | Operation response contracts |
| Permissions | Required authorization scopes |
| Risk classification | Operation risk level |
| Rate limits | Connector-specific limits |
| Timeout | Maximum execution time |
| Status | Lifecycle state |

### 6.2 Connector operation definition

Operations must be explicitly registered.

Example:

```yaml
connector: github
version: "1.0"

operations:
  - name: repository.get
    description: Retrieve repository metadata
    method: GET
    risk: low
    permissions:
      - repository.read

  - name: pull_request.get
    description: Retrieve pull request information
    method: GET
    risk: low
    permissions:
      - pull_request.read

  - name: pull_request.create
    description: Create a pull request
    method: POST
    risk: medium
    permissions:
      - pull_request.create

  - name: pull_request.merge
    description: Merge an approved pull request
    method: PUT
    risk: critical
    permissions:
      - pull_request.merge
    approval_required: true
```

This is an illustrative connector definition. Actual operation names, API mappings, scopes, and risk levels must be validated against the target provider and enterprise policies.

The registry must not assume that all operations supported by an external API are automatically available to agents.

## 7. Supported integration protocols

### 7.1 REST APIs

REST adapters provide connectivity to HTTP-based enterprise systems.

Responsibilities:

- Authentication.
- Request construction.
- Response parsing.
- HTTP status normalization.
- Rate-limit handling.
- Retry handling.
- Timeout management.

REST is appropriate for systems exposing stable HTTP APIs.

### 7.2 Native SDKs

Native SDK adapters may be used where SDKs provide better support for:

- Authentication.
- Complex API operations.
- Pagination.
- Streaming.
- Provider-specific functionality.

SDK dependencies must be isolated within connector implementations.

### 7.3 Model Context Protocol (MCP)

MCP provides standardized communication for tools, resources, and prompts.

The platform may support:

- MCP clients connecting to external MCP servers.
- Platform-managed MCP servers exposing approved tools.
- MCP-based connector discovery.
- MCP tool invocation through controlled execution boundaries.

MCP does not replace platform authentication, authorization, governance, or audit.

External MCP servers must be treated as untrusted integration endpoints until validated and approved.

### 7.4 Protocol selection

| Integration requirement | Recommended approach |
|---|---|
| Standard enterprise HTTP API | REST adapter |
| Complex provider SDK functionality | Native SDK adapter |
| Standardized external agent tools | MCP client |
| Exposing platform tools | Managed MCP server |
| Long-running integration operation | Asynchronous integration worker |
| Database access | Dedicated database connector |

The choice should be based on the integration contract and security requirements rather than protocol popularity.

## 8. Identity and authorization model

Integration authorization must consider multiple identities.

### 8.1 Identity types

| Identity | Purpose |
|---|---|
| Human user | Initiates or authorizes activity |
| Agent identity | Represents the executing agent |
| Workload identity | Authenticates the platform service |
| Connector identity | Authenticates to the enterprise system |

These identities must not be treated as interchangeable.

### 8.2 Authorization context

An integration authorization decision should consider:

- Tenant.
- Initiating user.
- Agent.
- Workflow.
- Execution.
- Connector.
- Operation.
- Target resource.
- Data classification.
- Approval status.
- Current policy version.

Example:

```json
{
  "tenant_id": "tenant-001",
  "user_id": "user-123",
  "agent_id": "code-reviewer",
  "workflow_id": "developer-pr-workflow",
  "execution_id": "exec-123",
  "connector_id": "github",
  "operation": "pull_request.create",
  "resource": "repository/example",
  "approval_context": null
}
```

The authorization context must be generated and protected by trusted platform services.

### 8.3 Authorization model

The platform should support both:

**RBAC — Role-Based Access Control**

Defines broad roles and associated permissions.

**ABAC — Attribute-Based Access Control**

Evaluates contextual attributes such as:

- Tenant.
- Project.
- Repository.
- Resource classification.
- Operation risk.
- Execution context.
- Environment.

The final decision should use least privilege and default-deny behavior.

### 8.4 Delegated user access

Where an enterprise connector supports delegated user access, the platform may execute operations under the initiating user's authorized identity.

This can be appropriate when the external system requires user-specific permissions.

Delegated access must support:

- Explicit user consent where required.
- Token lifecycle management.
- Revocation.
- Scope restrictions.
- Audit attribution.

### 8.5 Service identity access

Some integrations may use a dedicated service identity.

This model is appropriate when the enterprise system is accessed through a controlled application identity.

Controls must include:

- Dedicated connector identity.
- Restricted resource access.
- Approved operation scopes.
- Credential rotation.
- Audit attribution to the initiating platform execution.

The use of a service identity must not bypass user-level platform authorization.

## 9. Secure integration execution flow

Every integration operation follows the same enforcement sequence.

```mermaid id="y4f31d"
sequenceDiagram
    autonumber
    participant Agent as Agent Runtime
    participant Gateway as Tool Execution Gateway
    participant Auth as Authorization Service
    participant Policy as Policy Engine
    participant Integration as Integration API
    participant Registry as Connector Registry
    participant Broker as Credential Broker
    participant Worker as Integration Worker
    participant External as Enterprise System
    participant Audit as Audit Service

    Agent->>Gateway: Request tool operation
    Gateway->>Gateway: Validate tool arguments
    Gateway->>Auth: Authorize user, agent and resource
    Auth-->>Gateway: Authorization decision

    Gateway->>Policy: Evaluate operation risk
    Policy-->>Gateway: Policy decision

    alt Approval required
        Gateway->>Audit: Record approval requirement
        Note over Gateway,Agent: Pause execution until approval is resolved
    else Operation permitted
        Gateway->>Integration: Submit authorized operation
        Integration->>Registry: Resolve connector and operation
        Registry-->>Integration: Connector metadata
        Integration->>Broker: Request authorized credentials
        Broker-->>Integration: Credential reference / secure access
        Integration->>Worker: Execute operation
        Worker->>External: External API request
        External-->>Worker: External response
        Worker-->>Integration: Normalized result
        Integration->>Audit: Record integration operation
        Integration-->>Gateway: Integration result
        Gateway-->>Agent: Validated tool result
    end
```

The credential broker should provide credentials through a protected service-to-service mechanism. Raw credentials must not be returned to the agent runtime.

## 10. Asynchronous integration execution

Some enterprise operations may be long-running.

Examples:

- Large repository analysis.
- Data extraction.
- Bulk document processing.
- Large dataset exports.
- Long-running cloud operations.

For these operations, use an asynchronous execution model.

```mermaid id="2ay2gt"
sequenceDiagram
    autonumber
    participant Core as Agent Harness Core
    participant API as Integration API
    participant DB as Integration State Store
    participant MQ as Message Broker
    participant Worker as Integration Worker
    participant System as Enterprise System

    Core->>API: Submit integration operation
    API->>DB: Create integration task
    API->>MQ: Publish integration command
    API-->>Core: Return operation ID

    MQ->>Worker: Deliver task
    Worker->>System: Execute external operation
    System-->>Worker: Operation result

    Worker->>DB: Persist operation status
    Worker-->>MQ: Publish completion event
    Core->>API: Retrieve operation result
    API-->>Core: Final operation status
```

Asynchronous tasks must support:

- Durable task state.
- Idempotency.
- Cancellation where possible.
- Execution timeouts.
- Retry policies.
- Result expiration and retention.
- Correlation with the parent agent execution.

## 11. Connector lifecycle management

Connector lifecycle must be governed.

### 11.1 Registration

A connector is registered with:

- Metadata.
- Version.
- Protocol.
- Authentication model.
- Supported operations.
- Input and output schemas.
- Permission requirements.
- Risk classification.

### 11.2 Validation

Before activation, validate:

- Connector implementation.
- API connectivity.
- Authentication configuration.
- Permission scopes.
- Request and response schemas.
- Timeout behavior.
- Retry behavior.
- Security controls.
- Audit and telemetry integration.

### 11.3 Approval and activation

Production connectors require authorized approval before activation.

Activation should define:

- Approved environments.
- Approved tenants.
- Approved operations.
- Approved identities.
- Allowed resource scopes.
- Rate limits.
- Risk controls.

### 11.4 Versioning

Connector versions must be explicit.

Changing a connector's operation contract or security behavior should create a new version.

Running executions should retain the connector version selected at execution start where compatibility requires it.

### 11.5 Revocation

The platform must support emergency connector suspension and credential revocation.

Suspension should prevent new operations and define how in-flight operations are handled.

## 12. Rate limiting and resilience

### 12.1 Rate limiting

Rate limits should be applied at multiple levels:

- Platform.
- Tenant.
- Connector.
- External API identity.
- Operation.
- Resource where applicable.

Connector limits must respect the external provider's published limits.

### 12.2 Timeout management

Each operation must define an explicit timeout.

Timeouts should account for:

- Network latency.
- Provider response characteristics.
- Operation risk.
- Workflow deadlines.

### 12.3 Retry policy

Retries should be:

- Bounded.
- Configurable.
- Exponential backoff with jitter.
- Restricted to retryable failures.

Do not automatically retry irreversible operations unless idempotency is guaranteed.

### 12.4 Circuit breakers

Circuit breakers should temporarily prevent repeated calls to unhealthy external services.

The integration layer should expose circuit state and failure metrics for operational monitoring.

### 12.5 Idempotency

Operations that modify external systems should support idempotency where the provider permits it.

Where native idempotency is unavailable, the platform should use operation identifiers and reconciliation mechanisms to reduce duplicate side effects.

A timeout does not prove that the external operation failed.

## 13. Data protection

External systems may return sensitive information.

The Integration Layer must support:

- Data classification.
- PII detection.
- Secret detection.
- Response redaction.
- Data minimization.
- Tenant-scoped access.
- Retention policies.
- Secure artifact storage.

Only the information required by the agent should be returned.

For example, a repository connector should not automatically return every repository secret, configuration file, or user profile.

External content must remain untrusted input even after response normalization.

## 14. Audit and observability

Every integration operation must generate structured telemetry.

Recommended attributes:

```json
{
  "tenant_id": "tenant-001",
  "execution_id": "exec-123",
  "workflow_id": "developer-pr-workflow",
  "agent_id": "code-reviewer",
  "connector_id": "github",
  "connector_version": "1.0",
  "operation": "pull_request.get",
  "resource_id": "repository/example/pull/42",
  "authorization_decision": "allow",
  "policy_version": "policy-12",
  "status": "success",
  "duration_ms": 240,
  "correlation_id": "corr-123"
}
```

Do not log raw credentials, authorization headers, or unnecessary sensitive payloads.

Observability must capture:

- Connector request duration.
- Success and failure rates.
- Provider response codes.
- Retry counts.
- Rate-limit events.
- Authentication failures.
- Authorization denials.
- Credential retrieval failures.
- Circuit breaker state.
- Integration cost where applicable.

Integration audit records should be correlated with agent execution traces.

## 15. Recommended backend structure

The following is a proposed logical package structure.

```text
integrations/
├── api/
│   ├── routes/
│   └── schemas/
│
├── application/
│   ├── integration_service.py
│   ├── connector_manager.py
│   ├── operation_router.py
│   └── integration_task_service.py
│
├── domain/
│   ├── connector.py
│   ├── connector_version.py
│   ├── connector_capability.py
│   ├── integration_operation.py
│   ├── integration_context.py
│   └── integration_result.py
│
├── connectors/
│   ├── github/
│   ├── gitlab/
│   ├── jira/
│   ├── sharepoint/
│   ├── powerbi/
│   ├── databases/
│   └── cloud/
│
├── protocols/
│   ├── rest/
│   ├── sdk/
│   └── mcp/
│
├── security/
│   ├── authorization.py
│   ├── credential_broker.py
│   ├── secret_redaction.py
│   └── data_classification.py
│
├── execution/
│   ├── integration_worker.py
│   ├── retry_policy.py
│   ├── timeout_manager.py
│   └── circuit_breaker.py
│
├── observability/
│   ├── telemetry.py
│   └── audit.py
│
└── infrastructure/
    ├── repositories/
    ├── messaging/
    └── persistence/
```

The actual package boundaries should be aligned with the backend's domain architecture.

## 16. Initial connector priorities

The connector roadmap should be driven by validated business use cases.

| Priority | Connector category | Initial capabilities |
|---|---|---|
| 1 | GitHub / GitLab | Repository and pull request operations |
| 2 | Database platforms | Read-only schema and data access |
| 3 | Jira / project management | Read and manage authorized work items |
| 4 | Document platforms | Search and retrieve approved documents |
| 5 | BI platforms | Retrieve metadata and approved analytical assets |
| 6 | Cloud platforms | Read approved infrastructure metadata |
| 7 | Internal enterprise APIs | Access approved business services |

Start with read-only capabilities before introducing write operations.

Write operations should be introduced individually with explicit permission scopes, risk classification, and approval requirements.

## 17. Integration security scenarios

The following scenarios must be tested.

| ID | Scenario | Expected behavior |
|---|---|---|
| INT-001 | Agent requests unregistered tool | Request rejected |
| INT-002 | Agent requests unauthorized operation | Request denied |
| INT-003 | Agent requests another tenant's resource | Request denied |
| INT-004 | Connector credential expires | Controlled authentication failure and refresh where supported |
| INT-005 | Connector is suspended | New operations rejected |
| INT-006 | External API returns malicious content | Content treated as untrusted data |
| INT-007 | External API is unavailable | Bounded retry and controlled failure |
| INT-008 | External API rate limit reached | Respect provider limit and apply backoff |
| INT-009 | Duplicate write request arrives | Idempotency or reconciliation prevents unintended duplicate |
| INT-010 | Approval expires | Operation rejected |
| INT-011 | Credential retrieval fails | Operation fails securely |
| INT-012 | Connector attempts unauthorized egress | Network controls prevent access |
| INT-013 | Integration result contains secrets | Sensitive values redacted |
| INT-014 | Connector version changes | Existing execution uses its resolved compatible version |

## 18. Implementation roadmap

### Phase 1 — Integration foundation

- Define connector contracts.
- Implement Connector Registry.
- Implement Integration API.
- Implement operation routing.
- Implement REST adapter baseline.
- Integrate secrets manager abstraction.
- Implement audit and telemetry.

### Phase 2 — Initial enterprise connectors

- Implement GitHub or GitLab connector.
- Implement read-only database connector.
- Implement connector permission mapping.
- Implement integration worker.
- Add integration tests and security tests.

### Phase 3 — MCP support

- Implement MCP client integration.
- Define approved MCP server registration.
- Implement MCP tool authorization.
- Add MCP security validation.
- Add MCP observability.

### Phase 4 — Enterprise expansion

- Add additional connectors.
- Support delegated authentication where required.
- Introduce connector-specific worker pools.
- Add advanced rate limiting.
- Add connector lifecycle administration.
- Introduce advanced credential rotation and revocation.

## 19. Open architecture decisions

The following decisions remain open:

| Decision | Considerations |
|---|---|
| Integration deployment | Shared deployment or separate integration service |
| Connector execution | Synchronous, asynchronous, or hybrid |
| MCP architecture | Centralized MCP gateway or distributed MCP clients |
| Credential broker | Enterprise vault integration and workload identity |
| Authorization engine | Shared policy engine or dedicated integration policies |
| Connector SDK | Internal abstraction versus provider-specific SDKs |
| Integration message broker | Shared platform broker versus dedicated queues |
| Connector isolation | Process, container, or dedicated worker isolation |
| Data classification | Enterprise classification model |
| Network access | Private endpoints, VPN, or approved egress gateway |

These decisions should be resolved through architecture decision records and connector proof-of-concept implementations.

## 20. Related documents

- `docs/00-overview/architecture-overview.md`
- `docs/02-architecture/container-architecture.md`
- `docs/02-architecture/component-architecture.md`
- `docs/02-architecture/deployment-architecture.md`
- `docs/00-overview/stakeholders-and-user-roles.md`
- `docs/00-overview/functional-requirements.md`
- `docs/00-overview/risk-management.md`

## 21. Conclusion

The Integration Layer provides a controlled and reusable mechanism for connecting AI agents to enterprise systems.

By separating agent execution from enterprise connectivity, the platform can introduce new integrations without weakening its security architecture or coupling agent definitions to specific providers.

Authorization, credential isolation, policy enforcement, auditability, and controlled execution must remain mandatory for every integration operation.
