# Agent Harness Frontend Integration & Connector Management Implementation

**Document ID:** DOC-112  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Enterprise Integration Management

---

# 1. Purpose

This document defines the frontend implementation for enterprise integration and connector management.

The Integration Management module provides a centralized interface to configure, operate, secure, and monitor connections between Agent Harness and external enterprise systems.

Supported integration categories may include:

- Source control platforms.
- Project management platforms.
- Enterprise collaboration platforms.
- Databases and data platforms.
- Cloud platforms.
- Document management systems.
- Business intelligence platforms.
- Internal enterprise APIs.
- MCP servers and tool providers.

The frontend must provide a consistent management experience regardless of the underlying integration protocol.

# 2. Architectural Principles

1. All enterprise integrations must be registered centrally.
2. Agents must access integrations through the Integration Layer.
3. Credentials must never be exposed to agent definitions or frontend application state.
4. Integration permissions must follow least privilege.
5. Tool capabilities must be explicitly registered and authorized.
6. MCP is a communication protocol, not a security boundary.
7. Connector health must be observable.
8. Integration configuration must be versioned and auditable.
9. Tenant isolation must apply to integration configuration and usage.
10. High-risk operations must be subject to policy and approval controls.
11. Integration access must be evaluated at execution time.
12. The frontend must not connect directly to enterprise systems on behalf of agents.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/integrations/
├── api/
│   ├── integrations-api.ts
│   ├── connectors-api.ts
│   ├── credentials-api.ts
│   ├── tools-api.ts
│   └── integration-health-api.ts
├── components/
│   ├── integration-card.tsx
│   ├── integration-status-badge.tsx
│   ├── connector-details.tsx
│   ├── connector-configuration-form.tsx
│   ├── credential-reference-field.tsx
│   ├── connection-test-panel.tsx
│   ├── tool-capability-table.tsx
│   ├── permission-matrix.tsx
│   ├── integration-health-panel.tsx
│   ├── integration-activity-table.tsx
│   └── integration-audit-history.tsx
├── hooks/
│   ├── use-integrations.ts
│   ├── use-connectors.ts
│   ├── use-integration-health.ts
│   └── use-integration-tools.ts
├── pages/
│   ├── integrations-page.tsx
│   ├── integration-details-page.tsx
│   ├── connector-catalog-page.tsx
│   ├── connector-configuration-page.tsx
│   ├── tool-registry-page.tsx
│   ├── integration-permissions-page.tsx
│   └── integration-monitoring-page.tsx
├── schemas/
├── types/
└── utils/
```

# 4. Main Navigation

Add an **Integrations** module to the platform navigation.

Recommended navigation:

```text
Integrations
├── Overview
├── Connected Systems
├── Connector Catalog
├── Tool Registry
├── Permissions
├── Connection Health
├── Activity
└── Audit History
```

Access to individual sections must depend on the user's permissions.

# 5. Integrations Overview

The overview provides a consolidated view of the integration environment.

## 5.1 Summary metrics

Display:

- Total registered integrations.
- Active integrations.
- Disabled integrations.
- Unhealthy integrations.
- Failed connection tests.
- Registered connectors.
- Available tools.
- Restricted tools.
- Integration operations over time.

Metrics must be retrieved from backend APIs.

## 5.2 Integration inventory

Recommended columns:

| Column | Description |
|---|---|
| Name | Integration name |
| Category | Integration category |
| Provider | External system |
| Protocol | REST, MCP, database adapter, etc. |
| Environment | Development, staging, production |
| Status | Current lifecycle status |
| Health | Connection health |
| Last checked | Last health check |
| Actions | View or manage |

Support filtering by:

- Category.
- Provider.
- Protocol.
- Environment.
- Status.
- Health.
- Tenant.

Tenant administrators must only see integrations within their authorized tenant scope.

# 6. Connector Catalog

The Connector Catalog provides a discoverable list of approved integration types.

Examples:

- GitHub.
- GitLab.
- Jira.
- Confluence.
- Microsoft SharePoint.
- Microsoft Teams.
- PostgreSQL.
- Snowflake.
- Databricks.
- AWS.
- Azure.
- Google Cloud.
- Internal REST APIs.
- MCP-based integrations.

The catalog should distinguish:

1. Built-in connectors.
2. Organization-approved connectors.
3. Custom connectors.
4. Experimental connectors.

## 6.1 Connector catalog card

Each card should display:

- Connector name.
- Provider.
- Description.
- Supported protocols.
- Supported operations.
- Authentication methods.
- Supported environments.
- Approval status.
- Documentation reference.

Only approved connectors may be activated in production.

The catalog is not permission to connect to a provider. Connection registration and activation require authorization.

# 7. Registering an Integration

The registration wizard should guide administrators through the following stages.

## Step 1 — Select connector

Select a connector from the approved catalog.

## Step 2 — Define integration identity

Provide:

- Integration name.
- Description.
- Tenant or platform scope.
- Environment.
- Owner.
- Business purpose.

## Step 3 — Configure connection

Configuration depends on the connector type.

Possible parameters:

- Base URL.
- API endpoint.
- Organization identifier.
- Project identifier.
- Database endpoint.
- Authentication method.
- Network configuration.
- Connection timeout.

Validate configuration through backend services.

## Step 4 — Configure credential reference

Select or register a credential reference managed by the enterprise secrets manager.

Supported authentication patterns may include:

- OAuth 2.0.
- OAuth 2.0 client credentials.
- Workload identity.
- Managed identity.
- Service account.
- API key reference.
- Mutual TLS.

The frontend must never request or store long-lived secrets in ordinary application state, browser storage, or logs.

Where an external authorization flow is required, use the approved backend-mediated authorization process.

## Step 5 — Test connection

Allow administrators to initiate a connection test.

Display:

- Test status.
- Timestamp.
- Target endpoint.
- Authentication result.
- Permission validation result.
- Latency.
- Sanitized error details.

Do not expose credentials or sensitive connection metadata in the result.

## Step 6 — Review permissions

Display available tool capabilities and requested permissions.

## Step 7 — Submit for activation

Depending on policy, activation may require administrative or security approval.

# 8. Integration Lifecycle

The frontend must represent the integration lifecycle accurately.

Recommended states:

```text
DRAFT
  |
  v
