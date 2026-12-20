# Agent Harness Frontend MVP Architecture Review, Design Consistency & Final Implementation Readiness Assessment

**Document ID:** DOC-144  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Architecture / Architecture Governance

---

# 1. Purpose

This document provides the final architecture review and implementation readiness assessment for the Agent Harness frontend MVP.

The frontend documentation defines the user experience, component architecture, API integration, security, testing, deployment, and production operations.

Before implementation begins, these decisions must be reviewed as one coherent architecture.

The objectives are to:

- Validate architectural consistency.
- Confirm MVP scope.
- Identify contradictions and duplicated responsibilities.
- Verify frontend/backend boundaries.
- Confirm security and tenant-isolation requirements.
- Validate API dependencies.
- Establish implementation sequencing.
- Identify unresolved architecture decisions.
- Define measurable readiness gates.
- Provide a controlled transition from documentation to implementation.

This document does not replace the detailed frontend specifications. It acts as their architecture governance and implementation-readiness baseline.

# 2. Architecture Review Scope

The review covers:

| Domain | Reviewed documentation |
|---|---|
| Frontend UX and design | DOC-129, DOC-130, DOC-121 |
| Component architecture | DOC-131 |
| Frontend API contracts | DOC-132, DOC-123 |
| Authentication and authorization | DOC-133, DOC-124 |
| Dashboard and agent/workflow management | DOC-134 |
| Execution and trace experience | DOC-135 |
| Evaluation and FinOps | DOC-137 |
| Knowledge, artifacts and releases | DOC-138 |
| MVP integration and user journeys | DOC-139 |
| API readiness | DOC-141 |
| Release and deployment | DOC-142 |
| Production operations | DOC-143 |
| Implementation roadmap | DOC-122 |
| Frontend quality | DOC-125, DOC-126, DOC-127 |

The review must also consider the backend architecture, integration layer, execution infrastructure, governance, and observability specifications.

# 3. Target Frontend Architecture

## 3.1 Architecture overview

The frontend is a presentation and interaction layer for the Agent Harness platform.

It communicates with the platform through secured APIs and must not directly access:

- LangGraph or other workflow framework internals.
- LLM provider APIs.
- Enterprise connectors.
- Internal worker services.
- Database infrastructure.
- Secrets management services.

```mermaid
flowchart TB
    USER[Platform User]

    subgraph FRONTEND["Agent Harness Frontend"]
        SHELL[Application Shell]
        AUTH[Authentication and Tenant Context]
        FEATURES[Feature Modules]
        STATE[Client and Server State]
        API[Shared API Client]
        REALTIME[Realtime Event Manager]
    end

    subgraph CONTROL["Control Plane"]
        BFF[Backend for Frontend]
        IAM[Identity and Authorization]
        CATALOG[Agent and Workflow Catalog]
        EXECAPI[Execution APIs]
        APPROVAL[Approval APIs]
        OBSAPI[Observability APIs]
        GOVERNANCE[Governance APIs]
    end

    subgraph DATA["Execution and Data Plane"]
        ORCH[Workflow Orchestrator]
        WORKERS[Agent Workers]
        GATEWAY[Tool Execution Gateway]
        LLM[LLM Gateway]
        INTEGRATION[Enterprise Integration Layer]
    end

    subgraph SHARED["Shared Infrastructure"]
        DB[(PostgreSQL)]
        REDIS[(Redis)]
        BROKER[Message Broker]
        OBJECT[Object Storage]
        TELEMETRY[OpenTelemetry]
    end

    USER --> SHELL
    SHELL --> AUTH
    SHELL --> FEATURES
    FEATURES --> STATE
    STATE --> API
    FEATURES --> REALTIME

    API --> BFF
    REALTIME --> BFF
    BFF --> IAM
    BFF --> CATALOG
    BFF --> EXECAPI
    BFF --> APPROVAL
    BFF --> OBSAPI
    BFF --> GOVERNANCE

    EXECAPI --> ORCH
    ORCH --> BROKER
    BROKER --> WORKERS
    WORKERS --> GATEWAY
    GATEWAY --> INTEGRATION
    WORKERS --> LLM

    CATALOG --> DB
    ORCH --> DB
    ORCH --> REDIS
    WORKERS --> OBJECT
    WORKERS --> TELEMETRY
```

