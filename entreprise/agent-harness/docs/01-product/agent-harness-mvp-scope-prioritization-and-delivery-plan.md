# Agent Harness MVP Scope, Prioritization & Delivery Plan

**Document ID:** DOC-91  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Product Planning and Delivery  
**Parent:** Agent Harness Product and Architecture

---

## 1. Purpose

This document defines the MVP scope, implementation priorities, delivery phases, and acceptance criteria for the Agent Harness.

The architecture describes a broad enterprise platform. Implementing every capability simultaneously would create unnecessary complexity, delay validation, and increase delivery risk.

The MVP must demonstrate the platform's central value:

> Define agents declaratively, execute them through a controlled runtime, orchestrate workflows, connect them to approved tools, and provide visibility into execution.

The MVP must establish the correct architectural foundations without implementing every advanced enterprise capability.

## 2. MVP Objectives

The MVP must demonstrate that the platform can:

1. Register and manage agent definitions.
2. Execute an agent asynchronously.
3. Use an LLM through a controlled gateway.
4. Execute approved tools through a security boundary.
5. Orchestrate a workflow involving multiple agents.
6. Persist execution state.
7. Display execution progress in the frontend.
8. Capture execution traces and significant decisions.
9. Record token usage and estimated cost.
10. Enforce basic tenant-aware authorization.
11. Support controlled human approval for a sensitive operation.
12. Recover safely from common execution failures.

The MVP should prove these capabilities through a real end-to-end use case rather than isolated demonstrations.

## 3. Product Strategy

The implementation follows three principles.

### 3.1 Frontend-First, Not Frontend-Only

Build the frontend experience early using realistic mock data and stable API contracts.

This provides:

- Early product validation.
- Visibility into navigation and information architecture.
- Faster feedback on user journeys.
- Clear API requirements.
- Early identification of missing operational capabilities.

However, mock implementations must eventually be replaced with real backend services.

### 3.2 Vertical Slices

Deliver complete business capabilities across frontend, API, domain logic, persistence, and testing.

Avoid building all database tables first, then all APIs, then all frontend screens.

Each phase should produce something usable and testable.

### 3.3 Security Foundations First

Some capabilities can be deferred. Security boundaries cannot.

The initial platform must include:

- Authentication.
- Tenant context.
- Authorization.
- Tool execution enforcement.
- Secret protection.
- Execution limits.
- Audit of sensitive actions.
- Safe error handling.

Advanced governance interfaces may come later, but enforcement must exist before exposing enterprise operations.

## 4. MVP Scope

### 4.1 MVP Feature Matrix

| Capability | MVP Scope | Priority |
|---|---|---|
| Frontend shell | Navigation, layout, responsive design | Must |
| Dashboard | Basic execution and agent metrics | Should |
| Agent Management | Create, edit, publish, list agents | Must |
| Agent Definitions | Markdown + YAML parser and validation | Must |
| Model Management | Initial approved model profiles | Must |
| Execution API | Submit, inspect, cancel execution | Must |
| Agent Runtime | Execute one agent invocation | Must |
| Workflow Engine | Basic sequential orchestration | Must |
| Framework Adapter | Initial LangGraph adapter | Must |
| Tool Registry | Register and validate tools | Must |
| Tool Gateway | Enforce authorization and execution limits | Must |
| Integration Layer | One controlled enterprise connector | Must |
| Execution Monitoring | Live status and execution history | Must |
| Tracing | Execution, LLM, and tool-call traces | Must |
| Cost Metering | Token usage and estimated model cost | Must |
| Authentication | OIDC integration | Must |
| Authorization | Basic RBAC and tenant scoping | Must |
| Human Approval | One approval workflow for a sensitive operation | Must |
| Audit | Sensitive operations and approval decisions | Must |
| Artifact Management | Basic execution output and attachments | Should |
| Knowledge Retrieval | Basic document ingestion and retrieval | Should |
| Evaluation | Deterministic and reference-based tests | Should |
| FinOps Dashboard | Basic usage and cost views | Should |
| Advanced Policy Engine | Full policy administration and simulation | Later |
| Advanced Evaluation | Large evaluation datasets and optimization | Later |
| Multi-Region | Active-active or geo-distributed deployment | Later |
| Marketplace | Third-party extension marketplace | Later |
| Advanced Forecasting | Cost prediction and optimization | Later |
| Advanced Compliance | Full governance reporting and evidence automation | Later |

### 4.2 Explicit MVP Exclusions

