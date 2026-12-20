# INT-019 — Enterprise Integration Service Catalog, Capability Discovery, Connector Marketplace & Developer Portal

## 1. Purpose

This document defines the architecture and functional requirements for the Enterprise Integration Service Catalog, Capability Discovery, Connector Marketplace, and Developer Portal.

The Enterprise Integration Layer provides controlled connectivity between agents, workflows, and enterprise systems. As the number of connectors and available operations increases, the platform needs a consistent mechanism to discover and consume these capabilities.

The service catalog provides a governed inventory of available integrations and capabilities.

The developer portal provides the tools and documentation required to understand, request, integrate, test, and manage connectors.

The connector marketplace provides a controlled distribution mechanism for approved first-party, enterprise-developed, and third-party connectors.

The objectives are to:

- Provide centralized discovery of enterprise integrations.
- Expose available connector capabilities and operations.
- Help developers understand connector contracts and usage.
- Support connector onboarding and approval.
- Make connector versions and compatibility visible.
- Enforce security and governance requirements.
- Support tenant-specific connector availability.
- Reduce duplicated connector development.
- Provide a consistent developer experience.
- Establish a trusted source of integration metadata.

## 2. Scope

This document covers:

1. Enterprise Integration Service Catalog.
2. Connector discovery.
3. Capability discovery.
4. Connector marketplace.
5. Developer portal.
6. Connector documentation.
7. Connector manifests and metadata.
8. Connector search and filtering.
9. Connector request and approval.
10. Connector onboarding.
11. Connector compatibility.
12. Connector version visibility.
13. Connector certification visibility.
14. Connector usage instructions.
15. API and SDK documentation.
16. Developer access and permissions.
17. Tenant-specific catalog visibility.
18. Connector lifecycle integration.
19. Marketplace governance.
20. Integration analytics.

This document complements:

- INT-009 — Integration API Contracts and Connector SDK.
- INT-011 — Integration Governance and Lifecycle Management.
- INT-013 — Integration API Security and Zero Trust.
- INT-014 — Integration Runtime Architecture.
- INT-015 — Testing and Certification.
- INT-016 — Release Management.
- INT-017 — Configuration and Secrets Governance.
- INT-018 — Incident Management and Security Response.

## 3. Architecture Principles

### 3.1 Single source of truth

The catalog must reference authoritative connector registry metadata rather than maintain an independent, conflicting copy of connector definitions.

### 3.2 Discoverability without implicit authorization

A connector appearing in search results does not mean the requesting user, tenant, agent, or workflow is authorized to execute it.

Discovery and execution authorization are separate decisions.

### 3.3 Capability-level discovery

Users must be able to discover individual operations, not only connector names.

For example, a GitHub integration may expose:

- Repository read.
- Pull request read.
- Pull request creation.
- Pull request update.
- Branch creation.
- Pull request merge.

These operations have different risk levels and permissions.

### 3.4 Governance before publication

Only connectors satisfying the applicable governance and certification requirements may be published as approved marketplace offerings.

### 3.5 Version transparency

Users must be able to identify the connector version, compatibility, lifecycle status, certification status, and release information.

### 3.6 Tenant-aware availability

Catalog visibility and connector availability may vary by tenant, environment, subscription, region, or administrative policy.

### 3.7 Developer-first experience

Developers must be able to understand connector behavior, contracts, limitations, authentication requirements, and examples without reverse-engineering implementation code.

### 3.8 Secure by design

The portal must never expose credentials, secret values, internal infrastructure details, or sensitive tenant configuration.

## 4. Logical Architecture

The catalog and developer portal are part of the Enterprise Integration Control Plane.

```mermaid
flowchart TB
    USERS["Platform Users and Developers"]
    UI["Developer Portal and Connector Marketplace"]

    API["Catalog API"]
    SEARCH["Search and Discovery Service"]
    CATALOG["Integration Service Catalog"]
    REGISTRY["Connector Registry"]
    DOCS["Documentation and API Reference"]
    REQUESTS["Connector Request Management"]
    GOVERNANCE["Governance and Certification"]
    ANALYTICS["Usage and Discovery Analytics"]

    POLICY["IAM and Authorization"]
    TENANT["Tenant and Environment Context"]

    USERS --> UI
    UI --> API
    API --> POLICY
    API --> TENANT

    API --> SEARCH
    API --> CATALOG
    API --> DOCS
    API --> REQUESTS
    API --> ANALYTICS

    SEARCH --> CATALOG
    CATALOG --> REGISTRY
    CATALOG --> GOVERNANCE
    REQUESTS --> GOVERNANCE
    ANALYTICS --> REGISTRY
```

