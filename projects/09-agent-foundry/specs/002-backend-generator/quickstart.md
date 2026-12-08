# Quickstart Validation Guide: Backend & Generator (Weeks 1–3)

**Purpose**: Runnable validation scenarios that prove the feature works end-to-end. 
Use links or references to contracts and data model details instead of duplicating them.

## Prerequisites

- PostgreSQL database running with the migration scripts applied (infra/db/migrations/ 001-004)
- AgentSpec specification conforming to agentfoundry.io/v1 JSON schema (see `specs/002-backend-generator/spec.md` for requirements)
- Python 3.11+ environment with dependencies: Pydantic v2, pytest, FastAPI
- Access to the REST API v1 at `http://localhost:8000/api/v1`
- WebSocket endpoint available at `ws://localhost:8000/ws/v1/{project_id}`
- Entra ID OIDC token for API authentication

## Validation Scenarios

### Scenario 1: Initialize Agent Project from Specification (P1)

**Goal**: Verify that a valid AgentSpec can be processed through the 7-stage generator-core pipeline.

**Steps**:
1. Prepare a valid `agent.yaml` specification that conforms to the v1 JSON schema
2. Use the parse stage to validate the specification and flag any schema violations or secret scan matches
   - *Reference*: FR-001, SC-006
3. Use the resolve stage to complete module version resolution, dependency conflict detection, and lifecycle assessment
   - *Reference*: FR-002
4. Use the validate stage to evaluate readiness scoring and profile blocker rules
   - *Reference*: FR-003
5. Use the generate stage to render the target project tree from the AgentSpec
   - *Reference*: FR-005
6. Use the verify stage to perform AST/static/security/hook verification on the generated project
   - *Reference*: FR-006
7. Use the package stage to archive the bundled project as a checksum-verified package
   - *Reference*: FR-007

**Expected Outcome**: Complete project tree generated with all expected files and directories, checksum-verified package produced, readiness score with critical blockers identified and documented.

**Success Criteria**: SC-001 (project initialization in under 5 minutes), SC-003 (95% first-attempt pass rate), SC-006 (schema validation catches 100% of format errors).

---

### Scenario 2: Manage Agent Projects via API (P2)

**Goal**: Verify CRUD operations on agent projects through the REST API v1.

**Steps**:
1. Obtain an Entra ID OIDC token with appropriate RBAC permissions
2. Create a new project via POST /api/v1/projects with a valid AgentSpec reference
   - *Reference*: API v1 contract: POST /api/v1/projects
3. Retrieve the created project via GET /api/v1/projects/{project_id}
   - *Reference*: API v1 contract: GET /api/v1/projects/{project_id}
4. Update the project metadata via PUT /api/v1/projects/{project_id}
   - *Reference*: API v1 contract: PUT /api/v1/projects/{project_id}
5. Verify the updates are reflected in the GET response
6. List projects associated with a tenant (if applicable)

**Expected Outcome**: Project created with 201 status, metadata retrievable via GET, updates persisting across requests, correct tenant isolation.

**Success Criteria**: FR-008 (REST API v1 for project management), SC-004 (RLS policies correct, zero cross-tenant data leakage).

---

### Scenario 3: Configure RLS Policies and Indexes (P3)

**Goal**: Verify that Row Level Security policies are correctly applied and improve query performance.

**Steps**:
1. Ensure PostgreSQL is running with the migration scripts applied (001-004)
2. Apply RLS policies via the migration system
3. Verify tenant data isolation by querying agent data as different tenants and confirming results are filtered by tenant_id
4. Create database indexes via the seed rules for frequently-accessed query patterns
5. Measure query execution times before and after index creation

**Expected Outcome**: All queries to agent data are automatically filtered by tenant_id with no cross-tenant data leakage. Query execution times reduced to within acceptable thresholds for interactive use.

**Success Criteria**: SC-004 (RLS policies correct, zero cross-tenant data leakage), SC-002 (100 concurrent runs without degradation).

---

### Scenario 4: Custom/ Hook Preservation Verification

**Goal**: Verify that custom/ hooks from the original specification are preserved with 100% fidelity across the generation pipeline.

**Steps**:
1. Define a custom hook in the AgentSpec's custom/ directory
2. Run the full 7-stage generation pipeline
3. Verify the hook is present in the generated project's custom/ directory
4. Verify the hook functions correctly (execution, parameters, return values)

**Expected Outcome**: Custom/ hooks maintained with 100% fidelity across the 7-stage generation pipeline (SC-005).

**Success Criteria**: SC-005 (custom/ hooks preserved with 100% fidelity), FR-010 (custom/ hook preservation across generation pipeline).

---

### Scenario 5: End-to-End Workflow

**Goal**: Verify the complete agent lifecycle from specification to generated project with API management and RLS enforcement.

**Steps**:
1. Create an AgentSpec specification with valid schema and no secret scan matches
2. Initialize a project from the specification (7-stage pipeline)
3. Manage the project via REST API v1 (create, read, update)
4. Verify RLS policies are enforced on the project's data
5. Verify custom/ hooks are preserved in the generated project
6. Monitor generation progress via WebSocket events
7. Run validation and verify readiness score

**Expected Outcome**: Complete end-to-end workflow functioning correctly, from specification input to generated project with all governance, API, and custom/ hook requirements met.

**Success Criteria**: All SC-001 through SC-006 measurable outcomes satisfied.

## Notes

- All validation scenarios should be run in a test environment before production deployment
- The WebSocket events provide real-time generation progress monitoring
- RLS policy verification should be performed as part of any multi-tenant deployment
- Custom/ hook preservation is critical for maintaining user-defined behavior across generation