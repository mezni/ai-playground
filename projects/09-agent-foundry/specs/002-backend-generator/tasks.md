# Tasks: Backend & Generator (Weeks 1–3)

**Feature**: Backend & Generator (Weeks 1–3)  
**Feature Directory**: specs/002-backend-generator  
**Branch**: 002-backend-generator  
**Priority Order**: P1 → P2 → P3  

**Input**: Design documents from `/specs/002-backend-generator/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/  
**Tests**: Tests are OPTIONAL - only include if explicitly requested.  

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.  

## Format: `- [ ] T### [P?] [Story] Description`

**Format Components**:
1. **Checkbox**: ALWAYS start with `- [ ]` (markdown checkbox)
2. **Task ID**: Sequential number (T001, T002, T003...) in execution order
3. **[P] marker**: Include ONLY if task is parallelizable (different files, no dependencies on incomplete tasks)
4. **[Story] label**: REQUIRED for user story phase tasks only
   - Format: [US1], [US2], [US3] (maps to user stories from spec.md)
   - Setup phase: NO story label
   - Foundational phase: NO story label
   - User Story phases: MUST have story label
   - Polish phase: NO story label
5. **Description**: Clear action with exact file path

**Examples**:
- ✅ CORRECT: `- [X] T001 Create project structure per implementation plan`
- ✅ CORRECT: `- [ ] T005 [P] Implement authentication middleware in src/middleware/auth.py`
- ✅ CORRECT: `- [ ] T012 [P] [US1] Create User model in src/models/user.py`
- ✅ CORRECT: `- [ ] T014 [US1] Implement UserService in src/services/user_service.py`
- ❌ WRONG: `- [ ] Create User model` (missing ID and Story label)
- ❌ WRONG: `T001 [US1] Create model` (missing checkbox)
- ❌ WRONG: `- [ ] [US1] Create User model` (missing Task ID)
- ❌ WRONG: `- [ ] T001 [US1] Create model` (missing file path)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project structure per implementation plan
- [X] T002 Initialize Python project with Pydantic v2, FastAPI, pytest dependencies
- [X] T003 [P] Configure linting (ruff) and formatting (black) tools

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Setup PostgreSQL database with RLS migration scripts (infra/db/migrations/001-004)
- [X] T005 [P] Implement authentication/authorization framework (Entra ID OIDC & RBAC checks) in backend/middleware/auth.py
- [X] T006 [P] Setup API routing and middleware structure (FastAPI) in backend/api/v1/
- [X] T007 Create base models that all stories depend on (AgentSpec parsing model in src/models/agent_spec.py)
- [X] T008 Configure error handling and logging infrastructure (structured logging, error responses)
- [X] T009 Setup environment configuration management (.env templates, settings configuration)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Initialize Agent Project from Specification (Priority: P1) 🎯 MVP

**Goal**: Users can initialize a new agent project from an AgentSpec specification, so that they can quickly bootstrap a new agent with proper project structure.

**Independent Test**: Can be fully tested by providing a valid agent.yaml specification and verifying that the complete project tree is generated with all expected files and directories.

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T010 [P] [US1] Contract test for schema validation in tests/contract/test_schema_validation.py
- [X] T011 [P] [US1] Integration test for project initialization workflow in tests/integration/test_project_init.py

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create AgentSpec model in src/models/agent_spec.py (Pydantic v2 model conforming to v1 JSON schema)
- [ ] T013 [P] [US1] Create Project model in src/models/project.py (project instance metadata with tenant_id, profile_tier, version)
- [X] T014 [US1] Implement Parse stage in src/stages/parse.py (YAML/JSON parse, schema & secret scan per FR-001, THR-010)
- [X] T015 [US1] Implement Resolve stage in src/stages/resolve.py (module versions, deps, conflicts & lifecycle per FR-002)
- [X] T016 [US1] Implement Validate stage in src/stages/validate.py (readiness scoring & profile blocker evaluation per FR-003)
- [X] T017 [US1] Implement Generate stage in src/stages/generate.py (render target project tree per FR-005, base templates, custom stubs, k8s config)
- [X] T018 [US1] Implement Verify stage in src/stages/verify.py (AST/static/security/hook verification per FR-006)
- [X] T019 [US1] Implement Package stage in src/stages/package.py (archive bundle, checksums & reports per FR-007)
- [ ] T020 [US1] [P] Preserve custom/ hook patterns across generation pipeline per FR-010 (map existing custom stubs to new project tree)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Manage Agent Projects via API (Priority: P2)

