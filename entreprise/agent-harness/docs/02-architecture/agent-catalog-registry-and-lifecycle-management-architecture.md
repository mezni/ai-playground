# Agent Catalog, Registry & Lifecycle Management Architecture

**Document ID:** DOC-59  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for registering, discovering, validating, publishing, versioning, governing, and retiring agents within the Agent Harness.

The platform must provide a centralized mechanism for managing agents across multiple business domains, tenants, projects, and environments.

Examples of agent categories include:

- Software Engineering Agents.
- Architecture Agents.
- Security Agents.
- Data Engineering Agents.
- Business Intelligence Agents.
- Operations Agents.
- Governance Agents.
- General-purpose enterprise agents.

The objectives are to:

1. Provide a centralized agent catalog.
2. Maintain authoritative agent definitions.
3. Support immutable agent versions.
4. Validate agent definitions before publication.
5. Govern agent capabilities and permissions.
6. Support tenant-specific agent availability.
7. Control agent deployment across environments.
8. Maintain dependency and compatibility information.
9. Support controlled upgrades and rollback.
10. Provide discoverability for workflow designers and authorized users.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Centralized registry | Maintain authoritative agent definitions and metadata. |
| Declarative definitions | Agent behavior configuration is represented using versioned definitions. |
| Immutable published versions | Published agent versions cannot be changed in place. |
| Explicit lifecycle | Agent publication and retirement follow controlled transitions. |
| Capability-based discovery | Agents are discovered through capabilities and metadata. |
| Least privilege | Agent definitions cannot grant permissions independently. |
| Framework independence | The registry does not depend on LangGraph or another runtime framework. |
| Tenant-aware visibility | Agent availability is controlled by tenant and project authorization. |
| Reproducibility | Executions reference exact agent versions and relevant dependencies. |
| Auditable changes | Definition, permission, and lifecycle changes are recorded. |

## 3. Catalog, Registry and Runtime Responsibilities

These three concepts are related but distinct.

### 3.1 Agent Catalog

The Agent Catalog provides discovery and browsing.

It answers:

- Which agents are available?
- What does each agent do?
- Which capabilities does it support?
- Which tools can it request?
- Which versions are available?
- Which workflows use it?
- Is it available in this tenant or project?

The catalog is primarily a discovery and read-oriented interface.

### 3.2 Agent Registry

The Agent Registry manages authoritative agent definitions.

It owns:

- Definition storage.
- Definition validation.
- Version management.
- Publication.
- Lifecycle state.
- Dependency metadata.
- Definition integrity.
- Retirement.

### 3.3 Agent Runtime

The Agent Runtime loads a published definition and executes it.

It owns:

- Runtime initialization.
- Context assembly.
- LLM interaction.
- Tool request handling.
- Execution limits.
- Runtime state.
- Result generation.

The registry must not execute agents, and the runtime must not modify published definitions.

## 4. High-Level Architecture

```mermaid id="v9q2rd"
flowchart TB
    subgraph USERS["Platform Users"]
        ADMIN["Platform Administrator"]
        OWNER["Agent Owner"]
        DESIGNER["Workflow Designer"]
        DEVELOPER["Developer"]
    end

    subgraph FRONTEND["Frontend"]
        CATALOG_UI["Agent Catalog"]
        EDITOR["Agent Definition Editor"]
        LIFECYCLE["Lifecycle Management"]
        VERSION_UI["Version Explorer"]
    end

    subgraph CONTROL["Control Plane"]
        API["Agent Registry API"]
        CATALOG["Catalog Service"]
        REGISTRY["Agent Registry"]
        VALIDATOR["Definition Validator"]
        VERSION["Version Manager"]
        POLICY["Policy and Authorization"]
    end

    subgraph STORAGE["Registry Storage"]
        DEFINITIONS[("Agent Definitions")]
        METADATA[("Agent Metadata")]
        HISTORY[("Version History")]
    end

    subgraph EXECUTION["Execution Plane"]
        RUNTIME["Agent Runtime"]
        WORKFLOW["Workflow Engine"]
        LLM["LLM Gateway"]
        TOOL["Tool Execution Gateway"]
    end

    ADMIN --> CATALOG_UI
    OWNER --> EDITOR
    DESIGNER --> CATALOG_UI
    DEVELOPER --> CATALOG_UI

    CATALOG_UI --> API
    EDITOR --> API
    LIFECYCLE --> API
    VERSION_UI --> API

    API --> POLICY
    API --> CATALOG
    API --> REGISTRY
    REGISTRY --> VALIDATOR
    REGISTRY --> VERSION

    REGISTRY --> DEFINITIONS
    CATALOG --> METADATA
    VERSION --> HISTORY

    WORKFLOW --> CATALOG
    WORKFLOW --> REGISTRY
    RUNTIME --> LLM
    RUNTIME --> TOOL
    WORKFLOW --> RUNTIME
```

