# Agent Tool & Capability Catalog Architecture

**Document ID:** DOC-60  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for managing tools and capabilities across the Agent Harness platform.

Agents need controlled access to enterprise operations such as:

- Reading source code.
- Creating pull requests.
- Querying databases.
- Creating Jira issues.
- Retrieving documents.
- Running approved tests.
- Accessing cloud resources.
- Publishing reports.
- Triggering business workflows.

These operations must not be exposed to agents as unrestricted APIs or direct connections.

The platform therefore requires a centralized catalog that describes available capabilities and their executable tools, while a separate execution gateway enforces authorization and controls execution.

The objectives are to:

1. Centralize tool and capability registration.
2. Provide discoverability for agents and workflow designers.
3. Standardize tool contracts and schemas.
4. Associate tools with connectors and operations.
5. Apply risk classification and governance.
6. Support immutable tool versions.
7. Integrate with MCP and native adapters.
8. Enforce authorization independently of agent instructions.
9. Maintain complete execution traceability.
10. Support enterprise-wide tool reuse.

## 2. Core Concepts

### 2.1 Capability

A capability represents an action or function that the platform can provide.

Examples:

- `repository.read`
- `repository.write`
- `pull_request.create`
- `pull_request.comment`
- `database.query`
- `document.search`
- `cloud.resource.inspect`
- `report.generate`

Capabilities describe what an agent needs to accomplish, independently of the underlying implementation.

### 2.2 Tool

A tool is a concrete executable operation.

Examples:

- `github.get_file`
- `github.create_pull_request`
- `jira.create_issue`
- `postgres.execute_readonly_query`
- `sharepoint.search_documents`

A tool exposes a defined input contract and output contract.

### 2.3 Connector

A connector manages communication with an external system.

Examples:

- GitHub connector.
- GitLab connector.
- Jira connector.
- PostgreSQL connector.
- SharePoint connector.
- AWS connector.

A connector may expose multiple tools.

### 2.4 Tool Execution Gateway

The Tool Execution Gateway is the mandatory execution boundary.

It performs:

- Identity validation.
- Authorization.
- Input validation.
- Risk assessment.
- Approval enforcement.
- Rate limiting.
- Credential retrieval.
- Execution dispatch.
- Output validation.
- Audit and telemetry.

### 2.5 Relationship

```mermaid
flowchart TB
    CAP["Capability<br/>repository.read"]
    TOOL["Tool<br/>github.get_file"]
    CONN["Connector<br/>GitHub"]
    INSTANCE["Connector Instance<br/>Organization Repository"]
    EXEC["Tool Execution Gateway"]
    SYSTEM["Enterprise System<br/>GitHub API"]

    CAP --> TOOL
    TOOL --> CONN
    CONN --> INSTANCE
    EXEC --> TOOL
    EXEC --> CONN
    CONN --> SYSTEM
```

A capability may be implemented by several tools, and a connector may expose several tools.

## 3. Architectural Principles

| Principle | Description |
|---|---|
| Centralized catalog | Maintain authoritative tool and capability metadata. |
| Standard contracts | Every tool has a validated input and output schema. |
| Least privilege | Tools expose the smallest useful operation. |
| Default deny | No tool executes without explicit authorization. |
| Gateway enforcement | All tool execution passes through the Tool Execution Gateway. |
| Immutable versions | Published tool contracts cannot change in place. |
| Connector abstraction | Agents do not depend directly on vendor APIs. |
| Framework independence | Catalog contracts are independent of agent frameworks. |
| Tenant isolation | Tool availability and connector instances are tenant-scoped. |
| Full traceability | Every invocation is attributable and auditable. |

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph AGENTS["Agent Consumers"]
        RUNTIME["Agent Runtime"]
        DESIGNER["Workflow Designer"]
        ADMIN["Platform Administrator"]
    end

    subgraph CATALOG["Tool and Capability Catalog"]
        API["Catalog API"]
        CAP["Capability Registry"]
        TOOL["Tool Registry"]
        SCHEMA["Contract Registry"]
        DISCOVERY["Discovery Service"]
        VALIDATOR["Validation Service"]
    end

    subgraph GOVERNANCE["Governance"]
        IAM["IAM"]
        POLICY["Policy Engine"]
        RISK["Risk Classification"]
    end

    subgraph EXECUTION["Execution Boundary"]
        GATEWAY["Tool Execution Gateway"]
        CREDENTIALS["Credential Broker"]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        CONNECTORS["Connector Registry"]
        MCP["MCP Client / Server"]
        ADAPTERS["Protocol Adapters"]
    end

    SYSTEMS["Enterprise Systems"]

    RUNTIME --> DISCOVERY
    DESIGNER --> API
    ADMIN --> API

    API --> CAP
    API --> TOOL
    API --> SCHEMA
    TOOL --> VALIDATOR
    CAP --> DISCOVERY
    TOOL --> DISCOVERY

    RUNTIME --> GATEWAY
    GATEWAY --> IAM
    GATEWAY --> POLICY
    GATEWAY --> RISK
    GATEWAY --> CREDENTIALS

    GATEWAY --> CONNECTORS
    CONNECTORS --> MCP
    CONNECTORS --> ADAPTERS
    MCP --> SYSTEMS
    ADAPTERS --> SYSTEMS
