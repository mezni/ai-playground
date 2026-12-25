# Enterprise Agent Platform
# Week 5: Enterprise Agent Portal Specification

**Document ID:** EAP-SPEC-W05  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 5  
**Scope:** Read-only Web portal for agent discovery and execution monitoring  
**Architecture:** React modular frontend + Platform API (FastAPI)

## 1. Objective

Deliver a **read-only Enterprise Agent Portal** running on the client's local infrastructure. The portal presents real agent and execution data from the Platform API and respects the team-level access controls introduced in Weeks 2–4.

**Expected outcome:** An authorized user can open the portal, see a dashboard, browse the agents available to their team, inspect an agent, filter executions and review structured findings, statuses and diagnostics. The portal must not access PostgreSQL or agent runtimes directly.

## 2. Prerequisites and Scope

### 2.1 Prerequisites from Weeks 1–4

- Docker Compose, Platform API and PostgreSQL operational.
- Agent Registry, Team Registry, Policy Engine and access grants available.
- Three independent agents registered: Code Review, Security and Python API.
- Execution Manager persists execution IDs, statuses, findings and audit references.
- `GET /agents`, `GET /executions` and `GET /executions/{id}` APIs provide authorization-filtered data.
- Local demo identity mechanism is restricted to the trusted local demonstration environment.

### 2.2 Included

| ID | Task | Priority | Owner |
|---|---|---|---|
| W5-01 | Initialize React, TypeScript and Vite project | P0 | Frontend |
| W5-02 | Configure Fluent UI and application layout | P0 | Frontend |
| W5-03 | Configure Platform API client | P0 | Frontend |
| W5-04 | Implement Dashboard | P0 | Frontend |
| W5-05 | Implement Agent Catalog | P0 | Frontend |
| W5-06 | Implement Agent Details | P1 | Frontend |
| W5-07 | Implement Execution Monitor | P0 | Frontend |
| W5-08 | Implement Execution Details | P0 | Frontend |
| W5-09 | Implement team and environment filters | P1 | Frontend |
| W5-10 | Test portal integration and access restrictions | P0 | QA |

### 2.3 Excluded

- Agent registration, publication, modification or deletion through the portal.
- Approval Center, workflow editing and human decision actions.
- Policy administration, Team Management and environment promotion.
- Advanced FinOps, SecurityOps, Knowledge and connector administration.
- Live streaming of agent logs, WebSocket events and real-time push notifications.
- Production SSO and public deployment; these require the client's approved IAM integration.

## 3. Architecture

```mermaid
flowchart TB
  USER[Authorized local user] --> WEB[React Portal]
  subgraph FRONT[Frontend]
    ROUTER[React Router]
    QUERY[TanStack Query]
    UI[Fluent UI Components]
    FEATURES[Dashboard / Agents / Executions]
  end
  WEB --> ROUTER
  ROUTER --> FEATURES
  FEATURES --> UI
  FEATURES --> QUERY
  QUERY --> API[Platform API FastAPI]
  API --> POLICY[Policy Engine]
  API --> CATALOG[Agent Registry]
  API --> EXEC[Execution Manager]
  CATALOG --> PG[(PostgreSQL)]
  EXEC --> PG
```

**Boundary rules:** The frontend uses only documented API contracts. Filtering in the browser is a usability feature, never an authorization control. All access checks occur on the server, including details retrieved by direct URL.

## 4. Technology and Project Structure

| Layer | Technology | Purpose |
|---|---|---|
| Framework | React + TypeScript | UI and type safety |
| Build | Vite | Local development and build |
| Components | Fluent UI | Consistent accessible controls |
| API state | TanStack Query | Loading, caching and invalidation |
| Routing | React Router | Feature routes |
| HTTP client | `fetch` or Axios | Platform API requests |
| Tests | Vitest + React Testing Library | Unit/component tests |
| E2E | Playwright (if available) | Browser integration tests |
| Local hosting | Nginx container | Serve production build |

```text
enterprise-agent-portal/
  src/
    app/
      App.tsx
      router.tsx
      providers.tsx
      layout/
    features/
      dashboard/
      agents/
      executions/
    shared/
      api/
      auth/
      components/
      hooks/
      types/
      utils/
    main.tsx
  tests/
  public/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  Dockerfile
  nginx.conf
  .env.example
  README.md
```

Feature modules should not import backend persistence models or agent SDK internals. Shared TypeScript DTOs can be generated from OpenAPI or maintained with contract tests.

## 5. Navigation and Screen Inventory

| Route | Screen | Access | Week 5 Scope |
|---|---|---|---|
| `/` | Dashboard | Authorized portal user | Summary metrics |
| `/agents` | Agent Catalog | Discover grant | Search/list |
| `/agents/:agentId` | Agent Details | Discover grant | Metadata and capabilities |
| `/executions` | Execution Monitor | Authorized team scope | Search/filter/list |
| `/executions/:executionId` | Execution Details | Authorized execution scope | Findings and diagnostics |
| `*` | Not Found | All users | Accessible error state |