**Goal**: Users can create, read, update, and delete agent projects through the API, so that they can manage the agent lifecycle across the platform.

**Independent Test**: Can be tested by making API calls to the projects endpoint with various operations and verifying correct responses and state changes.

### Tests for User Story 2 (OPTIONAL - only if tests requested) ⚠️

- [X] T021 [P] [US2] Contract test for POST /api/v1/projects in tests/contract/test_projects.py
- [X] T022 [P] [US2] Contract test for GET /api/v1/projects/{project_id} in tests/contract/test_projects.py
- [X] T023 [P] [US2] Contract test for PUT /api/v1/projects/{project_id} in tests/contract/test_projects.py

### Implementation for User Story 2

- [X] T024 [P] [US2] Implement POST /api/v1/projects endpoint in main.py (create project) (create new agent project, persist with correct metadata, return 201 status)
- [X] T025 [P] [US2] Implement GET /api/v1/projects/{project_id} endpoint in main.py (retrieve project) (retrieve complete project information including designs, validation runs, artifact references)
- [X] T026 [P] [US2] Implement PUT /api/v1/projects/{project_id} endpoint in main.py (update project) (update project metadata, reflect changes across associated runs and artifacts)
- [X] T027 [US2] Add RLS policy enforcement for tenant data isolation on all project API endpoints
- [X] T028 [US2] Add validation and error handling for all project API endpoints (schema validation, input sanitization)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Configure RLS Policies and Indexes (Priority: P3)

**Goal**: Administrators can configure Row Level Security policies and database indexes, so that tenant data isolation and query performance are properly enforced.

**Independent Test**: Can be tested by verifying that RLS policies correctly restrict query results per tenant and that indexes improve query performance as measured by execution time.

### Tests for User Story 3 (OPTIONAL - only if tests requested) ⚠️

- [X] T029 [P] [US3] Contract test for RLS policy verification in tests/contract/test_rls.py
- [X] T030 [P] [US3] Integration test for tenant data isolation in tests/integration/test_rls_isolation.py

### Implementation for User Story 3

- [X] T031 [P] [US3] Apply RLS policies via migration system (infra/db/migrations/004_rls_policies_and_indexes.sql, per FR-009)
- [X] T032 [P] [US3] Create database indexes for frequently-accessed query patterns (infra/db/seed/rls_policies.py, per FR-009)
- [X] T033 [US3] Implement tenant data isolation verification in validation scripts (verify zero cross-tenant data leakage per SC-004)
- [X] T034 [US3] Test cross-tenant data leakage prevention (verify zero leakage in multi-tenant deployment per SC-004)

**Checkpoint**: All user stories should now be independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T035 [P] Documentation updates in docs/ (specification governance, RLS policies, custom/ hook preservation model)
- [X] T036 Code cleanup and refactoring across all 7-stage generator-core pipeline stages (parse, resolve, validate, plan, generate, verify, package)
- [X] T037 [P] Performance optimization across all generation-core pipeline stages (target: under 5-minute project initialization per SC-001)
- [X] T038 [P] Security hardening (ENTRA ID OIDC integration, RBAC checks, secret scanning per FR-001, Safe by Default principle)
- [X] T039 [P] Run quickstart.md validation for all user stories (5 end-to-end validation scenarios)
- [X] T039 [P] Additional unit tests in tests/unit/ for all pipeline stages (if tests requested)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories (standalone, MVP)
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementing
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Contract test for schema validation in tests/contract/test_schema_validation.py"
Task: "Integration test for project initialization workflow in tests/integration/test_project_init.py"

# Launch all models for User Story 1 together:
Task: "Create AgentSpec model in src/models/agent_spec.py"
Task: "Create Project model in src/models/project.py"

# Launch all pipeline stages for User Story 1 together:
Task: "Implement Parse stage in src/stages/parse.py"
Task: "Implement Resolve stage in src/stages/resolve.py"
Task: "Implement Validate stage in src/stages/validate.py"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence