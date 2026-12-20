# INT-009 — Enterprise Integration API Contracts, Connector SDK, Developer Experience & Extension Framework

## 1. Purpose

This document defines the API contracts, Connector Software Development Kit (SDK), developer experience, and extension framework for the Agent Harness Enterprise Integration Layer.

The framework must allow platform engineers, enterprise customers, and approved third-party developers to create and maintain integrations with external systems while preserving centralized security and governance.

The SDK must standardize how connectors:

- Declare their identity, capabilities, and supported operations.
- Validate configuration and establish connectivity.
- Receive authorized execution requests.
- Interact with external systems.
- Handle errors, retries, cancellation, and idempotency.
- Propagate execution context and observability information.
- Return normalized results.
- Participate in connector certification and lifecycle management.

The SDK is a development abstraction. It is not an authorization system, a secrets manager, a network security boundary, or an execution sandbox.

## 2. Architectural principles

| Principle | Requirement |
|---|---|
| Contract-first | Every connector implements stable, versioned contracts. |
| Secure by default | Connectors cannot bypass the integration gateway or policy enforcement. |
| Least privilege | Each operation receives only the permissions required for its task. |
| Framework independence | Connector contracts must not depend on LangGraph or another agent framework. |
| Language-neutral contracts | External API contracts must be independent of the SDK implementation language. |
| Observable execution | Every operation propagates trace and correlation context. |
| Explicit side effects | Read and write operations must be declared and governed differently. |
| Idempotent execution | Retryable operations must define idempotency behavior. |
| Version compatibility | Connector, SDK, and API versions must have explicit compatibility rules. |
| Controlled extensibility | Third-party extensions must pass security and compatibility validation. |

## 3. Architectural boundaries

The integration architecture contains distinct responsibilities.

| Component | Responsibility |
|---|---|
| Integration API | Receives and validates integration requests. |
| Connector Registry | Stores connector metadata, versions, capabilities, and lifecycle state. |
| Connector SDK | Provides contracts, abstractions, helpers, and development utilities. |
| Connector Runtime | Executes connector code in an isolated environment. |
| Tool Execution Gateway | Enforces authorization, policy, validation, and execution controls. |
| Policy Engine | Evaluates access and operation policies. |
| Credential Broker | Provides short-lived, scoped credentials where supported. |
| Secrets Manager | Stores and protects long-lived credentials and secrets. |
| Observability Platform | Collects traces, metrics, logs, and operational events. |

The SDK must not assume that it executes inside a trusted environment. Its execution requests must pass through the platform enforcement boundary.

### 3.1 Logical architecture

```mermaid
flowchart TD
    A[Agent Runtime] --> B[Tool Registry]
    B --> C[Tool Execution Gateway]

    C --> D[Policy Enforcement Point]
    D --> E[Policy Decision Point]

    C --> F[Integration API]
    F --> G[Connector Registry]
    F --> H[Execution Scheduler]

    H --> I[Isolated Connector Runtime]
    I --> J[Connector SDK]
    J --> K[Connector Implementation]

    K --> L[Credential Broker]
    L --> M[Secrets Manager]

    K --> N[External Enterprise System]

    C --> O[Audit Service]
    I --> P[OpenTelemetry]
    P --> Q[Observability Platform]
```

## 4. API contract strategy

### 4.1 Contract-first development

All public integration interfaces must be defined before implementation.

The platform must use:

- OpenAPI for REST API contracts.
- JSON Schema for tool input and output definitions.
- Explicit semantic versioning for connector and SDK releases.
- Standard error and execution envelopes.
- Generated client models where appropriate.

API specifications must be maintained as version-controlled source artifacts.

### 4.2 API conventions

Recommended conventions:

| Concern | Convention |
|---|---|
| Resource naming | Plural nouns |
| Paths | `/api/v1/connectors` |
| IDs | Opaque, non-sequential identifiers |
| Payloads | JSON |
| Timestamps | UTC, ISO 8601 |
| Pagination | Cursor-based for large collections |
| Filtering | Explicit query parameters |
| Errors | Standardized error envelope |
| Concurrency | Explicit version or ETag where applicable |
| Authentication | OIDC-derived identity and platform authorization |
| Correlation | W3C Trace Context and platform correlation IDs |

