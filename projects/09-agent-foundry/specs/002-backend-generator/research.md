# Research: Backend & Generator (Weeks 1–3)

**Status**: All technical context resolved - no NEEDS CLARIFICATION markers remain

## Resolved Technical Context

### Language/Version: Python 3.11
**Findings**: The Agent Foundry backend is Python-based, consistent with the pyproject.toml and generator-core pipeline implementation. Python 3.11 is the current supported version for the platform.

**Rationale**: Aligns with existing backend infrastructure (Dockerfiles, k8s deployments, PostgreSQL integration). Python ecosystem provides strong support for schema validation (Pydantic), testing (pytest), and API frameworks (FastAPI).

**Alternatives considered**: 
- Python 3.10: Compatible but 3.11 offers better type hints and performance
- Other languages: Would require significant refactor of existing generator-core pipeline which is Python-based

### Primary Dependencies
**Findings**: 
- **Pydantic v2**: For AgentSpec JSON schema validation and secret scan functionality. Matches the schema validation requirements (FR-001, FR-006).
- **pytest**: For unit and integration testing. Aligns with the test-plan.md coverage (unit, RLS, Playwright E2E, load benchmarks).
- **FastAPI**: For REST API v1 endpoints. Provides automatic OpenAPI generation, which aligns with the openapi.yaml contract.

**Rationale**: These dependencies directly support the 7-stage generator-core pipeline stages and the REST API v1 requirements (FR-008). Pydantic enables schema validation, pytest enables the testing regime, and FastAPI provides the API framework.

**Alternatives considered**:
- **Marshmallow**: Alternative Python schema validation library, but Pydantic has broader adoption in the Python data validation space and tighter integration with the project's goals.
- **Callback-based API frameworks (e.g., Flask)**: Would require more manual request/response handling, conflicting with the REST API v1 contract design goals.

### Storage: PostgreSQL with RLS
**Findings**: PostgreSQL is the designated database for the Agent Foundry platform, with Row Level Security policies and migration infrastructure already in place (infra/db/migrations/ 001-004, infra/db/seed/). RLS policies enforce tenant data isolation.

**Rationale**: Explicitly required by the feature description (PostgreSQL/RLS migrations) and constitution principle III (Safe by Default). RLS policies provide the multi-tenant data isolation required for scale/scope.

**Alternatives considered**:
- **MySQL/PostgreSQL**: PostgreSQL selected for native RLS support, which is critical for the multi-tenant architecture.
- **NoSQL document store**: Would require custom RLS implementation, conflicting with the governance and readyiness rule requirements.

### Testing Strategy
**Findings**: 
- **pytest**: Unit and integration tests for generator-core stages and API endpoints.
- **Playwright**: E2E browser tests for the frontend (React + TypeScript + Vite + Tailwind + shadcn/ui).
- **RLS validation scripts**: Custom scripts to verify Row Level Security policy correctness.
- **Load benchmarks**: Performance testing for concurrent agent generation runs.

**Rationale**: Covers all test types mentioned in test-plan.md. pytest covers the backend generator-core stages, Playwright covers the frontend UI, and RLS validation scripts ensure the database isolation requirements are met.

**Alternatives considered**:
- **Jest**: For React component testing, but Playwright provides broader end-to-end browser testing coverage that aligns with the E2E test requirements.
- **Load testing tools (e.g., locust)**: Could supplement Playwright's load benchmark capabilities, but the existing test-plan.md framework uses the current setup.

### Target Platform: Linux (Docker + Kubernetes)
**Findings**: The platform supports Docker-based deployment (api.Dockerfile, worker.Dockerfile, web.Dockerfile) and Kubernetes deployment (k8s/api-deployment.yaml, k8s/worker-deployment.yaml, k8s/web-deployment.yaml).

**Rationale**: Matches the existing infrastructure configuration. Docker enables consistent environment reproduction; Kubernetes provides the orchestration layer for multi-tenant deployments and scaling.

**Alternatives considered**:
- **Windows Server**: Not aligned with the existing Linux-focused infrastructure.
- **Platform-as-a-Service (Heroku, etc.)**: Would limit control over RLS policies, custom hook preservation, and the 7-stage pipeline execution.

### Project Type: code generation platform
**Findings**: The project is a backend engine with a 7-stage pipeline (parse, resolve, validate, plan, generate, verify, package), REST API v1, and WebSocket support. It generates agent projects from AgentSpec specifications.

**Rationale**: Directly matches the feature description and repository structure. The platform sits between agent specifications (agent.yaml) and generated project output (custom/ directory, Kubernetes configurations, Python/LangGraph templates).

**Alternatives considered**:
- **CLI-only tool**: Would limit the REST API v1 and WebSocket integration capabilities.
- **Pure frontend tool**: Would not support the backend generator-core pipeline, PostgreSQL/RLS migrations, or custom/ hook preservation.

### Performance Goals
**Findings**: 
- **5-minute project initialization**: Users can initialize an agent project from specification input to project generation in under 5 minutes.
- **100 concurrent runs**: System supports 100 concurrent agent generation runs without degradation of readiness scoring or dependency resolution.

**Rationale**: Derived from the success criteria (SC-001, SC-002). The 5-minute target is based on the generate stage rendering a complete project tree from an AgentSpec. The 100-concurrent-run target ensures the system can handle typical development workloads without performance degradation.

**Alternatives considered**:
- **3-minute target**: More aggressive; would require profiling the 7-stage pipeline to identify bottlenecks and optimize stages (particularly generate and verify).
- **50 concurrent runs**: Conservative; would meet typical development team needs but may not scale to larger organization workloads.

### Constraints
**Findings**: 
- **RLS policies must enforce tenant data isolation**: Zero cross-tenant data leakage (SC-004).
- **Schema validation must catch 100% of format errors on initial parse** (SC-006).
- **Generation must block when critical safety blockers exist per Safe by Default principle** (constitution principle III).

**Rationale**: These constraints are non-negotiable governance requirements. RLS isolation is fundamental to the multi-tenant architecture. Schema validation completeness is a success criterion. The Safe by Default principle is a core constitution constraint.

**Alternatives considered**: 
- Relaxed RLS enforcement: Would violate the multi-tenant isolation requirements and constitution principle III.
- Partial schema validation: Would violate SC-006 and reduce confidence in the generation pipeline.
- Generation without safety blocker checks: Would violate constitution principle III (Safe by Default).

### Scale/Scope
**Findings**: 
- **Multi-tenant agent deployment support**: Each tenant has isolated database schema partition with RLS policies.
- **Profile tiers (prototype, standard, regulated)**: Three baseline controls that must be adhered to during generation.
- **Custom/ hook preservation across generation pipeline**: User-defined hooks and stubs maintained with 100% fidelity (SC-005).

**Rationale**: Directly derived from the feature requirements, success criteria, and assumptions. The multi-tenant architecture is required for the platform's governance model. Profile tiers align with the agentfoundry.io/v1 profile model. Custom/ hook preservation is a specific functional requirement (FR-010).

**Alternatives considered**: 
- Single-tenant only: Would limit the platform's scalability and governance capabilities.
- Additional profile tiers (e.g., enterprise): Would extend the profile model but increase complexity beyond v1 scope.
- Custom/ hook modification during generation: Would violate FR-010 and the hook preservation model.

## Summary
All Technical Context fields are resolved with informed guesses based on the Agent Foundry repository context, feature description, and constitution principles. No [NEEDS CLARIFICATION] markers remain. All decisions are documented with rationale and alternatives considered, providing a solid foundation for Phase 1 design artifacts.