## 3.2 Architectural boundaries

| Component | Owns | Does not own |
|---|---|---|
| Frontend | Presentation, user interaction, local UI state | Business authorization |
| API client | Transport, correlation, error normalization | Business logic |
| BFF/API gateway | Session and API boundary | Agent reasoning |
| Control plane | Catalogues, policies, administration | Long-running execution |
| Workflow engine | Durable orchestration and execution state | Frontend presentation |
| Agent runtime | Agent invocation and tool-call lifecycle | User interface |
| Integration layer | Enterprise connectivity and credentials | Agent decision-making |
| LLM Gateway | Model access and usage controls | Workflow lifecycle |
| Observability | Traces, logs, metrics and audit references | Hidden reasoning disclosure |

The frontend must not duplicate backend business rules as an alternative enforcement mechanism.

# 4. Final MVP Scope

## 4.1 Included capabilities

The MVP should provide a coherent end-to-end experience for defining agents, creating workflows, executing them, observing execution, and handling human approval.

| Capability | MVP scope | Priority |
|---|---|---|
| Application shell | Navigation, layout, user menu | P0 |
| Authentication | Login, logout, session handling | P0 |
| Tenant context | Tenant selection and isolation | P0 |
| Dashboard | Operational summary | P0 |
| Agent management | List, create, edit, validate, publish | P0 |
| Workflow management | List, create, edit, validate, publish | P0 |
| Workflow designer | Basic node-based editor | P0 |
| Execution console | List, submit, inspect and cancel | P0 |
| Realtime updates | SSE and state reconciliation | P0 |
| Trace explorer | Execution timeline and basic span details | P0 |
| Human approvals | Inbox, details, approve and reject | P0 |
| Error handling | Global and feature-level recovery | P0 |
| Permission-aware UI | Navigation and action visibility | P0 |
| Basic observability | Correlation and frontend telemetry | P0 |

## 4.2 Deferred capabilities

The following should be implemented after the MVP unless a critical dependency requires an earlier foundation.

| Capability | Deferred scope |
|---|---|
| Evaluation Center | Advanced datasets, comparisons and evaluation analysis |
| Continuous Improvement | Automated recommendations and candidate optimization |
| FinOps | Advanced allocation, forecasting and optimization |
| Knowledge Management | Advanced ingestion and retrieval configuration |
| Artifact Management | Advanced preview, retention and lifecycle management |
| Configuration and Release | Advanced configuration promotion and rollback UI |
| Administration | Advanced platform and tenant administration |
| Advanced analytics | Detailed reporting and custom dashboards |

Deferring these screens does not mean deferring the foundational security, metering, audit, or observability requirements needed by the backend.

# 5. Cross-Document Consistency Review

The following decisions are the authoritative baseline for implementation.

## 5.1 State management

| State category | Owner | Technology |
|---|---|---|
| API data | TanStack Query | TanStack Query |
| Local component state | Component | React state |
| Shared UI state | Feature or application | Zustand where justified |
| Form state | Form | React Hook Form |
| Form validation | Schema | Zod |
| Workflow draft state | Workflow feature | Dedicated feature state |
| Execution state | Backend | API and event stream |
| Session state | BFF or authentication integration | Secure session model |

Rules:

- Do not duplicate API data in Zustand without a documented reason.
- Do not treat browser state as authoritative execution state.
- Invalidate or isolate tenant-scoped cached data when tenant context changes.
- Avoid global state for feature-specific concerns.
- Keep durable workflow and execution state on the backend.

## 5.2 API integration

The frontend must use one shared API client.

Feature modules must use dedicated API adapters.

```text
src/
└── shared/
    └── api/
        ├── client.ts
        ├── errors.ts
        ├── correlation.ts
        ├── generated/
        └── types.ts

└── features/
    ├── agents/
    │   └── api/
    ├── workflows/
    │   └── api/
    ├── executions/
    │   └── api/
    └── approvals/
        └── api/
```

API standards:

- OpenAPI is the source of truth.
- TypeScript API types should be generated from approved contracts.
- Use a common error representation.
- Use request correlation identifiers.
- Use idempotency for sensitive mutations.
- Use ETags or equivalent concurrency control where appropriate.
- Use explicit pagination and filtering contracts.
- Do not silently retry uncertain side effects.

## 5.3 Authentication and authorization

Recommended baseline:

- OIDC-based authentication.
- BFF session model where supported.
- Secure, HttpOnly and SameSite cookies.
- CSRF protection for cookie-authenticated mutations.
- Server-side authorization on every protected operation.
- RBAC and ABAC.
- Default-deny authorization.
- Explicit tenant context.
- Session expiration and revocation support.

The frontend may hide unavailable actions, but the backend must independently enforce authorization.

## 5.4 Execution lifecycle

The frontend must support the following conceptual lifecycle:

```text
CREATED
  |
QUEUED
  |
RUNNING
  |
  +---- WAITING_FOR_APPROVAL
  |
  +---- RETRYING
  |
  +---- COMPLETED
  |
  +---- FAILED
  |
  +---- CANCELLED
```

The final state model must match the backend execution contract.

The frontend must not invent execution transitions or assume that a missing event means the execution has stopped.

## 5.5 Approval lifecycle

Approval is a governed decision, not direct authorization to perform an operation.

An approval must be associated with:

- Tenant.
- Approver identity.
- Execution and workflow.
- Exact operation.
- Target resource.
- Resource version or operation digest.
- Policy version where applicable.
- Decision.
- Timestamp.
- Expiration.

The backend must revalidate authorization and operation validity immediately before executing the protected side effect.

## 5.6 Explainability

The trace explorer should expose:

- Execution hierarchy.
- Agent invocation.
- LLM calls.
- Tool calls.
- Retrieval operations.
- Routing decisions.
- Structured reason codes.
- Evidence references.
- Policy evaluation outcomes.
- Duration and status.
- Usage and cost metadata.

It must not expose hidden chain-of-thought.

# 6. Frontend Technology Baseline

The following technology baseline is approved for the initial implementation unless an explicit architecture decision changes it.

| Area | Technology |
|---|---|
| Language | TypeScript |
| Framework | React |
| Build | Vite |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Icons | Lucide |
| Routing | React Router |
| Server state | TanStack Query |
| Shared client state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Workflow designer | React Flow |
| Tables | TanStack Table |
| Charts | Recharts |
| Unit/component testing | Vitest and React Testing Library |
| API mocking | MSW |
| E2E testing | Playwright |
| Accessibility testing | axe-core |
| Static analysis | ESLint and TypeScript |

The versions must be selected and pinned during project initialization.

Avoid adding libraries that duplicate existing responsibilities.

# 7. Proposed Frontend Project Structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── router/
│   │   ├── providers/
│   │   ├── layouts/
│   │   └── config/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   └── layout/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── observability/
│   │   └── profile/
│   │
│   ├── shared/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── styles/
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── tests/
│   ├── e2e/
│   ├── integration/
│   └── fixtures/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Feature modules should own their components, hooks, API adapters, schemas, and tests.

Shared components must not depend on feature-specific business logic.

# 8. Backend API Readiness Gate

Frontend implementation must not depend on invented API behavior.

Before connecting a feature to a real backend, the corresponding API contract must be approved.

## 8.1 Critical API domains

| Domain | Required contract | Readiness |
|---|---|---|
| Authentication | Session, login, logout, user context | Required |
| Tenant | Tenant discovery and switching | Required |
| Agents | CRUD, validation, publication, versions | Required |
| Workflows | CRUD, validation, publication, versions | Required |
| Executions | Submission, listing, details, cancellation | Required |
| Events | SSE, replay and sequence handling | Required |
| Traces | Trace and span retrieval | Required |
| Approvals | Inbox, detail, decision | Required |
| Dashboard | Summary and operational metrics | Required |

## 8.2 API acceptance criteria

Each API contract must define:

1. Endpoint and HTTP method.
2. Authentication requirements.
3. Authorization requirements.
4. Tenant context behavior.
5. Request schema.
6. Response schema.
7. Error schema.
8. Pagination behavior where applicable.
9. Idempotency behavior where applicable.
10. Concurrency behavior where applicable.
11. Correlation identifier behavior.
12. OpenAPI documentation.
13. Contract tests.

## 8.3 Mock API strategy

The frontend can be implemented before all backend services are complete using MSW.

Mock APIs must:

- Follow approved API contracts.
- Use realistic response schemas.
- Simulate loading, empty, error and conflict states.
- Simulate authentication expiry.
- Simulate tenant changes.
- Simulate SSE disconnects and sequence gaps.
- Be clearly separated from production configuration.

Mocks must not become an undocumented alternative API specification.

# 9. Security Readiness Gate

Security requirements are mandatory for the MVP.

| Requirement | Acceptance condition |
|---|---|
| Authentication | Secure session lifecycle implemented |
| Authorization | Backend enforcement for protected operations |
| Tenant isolation | Tenant-scoped API and cache isolation |
| CSRF | Protected cookie-authenticated mutations |
| XSS | Safe rendering of untrusted content |
| Secrets | No secrets in browser bundles or local storage |
| Input validation | Client validation plus backend validation |
| API errors | No sensitive information exposed |
| Artifact access | Authorized server-mediated access |
| Trace access | Role and tenant restrictions |
| Approval | Operation-bound backend validation |
| Audit | Sensitive actions recorded server-side |
| Telemetry | Sensitive fields redacted |
| Dependencies | Automated dependency and vulnerability scanning |

Security controls cannot be deferred simply because the frontend is an MVP.

# 10. Realtime and Execution Recovery Readiness

Realtime execution updates require explicit reliability behavior.

## 10.1 Event processing

The frontend must support:

- Event identifiers.
- Execution identifiers.
- Event sequence numbers or equivalent ordering information.
- Duplicate detection.
- Reconnection.
- Replay where supported.
- Sequence-gap detection.
- Snapshot reconciliation.

## 10.2 Recovery behavior

```mermaid
sequenceDiagram
    participant UI as Frontend
    participant API as Execution API
    participant SSE as Event Stream
    participant BE as Execution Backend

    UI->>API: Retrieve execution snapshot
    API->>BE: Read authoritative state
    BE-->>API: Current execution state
    API-->>UI: Execution snapshot

    UI->>SSE: Subscribe to execution events
    SSE-->>UI: Event sequence 10
    SSE-->>UI: Event sequence 11

    Note over UI,SSE: Connection interrupted

    UI->>SSE: Reconnect with last event cursor
    SSE-->>UI: Replay available events

    UI->>API: Reconcile current execution state
    API->>BE: Retrieve authoritative state
    BE-->>API: Current state
    API-->>UI: Reconciled snapshot
```

If event replay is unavailable, the frontend must retrieve a fresh execution snapshot.

A disconnected stream must not be interpreted as an execution failure.

## 10.3 Unknown operation outcomes

For execution submission, cancellation, approval, rejection, and other sensitive mutations:

- Preserve the original operation identifier.
- Preserve the idempotency key.
- Display an explicit pending or unknown outcome.
- Reconcile with the backend.
- Do not create a new operation simply because the browser timed out.

# 11. Testing and Quality Gates

The frontend implementation must use multiple testing levels.

| Test level | Purpose | Required |
|---|---|---|
| Unit | Business-independent utility and logic tests | Yes |
| Component | UI behavior and validation | Yes |
| Integration | Feature/API interactions | Yes |
| Contract | OpenAPI compatibility | Yes |
| E2E | Critical user journeys | Yes |
| Accessibility | WCAG-related automated checks | Yes |
| Security | Static analysis and targeted tests | Yes |
| Performance | Bundle and user-experience measurements | Yes |
| Visual regression | Critical visual consistency | Recommended |

## 11.1 Critical E2E journeys

The following journeys must pass before MVP production release.

**Journey A — Authentication**

1. User opens the application.
2. User authenticates.
3. User receives the correct tenant context.
4. User accesses authorized navigation.
5. User logs out.
6. Protected application data is no longer accessible.

