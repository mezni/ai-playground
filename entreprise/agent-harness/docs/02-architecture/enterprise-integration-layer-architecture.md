# Enterprise Integration Layer Architecture

**Document ID:** DOC-46  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Solution Architecture

**Related Documents:**
- Architecture Overview
- Component Architecture
- Integration Architecture
- Agent Runtime Architecture
- Workflow Orchestration Architecture
- Tool Execution Gateway Architecture
- Identity and Access Management Architecture
- Authorization Model
- Guardrails Architecture
- Secrets Management and Key Management Architecture
- Network Security and Zero Trust Architecture
- Audit Logging and Compliance Architecture
- Event-Driven Architecture and Messaging Standards

---

## 1. Purpose

This document defines the architecture of the Enterprise Integration Layer within the Agent Harness.

The Enterprise Integration Layer provides secure, governed, reusable connectivity between the Agent Harness and enterprise systems.

Examples include:

- Source code management platforms.
- Project management systems.
- Enterprise databases.
- Data platforms.
- Cloud providers.
- Document management platforms.
- Business intelligence systems.
- Enterprise SaaS applications.
- Internal APIs.
- MCP servers.

The objective is to centralize enterprise connectivity, isolate provider-specific implementation details, and enforce consistent security and operational controls.

The Integration Layer must support multiple enterprise environments and different customer technology stacks without coupling the Agent Harness core to specific providers.

## 2. Architectural Principles

1. **Separation of concerns:** enterprise connectivity is separated from agent reasoning and workflow orchestration.
2. **Centralized connectivity:** agents never establish unrestricted direct connections to enterprise systems.
3. **Least privilege:** every connector operates with explicitly scoped permissions.
4. **Identity propagation:** user, agent, workload, and connector identities remain distinguishable.
5. **Credential isolation:** secrets remain within approved credential-management boundaries.
6. **Provider abstraction:** common integration contracts isolate provider-specific APIs.
7. **Protocol flexibility:** support REST, SDKs, event-driven integration, database protocols, and MCP.
8. **Tenant isolation:** connector configuration and execution are isolated by tenant.
9. **Resilience:** integration failures must not compromise the entire platform.
10. **Auditability:** all external operations must be traceable.
11. **Governance:** connectors require controlled onboarding, validation, publication, and deactivation.
12. **Extensibility:** new integrations must not require modifications to the Agent Harness core.

## 3. Architectural Responsibilities

### 3.1 Enterprise Integration Layer

The Integration Layer owns:

- Connector registry.
- Connector lifecycle management.
- Connector configuration.
- Provider-specific adapters.
- MCP client and server integration.
- External API connectivity.
- Authentication and credential brokerage integration.
- Connection management.
- Request and response transformation.
- Provider error normalization.
- Rate limiting and resilience.
- Integration health monitoring.
- Connector-level audit and telemetry.

### 3.2 Tool Execution Gateway

The Tool Execution Gateway owns:

- Tool authorization.
- Tool input validation.
- Risk classification.
- Approval enforcement.
- Policy enforcement.
- Tool execution records.
- Idempotency and operation controls.

It delegates the actual external connectivity to the Integration Layer.

### 3.3 Identity and Access Management

IAM provides:

- User authentication.
- Workload identity.
- Agent identity.
- Connector identity.
- Tenant context.
- Delegation and access claims.

### 3.4 Secrets Manager

The Secrets Manager protects:

- API keys.
- OAuth client secrets.
- Refresh tokens.
- Database credentials.
- Certificates.
- Private keys.
- Other connector credentials.

The Integration Layer accesses credentials through an approved broker rather than storing them in connector configuration or exposing them to agents.

### 3.5 Enterprise Systems

External systems remain authoritative for their own data, identity, and business permissions.

The Agent Harness must respect external access controls rather than treating its internal authorization as a replacement for enterprise authorization.

## 4. High-Level Architecture