The following should not be part of the initial delivery unless a validated use case requires them:

- Autonomous production deployment.
- Autonomous infrastructure modification.
- Autonomous permission or policy modification.
- Multi-region active-active execution.
- Full plugin marketplace.
- Arbitrary third-party plugin installation.
- Multiple agent framework implementations.
- Complex visual workflow execution semantics.
- Autonomous self-improvement in production.
- Automated chargeback and billing.
- Custom-built enterprise identity provider.
- Custom LLM model hosting.
- Unrestricted code execution on shared workers.
- Advanced multi-tenant data residency orchestration.

These exclusions protect delivery focus and reduce operational risk.

## 5. Primary MVP User Journey

The MVP should support the following end-to-end journey.

1. Administrator creates a tenant and user.
2. User authenticates.
3. User opens Agent Management.
4. User creates an agent definition.
5. Platform validates the definition.
6. User publishes an agent version.
7. User submits an execution request.
8. Platform validates authorization, quota, and configuration.
9. Execution is queued.
10. Worker starts the agent.
11. Agent calls the LLM Gateway.
12. Agent requests an approved tool operation.
13. Tool Gateway validates the operation.
14. If required, an approval task is created.
15. Authorized user approves or rejects.
16. Execution resumes if approved.
17. Agent produces structured output.
18. Platform stores the result and execution metadata.
19. Usage and cost are recorded.
20. Trace and audit information are available.
21. User reviews the result and execution history.

This journey is the primary acceptance scenario for the MVP.

## 6. Recommended Demonstration Use Case

### Developer Agent and Code Review Agent

The first demonstration should be a controlled software engineering workflow.

**Workflow:**

1. User submits a software development task.
2. Developer Agent analyzes the task.
3. Developer Agent accesses an authorized repository.
4. Developer Agent implements the change.
5. Developer Agent runs approved tests.
6. Developer Agent creates a pull request.
7. Code Review Agent analyzes the change.
8. Review results are displayed.
9. Human reviewer decides whether to approve the proposed merge.
10. The platform records the decision and evidence.

### MVP Safety Boundaries

The initial version may allow:

- Repository reading.
- Branch creation.
- File changes.
- Test execution in an isolated environment.
- Pull request creation.
- Pull request review comments.

The initial version must not allow agents to independently approve or merge pull requests.

Human approval must be bound to the exact commit SHA and pull request state.

The final merge remains subject to the repository's protected branch policies.

## 7. Frontend MVP

The frontend should be built before completing backend functionality.

### 7.1 Initial Navigation

```text
Agent Harness
├── Dashboard
├── Agents
│   ├── Agent List
│   ├── Create Agent
│   ├── Agent Details
│   └── Versions
├── Workflows
│   ├── Workflow List
│   ├── Workflow Designer
│   └── Workflow Details
├── Executions
│   ├── Execution List
│   ├── Execution Details
│   └── Execution Trace
├── Approvals
│   └── Approval Inbox
├── Integrations
├── Monitoring
│   ├── Agent Activity
│   └── Platform Health
├── Cost Management
└── Administration
    ├── Users
    ├── Roles
    └── Settings
```

### 7.2 Frontend Delivery Order

| Step | Screen | Outcome |
|---|---|---|
| FE-01 | Application Shell | Navigation and global layout |
| FE-02 | Dashboard | Platform overview |
| FE-03 | Agent List | Agent discovery and management |
| FE-04 | Create/Edit Agent | Definition management |
| FE-05 | Agent Details | Agent configuration and versions |
| FE-06 | Workflow List | Workflow discovery |
| FE-07 | Workflow Designer | Basic workflow authoring |
| FE-08 | Execution List | Execution monitoring |
| FE-09 | Execution Details | Status and output |
| FE-10 | Execution Trace | Operation-level visibility |
| FE-11 | Approval Inbox | Human decision workflow |
| FE-12 | Integrations | Connector administration |
| FE-13 | Cost Overview | Usage and estimated cost |
| FE-14 | Administration | Users, roles and settings |

Each screen must include appropriate loading, empty, error, and permission-denied states.

### 7.3 Frontend Technology

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- React Router.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- React Flow.
- Recharts.

## 8. Backend MVP

### 8.1 Initial Modules