## 5. Agent Identity and Metadata

Every agent must have a stable identity independent of its version.

### 5.1 Agent Identity

An agent record should contain:

- Agent ID.
- Name.
- Description.
- Domain.
- Category.
- Owner.
- Tenant scope.
- Project scope where applicable.
- Visibility.
- Lifecycle status.
- Created timestamp.
- Updated timestamp.

The Agent ID remains stable across versions.

### 5.2 Agent Metadata

Additional metadata should support discovery and governance.

Examples:

- Tags.
- Business capabilities.
- Supported task types.
- Supported input types.
- Expected output types.
- Supported languages.
- Model requirements.
- Tool requirements.
- Execution characteristics.
- Risk classification.
- Documentation references.

### 5.3 Agent Ownership

An agent must have an accountable owner.

Possible ownership scopes:

- Platform-managed.
- Organization-managed.
- Tenant-managed.
- Project-managed.

Ownership determines who can maintain and publish definitions, subject to platform authorization.

## 6. Agent Definition Structure

The Agent Registry stores declarative definitions.

Example:

```yaml
---
id: code-reviewer
name: Code Review Agent
version: "1.0.0"
description: Reviews software changes for quality and security.

metadata:
  domain: software-engineering
  category: code-review
  owner: engineering
  tags:
    - code-review
    - security
    - quality

model:
  profile: approved-review-model

capabilities:
  - code.review
  - security.analysis

tools:
  - repository.read
  - pull_request.read
  - pull_request.comment

limits:
  max_iterations: 10
  max_tool_calls: 20
  max_duration_seconds: 600

input_schema:
  type: object

output_schema:
  type: object
```

This is illustrative. The production schema must be versioned and validated against an approved definition contract.

The definition may include instructions and declarative configuration, but must not permit arbitrary Python execution, shell commands, or dynamic imports.

## 7. Registration Process

An agent can enter the registry through:

- Platform administration.
- Agent definition editor.
- Approved repository synchronization.
- Controlled import.
- Platform-provided templates.

Registration should follow this process:

1. Submit agent metadata and definition.
2. Authenticate the submitting identity.
3. Verify ownership and tenant scope.
4. Validate definition syntax.
5. Validate definition schema.
6. Validate referenced models and tools.
7. Validate security configuration.
8. Check for duplicate or conflicting identities.
9. Store as a draft.
10. Record registration audit event.

Registration does not make an agent available for execution.

## 8. Agent Validation Pipeline

Before publication, the registry must perform several validation stages.

### 8.1 Syntax Validation

- Valid YAML or supported source format.
- Valid frontmatter.
- Valid encoding.
- No malformed fields.

### 8.2 Schema Validation

- Required metadata.
- Valid identifiers.
- Supported field types.
- Valid input/output contracts.
- Valid model profile references.
- Valid capability declarations.
- Valid execution limits.

### 8.3 Dependency Validation

- Model profile exists.
- Required tools exist.
- Required connectors are available.
- Required runtime adapter is supported.
- Dependency versions are compatible.

### 8.4 Security Validation

- No arbitrary executable code.
- No unauthorized tool declarations.
- No secret values embedded in definitions.
- Valid capability references.
- Approved model profiles.
- Required guardrails.
- Tenant ownership and access validation.