### 4.1 Component responsibilities

| Component | Responsibility |
|---|---|
| Developer Portal | User-facing integration experience |
| Catalog API | Catalog queries and metadata access |
| Search Service | Search, filtering, and capability discovery |
| Service Catalog | Published connector and capability metadata |
| Connector Registry | Authoritative connector definitions and versions |
| Documentation Service | Guides, API contracts, SDK references |
| Request Management | Connector requests and onboarding workflow |
| Governance Service | Approval, certification, and lifecycle checks |
| Analytics Service | Discovery and usage analytics |
| IAM | Authentication and authorization |
| Tenant Context | Tenant and environment-specific visibility |

## 5. Service Catalog Domain Model

The catalog organizes information into a hierarchy.

```mermaid
flowchart TD
    CATALOG["Integration Catalog"]
    CATEGORY["Connector Category"]
    CONNECTOR["Connector"]
    VERSION["Connector Version"]
    CAPABILITY["Capability"]
    OPERATION["Operation"]
    DOC["Documentation"]
    CERT["Certification"]

    CATALOG --> CATEGORY
    CATEGORY --> CONNECTOR
    CONNECTOR --> VERSION
    VERSION --> CAPABILITY
    CAPABILITY --> OPERATION
    VERSION --> DOC
    VERSION --> CERT
```

### 5.1 Connector

Represents an integration with an enterprise system or external service.

Examples:

- GitHub.
- GitLab.
- Jira.
- PostgreSQL.
- Snowflake.
- Microsoft SharePoint.
- AWS.
- Azure.

Connector metadata includes:

- Connector ID.
- Name.
- Description.
- Category.
- Provider.
- Owner.
- Supported authentication methods.
- Available versions.
- Lifecycle status.
- Certification status.
- Supported environments.
- Supported deployment models.
- Documentation references.

### 5.2 Capability

A logical group of related operations.

Example:

`github.pull_requests`

Responsibilities:

- Read pull requests.
- Create pull requests.
- Update pull request metadata.
- Retrieve review information.

### 5.3 Operation

A specific executable action.

Example:

`github.pull_request.create`

Operation metadata includes:

- Operation ID.
- Description.
- Input schema.
- Output schema.
- Read/write classification.
- Risk classification.
- Required permissions.
- Approval requirements.
- Idempotency support.
- Rate-limit information.
- Timeout characteristics.

### 5.4 Connector version

Each connector version must be immutable after publication.

The catalog must display:

- Version.
- Release date.
- Compatibility.
- Certification level.
- Supported operations.
- Known limitations.
- Deprecation status.
- Security advisories.

## 6. Connector Manifest

The connector manifest is the machine-readable description of a connector.

Example:

```yaml
apiVersion: integration.platform/v1
kind: Connector

metadata:
  id: github
  name: GitHub Integration
  description: Integration with GitHub repositories and pull requests
  category: developer-tools
  owner: platform-integrations
  version: 1.2.0

spec:
  provider: github

  authentication:
    methods:
      - oauth2
      - workload_identity

  capabilities:
    - id: repositories
      description: Repository operations
      operations:
        - id: repository.read
          risk: low
          access: read

    - id: pull_requests
      description: Pull request operations
      operations:
        - id: pull_request.read
          risk: low
          access: read

        - id: pull_request.create
          risk: medium
          access: write

        - id: pull_request.merge
          risk: critical
          access: write
          approval_required: true

  runtime:
    execution_mode: isolated
    supported_versions:
      - "1.x"

  governance:
    certification: C3
    lifecycle: active
```

The manifest is illustrative. The authoritative schema must be defined by the Connector SDK and Registry contracts in INT-009 and INT-011.

The catalog must not treat a manifest's self-declared certification or security status as authoritative. It must resolve these values from trusted governance records.

## 7. Capability Discovery

### 7.1 Discovery objectives

Users should be able to answer:

- Which enterprise systems are supported?
- Which connectors are approved?
- Which operations are available?
- Which operations are read-only?
- Which operations can modify external systems?
- Which operations require human approval?
- Which authentication methods are supported?
- Which connector versions are compatible?
- Which connectors are available in my tenant?
- Which connectors are permitted in production?