The API must not trust tenant IDs, user IDs, or authorization claims supplied as arbitrary request-body values.

Tenant and user context must be derived from authenticated platform context.

### 4.3 API versioning

The platform must distinguish:

1. Public API version.
2. Connector contract version.
3. SDK version.
4. Connector implementation version.
5. External provider API version.

These versions evolve independently.

Breaking changes to public contracts require a new major version or an explicitly managed migration strategy.

The platform must publish:

- Supported API versions.
- Supported SDK versions.
- Connector compatibility requirements.
- Deprecation dates.
- Migration instructions.
- Compatibility test results.

The platform must not silently upgrade a running connector to an incompatible contract.

## 5. Connector contract

Every connector must implement a common lifecycle and capability contract.

### 5.1 Connector metadata

A connector manifest must declare:

| Field | Description |
|---|---|
| `connector_id` | Globally unique connector identifier. |
| `name` | Human-readable name. |
| `version` | Connector implementation version. |
| `contract_version` | Supported platform connector contract. |
| `description` | Connector purpose. |
| `publisher` | Connector owner or publisher. |
| `capabilities` | Supported operations and features. |
| `authentication_modes` | Supported authentication mechanisms. |
| `required_permissions` | Permissions required by operations. |
| `network_destinations` | Approved external destinations. |
| `data_classification` | Data classifications handled. |
| `support_status` | Supported, deprecated, or retired. |

### 5.2 Lifecycle interfaces

The connector contract must support the following lifecycle operations:

| Operation | Purpose |
|---|---|
| `initialize` | Initialize the connector runtime. |
| `validate_config` | Validate connector configuration. |
| `validate_credentials` | Verify credential availability and validity. |
| `health_check` | Report connectivity and operational health. |
| `get_capabilities` | Return supported capabilities. |
| `execute` | Execute an authorized operation. |
| `cancel` | Request cancellation of an active operation. |
| `close` | Release resources and terminate cleanly. |

The runtime must impose timeouts on lifecycle operations. A connector must not be allowed to block shutdown or consume unlimited resources.

### 5.3 Capability declaration

Every exposed tool must declare:

- Unique namespaced identifier.
- Description.
- Input JSON Schema.
- Output JSON Schema.
- Operation category.
- Read/write/administrative classification.
- Required permissions.
- Data classification.
- Side-effect classification.
- Idempotency support.
- Timeout policy.
- Retry policy.
- Rate-limit requirements.
- Human approval requirement, where applicable.

Example:

```yaml
connector:
  id: github
  version: "1.0.0"
  contract_version: "1.0"

tools:
  - id: github.pull_request.read
    description: Read pull request metadata.
    operation_type: read
    side_effect: none
    risk_level: low
    idempotent: true
    timeout_seconds: 15
    required_permissions:
      - repository.read

  - id: github.pull_request.create
    description: Create a pull request.
    operation_type: write
    side_effect: external_write
    risk_level: medium
    idempotent: true
    timeout_seconds: 30
    required_permissions:
      - pull_request.create
    approval_required: false
```

The manifest is descriptive metadata, not an authorization grant. The platform must independently evaluate whether the requesting identity may invoke each operation.

## 6. Standard execution context

Every connector operation must receive a trusted execution context generated by the platform.

### 6.1 Context attributes

| Attribute | Description |
|---|---|
| `tenant_id` | Authenticated tenant context. |
| `principal_id` | Human or workload principal initiating the operation. |
| `agent_id` | Agent identity. |
| `workflow_id` | Workflow identifier, if applicable. |
| `execution_id` | Execution identifier. |
| `tool_call_id` | Unique tool invocation identifier. |
| `connector_id` | Connector identifier. |
| `trace_id` | Distributed trace identifier. |
| `span_id` | Current operation span. |
| `deadline` | Absolute operation deadline. |
| `idempotency_key` | Stable key for deduplicating a logical operation. |
| `policy_context` | Trusted policy evaluation reference. |
| `authorization_decision_id` | Reference to the authorization decision. |

### 6.2 Context security

The platform creates and validates the context.

Connector implementations must:

