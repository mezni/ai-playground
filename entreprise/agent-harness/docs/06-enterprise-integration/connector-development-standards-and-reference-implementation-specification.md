# INT-003 — Connector Development Standards & Reference Implementation Specification

**Document ID:** INT-003  
**Domain:** Enterprise Integration Layer  
**Status:** Proposed — Engineering Baseline  
**Version:** 1.0  
**Audience:** Backend engineers, integration engineers, security engineers, platform architects, DevOps engineers  
**Parent document:** INT-002 — Enterprise Integration Layer Architecture & Connector Framework Specification

---

## 1. Purpose

This specification defines the standards for developing, testing, securing, distributing, and operating connectors within Agent Harness.

Connectors provide controlled access to enterprise systems. They translate standardized Harness capability requests into operations supported by external platforms.

The objective is to ensure connectors are:

- Secure by default.
- Consistent in implementation and behavior.
- Independently testable and deployable.
- Tenant-aware and environment-aware.
- Observable and auditable.
- Resilient to external system failures.
- Compatible with the Tool Execution Gateway.
- Independent of agent framework implementation details.

This document also defines a reference connector implementation to serve as the baseline for future connector development.

## 2. Scope

### 2.1 In scope

- Connector architecture and engineering principles.
- Connector contracts and lifecycle.
- Connector manifests and capability declarations.
- REST, SDK, MCP, database, and event connectors.
- Authentication and credential resolution.
- Authorization and policy enforcement.
- Input/output validation.
- Error handling and resilience.
- Observability and audit.
- Connector packaging, versioning, and release.
- Testing and CI/CD requirements.
- Security requirements and operational controls.

### 2.2 Out of scope

- Agent reasoning and planning.
- Agent definition syntax.
- Workflow orchestration.
- Enterprise identity-provider implementation.
- LLM provider integrations.
- Business-specific application logic.
- Direct agent-to-enterprise-system connectivity.

These responsibilities belong to other Agent Harness domains.

## 3. Architectural principles

| Principle | Required behavior |
|---|---|
| Contract-first | Every connector implements a standardized interface. |
| Least privilege | Connectors expose only explicitly approved capabilities. |
| Default deny | Unregistered or unauthorized operations are rejected. |
| No agent-managed credentials | Agents never receive connector credentials. |
| Tenant isolation | Every operation is bound to a trusted tenant context. |
| Environment isolation | Development, staging, and production access are separated. |
| Explicit side effects | Read and write operations are clearly distinguished. |
| Observable execution | Every operation produces traceable execution metadata. |
| Safe retries | Non-idempotent operations are never blindly replayed. |
| Versioned behavior | Connector and capability versions are recorded per execution. |
| Fail safely | Security and authorization failures cannot be bypassed through fallback behavior. |

**Core rule:** A connector is an execution adapter, not an authorization authority. The Tool Execution Gateway and policy enforcement layer remain responsible for deciding whether an operation is permitted.

## 4. Connector architecture

### 4.1 Logical architecture

```mermaid
flowchart TD
    A[Agent Runtime] --> B[Tool Execution Gateway]
    B --> C[Input Schema Validation]
    C --> D[Identity and Context Validation]
    D --> E[Policy Decision Point]
    E --> F[Rate Limits and Quotas]
    F --> G[Connector Registry]
    G --> H[Credential Broker]
    H --> I[Connector Runtime]
    I --> J[Protocol Adapter]
    J --> K[Enterprise System]

    I --> L[Output Validation]
    L --> M[Audit and Telemetry]
    M --> N[Agent Runtime]

    E -->|Denied| O[Policy Rejection]
    J -->|Failure| P[Error Classification]
    P --> M
```

### 4.2 Responsibility boundaries

| Component | Responsibility |
|---|---|
| Agent Runtime | Requests a capability using its authorized tool interface. |
| Tool Execution Gateway | Validates, authorizes, limits, dispatches, and records execution. |
| Connector Registry | Resolves approved connector and capability versions. |
| Credential Broker | Supplies short-lived or appropriately scoped credentials. |
| Connector Runtime | Manages connector lifecycle and execution. |
| Protocol Adapter | Translates connector requests into external protocol operations. |
| Enterprise System | Enforces its own identity, access, and business controls. |
| Audit Service | Maintains security-relevant execution records. |

Connectors must not expose internal credential material, bypass gateway authorization, or establish unrestricted network access.

## 5. Supported connector types