A shared application shell provides navigation, page title, active environment indicator and a user/team context indicator. It must not imply that switching a displayed team grants access to that team's data.

## 6. Functional Screen Specifications

### 6.1 Dashboard (W5-04)

**Purpose:** Provide a concise overview of the platform's operational activity.

**Required indicators:**
- Total registered/published agents visible to the user.
- Total executions in the selected authorized scope and period.
- Successful executions.
- Failed/timed-out executions.
- Executions by agent and by team (where authorized).

**Default period:** Last 7 days (proposed). Display the active period and refresh time. For an empty database, show zero values and an informative empty state, not fabricated activity.

**Acceptance:** Every displayed metric is derived from the Platform API and respects server-side authorization.

### 6.2 Agent Catalog (W5-05)

**Fields:**

| Field | Description |
|---|---|
| Name | Registered agent name |
| Description | Purpose |
| Version | Published/resolved version |
| Owner | Owning team |
| Visibility | Enterprise, shared or private |
| Capabilities | Declared features |
| Status | Published/disabled as allowed |

**Functions:** text search, capability filter, pagination, link to details, empty/loading/error states.

**Acceptance:** Backend-private Python API Agent is not displayed to Frontend users; the API must also deny its detail endpoint.

### 6.3 Agent Details (W5-06)

Show name, description, owner, version, visibility, capabilities, requested permissions (as metadata, not effective grants), applicable standards references and availability in the current environment when provided by the API.

**Acceptance:** Direct navigation to a hidden agent ID does not disclose its metadata.

### 6.4 Execution Monitor (W5-07)

**Columns:**

| Field | Description |
|---|---|
| Execution ID | Correlated identifier |
| Agent | Name and version |
| Team | Authorized execution team |
| Environment | LOCAL/DEV/PROD-DEMO as configured |
| Status | Queued/running/succeeded/failed/timed_out/cancelled |
| Started | UTC timestamp displayed in user locale |
| Duration | Milliseconds/seconds, or pending |
| Findings | Count when available |

**Filters:** agent, team, environment, status and date range. Pagination is server-side. Use a stable default order: newest first, then execution ID for ties.

**Acceptance:** Unauthorized records are not returned even when query parameters are manipulated.

### 6.5 Execution Details (W5-08)

Display:
1. Execution ID, correlation ID and timestamps.
2. Agent, version, team, environment and terminal/current status.
3. Standards snapshot reference and digest when available.
4. Findings: rule, severity, file, line, message and recommendation.
5. Sanitized diagnostics and error code.
6. Artifact references, if available, without unrestricted file downloads.
7. Audit reference or a restricted link when the API supports it.

**Acceptance:** Findings are rendered as plain text, never as executable HTML. Raw secrets, access tokens and sensitive payloads must not be displayed.

## 7. Platform API Contracts

The portal must consume the existing Week 4 API. Where a response is missing fields, extend it additively and preserve MCP compatibility.

| Method | Endpoint | Consumer |
|---|---|---|
| GET | `/agents` | Catalog, dashboard |
| GET | `/agents/{agentId}` | Agent Details |
| GET | `/executions` | Execution Monitor, dashboard |
| GET | `/executions/{executionId}` | Execution Details |
| GET | `/health/ready` | Diagnostic check, not public health detail |
| GET | `/dashboard/summary` | Optional server-side aggregation |

### 7.1 Execution list response