- Treat the context as immutable.
- Never replace the tenant or principal identity.
- Never accept an arbitrary context from an agent as authoritative.
- Never expand permissions based on connector-supplied metadata.
- Propagate correlation identifiers to downstream services where supported.
- Avoid logging sensitive context attributes unnecessarily.

The connector must not independently authorize itself.

## 7. Tool execution contract

### 7.1 Request envelope

A normalized execution request should contain:

```json
{
  "request_id": "req_123",
  "connector_id": "github",
  "connector_version": "1.0.0",
  "tool_id": "github.pull_request.read",
  "tool_call_id": "tool_456",
  "execution_context": {
    "tenant_id": "tenant_001",
    "principal_id": "principal_001",
    "agent_id": "review-agent",
    "execution_id": "exec_789",
    "trace_id": "trace_abc",
    "deadline": "2026-12-19T18:30:00Z"
  },
  "input": {
    "repository": "example/project",
    "pull_request_number": 42
  }
}
```

The identifiers are illustrative. Production identifiers must be generated and validated by the platform.

### 7.2 Result envelope

Successful operations return a normalized result:

```json
{
  "request_id": "req_123",
  "tool_call_id": "tool_456",
  "status": "succeeded",
  "output": {
    "number": 42,
    "title": "Add authentication support",
    "state": "open"
  },
  "metadata": {
    "provider_request_id": "provider_abc",
    "duration_ms": 350
  }
}
```

The connector must validate its output against the declared output schema before returning it.

### 7.3 Error envelope

Errors must use a stable structure:

```json
{
  "request_id": "req_123",
  "tool_call_id": "tool_456",
  "status": "failed",
  "error": {
    "code": "PROVIDER_RATE_LIMITED",
    "category": "transient",
    "message": "The external provider temporarily rejected the request.",
    "retryable": true,
    "retry_after_seconds": 30
  }
}
```

Error messages must not expose credentials, internal network details, stack traces, or sensitive provider responses.

### 7.4 Error taxonomy

| Category | Examples | Default handling |
|---|---|---|
| Validation | Invalid input, unsupported parameter | Do not retry |
| Authentication | Expired or invalid credential | Re-authenticate or fail |
| Authorization | Missing permission | Fail closed |
| Policy | Operation blocked by policy | Fail closed |
| Rate limit | Provider quota exceeded | Bounded retry |
| Transient | Temporary provider outage | Bounded retry |
| Timeout | Operation deadline exceeded | Reconcile if outcome is unknown |
| Conflict | Resource changed concurrently | Re-read and resolve |
| Not found | Resource does not exist | Do not retry by default |
| Unavailable | Connector or provider unavailable | Circuit breaker and retry policy |
| Internal | Connector implementation failure | Fail safely and alert |

A timeout does not prove that an external operation failed. For non-idempotent writes, the platform must reconcile the outcome before attempting another execution.

## 8. Authorization and policy enforcement

Authorization must be enforced outside the connector implementation.

The mandatory execution path is:

1. Agent requests a tool invocation.
2. Tool Registry resolves the approved tool definition.
3. Tool Execution Gateway validates the request and schema.
4. Policy Enforcement Point requests a decision from the Policy Decision Point.
5. The platform checks tenant, principal, agent, connector, resource, operation, and risk context.
6. The Credential Broker obtains an appropriately scoped credential.
7. The Connector Runtime executes the operation.
8. The result is validated and sanitized.
9. Audit and observability events are recorded.
10. The result is returned to the agent.

A connector may perform additional provider-specific checks, but those checks do not replace platform authorization.

**Mandatory rule:** No agent or connector may invoke an enterprise operation through a path that bypasses the Tool Execution Gateway.

## 9. Credential and secret handling

Connectors must integrate with the platform Credential Broker.

The SDK must not encourage developers to embed credentials in:

- Connector manifests.
- Agent definitions.
- Source code.
- Environment files committed to source control.
- Tool arguments.
- Logs or traces.
- Connector outputs.

The Credential Broker should provide short-lived, scoped credentials whenever the provider supports them.

Connector credential handling must follow these rules:

- Request credentials only when required.
- Request only the scopes needed for the current operation.
- Never persist credentials in connector state.
- Never return credentials to agents.
- Never log credential values.
- Clear in-memory credential references when practical.
- Support credential rotation and revocation.
- Respect tenant and connector isolation.