| Connector type | Purpose | Typical use cases |
|---|---|---|
| REST API | HTTP-based integration | Jira, GitHub, ServiceNow |
| SDK | Vendor-supported client libraries | Cloud services, enterprise platforms |
| MCP client | Connect to approved MCP servers | External tool ecosystems |
| Database | Controlled database operations | Reporting, metadata retrieval |
| Event | Publish or consume messages | Event platforms, webhooks |

All connector types must implement the same core execution contract. Protocol-specific behavior belongs in adapters.

### 5.1 REST connectors

Requirements:

- HTTPS by default.
- Explicit endpoint allowlisting.
- Strict HTTP method and path restrictions.
- Connection and response timeouts.
- Request and response size limits.
- TLS certificate validation.
- Safe handling of redirects.
- No arbitrary URL supplied by an agent.
- Explicit retry classification by operation.

### 5.2 SDK connectors

Requirements:

- Use approved SDK versions.
- Pin dependencies and review upgrades.
- Configure SDK clients through dependency injection.
- Disable unnecessary SDK capabilities.
- Configure timeouts and retries explicitly.
- Prevent SDK exceptions from leaking credentials or sensitive payloads.

### 5.3 MCP connectors

MCP is a protocol, not a security boundary.

Requirements:

- Register and approve MCP servers before use.
- Verify server identity and transport security.
- Authenticate using approved mechanisms.
- Validate discovered tool definitions.
- Apply explicit capability allowlists.
- Validate tool arguments and results.
- Record the MCP server identity and version.
- Treat server descriptions, prompts, resources, and tool outputs as untrusted content.
- Never automatically authorize newly discovered tools.

A tool discovered through MCP must pass the same registration, approval, authorization, and execution controls as any other connector capability.

### 5.4 Database connectors

Database access is especially sensitive.

Mandatory controls:

- Read-only access by default.
- Separate credentials for read and write operations.
- Parameterized queries.
- No unrestricted SQL execution from agent-provided input.
- Approved schemas, tables, views, and stored procedures.
- Query execution time limits.
- Result row and response size limits.
- Tenant-level data access restrictions.
- Database audit logging where supported.

Write access requires an explicit business justification, separate capability declaration, policy approval, and appropriate authorization.

### 5.5 Event connectors

Requirements:

- Authenticate publishers and consumers.
- Validate message schemas.
- Verify webhook signatures.
- Implement replay protection.
- Deduplicate events using stable identifiers.
- Enforce message size limits.
- Track delivery attempts and processing outcomes.
- Use dead-letter handling for unrecoverable messages.
- Avoid processing untrusted event payloads as executable instructions.

## 6. Standard connector contract

Every connector must implement a common asynchronous interface.

The following Python code is illustrative and establishes the intended contract. It is not a complete production implementation.

### 6.1 Core data contracts

```python
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Protocol


@dataclass(frozen=True)
class ConnectorContext:
    tenant_id: str
    execution_id: str
    trace_id: str
    user_id: str
    agent_id: str
    environment: str
    deadline: datetime
    idempotency_key: str | None = None


@dataclass(frozen=True)
class ConnectorRequest:
    capability: str
    capability_version: str
    arguments: dict[str, Any]
    context: ConnectorContext


@dataclass(frozen=True)
class ConnectorResult:
    success: bool
    data: dict[str, Any] | None = None
    error_code: str | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


class Connector(Protocol):

    async def initialize(self) -> None:
        ...

    async def health_check(self) -> bool:
        ...

    async def execute(
        self,
        request: ConnectorRequest,
    ) -> ConnectorResult:
        ...

    async def shutdown(self) -> None:
        ...
```

The production contract must additionally define:

- Typed error models.
- Cancellation behavior.
- Timeout enforcement.
- Structured telemetry.
- Credential references.
- Capability-specific input and output schemas.
- Execution metadata and audit correlation.

The context must be created from trusted platform identity and execution data. Connectors must not trust tenant IDs, user IDs, or authorization claims supplied directly by agent arguments.

### 6.2 Connector lifecycle

```mermaid
stateDiagram-v2
    [*] --> REGISTERED
    REGISTERED --> VALIDATING
    VALIDATING --> APPROVED
    VALIDATING --> REJECTED
    APPROVED --> INITIALIZING
    INITIALIZING --> READY
    INITIALIZING --> UNAVAILABLE
    READY --> EXECUTING
    EXECUTING --> READY
    READY --> DEGRADED
    DEGRADED --> READY
    READY --> SHUTTING_DOWN
    UNAVAILABLE --> SHUTTING_DOWN
    SHUTTING_DOWN --> STOPPED
    REJECTED --> [*]
    STOPPED --> [*]
```