```json
{
  "items": [
    {
      "executionId": "<uuid>",
      "agent": "security-agent",
      "agentVersion": "0.1.0",
      "teamId": "<uuid>",
      "environment": "DEV",
      "status": "succeeded",
      "startedAt": "<utc-timestamp>",
      "durationMs": 850,
      "findingCount": 2
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

The example is a contract illustration, not actual platform data. Use `null` for not-yet-available durations or timestamps, not invented values.

### 7.2 Query and pagination rules

- Default `page=1`, `pageSize=20`; proposed maximum 100.
- API validates date ranges, status enums and filter values.
- A supplied `teamId` is a filter, not proof of membership.
- Return 403/404 consistently for unauthorized/hidden resources.
- Do not expose raw SQL errors or stack traces to the UI.

### 7.3 Dashboard aggregation

If `/dashboard/summary` is implemented, the API performs server-side aggregation after authorization. If not, the frontend may calculate counts only from a complete, explicitly bounded authorized dataset. It must **not** calculate global totals from one paginated page.

## 8. API Client and State Management (W5-03)

- Define typed DTOs for agents, executions, findings, pagination and API errors.
- Configure a single API base URL from environment configuration.
- Use TanStack Query for caching, loading and error states.
- Invalidate or refresh execution queries when the user explicitly refreshes.
- Proposed polling: 10–15 seconds only on active execution views, if supported; no unnecessary background polling for static catalog pages.
- Abort in-flight requests on navigation where appropriate.
- Never store credentials in localStorage or embed tokens in frontend source code.

For local MVP identity, use the same **trusted, restricted demonstration mechanism** as Weeks 2–4. Before any multi-user network exposure, integrate real authentication and secure session/token handling. Do not rely on a browser-editable `X-User` header for authorization.

## 9. UI/UX and Accessibility Requirements

- Responsive layouts at desktop and tablet widths; mobile view remains readable.
- Fluent UI controls with keyboard navigation and visible focus.
- Tables have accessible headers and meaningful empty states.
- Status is conveyed by text as well as color.
- Loading and error messages are explicit and nontechnical where possible.
- Dates are stored in UTC and displayed with timezone indication.
- Long identifiers can be copied; sensitive values are never exposed.
- Findings support readable severity badges and line references.
- Read-only design: no publish, delete, edit, approve or retry buttons.

## 10. Local Deployment

### 10.1 Docker Compose integration

Add `portal` to the existing Compose stack without replacing Platform API or PostgreSQL.

```yaml
services:
  portal:
    build:
      context: ./enterprise-agent-portal
    ports:
      - "127.0.0.1:3000:80"
    depends_on:
      - platform-api
    networks:
      - platform_internal