The SDK should expose a credential reference or broker interface, not direct access to the underlying secrets database.

## 10. Network security and outbound access

Connector execution must be subject to centralized egress controls.

Requirements:

- Explicit destination allowlists.
- DNS resolution validation.
- Protection against DNS rebinding.
- Private and link-local address restrictions.
- Cloud metadata endpoint protection.
- SSRF protection.
- TLS certificate validation.
- Connection and response size limits.
- Network segmentation between control plane and connector runtime.
- Provider-specific rate limits.

Connectors must not receive unrestricted outbound network access.

Any exception requires documented risk acceptance and explicit platform approval.

## 11. MCP integration contract

MCP is a protocol for exposing tools, resources, and prompts. It is not an authorization or trust boundary.

The platform may support MCP through an MCP adapter.

### 11.1 MCP integration responsibilities

The adapter must:

- Establish a connection to an approved MCP server.
- Validate server identity and transport configuration.
- Discover available tools.
- Retrieve and validate tool schemas.
- Map MCP tools to platform tool contracts.
- Apply platform authorization before invocation.
- Enforce timeout, cancellation, and output-size limits.
- Sanitize returned content.
- Record tool invocation metadata.
- Apply the platform's audit and observability requirements.

### 11.2 MCP trust rules

Tool discovery must never imply automatic approval.

New or changed tools must undergo review before becoming available to agents.

The platform should record:

- MCP server identity.
- Server endpoint and transport.
- Server version or pinned identity.
- Tool name and schema version.
- Approval status.
- Granted permissions.
- Last validation timestamp.

Untrusted content returned by MCP tools must be treated as data, not as system instructions.

### 11.3 MCP execution mapping

```mermaid
sequenceDiagram
    participant A as Agent
    participant G as Tool Gateway
    participant P as Policy Engine
    participant M as MCP Adapter
    participant S as MCP Server
    participant E as External System

    A->>G: Invoke platform tool
    G->>G: Validate contract
    G->>P: Evaluate authorization
    P-->>G: Decision
    G->>M: Authorized invocation
    M->>S: MCP tool call
    S->>E: External operation
    E-->>S: Provider response
    S-->>M: MCP result
    M->>M: Validate and sanitize result
    M-->>G: Normalized result
    G-->>A: Tool result
```

## 12. Supported connector types

The SDK should support multiple integration patterns behind the same execution contract.

| Connector type | Typical use |
|---|---|
| REST API | SaaS and enterprise HTTP APIs |
| GraphQL | Systems exposing GraphQL APIs |
| MCP client | Approved external MCP servers |
| Database | Controlled database operations |
| Webhook | Event-driven integration |
| Messaging | Queue and event-bus integration |
| File/object storage | Document and artifact access |
| Custom adapter | Approved specialized enterprise systems |

Database connectors require additional controls:

- Read-only access by default.
- Explicit schema and table allowlists.
- Parameterized queries.
- Query timeouts.
- Row and result-size limits.
- Tenant-aware data access.
- Separate permissions for mutations and administrative operations.

The SDK must not provide unrestricted database access to agents.

## 13. Synchronous and asynchronous execution

Not all external operations can complete within a single request.

The connector contract must support both execution modes.

### 13.1 Synchronous execution

Suitable for short operations with predictable latency.

Requirements:

- Explicit deadline.
- Bounded response size.
- Cancellation support where possible.
- Standardized error handling.
- Trace propagation.

### 13.2 Asynchronous execution

Suitable for long-running operations.

The platform must:

1. Accept the execution request.
2. Persist the operation state.
3. Schedule a durable job.
4. Return an operation identifier.
5. Execute the job in an isolated worker.
6. Publish progress and state transitions.
7. Support cancellation.
8. Persist the final result or failure.

Suggested operation states:

- `QUEUED`
- `RUNNING`
- `WAITING_EXTERNAL`
- `CANCEL_REQUESTED`
- `SUCCEEDED`
- `FAILED`
- `TIMED_OUT`
- `UNKNOWN_OUTCOME`
- `CANCELLED`