CONFIGURED
  |
  v
VALIDATING
  |
  +----> VALIDATION_FAILED
  |
  v
PENDING_APPROVAL
  |
  v
ACTIVE
  |
  +----> DEGRADED
  |
  +----> DISABLED
  |
  +----> SUSPENDED
  |
  v
DECOMMISSIONED
```

These states are illustrative. The backend owns the authoritative lifecycle and transition rules.

The frontend must display why an integration is degraded, suspended, or disabled whenever the user has permission to see that information.

# 9. Connector Configuration

The configuration screen should support:

- Connection parameters.
- Authentication method.
- Credential reference.
- Environment.
- Network policy.
- Timeout configuration.
- Rate limits.
- Retry policy.
- Health-check configuration.
- Supported capabilities.
- Ownership information.

Use React Hook Form and Zod for client-side form validation.

Server-side validation remains authoritative.

## 9.1 Configuration versioning

Connector configuration changes must be versioned.

The frontend should provide:

- Current version.
- Draft version.
- Version history.
- Configuration diff.
- Validation status.
- Activation status.
- Rollback option where supported.

Do not allow a configuration update to silently modify an already-running execution's connection snapshot.

# 10. Credential Management

Credential management is a security-sensitive function.

The frontend must interact with credential references, not secret values.

## 10.1 Credential reference interface

Display:

- Credential reference name.
- Secret manager provider.
- Authentication type.
- Environment.
- Last rotation timestamp, if available.
- Expiration information, if available.
- Health status.
- Authorized integration.

Do not display the underlying secret.

## 10.2 Credential lifecycle

Support visibility into:

- Credential reference registration.
- Rotation status.
- Expiration.
- Revocation.
- Connection validation.
- Rotation failures.

Actual secret creation, storage, retrieval, and rotation must be performed by the approved backend and secrets-management integration.

## 10.3 Credential rotation

When a credential is rotated:

1. Backend updates the secret reference or version.
2. Connector validates the new credential.
3. Health status is refreshed.
4. Failure is surfaced to authorized administrators.
5. The previous credential is revoked according to policy.

The frontend must not implement secret rotation by retrieving and resubmitting raw credentials.

# 11. Tool Registry

The Tool Registry provides visibility into the capabilities exposed by integrations.

Each tool should have:

- Tool ID.
- Tool name.
- Description.
- Connector.
- Input schema.
- Output schema.
- Operation category.
- Risk classification.
- Read/write classification.
- Required permissions.
- Approval requirements.
- Availability status.
- Version.

Example:

| Tool | Operation | Risk | Access |
|---|---|---|---|
| repository.read | Read repository | Low | Allowed |
| pull_request.create | Create PR | Medium | Restricted |
| pull_request.merge | Merge PR | High | Approval required |
| database.query | Execute approved query | Medium | Restricted |
| database.delete | Delete records | Critical | Restricted |

The examples are illustrative. Actual risk classifications must be determined through governance policy.

## 11.1 Tool details

The details page should display:

- Tool description.
- Input contract.
- Output contract.
- Connector dependency.
- Permission requirements.
- Policy restrictions.
- Approval requirements.
- Usage statistics.
- Recent failures.

Sensitive input schemas must not expose credential values.

# 12. Tool Permissions

Tool permissions must be centrally managed.

The interface should support visibility into:

- Which agents can use a tool.
- Which workflows can use a tool.
- Which tenants can access a connector.
- Which operations are permitted.
- Which operations require human approval.
- Which environments are permitted.

Example:

| Agent | Tool | Permission | Approval |
|---|---|---|---|
| Developer Agent | repository.read | Allowed | No |
| Developer Agent | pull_request.create | Allowed | No |
| Developer Agent | pull_request.merge | Denied | N/A |
| Release Agent | deployment.execute | Restricted | Yes |

## 12.1 Permission model

The frontend should represent policy decisions returned by the backend.

It must not implement its own independent authorization engine.

The backend evaluates authorization using:

- Tenant.
- User identity.
- Agent identity.
- Workflow identity.
- Connector identity.
- Tool identity.
- Target resource.
- Requested operation.
- Environment.
- Contextual attributes.
- Applicable policies.

Default-deny behavior is mandatory.

# 13. MCP Server Management

The platform should support MCP-based integrations through the Integration Layer.

The MCP management interface should display:

- MCP server name.
- Server endpoint or deployment reference.
- Transport type.
- Authentication method.
- Environment.
- Registered capabilities.
- Connection health.
- Server version.
- Last validation timestamp.

## 13.1 MCP capability discovery

The platform may discover:

- Tools.
- Resources.
- Prompts.

Discovered capabilities must not become automatically trusted or executable.

Before activation, the platform must validate:

- Provider identity.
- Capability schema.
- Input and output contracts.
- Tool permissions.
- Risk classification.
- Network policy.
- Data classification.
- Approval requirements.

## 13.2 MCP security

The frontend must communicate the following security state:

- Trusted and approved.
- Pending validation.
- Restricted.
- Suspended.
- Rejected.

MCP itself does not provide a complete enterprise authorization boundary.

All MCP operations must pass through the platform's controlled integration and policy enforcement mechanisms.

# 14. Connection Health

The Connection Health page provides operational visibility.

## 14.1 Health metrics

Display:

- Current status.
- Last successful connection.
- Last failed connection.
- Success rate.
- Average latency.
- Error rate.
- Authentication failures.
- Rate-limit responses.
- Provider availability.

## 14.2 Health status

Recommended states:

- Healthy.
- Degraded.
- Unavailable.
- Unknown.
- Disabled.

The frontend must distinguish an unavailable external provider from an unavailable platform connector.

## 14.3 Connection testing

Authorized users may trigger a connection test.

Connection tests must:

- Be rate-limited.
- Use controlled credentials.
- Avoid unintended external side effects.
- Return sanitized diagnostics.
- Be recorded in audit history.

# 15. Integration Activity

The activity screen provides operational information about connector usage.

Recommended columns:

| Column | Description |
|---|---|
| Operation ID | Unique operation |
| Integration | Target integration |
| Tool | Executed tool |
| Agent | Calling agent |
| Workflow | Associated workflow |
| Execution | Associated execution |
| Started | Start timestamp |
| Duration | Operation duration |
| Status | Result |
| Risk | Operation risk |

Users may navigate to the corresponding execution trace when authorized.

The frontend must not expose raw request payloads, responses, or sensitive business information to users without appropriate permission.

# 16. Integration Audit History

Audit history must record significant integration lifecycle and administrative events.

Examples:

- Integration registered.
- Configuration modified.
- Credential reference changed.
- Connection tested.
- Tool activated.
- Tool disabled.
- Permission changed.
- Integration suspended.
- Integration reactivated.
- Integration decommissioned.

Display:

- Actor.
- Action.
- Resource.
- Timestamp.
- Previous and new configuration versions, where appropriate.
- Reason.
- Correlation ID.

Audit records are read-only from the frontend.

# 17. Integration Configuration and Release Management

Integration configuration must align with DOC-64.

The frontend should support:

- Draft configuration.
- Configuration validation.
- Configuration diff.
- Version publication.
- Environment promotion.
- Approval workflow.
- Rollback where safe.

Production integration configuration must not be changed through uncontrolled direct editing.

An integration release should reference exact connector and configuration versions.

# 18. API Integration

Illustrative endpoints:

```http
GET    /api/v1/integrations
POST   /api/v1/integrations
GET    /api/v1/integrations/{integration_id}
PATCH  /api/v1/integrations/{integration_id}