**Journey B — Agent management**

1. User opens agent catalogue.
2. User creates an agent.
3. User edits agent configuration.
4. User validates the definition.
5. User publishes an approved version.
6. User views the published version.

**Journey C — Workflow management**

1. User creates a workflow.
2. User adds agent nodes.
3. User configures connections.
4. User validates the workflow.
5. User publishes a version.
6. User views workflow details.

**Journey D — Workflow execution**

1. User selects a published workflow.
2. User selects an environment.
3. User enters valid input.
4. User submits execution.
5. User receives execution identifier.
6. User observes status changes.
7. User opens execution details.
8. User sees the final authoritative result.

**Journey E — Human approval**

1. Execution reaches an approval gate.
2. User receives an approval request.
3. User opens approval details.
4. User reviews the exact operation.
5. User approves or rejects.
6. Backend records the decision.
7. Execution state is reconciled.

**Journey F — Execution recovery**

1. User opens a running execution.
2. SSE connection disconnects.
3. Frontend displays degraded connectivity.
4. Frontend reconnects or retrieves a snapshot.
5. Frontend reconciles current execution state.
6. No duplicate side effect is created.

# 12. Performance and Accessibility Gates

## 12.1 Performance

Initial targets:

| Metric | Target |
|---|---|
| LCP | <= 2.5 seconds at p75 |
| INP | <= 200 ms at p75 |
| CLS | <= 0.1 at p75 |

Additional requirements:

- Route-level code splitting.
- Lazy loading of non-critical modules.
- Controlled chart rendering.
- Pagination for large datasets.
- Virtualization when justified.
- No unnecessary global state updates.
- No unbounded event history in browser memory.

## 12.2 Accessibility

Target WCAG 2.2 AA.

Validate:

- Keyboard navigation.
- Focus management.
- Semantic HTML.
- Screen reader labels.
- Form error announcements.
- Dialog focus behavior.
- Color contrast.
- Status communication beyond color.
- Accessible workflow designer interactions.

# 13. Deployment and Production Readiness

## 13.1 Deployment baseline

The frontend should be deployed as a static application behind an HTTPS-enabled edge or reverse proxy.

Preferred architecture:

- Immutable versioned build artifact.
- Environment-specific runtime configuration.
- Same-origin BFF/API access where practical.
- CDN caching for hashed assets.
- Short caching or revalidation for `index.html`.
- Appropriate security headers.
- Content Security Policy.
- Automated smoke tests.

## 13.2 Release requirements

Every release must include:

- Commit reference.
- Build identifier.
- Artifact checksum.
- Dependency and security scan results.
- Test results.
- Environment configuration reference.
- Deployment record.
- Rollback artifact.

## 13.3 Compatibility

Frontend and backend releases must be compatible.

The frontend must not assume that backend deployments happen simultaneously.

Use additive API changes where practical, version contracts when required, and maintain a documented compatibility window.

# 14. Implementation Sequence

Implementation should follow architectural dependencies rather than screen popularity.

## Phase 1 — Frontend foundation

Deliver:

- React, TypeScript and Vite setup.
- Tailwind and shadcn/ui.
- Application entry point.
- Routing.
- Design tokens.
- Shared component conventions.
- Linting and type checking.
- Unit test infrastructure.

**Exit criteria:** Application builds, runs, and passes baseline quality checks.

## Phase 2 — Application shell and identity

Deliver:

- Application layout.
- Sidebar and header.
- User menu.
- Authentication integration.
- Session handling.
- Tenant context.
- Protected routes.
- Permission-aware navigation.

**Exit criteria:** Authenticated users can securely enter the application under the correct tenant context.

## Phase 3 — API and data foundations

Deliver:

- Shared API client.
- OpenAPI-generated types.
- Error normalization.
- Correlation identifiers.
- Query conventions.
- MSW fixtures.
- Tenant-scoped cache handling.

**Exit criteria:** Feature teams can consume stable API contracts using shared infrastructure.

## Phase 4 — Dashboard and agent management

Deliver:

- Dashboard.
- Agent catalogue.
- Agent creation and editing.
- Validation.
- Publication.
- Version details.