### 7.2 Search capabilities

The search service must support:

- Connector name.
- Provider.
- Category.
- Description.
- Capability name.
- Operation name.
- Tags.
- Authentication method.
- Certification level.
- Lifecycle status.
- Environment availability.
- Risk classification.

### 7.3 Search behavior

Search results must distinguish:

- Published and approved.
- Available to the current tenant.
- Available only after administrative configuration.
- Available through a request workflow.
- Deprecated.
- Suspended.
- Retired.

Search results must not expose sensitive internal metadata.

### 7.4 Capability filtering

Users should be able to filter by:

| Filter | Examples |
|---|---|
| Category | Data, developer tools, cloud |
| Access type | Read, write |
| Risk | Low, medium, high, critical |
| Certification | C0–C4 |
| Authentication | OAuth2, API key, workload identity |
| Lifecycle | Active, deprecated, suspended |
| Environment | Development, staging, production |
| Availability | Tenant enabled, request required |

## 8. Connector Marketplace

The marketplace is the governed distribution interface for connectors.

### 8.1 Connector sources

The marketplace may contain:

1. First-party platform connectors.
2. Enterprise-developed connectors.
3. Certified partner connectors.
4. Approved third-party connectors.
5. Tenant-private connectors.

Each source must have an explicit trust classification.

### 8.2 Marketplace listing

A listing must contain:

- Connector name.
- Description.
- Provider.
- Category.
- Maintainer.
- Version.
- Lifecycle status.
- Certification level.
- Supported capabilities.
- Authentication requirements.
- Permission requirements.
- Risk classification.
- Compatibility.
- Documentation.
- Known limitations.
- Release notes.
- Security advisories.

### 8.3 Connector installation and activation

The marketplace must distinguish:

- Discovering a connector.
- Requesting a connector.
- Installing or registering a connector.
- Configuring a connector instance.
- Authorizing credentials.
- Activating a connector.
- Granting operation permissions to agents or workflows.

These are separate lifecycle actions.

A user selecting a connector from the marketplace must not automatically grant an agent access to its operations.

### 8.4 Marketplace trust levels

| Level | Description |
|---|---|
| M0 | Private development connector |
| M1 | Internally reviewed connector |
| M2 | Security and contract certified connector |
| M3 | Production-approved enterprise connector |
| M4 | Approved partner or externally distributed connector |

These marketplace levels are separate from INT-015 certification levels C0–C4. The relationship between them must be explicitly governed rather than inferred.

## 9. Connector Request and Onboarding

Users must be able to request a connector that is not currently available.

### 9.1 Request information

A request should capture:

- Requested system.
- Business purpose.
- Requesting tenant.
- Requesting team.
- Required capabilities.
- Read/write requirements.
- Expected usage.
- Data classification.
- Business criticality.
- Target environments.
- Expected delivery date.
- Business owner.

### 9.2 Request lifecycle

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> UNDER_REVIEW
    UNDER_REVIEW --> APPROVED
    UNDER_REVIEW --> REJECTED
    APPROVED --> DESIGN
    DESIGN --> DEVELOPMENT
    DEVELOPMENT --> CERTIFICATION
    CERTIFICATION --> READY_FOR_PUBLICATION
    READY_FOR_PUBLICATION --> PUBLISHED
    PUBLISHED --> CLOSED
    REJECTED --> CLOSED
```

### 9.3 Request approval

Approval should evaluate:

- Business value.
- Security requirements.
- Existing connector alternatives.
- Data access requirements.
- Provider restrictions.
- Licensing and commercial constraints.
- Maintenance ownership.
- Operational support requirements.

### 9.4 Onboarding integration

Approved requests should create or reference work items in the connector development lifecycle.

The request management capability must not become a separate connector registry.

## 10. Developer Portal

The developer portal is the primary technical interface for connector consumers and developers.

### 10.1 Portal capabilities

The portal should provide:

- Connector catalogue.
- Capability reference.
- Operation reference.
- API documentation.
- Connector SDK documentation.
- Authentication guides.
- Configuration examples.
- Usage examples.
- Error reference.
- Version compatibility.
- Release notes.
- Certification requirements.
- Testing guidance.
- Troubleshooting.
- Support information.

### 10.2 API reference

For each connector operation, display:

- Operation identifier.
- Description.
- HTTP or execution contract where applicable.
- Input schema.
- Output schema.
- Error responses.
- Authorization requirements.
- Required scopes.
- Idempotency behavior.
- Rate limits.
- Timeout behavior.
- Example request.
- Example response.

### 10.3 SDK documentation

The portal should provide documentation for:

- Connector SDK setup.
- Project structure.
- Manifest definition.
- Authentication integration.
- Operation implementation.
- Input/output validation.
- Error handling.
- Observability.
- Testing.
- Packaging.
- Signing.
- Certification.
- Publication.

### 10.4 Interactive documentation

The portal may provide interactive API exploration.

However:

- Production operations must not be executed directly from documentation by default.
- Interactive requests must use an authorized test environment.
- Test credentials must be managed through approved mechanisms.
- Sensitive input and output must be redacted.
- Write operations must require explicit confirmation.
- Production execution requires separate authorization.

## 11. Connector Compatibility

The catalog must display compatibility across:

- Connector API version.
- SDK version.
- Runtime version.
- Platform version.
- MCP protocol version where relevant.
- Authentication methods.
- Deployment model.
- Supported environments.

### 11.1 Compatibility validation

A connector must not be presented as compatible solely because its version number appears compatible.

Compatibility should be supported by certification and contract testing evidence.

### 11.2 Breaking changes

Breaking changes must:

- Trigger a new connector version.
- Be documented in release notes.
- Identify affected operations.
- Identify migration requirements.
- Follow INT-011 lifecycle and INT-016 release governance.

## 12. Tenant-Aware Catalog

The catalog must support tenant-specific visibility and availability.

### 12.1 Visibility dimensions

Catalog visibility may depend on:

- Tenant.
- User role.
- Environment.
- Region.
- Subscription.
- Organizational policy.
- Connector lifecycle.
- Certification.
- Data residency constraints.

### 12.2 Visibility versus execution authorization

A connector may be visible but not executable.

Example:

A tenant administrator can view a Salesforce connector but cannot activate it until the required enterprise OAuth application and tenant approval are configured.

The Tool Execution Gateway remains authoritative for execution authorization.

### 12.3 Tenant-private connectors

Tenants may publish private connectors visible only to authorized users within that tenant.

Tenant-private connectors must not be discoverable by other tenants unless explicitly published through an approved sharing process.

## 13. Security Architecture

### 13.1 Identity and access

The portal must use the platform IAM model.

Authorization must distinguish:

- Catalog reader.
- Connector consumer.
- Tenant administrator.
- Connector developer.
- Connector publisher.
- Governance reviewer.
- Security reviewer.
- Platform administrator.

### 13.2 Sensitive information

The portal must never expose:

- Secret values.
- Access tokens.
- Private keys.
- Internal credential material.
- Unrestricted tenant configuration.
- Protected customer data.
- Private infrastructure details.

### 13.3 Supply-chain security

Marketplace publication must rely on trusted evidence:

- Signed connector artifacts.
- SBOM availability.
- Vulnerability scan results.
- Source provenance where available.
- Certification results.
- Publisher identity.
- Release approval.
- Security advisory status.

### 13.4 Malicious connector prevention

The marketplace must not treat popularity, publisher reputation, or successful installation as evidence of security.

All connectors must follow the applicable certification and runtime isolation requirements.

## 14. Governance and Lifecycle Integration

The catalog must reflect authoritative lifecycle state from INT-011.

Supported states include:

- Draft.
- Under review.
- Certified.
- Active.
- Deprecated.
- Suspended.
- Retired.

The catalog must prevent normal consumption of suspended or retired connectors.

Deprecated connectors may remain visible to existing consumers with explicit warnings and migration guidance.

### 14.1 Certification visibility

Display:

- Certification level.
- Certification date.
- Certification evidence reference.
- Validity status.
- Outstanding findings.
- Required remediation.
- Applicable runtime and platform versions.

Certification must be validated against the authoritative governance service.

### 14.2 Security advisories

A connector listing must display relevant security advisories.

Critical advisories may trigger:

- Usage warnings.
- New activation restrictions.
- Connector suspension.
- Mandatory version upgrade.
- Incident creation.

The response must integrate with INT-018.

## 15. Catalog Analytics

The platform should collect discovery and usage analytics.

### 15.1 Discovery analytics

- Search volume.
- Search terms.
- Search success rate.
- No-result searches.
- Connector detail views.
- Capability detail views.
- Documentation views.
- Connector request volume.

### 15.2 Usage analytics

- Connector activation count.
- Active tenant count.
- Operation usage.
- Usage trends.
- Connector version distribution.
- Certification distribution.
- Adoption by business domain.

### 15.3 Privacy requirements

Analytics must:

- Respect tenant boundaries.
- Avoid unnecessary collection of personal data.
- Apply retention policies.
- Restrict access to sensitive usage patterns.
- Avoid exposing one tenant's activity to another.

## 16. Frontend Architecture

Recommended navigation:

```text
Enterprise Integrations
├── Integration Catalog
│   ├── Browse Connectors
│   ├── Categories
│   ├── Capabilities
│   └── Search
│
├── Connector Marketplace
│   ├── Featured
│   ├── Approved Connectors
│   ├── Tenant Connectors
│   └── Security Advisories
│
├── Connector Details
│   ├── Overview
│   ├── Capabilities
│   ├── Operations
│   ├── Authentication
│   ├── Versions
│   ├── Certification
│   └── Documentation
│
├── Developer Portal
│   ├── Getting Started
│   ├── API Reference
│   ├── SDK Reference
│   ├── Tutorials
│   ├── Testing
│   └── Troubleshooting
│
└── Connector Requests
    ├── New Request
    ├── My Requests
    └── Request Details