POST   /api/v1/integrations/{integration_id}/validate
POST   /api/v1/integrations/{integration_id}/test
POST   /api/v1/integrations/{integration_id}/activate
POST   /api/v1/integrations/{integration_id}/disable

GET    /api/v1/connectors
GET    /api/v1/connectors/{connector_id}

GET    /api/v1/integrations/{integration_id}/tools
GET    /api/v1/tools
GET    /api/v1/tools/{tool_id}

GET    /api/v1/integrations/{integration_id}/permissions
GET    /api/v1/integrations/{integration_id}/health
GET    /api/v1/integrations/{integration_id}/activity
GET    /api/v1/integrations/{integration_id}/audit
```

These endpoints are illustrative and must be aligned with DOC-100.

All mutations must use backend authorization, concurrency controls, and idempotency where applicable.

# 19. Frontend State Management

Use TanStack Query for:

- Integration inventory.
- Connector catalog.
- Integration details.
- Tool registry.
- Permission information.
- Connection health.
- Activity.
- Audit history.

Use Zustand for:

- Selected filters.
- Wizard progress.
- Local configuration editor state.
- Expanded details.

Use React Hook Form and Zod for forms.

Do not cache credential values or sensitive authorization material.

# 20. Error Handling

The frontend must handle:

- Invalid connector configuration.
- Authentication failure.
- Permission denied.
- Provider unavailable.
- Connection timeout.
- Rate limiting.
- Unsupported capability.
- Invalid MCP response.
- Configuration conflict.
- Approval required.
- Credential expiration.
- Integration suspension.

Use the standardized error model defined in DOC-108.

Do not automatically retry non-idempotent integration operations.

# 21. Security Requirements

The frontend must implement:

- Permission-aware navigation.
- Tenant-scoped integration visibility.
- Protected configuration operations.
- Credential reference-only handling.
- Safe rendering of connector metadata.
- Sanitized error messages.
- Restricted access to operation payloads.
- Confirmation for high-risk configuration changes.
- Secure external authorization flows.
- Audit visibility according to role.

The backend and Integration Layer remain responsible for:

- Credential resolution.
- Tool authorization.
- Connector authentication.
- Network restrictions.
- Policy enforcement.
- Rate limiting.
- Request validation.
- Execution auditing.

# 22. Testing Strategy

## Unit tests

- Connector status mapping.
- Integration lifecycle presentation.
- Tool risk classification display.
- Configuration validation.
- Permission presentation.
- Error normalization.

## Component tests

- Integration card.
- Connector configuration form.
- Credential reference field.
- Connection test panel.
- Tool capability table.
- Permission matrix.
- Health panel.
- Audit history.

## Integration tests

- Integration registration.
- Configuration update.
- Connector validation.
- Connection testing.
- Tool discovery.
- Permission retrieval.
- Health monitoring.
- Audit history retrieval.

## End-to-end tests

1. Register an integration.
2. Configure its connection.
3. Associate a credential reference.
4. Test the connection.
5. Review available capabilities.
6. Configure tool permissions.
7. Submit for activation.
8. Activate an approved integration.
9. Inspect health.
10. Disable an integration.
11. Verify that unauthorized users cannot modify it.

## Security tests

- Cross-tenant integration access.
- Unauthorized tool activation.
- Credential exposure.
- Malicious connector metadata.
- MCP capability injection.
- SSRF-related configuration abuse.
- Unauthorized configuration changes.
- Access to restricted activity payloads.

# 23. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| INT-FE-01 | Integration Overview | Integration inventory |
| INT-FE-02 | Connector Catalog | Connector discovery |
| INT-FE-03 | Registration Wizard | Integration registration |
| INT-FE-04 | Configuration | Connector configuration |
| INT-FE-05 | Credential References | Secure credential association |
| INT-FE-06 | Connection Testing | Connection validation UI |
| INT-FE-07 | Tool Registry | Tool capability inventory |
| INT-FE-08 | Permissions | Tool permission interface |
| INT-FE-09 | MCP Management | MCP server and capability management |
| INT-FE-10 | Health | Connection health monitoring |
| INT-FE-11 | Activity | Integration operation history |
| INT-FE-12 | Audit | Integration audit history |
| INT-FE-13 | Release Management | Configuration versioning and promotion |
| INT-FE-14 | Security | Tenant isolation and access controls |
| INT-FE-15 | Testing | Automated quality validation |

# 24. Definition of Done

The implementation is complete when:

- Integration inventory is available.
- Connector catalog is available.
- Authorized administrators can register integrations.
- Connector configuration can be validated.
- Credential references can be associated securely.
- Connection tests provide sanitized results.
- Tool capabilities are discoverable.
- Tool permissions are visible.
- MCP capabilities require validation before activation.
- Integration health is visible.
- Integration activity is available to authorized users.
- Audit history is accessible.
- Configuration versions are traceable.
- Tenant isolation is verified.
- Sensitive credential material never enters ordinary frontend state.
- Security and accessibility tests pass.

# 25. Architecture Decisions to Confirm

1. **ADR-INT-FE-01:** Connector catalog ownership and publishing.
2. **ADR-INT-FE-02:** Credential reference management experience.
3. **ADR-INT-FE-03:** MCP discovery and activation workflow.
4. **ADR-INT-FE-04:** Tool permission administration UX.
5. **ADR-INT-FE-05:** Integration health monitoring model.
6. **ADR-INT-FE-06:** Integration configuration promotion strategy.

# 26. Final Architecture Decision

Agent Harness will provide a dedicated Integration and Connector Management frontend module.

The frontend will provide configuration, administration, monitoring, and governance interfaces for enterprise integrations.

All external system access will remain mediated by the Enterprise Integration Layer.

Agents will only receive explicitly authorized tool capabilities, and all operations will be validated against current policies at execution time.

**No connector configuration, discovered MCP capability, or frontend permission setting independently grants an agent authority to access an enterprise system.**