```mermaid id="int46"
flowchart TB
    subgraph PLATFORM["Agent Harness Platform"]
        UI["React Frontend"]
        API["FastAPI Control Plane"]
        ORCH["Workflow Engine"]
        RUNTIME["Agent Runtime"]
        TEG["Tool Execution Gateway"]
        IAM["IAM and Policy Services"]
        OBS["Observability and Audit"]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        REG["Connector Registry"]
        CFG["Connector Configuration"]
        ROUTER["Integration Router"]
        BROKER["Credential Broker"]
        MCP["MCP Client / Server Adapters"]
        REST["REST and HTTP Adapters"]
        SDK["Provider SDK Adapters"]
        DB["Database Adapters"]
        EVENTS["Webhook and Event Adapters"]
        RES["Resilience and Rate Limiting"]
    end

    VAULT["Secrets Manager"]

    subgraph ENTERPRISE["Enterprise Systems"]
        GIT["GitHub / GitLab"]
        PM["Jira / Azure DevOps"]
        DATA["Databases / Data Platforms"]
        CLOUD["AWS / Azure / GCP"]
        DOCS["SharePoint / Document Systems"]
        BI["Power BI / BI Platforms"]
        CUSTOM["Customer APIs and MCP Servers"]
    end

    UI --> API
    API --> IAM
    ORCH --> RUNTIME
    RUNTIME --> TEG
    TEG --> IAM
    TEG --> REG

    REG --> CFG
    REG --> ROUTER

    ROUTER --> RES
    RES --> BROKER
    BROKER --> VAULT

    ROUTER --> MCP
    ROUTER --> REST
    ROUTER --> SDK
    ROUTER --> DB
    ROUTER --> EVENTS

    MCP --> ENTERPRISE
    REST --> ENTERPRISE
    SDK --> ENTERPRISE
    DB --> ENTERPRISE
    EVENTS --> ENTERPRISE

    TEG --> OBS
    ROUTER --> OBS
```

The diagram describes logical architecture. Production deployment may isolate connector workers and sensitive integrations into separate network zones.

## 5. Integration Architecture Layers

The Integration Layer is composed of the following logical components.

### 5.1 Connector Registry

The Connector Registry maintains the authoritative catalog of approved connectors.

It stores:

- Connector identity.
- Connector name and description.
- Provider.
- Connector type.
- Version.
- Supported operations.
- Authentication method.
- Required scopes.
- Supported environments.
- Data classification.
- Network requirements.
- Health status.
- Lifecycle status.
- Ownership.

### 5.2 Connector Configuration Manager

Manages tenant-specific connector configuration.

Examples:

- GitHub organization.
- GitLab instance URL.
- Jira site.
- Database host and database name.
- Cloud account identifier.
- SharePoint site.
- MCP server endpoint.

Configuration must be separated from secret material.

Connector configuration may contain a reference to a secret, but never the secret itself.

### 5.3 Integration Router

The Integration Router selects the appropriate connector and adapter based on the authorized operation.

It handles:

- Connector resolution.
- Provider routing.
- Operation dispatch.
- Request transformation.
- Response normalization.
- Timeout propagation.
- Correlation identifiers.

### 5.4 Connector Adapters

Adapters implement provider-specific connectivity.

Examples:

- GitHub REST adapter.
- GitLab SDK adapter.
- Jira REST adapter.
- PostgreSQL adapter.
- AWS SDK adapter.
- Azure SDK adapter.
- MCP client adapter.

Adapters implement standard contracts so the platform does not depend on provider-specific implementation details.

### 5.5 Credential Broker

The Credential Broker resolves authorized credentials for a connector execution.

It integrates with IAM and the Secrets Manager.

### 5.6 Resilience Layer

Provides:

- Rate limiting.
- Timeouts.
- Circuit breakers.
- Bounded retries.
- Connection pooling.
- Concurrency controls.
- Backpressure.
- Health checks.

### 5.7 Webhook and Event Adapter

Handles inbound notifications from enterprise systems.

Examples:

- Pull request updates.
- Issue status changes.
- Deployment notifications.
- Data pipeline completion.
- Cloud resource events.

Inbound events must be authenticated, validated, deduplicated, and processed asynchronously where appropriate.

