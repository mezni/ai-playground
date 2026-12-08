# API Contracts: Frontend & UX - Agent Foundry

**Created**: 2026-12-03
**Feature**: specs/001-frontend-ux
**Purpose**: API endpoints consumed by the Frontend & UX dashboard, agent creation, and configuration flows

## Base URL
`/api/v1` — consistent with `agentfoundry.io/v1` specification versioning

---

## Agent Management Endpoints

### Create Agent
- **Method**: `POST`
- **Path**: `/agents`
- **Request Body**:
  ```json
  {
    "role": "string",          // required — agent persona/role statement
    "goal": "string",          // required — primary task objective
    "profile": "string",       // required — "prototype" | "standard" | "regulated"
    "architecture": {
      "pattern": "string",     // required — "single-agent" | "router" | "orchestrator"
      "entryAgentId": "string" // required — non-empty agent identifier
    },
    "models": {
      "primary": {
        "moduleId": "string",    // required
        "version": "string",     // required — SemVer
        "provider": "string",    // required
        "model": "string",       // required
        "temperature": "number", // optional, default 0.2
        "maxOutputTokens": "integer" // optional, default 1024
      }
    },
    "memory": {
      "session": { "enabled": "boolean" },     // optional
      "working": { "ttlSeconds": "integer" },  // optional, default 900
      "longTerm": { "enabled": "boolean" },    // optional
      "retrieval": {
        "enabled": "boolean",                    // optional
        "sources": "array"                       // optional
      }
    },
    "tools": "array",         // optional — tool definitions with id, moduleId, version, permission, timeoutSeconds, retryPolicy
    "guardrails": "object",   // optional — input, output, retrieval, pii configurations
    "evals": "object",        // optional — enabled, thresholds, datasets
    "observability": "object",// optional — tracing, logging, metrics, alerts, feedback enabled
    "delivery": "object",     // optional — rollout strategy, killSwitch, environments
    "governance": "object",   // optional — riskLevel, compliance array
    "runtime": "object"       // optional — maxTokensPerRun, maxCostPerRunUsd, rateLimitPerMinute
  }
  ```
- **Response**: 201 — created agent with `id`, `version`, `createdAt`, `updatedAt`
- **Errors**: 400 — validation failures (REL-001 through GOV-003 rules); 409 — agent ID conflict

### Get Agent
- **Method**: `GET`
- **Path**: `/agents/{agentId}`
- **Query Parameters**: `version` (optional — specific version to retrieve)
- **Response**: 200 — agent JSON matching request; 404 — not found; 403 — ownership check fails (user must own agent or have administrator role)
- **Validation**: `agentfoundry.io/v1` path validation; SAF-001 through SAF-006 readiness rules apply for irreversible tool permissions

### Update Agent
- **Method**: `PATCH`
- **Path**: `/agents/{agentId}`
- **Request Body**: Partial agent JSON (same schema as Create); fields present override existing; `version` increments; `updatedAt` updates
- **Response**: 200 — updated agent; 400 — validation failures; 404 — not found; 412 — version mismatch (ETag required)
- **Validation**: Same as Create; plus change audit tracking

---

## Dashboard Data Endpoints

### Get Dashboard Configuration
- **Method**: `GET`
- **Path**: `/users/me/dashboard/config`
- **Response**: 200 — dashboard configuration JSON (layout, theme, widgetOrder, lastUpdated, retentionExpiry); 404 — no configuration found (first-time user)
- **Validation**: DashboardConfiguration entity rules; retentionExpiry must be within 30 days of lastUpdated per FR-007

### Update Dashboard Configuration
- **Method**: `PATCH`
- **Path**: `/users/me/dashboard/config`
- **Request Body**: Partial dashboard configuration; fields present override existing
- **Response**: 200 — updated configuration; 400 — validation failures; 413 — configuration exceeds size limits
- **Validation**: Same as Get; plus retentionExpiry enforcement (must not exceed 30 days from lastUpdated)

### Get User Profile
- **Method**: `GET`
- **Path**: `/users/me/profile`
- **Response**: 200 — user profile JSON (id, email, name, role, profile, theme, lastVisit, retentionExpiry, createdAt, updatedAt); 401 — authentication required
- **Validation**: User entity rules; email format; role constrained to [builder, reviewer, administrator]; profile constrained to [prototype, standard, regulated]

---

## User Authentication Endpoints

### Login
- **Method**: `POST`
- **Path**: `/auth/login`
- **Request Body**:
  ```json
  {
    "email": "string",    // required — valid email format
    "password": "string"  // required — plaintext password for prototype profile
  }
  ```
- **Response**: 200 — session JSON (`sessionId`, `expiresAt`, `userProfile`); sets authentication cookie/localStorage
- **Errors**: 401 — invalid credentials; 403 — account locked; 429 — rate limited