A declared tool does not grant the agent permission to use it. Runtime authorization remains mandatory.

### 8.5 Operational Validation

- Maximum iteration limit.
- Maximum tool calls.
- Execution timeout.
- Token limits.
- Cost limits.
- Context constraints.
- Retry configuration.

### 8.6 Validation Results

Each result should contain:

- Validation identifier.
- Severity.
- Rule identifier.
- Field or section reference.
- Description.
- Remediation guidance.

Blocking errors prevent publication.

## 9. Agent Lifecycle

Recommended lifecycle:

```mermaid id="8ak93l"
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Draft: Validation failed
    Validating --> Validated: Validation passed
    Validated --> Published: Publication approved
    Published --> Deprecated: Replacement available
    Published --> Suspended: Security or operational issue
    Suspended --> Published: Reinstated after review
    Deprecated --> Archived
    Suspended --> Archived
    Archived --> [*]
```

### 9.1 Draft

Mutable definition under development.

### 9.2 Validating

Definition is undergoing automated and policy validation.

### 9.3 Validated

Definition passed required checks for a specific revision.

### 9.4 Published

An immutable version available for authorized execution.

### 9.5 Deprecated

Agent remains available for existing references or controlled migration but should not be selected for new workflows by default.

### 9.6 Suspended

Execution is blocked because of a security, compliance, operational, or administrative issue.

Suspension must prevent new executions and follow an explicit policy for currently running executions.

### 9.7 Archived

Retained for audit and historical reference, but unavailable for new execution.

## 10. Agent Versioning

Every published agent version must be immutable.

Recommended versioning convention:

`MAJOR.MINOR.PATCH`

Examples:

- `1.0.0`: Initial published version.
- `1.1.0`: Backward-compatible capability or behavior addition.
- `1.1.1`: Compatible correction.
- `2.0.0`: Breaking contract or behavior change.

Version classification is a governance convention and should not be inferred automatically from every content difference.

### 10.1 Versioned Assets

An execution should reference:

- Agent ID.
- Agent version.
- Definition checksum.
- Model profile version.
- Tool versions where applicable.
- Runtime adapter and version.
- Relevant policy versions.
- Workflow version.

### 10.2 Version Immutability

If an agent definition changes:

1. Create a new draft revision.
2. Validate it.
3. Publish a new version.
4. Preserve the previous version.
5. Update workflow references through an approved change.

Never modify an already published definition in place.

## 11. Agent Discovery

The Agent Catalog should support search and filtering.

Search dimensions:

- Name.
- Description.
- Domain.
- Category.
- Capability.
- Tags.
- Owner.
- Version.
- Lifecycle status.
- Tenant availability.

### 11.1 Capability-Based Discovery

Workflow designers may discover agents based on required capabilities.

Example:

A workflow requires:

- `code.review`
- `security.analysis`

The catalog can return agents declaring those capabilities.

However, capability metadata is discovery information, not authorization.

Before execution, the platform must independently verify:

- Agent availability.
- Tenant access.
- User authorization.
- Tool permissions.
- Policy compatibility.
- Resource limits.

### 11.2 Discovery Ranking

Future catalog improvements may include ranking based on:

- Capability compatibility.
- Evaluation results.
- Reliability.
- Availability.
- Execution cost.
- Owner preference.

Ranking must not override security policies or explicit workflow version references.

## 12. Agent Publication and Promotion

The platform should distinguish publication from environment promotion.

Suggested environments:

- Development.
- Test.
- Staging.
- Production.

Promotion process:

1. Create or select a published candidate.
2. Validate dependencies.
3. Run automated tests.
4. Run security evaluation.
5. Run quality and regression evaluation.
6. Review cost and operational characteristics.
7. Obtain required approval.
8. Promote the exact version.
9. Monitor executions.
10. Roll back availability or references if required.

A production promotion should reference the exact tested artifact, not rebuild a different definition.

## 13. Tenant and Project Availability

Not every published agent should automatically be available to every tenant.

The platform must support:

- Platform-wide agents.
- Tenant-specific agents.
- Project-specific agents.
- Tenant enablement.
- Tenant disablement.
- Environment-specific availability.

The catalog must filter results based on authorization and availability.

Tenant configuration may restrict agent availability but cannot weaken platform security policies.

## 14. Dependency Management

An agent may depend on:

- Model profiles.
- Tool definitions.
- Connector operations.
- Knowledge sources.
- Runtime adapters.
- Policy profiles.
- Evaluation datasets.

The registry should maintain a dependency manifest.

When a dependency changes, the platform should identify affected agents and workflows.

### 14.1 Dependency Compatibility

Before publishing a new agent version, validate:

- Required dependency availability.
- Supported dependency versions.
- Deprecated tool usage.
- Model compatibility.
- Schema compatibility.

### 14.2 Dependency Changes

A dependency change must not silently alter the behavior of an immutable published agent.

Where dependencies are resolved dynamically, the execution record must capture the exact resolved versions.

## 15. Agent Suspension and Emergency Controls

The platform must support immediate suspension.

Possible triggers:

- Security incident.
- Credential compromise.
- Unexpected external side effects.
- Policy violation.
- Cost anomaly.
- Critical quality regression.
- Unsupported dependency.
- Administrative decision.

Suspension behavior:

1. Mark agent unavailable.
2. Block new invocations.
3. Identify running executions.
4. Apply configured termination or safe-stop policy.
5. Revoke or restrict relevant capabilities where required.
6. Record an audit event.
7. Notify responsible owners.
8. Require review before reinstatement.

A suspended agent must not be reactivated merely because a new version is published.

## 16. Rollback Strategy

Rollback must be explicit.

Possible actions:

- Restore previous version as the default for new executions.
- Disable a problematic version.
- Update workflow references through controlled promotion.
- Suspend the agent entirely.

Existing executions should preserve their original version references unless an explicit emergency policy requires termination.

Rollback must not rewrite historical execution records.

## 17. Agent Catalog Frontend

The frontend should provide an Agent Management module.

### 17.1 Agent Catalog

Display:

- Agent name.
- Description.
- Domain.
- Category.
- Owner.
- Latest published version.
- Status.
- Available capabilities.
- Tenant availability.

### 17.2 Agent Details

Display:

- Metadata.
- Definition summary.
- Capabilities.
- Declared tools.
- Model profile.
- Input/output contracts.
- Limits.
- Dependencies.
- Version history.
- Evaluation results.
- Execution history.

### 17.3 Definition Editor

Support:

- YAML/Markdown editing.
- Schema validation.
- Syntax highlighting.
- Validation messages.
- Draft saving.
- Version comparison.
- Publication request.

The editor must not expose secrets or allow arbitrary code execution.

### 17.4 Lifecycle Management

Support:

- Publish.
- Promote.
- Deprecate.
- Suspend.
- Reinstate.
- Archive.

All lifecycle operations require backend authorization and audit.

## 18. APIs

Suggested endpoints:

```http
GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/agents/{agent_id}
PATCH  /api/v1/agents/{agent_id}

GET    /api/v1/agents/{agent_id}/definition
PUT    /api/v1/agents/{agent_id}/draft

POST   /api/v1/agents/{agent_id}/validate
GET    /api/v1/agents/{agent_id}/validation

POST   /api/v1/agents/{agent_id}/publish
GET    /api/v1/agents/{agent_id}/versions
GET    /api/v1/agents/{agent_id}/versions/{version}

POST   /api/v1/agents/{agent_id}/promote
POST   /api/v1/agents/{agent_id}/deprecate
POST   /api/v1/agents/{agent_id}/suspend
POST   /api/v1/agents/{agent_id}/reinstate
POST   /api/v1/agents/{agent_id}/archive

GET    /api/v1/agent-catalog/search
GET    /api/v1/agent-catalog/capabilities
```

API operations must enforce tenant scope, ownership, lifecycle constraints, and authorization.

## 19. Data Model

### Agent

- Agent ID.
- Name.
- Description.
- Owner.
- Domain.
- Category.
- Tenant scope.
- Lifecycle status.
- Created timestamp.