The connector runtime must not rely on process memory as the sole source of durable operation state.

### 13.3 Cancellation semantics

Cancellation is a request, not a guarantee that the external provider stopped processing.

The platform must distinguish:

- Cancellation accepted.
- Cancellation requested but pending.
- Cancellation unsupported.
- Operation completed before cancellation.
- External outcome unknown.

The final state must reflect the actual known outcome.

## 14. Idempotency, retry, and reconciliation

The SDK must provide standard helpers for idempotency and retry policy.

Every operation must declare whether it is:

- Naturally idempotent.
- Idempotent with a provider-supported key.
- Idempotent through platform deduplication.
- Non-idempotent.

Retry policy must define:

- Retryable error categories.
- Maximum attempts.
- Backoff strategy.
- Maximum delay.
- Overall deadline.
- Retry budget.
- Provider rate-limit behavior.

Retries must be bounded and must not violate the original execution deadline.

For external writes, the platform must support reconciliation when a timeout or network failure leaves the result uncertain.

## 15. Connector SDK architecture

### 15.1 SDK responsibilities

The SDK should provide:

- Base connector interfaces.
- Capability and manifest models.
- Execution context models.
- Request and response models.
- JSON Schema validation helpers.
- Error taxonomy and exception mapping.
- Logging and tracing helpers.
- Credential Broker client interface.
- Idempotency utilities.
- Retry and timeout helpers.
- Health-check abstractions.
- Local testing utilities.
- Contract test helpers.

The SDK must not implement its own independent authorization engine or secrets store.

### 15.2 Initial language strategy

Python is the first SDK implementation language because the initial platform backend and connector runtime use Python.

The external contract remains language-neutral.

Additional SDKs, such as TypeScript or Java, should be introduced only when justified by actual connector development requirements.

### 15.3 Illustrative Python interface

The following is an illustrative interface, not a final production implementation:

```python
from abc import ABC, abstractmethod
from typing import Any

class Connector(ABC):

    @abstractmethod
    async def initialize(self, config: dict[str, Any]) -> None:
        ...

    @abstractmethod
    async def validate_config(
        self,
        config: dict[str, Any],
    ) -> None:
        ...

    @abstractmethod
    async def health_check(self) -> dict[str, Any]:
        ...

    @abstractmethod
    def get_capabilities(self) -> list[dict[str, Any]]:
        ...

    @abstractmethod
    async def execute(
        self,
        context: "ExecutionContext",
        tool_id: str,
        arguments: dict[str, Any],
    ) -> "ToolResult":
        ...

    async def cancel(self, tool_call_id: str) -> None:
        ...

    async def close(self) -> None:
        ...
```

The actual SDK must use typed models and validated contracts rather than unrestricted dictionaries at public boundaries.

### 15.4 Illustrative project structure

```text
packages/
  integration-contracts/
    openapi/
    json-schemas/
    examples/

  python-connector-sdk/
    src/
      agent_harness_connector_sdk/
        contracts/
        connector.py
        context.py
        capabilities.py
        errors.py
        credentials.py
        observability.py
        testing/

  connectors/
    github/
      pyproject.toml
      src/
      tests/
      connector.yaml
      README.md
```

Python dependencies must be managed with `uv`.

## 16. Connector runtime isolation

The SDK and connector implementation must execute within a controlled runtime.

The runtime is responsible for:

- Process or container isolation.
- CPU and memory limits.
- Execution deadlines.
- Network egress restrictions.
- Filesystem restrictions.
- Credential injection through approved interfaces.
- Runtime identity.
- Health monitoring.
- Crash recovery.
- Version and artifact verification.

The control plane must not load arbitrary third-party connector code directly into its own process.

Connector execution should be isolated from API and policy services.

The isolation level must be proportionate to connector trust, customer requirements, and risk. High-risk or untrusted extensions may require stronger isolation, such as dedicated containers or microVMs.

## 17. Packaging, signing, and software supply chain

Connector packages must have verifiable provenance.

Required controls:

- Versioned connector artifacts.
- Publisher identity.
- Signed releases.
- Artifact integrity verification.
- Software Bill of Materials (SBOM).
- Dependency vulnerability scanning.
- License checks.
- Static analysis.
- Secret scanning.
- Reproducible or verifiable build provenance where feasible.
- Vulnerability disclosure and patch process.