```

## 5. Catalog Domain Model

The catalog should maintain separate entities for capabilities, tools, connectors, and connector instances.

### 5.1 Capability Definition

A capability describes a reusable action.

Suggested fields:

- Capability ID.
- Name.
- Description.
- Domain.
- Category.
- Risk classification.
- Input requirements.
- Output expectations.
- Related capabilities.
- Owner.
- Lifecycle status.

Example:

```yaml
id: repository.read
name: Read Repository Content
description: Read files and metadata from an authorized repository.

domain: software-engineering
category: repository-management
risk: low

requirements:
  - repository_access
  - read_permission
```

### 5.2 Tool Definition

A tool defines an executable operation.

Suggested fields:

- Tool ID.
- Name.
- Description.
- Version.
- Capability IDs.
- Connector type.
- Operation identifier.
- Input schema.
- Output schema.
- Risk classification.
- Required permissions.
- Execution limits.
- Idempotency behavior.
- Timeout.
- Lifecycle status.

Example:

```yaml
id: github.get_file
name: Get Repository File
version: "1.0.0"

capabilities:
  - repository.read

connector:
  type: github
  operation: get_file

input_schema:
  type: object
  required:
    - repository
    - path
  properties:
    repository:
      type: string
    path:
      type: string

output_schema:
  type: object

risk:
  level: low

execution:
  timeout_seconds: 30
  idempotent: true
```

This definition describes the operation; it does not contain credentials or grant access.

### 5.3 Connector Definition

Describes the integration implementation.

Fields:

- Connector ID.
- Name.
- Provider.
- Protocol.
- Adapter type.
- Supported authentication methods.
- Supported operations.
- Version.
- Lifecycle status.

### 5.4 Connector Instance

Represents a configured connection to a particular enterprise resource.

Examples:

- A GitHub organization.
- A GitLab group.
- A Jira site.
- A PostgreSQL database.
- An AWS account.

A connector instance includes configuration references and identity mappings, but secrets remain in the approved secrets manager.

## 6. Capability Taxonomy

The platform should organize capabilities by business domain.

Initial taxonomy:

| Domain | Example Capabilities |
|---|---|
| Software Engineering | Repository read, branch creation, pull request creation |
| Project Management | Issue search, issue creation, task updates |
| Data Engineering | Dataset discovery, pipeline execution, data quality checks |
| Business Intelligence | Dataset query, dashboard retrieval, report generation |
| Cloud Operations | Resource inspection, deployment status, infrastructure analysis |
| Security | Vulnerability analysis, security posture inspection |
| Architecture | Architecture document retrieval, diagram generation, compliance assessment |
| Knowledge Management | Document search, metadata retrieval, knowledge ingestion |
| Administration | Configuration inspection, user lookup, controlled administrative actions |

Capability identifiers should be stable, namespaced, and independent of specific vendors.

For example, `repository.read` should not be tied exclusively to GitHub.

## 7. Tool Registration Lifecycle

Tools must follow a controlled registration and publication process.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Draft: Validation failed
    Validating --> Validated: Validation passed
    Validated --> Published: Approval
    Published --> Deprecated: Replacement available
    Published --> Suspended: Security issue
    Suspended --> Published: Reinstated
    Deprecated --> Archived
    Suspended --> Archived
    Archived --> [*]
```

Lifecycle states:

- Draft.
- Validating.
- Validated.
- Published.
- Deprecated.
- Suspended.
- Archived.

A tool in draft or validating state must not be available for production execution.

A suspended tool must be blocked from new invocations.