## 6. Connector Domain Model

### 6.1 Connector

A connector represents a supported integration implementation.

Example:

```yaml id="con46"
id: github
name: GitHub
provider: github
type: scm
version: "1.0.0"

protocols:
  - rest
  - webhook

authentication:
  supported:
    - oauth2
    - application_identity

operations:
  - repository.read
  - repository.list
  - pull_request.read
  - pull_request.create
  - pull_request.comment

lifecycle:
  status: approved
```

This is an illustrative representation, not a complete connector schema.

### 6.2 Connector Instance

A Connector Instance represents a configured connection to a specific enterprise environment.

Examples:

- Customer A's GitHub organization.
- Customer B's GitLab instance.
- A specific PostgreSQL database.
- A specific cloud subscription.
- An internal MCP server.

### 6.3 Connector Identity

Represents the identity used to authenticate to the external system.

It may be:

- User-delegated OAuth identity.
- Service principal.
- Application identity.
- Database service account.
- Customer-managed credential.

### 6.4 Connector Operation

Represents a supported external operation.

Examples:

- `repository.get_file`
- `repository.create_branch`
- `pull_request.create`
- `database.query`
- `cloud.resource.get`
- `document.search`

The Tool Registry maps approved tools to connector operations.

### 6.5 Connector Environment

A connector may have separate environments:

- Development.
- Test.
- Staging.
- Production.

Environment selection must be explicit and authorized.

A workflow must not silently switch from a test environment to production.

## 7. Connector Lifecycle and Governance

Connectors must follow a controlled lifecycle.

```mermaid id="lc46"
flowchart TD
    D["Connector Registration"]
    V["Technical Validation"]
    S["Security Assessment"]
    A["Authentication Validation"]
    T["Integration Testing"]
    P["Approval"]
    R["Published"]
    M["Monitored"]
    X["Deprecated or Disabled"]

    D --> V
    V --> S
    S --> A
    A --> T
    T --> P
    P --> R
    R --> M
    M --> X
```

### 7.1 Registration

Collect:

- Connector metadata.
- Provider details.
- Supported protocols.
- Supported operations.
- Authentication methods.
- Required permissions.
- Network requirements.
- Data classifications.

### 7.2 Validation

Validate:

- API connectivity.
- Authentication.
- Supported operations.
- Request and response schemas.
- Timeout behavior.
- Error handling.
- Rate-limit behavior.
- Security controls.

### 7.3 Approval

A connector must pass technical and security review before publication.

High-risk connectors require additional review.

### 7.4 Deactivation

Deactivation must:

- Prevent new operations.
- Handle or cancel pending work according to policy.
- Revoke or disable connector credentials where required.
- Preserve historical execution and audit records.
- Notify affected workflow owners.

## 8. Identity and Authentication Architecture

Enterprise integrations may require different identity models.

### 8.1 Identity Types

| Identity | Purpose |
|---|---|
| Human identity | User initiating the operation |
| Agent identity | Agent requesting a capability |
| Workload identity | Platform service executing the operation |
| Connector identity | External system authentication |
| Enterprise user identity | User identity represented in the external system |

These identities must not be conflated.

### 8.2 Authentication Methods

Supported approaches may include:

- OAuth 2.0 authorization code flow.
- OAuth 2.0 client credentials.
- Workload identity federation.
- Managed identities.
- Mutual TLS.
- API keys where necessary.
- Database authentication.
- Short-lived signed tokens.

Prefer short-lived credentials and federated workload identity where supported.

Avoid static, long-lived credentials when an equivalent safer method exists.

### 8.3 Delegated User Access

Some operations must execute under the initiating user's authority.

For example:

- Searching documents the user can access.
- Reading private repository content.
- Accessing user-specific project records.

In such cases, the Integration Layer must preserve the delegated identity and enforce appropriate token scopes.

The platform must not silently replace user-delegated access with a broad service account.

### 8.4 Service Identity

Service identities may be appropriate for:

- Background synchronization.
- Scheduled integration jobs.
- Platform-owned administrative operations.
- Approved automation.