```text
backend/src/agent_harness/
├── api/
├── core/
│   ├── agents/
│   ├── runtime/
│   ├── workflows/
│   ├── execution/
│   ├── tools/
│   └── contracts/
├── domains/
│   ├── identity/
│   ├── tenants/
│   ├── agent_management/
│   ├── workflow_management/
│   ├── execution_management/
│   ├── tool_management/
│   ├── integrations/
│   ├── policies/
│   ├── approvals/
│   ├── finops/
│   └── governance/
├── frameworks/
│   └── langgraph/
├── infrastructure/
│   ├── database/
│   ├── messaging/
│   ├── cache/
│   ├── llm/
│   ├── secrets/
│   └── observability/
└── workers/
    ├── agent/
    ├── workflow/
    └── integration/
```

Start with a modular monolith and separately runnable workers.

Do not create an independent microservice for every domain.

### 8.2 Initial API Endpoints

**Agents**

```text
GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/agents/{agent_id}
PATCH  /api/v1/agents/{agent_id}
POST   /api/v1/agents/{agent_id}/publish
GET    /api/v1/agents/{agent_id}/versions
```

**Workflows**

```text
GET    /api/v1/workflows
POST   /api/v1/workflows
GET    /api/v1/workflows/{workflow_id}
POST   /api/v1/workflows/{workflow_id}/publish
```

**Executions**

```text
POST   /api/v1/executions
GET    /api/v1/executions
GET    /api/v1/executions/{execution_id}
POST   /api/v1/executions/{execution_id}/cancel
GET    /api/v1/executions/{execution_id}/events
```

**Approvals**

```text
GET    /api/v1/approvals
GET    /api/v1/approvals/{approval_id}
POST   /api/v1/approvals/{approval_id}/approve
POST   /api/v1/approvals/{approval_id}/reject
```

**Integrations**

```text
GET    /api/v1/integrations
POST   /api/v1/integrations
GET    /api/v1/integrations/{integration_id}
POST   /api/v1/integrations/{integration_id}/test
```

**Usage**

```text
GET    /api/v1/usage
GET    /api/v1/usage/executions/{execution_id}
GET    /api/v1/costs/summary
```

These are initial API candidates. Final contracts must follow the API and event governance standards.

## 9. MVP Infrastructure

### 9.1 Recommended Components

| Component | MVP Choice |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI |
| Python Management | uv |
| Database | PostgreSQL |
| Cache | Redis |
| Message Broker | RabbitMQ or managed broker |
| Object Storage | S3-compatible |
| Agent Framework | LangGraph |
| LLM Gateway | Internal abstraction |
| Authentication | OIDC provider |
| Secrets | Managed secrets service |
| Observability | OpenTelemetry |
| Local Development | Docker Compose |
| Deployment | Docker-based deployment |

### 9.2 Initial Deployment Topology

```mermaid id="m3fxm9"
flowchart TB
    USER["User Browser"]
    WEB["React Frontend"]
    API["FastAPI"]
    BROKER["Message Broker"]

    subgraph WORKERS["Worker Processes"]
        AGENT["Agent Worker"]
        FLOW["Workflow Worker"]
        INTEGRATION["Integration Worker"]
    end

    PG["PostgreSQL"]
    REDIS["Redis"]
    OBJECT["Object Storage"]
    LLM["LLM Provider"]
    EXT["Enterprise Connector"]
    OTEL["OpenTelemetry"]

    USER --> WEB
    WEB --> API
    API --> PG
    API --> BROKER
    BROKER --> AGENT
    BROKER --> FLOW
    FLOW --> AGENT
    AGENT --> LLM
    AGENT --> INTEGRATION
    INTEGRATION --> EXT
    AGENT --> PG
    AGENT --> REDIS
    AGENT --> OBJECT
    API --> OTEL
    AGENT --> OTEL
```

The initial deployment can run API and worker processes on a small number of hosts or containers.

Scale individual worker pools when workload requirements justify it.

## 10. Delivery Phases

The following phases define sequencing, not fixed calendar commitments. Actual durations depend on team capacity, integration access, security requirements, and stakeholder availability.

### Phase 0 — Product and Technical Foundation

**Objective:** Establish the development baseline.

Deliverables:

- Repository structure.
- Backend application initialization.
- Frontend application initialization.
- Development environment.
- Docker Compose.
- PostgreSQL connectivity.
- Redis connectivity.
- Message broker connectivity.
- CI/CD foundation.
- Coding standards.
- Logging and error conventions.
- Initial API contracts.

Acceptance criteria:

- Frontend starts successfully.
- Backend starts successfully.
- Database migrations execute.
- Local infrastructure starts reproducibly.
- Automated quality checks run in CI.

### Phase 1 — Frontend Experience

**Objective:** Establish the product experience.

Deliverables:

- Application shell.
- Dashboard.
- Agent list.
- Agent editor.
- Workflow list.
- Workflow designer.
- Execution list.
- Execution details.
- Approval inbox.
- Mock API integration.

Acceptance criteria:

- Navigation is functional.
- Screens have consistent design.
- Loading, empty, error, and unauthorized states exist.
- Forms validate input.
- Responsive behavior is acceptable.
- User journeys can be demonstrated using mock data.

### Phase 2 — Identity and Agent Management

**Objective:** Allow authorized users to manage agents.

Deliverables:

- OIDC authentication.
- User identity context.
- Basic tenant support.
- RBAC.
- Agent definition parser.
- Agent registry.
- Agent versioning.
- Definition validation.
- Publish lifecycle.

Acceptance criteria:

- Users authenticate.
- Tenant context is trusted.
- Users can create and edit draft definitions.
- Invalid definitions are rejected.
- Published versions are immutable.
- Access to agent resources is authorized.

### Phase 3 — Agent Execution

**Objective:** Execute an agent asynchronously.

Deliverables:

- Execution API.
- Execution persistence.
- Message broker integration.
- Agent worker.
- LangGraph adapter.
- LLM Gateway.
- Structured output.
- Execution status tracking.
- Cancellation foundation.

Acceptance criteria:

- User can submit an execution.
- API returns an execution ID.
- Worker processes the request.
- Agent returns structured output.
- Execution state is persisted.
- Worker restart does not lose durable execution state.
- Model usage is captured.

### Phase 4 — Workflow Orchestration

**Objective:** Execute multi-step agent workflows.

Deliverables:

- Workflow definitions.
- Workflow versioning.
- Sequential execution.
- Agent delegation.
- Durable checkpoints.
- Retry handling.
- Workflow monitoring.
- Workflow visualization.

Acceptance criteria:

- A workflow can invoke multiple agents.
- State transitions are persisted.
- Failures are visible.
- Recovery is tested.
- Workflow versions are pinned to executions.

### Phase 5 — Tool Execution and Integration

**Objective:** Connect agents to controlled enterprise capabilities.

Deliverables:

- Tool registry.
- Tool schemas.
- Tool Execution Gateway.
- Policy checks.
- Credential broker integration.
- Initial enterprise connector.
- Tool execution tracing.
- Rate limits and timeouts.

Acceptance criteria:

- Agents can invoke only registered tools.
- Unauthorized operations are rejected.
- Credentials are not exposed to agents.
- Tool arguments are validated.
- External operation outcomes are recorded.
- Sensitive operations are auditable.

### Phase 6 — Human Approval and Audit

**Objective:** Add controlled human oversight.

Deliverables:

- Human Task Service.
- Approval Service.
- Approval Inbox.
- Approval policies for the initial use case.
- Approval-bound operation metadata.
- Audit events.

Acceptance criteria:

- Workflow pauses for required approval.
- Authorized human can approve or reject.
- Approval is bound to the exact operation.
- Authorization is revalidated before execution.
- Expired or invalid approvals cannot be reused.
- Decisions are auditable.

### Phase 7 — Observability and FinOps

**Objective:** Make execution measurable and explainable.

Deliverables:

- OpenTelemetry instrumentation.
- Execution trace explorer.
- LLM and tool spans.
- Token usage collection.
- Initial pricing registry.
- Estimated cost calculation.
- Usage dashboard.
- Execution cost attribution.

Acceptance criteria:

- Every execution has a trace ID.
- Important operations are visible.
- Sensitive data is redacted.
- Token usage is attributable.
- Cost calculations use versioned pricing.
- Operational and audit records are separate.

### Phase 8 — Evaluation and Knowledge

**Objective:** Establish quality measurement and contextual knowledge.

Deliverables:

- Evaluation dataset structure.
- Evaluation runner.
- Deterministic checks.
- Reference-based evaluation.
- Knowledge ingestion.
- Basic retrieval.
- Provenance tracking.

Acceptance criteria:

- Agent versions can be evaluated.
- Regressions are detectable.
- Retrieval results include provenance.
- Authorization is applied before content reaches the agent.
- Evaluation does not create uncontrolled production changes.

### Phase 9 — Enterprise Hardening

**Objective:** Prepare for production and broader adoption.