Lifecycle responsibilities:

| Stage | Responsibility |
|---|---|
| Registration | Register connector metadata and version. |
| Validation | Validate manifest, schemas, permissions, and dependencies. |
| Approval | Approve connector for designated tenants and environments. |
| Initialization | Load configuration and establish required clients. |
| Health check | Verify readiness and external dependency availability. |
| Execution | Process authorized capability requests. |
| Degradation | Report limited availability or dependency failures. |
| Shutdown | Close clients, release resources, and stop cleanly. |

A connector must not become available for execution before validation and approval have completed.

## 7. Connector manifest

Every connector must provide a machine-readable manifest.

The manifest is the declarative contract used by the registry, deployment system, security review, and Tool Execution Gateway.

### 7.1 Example manifest

```yaml
connector:
  id: github
  name: GitHub Connector
  version: "1.0.0"
  description: Controlled access to approved GitHub operations.
  type: rest
  owner: platform-integrations
  status: active

  runtime:
    package: agent_harness_connectors.github
    entrypoint: GitHubConnector
    minimum_runtime_version: "1.0"

  security:
    authentication: credential_broker
    network_policy: github_api_allowlist
    default_access: deny

  capabilities:
    - id: github.repository.read
      version: "1.0"
      description: Read repository metadata
      operation: read
      risk_level: low
      input_schema: schemas/repository-read-input.json
      output_schema: schemas/repository-read-output.json
      permissions:
        - repository:read
      idempotent: true
      approval_required: false

    - id: github.pull_request.create
      version: "1.0"
      description: Create a pull request
      operation: write
      risk_level: medium
      input_schema: schemas/pull-request-create-input.json
      output_schema: schemas/pull-request-create-output.json
      permissions:
        - pull_request:write
      idempotent: false
      approval_required: true

  limits:
    timeout_seconds: 15
    max_request_bytes: 65536
    max_response_bytes: 1048576
    max_concurrency: 20

  observability:
    tracing_enabled: true
    metrics_enabled: true
    audit_enabled: true
```

The manifest must be validated against a versioned JSON Schema maintained by the platform.

### 7.2 Manifest validation

Validation must check:

- Unique connector identifier.
- Supported connector type.
- Valid semantic version.
- Approved runtime entrypoint.
- Valid capability identifiers.
- Valid input and output schemas.
- Declared read/write behavior.
- Required permissions.
- Idempotency declaration.
- Risk classification.
- Timeout and resource limits.
- Security and observability configuration.

Undeclared capabilities must not be executable.

## 8. Capability design standards

Capabilities are the operations exposed to agents through the Harness.

A capability must represent one clearly bounded business or technical operation.

Good examples:

- `github.repository.read`
- `jira.issue.get`
- `jira.issue.create`
- `database.customer-summary.read`
- `cloud.resource.inventory.read`

Avoid broad capabilities such as:

- `github.execute`
- `database.run_sql`
- `http.request`
- `system.execute`

### 8.1 Capability requirements

Every capability must define:

1. Unique identifier.
2. Version.
3. Description.
4. Input schema.
5. Output schema.
6. Operation classification.
7. Required permissions.
8. Risk classification.
9. Idempotency behavior.
10. Timeout and resource limits.
11. Approval requirements.
12. Audit classification.

### 8.2 Input and output validation

Use JSON Schema or an equivalent validated schema contract.

Validation must occur:

- Before connector invocation.
- After external response processing.
- Before returning data to the agent.

Validation does not replace authorization. A valid request can still be unauthorized.

Unknown fields should be rejected unless the capability explicitly supports controlled extension fields.

## 9. Project structure

Recommended package structure:

```text
backend/
└── src/
    └── agent_harness/
        └── integrations/
            ├── contracts/
            │   ├── connector.py
            │   ├── context.py
            │   ├── request.py
            │   ├── result.py
            │   └── errors.py
            │
            ├── registry/
            │   ├── registry.py
            │   └── manifest_loader.py
            │
            ├── runtime/
            │   ├── lifecycle.py
            │   ├── executor.py
            │   └── dependency_container.py
            │
            ├── security/
            │   ├── credential_provider.py
            │   ├── endpoint_policy.py
            │   └── output_redaction.py
            │
            ├── adapters/
            │   ├── rest/
            │   ├── sdk/
            │   ├── mcp/
            │   ├── database/
            │   └── events/
            │
            ├── connectors/
            │   └── github/
            │       ├── connector.py
            │       ├── capabilities.py
            │       ├── schemas/
            │       ├── manifest.yaml
            │       └── tests/
            │
            └── observability/
                ├── tracing.py
                ├── metrics.py
                └── audit.py
```