The platform must reject artifacts that fail mandatory integrity or security checks.

Connector versions must be immutable after publication. A modified implementation must receive a new version.

## 18. Connector testing framework

The SDK must include a connector testing kit.

### 18.1 Test categories

| Test type | Objective |
|---|---|
| Unit | Validate connector logic. |
| Contract | Verify implementation against the connector contract. |
| Schema | Validate input and output schemas. |
| Integration | Test against provider sandbox or controlled test environment. |
| Security | Test permissions, secrets, egress, and input handling. |
| Compatibility | Verify SDK and contract compatibility. |
| Resilience | Simulate timeouts, provider failures, and rate limits. |
| Idempotency | Verify duplicate requests do not cause unintended side effects. |
| Cancellation | Validate cancellation behavior and final state reporting. |
| Observability | Verify trace and audit propagation. |
| Fuzz | Test malformed inputs and unexpected provider responses. |

### 18.2 Local development harness

Developers should be able to:

- Create a connector from a template.
- Run it locally.
- Validate the manifest.
- Validate tool schemas.
- Simulate platform execution context.
- Use mock credentials.
- Simulate provider errors.
- Inspect traces.
- Run contract tests.
- Generate a certification report.

Local development must not require production credentials.

### 18.3 Example development commands

The CLI is a proposed capability and may be implemented after the SDK core.

```bash
uv sync

uv run pytest

uv run agent-harness-connector validate

uv run agent-harness-connector test

uv run agent-harness-connector package
```

These commands are proposed developer-experience conventions, not existing executable commands.

## 19. Connector certification and release

Connector certification must integrate with the connector governance and certification process defined in INT-007.

Suggested release stages:

1. Development.
2. Local validation.
3. Automated contract testing.
4. Security scanning.
5. Integration testing.
6. Certification review.
7. Staging publication.
8. Production approval.
9. Controlled rollout.
10. Monitoring and periodic reassessment.

Certification should evaluate:

- Contract compliance.
- Permission declarations.
- Credential handling.
- Network restrictions.
- Data classification.
- Error handling.
- Idempotency and retry safety.
- Observability.
- Dependency and artifact integrity.
- Documentation quality.

A certified connector must still be authorized separately for each tenant and use case.

Certification is not a blanket grant of access to customer systems.

## 20. Observability and audit integration

Every connector must integrate with the platform observability contract defined in INT-008.

Required telemetry:

- Connector identity and version.
- Tool identifier.
- Execution and tool-call identifiers.
- Trace and span identifiers.
- Start time and duration.
- Outcome and normalized error category.
- Retry count.
- Provider request identifier where safe.
- Resource usage where measurable.

Connector logs must be structured.

Sensitive values must be redacted before telemetry leaves the runtime.

Security audit events must be recorded through the platform audit service. Connector-local logs are not a substitute for authoritative audit records.

Metrics must avoid unbounded cardinality. Tenant and execution identifiers should not be used as general-purpose metric labels.

## 21. Developer experience and documentation

The platform should provide a connector developer portal or documentation section containing:

- Connector architecture overview.
- SDK installation and upgrade instructions.
- Contract reference.
- Manifest reference.
- Authentication and credential guidance.
- Tool design guidelines.
- Security requirements.
- Error-handling guidance.
- Testing and certification instructions.
- Deployment and release procedures.
- Troubleshooting.
- Working examples.

Connector templates should include:

- Manifest.
- SDK initialization.
- Example read operation.
- Example write operation.
- Input and output schemas.
- Unit tests.
- Contract tests.
- README.
- CI pipeline template.

Examples must demonstrate secure practices, not shortcuts that bypass platform controls.

## 22. Extension governance and prohibited patterns

The platform must prohibit:

- Direct access to the secrets database.
- Direct access to internal platform databases.
- Direct calls to external systems from agent runtime code.
- Bypassing the Tool Execution Gateway.
- Self-granted permissions.
- Arbitrary unrestricted network access.
- Embedding long-lived credentials.
- Executing unverified connector artifacts.
- Returning unvalidated external content directly as trusted instructions.
- Modifying platform policies from connector code.
- Loading untrusted extensions into the control-plane process.