```

### 16.1 Connector listing page

Display:

- Name.
- Provider.
- Description.
- Category.
- Certification.
- Lifecycle status.
- Availability.
- Available capabilities.

Support search, filtering, sorting, and pagination.

### 16.2 Connector details page

Provide a structured view of:

- Connector purpose.
- Available versions.
- Capabilities.
- Operations.
- Authentication methods.
- Permissions.
- Risk levels.
- Approval requirements.
- Documentation.
- Security advisories.

### 16.3 UX requirements

- Clearly distinguish approved, deprecated, and suspended connectors.
- Show whether a connector is available to the current tenant.
- Distinguish request, configuration, activation, and permission-granting actions.
- Display security warnings before sensitive actions.
- Provide useful empty states and loading states.
- Support keyboard navigation and accessible controls.

## 17. API Design

Illustrative endpoints:

```http
GET  /api/v1/integration-catalog/connectors
GET  /api/v1/integration-catalog/connectors/{connector_id}
GET  /api/v1/integration-catalog/connectors/{connector_id}/versions
GET  /api/v1/integration-catalog/connectors/{connector_id}/capabilities
GET  /api/v1/integration-catalog/operations/{operation_id}

GET  /api/v1/integration-catalog/search
GET  /api/v1/integration-catalog/categories

GET  /api/v1/integration-marketplace/listings
GET  /api/v1/integration-marketplace/listings/{listing_id}

POST /api/v1/integration-requests
GET  /api/v1/integration-requests
GET  /api/v1/integration-requests/{request_id}
POST /api/v1/integration-requests/{request_id}/approve
POST /api/v1/integration-requests/{request_id}/reject

GET  /api/v1/developer-portal/documentation/{document_id}
GET  /api/v1/developer-portal/connector-guides/{connector_id}
```

All endpoints must enforce authorization and tenant scope.

Catalog APIs must return only metadata authorized for the requesting identity.

## 18. Backend Module Structure

```text
backend/src/agent_harness/
└── integration_catalog/
    ├── catalog/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── discovery/
    │   ├── search/
    │   ├── filters/
    │   └── indexing/
    ├── marketplace/
    │   ├── listings/
    │   ├── publication/
    │   └── trust/
    ├── developer_portal/
    │   ├── documentation/
    │   ├── api_reference/
    │   ├── sdk_reference/
    │   └── tutorials/
    ├── requests/
    │   ├── domain/
    │   ├── application/
    │   └── api/
    └── analytics/
        ├── discovery/
        └── adoption/