### Agent Version

- Version ID.
- Agent ID.
- Version number.
- Definition reference.
- Definition checksum.
- Validation status.
- Publication status.
- Published by.
- Published timestamp.

### Agent Definition

- Definition ID.
- Version ID.
- Definition content or artifact reference.
- Schema version.
- Metadata.

### Agent Dependency

- Agent version.
- Dependency type.
- Dependency identifier.
- Dependency version or resolution policy.

### Agent Availability

- Agent ID.
- Version or release reference.
- Tenant ID.
- Project ID where applicable.
- Environment.
- Availability status.

### Agent Lifecycle Event

- Event ID.
- Agent ID.
- Version.
- Previous state.
- New state.
- Actor.
- Reason.
- Timestamp.

### Agent Evaluation Reference

- Agent version.
- Evaluation run.
- Dataset version.
- Result.
- Release-gate status.

## 20. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── agent_registry/
    ├── domain/
    │   ├── agent.py
    │   ├── agent_version.py
    │   ├── agent_definition.py
    │   ├── agent_dependency.py
    │   └── lifecycle_state.py
    ├── catalog/
    │   ├── catalog_service.py
    │   ├── search_service.py
    │   └── capability_discovery.py
    ├── registration/
    │   └── registration_service.py
    ├── validation/
    │   ├── syntax_validator.py
    │   ├── schema_validator.py
    │   ├── dependency_validator.py
    │   └── security_validator.py
    ├── versioning/
    │   └── version_manager.py
    ├── lifecycle/
    │   ├── publication_service.py
    │   ├── promotion_service.py
    │   ├── suspension_service.py
    │   └── retirement_service.py
    ├── integrity/
    │   └── definition_integrity.py
    └── api/
        └── routes.py