```

This is a partial Compose example; merge it into the existing file and network definitions. For browser-to-API calls, prefer an Nginx reverse proxy such as `/api` routed to `platform-api:8000` to avoid hardcoded container hostnames and broad CORS. The browser must not attempt to resolve Docker-internal service names.

### 10.2 Configuration

```dotenv
VITE_APP_NAME=Enterprise Agent Portal
VITE_API_BASE_PATH=/api
VITE_APP_ENV=local
```

Vite variables are embedded in the browser bundle. Never place secrets in `VITE_*` variables.

### 10.3 Network and security

- Bind the demonstration portal to loopback unless explicitly approved for internal access.
- PostgreSQL remains private to Docker networking.
- Serve static assets through Nginx or the client's approved Web server.
- Enforce server-side authorization on every API request.
- Document HTTPS and Entra ID as prerequisites for broader rollout.

## 11. Detailed Task Breakdown

### W5-01 — React/TypeScript/Vite foundation
- Initialize project, scripts, strict TypeScript configuration and test framework.
- **Acceptance:** development server and production build succeed.

### W5-02 — Fluent UI and layout
- Add theme, navigation shell, page components and error boundaries.
- **Acceptance:** all planned routes render with accessible navigation.

### W5-03 — API client
- Define typed API contracts, TanStack Query hooks, error handling and configuration.
- **Acceptance:** portal reads real authorized data and handles 403/404/500 gracefully.

### W5-04 — Dashboard
- Implement summary metrics, period and team/environment context.
- **Acceptance:** counts match server-side records; empty data shows zero/empty state.

### W5-05 — Agent Catalog
- Implement authorized list, search, pagination and capabilities.
- **Acceptance:** only discoverable agents appear.

### W5-06 — Agent Details
- Implement metadata and capability view.
- **Acceptance:** hidden agent IDs cannot be viewed through direct URL.

### W5-07 — Execution Monitor
- Implement list, filters, pagination, status and duration display.
- **Acceptance:** data matches API; cross-team records are excluded.

### W5-08 — Execution Details
- Implement findings, standards, diagnostics and audit references.
- **Acceptance:** structured findings render safely; no secret leakage.

### W5-09 — Team/environment filters
- Implement authorized context selection and filter persistence in URL query parameters where appropriate.
- **Acceptance:** changing filter never changes effective authorization.

### W5-10 — Integration and access tests
- Validate real API integration, browser behavior and negative access scenarios.
- **Acceptance:** all critical portal tests pass; deployment is reproducible.

## 12. Test Cases

| ID | Scenario | Expected Result |
|---|---|---|
| W5-T01 | Build React portal | Production build succeeds |
| W5-T02 | Open Dashboard with no executions | Zero values and informative empty state |
| W5-T03 | Open Dashboard with known test data | Counts match authorized API records |
| W5-T04 | Backend opens Agent Catalog | Shared and Backend-private agents shown |
| W5-T05 | Frontend opens Agent Catalog | Shared agents shown; Backend-private hidden |
| W5-T06 | Frontend opens Backend-private agent URL | 403/404 without metadata disclosure |
| W5-T07 | Search catalog by agent name | Correct filtered list |
| W5-T08 | Open agent details | Correct version, owner and capabilities |
| W5-T09 | List executions | Newest first, correct pagination |
| W5-T10 | Filter by status | Only matching authorized records |
| W5-T11 | Filter by team/environment | Server-enforced authorized scope |
| W5-T12 | Open successful execution | Findings and standards shown |
| W5-T13 | Open failed/timed-out execution | Status and sanitized diagnostics shown |
| W5-T14 | Open unauthorized execution ID | No data disclosure |
| W5-T15 | API unavailable | User-friendly error and retry option |
| W5-T16 | Loading state | Visible progress indicator |
| W5-T17 | HTML-like finding text | Escaped and not executed |
| W5-T18 | Keyboard navigation | Main routes and controls accessible |
| W5-T19 | Docker Compose deployment | Portal accessible on configured local port |
| W5-T20 | Regression with Copilot/MCP | Existing agent invocation remains functional |

Automate component tests with Vitest/React Testing Library and API contract tests with pytest. Use Playwright for the highest-value browser flows when available. Security tests must verify the backend response, not only the absence of UI elements.

## 13. Implementation Sequence

| Day | Activities | Deliverable |
|---|---|---|
| Day 1 | React/Vite setup, Fluent UI, routing, API DTOs | Portal foundation |
| Day 2 | Dashboard and Agent Catalog | Overview and discovery |
| Day 3 | Agent Details and Execution Monitor | Agent/execution navigation |
| Day 4 | Execution Details, filters and local Docker deployment | Full read-only portal |
| Day 5 | Integration, authorization, accessibility and regression tests | Week 5 accepted |

Frontend and QA work can proceed in parallel after the API contracts are frozen. Any missing aggregation endpoint should be added to Platform API without bypassing the existing Policy Engine.

## 14. Deliverables

| Artifact | Description |
|---|---|
| `enterprise-agent-portal` repository | React/TypeScript application |
| Vite/Fluent UI configuration | Frontend foundation |
| Typed Platform API client | Agent and execution DTOs/hooks |
| Dashboard | Authorized summary metrics |
| Agent Catalog and Details | Discovery and metadata |
| Execution Monitor and Details | Execution tracking and findings |
| Dockerfile and Nginx configuration | Local static hosting and API proxy |
| Updated Docker Compose | Portal service |
| Automated test report | Component, integration and security tests |
| README | Setup, local URLs and troubleshooting |
| Screenshots/demo notes | Stakeholder demonstration evidence |

## 15. Acceptance Checklist

### Frontend
- [ ] React, TypeScript and Vite project builds successfully.
- [ ] Fluent UI layout and navigation work.
- [ ] Dashboard displays real authorized metrics.
- [ ] Agent Catalog and Details display correct metadata.
- [ ] Execution Monitor and Details display real results.
- [ ] Team/environment filters work within authorized scope.

### Security
- [ ] Browser never accesses PostgreSQL directly.
- [ ] API enforces team authorization for list and detail routes.
- [ ] Direct URL access does not reveal unauthorized resources.
- [ ] Findings are escaped and no secrets are displayed.
- [ ] Demo identity limitations are clearly documented.

### Quality and deployment
- [ ] Tests W5-T01 through W5-T20 pass or blockers are documented.
- [ ] Local Docker Compose deployment is reproducible.
- [ ] Existing MCP/Copilot integration still works.
- [ ] Portal remains read-only.
- [ ] README documents configuration and operation.

## 16. Definition of Done

Week 5 is complete when:

1. A developer can start the portal locally through the documented Docker Compose setup.
2. Dashboard metrics reflect real, authorized Platform API data.
3. Users can discover permitted agents and inspect their details.
4. Users can search, filter and inspect execution history and findings.
5. Backend and Frontend views respect the same governance rules as MCP/API.
6. Unauthorized direct URL and manipulated query attempts do not expose data.
7. Component, integration and regression tests pass.
8. No write or administrative operation is exposed in the portal.

## 17. Risks and Decisions

- **Authentication:** The local demonstration identity is not a production IAM solution. Do not publish the portal to a shared network without approved authentication and session management.
- **API readiness:** Missing pagination, filtering or summary contracts can block the UI; freeze or extend APIs early.
- **Metrics correctness:** Do not derive platform-wide totals from one page of executions.
- **Data sensitivity:** Findings and diagnostics may contain source-code context; apply redaction and access controls.
- **Scope:** Do not introduce approvals, workflows, FinOps dashboards or agent publication screens in Week 5.
- **Deployment:** Browser traffic should use a stable API proxy path; Docker service names are not public browser hostnames.

## Final Recommendation

**Keep the Week 5 portal read-only and operationally useful.** Its main value is making the Week 1–4 platform visible: which agents exist, who can use them, what ran, and what findings were produced. This creates a credible user experience for the Week 6 end-to-end acceptance demonstration without expanding the MVP into a full administration product.