## 8. Tool Contract Standards

Every published tool must define a complete contract.

### 8.1 Input Contract

Use JSON Schema or an equivalent versioned schema standard.

Requirements:

- Required fields.
- Optional fields.
- Types and formats.
- Maximum lengths.
- Numeric boundaries.
- Enumerated values.
- Nested object constraints.
- Additional-property restrictions where appropriate.

Input validation must occur before dispatch.

### 8.2 Output Contract

Tool results must have a predictable structure.

Suggested common envelope:

```json
{
  "tool_id": "github.get_file",
  "tool_version": "1.0.0",
  "status": "success",
  "data": {},
  "metadata": {
    "request_id": "request-id",
    "duration_ms": 120
  }
}
```

Errors must use standardized error categories.

### 8.3 Semantic Validation

Schema validation is not sufficient.

Examples:

- A repository must belong to the authorized organization.
- A requested branch must be permitted.
- A database query must comply with the operation's read-only restriction.
- A deployment target must be in an approved environment.

Semantic validation belongs in the execution boundary and connector implementation, not only in the catalog.

## 9. Tool Risk Classification

Every tool must have an assigned risk classification.

| Risk | Description | Example | Typical Control |
|---|---|---|---|
| Low | Read-only, limited impact | Read repository file | Authorization and audit |
| Medium | Reversible modification | Add pull request comment | Authorization, validation, limits |
| High | Significant business impact | Update production configuration | Approval and strict policy |
| Critical | Irreversible or highly privileged operation | Delete critical resources | Strong approval or prohibited |

Risk classification is metadata used by the Policy Engine. It does not replace authorization.

Risk may also depend on the target resource and execution context. A read operation on highly sensitive data may require stronger controls than an ordinary low-risk classification suggests.

## 10. Permission Mapping

The catalog should distinguish:

- Capability declaration.
- Tool availability.
- Agent authorization.
- User authorization.
- Connector authorization.
- Resource-level authorization.

An agent definition may declare:

```yaml
capabilities:
  - repository.read
```

The declaration expresses a requirement.

It does not grant access.

The Policy Engine evaluates each invocation using:

- Tenant.
- User identity.
- Agent identity.
- Workflow identity.
- Workload identity.
- Connector identity.
- Resource.
- Operation.
- Environment.
- Risk level.
- Approval state.

The effective permission is determined by the platform's authorization model.

## 11. Tool Discovery

Agents and workflow designers need different discovery experiences.

### 11.1 Agent Runtime Discovery

The runtime should receive only tools that are:

- Published.
- Compatible with the runtime.
- Available in the tenant.
- Allowed by agent configuration.
- Eligible under platform policy.

The returned tool descriptions are proposals for model interaction, not authorization tokens.

The gateway must re-evaluate authorization at execution time.

### 11.2 Workflow Designer Discovery

The designer should support:

- Search by name.
- Search by capability.
- Filter by domain.
- Filter by connector.
- Filter by risk.
- View tool schemas.
- View compatibility.
- View required permissions.

### 11.3 Discovery Results

A discovery response should include:

- Tool ID and version.
- Description.
- Capabilities.
- Input schema.
- Output schema.
- Risk level.
- Availability.
- Connector type.

It must not expose credentials, secret references, or internal privileged configuration.

## 12. Tool Execution Flow

All execution requests must pass through the Tool Execution Gateway.

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant C as Tool Catalog
    participant G as Tool Execution Gateway
    participant I as IAM
    participant P as Policy Engine
    participant H as Human Approver
    participant B as Credential Broker
    participant E as Integration Layer
    participant S as Enterprise System
    participant O as Observability

    A->>C: Discover available tool contracts
    C-->>A: Authorized discovery metadata

    A->>G: Request tool invocation
    G->>G: Validate tool and version
    G->>I: Resolve execution identities
    I-->>G: Trusted identity context

    G->>G: Validate input schema
    G->>P: Evaluate operation authorization
    P-->>G: Decision and obligations

    alt Approval required
        G->>H: Request approval
        H-->>G: Approval decision
        G->>P: Revalidate approval and authorization
        P-->>G: Final decision
    end

    G->>B: Request scoped credentials
    B-->>G: Credential handle
    G->>E: Dispatch authorized operation
    E->>S: Execute external request
    S-->>E: Result
    E-->>G: Connector response
    G->>G: Validate output
    G->>O: Record execution and audit
    G-->>A: Structured result
