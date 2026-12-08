# Data Model: Frontend & UX - Agent Foundry

**Created**: 2026-12-03
**Feature**: specs/001-frontend-ux
**Based on**: Feature specification (specs/001-frontend-ux/spec.md)

## Entity: User

**Description**: Represents the authenticated individual interacting with the Agent Foundry platform.

**Fields**:
- `id`: String (UUID) — unique user identifier; primary key
- `email`: String (email format) — user's email address; used for authentication per FR-006 clarification (Option A)
- `name`: String — display name; optional for prototype profile
- `role`: String — user role; values: `builder`, `reviewer`, `administrator`; maps to constitution Principle III safe controls
- `profile`: String — governance profile; values: `prototype`, `standard`, `regulated`; per agentfoundry.io/v1 metadata
- `theme`: String — UI theme preference; values: `light`, `dark`; stored in localStorage per FR-005
- `lastVisit`: ISO timestamp — last platform access time; used for retention tracking per FR-007 (30-day)
- `retentionExpiry`: ISO timestamp — preference expiry time (30 days from creation or last visit); aligns with FR-007
- `createdAt`: ISO timestamp — account creation time; immutable snapshot per constitution Principle IV
- `updatedAt`: ISO timestamp — last profile/configuration update; tracked for auditability

**Relationships**:
- **Owns**: Multiple Agent entities (one-to-many)
- **Authenticated via**: email/password combination (per user clarification Q1 Option A)
- **Profile scoped**: Governance rules and readiness evaluations apply per profile tier

**Validation Rules**:
- `email`: must match email pattern; required for authentication
- `role`: must be one of [`builder`, `reviewer`, `administrator`]; required
- `profile`: must be one of [`prototype`, `standard`, `regulated`]; required
- `theme`: if present, must be `light` or `dark`; optional with `light` default
- `lastVisit`/`retentionExpiry`: if present, must be valid ISO 8601 datetime; used for 30-day preference expiry

**State Transitions**:
- `prototype` → `standard`: upon feature graduation; requires governance review
- `standard` → `regulated`: upon compliance validation; requires gdpr/soc2/hipaa declarations in governance.compliance

---

## Entity: Agent

**Description**: Represents a configured AI agent with a role, goal, model binding, and associated tools; owned by a User and tracked through its lifecycle.

**Fields**:
- `id`: String (UUID) — unique agent identifier; primary key
- `userId`: String (UUID) — foreign key to Owner User; establishes ownership relationship
- `role`: String — agent persona; e.g., `Internal FAQ Assistant`, `Refund Coordinator`; per agent role statement in agent.yaml
- `goal`: String — primary task objective; per agent goal in agent.yaml; non-empty string
- `modelId`: String — reference to bound LLM module; per models.primary in agent.yaml
- `modelVersion`: String — version of primary model; per model version in agent.yaml
- `permission`: String — access level; values: `read`, `write`, `irreversible`; per tool permissions in agent.yaml
- `theme`: String — UI theme override; values: `light`, `dark`; overrides user theme per-agent
- `createdAt`: ISO timestamp — immutable snapshot; per constitution Principle IV
- `version`: String (SemVer) — agent specification version; e.g., `0.1.0`, `1.0.0`; per constitution versioning
- `lifecycle`: String — lifecycle state; values: `active`, `deprecated`, `retired`; deprecated versions remain resolvable; retired versions MUST NOT be used in new designs but stay resolvable for existing snapshots; per database-design.md registry_modules semantics

**Relationships**:
- **Owned by**: Single User (many Agents per User)
- **Retrieval sources**: May have `memory.retrieval.sources` pointing to vector/document stores; per memory.retrieval in agent.yaml
- **Tool linkages**: Each tool in `tools[]` may have `approvalRef` linking to approval rules; per approvals.rules in agent.yaml
- **Guardrail linkages**: `guardrails.input`, `guardrails.output`, `guardrails.retrieval` per agent.yaml; SAF-002, SAF-003, SAF-004 readiness rules apply

**Validation Rules**:
- `role`: must be non-empty string; required
- `goal`: must be non-empty string; required
- `modelId`: if present, must reference valid module; optional with fallback per REL-001
- `permission`: if present, must be `read`/`write`/`irreversible`; optional
- `lifecycle`: if present, must be `active`/`deprecated`/`retired`; defaults to `active`
- `version`: if present, must be valid SemVer; defaults to `0.1.0`

**State Transitions**:
- `active` → `deprecated`: when agent configuration is superseded; new agents should use updated version
- `deprecated` → `retired`: after grace period; retired versions resolvable for existing snapshots only

## Entity: DashboardConfiguration (preference snapshot)

**Description**: Snapshot of dashboard layout and configuration persisted via localStorage; aligns with FR-005 and constitution Principle IV (immutable snapshots).

**Fields**:
- `id`: String (`dashboard-config-current`) — fixed key for current configuration
- `layout`: JSON — viewport groups, widget positions, section ordering
- `theme`: String (`light`/`dark`) — current UI theme preference
- `widgetOrder`: Array<String> — ordered list of widget identifiers visible on dashboard
- `lastUpdated`: ISO timestamp — when configuration was last saved; used with retentionExpiry for cleanup
- `retentionExpiry`: ISO timestamp — 30 days from lastUpdated; aligns with FR-007 Q2 Option B

**Relationships**:
- **Per-user**: One active configuration per User session; stored in browser localStorage key `agentfoundry:dashboard-config-current`

**Validation Rules**:
- `layout`: if present, must be valid JSON object; optional
- `theme`: if present, must be `light` or `dark`; optional with `light` default
- `widgetOrder`: if present, must be array of non-empty strings; optional
- `lastUpdated`/`retentionExpiry`: if present, must be valid ISO 8601 datetime

## Summary

**Entities defined**: User, Agent, DashboardConfiguration

**Key relationships**:
- User owns multiple Agents
- Agent has lifecycle state (active → deprecated → retired)
- DashboardConfiguration stored in localSession per User
- All entities respect profile-tiered governance (prototype/standard/regulated)

**Constitution alignment**:
- Principle IV (Immutable Versioning): All entity versions follow semver; snapshots immutable
- Principle III (Safe by Default): Validation rules enforce required fields and constrained values
- Principle II (Registry Driven): Entity structures reference agentfoundry.io/v1 paths; no hardcoded implementations
- Principle I (Spec First): Data model derived from agentfoundry.io/v1 canonical specification fields