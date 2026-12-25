# Enterprise Agent Platform
# Week 2: Agent Registry and Governance Specification

**Document ID:** EAP-SPEC-W02  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 2  
**Scope:** Agent Registry, Team Registry, visibility and authorization  
**Architecture:** Modular Monolith + Clean Architecture + Hexagonal Architecture

## 1. Objective

Build the first governance layer on the Week 1 FastAPI, PostgreSQL, Alembic and MCP foundation. The platform must register and discover agent metadata, associate agents with teams, distinguish visibility from execution authorization, and reject unauthorized requests.

**Expected outcome:** Backend and Frontend users see different permitted catalogs, and attempts to invoke an unauthorized agent are denied and audited. Actual agent execution remains deferred to Week 3/4.

## 2. Scope

### 2.1 Included

| ID | Task | Priority | Owner |
|---|---|---|---|
| W2-01 | Implement Agent domain model | P0 | Backend |
| W2-02 | Implement Agent Registry persistence | P0 | Backend |
| W2-03 | Implement agent registration API | P0 | Backend |
| W2-04 | Implement agent discovery API | P0 | Backend |
| W2-05 | Implement Team Registry | P0 | Backend |
| W2-06 | Configure Backend and Frontend teams | P0 | Backend |
| W2-07 | Implement enterprise/shared/private visibility | P1 | Backend |
| W2-08 | Implement Policy Engine | P0 | Backend |
| W2-09 | Implement team-based access grants | P0 | Backend |
| W2-10 | Test authorized and unauthorized access | P0 | QA |

### 2.2 Excluded

- Production Entra ID / OIDC integration and delegated GitHub authorization (scheduled for hardening).
- Actual agent execution, Docker runtime isolation, retries and durable execution management.
- Agent SDK implementation and full `agent.yaml` contract validation (Week 3).
- Standards Resolver and Code Review Agent (Week 3).
- Portal and self-service approval workflows.
- Production multi-tenancy guarantees; the Week 2 identity mechanism is demonstrative only.

## 3. Architecture

```mermaid
flowchart TB
  COP[GitHub Copilot] --> MCP[MCP Gateway stdio]
  MCP --> API[Platform API FastAPI]
  API --> CAT[Catalog Application Service]
  API --> TEAM[Team Application Service]
  API --> POL[Policy Engine]
  CAT --> AR[(Agent Repository PostgreSQL)]
  TEAM --> TR[(Team Repository PostgreSQL)]
  POL --> GR[(Access Grants PostgreSQL)]
  POL --> AUD[(Authorization Audit PostgreSQL)]
  CAT --> POL
  API --> MOCK[Not Implemented execution response]
```

**Boundary rules:** HTTP and MCP entrypoints are adapters; authorization is enforced in application use cases, not just by UI filtering. Domain entities do not depend on FastAPI, SQLAlchemy or MCP. Persistence adapters implement application ports.

## 4. Domain Model

### 4.1 Agent

| Field | Type | Rule |
|---|---|---|
| `agentId` | UUID | Immutable technical identifier |
| `name` | string | Unique slug, e.g. `code-review-agent` |
| `description` | string | Human-readable purpose |
| `ownerTeamId` | UUID | Must reference an existing team |
| `visibility` | enum | `enterprise`, `shared`, `private` |
| `status` | enum | `draft`, `published`, `disabled` for MVP |
| `createdAt`, `updatedAt` | UTC timestamps | Managed by platform |

### 4.2 AgentVersion

| Field | Type | Rule |
|---|---|---|
| `versionId` | UUID | Immutable identifier |
| `agentId` | UUID | Parent agent |
| `version` | semver string | Unique per agent |
| `capabilities` | string array | Declared features |
| `requestedPermissions` | string array | Requests, not automatically granted |
| `manifest` | JSON | Original metadata, validated at minimum |
| `status` | enum | `draft`, `published`, `deprecated` |

A published version is immutable. Updating metadata requiring a contract change creates a new version.

### 4.3 Team and access