Deliverables:

- Advanced policy management.
- Tenant quotas and budgets.
- Security testing.
- Resilience testing.
- Backup and restore validation.
- Operational runbooks.
- Release governance.
- Deployment hardening.
- Production readiness assessment.

Acceptance criteria:

- Security controls pass defined tests.
- Recovery procedures are validated.
- Operational alerts are configured.
- Resource limits are enforced.
- Release and rollback procedures are documented.
- Production go/no-go criteria are met.

## 11. Prioritization Model

Use the following prioritization:

- **P0 — Foundational:** required before the platform can safely operate.
- **P1 — MVP Core:** required to demonstrate the product's central value.
- **P2 — Early Enhancement:** improves usability and governance after the core journey works.
- **P3 — Enterprise Expansion:** advanced capabilities for broader adoption.

| Capability | Priority |
|---|---|
| Repository and development foundation | P0 |
| Authentication and tenant context | P0 |
| Basic authorization | P0 |
| Agent definition and versioning | P1 |
| Agent runtime | P1 |
| Asynchronous execution | P1 |
| Durable execution state | P0 |
| LLM Gateway | P1 |
| Basic workflow orchestration | P1 |
| Tool Execution Gateway | P0 |
| One enterprise connector | P1 |
| Execution monitoring | P1 |
| Audit of sensitive operations | P0 |
| Basic tracing | P1 |
| Basic usage metering | P1 |
| Human approval for sensitive operation | P1 |
| Advanced FinOps | P3 |
| Advanced evaluation and optimization | P2 |
| Knowledge retrieval | P2 |
| Advanced plugin marketplace | P3 |
| Multi-region active-active | P3 |
| Advanced compliance reporting | P3 |

P0 and P1 are not necessarily sequential. Foundational controls must be implemented before the features that depend on them.

## 12. Delivery Dependencies

```mermaid id="2g48v3"
flowchart TD
    A["Repository and Infrastructure Foundation"]
    B["Frontend Shell"]
    C["Identity and Tenant Context"]
    D["Agent Management"]
    E["Execution Infrastructure"]
    F["Agent Runtime and LLM Gateway"]
    G["Workflow Orchestration"]
    H["Tool Gateway"]
    I["Enterprise Integration"]
    J["Human Approval"]
    K["Tracing and FinOps"]
    L["Evaluation and Knowledge"]
    M["Production Hardening"]

    A --> B
    A --> C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    H --> I
    H --> J
    F --> K
    G --> K
    I --> K
    F --> L
    G --> L
    H --> M
    J --> M
    K --> M
    L --> M
```

The frontend can progress in parallel using mock APIs and agreed contracts.

Security architecture, tenant isolation, and execution durability must not be postponed until the end.

## 13. MVP Success Metrics

The MVP should be measured by outcomes, not by the number of screens or modules implemented.

### Product Metrics

- Time required to create and publish an agent.
- Time required to submit an execution.
- Percentage of users completing the primary workflow.
- Percentage of executions producing valid structured outputs.
- User satisfaction with execution visibility.

### Technical Metrics

- Execution success rate.
- Worker recovery success rate.
- Tool operation failure rate.
- Workflow completion latency.
- API availability.
- Queue processing delay.
- Trace coverage.

### Security Metrics

- Unauthorized tool operations successfully blocked.
- Cross-tenant isolation test results.
- Approval integrity validation results.
- Sensitive-data leakage test results.
- Audit coverage for protected operations.

### FinOps Metrics

- Cost per successful execution.
- Token consumption per task.
- Cost by agent and workflow.
- Budget enforcement accuracy.
- Retry-related cost.

Initial numerical targets must be established after baseline measurements and workload assumptions are validated. Do not treat illustrative targets as contractual SLAs.

## 14. Testing Strategy

Each delivery phase must include:

- Unit tests.
- Domain tests.
- API tests.
- Database tests.
- Contract tests.
- Frontend component tests.
- End-to-end tests.
- Security tests.
- Failure and recovery tests where relevant.

Recommended tools:

| Area | Tool |
|---|---|
| Python tests | pytest |
| Python environment | uv |
| Frontend unit tests | Vitest |
| Browser tests | Playwright |
| API contract | OpenAPI validation |
| Load tests | k6 or Locust |
| Static analysis | Ruff and appropriate security scanners |
| Frontend linting | ESLint |
| Dependency security | Dependency and image scanners |

No test should perform uncontrolled operations against production enterprise systems.