**Exit criteria:** Users can manage agent definitions through the platform API.

## Phase 5 — Workflow management

Deliver:

- Workflow catalogue.
- Workflow creation.
- Basic React Flow designer.
- Node configuration.
- Validation.
- Publication.
- Version details.

**Exit criteria:** Users can create and publish valid workflows without executing logic in the browser.

## Phase 6 — Execution console

Deliver:

- Execution submission.
- Execution list.
- Execution details.
- Status presentation.
- Cancellation.
- SSE subscription.
- Reconnection and reconciliation.

**Exit criteria:** Users can submit and reliably monitor backend-managed executions.

## Phase 7 — Trace explorer and human approval

Deliver:

- Execution timeline.
- Trace hierarchy.
- Span details.
- Evidence and reason-code presentation.
- Approval inbox.
- Approval detail.
- Approve/reject actions.
- Outcome reconciliation.

**Exit criteria:** Users can investigate execution behavior and participate in governed approval workflows.

## Phase 8 — Production hardening

Deliver:

- Security verification.
- Accessibility testing.
- Performance testing.
- E2E tests.
- Telemetry.
- Deployment pipeline.
- Rollback validation.
- Production runbooks.

**Exit criteria:** MVP passes production readiness review.

# 15. Architecture Risks and Mitigations

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-FE-001 | Backend API contracts are incomplete | High | Contract-first development |
| R-FE-002 | Tenant data remains in cache after switching | Critical | Tenant-scoped cache isolation |
| R-FE-003 | Frontend duplicates authorization logic | Critical | Backend enforcement and security tests |
| R-FE-004 | SSE gaps create incorrect execution views | High | Replay and snapshot reconciliation |
| R-FE-005 | Unknown mutation outcome is retried | Critical | Idempotency and reconciliation |
| R-FE-006 | Workflow designer becomes too complex | Medium | Limit MVP node types |
| R-FE-007 | Excessive global state | Medium | Feature-oriented state ownership |
| R-FE-008 | Trace data exposes sensitive information | Critical | Redaction and access controls |
| R-FE-009 | Frontend/backend release incompatibility | High | Compatibility policy and smoke tests |
| R-FE-010 | MVP scope expands uncontrollably | High | Scope control and explicit change review |
| R-FE-011 | Browser telemetry captures sensitive data | High | Privacy filtering and telemetry tests |
| R-FE-012 | UI displays stale approval or execution data | High | Backend reconciliation before sensitive actions |

# 16. Open Architecture Decisions

The following decisions must be resolved or explicitly accepted before production deployment.

| ID | Decision | Recommended direction | Status |
|---|---|---|---|
| ADR-FE-001 | BFF vs direct SPA authentication | BFF preferred | To confirm |
| ADR-FE-002 | SSE vs WebSocket | SSE for initial execution updates | Proposed |
| ADR-FE-003 | API versioning | Explicit compatibility policy | To confirm |
| ADR-FE-004 | Workflow designer node scope | Limited MVP node types | Proposed |
| ADR-FE-005 | Frontend hosting | Static hosting behind HTTPS edge | Proposed |
| ADR-FE-006 | Feature flags | Server-controlled where sensitive | To confirm |
| ADR-FE-007 | Trace storage access | Backend-mediated API | Required |
| ADR-FE-008 | Frontend telemetry provider | OpenTelemetry-compatible solution | To confirm |

A decision may remain open during early implementation if it does not block the affected workstream. However, security-critical decisions must not be deferred beyond the point where their controls are required.

# 17. Implementation Readiness Assessment

Use the following gates before implementation begins.

| Gate | Requirement | Acceptance |
|---|---|---|
| G-01 | Product scope | MVP capabilities approved |
| G-02 | UX specification | Core screens and journeys reviewed |
| G-03 | Design system | Visual and interaction standards approved |
| G-04 | Frontend architecture | Component and state architecture approved |
| G-05 | API contracts | Critical contracts available |
| G-06 | Authentication | Session and tenant model agreed |
| G-07 | Security | Threats and mandatory controls reviewed |
| G-08 | Realtime | Event and reconciliation contract agreed |
| G-09 | Testing | Test strategy and quality gates approved |
| G-10 | Deployment | Hosting and release approach agreed |
| G-11 | Operations | Monitoring and incident ownership established |
| G-12 | Backlog | Implementation stories prioritized |

