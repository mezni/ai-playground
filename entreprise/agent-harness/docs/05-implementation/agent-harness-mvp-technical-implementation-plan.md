# Agent Harness MVP Technical Implementation Plan

**Document ID:** DOC-93  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Technical Implementation  
**Parent Documents:**
- DOC-90 — Platform Reference Architecture
- DOC-91 — MVP Scope, Prioritization & Delivery Plan
- DOC-92 — MVP User Stories & Acceptance Criteria

---

## 1. Purpose

This document defines how to implement the Agent Harness MVP.

It converts the product backlog and reference architecture into an engineering execution plan covering:

- Repository organization.
- Frontend implementation.
- Backend implementation.
- Domain boundaries.
- Database and persistence.
- API contracts.
- Agent runtime integration.
- Workflow execution.
- Tool execution and enterprise integrations.
- Security and governance.
- Observability and FinOps.
- Automated testing.
- Deployment and release.

The objective is to build a working platform incrementally without creating unnecessary infrastructure or premature complexity.

## 2. Implementation Principles

### 2.1 Frontend-first, but not frontend-only

The frontend should be designed and implemented first to establish:

- Navigation.
- Application layout.
- Design system.
- Core pages.
- User journeys.
- Interaction patterns.
- Loading, empty, error, and permission states.

However, frontend implementation should not create assumptions that conflict with backend architecture.

Use typed API contracts and realistic mock data initially. Replace mocks with real API integrations progressively.

### 2.2 Vertical-slice delivery

Implement complete capabilities rather than finishing every frontend screen before beginning backend development.

A vertical slice includes:

1. User interface.
2. API contract.
3. Backend application service.
4. Domain logic.
5. Persistence.
6. Authorization.
7. Tests.
8. Observability.

### 2.3 Security-first implementation

Security requirements must be included in the initial implementation.

Do not defer:

- Authentication.
- Tenant isolation.
- Resource-level authorization.
- Tool execution authorization.
- Secret management.
- Audit events.
- Execution limits.
- Secure integration boundaries.

### 2.4 Modular monolith initially

Start with one backend application organized by domain.

Use separate processes for API and background workers where required, but do not create numerous microservices before there is a demonstrated need.

### 2.5 Framework independence

The core harness must not depend directly on LangGraph APIs.

Define framework-independent contracts and implement LangGraph through an adapter.

---

# 3. Technology Baseline

| Area | Technology |
|---|---|
| Backend language | Python |
| Backend framework | FastAPI |
| Python dependency management | uv |
| Frontend | React + TypeScript |
| Frontend build | Vite |
| UI components | Tailwind CSS + shadcn/ui |
| Routing | React Router |
| Server state | TanStack Query |
| Local state | Zustand |
| Forms | React Hook Form + Zod |
| Diagrams | React Flow |
| Charts | Recharts |
| Database | PostgreSQL |
| Cache | Redis |
| Messaging | RabbitMQ initially |
| ORM | SQLAlchemy |
| Database migrations | Alembic |
| Agent framework | LangGraph adapter |
| Tool protocol | MCP where appropriate |
| Authentication | OIDC |
| Authorization | RBAC + ABAC |
| Model access | LLM Gateway |
| Observability | OpenTelemetry |
| Backend tests | pytest |
| Frontend tests | Vitest + React Testing Library |
| End-to-end tests | Playwright |
| Containers | Docker |
| CI/CD | GitHub Actions or equivalent |

Technology decisions should be captured in ADRs before implementation where alternatives materially affect the architecture.

---

# 4. Repository Structure

Recommended initial repository:

```text
agent-harness/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── router.tsx
│   │   │   ├── providers/
│   │   │   └── layouts/
│   │   │
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── common/
│   │   │   ├── forms/
│   │   │   ├── tables/
│   │   │   └── feedback/
│   │   │
│   │   ├── features/
│   │   │   ├── dashboard/
│   │   │   ├── agents/
│   │   │   ├── models/
│   │   │   ├── workflows/
│   │   │   ├── executions/
│   │   │   ├── approvals/
│   │   │   ├── integrations/
│   │   │   ├── observability/
│   │   │   ├── finops/
│   │   │   ├── security/
│   │   │   └── administration/
│   │   │
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── validation/
│   │   │   └── utilities/
│   │   │
│   │   ├── hooks/
│   │   ├── stores/
│   │   ├── types/
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── pyproject.toml
│   ├── uv.lock
│   ├── src/
│   │   └── agent_harness/
│   │       ├── main.py
│   │       ├── api/
│   │       ├── core/
│   │       ├── shared/
│   │       │
│   │       ├── identity/
│   │       ├── tenants/
│   │       ├── agents/
│   │       ├── models/
│   │       ├── executions/
│   │       ├── workflows/
│   │       ├── tools/
│   │       ├── integrations/
│   │       ├── approvals/
│   │       ├── observability/
│   │       ├── audit/
│   │       ├── cost_management/
│   │       ├── policies/
│   │       ├── evaluation/
│   │       └── artifacts/
│   │
│   ├── migrations/
│   └── tests/
│
├── database/
│   ├── seeds/
│   └── development/
│
├── infrastructure/
│   ├── docker/
│   ├── compose/
│   └── deployment/
│
├── docs/
├── scripts/
├── tests/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   └── performance/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

### 4.1 Backend domain structure

Each domain should follow a consistent internal organization when its complexity justifies it:

```text
agents/
├── domain/
│   ├── entities/
│   ├── value_objects/
│   ├── repositories.py
│   └── exceptions.py
│
├── application/
│   ├── commands/
│   ├── queries/
│   └── services/
│
├── infrastructure/
│   ├── persistence/
│   └── adapters/
│
└── api/
    ├── routes.py
    └── schemas.py
```

Avoid creating empty directories for every possible future capability. Introduce detailed subpackages as implementation requires them.

---

# 5. Frontend Implementation Plan

## 5.1 Application shell

Build the application shell before implementing business features.

Components:

- Sidebar navigation.
- Header.
- Breadcrumbs.
- User menu.
- Tenant selector where applicable.
- Notification area.
- Main content container.
- Responsive layout.
- Error boundary.

## 5.2 Initial navigation

```text
Dashboard

Build
├── Agents
├── Models
└── Workflows

Operate
├── Executions
├── Approvals
└── Integrations

Observe
├── Execution Traces
├── Audit
└── FinOps

Govern
├── Policies
├── Security
└── Administration
```

Navigation visibility is not authorization. Backend APIs must enforce permissions independently.

## 5.3 Frontend implementation sequence

| Step | Feature | Deliverable |
|---|---|---|
| FE-01 | Application shell | Layout and navigation |
| FE-02 | Design system | Reusable UI components |
| FE-03 | Dashboard | Initial platform overview |
| FE-04 | Agent list | Searchable agent table |
| FE-05 | Agent details | Agent information and versions |
| FE-06 | Agent editor | Agent definition form |
| FE-07 | Model management | Model profile pages |
| FE-08 | Workflow list | Workflow management |
| FE-09 | Workflow designer | Initial sequential workflow editor |
| FE-10 | Execution console | Execution list and details |
| FE-11 | Execution timeline | Events and status |
| FE-12 | Approval inbox | Human approval interface |
| FE-13 | Integrations | Connector configuration |
| FE-14 | Trace explorer | Execution trace inspection |
| FE-15 | FinOps | Usage and estimated cost |
| FE-16 | Administration | Users, roles, and policies |

## 5.4 Frontend feature structure

Example:

```text
features/agents/
├── api/
│   └── agents-api.ts
├── components/
│   ├── agent-table.tsx
│   ├── agent-form.tsx
│   ├── agent-status-badge.tsx
│   └── agent-version-list.tsx
├── hooks/
│   └── use-agents.ts
├── pages/
│   ├── agents-page.tsx
│   ├── agent-details-page.tsx
│   └── agent-editor-page.tsx
├── schemas/
│   └── agent-schema.ts
└── types/
    └── agent.ts