| Entity | Fields | Rule |
|---|---|---|
| `Team` | `teamId`, `slug`, `name`, `status` | Unique slug |
| `TeamMembership` | `userId`, `teamId`, `role` | Explicit membership for demonstration |
| `AgentAccessGrant` | `agentId`, `teamId`, `permission`, `environment` | Unique active grant per tuple |
| `AuthorizationDecision` | `decisionId`, `subjectId`, `teamId`, `agentId`, `action`, `decision`, `reason`, `timestamp` | Persist allow/deny for sensitive actions |

### 4.4 Visibility versus authorization

- **Enterprise:** discoverable by eligible authenticated users across teams; execution still requires permission.
- **Shared:** discoverable only by teams explicitly granted visibility; execution requires a separate execute grant.
- **Private:** discoverable by the owning team only; execution requires an execute grant.
- **Disabled/draft:** not returned in normal user discovery, regardless of visibility.
- **Deny by default:** missing membership, missing grant, unknown agent or unsupported action results in denial.

The MVP can grant `discover` and `execute` separately. An agent's `requestedPermissions` are not user grants.

## 5. Persistence and Migrations

Add Alembic migrations for:

```text
teams
team_memberships
agents
agent_versions
agent_access_grants
authorization_decisions
```

Recommended constraints:

- Primary keys are UUIDs.
- `teams.slug` and `agents.name` unique.
- `agent_versions(agent_id, version)` unique.
- Foreign keys enforced for owner, memberships and grants.
- Indexed columns: `agent_id`, `team_id`, `subject_id`, `timestamp` as applicable.
- Avoid hard deletion of referenced published agents; disable or deprecate instead.

Use SQLAlchemy repositories and Alembic migrations. Never put database queries in domain objects or route handlers.

## 6. API Contracts

All paths below are proposed MVP contracts. The API uses JSON and OpenAPI, with explicit response schemas.

### 6.1 POST /agents

Registers agent metadata. Only a platform administrator or authorized agent owner may call this operation.

Request:

```json
{
  "name": "code-review-agent",
  "description": "Enterprise code review",
  "ownerTeamId": "<backend-team-uuid>",
  "visibility": "enterprise",
  "version": "0.1.0",
  "capabilities": ["code-review"],
  "requestedPermissions": ["source.read"]
}
```

Success: **201 Created** with generated `agentId`, `versionId` and `status: draft`.

Failures: **400** invalid fields, **401** missing identity, **403** unauthorized, **409** duplicate name/version, **422** schema violation.

### 6.2 GET /agents

Lists agents discoverable by the authenticated subject in an authorized team context.

Optional query: `teamId`, `capability`, `status`, `page`, `pageSize`.

- `teamId` is a filter, **not evidence of team membership**.
- For unknown or unauthorized team contexts, return **403**; do not silently broaden scope.
- Pagination defaults: `page=1`, `pageSize=20`, maximum `pageSize=100` (proposed).

Response:

```json
{
  "items": [
    {
      "agentId": "<agent-uuid>",
      "name": "code-review-agent",
      "version": "0.1.0",
      "visibility": "enterprise",
      "ownerTeam": "developer-productivity",
      "capabilities": ["code-review"]
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

### 6.3 GET /agents/{agentId}

Returns metadata only when the subject has `discover` access. Otherwise **403** or **404** according to the platform's information-disclosure policy, applied consistently.

### 6.4 GET /teams

Returns teams the subject belongs to, unless an administrator is explicitly authorized to list more.

### 6.5 GET /teams/{teamId}/agents

Returns agents discoverable in that team context. Must validate subject membership and access grants.

### 6.6 POST /authorization/check (internal/demo only)

Checks whether the subject may perform an action; not a public endpoint for arbitrary user-supplied identities.

```json
{
  "agentId": "<agent-uuid>",
  "teamId": "<backend-team-uuid>",
  "action": "execute",
  "environment": "DEV"
}
```

```json
{
  "decision": "deny",
  "reason": "AGENT_EXECUTION_NOT_GRANTED"
}
```

The authenticated subject is resolved server-side. This endpoint may be restricted to internal services or omitted if the application use cases call the Policy Engine directly.

### 6.7 POST /executions (Week 2 compatibility stub)

Do not start agent code. Resolve the agent and check `execute` permission, then return a documented **501 Not Implemented** for authorized requests. Return **403** for denied requests. Actual execution is implemented later.

## 7. MCP Integration

The MCP Gateway continues to expose:

- `list_agents`: calls the real `GET /agents` API, not a hardcoded list.
- `invoke_agent`: calls the authorization-aware execution stub; must never run agent code in the gateway.

For Week 2 local testing, use a **trusted demo identity fixture** bound to the gateway process configuration. The demo identity is not a secure substitute for authentication and must not be accepted in production. Do not expose these endpoints beyond loopback/trusted local access without real authentication.

## 8. Team Seed Data

| Team | Agents | Expected discovery | Expected execution grant |
|---|---|---|---|
| Backend | Code Review (enterprise), Security (shared), Python API (private) | All three | Granted for demo scenario |
| Frontend | Code Review (enterprise), Security (shared) | Both | Granted for demo scenario |
| Frontend | Python API (Backend private) | Not visible | Denied |

Seed two demo users with separate Backend/Frontend memberships. Keep identifiers deterministic in tests and use generated UUIDs in persistence. These agents are **catalog metadata only** in Week 2.

## 9. Detailed Task Breakdown

### W2-01 — Agent domain model
- Create `Agent`, `AgentVersion`, visibility and status enums.
- Enforce unique naming and immutable published versions.
- **Acceptance:** domain tests validate names, states and versions without importing frameworks.

### W2-02 — Registry persistence
- Add SQLAlchemy mappings and repository ports/adapters.
- Add Alembic migration and persistence tests.
- **Acceptance:** registered metadata survives API restart.

### W2-03 — Registration API
- Validate request schema and owner authorization.
- Return 201, 403, 409 and 422 as appropriate.
- **Acceptance:** unauthorized registration rejected; duplicate version rejected.

### W2-04 — Discovery API
- Add authorized list/detail use cases, filtering and pagination.
- **Acceptance:** only visible agents returned; stable pagination.

### W2-05 — Team Registry
- Add Team and Membership models and repositories.
- **Acceptance:** membership resolves from server-side demo identity.

### W2-06 — Configure teams
- Seed Backend and Frontend plus demo memberships.
- **Acceptance:** both teams appear to their members; cross-team membership is not assumed.

### W2-07 — Visibility
- Implement enterprise/shared/private discovery rules.
- **Acceptance:** Backend-private Python API Agent is absent from Frontend discovery.

### W2-08 — Policy Engine
- Define `AuthorizationRequest`, `AuthorizationDecision`, `PolicyEvaluator` port.
- Enforce deny-by-default and action/resource/environment checks.
- **Acceptance:** every denied execution is blocked before any side effect.

### W2-09 — Access grants
- Store discover/execute grants per team and environment.
- Provide controlled seed/configuration path; no unrestricted self-grant.
- **Acceptance:** changing a grant changes authorization without changing agent code.

### W2-10 — Tests
- Unit, integration, migration, MCP and negative authorization tests.
- **Acceptance:** all P0 scenarios pass; audit contains both allow and deny decisions.

## 10. Test Cases

| ID | Scenario | Expected Result |
|---|---|---|
| W2-T01 | Register valid agent as authorized owner | 201 and persisted record |
| W2-T02 | Register duplicate agent/version | 409 |
| W2-T03 | Register with invalid visibility/version | 422 |
| W2-T04 | Register as unauthorized user | 403 |
| W2-T05 | Backend lists available agents | Shared and Backend-private agents returned |
| W2-T06 | Frontend lists available agents | Shared agents returned; Backend-private hidden |
| W2-T07 | Frontend attempts Python API Agent execution | 403 and deny audit event |
| W2-T08 | Backend attempts authorized agent execution | Authorization succeeds, execution stub returns 501 |
| W2-T09 | User supplies unrelated teamId | 403 |
| W2-T10 | Missing execute grant | Denied by default |
| W2-T11 | Disabled/draft agent discovery | Not returned in standard listing |
| W2-T12 | Database migration from clean state | Successful |
| W2-T13 | Restart API and query catalog | Data preserved |
| W2-T14 | MCP list_agents | Real filtered API catalog returned |
| W2-T15 | Audit access decisions | Actor, agent, action, team, environment, reason, timestamp recorded |

Run unit tests with `pytest tests/unit -v`, integration tests with `pytest tests/integration -v`, and architecture tests with `lint-imports` (or the configured import-linter command). For tests involving PostgreSQL, use an isolated test database.

## 11. Implementation Sequence

| Day | Activities | Deliverable |
|---|---|---|
| Day 1 | Domain contracts, migrations, repository ports | Agent persistence model |
| Day 2 | Registration and discovery API, schema validation | Catalog APIs |
| Day 3 | Team Registry, demo memberships, seed data | Team context |
| Day 4 | Policy Engine, access grants, MCP API integration | Controlled discovery and authorization |
| Day 5 | Negative tests, audit, documentation and demo | Week 2 acceptance |

Backend development and QA can run in parallel once domain contracts are agreed.

## 12. Deliverables

| Artifact | Description |
|---|---|
| Agent/AgentVersion domain models | Catalog business entities |
| Team/TeamMembership models | Multi-team context |
| AgentAccessGrant and policy contracts | Governance rules |
| PostgreSQL migrations | Persistent schema |
| Agent and Team repositories | Hexagonal persistence adapters |
| FastAPI endpoints and OpenAPI | Registration, discovery and team APIs |
| Updated MCP tools | Dynamic discovery and guarded invocation |
| Seed fixtures | Backend/Frontend demonstration |
| Authorization audit events | Allow/deny traceability |
| Automated tests | Unit, integration, security and MCP checks |
| README and ADR update | Configuration, limitations and decisions |

## 13. Acceptance Checklist

### Catalog
- [ ] Agent and version metadata persist in PostgreSQL.
- [ ] Authorized registration and discovery work.
- [ ] Duplicate and invalid registrations are rejected.
- [ ] Published versions are immutable.

### Teams and governance
- [ ] Backend and Frontend demo memberships are configured.
- [ ] Enterprise/shared/private visibility is enforced.
- [ ] Discovery and execution grants are distinct.
- [ ] Unknown permissions are denied by default.
- [ ] Cross-team access is blocked.

### Integration
- [ ] MCP `list_agents` uses the Platform API.
- [ ] MCP `invoke_agent` never bypasses authorization.
- [ ] No real agent execution occurs in Week 2.

### Quality and audit
- [ ] Alembic migrations run on a clean database.
- [ ] Tests W2-T01 through W2-T15 pass.
- [ ] Sensitive authorization decisions are persisted.
- [ ] Logs and API responses contain no credentials.
- [ ] Setup and demo identity limitations are documented.

## 14. Definition of Done

Week 2 is accepted when:

1. A platform administrator can register catalog metadata for an agent.
2. Backend and Frontend team memberships are resolved by the platform.
3. `list_agents` returns different authorized catalogs for each team.
4. A Backend-private agent cannot be discovered or invoked by Frontend.
5. An allowed invocation reaches the documented not-implemented execution stub, while denied invocation returns 403.
6. Agent records and authorization decisions survive API restart.
7. Automated tests and migrations pass.
8. No business logic is embedded in MCP entrypoints or SQL adapters.

## 15. Risks and Decisions

- **Identity:** Demo identity fixtures are acceptable only on isolated local infrastructure. Production authentication remains a blocking prerequisite for wider access.
- **Tenancy:** Visibility and grants provide logical governance, not physical runtime/data isolation.
- **Permissions:** The team grant does not override a user's actual GitHub or SI permissions, which must be enforced when real connectors arrive.
- **Catalog lifecycle:** Keep the MVP lifecycle simple; introduce approval/promotion later without breaking contracts.
- **Backward compatibility:** Preserve Week 1 MCP tool names and API health contracts.

## Final Recommendation

**Do not implement real agent execution in Week 2.** Deliver a trustworthy, testable catalog and authorization foundation. This will allow Week 3 to add the Agent SDK, Standards Resolver and Code Review Agent without rewriting governance or MCP integration.