```

The model's tool request is an untrusted proposal. It must never be executed directly.

## 13. MCP Integration

MCP may be used to expose or consume tools.

The catalog must remain independent of MCP.

### 13.1 MCP Tool Registration

The platform may discover tools from an approved MCP server.

Registration must capture:

- MCP server identity.
- Server owner.
- Server endpoint or deployment reference.
- Authentication configuration.
- Tool name.
- Input schema.
- Output contract where available.
- Server version.
- Trust classification.
- Approved capabilities.

### 13.2 MCP Security

MCP is a protocol, not an authorization boundary.

The platform must:

- Register only approved servers.
- Validate discovered tool schemas.
- Enforce tenant isolation.
- Restrict network access.
- Prevent arbitrary server discovery.
- Apply gateway authorization.
- Treat MCP responses as untrusted content.
- Record server and tool versions.
- Revalidate access for every invocation.

### 13.3 MCP Version Drift

If a server changes its tool schema, the platform must detect the change.

The change should trigger validation and, where necessary, a new published tool version.

It must not silently modify an existing published contract.

## 14. Versioning and Compatibility

Published tool versions must be immutable.

A tool version should capture:

- Tool ID.
- Version.
- Input schema checksum.
- Output schema checksum.
- Connector operation version.
- Risk classification.
- Required capabilities.
- Publication metadata.

### 14.1 Compatibility Rules

Potential changes:

| Change | Compatibility |
|---|---|
| Add optional input field | Usually backward-compatible |
| Add required input field | Breaking |
| Remove input field | Potentially breaking |
| Change input type | Breaking |
| Remove output field | Potentially breaking |
| Change operation side effects | Requires explicit review |
| Increase risk classification | Requires governance review |
| Reduce authorization requirements | Security review required |

Compatibility must be validated rather than assumed from version numbers.

### 14.2 Version Pinning

Agent and workflow definitions should reference explicit tool versions for reproducible execution.

A version range may be allowed only where the platform resolves and records the exact version before execution.

Running executions must not silently switch tool versions.

## 15. Connector and Tool Separation

The catalog must not become a connector runtime.

Responsibilities:

| Component | Responsibility |
|---|---|
| Capability Catalog | Describes reusable business and technical capabilities |
| Tool Registry | Defines executable tool contracts and versions |
| Connector Registry | Defines integration implementations |
| Connector Instance | Stores tenant-specific connection configuration |
| Tool Execution Gateway | Enforces authorization and execution controls |
| Integration Layer | Communicates with external systems |

This separation enables a single capability to be implemented using different providers.

For example:

`repository.read` could be implemented through GitHub or GitLab without changing the agent's business-level capability requirement.

## 16. Tool Execution Governance

Every invocation should be governed by:

- Authorization.
- Input validation.
- Risk classification.
- Rate limits.
- Timeouts.
- Resource quotas.
- Idempotency.
- Approval requirements.
- Output validation.
- Audit logging.

### 16.1 Idempotency

Each operation must declare its idempotency behavior.

For non-idempotent operations, the gateway should support idempotency keys or explicit reconciliation mechanisms.

Retries must not create duplicate external side effects.

### 16.2 Cancellation

Cancellation should be supported where the underlying connector allows it.

A cancellation request does not guarantee that an already submitted external operation was reversed.

The gateway must report the actual operation state and support reconciliation.

### 16.3 Output Handling

Tool output must be:

- Schema-validated.
- Classified.
- Redacted where necessary.
- Limited in size.
- Attributed to its source.
- Treated as untrusted data by the agent runtime.

## 17. Frontend Architecture

The frontend should provide a Tool and Capability Management module.

### 17.1 Capability Catalog

Display:

- Capability name.
- Description.
- Domain.
- Category.
- Risk classification.
- Available implementations.
- Owner.

### 17.2 Tool Catalog

Display:

- Tool name.
- Version.
- Description.
- Connector.
- Capabilities.
- Risk level.
- Lifecycle status.
- Tenant availability.

### 17.3 Tool Details

Include:

- Input schema.
- Output schema.
- Required permissions.
- Risk classification.
- Connector implementation.
- Version history.
- Compatibility information.
- Usage statistics.
- Evaluation results.

### 17.4 Tool Management

Authorized administrators should be able to:

- Register a tool.
- Edit a draft.
- Validate a tool.
- Publish a version.
- Deprecate a version.
- Suspend a tool.
- Review execution history.

### 17.5 Workflow Designer Integration

Workflow designers should be able to discover compatible tools and inspect their contracts.

Tool selection in a workflow must not bypass backend authorization or publication checks.

## 18. APIs

Suggested endpoints:

```http
GET    /api/v1/capabilities
POST   /api/v1/capabilities
GET    /api/v1/capabilities/{capability_id}