```

## 5.5 Frontend state management

Use:

- TanStack Query for API state.
- Zustand for local application state.
- React Hook Form for form state.
- Zod for client-side validation.

Do not duplicate server-owned data in Zustand without a clear reason.

## 5.6 UI state requirements

Every data-driven page should support:

- Loading.
- Empty.
- Success.
- Error.
- Permission denied.
- Not found.
- Validation failure.

Use optimistic updates only when rollback and conflict handling are well-defined.

---

# 6. Backend Implementation Plan

## 6.1 Backend layers

```text
API Layer
    |
Application Layer
    |
Domain Layer
    |
Infrastructure Layer
    |
PostgreSQL / Redis / Broker / External Adapters
```

Responsibilities:

| Layer | Responsibility |
|---|---|
| API | HTTP contracts, authentication integration, request validation |
| Application | Use cases, orchestration, transaction boundaries |
| Domain | Business rules and domain state |
| Infrastructure | Database, broker, framework and provider adapters |

The domain layer must not depend on FastAPI or LangGraph.

## 6.2 Initial backend domains

| Domain | Initial Responsibility |
|---|---|
| identity | Authentication context and authorization |
| tenants | Tenant and membership resolution |
| agents | Definitions and version lifecycle |
| models | Model profiles and provider configuration |
| executions | Execution lifecycle and persistence |
| workflows | Workflow definitions and orchestration |
| tools | Tool registry and execution gateway |
| integrations | External connector management |
| approvals | Human task and approval lifecycle |
| audit | Security and administrative events |
| observability | Trace and execution event integration |
| cost_management | Usage and cost calculation |
| policies | Guardrail and authorization policies |

## 6.3 Application service examples

```python
class CreateAgent:
    def execute(self, command):
        ...


class PublishAgent:
    def execute(self, command):
        ...


class SubmitExecution:
    def execute(self, command):
        ...


class ApproveOperation:
    def execute(self, command):
        ...
```

Application services coordinate domain behavior and persistence. They should not contain framework-specific agent logic.

---

# 7. Agent Runtime and Framework Adapter

## 7.1 Core runtime contract

Define a framework-independent interface:

```python
from typing import Protocol


class AgentExecutor(Protocol):
    async def execute(
        self,
        request: "AgentExecutionRequest",
    ) -> "AgentExecutionResult":
        ...
```

The request should include:

- Execution ID.
- Tenant ID.
- User or workload identity.
- Agent definition version.
- Model profile version.
- Input payload.
- Authorized tool capabilities.
- Execution limits.
- Correlation and trace context.

The result should include:

- Structured output.
- Execution status.
- Usage information.
- Artifact references.
- Error information when applicable.

## 7.2 LangGraph adapter

Initial implementation:

```text
agent_runtime/
├── contracts/
│   ├── executor.py
│   ├── request.py
│   └── result.py
│
├── services/
│   └── runtime_service.py
│
└── adapters/
    └── langgraph/
        ├── executor.py
        ├── state.py
        └── graph_factory.py