## 17.1 Readiness status definitions

- **READY:** Requirements and dependencies are sufficiently defined to begin.
- **CONDITIONALLY READY:** Implementation can begin with a documented dependency or temporary mock.
- **BLOCKED:** A missing decision or contract creates unacceptable implementation or security risk.

## 17.2 Final readiness matrix

| Workstream | Initial status | Condition |
|---|---|---|
| Project foundation | READY | Technology baseline accepted |
| Design system | READY | Detailed UI specifications available |
| Application shell | CONDITIONALLY READY | Auth integration contract required |
| Authentication | CONDITIONALLY READY | BFF/session contract required |
| Tenant context | CONDITIONALLY READY | Tenant API and authorization model required |
| Dashboard | CONDITIONALLY READY | Dashboard API contract required |
| Agent management | CONDITIONALLY READY | Agent API contract required |
| Workflow management | CONDITIONALLY READY | Workflow API contract required |
| Execution console | CONDITIONALLY READY | Execution API contract required |
| Realtime events | BLOCKED for production integration | Event/replay contract required |
| Trace explorer | CONDITIONALLY READY | Trace API and data-access contract required |
| Human approval | BLOCKED for production integration | Operation-bound approval contract required |
| Production release | BLOCKED | Security, deployment and operational gates required |

These are documentation-based initial assessments. They must be updated after reviewing actual backend OpenAPI specifications and implementation evidence.

# 18. Definition of Done — Frontend MVP

The frontend MVP is considered complete when:

## Functional

- [ ] Users can authenticate and log out.
- [ ] Users can access the correct tenant.
- [ ] Users can navigate the application.
- [ ] Users can create and manage agents.
- [ ] Users can create and manage workflows.
- [ ] Users can publish approved versions.
- [ ] Users can submit executions.
- [ ] Users can inspect execution status.
- [ ] Users can recover from realtime disconnections.
- [ ] Users can inspect execution traces.
- [ ] Users can review and decide approval requests.

## Architecture

- [ ] Feature-oriented architecture is implemented.
- [ ] Shared API client is used.
- [ ] API types are generated from approved contracts.
- [ ] Server and client state are separated.
- [ ] Backend remains authoritative.
- [ ] No direct enterprise connector access exists from the browser.

## Security

- [ ] Authentication and session controls are verified.
- [ ] Tenant isolation tests pass.
- [ ] Backend authorization is verified.
- [ ] CSRF and XSS protections are tested.
- [ ] No secrets are exposed in frontend assets.
- [ ] Sensitive telemetry is redacted.
- [ ] Approval and side-effect safety are verified.

## Quality

- [ ] Unit and component tests pass.
- [ ] Critical E2E journeys pass.
- [ ] API contract tests pass.
- [ ] Accessibility checks pass.
- [ ] Performance targets are measured.
- [ ] Security scans pass.

## Operations

- [ ] Production telemetry is available.
- [ ] Critical alerts are configured.
- [ ] Deployment and rollback are tested.
- [ ] Support runbooks are available.
- [ ] Incident ownership is established.

# 19. Final Architecture Decision

The Agent Harness frontend MVP will be implemented as a modular React and TypeScript application using Vite.

It will use feature-oriented architecture, a shared API client, TanStack Query for server state, and selective local state management.

The frontend will communicate exclusively through approved platform APIs.

The initial MVP will focus on the end-to-end agent and workflow lifecycle: agent management, workflow design, execution, trace inspection, and human approval.

Authentication, tenant isolation, backend authorization, execution reconciliation, idempotency, and safe handling of uncertain operation outcomes are mandatory foundational capabilities.

Advanced evaluation, FinOps, knowledge management, artifact management, and configuration release experiences will follow after the MVP foundation is stable.

**Implementation should begin only after the relevant readiness gates are satisfied. Documentation approval alone does not replace API contract validation, security verification, or operational testing.**
