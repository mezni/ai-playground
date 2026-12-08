# Feature Specification: Backend & Generator (Weeks 1–3)

**Feature Branch**: `[###-backend-generator]`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Backend & Generator (Weeks 1–3) use Here is the Agent Foundry repository file structure across the monorepo / workspace (frontend, backend + shared generator-core, infra, and pre-build specs). It aligns with the UI-first frontend folder layout (app, layouts, features, pages, stores, services, types), the 7-stage generator-core pipeline, PostgreSQL/RLS migrations, and the custom/ hook preservation model."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.

  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Initialize Agent Project from Specification (Priority: P1)

As a developer, I can initialize a new agent project from an AgentSpec specification, so that I can quickly bootstrap a new agent with proper project structure.

**Why this priority**: P1 - This is the foundational capability enabling all other agent workflows; without project initialization, no other agent operations are possible.

**Independent Test**: Can be fully tested by providing a valid agent.yaml specification and verifying that the complete project tree is generated with all expected files and directories.

**Acceptance Scenarios**:

1. **Given** a valid agent.yaml specification conforming to the v1 JSON schema, **When** the generator-core parse stage processes it, **Then** the system produces a validated AgentSpec object with schema compliance confirmed and any secrets flagged for review.

2. **Given** a validated AgentSpec, **When** the resolve stage completes module version resolution, dependency conflict detection, and lifecycle assessment, **Then** the system generates a complete dependency graph with no unresolvable conflicts and all version constraints satisfied.

3. **Given** a resolved AgentSpec, **When** the validate stage evaluates readiness scoring and profile blocker rules, **Then** the system produces a readiness score with all critical blockers identified and documented.

### User Story 2 - Manage Agent Projects via API (Priority: P2)

As a user, I can create, read, update, and delete agent projects through the API, so that I can manage the agent lifecycle across the platform.

**Why this priority**: P2 - Project management is essential for operational workflows but builds upon the core initialization capability established in P1.

**Independent Test**: Can be tested by making API calls to the projects endpoint with various operations and verifying correct responses and state changes.

**Acceptance Scenarios**:

1. **Given** an authenticated session, **When** a POST request is made to create a new agent project, **Then** the system persists the project with correct metadata and returns the project identifier with 201 status.

2. **Given** an existing agent project identifier, **When** a GET request is made to retrieve project details, **Then** the system returns complete project information including associated designs, validation runs, and artifact references.

3. **Given** an existing agent project, **When** a PUT request is made to update project metadata, **Then** the system updates the project and reflects changes across associated runs and artifacts.

### User Story 3 - Configure RLS Policies and Indexes (Priority: P3)

As an administrator, I can configure Row Level Security policies and database indexes, so that tenant data isolation and query performance are properly enforced.

**Why this priority**: P3 - RLS and indexing are infrastructure requirements that support the multi-tenant architecture but are not part of the core agent generation workflow.

**Independent Test**: Can be tested by verifying that RLS policies correctly restrict query results per tenant and that indexes improve query performance as measured by execution time.

**Acceptance Scenarios**:

1. **Given** a multi-tenant agent deployment, **When** RLS policies are applied via the migration system, **Then** all queries to agent data are automatically filtered by tenant_id and no cross-tenant data leakage occurs.

2. **Given** frequently-accessed query patterns on agent data, **When** database indexes are created via the seed rules, **Then** query execution times are reduced to within acceptable thresholds for interactive use.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST parse YAML/JSON agent specifications and validate against the canonical agentfoundry.io/v1 JSON schema, flagging any schema violations or secret scan matches.

- **FR-002**: System MUST resolve module versions, detect dependency conflicts, and assess lifecycle compatibility across the agent's dependency graph.

- **FR-003**: System MUST evaluate readiness scoring using weighted math from the readiness rules profile, identifying profile blocker rules that prevent generation.

- **FR-004**: System MUST generate a file manifest and custom/ preservation plan that maps existing custom stubs and hooks to the new project tree.

- **FR-005**: System MUST render the target project tree from the AgentSpec, producing the complete directory structure including base templates, custom stubs, and Kubernetes configuration.

- **FR-006**: System MUST perform AST/static/security/hook verification on the generated project, checking for common security issues, validated custom hooks, and structural correctness.

- **FR-007**: System MUST archive the bundled project as a checksum-verified package, generating reports that include all file checksums, generation metadata, and readiness findings.

- **FR-008**: System MUST provide a REST API v1 for agent project management, including endpoints for creating, retrieving, updating, and deleting projects, designs, registries, validation runs, and artifacts.

- **FR-009**: System MUST apply PostgreSQL Row Level Security policies and create indexes for tenant data isolation and query performance, as defined in the migration scripts.

- **FR-010**: System MUST preserve custom/ hook patterns from the original specification, ensuring that user-defined hooks and stubs are maintained across the generation pipeline.

## Key Entities *(include if feature involves data)*

- **AgentSpec**: The agent specification driving all generation - represents the single source of truth for agent configuration, behavior, and output. Derived from `agent.yaml` and validated against the v1 JSON schema.

- **Project**: An agent project instance with metadata including title, description, profile tier (prototype/standard/regulated), version, and governance metadata. Tracks the project through its lifecycle.

- **Design**: An agent design configuration representing a specific visual and behavioral configuration. Links to an AgentSpec and generates the project tree.

- **Tenant**: A multi-tenant isolation unit with its own database schema partition. RLS policies ensure query results are filtered by tenant_id.

- **ValidationRun**: An execution of the validation pipeline against an AgentSpec, producing a readiness score, blocker identification, and findings report.

- **GovernanceAudit**: An audit record tracking governance compliance checks, including validation rule evaluation, RLS policy applicability, and profile tier conformance.

- **RegistryEntry**: A catalogued module, template, or dependency discovered from and referencing the central Registry, ensuring consistent capability extension across the platform.

- **CustomHook**: A user-defined hook or stub preserved in the custom/ directory, maintained across the generation pipeline per the hook preservation model.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can initialize an agent project from a specification in under 5 minutes from specification input to project generation.

- **SC-002**: System supports 100 concurrent agent generation runs without degradation of readiness scoring or dependency resolution.

- **SC-003**: 95% of agent specifications pass readiness validation on the first attempt, with critical blockers identified and resolvable.

- **SC-004**: RLS policies are correctly applied to all tenant data isolation, with zero cross-tenant data leakage in multi-tenant deployments.

- **SC-005**: Custom/ hooks from the original specification are preserved with 100% fidelity across the 7-stage generation pipeline.

- **SC-006**: Schema validation catches 100% of agent specification format errors and secret scan matches on initial parse.

## Assumptions

- Users provide AgentSpec specifications that conform to the canonical agentfoundry.io/v1 JSON schema.
- PostgreSQL database is available and accessible for migrations, seed data, and RLS policy enforcement.
- The shared generator-core engine's 7-stage pipeline stages execute in the defined order with no inter-stage dependencies beyond the output of the previous stage.
- Custom/ hooks follow the preservation model and are compatible with the base template structure.
- Multi-tenant deployments use PostgreSQL schema-level isolation with RLS policies enforced at the database level.
- Agent specifications may reference modules and dependencies available through the central Registry.
- The UI-first frontend folder layout (app, layouts, features, pages, stores, services, types) aligns with the generated project tree structure.
- Profile tiers (prototype, standard, regulated) have baseline controls that must be adhered to during generation.