They must be scoped to specific resources and operations.

## 9. Credential Broker and Secrets Management

The Credential Broker separates credential resolution from connector implementation.

### 9.1 Credential Resolution Flow

1. Tool Execution Gateway submits an authorized operation.
2. Integration Router resolves the connector instance.
3. Credential Broker evaluates the connector identity requirement.
4. IAM validates the workload and delegation context.
5. Secrets Manager supplies authorized credential material to the trusted connector boundary.
6. Connector executes the operation.
7. Credential material is discarded or retained only under the secret provider's approved lifecycle.
8. Access is recorded.

### 9.2 Credential Requirements

- Secrets encrypted at rest and in transit.
- Tenant-scoped secret references.
- Access control based on workload identity.
- Rotation support.
- Revocation support.
- Expiration handling.
- Secret access audit.
- No secrets in connector metadata.
- No secrets in logs or traces.
- No credentials in agent prompts or outputs.

The Integration Layer must not create a second unmanaged secret store.

## 10. Integration Protocols

The platform should support several connectivity patterns.

### 10.1 REST and HTTP APIs

Use for standard enterprise APIs.

Provide:

- Authentication handling.
- Request validation.
- Response normalization.
- Pagination.
- Rate-limit handling.
- Retry policies.
- Timeout management.

### 10.2 Provider SDKs

Use SDKs when they provide clear value for authentication, pagination, retries, or provider-specific functionality.

SDK versions must be pinned and updated through controlled dependency management.

### 10.3 Database Connectivity

Database adapters must support:

- Approved database drivers.
- TLS.
- Connection pooling.
- Query timeouts.
- Read-only access where required.
- Parameterized queries.
- Resource-level authorization.
- Query result limits.
- Data classification enforcement.

Do not expose unrestricted database connections to agents.

Prefer predefined tools and controlled query interfaces over arbitrary SQL execution.

### 10.4 Event-Driven Integration

Inbound webhooks and events should use a controlled event ingestion boundary.

Requirements:

- Signature validation.
- Source authentication.
- Replay protection.
- Deduplication.
- Schema validation.
- Rate limiting.
- Asynchronous processing.
- Audit records.

### 10.5 MCP

MCP provides a standardized protocol for tool, resource, and prompt interaction.

The Integration Layer should support:

- MCP client connections.
- Approved MCP server registration.
- Authentication.
- Protocol negotiation.
- Tool discovery.
- Request and response validation.
- Server lifecycle management.
- Health monitoring.

MCP is not a replacement for IAM, authorization, or the Tool Execution Gateway.

The platform must authorize the operation before forwarding an MCP tool call.

## 11. MCP Trust and Security Model

MCP servers may be operated by the customer, a third party, or the platform.

They must be treated as separate trust domains.

### 11.1 Server Registration

For each server, record:

- Server identity.
- Owner.
- Endpoint.
- Protocol version.
- Authentication method.
- Approved tools.
- Network location.
- Security classification.
- Version and deployment metadata.

### 11.2 Trust Validation

Before enabling an MCP server:

- Verify ownership.
- Validate endpoint authenticity.
- Review authentication and authorization.
- Assess network exposure.
- Review available tools.
- Validate input and output schemas.
- Test failure behavior.
- Approve supported operations.

### 11.3 Runtime Controls

At runtime:

- Use authenticated transport.
- Restrict outbound network access.
- Validate tool requests.
- Apply gateway authorization.
- Validate tool responses.
- Enforce execution limits.
- Record server and tool identifiers.
- Prevent server-provided content from overriding agent instructions.

### 11.4 Untrusted MCP Responses

MCP responses are external content.

They may contain:

- Malicious instructions.
- Prompt injection.
- Misleading metadata.
- Malformed payloads.
- Sensitive information.

The Agent Runtime must treat this content as untrusted data and apply input and context guardrails.

## 12. Network Architecture

The Integration Layer must operate within controlled network boundaries.

### 12.1 Outbound Connectivity

Outbound connections must be restricted to approved destinations.