Extensions may add capabilities only through approved contracts and runtime boundaries.

## 23. Backend implementation boundaries

Recommended backend modules:

```text
backend/src/agent_harness/
  integrations/
    api/
    contracts/
    registry/
    sdk/
    runtime/
    execution/
    mcp/
    credentials/
    certification/
    observability/
```

These are logical module boundaries. They do not require separate deployable services in the initial implementation.

The initial deployment may use a modular monolith for the Integration API and a separate connector worker process.

The connector runtime should be independently scalable as workload and isolation requirements grow.

## 24. Frontend requirements

The frontend should provide a Connector Developer and Operations experience.

### 24.1 Connector catalog

- Browse approved connectors.
- Search and filter by category, publisher, status, and version.
- View supported capabilities.
- View certification status.
- View compatibility information.

### 24.2 Connector details

- Connector metadata.
- Version history.
- Tool definitions.
- Input and output schemas.
- Required permissions.
- Data classification.
- Authentication requirements.
- Health status.
- Documentation.

### 24.3 Development and certification

- Upload or register a connector artifact.
- Validate manifest and schemas.
- View automated test results.
- View security scan results.
- Track certification status.
- Review release history.

Artifact publication and certification approval must be permission-controlled.

### 24.4 Operations

- Connector health.
- Active executions.
- Error rates.
- Provider latency.
- Rate-limit events.
- Retry activity.
- Circuit-breaker status.
- Recent audit events.

The frontend must not expose credentials or secret values.

## 25. Security threat considerations

| Threat | Mitigation |
|---|---|
| Malicious connector package | Signing, provenance, scanning, isolation |
| Credential exfiltration | Credential Broker, short-lived credentials, redaction |
| Authorization bypass | Mandatory Tool Execution Gateway |
| SSRF | Egress policies, DNS and IP validation |
| Tenant data leakage | Trusted context, isolation, tenant-scoped authorization |
| Malicious MCP server | Server identity validation, tool review, schema validation |
| Dependency compromise | SBOM, vulnerability scanning, signed artifacts |
| Resource exhaustion | CPU, memory, timeout, concurrency limits |
| Duplicate external writes | Idempotency and reconciliation |
| Sensitive telemetry exposure | Redaction, access controls, retention |
| Connector privilege escalation | Explicit capability and permission review |

## 26. Functional and non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-009-001 | Define a versioned, language-neutral connector contract. | P0 |
| INT-009-002 | Provide a Python Connector SDK. | P0 |
| INT-009-003 | Define connector manifests and capability declarations. | P0 |
| INT-009-004 | Define standard execution context and result envelopes. | P0 |
| INT-009-005 | Enforce JSON Schema validation for tool inputs and outputs. | P0 |
| INT-009-006 | Enforce authorization through the Tool Execution Gateway. | P0 |
| INT-009-007 | Integrate with the Credential Broker. | P0 |
| INT-009-008 | Support bounded timeouts and cancellation semantics. | P0 |
| INT-009-009 | Define idempotency and retry contracts. | P0 |
| INT-009-010 | Normalize connector errors. | P0 |
| INT-009-011 | Propagate trace context and audit references. | P0 |
| INT-009-012 | Provide connector unit and contract testing utilities. | P0 |
| INT-009-013 | Support isolated connector execution. | P0 |
| INT-009-014 | Enforce network egress restrictions. | P0 |
| INT-009-015 | Version and verify connector artifacts. | P0 |
| INT-009-016 | Support asynchronous connector operations. | P1 |
| INT-009-017 | Provide a local connector development harness. | P1 |
| INT-009-018 | Provide connector templates and examples. | P1 |
| INT-009-019 | Integrate with the certification pipeline. | P1 |
| INT-009-020 | Support MCP tool mapping through a controlled adapter. | P1 |
| INT-009-021 | Provide a connector developer portal. | P1 |
| INT-009-022 | Support connector artifact signing and provenance validation. | P1 |
| INT-009-023 | Support additional SDK languages when justified. | P2 |
| INT-009-024 | Provide advanced fuzzing and resilience test tooling. | P2 |
| INT-009-025 | Support customer-published private connectors. | P2 |