```

The adapter translates harness contracts into LangGraph execution.

Do not expose LangGraph types in public API contracts or persistent business-domain models.

## 7.3 Runtime execution sequence

1. Receive an execution request.
2. Resolve trusted tenant and execution identity.
3. Load the pinned agent definition.
4. Resolve the approved model profile.
5. Validate execution limits.
6. Construct authorized runtime context.
7. Invoke the framework adapter.
8. Process model and tool requests.
9. Validate output.
10. Persist results and usage.
11. Emit lifecycle events.
12. Complete the execution.

---

# 8. Workflow and Background Execution

## 8.1 API and worker separation

FastAPI handles:

- User requests.
- Authentication.
- Authorization.
- Validation.
- Execution submission.
- Status queries.
- Cancellation requests.

Workers handle:

- Agent execution.
- Workflow execution.
- Tool operations.
- Evaluation jobs.

Long-running execution must not run inside an HTTP request handler.

## 8.2 Initial worker topology

```text
                    Frontend
                       |
                  FastAPI API
                       |
              Execution Application
                       |
                  PostgreSQL
                       |
                  RabbitMQ
                       |
                Workflow Worker
                       |
                 Agent Runtime
                       |
                Tool Gateway
                       |
              Integration Layer
                       |
              Enterprise Systems