GET    /api/v1/tools
POST   /api/v1/tools
GET    /api/v1/tools/{tool_id}
PATCH  /api/v1/tools/{tool_id}

GET    /api/v1/tools/{tool_id}/versions
GET    /api/v1/tools/{tool_id}/versions/{version}

PUT    /api/v1/tools/{tool_id}/draft
POST   /api/v1/tools/{tool_id}/validate
POST   /api/v1/tools/{tool_id}/publish
POST   /api/v1/tools/{tool_id}/deprecate
POST   /api/v1/tools/{tool_id}/suspend

GET    /api/v1/tool-catalog/search
GET    /api/v1/tool-catalog/discover
GET    /api/v1/tool-catalog/by-capability/{capability_id}
```

Execution APIs remain owned by the Tool Execution Gateway and must not be implemented as an unrestricted catalog endpoint.

## 19. Data Model

### Capability

- Capability ID.
- Name.
- Description.
- Domain.
- Category.
- Risk classification.
- Owner.
- Lifecycle status.

### Tool

- Tool ID.
- Name.
- Description.
- Owner.
- Connector ID.
- Lifecycle status.

### Tool Version

- Tool version ID.
- Tool ID.
- Version.
- Input schema.
- Output schema.
- Contract checksum.
- Risk classification.
- Published timestamp.

### Tool Capability Mapping

- Tool version ID.
- Capability ID.
- Mapping type.

### Tool Dependency

- Tool version ID.
- Connector ID.
- Connector version.
- Required operation.

### Tool Availability

- Tool version ID.
- Tenant ID.
- Environment.
- Availability status.

### Tool Lifecycle Event

- Event ID.
- Tool ID.
- Version.
- Previous state.
- New state.
- Actor.
- Reason.
- Timestamp.

### Tool Invocation Reference

Execution metadata should reference:

- Tool ID.
- Tool version.
- Execution ID.
- Agent ID.
- Tenant ID.
- Connector instance.
- Operation result.
- Trace ID.

Detailed invocation records belong to the execution and audit domains, not the catalog itself.

## 20. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── tool_catalog/
    ├── domain/
    │   ├── capability.py
    │   ├── tool.py
    │   ├── tool_version.py
    │   ├── tool_contract.py
    │   └── risk_classification.py
    ├── capabilities/
    │   ├── capability_service.py
    │   └── capability_registry.py
    ├── tools/
    │   ├── tool_service.py
    │   └── tool_registry.py
    ├── contracts/
    │   ├── schema_registry.py
    │   └── compatibility_validator.py
    ├── discovery/
    │   ├── discovery_service.py
    │   └── capability_matcher.py
    ├── validation/
    │   ├── definition_validator.py
    │   └── security_validator.py
    ├── versioning/
    │   └── version_manager.py
    └── api/
        └── routes.py
```

The Tool Execution Gateway and Enterprise Integration Layer remain separate modules.

## 21. Observability and Audit

The catalog should emit events such as:

- capability.registered
- capability.updated
- tool.registered
- tool.validated
- tool.published
- tool.deprecated
- tool.suspended
- tool.schema_changed

Every execution should be traceable through:

- Tenant ID.
- User identity.
- Agent identity.
- Workflow ID.
- Execution ID.
- Tool ID and version.
- Connector instance.
- Authorization decision.
- Approval reference.
- Trace ID.
- Outcome.

Sensitive input and output data must follow the platform's data classification and retention policies.

## 22. Testing Strategy

### Unit Tests

- Capability registration.
- Tool contract parsing.
- Schema validation.
- Version compatibility.
- Risk classification.
- Lifecycle transitions.

### Integration Tests

- Catalog APIs.
- Tool discovery.
- Connector mapping.
- MCP registration.
- Tenant-specific availability.
- Publication and deprecation.

### Security Tests

- Unauthorized tool discovery.
- Unauthorized invocation.
- Cross-tenant access.
- Tool schema manipulation.
- Capability privilege escalation.
- MCP server impersonation.
- Credential exposure.
- Suspended tool execution.

### End-to-End Tests

1. Register a capability.
2. Register a tool implementing the capability.
3. Validate its input and output schemas.
4. Associate an approved connector.
5. Publish the tool.
6. Discover it through the catalog.
7. Add it to an agent definition.
8. Verify the agent has no implicit permission.
9. Execute an authorized invocation.
10. Verify unauthorized invocation is rejected.
11. Publish a new tool version.
12. Verify existing executions retain their original version.

## 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| TCC-001 | Maintain a centralized capability catalog. | Must |
| TCC-002 | Maintain a centralized tool registry. | Must |
| TCC-003 | Support capability-to-tool mapping. | Must |
| TCC-004 | Support tool registration and ownership. | Must |
| TCC-005 | Require input and output schemas. | Must |
| TCC-006 | Validate tool definitions before publication. | Must |
| TCC-007 | Support immutable tool versions. | Must |
| TCC-008 | Support tool lifecycle management. | Must |
| TCC-009 | Support risk classification. | Must |
| TCC-010 | Support permission metadata. | Must |
| TCC-011 | Support capability-based discovery. | Must |
| TCC-012 | Support tenant-aware availability. | Must |
| TCC-013 | Integrate with the Tool Execution Gateway. | Must |
| TCC-014 | Integrate with the Enterprise Integration Layer. | Must |
| TCC-015 | Support MCP tool registration. | Should |
| TCC-016 | Detect tool contract changes. | Must |
| TCC-017 | Validate dependency compatibility. | Must |
| TCC-018 | Support tool suspension and deprecation. | Must |
| TCC-019 | Preserve exact tool versions in execution records. | Must |
| TCC-020 | Record tool lifecycle audit events. | Must |
| TCC-021 | Support workflow designer discovery. | Must |
| TCC-022 | Prevent tool definitions from granting authorization. | Must |
| TCC-023 | Support idempotency and execution metadata. | Must |
| TCC-024 | Support catalog search and filtering. | Should |
| TCC-025 | Support tool usage and evaluation reporting. | Should |

## 24. Implementation Roadmap

### Phase 1 — Catalog Foundation

- Define capability and tool domain models.
- Implement tool registry.
- Implement capability registry.
- Establish schema standards.
- Implement basic discovery APIs.

### Phase 2 — Governance

- Implement tool validation.
- Implement lifecycle management.
- Implement risk classification.
- Implement immutable versions.
- Integrate IAM and Policy Engine.

### Phase 3 — Execution Integration

- Integrate Tool Execution Gateway.
- Integrate Enterprise Integration Layer.
- Implement connector mappings.
- Add invocation tracing.
- Add idempotency metadata.

### Phase 4 — Frontend

- Build Capability Catalog.
- Build Tool Catalog.
- Build Tool Details.
- Build registration and validation screens.
- Integrate with Workflow Designer.

### Phase 5 — Advanced Capabilities

- MCP discovery and registration.
- Compatibility analysis.
- Dependency impact analysis.
- Advanced search.
- Tool usage analytics.
- Evaluation-driven recommendations.

## 25. Definition of Done

The Tool and Capability Catalog is ready when:

- Capabilities can be registered and discovered.
- Tools can be registered and versioned.
- Tool contracts are validated.
- Risk classification is available.
- Connector mappings are maintained.
- Tenant availability is enforced.
- Published versions are immutable.
- Tool execution requires gateway authorization.
- Tool definitions cannot grant permissions.
- MCP integrations follow platform governance.
- Tool invocations are auditable.
- Suspended tools cannot be executed.

## 26. Open Architecture Decisions

| Decision | Status |
|---|---|
| Capability taxonomy governance | To define |
| JSON Schema version | To define |
| Tool definition storage | Database or object storage to finalize |
| Tool semantic versioning policy | To define |
| MCP discovery strategy | To evaluate |
| Connector compatibility model | To define |
| Tool ownership and approval rules | To define |
| Tool risk classification policy | To define |
| Tool search technology | PostgreSQL initially; evaluate later |
| Tool contract signing | To evaluate |

---

**Architecture decision:** The Agent Harness will maintain a centralized Tool and Capability Catalog, separate from the Tool Execution Gateway and Enterprise Integration Layer. The catalog defines what operations exist and how they are described. The Policy Engine determines whether an operation is permitted, and the Tool Execution Gateway enforces that decision before execution. No agent, workflow, or MCP server can bypass this enforcement boundary.