This is a logical reference layout. It can be distributed across packages or services as deployment and ownership requirements evolve.

Connector implementations must depend on stable contracts rather than importing internal agent runtime or workflow-engine modules.

## 10. Dependency injection and configuration

### 10.1 Dependency injection

Connectors must receive dependencies through explicit construction or an approved dependency container.

Examples:

- HTTP client.
- Credential provider.
- Logger.
- Tracer.
- Metrics recorder.
- Clock.
- Policy-approved configuration.

Do not use:

- Global mutable connector instances.
- Hardcoded credentials.
- Hidden singleton clients.
- Uncontrolled environment-variable access throughout business logic.
- Direct database access to Harness internal tables.

### 10.2 Credential handling

Credentials must be resolved through the Credential Broker.

The connector receives only the credential material necessary for the specific operation and execution.

Requirements:

- Never store credentials in manifests.
- Never include credentials in agent definitions.
- Never expose credentials to the LLM.
- Never log tokens, passwords, private keys, or authorization headers.
- Prefer short-lived credentials.
- Support credential rotation.
- Bind credentials to tenant, connector, environment, and scope.
- Apply revocation and expiration checks.
- Record credential reference and identity metadata in audit records without recording the secret itself.

### 10.3 Environment separation

Connector configuration must distinguish:

- Development.
- Testing.
- Staging.
- Production.

A production connector must not accidentally resolve development credentials or endpoints.

Environment binding must be enforced by the platform, not merely by connector naming conventions.

## 11. Execution, errors, and resilience

### 11.1 Execution requirements

Each operation must have:

- A bounded deadline.
- Explicit cancellation behavior.
- A correlation and trace identifier.
- A tenant and execution context.
- A validated request.
- An authorized capability.
- A classified result.
- An auditable outcome.

The connector must propagate deadlines to downstream clients whenever supported.

### 11.2 Error taxonomy

| Error category | Example | Retry behavior |
|---|---|---|
| Validation | Invalid argument | Never |
| Authentication | Expired credential | Refresh only through approved broker flow |
| Authorization | Access denied | Never |
| Rate limit | HTTP 429 | Bounded retry if safe |
| Timeout | External system did not respond | Reconcile side effects before retry |
| Network | Temporary connectivity issue | Bounded retry if safe |
| External service | HTTP 5xx | Bounded retry if safe |
| Not found | Resource unavailable | Normally never |
| Conflict | Resource state changed | Business-specific reconciliation |
| Internal | Unexpected connector failure | Controlled retry only if classified safe |

Use stable, machine-readable error codes. Do not return raw stack traces or sensitive external response bodies to agents.

### 11.3 Retry policy

Retries must be controlled by the execution framework or an explicitly designated retry layer.

Requirements:

- Exponential backoff with jitter.
- Maximum attempts and total retry budget.
- Deadline-aware retries.
- Retry only transient failures.
- Respect external rate-limit instructions where applicable.
- Avoid duplicate side effects.
- Record retry attempts and outcomes.

A timeout does not establish that a remote write operation failed. The operation may have succeeded while its response was lost.

For uncertain write outcomes, use an idempotency key or reconcile the external resource state before retrying.

### 11.4 Circuit breakers and bulkheads

Implement controls at the appropriate connector, endpoint, or external dependency boundary:

- Circuit breakers.
- Bounded concurrency.
- Connection pooling.
- Per-tenant rate limits.
- Per-capability quotas.
- Backpressure.
- Resource isolation.

One failing external service must not exhaust resources needed by unrelated connectors or tenants.

## 12. Security requirements

### 12.1 Network security

- Use outbound network allowlists.
- Restrict connector destinations to approved hosts and ports.
- Block access to loopback, link-local, private, and cloud metadata addresses unless explicitly required and approved.
- Validate DNS resolution and redirects against the network policy.
- Defend against DNS rebinding and SSRF.
- Enforce TLS verification.
- Apply egress restrictions at infrastructure level.

An agent must never be able to choose an arbitrary URL that the connector will access.

### 12.2 Input and output security

- Treat all external data as untrusted.
- Validate input and output schemas.
- Apply response size limits.
- Sanitize content before presentation or downstream processing.
- Redact secrets and sensitive data.
- Prevent external content from overriding agent instructions or platform policy.
- Apply data classification and tenant-access rules to returned information.