### Logout
- **Method**: `POST`
- **Path**: `/auth/logout`
- **Response**: 200 — session cleared; authentication cookie/localStorage removed
- **Errors**: 401 — no active session

---

## Readiness & Governance Endpoints

### Check Readiness
- **Method**: `POST`
- **Path**: `/validation`
- **Request Body**: `agent.yaml` content (full agent specification)
- **Response**: 200 — `{ score: number (0-100), blockers: array, categoryScores: { safety: number, reliability: number, evaluation: number, observability: number, delivery: number } }`; 422 — `blockers.length > 0` (generation blocked per GOV-001, DEL-002, etc.)
- **Validation**: Full `agentfoundry.io/v1` rule catalog (SAF-001 through RUN-003); profile-scored severity (prototype/standard/regulated); deterministic point math per readyness-rules.md; generation gated on `blockers.length > 0`

### Get Governance Rules
- **Method**: `GET`
- **Path**: `/governance/rules`
- **Response**: 200 — complete rule catalog with profile-scored severities; structure per readyness-rules.md table format
- **Errors**: 404 — not found

---

## Contract Conventions

### Request/Response Format
- All requests/responses use `application/json` content type
- All timestamps use ISO 8601 format (`YYYY-MM-DDTHH:MM:SSZ` or compatible)
- All string identifiers use UUID format (`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
- Error responses include: `error` (string), `message` (string), `path` (string, the failing field path), `statusCode` (number)

### Authentication
- Prototype profile: email/password login; session managed via JWT stored in localStorage
- Standard/Regulated profiles: OAuth2 / SSO integration; tokens managed via HttpOnly cookies
- All protected endpoints require valid authentication; 401 returned for missing/invalid session

### Versioning
- API versioning follows `agentfoundry.io/v1`; breaking changes require new version prefix
- Agent specifications follow SemVer (`MAJOR.MINOR.PATCH`); constitution v1.0.0 governs governance versioning
- Dashboard configuration follows immutable snapshot pattern; 30-day retention per FR-007

### Error Format
```json
{
  "error": "VALIDATION_FAILED",
  "message": "One or more fields failed validation",
  "path": "agents.0.models.primary.temperature",
  "statusCode": 400,
  "validation": [
    {
      "rule": "REL-001",
      "message": "models.fallback is omitted or empty",
      "severity": "prototype" // or "standard" or "regulated"
    }
  ]
}
```

---

## Contracts for Frontend Feature: Frontend & UX

The following contracts are relevant to the Frontend & UX feature (dashboard, agent creation, configuration):

### 1. Dashboard Configuration API
- **Endpoints**: `GET /users/me/dashboard/config`, `PATCH /users/me/dashboard/config`
- **Purpose**: Load/save dashboard layout, theme, and widget ordering; 30-day preference retention
- **Feature relevance**: FR-005 (preserve preferences across sessions); SC-002 (viewport compatibility); Gate 6 (email/password auth alignment)

### 2. Agent Creation API
- **Endpoint**: `POST /agents`
- **Purpose**: Create new agent through guided wizard; validates against profile rules (prototype/standard/regulated)
- **Feature relevance**: FR-001 (responsive UI); FR-003 (keyboard navigation); P2 user story (create new agent); SC-001 (5-min creation workflow)

### 3. Agent Retrieval API
- **Endpoints**: `GET /agents/{agentId}`
- **Purpose**: Retrieve agent details for display on dashboard, editing in configuration flows
- **Feature relevance**: P1 user story (view dashboard); P3 user story (configure agent settings); Key Entity: Agent

### 4. User Profile API
- **Endpoint**: `GET /users/me/profile`
- **Purpose**: Retrieve current user's profile, preferences, and governance tier
- **Feature relevance**: FR-002 (accessible color contrast depends on declared theme); FR-005 (preference persistence); constitution Principle III (Safe by Default — governance rules apply per profile)

### 5. Readiness Validation API
- **Endpoint**: `POST /validation`
- **Purpose**: Validate agent specification against full rule catalog; return score and blockers
- **Feature relevance**: Constitution Gates 3, 6, 7; ensures generated agents meet safety/ reliability/observability/delivery standards before display or deployment

---

## Contract Conventions Summary

| Convention | Detail |
|---|---|
| Base path | `/api/v1` |
| Content type | `application/json` |
| Authentication | JWT (prototype); OAuth2/SOI (standard/regulated) |
| Timestamp format | ISO 8601 |
| Error format | `{ error, message, path, statusCode, validation[] }` |
| Versioning | `agentfoundry.io/v1` for API; SemVer for agents |
| Profiling | Severity profile-scored (prototype/standard/regulated) |
| Retention | 30-day for dashboard preferences (FR-007) |

---

**Note**: These contracts define the API surface the Frontend & UX feature interacts with. All contract formats and semantics align with `agentfoundry.io/v1` canonical specification and the project constitution (Principles I-V). Contracts are technology-agnostic (no framework-specific details) and measurable per success criteria requirements.