## 15. Delivery Governance

Each feature must have:

- Business objective.
- User story.
- Acceptance criteria.
- API contract.
- Data ownership.
- Security requirements.
- Error behavior.
- Test strategy.
- Observability requirements.
- Definition of Done.

### Definition of Done

A feature is complete only when:

1. Code is implemented.
2. Tests pass.
3. API contracts are documented.
4. Authorization is enforced.
5. Tenant isolation is validated where applicable.
6. Errors are handled.
7. Logs and traces are available where required.
8. Sensitive operations are audited.
9. Frontend loading, empty, error, and success states are implemented.
10. Documentation is updated.
11. CI/CD checks pass.
12. No unresolved critical security issue remains.

## 16. Team Structure and Responsibilities

For a small initial team, individuals may own multiple responsibilities.

| Role | Responsibility |
|---|---|
| Product Owner | Priorities, requirements and acceptance |
| Solution Architect | Architecture, boundaries and decisions |
| Backend Developer | APIs, domains, runtime and persistence |
| Frontend Developer | UI, workflows and monitoring |
| AI/Agent Engineer | Agent definitions, runtime and evaluations |
| DevSecOps Engineer | Infrastructure, CI/CD and secrets |
| QA Engineer | Functional, integration and security testing |
| Security Specialist | Threat review and security validation |

Where dedicated roles are unavailable, responsibilities must still have named owners.

## 17. MVP Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Building too many capabilities | High | Strict MVP scope |
| Frontend and backend drift | High | Contract-first development |
| Framework lock-in | High | Framework adapter |
| Unsafe tool execution | Critical | Mandatory Tool Gateway |
| Uncontrolled LLM costs | High | Metering and budgets |
| Incomplete execution recovery | Critical | Durable state and recovery tests |
| Weak tenant isolation | Critical | Trusted tenant context and automated tests |
| Excessive infrastructure complexity | Medium | Modular deployment first |
| Poor evaluation quality | High | Baseline and regression datasets |
| Insufficient observability | High | Instrumentation from execution MVP |
| External integration delays | Medium | Start with one connector and sandbox |
| Incomplete requirements | High | User journey acceptance criteria |

## 18. MVP Release Gates

### Gate 1 — Foundation Ready

- Development environment reproducible.
- Frontend and backend operational.
- Database and broker connected.
- CI checks active.

### Gate 2 — Agent Management Ready

- Authentication operational.
- Agent definitions validated.
- Version publication supported.
- Access controls tested.

### Gate 3 — Execution Ready

- Asynchronous execution operational.
- Agent runtime works.
- Durable execution state exists.
- Basic traces and usage are captured.

### Gate 4 — Integration Ready

- Tool Gateway operational.
- One enterprise connector works.
- Authorization enforced.
- Sensitive operations audited.

### Gate 5 — Controlled Workflow Ready

- Multiple agents can participate.
- Human approval works.
- Workflow recovery tested.
- Execution history available.

### Gate 6 — MVP Acceptance

- Primary end-to-end journey passes.
- Security tests pass.
- Cost attribution works.
- Operational dashboards are available.
- Known limitations are documented.
- Stakeholders accept the MVP.

## 19. Open Decisions

| Decision | Owner |
|---|---|
| Initial target business domain | Product Owner |
| First enterprise connector | Product Owner / Architect |
| OIDC provider | Security / Architect |
| LLM provider and approved models | AI Architect |
| Message broker | Architect / DevSecOps |
| Hosting environment | DevSecOps |
| Initial tenant model | Architect |
| Initial resource quotas | Product Owner / FinOps |
| MVP delivery capacity | Project Manager |
| Production acceptance criteria | Product Owner / Operations |

## 20. Final Recommendation

Build the Agent Harness incrementally around one complete execution journey.

Start with the frontend experience, contracts, infrastructure foundation, and identity model. Then deliver agent management, asynchronous execution, workflow orchestration, controlled tool access, and human approval.

Do not attempt to implement every enterprise capability before validating the core platform.

However, preserve the foundational architectural boundaries from the beginning:

- Domain-owned data.
- Framework-independent runtime contracts.
- Durable asynchronous execution.
- Controlled enterprise integrations.
- Centralized tool enforcement.
- Trusted tenant context.
- Versioned configuration.
- Auditability.
- Cost attribution.

**MVP success means demonstrating one complete, secure, observable, and economically measurable agent workflow—not implementing every module in the architecture.**