```

The registry should use existing platform IAM, policy, evaluation, and artifact services rather than duplicating them.

## 21. Security and Governance

The registry is a security-sensitive control-plane component.

Required controls:

- Authenticated registration.
- Ownership verification.
- Tenant isolation.
- Definition schema validation.
- Immutable published versions.
- Integrity checks.
- Restricted publication permissions.
- Restricted promotion permissions.
- Audit of lifecycle changes.
- Secure artifact storage.
- Dependency validation.
- Emergency suspension.

### 21.1 Definition Integrity

Published definitions should have a cryptographic checksum.

The platform should verify definition integrity before loading an agent for execution.

### 21.2 Separation of Duties

Where required by policy, separate:

- Agent author.
- Validator or reviewer.
- Publisher.
- Production approver.

An author must not automatically receive production publication authority.

### 21.3 Permission Boundaries

The registry records declared capabilities.

The IAM and Policy Engine determine actual permissions.

The Agent Runtime and Tool Execution Gateway enforce those permissions.

This prevents an agent author from granting an agent unrestricted enterprise access through a YAML definition.

## 22. Observability

The registry should emit structured lifecycle events.

Examples:

- agent.registered
- agent.definition.updated
- agent.validation.completed
- agent.published
- agent.promoted
- agent.deprecated
- agent.suspended
- agent.reinstated
- agent.archived

Record:

- Agent ID.
- Version.
- Tenant.
- Actor.
- Operation.
- Outcome.
- Timestamp.
- Correlation ID.
- Reason.

Execution traces must reference the exact agent version used.

## 23. Testing Strategy

### Unit Tests

- Definition parsing.
- Schema validation.
- Version comparison.
- Dependency resolution.
- Lifecycle transitions.
- Integrity verification.

### Integration Tests

- Registration.
- Publication.
- Tenant availability.
- Catalog search.
- Dependency validation.
- Lifecycle APIs.

### Security Tests

- Unauthorized publication.
- Cross-tenant agent discovery.
- Definition tampering.
- Capability privilege escalation.
- Unauthorized suspension or reinstatement.
- Access to archived agents.
- Invalid dependency references.

### End-to-End Tests

1. Register an agent.
2. Edit its draft definition.
3. Validate the definition.
4. Correct validation issues.
5. Publish version 1.0.0.
6. Discover the agent in the catalog.
7. Execute it through a workflow.
8. Create version 1.1.0.
9. Validate and promote the new version.
10. Compare versions.
11. Deprecate the previous version.
12. Suspend an agent and verify new executions are blocked.

## 24. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| AGR-001 | Maintain a centralized agent registry. | Must |
| AGR-002 | Provide agent catalog and discovery. | Must |
| AGR-003 | Support agent metadata and ownership. | Must |
| AGR-004 | Support declarative agent definitions. | Must |
| AGR-005 | Validate definitions against versioned schemas. | Must |
| AGR-006 | Validate model and tool dependencies. | Must |
| AGR-007 | Validate security and operational configuration. | Must |
| AGR-008 | Support immutable published versions. | Must |
| AGR-009 | Maintain agent lifecycle states. | Must |
| AGR-010 | Support agent publication. | Must |
| AGR-011 | Support environment promotion. | Should |
| AGR-012 | Support agent suspension. | Must |
| AGR-013 | Support deprecation and archival. | Must |
| AGR-014 | Support rollback to a previous version. | Must |
| AGR-015 | Support tenant-specific agent availability. | Must |
| AGR-016 | Support capability-based discovery. | Must |
| AGR-017 | Maintain dependency manifests. | Must |
| AGR-018 | Verify definition integrity. | Must |
| AGR-019 | Record lifecycle audit events. | Must |
| AGR-020 | Integrate with Evaluation and release gates. | Must |
| AGR-021 | Provide version comparison. | Should |
| AGR-022 | Support controlled definition import. | Should |
| AGR-023 | Prevent definitions from granting permissions. | Must |
| AGR-024 | Preserve exact agent versions in execution records. | Must |

## 25. Implementation Roadmap

### Phase 1 — Registry Foundation

- Define agent domain model.
- Implement definition storage.
- Implement registration API.
- Implement schema validation.
- Implement tenant ownership.

### Phase 2 — Versioning and Lifecycle

- Implement immutable versions.
- Implement lifecycle state machine.
- Implement publication.
- Implement deprecation and archival.
- Implement integrity checks.

### Phase 3 — Catalog and Discovery

- Build agent catalog UI.
- Implement search and filtering.
- Add capability discovery.
- Add agent detail pages.
- Add version history.

### Phase 4 — Governance and Promotion

- Integrate policy engine.
- Integrate evaluation release gates.
- Add environment promotion.
- Add suspension and reinstatement.
- Add audit history.

### Phase 5 — Advanced Registry Features

- Repository synchronization.
- Dependency impact analysis.
- Advanced version comparison.
- Tenant-specific catalog configuration.
- Advanced discovery ranking.

## 26. Definition of Done

The Agent Catalog and Registry are ready when:

- Agents can be registered.
- Definitions are validated.
- Published versions are immutable.
- Lifecycle transitions are enforced.
- Agent ownership and tenant scope are verified.
- Capabilities are discoverable.
- Dependencies are recorded.
- Execution references exact versions.
- Suspension blocks new executions.
- Promotion is controlled.
- Lifecycle changes are audited.
- Definitions cannot grant unauthorized permissions.

## 27. Open Architecture Decisions

| Decision | Status |
|---|---|
| Agent definition storage format | Markdown + YAML proposed |
| Definition artifact storage | Database or object storage to finalize |
| Definition schema versioning | To define |
| Semantic versioning enforcement | To define |
| Git repository synchronization | Optional future capability |
| Agent search technology | PostgreSQL initially; evaluate later |
| Production promotion approvals | To define |
| Tenant-specific agent customization | To define |
| Definition signing strategy | To evaluate |
| Registry availability and caching | To design |

---

**Architecture decision:** The Agent Harness will implement a centralized Agent Registry and Catalog with immutable published versions, controlled lifecycle transitions, tenant-aware discovery, dependency validation, and auditable promotion. Agent definitions describe behavior and declared capabilities but never grant authorization. The Agent Runtime remains responsible for execution, while IAM and the Policy Engine remain authoritative for permissions.
