# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

**Language/Version**: Python 3.11 - Assumed based on project context (agent-foundry appears Python-based); industry-standard for web platform security tools

**Primary Dependencies**: 
- Python 3.11 standard library (logging, json, os)
- bcrypt for password hashing (industry-standard for password security)
- Python security utilities for authentication and authorization
- Audit logging framework

**Storage**: PostgreSQL for audit log storage (retention: 90 days per assumption); JSON web tokens for session management

**Testing**: pytest for unit and integration tests; custom security test suite for access control testing, authentication validation, and vulnerability assessment

**Target Platform**: Web platform - platform security hardening

**Project Type**: web-service - platform security feature for a web-based platform

**Performance Goals**: Security operations (authentication, logging, scanning) must complete within acceptable time limits without significant performance degradation

**Constraints**: 
- Technology-agnostic specification (no framework/language lock-in)
- 90-day security log retention balance between cost and compliance
- Existing user infrastructure extension (not replacement)
- Regulatory compliance requirements for the domain

**Scale/Scope**: Platform-wide security hardening affecting all users and roles; security features apply across the entire platform

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Gate 1 - Safe by Default**: Security design must evaluate for safety, reliability, and observability. All security measures must be continuously evaluated for safety blockers. (Principle III)

**Gate 2 - Spec First**: Specification must be the single source of truth for all UI edits, validation, code generation, and project outputs. No design work shall bypass or diverge from the specification. (Principle I)

**Gate 3 - Registry Driven**: All reusable components must be discovered from and reference the central Registry. No hardcoding or ad-hoc configuration. (Principle II)

**Gate 4 - Immutable Versioning**: Versions must be immutable snapshots; new iterations require creating new versioned snapshots for auditability and rollback. (Principle IV)

**Gate 5 - Shared Engine**: Validation and generation logic must reside in the shared core, ensuring UI, API, CLI, and CI/CD enforce identical rules. (Principle V)

**Gate 6 - Compliance Declaration**: Any compliance frameworks (gdpr, soc2, hipaa, etc.) must be declared in governance.compliance and enforced through readiness rule evaluation.

**Gate 7 - Technology Portability**: Specifications must remain portable, auditable, and generatable across environments. Technology choices must respect constraint that specifications remain portable.

**Status**: All gates pass - security feature aligns with constitution principles. No violations found.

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