```

Start with one workflow worker and one agent worker process type if needed. Separate worker pools when resource requirements, security boundaries, or scaling behavior justify it.

## 8.3 Execution lifecycle

Initial states:

```text
PENDING
QUEUED
RUNNING
WAITING_FOR_APPROVAL
COMPLETED
FAILED
CANCEL_REQUESTED
CANCELLED
TIMED_OUT
REQUIRES_INTERVENTION
```

Transitions must be validated by the execution domain.

## 8.4 Message handling

Every message should contain:

- Message ID.
- Execution ID.
- Tenant ID.
- Message type.
- Schema version.
- Correlation ID.
- Creation timestamp.
- Payload reference or minimal payload.

Rules:

- Assume at-least-once delivery.
- Deduplicate message handling.
- Use bounded retries.
- Use a dead-letter queue.
- Record processing attempts.
- Do not treat a message acknowledgment as proof of business completion.

---

# 9. Database Implementation

## 9.1 Initial database domains

| Domain | Core Tables |
|---|---|
| Identity | users, roles, memberships |
| Tenants | tenants, tenant_settings |
| Agents | agents, agent_versions |
| Models | model_profiles, model_profile_versions |
| Workflows | workflows, workflow_versions |
| Executions | executions, execution_events |
| Tools | tools, tool_versions, tool_permissions |
| Integrations | integrations, integration_credentials_refs |
| Approvals | approval_tasks, approval_decisions |
| Audit | audit_events |
| Usage | usage_events, cost_records |
| Policies | policies, policy_versions |

Names are illustrative. Final table names should follow the database naming standard.

## 9.2 Persistence rules

- Use UUID or another non-guessable identifier strategy.
- Include tenant ownership on tenant-owned resources.
- Enforce tenant scoping in repository queries and service authorization.
- Add database constraints for important invariants.
- Use transactions for related state changes.
- Use optimistic concurrency for mutable configuration.
- Use immutable version records for published definitions.
- Use indexes based on real query patterns.
- Avoid storing large binary artifacts in relational tables.

## 9.3 Initial storage allocation

| Data | Storage |
|---|---|
| Platform metadata | PostgreSQL |
| Agent definitions and versions | PostgreSQL initially |
| Workflow definitions and versions | PostgreSQL initially |
| Execution state | PostgreSQL |
| Framework checkpoints | Durable PostgreSQL-backed persistence |
| Temporary coordination | Redis |
| Large artifacts | S3-compatible object storage |
| Distributed messages | RabbitMQ |
| Traces and metrics | OpenTelemetry-compatible backends |

Redis must not be the only durable record of execution state.

---

# 10. API Implementation

Initial API prefix:

`/api/v1`

## 10.1 Authentication and tenant context

```text
GET    /api/v1/me
GET    /api/v1/tenants
GET    /api/v1/tenants/{tenant_id}
GET    /api/v1/tenants/{tenant_id}/members
```

These endpoints must resolve authorization from trusted identity and membership data.

## 10.2 Agent APIs

```text
GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/agents/{agent_id}
PATCH  /api/v1/agents/{agent_id}
POST   /api/v1/agents/{agent_id}/validate
POST   /api/v1/agents/{agent_id}/publish
GET    /api/v1/agents/{agent_id}/versions
GET    /api/v1/agents/{agent_id}/versions/{version_id}
```

## 10.3 Model APIs

```text
GET    /api/v1/model-profiles
POST   /api/v1/model-profiles
GET    /api/v1/model-profiles/{profile_id}
PATCH  /api/v1/model-profiles/{profile_id}
POST   /api/v1/model-profiles/{profile_id}/test
```

## 10.4 Workflow APIs

```text
GET    /api/v1/workflows
POST   /api/v1/workflows
GET    /api/v1/workflows/{workflow_id}
PATCH  /api/v1/workflows/{workflow_id}
POST   /api/v1/workflows/{workflow_id}/validate
POST   /api/v1/workflows/{workflow_id}/publish
GET    /api/v1/workflows/{workflow_id}/versions
```

## 10.5 Execution APIs

```text
POST   /api/v1/executions
GET    /api/v1/executions
GET    /api/v1/executions/{execution_id}
POST   /api/v1/executions/{execution_id}/cancel
GET    /api/v1/executions/{execution_id}/events
GET    /api/v1/executions/{execution_id}/trace
```

Use SSE for live execution events initially. Every event stream must enforce authorization and filter events to the requesting user or tenant.

## 10.6 Approval APIs

```text
GET    /api/v1/approvals
GET    /api/v1/approvals/{approval_id}
POST   /api/v1/approvals/{approval_id}/approve
POST   /api/v1/approvals/{approval_id}/reject
```

## 10.7 Tool and integration APIs

```text
GET    /api/v1/tools
POST   /api/v1/tools
GET    /api/v1/integrations
POST   /api/v1/integrations
GET    /api/v1/integrations/{integration_id}
POST   /api/v1/integrations/{integration_id}/test
```

Tool execution should not be exposed as an unrestricted generic endpoint. It must be mediated by the execution gateway and the caller's authorized execution context.

## 10.8 API contract standards

All APIs should define:

- Request schema.
- Response schema.
- Authentication requirement.
- Authorization rule.
- Tenant ownership.
- Error contract.
- Pagination behavior.
- Idempotency behavior where applicable.
- Audit requirement.
- Rate limits.

---

# 11. Security Implementation Sequence

Security work is part of every phase.

### Security foundation

- OIDC integration.
- Trusted tenant resolution.
- RBAC and ABAC authorization.
- Resource-level access control.
- Secure configuration and secret references.
- Request validation.
- Structured security audit events.

### Execution security

- Agent capability allowlists.
- Runtime execution limits.
- Tool execution gateway.
- Tool input and output validation.
- LLM Gateway enforcement.
- Untrusted-content handling.
- Tenant context propagation.
- Approval policies for sensitive actions.

### Operational security

- Secret rotation.
- Security event monitoring.
- Dependency scanning.
- Container hardening.
- Restricted worker permissions.
- Secure network egress.
- Data retention and deletion controls.

### Mandatory security invariant

No agent may bypass the Tool Execution Gateway, LLM Gateway, or policy enforcement boundaries to perform protected operations.

---

# 12. Observability and FinOps Implementation

## 12.1 Observability foundation

Implement:

- Correlation ID propagation.
- OpenTelemetry instrumentation.
- Structured application logs.
- Execution lifecycle events.
- Agent invocation spans.
- LLM call spans.
- Tool call spans.
- Error and retry tracking.

Do not capture hidden chain-of-thought. Capture structured decisions, tool requests, outcomes, policy results, and evidence references.

## 12.2 FinOps foundation

For every supported model request, capture:

- Tenant.
- User or workload identity.
- Agent.
- Workflow.
- Execution.
- Provider.
- Model.
- Input tokens.
- Output tokens.
- Estimated cost.
- Pricing version.
- Timestamp.

Start with estimated LLM costs. Add infrastructure allocation and provider invoice reconciliation as later capabilities.

## 12.3 Frontend observability

Initial screens:

- Execution list.
- Execution details.
- Execution timeline.
- Tool call details.
- LLM call metadata.
- Usage summary.
- Estimated cost.

Advanced trace analytics can follow after basic execution telemetry is reliable.

---

# 13. Testing Strategy

## 13.1 Backend

Use pytest for:

- Domain unit tests.
- Application service tests.
- API tests.
- Repository tests.
- Database integration tests.
- Worker and message handling tests.
- Agent adapter tests.
- Tool gateway authorization tests.

## 13.2 Frontend

Use Vitest and React Testing Library for:

- Component tests.
- Form validation.
- API state handling.
- Permission-based rendering.
- Error and empty states.
- Feature-level behavior.

## 13.3 End-to-end

Use Playwright for:

- Login.
- Agent creation.
- Agent publication.
- Execution submission.
- Execution monitoring.
- Approval.
- Final result inspection.

## 13.4 Security

Required tests:

- Cross-tenant access.
- Unauthorized tool execution.
- Invalid approval.
- Expired approval.
- Replayed approval.
- Changed operation after approval.
- Prompt injection through retrieved content.
- Secret exposure in logs.
- Invalid execution context.
- Duplicate message processing.
- Unsafe retry after external side effect.

## 13.5 Evaluation

For agent quality:

- Maintain versioned baseline datasets.
- Measure structured output validity.
- Measure task correctness.
- Measure tool selection.
- Track execution reliability.
- Track cost and latency.
- Treat critical security failures as release blockers.

---

# 14. Implementation Phases

## Phase 0 — Engineering Foundation

Deliver:

- Repository structure.
- Backend initialization.
- Frontend initialization.
- Local infrastructure.
- Database migrations.
- CI pipeline.
- Coding standards.
- API conventions.

Exit criteria:

- Frontend starts.
- Backend starts.
- Database connection works.
- Automated tests run.
- CI passes.

## Phase 1 — Frontend Foundation

Deliver:

- Application shell.
- Navigation.
- Design system.
- Dashboard skeleton.
- Agent list.
- Agent details.
- Model list.
- Workflow list.
- Execution console skeleton.

Exit criteria:

- Navigation works.
- Responsive layout works.
- Shared components are established.
- Pages use typed mock data.
- Loading, empty, and error states exist.

## Phase 2 — Identity and Tenant Foundation

Deliver:

- OIDC authentication.
- User context.
- Tenant membership.
- Authorization policies.
- Resource-level authorization.
- Audit foundation.

Exit criteria:

- Protected endpoints require authentication.
- Tenant isolation tests pass.
- Unauthorized access is rejected.

## Phase 3 — Agent and Model Management

Deliver:

- Agent definitions.
- Draft and published versions.
- Agent validation.
- Model profile management.
- LLM Gateway contract.
- Agent management frontend connected to real APIs.

Exit criteria:

- Agent can be created and published.
- Published versions are immutable.
- Model selection is governed.

## Phase 4 — Asynchronous Agent Execution

Deliver:

- Execution API.
- Message broker integration.
- Worker process.
- Agent runtime contract.
- LangGraph adapter.
- Execution persistence.
- Cancellation and recovery baseline.
- Execution frontend connected to real APIs.

Exit criteria:

- User can submit an agent task.
- Worker executes it asynchronously.
- Result is persisted.
- Status is visible.
- Worker restart does not lose durable execution records.

## Phase 5 — Tools and Enterprise Integration

Deliver:

- Tool registry.
- Tool Execution Gateway.
- Policy enforcement.
- Integration registry.
- Credential broker integration.
- First approved connector.
- Tool trace events.

Exit criteria:

- Agent can invoke an authorized tool.
- Unauthorized operations are rejected.
- Credentials are never exposed to agent instructions or model context.

## Phase 6 — Workflow and Human Approval

Deliver:

- Workflow definitions.
- Sequential orchestration.
- Workflow execution.
- Approval task management.
- Approval inbox.
- Approval validation.
- Safe workflow resumption.

Exit criteria:

- Multiple agents execute in sequence.
- Protected operation pauses for approval.
- Approval is bound to the exact operation.
- Authorization is revalidated before execution.

## Phase 7 — Observability, Audit and FinOps

Deliver:

- Execution timeline.
- Distributed tracing.
- Audit explorer.
- Token usage collection.
- Initial cost calculation.
- Operations dashboard.

Exit criteria:

- An execution can be reconstructed from its events and traces.
- Sensitive operations are audited.
- Usage is attributed to executions and tenants.

## Phase 8 — Production Readiness

Deliver:

- Security validation.
- Performance testing.
- Recovery testing.
- Backup and restore verification.
- Monitoring and alerting.
- Deployment automation.
- Operational runbooks.

Exit criteria:

- Critical security scenarios pass.
- Recovery behavior is validated.
- Operational ownership is defined.
- Production go/no-go criteria are satisfied.

---

# 15. Engineering Delivery Checkpoints

Each implementation step should produce a reviewable result.

| Checkpoint | Deliverable | Validation |
|---|---|---|
| CP-01 | Repository initialized | Local startup |
| CP-02 | Frontend shell | UI review |
| CP-03 | Backend foundation | API health check |
| CP-04 | Database and migrations | Migration tests |
| CP-05 | Identity and tenant context | Security tests |
| CP-06 | Agent management | CRUD and publication tests |
| CP-07 | Model management | Gateway validation |
| CP-08 | Agent execution | End-to-end agent run |
| CP-09 | Tool gateway | Authorization tests |
| CP-10 | Enterprise connector | Integration test |
| CP-11 | Workflow orchestration | Multi-agent scenario |
| CP-12 | Human approval | Approval security tests |
| CP-13 | Observability | Trace inspection |
| CP-14 | FinOps | Usage and cost verification |
| CP-15 | Production readiness | Go/no-go review |

## 16. Development Workflow

For each implementation step:

1. Identify the feature and related user stories.
2. Confirm dependencies.
3. Define acceptance criteria.
4. Design the UI if the feature has a frontend component.
5. Define or update API contracts.
6. Implement backend behavior.
7. Implement frontend integration.
8. Add unit and integration tests.
9. Add authorization and audit checks.
10. Update documentation.
11. Run automated checks.
12. Review the changes.
13. Commit with a descriptive Git message.

Every implementation step should identify:

- Step ID.
- Objective.
- Files to create or modify.
- Implementation details.
- Commands to execute.
- Tests to run.
- Expected result.
- Git commit message.

## 17. Recommended Initial Build Order

The first implementation sequence should be:

| Order | Step | Scope |
|---|---|---|
| 1 | INIT-01 | Initialize repository |
| 2 | INIT-02 | Initialize backend with FastAPI and uv |
| 3 | INIT-03 | Initialize frontend with React, TypeScript, and Vite |
| 4 | INIT-04 | Configure local PostgreSQL, Redis, and RabbitMQ |
| 5 | INIT-05 | Configure database migrations |
| 6 | FE-01 | Implement application shell |
| 7 | FE-02 | Implement design system |
| 8 | FE-03 | Implement dashboard |
| 9 | IAM-01 | Implement authentication foundation |
| 10 | IAM-02 | Implement tenant context and authorization |
| 11 | AGT-01 | Implement agent domain and persistence |
| 12 | AGT-02 | Implement agent list and details APIs |
| 13 | AGT-03 | Implement agent editor |
| 14 | AGT-04 | Implement validation and publication |
| 15 | LLM-01 | Implement model profile domain |
| 16 | LLM-02 | Implement LLM Gateway contract |
| 17 | EXE-01 | Implement execution domain |
| 18 | EXE-02 | Implement queue and worker |
| 19 | EXE-03 | Implement framework-independent runtime |
| 20 | EXE-04 | Implement LangGraph adapter |

Continue with tools, integrations, workflows, approvals, observability, and FinOps.

## 18. Technical Decisions to Validate Before Coding

The following decisions must be finalized through ADRs:

| Decision | Initial Recommendation |
|---|---|
| Backend architecture | Modular monolith |
| Agent framework | LangGraph adapter |
| Workflow durability | Framework checkpointing plus harness-owned execution state |
| Messaging | RabbitMQ |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | External OIDC provider |
| Authorization | RBAC + ABAC |
| Model access | Internal LLM Gateway |
| Tool execution | Central Tool Execution Gateway |
| Integration protocol | MCP where appropriate, with controlled REST adapters |
| Live execution updates | SSE |
| Artifact storage | S3-compatible object storage |
| Deployment | Docker initially |
| Orchestration platform | Kubernetes when justified by operational needs |

### 18.1 Workflow durability decision

The MVP must distinguish between:

- Harness-owned execution lifecycle and business state.
- Workflow engine checkpoint and internal graph state.

Neither should be assumed to replace the other.

Persist enough information to identify the last safe execution point and reconcile external side effects.

### 18.2 Message broker decision

RabbitMQ is the initial recommendation for queue-based worker distribution.

If future requirements demand complex durable scheduling, long-running timers, or extensive workflow recovery, evaluate Temporal through an ADR rather than adding multiple overlapping orchestration systems.

### 18.3 Frontend-first decision

The frontend may use mock services initially, but mock contracts must match the intended API schemas.

Do not allow mock-specific data structures to become permanent application-domain contracts.

---

# 19. Initial Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Excessive architecture before working software | Slow delivery | Build vertical slices |
| Framework coupling | Difficult evolution | Framework adapter contracts |
| Weak authorization boundaries | Security exposure | Central enforcement and negative tests |
| Duplicate message processing | Repeated side effects | Idempotency and reconciliation |
| Incomplete execution durability | Lost workflow progress | Durable state and recovery tests |
| Uncontrolled model usage | Unexpected costs | Gateway and budgets |
| Frontend/backend contract drift | Integration defects | OpenAPI and generated types |
| Too many services too early | Operational overhead | Modular monolith |
| Prompt injection | Unauthorized behavior | Treat external content as untrusted |
| Premature Kubernetes adoption | Increased complexity | Docker-first deployment |

---

# 20. Definition of Done for the MVP

The MVP is ready for release when:

- Users can authenticate.
- Tenant isolation is enforced.
- Agents can be created and published.
- Model access is controlled through the LLM Gateway.
- Executions are asynchronous and durable.
- Agents can invoke authorized tools through the Tool Execution Gateway.
- Workflows can coordinate multiple agents.
- Sensitive operations support human approval.
- Approval is bound to the exact operation and revalidated.
- Execution results and artifacts are persisted.
- Execution events and traces are inspectable.
- Sensitive actions are audited.
- Usage and estimated model costs are attributable.
- Critical execution limits are enforced.
- Worker recovery behavior is tested.
- Automated security, integration, and end-to-end tests pass.
- Deployment and operational runbooks exist.

## 21. Final Engineering Recommendation

Build the platform in this order:

1. Establish the repository and development foundation.
2. Design the frontend shell and core user journeys.
3. Implement authentication, tenant context, and authorization.
4. Implement agent and model management.
5. Implement asynchronous execution and runtime abstraction.
6. Implement the Tool Execution Gateway and initial connector.
7. Implement workflow orchestration and human approval.
8. Complete observability, audit, and FinOps.
9. Validate resilience, security, and production readiness.

The first major milestone is not a fully featured agent platform.

It is a secure, observable, recoverable vertical slice that demonstrates the complete journey from user request to governed agent execution and persisted result.

**The architecture should make future capabilities possible without requiring all of them to be implemented in the MVP.**