```

The catalog must consume authoritative metadata from the Connector Registry and Governance services.

It must not independently own connector execution, credentials, or authorization decisions.

## 19. Data Model

| Entity | Responsibility |
|---|---|
| CatalogEntry | Published connector metadata |
| CatalogCategory | Connector classification |
| CapabilityEntry | Published capability metadata |
| OperationEntry | Published operation metadata |
| MarketplaceListing | Marketplace publication record |
| ListingVersion | Published listing revision |
| DocumentationPage | Connector documentation |
| DocumentationVersion | Documentation revision |
| ConnectorRequest | Request for a new connector |
| RequestReview | Approval or rejection |
| ConnectorAdvisory | Security or operational advisory |
| CatalogSearchEvent | Search analytics |
| CatalogViewEvent | Discovery analytics |

### 19.1 Data ownership

| Information | Authoritative owner |
|---|---|
| Connector identity | Connector Registry |
| Connector version | Connector Registry |
| Connector lifecycle | Governance Service |
| Certification | Certification Service |
| Connector execution | Runtime |
| Credential configuration | Configuration and Credential Broker |
| Authorization | IAM and Policy Service |
| Marketplace listing | Catalog and Marketplace |
| Documentation | Developer Portal |

## 20. Non-Functional Requirements

### Performance

Proposed initial targets:

- Catalog search p95 below 500 ms.
- Connector detail retrieval p95 below 500 ms.
- Operation metadata retrieval p95 below 300 ms.
- Catalog API availability aligned with the Control Plane SLO.

These are initial design targets and must be validated through capacity testing.

### Scalability

The catalog must support:

- Large connector inventories.
- Multiple connector versions.
- Large capability and operation indexes.
- Multiple tenants.
- Concurrent discovery requests.
- Independent search scaling.

### Reliability

- Search index failure must not corrupt authoritative connector metadata.
- Catalog data must be recoverable from authoritative registries.
- Publication must be idempotent.
- Search indexes must support controlled rebuilds.
- Stale metadata must be detectable.

### Maintainability

- Connector metadata must follow versioned schemas.
- Documentation must be version-aware.
- Catalog APIs must be backward-compatible where practical.
- Search indexing must be decoupled from registry writes.

## 21. Testing Strategy

Test categories:

1. Catalog metadata contract tests.
2. Connector registry synchronization tests.
3. Search relevance tests.
4. Tenant visibility tests.
5. Role-based access tests.
6. Lifecycle visibility tests.
7. Certification status tests.
8. Marketplace publication tests.
9. Connector request workflow tests.
10. Documentation access tests.
11. Security and sensitive metadata tests.
12. Search index recovery tests.
13. API performance tests.
14. Accessibility tests.
15. End-to-end developer journeys.

Critical security scenarios:

- Tenant A cannot discover tenant-private connectors belonging to Tenant B.
- A suspended connector cannot be activated through marketplace actions.
- A catalog reader cannot publish a connector.
- Connector metadata cannot override authoritative certification status.
- Documentation cannot expose secrets.
- A connector listing cannot grant execution permission.
- An outdated search index cannot bypass current authorization or lifecycle enforcement.

## 22. Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-019-001 | The platform shall provide a centralized integration service catalog. | P0 |
| INT-019-002 | The catalog shall reference authoritative connector registry metadata. | P0 |
| INT-019-003 | The catalog shall support connector search. | P0 |
| INT-019-004 | The catalog shall support capability-level discovery. | P0 |
| INT-019-005 | The catalog shall expose operation metadata and schemas. | P0 |
| INT-019-006 | The catalog shall support category-based filtering. | P0 |
| INT-019-007 | The catalog shall support risk-based filtering. | P1 |
| INT-019-008 | The catalog shall display connector lifecycle status. | P0 |
| INT-019-009 | The catalog shall display certification status. | P0 |
| INT-019-010 | The catalog shall display connector version and compatibility information. | P0 |
| INT-019-011 | The platform shall provide a governed connector marketplace. | P1 |
| INT-019-012 | The marketplace shall support first-party and enterprise connectors. | P1 |
| INT-019-013 | The marketplace shall support approved third-party connectors. | P2 |
| INT-019-014 | Marketplace publication shall require governance approval. | P0 |
| INT-019-015 | Connector activation shall be separate from marketplace discovery. | P0 |
| INT-019-016 | Connector activation shall not automatically grant agent permissions. | P0 |
| INT-019-017 | The platform shall support tenant-specific catalog visibility. | P0 |
| INT-019-018 | The platform shall support tenant-private connectors. | P1 |
| INT-019-019 | The platform shall provide connector request workflows. | P1 |
| INT-019-020 | Connector requests shall support approval and rejection. | P1 |
| INT-019-021 | The platform shall provide a developer portal. | P1 |
| INT-019-022 | The portal shall provide connector API documentation. | P1 |
| INT-019-023 | The portal shall provide Connector SDK documentation. | P1 |
| INT-019-024 | Documentation shall be version-aware. | P1 |
| INT-019-025 | The portal shall provide connector usage examples. | P1 |
| INT-019-026 | Interactive API documentation shall use controlled test environments. | P2 |
| INT-019-027 | The catalog shall display connector security advisories. | P1 |
| INT-019-028 | The catalog shall reflect authoritative connector lifecycle changes. | P0 |
| INT-019-029 | The catalog shall prevent normal activation of suspended or retired connectors. | P0 |
| INT-019-030 | The catalog shall enforce tenant-aware access control. | P0 |
| INT-019-031 | The platform shall collect catalog discovery analytics. | P2 |
| INT-019-032 | The platform shall support catalog index rebuilding. | P1 |
| INT-019-033 | The platform shall support connector documentation versioning. | P1 |
| INT-019-034 | The platform shall maintain connector publisher and ownership metadata. | P0 |
| INT-019-035 | The platform shall prevent sensitive information exposure through catalog APIs. | P0 |

## 23. Implementation Roadmap

### Phase 1 — Catalog foundation

- Define catalog metadata model.
- Integrate Connector Registry.
- Implement catalog APIs.
- Implement connector listing.
- Implement connector details.
- Display lifecycle and certification information.

### Phase 2 — Capability discovery

- Implement operation metadata.
- Add capability search.
- Add filtering.
- Add pagination and sorting.
- Add tenant-aware visibility.

### Phase 3 — Developer portal

- Add connector documentation.
- Add API reference.
- Add SDK reference.
- Add authentication guides.
- Add version-specific examples.

### Phase 4 — Connector marketplace

- Implement marketplace listings.
- Add publication workflow.
- Integrate governance approvals.
- Add security advisory visibility.
- Add activation request workflow.

### Phase 5 — Connector requests

- Implement connector request model.
- Add approval workflow.
- Integrate development lifecycle.
- Add request tracking.

### Phase 6 — Advanced capabilities

- Add semantic search.
- Add discovery recommendations.
- Add discovery analytics.
- Add partner publication workflows.
- Add interactive documentation in isolated environments.

## 24. Definition of Done

The architecture is ready for implementation when:

- Catalog ownership and metadata contracts are defined.
- Connector Registry integration is specified.
- Capability and operation discovery models are defined.
- Marketplace publication rules are documented.
- Connector activation and authorization boundaries are explicit.
- Tenant-specific visibility rules are defined.
- Developer Portal scope is approved.
- Connector documentation standards are defined.
- Connector request lifecycle is approved.
- Security advisory integration is specified.
- API contracts are documented.
- Testing and acceptance criteria are established.

## 25. Architecture Decisions

| ID | Decision |
|---|---|
| ADR-INT-019-001 | Implement a centralized Enterprise Integration Service Catalog. |
| ADR-INT-019-002 | Use Connector Registry as the authoritative source of connector metadata. |
| ADR-INT-019-003 | Support discovery at connector, capability, and operation levels. |
| ADR-INT-019-004 | Separate marketplace discovery from connector activation. |
| ADR-INT-019-005 | Separate connector activation from agent execution authorization. |
| ADR-INT-019-006 | Integrate publication with connector governance and certification. |
| ADR-INT-019-007 | Support tenant-aware catalog visibility. |
| ADR-INT-019-008 | Provide a centralized developer portal. |
| ADR-INT-019-009 | Maintain version-aware connector documentation. |
| ADR-INT-019-010 | Keep search indexes rebuildable from authoritative metadata. |

## 26. Final Architecture Decision

The Enterprise Integration Layer shall provide a centralized service catalog, governed connector marketplace, capability discovery service, and developer portal.

The catalog shall use the Connector Registry and Governance Service as authoritative sources for connector identity, versions, lifecycle, and certification.

Users shall be able to discover connectors and individual operations, understand their contracts and security requirements, and request access through controlled workflows.

Marketplace discovery, connector activation, credential configuration, and agent execution authorization shall remain separate operations.

The governing principle is:

**Every enterprise integration must be discoverable, understandable, governed, and traceable before it becomes available for agent execution.**