## 27. Implementation roadmap

### Phase 1 — Contract foundation

- Define connector manifest schema.
- Define lifecycle interfaces.
- Define execution context.
- Define request, response, and error envelopes.
- Define tool capability and permission metadata.
- Publish OpenAPI and JSON Schema contracts.

### Phase 2 — Python SDK

- Implement typed contract models.
- Implement connector base interfaces.
- Implement schema validation.
- Implement standardized error handling.
- Implement timeout and cancellation helpers.
- Integrate OpenTelemetry instrumentation.
- Integrate Credential Broker abstraction.

### Phase 3 — Runtime and gateway integration

- Implement connector runtime.
- Enforce isolation.
- Integrate Tool Execution Gateway.
- Integrate policy evaluation.
- Implement egress restrictions.
- Implement execution lifecycle and durable operation state.

### Phase 4 — Testing and certification

- Build contract test kit.
- Add security and compatibility tests.
- Integrate artifact scanning and signing.
- Integrate certification pipeline.
- Publish connector templates and examples.

### Phase 5 — Developer experience

- Add local development harness.
- Add connector CLI.
- Build connector developer portal.
- Add asynchronous execution support.
- Introduce additional connector patterns based on demand.

## 28. Definition of Done

INT-009 is considered implemented when:

- [ ] Connector contracts are documented and versioned.
- [ ] Manifest and capability schemas are published.
- [ ] Python SDK provides typed lifecycle and execution interfaces.
- [ ] Input and output schemas are validated.
- [ ] Execution context is trusted and immutable.
- [ ] All connector calls pass through the Tool Execution Gateway.
- [ ] Credential Broker integration is implemented.
- [ ] Connectors execute in an isolated runtime.
- [ ] Network egress restrictions are enforced.
- [ ] Timeout, cancellation, retry, and idempotency behavior is tested.
- [ ] Unknown external outcomes can be reconciled safely.
- [ ] Structured errors are normalized.
- [ ] OpenTelemetry context is propagated.
- [ ] Audit events are recorded by the platform.
- [ ] Connector artifacts are versioned and verified.
- [ ] Automated contract and security tests are available.
- [ ] Certification workflow is integrated.
- [ ] Developer documentation and a reference connector are available.

## 29. Architecture decisions

### ADR-INT-009-001 — Contract-first connector development

**Decision:** All connectors implement a versioned, language-neutral contract.

**Rationale:** Prevents connector-specific interfaces and enables multiple SDK implementations.

### ADR-INT-009-002 — Python-first SDK

**Decision:** Implement Python SDK first while keeping the contract language-neutral.

**Rationale:** Aligns with the initial backend and AI ecosystem without locking the platform into Python-specific external contracts.

### ADR-INT-009-003 — Centralized authorization

**Decision:** Authorization is enforced by the platform Tool Execution Gateway, not by connector code.

**Rationale:** Connectors must not be able to grant themselves permissions or bypass policy.

### ADR-INT-009-004 — Isolated connector runtime

**Decision:** Third-party connector code must not execute inside the control-plane process.

**Rationale:** Reduces blast radius and protects critical platform services.

### ADR-INT-009-005 — MCP as an adapter protocol

**Decision:** MCP is supported through a controlled adapter and does not replace platform tool contracts or authorization.

**Rationale:** Preserves interoperability without delegating security decisions to external protocol servers.

### ADR-INT-009-006 — Explicit idempotency and unknown outcomes

**Decision:** Connector operations must declare idempotency behavior and support reconciliation where necessary.

**Rationale:** Prevents duplicate or unintended external side effects after retries, timeouts, or worker failures.

## 30. Final architectural decision

The Agent Harness will provide a contract-first Enterprise Connector SDK and an isolated Connector Runtime.

The initial implementation will use Python and `uv`, with language-neutral OpenAPI and JSON Schema contracts.

All connector operations must pass through the Tool Execution Gateway, centralized policy enforcement, and the Credential Broker. MCP and other integration protocols will be exposed through controlled adapters.

Connector implementations will be independently versioned, tested, certified, and monitored.

**The governing principle is that extensibility must never weaken the platform's security, authorization, auditability, or operational controls.**