### 12.3 MCP security

- Maintain an approved server registry.
- Authenticate server connections.
- Apply transport and endpoint restrictions.
- Pin or record server versions where supported.
- Review discovered tools before activation.
- Require explicit capability authorization.
- Record tool metadata and execution outcomes.
- Treat MCP responses as untrusted data.

### 12.4 Database security

- Use dedicated least-privilege database identities.
- Prefer read-only roles.
- Restrict access to approved schemas and views.
- Use parameterized queries.
- Enforce row, execution-time, and response-size limits.
- Prevent arbitrary DDL and administrative operations.
- Audit sensitive reads and all writes.

### 12.5 Supply-chain security

Every connector release must include:

- Dependency lock information.
- Software Bill of Materials (SBOM).
- Dependency vulnerability scan.
- Static analysis.
- Secret scanning.
- Package provenance.
- Signed release artifact where supported.
- Version and source revision metadata.

## 13. Observability and audit

Connectors must integrate with the platform's OpenTelemetry-based observability architecture.

### 13.1 Tracing

Every connector operation must create or propagate a span containing appropriate metadata:

- Trace ID.
- Execution ID.
- Tenant ID.
- Connector ID and version.
- Capability ID and version.
- Operation type.
- External service identifier.
- Start and end timestamps.
- Duration.
- Outcome.
- Retry count.
- Error category.
- Correlation identifiers.

Sensitive values and raw secrets must never be added to span attributes.

### 13.2 Metrics

Recommended metrics:

| Metric | Purpose |
|---|---|
| `connector_requests_total` | Request volume |
| `connector_failures_total` | Failure count |
| `connector_duration_seconds` | Latency distribution |
| `connector_retries_total` | Retry volume |
| `connector_rate_limited_total` | Rate-limit events |
| `connector_active_requests` | Current concurrency |
| `connector_circuit_state` | Circuit breaker status |
| `connector_response_bytes` | Response volume |

Metrics must use bounded-cardinality labels. Do not use execution IDs, user IDs, or arbitrary resource identifiers as metric labels.

### 13.3 Audit events

Audit records must capture:

- Initiating identity.
- Tenant and environment.
- Agent and execution.
- Connector and capability versions.
- Requested operation.
- Authorization decision reference.
- Approval reference, where applicable.
- External resource reference.
- Operation outcome.
- Timestamp.
- Correlation and trace IDs.

Audit records must be protected against unauthorized modification and access.

Operational logs, traces, and audit records have different purposes and retention requirements. They must not be treated as interchangeable.

## 14. Reference implementation — Read-only REST connector

This example demonstrates the expected structure of a safe REST connector.

It intentionally exposes a narrow read-only capability. Authentication, credential resolution, network policy, and schema validation are represented as injected dependencies and must be implemented by the platform.

```python
from typing import Any, Protocol

import httpx


class CredentialProvider(Protocol):
    async def get_access_token(
        self,
        *,
        tenant_id: str,
        connector_id: str,
        environment: str,
    ) -> str:
        ...


class RepositoryConnector:

    def __init__(
        self,
        http_client: httpx.AsyncClient,
        credential_provider: CredentialProvider,
        api_base_url: str,
    ) -> None:
        self._http = http_client
        self._credentials = credential_provider
        self._api_base_url = api_base_url.rstrip("/")

    async def execute(
        self,
        request: ConnectorRequest,
    ) -> ConnectorResult:

        if request.capability != "github.repository.read":
            return ConnectorResult(
                success=False,
                error_code="CAPABILITY_NOT_SUPPORTED",
            )

        repository = request.arguments.get("repository")

        if not isinstance(repository, str) or not repository:
            return ConnectorResult(
                success=False,
                error_code="INVALID_ARGUMENT",
            )

        token = await self._credentials.get_access_token(
            tenant_id=request.context.tenant_id,
            connector_id="github",
            environment=request.context.environment,
        )

        response = await self._http.get(
            f"{self._api_base_url}/repos/{repository}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
            },
        )

        if response.status_code == 404:
            return ConnectorResult(
                success=False,
                error_code="RESOURCE_NOT_FOUND",
            )

        response.raise_for_status()

        payload: dict[str, Any] = response.json()

        result = {
            "repository": payload.get("full_name"),
            "description": payload.get("description"),
            "private": payload.get("private"),
            "default_branch": payload.get("default_branch"),
        }

        return ConnectorResult(
            success=True,
            data=result,
            metadata={
                "connector": "github",
                "capability": "github.repository.read",
            },
        )
```

