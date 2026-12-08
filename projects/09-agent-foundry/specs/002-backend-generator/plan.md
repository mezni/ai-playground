# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: Python 3.11

**Primary Dependencies**: Python 3.11, Pydantic v2 for schema validation, pytest for unit testing, FastAPI for REST API v1 endpoints

**Storage**: PostgreSQL (with RLS policies and migration system)

**Testing**: pytest for unit/integration tests, Playwright for E2E browser tests, RLS validation scripts

**Target Platform**: Linux (Docker + Kubernetes deployment via docker-compose and k8s yamls)

**Project Type**: code generation platform (backend engine with 7-stage pipeline, REST API v1, WebSocket support)

**Performance Goals**: Users can initialize an agent project from a specification in under 5 minutes; system supports 100 concurrent agent generation runs without degradation

**Constraints**: RLS policies must enforce tenant data isolation; schema validation must catch 100% of format errors on initial parse; generation must block when critical safety blockers exist per Safe by Default principle

**Scale/Scope**: Multi-tenant agent deployment support; profile tiers (prototype, standard, regulated); custom/ hook preservation across generation pipeline

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Gate Evaluations

- **I. Spec First ✓**: AgentSpec is the single source of truth for all generation outputs. The specification drives visual canvas, inspector forms, and automated outputs. No design work bypasses the specification.

- **II. Registry Driven ✓**: All reusable components, modules, schemas, templates, dependencies, and rules must be discovered from and reference the central Registry. No hardcoded ad-hoc configurations.

- **III. Safe by Default ✓**: Every design must be continuously evaluated for safety, reliability, observability, and delivery readiness. Generation must be blocked when critical safety blockers exist, regardless of overall readiness score or profile configuration. No agent may be generated without passing all blocker-gated readiness rules for its profile tier.

- **IV. Immutable Versioning ✓**: Versions are immutable snapshots; a saved version must never be modified in place. New iterations require creating new versioned snapshots, enabling auditability, deterministic generation, and rollback capabilities.

- **V. Shared Engine ✓**: Validation and generation logic resides in the shared core (generator-core 7-stage engine), ensuring that UI, API, CLI, and CI/CD enforce identical rules. No duplicated or divergent validation logic across interfaces.

### Constitution Check: PASS
All 5 core principles are satisfied. Gates clear for Phase 0 research.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