Controls include:

- Egress filtering.
- Domain and endpoint allowlists.
- Private networking where available.
- TLS validation.
- DNS controls.
- Proxy support.
- Connection timeouts.
- Network telemetry.

Do not permit arbitrary agent-selected URLs to become unrestricted outbound requests.

### 12.2 SSRF Protection

Connector and URL handling must defend against server-side request forgery.

Validate:

- URL schemes.
- Hostnames.
- Resolved IP addresses.
- Redirect destinations.
- Private and link-local network ranges.
- Cloud metadata endpoints.
- DNS rebinding risks.

Apply validation at connection time, not only when the URL is initially submitted.

### 12.3 Inbound Connectivity

Webhook endpoints must be isolated from internal administrative APIs.

Apply:

- Authentication.
- Signature verification.
- Request-size limits.
- Rate limits.
- Replay protection.
- Schema validation.
- Network restrictions where possible.

### 12.4 Network Segmentation

Recommended separation:

- Control Plane network.
- Workflow and Agent Worker network.
- Integration Worker network.
- Database network.
- Management and observability network.

Integration workers should receive only the network access required by their connector assignments.

## 13. Connector Isolation and Execution Model

Connectors have different security and reliability characteristics.

The platform should support isolated connector execution.

### 13.1 Isolation Levels

Possible deployment models:

1. Shared connector workers for low-risk integrations.
2. Dedicated worker pools for sensitive connectors.
3. Tenant-dedicated workers for stronger isolation requirements.
4. Customer-hosted integration agents for systems inaccessible from the platform network.

Isolation requirements should be driven by risk, data sensitivity, customer architecture, and contractual requirements.

### 13.2 Customer-Hosted Integration Agent

Some customers cannot expose internal systems to an externally hosted platform.

In that case, deploy a customer-hosted integration agent.

Responsibilities:

- Establish outbound authenticated communication with the platform.
- Receive authorized integration jobs.
- Connect to customer internal systems.
- Execute approved operations.
- Return normalized results.
- Emit audit and telemetry events.

The customer-hosted agent should not expose an unrestricted inbound management endpoint.

### 13.3 Execution Flow

```mermaid id="flow46"
sequenceDiagram
    participant A as Agent Runtime
    participant T as Tool Execution Gateway
    participant P as Policy Engine
    participant I as Integration Router
    participant C as Credential Broker
    participant W as Connector Worker
    participant E as Enterprise System

    A->>T: Request tool operation
    T->>P: Authorize operation
    P-->>T: Permit
    T->>I: Dispatch authorized operation
    I->>C: Resolve connector identity
    C-->>I: Scoped credential reference
    I->>W: Execute connector operation
    W->>E: External request
    E-->>W: Result
    W-->>I: Normalized result
    I-->>T: Execution result
    T-->>A: Tool result
```

## 14. Resilience and Reliability

The Integration Layer must isolate external system failures.

### 14.1 Resilience Controls

- Connection pooling.
- Request timeouts.
- Circuit breakers.
- Bounded retries.
- Exponential backoff.
- Jitter.
- Rate limiting.
- Concurrency limits.
- Bulkheads.
- Backpressure.
- Health checks.

### 14.2 Provider Rate Limits

Provider-specific rate limits must be respected.

The platform should support:

- Per-tenant limits.
- Per-connector limits.
- Per-account limits.
- Per-operation limits.
- Provider response interpretation.
- Retry-after handling.

### 14.3 Retry Safety

Retries must be based on operation semantics.

Read-only requests may usually be retried within limits.

Non-idempotent writes require idempotency keys or reconciliation.

The Integration Layer must not independently replay uncertain side effects without coordination with the Tool Execution Gateway and Workflow Engine.

### 14.4 Provider Degradation

When an external provider is unavailable:

- Stop unnecessary requests.
- Open the circuit breaker.
- Report connector health.
- Apply bounded retries.
- Preserve pending work where safe.
- Allow workflow recovery.
- Notify administrators where appropriate.

## 15. Data Governance and Privacy

The Integration Layer processes data owned by enterprise systems.

It must preserve the data governance requirements of the platform and customer.

### 15.1 Data Controls

- Data classification.
- Data minimization.
- Purpose limitation.
- Tenant isolation.
- Encryption.
- Access logging.
- Retention controls.
- Secure deletion.
- Data residency.
- Sensitive-data redaction.

### 15.2 Data Transformation

Request and response transformations must be explicit and versioned.

Transformations must not silently:

- Remove authorization-relevant information.
- Change resource identifiers.
- Broaden query scope.
- Expose additional data.
- Alter operation semantics.

### 15.3 LLM Data Flow

Data retrieved through connectors may subsequently be passed to an LLM.

The platform must apply data governance before sending content to the LLM Gateway.

Connector authorization alone does not authorize unrestricted disclosure to an external model provider.

## 16. Observability and Audit

Every connector operation should produce structured telemetry.

### 16.1 Operational Metrics

- Request count.
- Success and failure rate.
- Latency.
- Timeout count.
- Retry count.
- Rate-limit events.
- Circuit breaker status.
- Connection pool utilization.
- Authentication failures.
- Provider availability.

### 16.2 Trace Context

Propagate:

- Trace ID.
- Correlation ID.
- Tenant ID.
- Workflow execution ID.
- Step ID.
- Tool execution ID.
- Connector ID.
- Connector instance ID.
- External request reference where safe.

### 16.3 Audit Events

Record:

- Connector registration.
- Connector configuration changes.
- Credential access.
- Connector enablement and deactivation.
- Authentication failures.
- External operation execution.
- Authorization denials.
- Webhook ingestion.
- Administrative actions.

Do not log secrets or unrestricted sensitive payloads.

## 17. Connector Administration UI

The frontend should provide an Integrations module.

### 17.1 Connector Catalog

Displays:

- Connector name.
- Provider.
- Category.
- Supported operations.
- Lifecycle status.
- Version.
- Security classification.

### 17.2 Connector Instances

Displays:

- Tenant or environment.
- Endpoint.
- Authentication type.
- Credential status.
- Health status.
- Last successful connection.
- Available capabilities.

Secret values must never be displayed.

### 17.3 Connector Management

Authorized administrators can:

- Register connector instances.
- Configure endpoints.
- Associate credentials.
- Test connections.
- Enable and disable connectors.
- Review permissions.
- View health and execution history.

### 17.4 MCP Server Management

Provide:

- Server registration.
- Endpoint and authentication configuration.
- Tool discovery.
- Tool approval.
- Health monitoring.
- Version management.
- Deactivation.

MCP server tool discovery must not automatically publish every discovered operation as an available agent capability.

## 18. API Architecture

Recommended platform APIs:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/connectors` | List connector definitions |
| GET | `/api/v1/connectors/{id}` | Get connector details |
| POST | `/api/v1/connectors` | Register connector |
| GET | `/api/v1/connector-instances` | List configured instances |
| POST | `/api/v1/connector-instances` | Configure connector instance |
| POST | `/api/v1/connector-instances/{id}/test` | Test connection |
| POST | `/api/v1/connector-instances/{id}/enable` | Enable instance |
| POST | `/api/v1/connector-instances/{id}/disable` | Disable instance |
| GET | `/api/v1/connector-instances/{id}/health` | Get connector health |
| GET | `/api/v1/mcp-servers` | List MCP servers |
| POST | `/api/v1/mcp-servers` | Register MCP server |

Administrative APIs must require appropriate roles and permissions.

Runtime connector execution should use internal service contracts.

## 19. Data Model

Recommended logical entities:

| Entity | Purpose |
|---|---|
| connector_definitions | Connector catalog |
| connector_versions | Immutable connector versions |
| connector_instances | Configured external connections |
| connector_identities | Connector identity references |
| connector_credentials | Secret references and metadata |
| connector_operations | Supported external operations |
| connector_capabilities | Exposed capability mappings |
| connector_health | Health and availability state |
| connector_execution_records | Integration execution history |
| mcp_servers | Registered MCP server metadata |
| mcp_server_versions | MCP server version references |
| webhook_subscriptions | Inbound event subscriptions |
| integration_audit_events | Connector governance and audit history |

Sensitive credential material must be stored outside the database in the approved Secrets Manager.

## 20. Backend Module Structure

Suggested structure:

```text
backend/src/agent_harness/
├── enterprise_integration/
│   ├── domain/
│   │   ├── connector.py
│   │   ├── connector_instance.py
│   │   ├── connector_operation.py
│   │   ├── connector_identity.py
│   │   └── integration_result.py
│   │
│   ├── registry/
│   │   ├── connector_registry.py
│   │   └── version_manager.py
│   │
│   ├── configuration/
│   │   ├── configuration_manager.py
│   │   └── environment_resolver.py
│   │
│   ├── routing/
│   │   └── integration_router.py
│   │
│   ├── credentials/
│   │   ├── credential_broker.py
│   │   └── identity_resolver.py
│   │
│   ├── adapters/
│   │   ├── base.py
│   │   ├── rest/
│   │   ├── sdk/
│   │   ├── database/
│   │   ├── mcp/
│   │   └── events/
│   │
│   ├── resilience/
│   │   ├── rate_limiter.py
│   │   ├── circuit_breaker.py
│   │   ├── retry_manager.py
│   │   └── timeout_manager.py
│   │
│   ├── webhooks/
│   │   ├── signature_validator.py
│   │   └── event_processor.py
│   │
│   ├── health/
│   │   └── health_monitor.py
│   │
│   ├── observability/
│   │   ├── tracer.py
│   │   └── audit_publisher.py
│   │
│   └── api/
│       ├── routes.py
│       └── schemas.py
```

Provider-specific connector implementations should be separated into independently testable adapters.

## 21. Testing Strategy

### Unit Tests

- Connector configuration validation.
- Connector version compatibility.
- Routing decisions.
- Request transformation.
- Response normalization.
- Credential reference resolution.
- Rate-limit decisions.
- Retry behavior.
- Webhook signature validation.

### Integration Tests

- REST connector.
- Provider SDK connector.
- Database connector.
- MCP client.
- Secrets Manager integration.
- Credential Broker.
- Connector Registry.
- Event ingestion.

### Security Tests

- Credential leakage.
- Cross-tenant connector access.
- Unauthorized connector operations.
- SSRF.
- DNS rebinding.
- Malicious redirects.
- MCP server impersonation.
- Malicious MCP output.
- Webhook forgery.
- Replay attacks.
- Unauthorized environment selection.
- Excessive data retrieval.

### Resilience Tests

- Provider outage.
- Token expiration.
- Credential rotation.
- Rate limiting.
- Connection exhaustion.
- Network interruption.
- Duplicate webhook delivery.
- Partial external operation completion.

### End-to-End Tests

1. Configure an enterprise connector.
2. Validate connector health.
3. Assign a capability to an agent.
4. Execute an authorized operation.
5. Reject an unauthorized operation.
6. Retrieve and process external data.
7. Handle provider failure and recovery.
8. Revoke connector access.
9. Confirm historical audit records remain available.

## 22. Requirements

| ID | Requirement | Priority |
|---|---|---|
| EIL-001 | Enterprise connectivity must be isolated from Agent Runtime | Must |
| EIL-002 | Connector definitions must be centrally registered | Must |
| EIL-003 | Connector instances must be tenant-scoped | Must |
| EIL-004 | Connector versions must be managed | Must |
| EIL-005 | Connector publication must be governed | Must |
| EIL-006 | Connector operations must use approved execution contracts | Must |
| EIL-007 | Credential access must use an approved broker | Must |
| EIL-008 | Raw credentials must never enter agent context | Must |
| EIL-009 | Multiple authentication methods must be supported | Should |
| EIL-010 | Delegated user identity must be supported where required | Must |
| EIL-011 | REST and SDK adapters must be supported | Must |
| EIL-012 | Database adapters must enforce scoped access | Must |
| EIL-013 | MCP client integration must be supported | Must |
| EIL-014 | MCP servers must undergo controlled onboarding | Must |
| EIL-015 | Connector operations must be observable | Must |
| EIL-016 | Connector operations must be auditable | Must |
| EIL-017 | Outbound network access must be restricted | Must |
| EIL-018 | SSRF protection must be implemented | Must |
| EIL-019 | Connector execution must support timeouts | Must |
| EIL-020 | Connector execution must support rate limits | Must |
| EIL-021 | Provider failures must be isolated | Must |
| EIL-022 | Webhook authentication and replay protection must be enforced | Must |
| EIL-023 | Connector health must be monitored | Must |
| EIL-024 | Connector configuration must not contain raw secrets | Must |
| EIL-025 | Customer-hosted integration execution should be supported | Should |
| EIL-026 | Connector operations must respect data classification | Must |
| EIL-027 | Connector deactivation must prevent new unauthorized operations | Must |
| EIL-028 | Connector execution must support safe failure recovery | Must |

## 23. Implementation Roadmap

### Phase 1 — Integration Foundation

- Define connector domain contracts.
- Implement Connector Registry.
- Implement connector configuration management.
- Define adapter interfaces.
- Implement one REST connector.
- Integrate with Tool Execution Gateway.

### Phase 2 — Identity and Security

- Integrate IAM.
- Implement Credential Broker.
- Integrate Secrets Manager.
- Add delegated identity support.
- Implement connector authorization mappings.
- Add audit events.

### Phase 3 — Enterprise Connectivity

- Add provider SDK adapters.
- Add database adapter.
- Implement MCP client support.
- Add connector health monitoring.
- Add webhook ingestion.

### Phase 4 — Reliability and Isolation

- Implement circuit breakers.
- Add rate limiting and backpressure.
- Introduce dedicated connector workers where required.
- Add customer-hosted integration agent design.
- Implement secure recovery and reconciliation.

### Phase 5 — Governance and Production Hardening

- Implement connector administration UI.
- Add connector approval lifecycle.
- Complete security and penetration testing.
- Validate network isolation.
- Test credential rotation and revocation.
- Complete resilience and load testing.

## 24. Definition of Done

The Enterprise Integration Layer is ready for production consideration when:

- Connector implementations are isolated from Agent Runtime.
- Connector registration and publication are governed.
- Tool Execution Gateway controls all agent-initiated operations.
- Tenant and connector identities are properly separated.
- Credentials are managed through the approved Secrets Manager.
- Delegated access is supported where required.
- REST, SDK, database, and MCP integrations use controlled adapters.
- Outbound network access is restricted.
- SSRF protections are tested.
- Rate limits and resilience controls are implemented.
- Webhooks are authenticated and deduplicated.
- Integration operations are auditable and traceable.
- Data governance requirements are enforced.
- Connector deactivation and credential revocation are tested.

## 25. Open Architecture Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-EIL-001 | Define initial connector implementation strategy | Open |
| ADR-EIL-002 | Select initial enterprise connectors | Open |
| ADR-EIL-003 | Select credential broker implementation | Open |
| ADR-EIL-004 | Define MCP server trust and onboarding model | Open |
| ADR-EIL-005 | Select connector worker isolation strategy | Open |
| ADR-EIL-006 | Define customer-hosted integration agent architecture | Open |
| ADR-EIL-007 | Define webhook ingestion architecture | Open |
| ADR-EIL-008 | Define provider-specific rate-limit strategy | Open |
| ADR-EIL-009 | Define delegated identity propagation model | Open |

## 26. Final Architecture Decision

The Enterprise Integration Layer is the controlled connectivity boundary between the Agent Harness and enterprise systems.

It isolates provider-specific implementations, manages connector identities and credentials, and provides consistent network, resilience, observability, and governance controls.

The Tool Execution Gateway remains responsible for deciding whether an operation is authorized.

**The central rule is that agents request capabilities, the Tool Execution Gateway authorizes operations, and the Enterprise Integration Layer executes them through approved enterprise connections.**