### 14.1 Production implementation requirements

The example is not production-ready without additional controls:

- Validate the repository identifier using a strict schema.
- Validate repository access through the authorization layer.
- Restrict the base URL through an approved endpoint policy.
- Configure HTTP connection, read, and total timeouts.
- Enforce response size limits.
- Handle redirects safely.
- Classify HTTP errors.
- Propagate cancellation and execution deadlines.
- Validate the response against the output schema.
- Redact sensitive response fields.
- Emit traces, metrics, and audit events.
- Avoid logging the access token.
- Ensure the HTTP client is configured and managed by dependency injection.

The example demonstrates connector structure, not a complete authorization or network-security implementation.

## 15. Testing standards

Every connector must pass a defined testing pyramid.

| Test level | Objective |
|---|---|
| Unit | Validate connector logic and argument handling. |
| Contract | Verify interface and schema compatibility. |
| Integration | Verify behavior against a sandbox or controlled test service. |
| Security | Validate authorization, isolation, input handling, and network restrictions. |
| Resilience | Test timeouts, rate limits, outages, and retry behavior. |
| Performance | Measure latency, throughput, and resource consumption. |
| End-to-end | Verify execution through the Tool Execution Gateway. |

### 15.1 Mandatory test scenarios

- Valid request.
- Invalid request.
- Unknown capability.
- Unauthorized operation.
- Wrong tenant context.
- Wrong environment.
- Expired credential.
- Revoked credential.
- External timeout.
- External rate limit.
- External server error.
- Malformed response.
- Oversized response.
- Duplicate request.
- Cancellation.
- Circuit breaker activation.
- Sensitive-data redaction.
- Audit event creation.
- Trace propagation.
- Concurrent requests.
- Attempted SSRF or unauthorized endpoint access.

For write capabilities, tests must also verify idempotency and reconciliation of uncertain external outcomes.

## 16. CI/CD and release lifecycle

### 16.1 CI pipeline

```mermaid
flowchart TD
    A[Connector Code Change] --> B[Formatting and Linting]
    B --> C[Type Checking]
    C --> D[Unit Tests]
    D --> E[Contract Tests]
    E --> F[Security Scanning]
    F --> G[Integration Tests]
    G --> H[SBOM Generation]
    H --> I[Build Package]
    I --> J[Sign Artifact]
    J --> K[Connector Review]
    K --> L[Register Candidate]
    L --> M[Staging Validation]
    M --> N[Production Approval]
    N --> O[Controlled Release]
    O --> P[Health Monitoring]
```

### 16.2 Release gates

A connector cannot be promoted if:

- Required tests fail.
- Security findings exceed approved thresholds.
- The manifest is invalid.
- Required capabilities are undocumented.
- Permissions are not approved.
- Required audit or telemetry is missing.
- Dependency provenance is unavailable.
- The artifact is not traceable to a source revision.

### 16.3 Versioning

Use semantic versioning for connector releases.

- **Major:** Breaking contract or capability behavior changes.
- **Minor:** Backward-compatible capability additions.
- **Patch:** Backward-compatible fixes.

Capability versions must be managed explicitly. A connector release must not silently change the meaning of an existing capability.

Each execution must record the exact connector and capability versions used.

For reproducibility, the platform must retain or otherwise make available the approved connector artifact and its corresponding manifest for the required operational retention period.

## 17. Connector governance and ownership

| Responsibility | Owner |
|---|---|
| Connector implementation | Connector engineering team |
| Connector contract | Platform architecture team |
| Capability approval | Platform and domain owner |
| Permission approval | Security or designated policy owner |
| Credential lifecycle | Credential management service |
| Network restrictions | Infrastructure/security team |
| Production activation | Authorized platform operator |
| Connector monitoring | Platform operations |
| External system ownership | Client or enterprise system owner |

Connector ownership must be explicit. Unmaintained connectors should be disabled or retired through a controlled lifecycle.

## 18. Backend module responsibilities

Recommended logical modules:

| Module | Responsibility |
|---|---|
| `integrations/contracts/` | Standard connector interfaces and data contracts |
| `integrations/registry/` | Connector and capability registration |
| `integrations/runtime/` | Lifecycle, dispatch, and execution |
| `integrations/adapters/` | Protocol-specific implementations |
| `integrations/security/` | Credential integration and network controls |
| `integrations/validation/` | Manifest and payload validation |
| `integrations/observability/` | Tracing, metrics, and audit integration |
| `integrations/governance/` | Approval, activation, and retirement |
| `integrations/testing/` | Conformance and test utilities |

These modules should integrate with the previously defined Tool Execution Gateway and policy architecture rather than duplicating authorization logic.

## 19. Frontend requirements

The Integrations module must support connector lifecycle management and operational visibility.

### 19.1 Connector catalog

Display:

- Connector name and identifier.
- Connector type.
- Version.
- Owner.
- Status.
- Environment.
- Enabled capabilities.
- Risk classification.
- Last health check.

### 19.2 Connector detail

Provide:

- Manifest and version information.
- Capability list.
- Input/output contract references.
- Permissions and policy references.
- Environment configuration status.
- Health and availability.
- Recent executions.
- Error rates and latency.
- Audit history.
- Approval and lifecycle history.

### 19.3 Connector operations

Authorized administrators may:

- Register a connector.
- Submit a new version for review.
- Approve or reject a connector.
- Enable or disable approved capabilities.
- Configure tenant and environment bindings.
- Inspect health and execution metrics.
- Retire a connector.

The frontend must not expose secret values. It should display credential status and references only.

## 20. Functional and non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-003-001 | All connectors must implement the standard asynchronous connector contract. | P0 |
| INT-003-002 | Every connector must provide a validated manifest. | P0 |
| INT-003-003 | Every capability must have an explicit input and output contract. | P0 |
| INT-003-004 | Undeclared capabilities must be rejected. | P0 |
| INT-003-005 | Connector execution must be dispatched through the Tool Execution Gateway. | P0 |
| INT-003-006 | Credentials must be resolved through the Credential Broker. | P0 |
| INT-003-007 | Connectors must not expose credentials to agents. | P0 |
| INT-003-008 | Connector execution must use trusted tenant and environment context. | P0 |
| INT-003-009 | Every capability must declare operation type and permissions. | P0 |
| INT-003-010 | Every capability must declare idempotency behavior. | P0 |
| INT-003-011 | Connector requests must enforce bounded deadlines and cancellation. | P0 |
| INT-003-012 | Retry behavior must distinguish transient and non-transient failures. | P0 |
| INT-003-013 | Uncertain external side effects must be reconciled before retry. | P0 |
| INT-003-014 | Connectors must enforce response size and input validation limits. | P0 |
| INT-003-015 | Connectors must integrate with platform tracing and audit. | P0 |
| INT-003-016 | Connector endpoints must comply with outbound network restrictions. | P0 |
| INT-003-017 | Database connectors must use parameterized queries and least-privilege roles. | P0 |
| INT-003-018 | MCP-discovered tools must undergo explicit approval. | P0 |
| INT-003-019 | Connector versions and capability versions must be recorded per execution. | P0 |
| INT-003-020 | Connector releases must pass security and contract tests. | P0 |
| INT-003-021 | Connector artifacts must have dependency and provenance information. | P1 |
| INT-003-022 | Connector health must be exposed to the platform. | P1 |
| INT-003-023 | Connector metrics must support operational monitoring. | P1 |
| INT-003-024 | Connector lifecycle operations must be auditable. | P1 |
| INT-003-025 | Connector catalog and details must be available through the administration UI. | P1 |
| INT-003-026 | The platform must support controlled connector retirement. | P1 |
| INT-003-027 | Connector execution must support tenant-level quotas and concurrency limits. | P1 |
| INT-003-028 | The platform must support reusable connector conformance tests. | P1 |

## 21. Implementation roadmap

### Phase 1 — Connector foundation

- Implement connector contracts.
- Implement manifest schema and validation.
- Implement connector registry integration.
- Implement lifecycle management.
- Implement dependency injection.
- Implement a read-only REST reference connector.
- Integrate with Tool Execution Gateway.

**Exit criteria:** A connector can be registered, validated, approved, and executed through the standard gateway.

### Phase 2 — Security and operational controls

- Integrate Credential Broker.
- Implement network allowlists.
- Implement input/output validation.
- Implement tenant and environment isolation.
- Add error taxonomy and retry controls.
- Add tracing, metrics, and audit.
- Add connector health checks.

**Exit criteria:** Connector operations meet the platform's security and observability requirements.

### Phase 3 — Connector ecosystem

- Implement SDK adapter.
- Implement MCP client adapter.
- Implement database adapter.
- Implement event adapter.
- Introduce connector conformance test suite.
- Establish packaging and signing standards.

**Exit criteria:** Multiple connector types use the same governance and execution model.

### Phase 4 — Enterprise operations

- Build connector administration UI.
- Add connector approval and release workflows.
- Add tenant-level connector configuration.
- Add lifecycle and retirement workflows.
- Introduce operational dashboards and alerts.

**Exit criteria:** Authorized administrators can manage connector lifecycle and monitor production operations.

## 22. Definition of Done

A connector is considered production-ready only when:

- [ ] It implements the standard connector contract.
- [ ] It has a valid, versioned manifest.
- [ ] All capabilities have input/output schemas.
- [ ] Every capability has a documented risk and permission model.
- [ ] Execution is routed through the Tool Execution Gateway.
- [ ] Authorization is enforced independently of agent instructions.
- [ ] Credentials are resolved through the Credential Broker.
- [ ] Tenant and environment isolation are tested.
- [ ] Network destinations are restricted.
- [ ] Timeouts and cancellation are implemented.
- [ ] Retry and idempotency behavior are documented and tested.
- [ ] External data is treated as untrusted.
- [ ] Sensitive data is redacted.
- [ ] Traces, metrics, and audit events are emitted.
- [ ] Unit, contract, integration, and security tests pass.
- [ ] Dependencies are scanned and an SBOM is available.
- [ ] Release artifacts are versioned and traceable.
- [ ] Operational ownership and support procedures are defined.
- [ ] Production activation has been approved.

## 23. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Connector bypasses gateway | Unauthorized enterprise access | Enforce gateway-only execution and network boundaries |
| Credential leakage | Enterprise compromise | Credential Broker, redaction, short-lived credentials |
| Overly broad capabilities | Excessive agent permissions | Narrow capability design and least privilege |
| MCP tool auto-discovery | Unreviewed operations become available | Explicit registration and approval |
| SSRF | Access to internal infrastructure | Egress allowlists, DNS and redirect validation |
| Unsafe retries | Duplicate business operations | Idempotency and reconciliation |
| Tenant context confusion | Cross-tenant data exposure | Trusted context and isolation tests |
| Connector dependency vulnerability | Supply-chain compromise | Lockfiles, SBOM, scanning, signed artifacts |
| External API changes | Integration failures | Versioning, contract tests, controlled releases |
| Poor observability | Difficult incident investigation | Standard telemetry and audit requirements |

## 24. Architecture decisions

The following decisions establish the baseline for implementation.

| Decision | Selected approach | Rationale |
|---|---|---|
| Connector contract | Standard asynchronous Python interface | Consistent lifecycle and execution |
| Connector metadata | Versioned YAML manifest | Declarative registration and governance |
| Capability definition | Narrow, versioned operations | Least privilege and explicit behavior |
| Execution | Mandatory Tool Execution Gateway | Central authorization and enforcement |
| Credentials | Credential Broker | Centralized secret lifecycle |
| Validation | JSON Schema or equivalent | Contract enforcement |
| Observability | OpenTelemetry plus audit events | End-to-end traceability |
| Resilience | Bounded retries, deadlines, circuit breakers | Controlled failure behavior |
| Packaging | Versioned, traceable artifacts | Reproducibility and supply-chain integrity |
| MCP | Approved protocol adapter | Controlled external tool access |
| Database access | Read-only by default | Reduced operational risk |

### 24.1 Open architecture decisions

The following require explicit ADRs before their respective production implementation:

1. Connector deployment model: in-process, isolated worker, or dedicated service.
2. Connector packaging and distribution model.
3. Connector signing and runtime verification mechanism.
4. Credential Broker provider and credential exchange protocol.
5. Connector manifest schema versioning and compatibility policy.
6. MCP transport and server trust requirements.
7. Database connector query abstraction and approval model.
8. Event connector delivery guarantees and replay policy.
9. Connector sandboxing requirements for third-party extensions.
10. Connector marketplace and customer-developed connector governance.

These decisions should be made based on deployment requirements, threat analysis, and operational constraints rather than prematurely introducing additional infrastructure.

## 25. Final architecture position

The Agent Harness connector framework must provide one consistent execution and governance model across all enterprise integration types.

The framework must not allow an agent to directly access external credentials, construct unrestricted network requests, or bypass authorization through an alternative connector path.

The Tool Execution Gateway remains the enforcement boundary. The Credential Broker supplies approved credentials. Connectors execute narrowly defined capabilities. Enterprise systems retain their own security controls.

**Final principle:**

> Agents request capabilities. The Harness authorizes operations. Connectors execute approved actions. Enterprise systems remain protected by the client's security boundaries.


