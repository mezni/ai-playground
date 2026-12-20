# Agent Harness Frontend API Dependency Matrix & Backend Readiness Checklist

**Document ID:** DOC-128  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Backend Integration

---

# 1. Purpose

This document defines the backend dependencies required to implement and integrate the Agent Harness frontend.

It provides:

- A frontend-to-backend API dependency matrix.
- Required API capabilities by feature.
- Contract and schema requirements.
- Authentication and authorization requirements.
- Real-time event requirements.
- Backend readiness criteria.
- Integration sequencing.
- API ownership and versioning rules.

The objective is to prevent frontend development from becoming dependent on undocumented, unstable, or incomplete backend interfaces.

# 2. Integration Principles

The frontend communicates with the platform exclusively through supported backend APIs.

It must not directly access:

- PostgreSQL.
- Redis.
- Message brokers.
- Workflow engine internals.
- LangGraph or other agent framework internals.
- LLM provider APIs.
- Enterprise connector credentials.
- Internal worker services.

The backend is responsible for authorization, validation, execution, persistence, and enforcement.

The frontend is responsible for presenting information, collecting user input, and invoking authorized platform operations.

# 3. API Architecture

Recommended logical API structure:

```text
/api/v1
├── /auth
├── /tenants
├── /users
├── /dashboard
├── /agents
├── /workflows
├── /executions
├── /approvals
├── /traces
├── /integrations
├── /tools
├── /policies
├── /evaluations
├── /costs
├── /budgets
├── /knowledge
├── /artifacts
├── /configurations
├── /releases
├── /admin
└── /health
```

This is a logical resource organization. It does not require a separate microservice for each resource.

The initial implementation can use a modular FastAPI application.

# 4. API Contract Standards

## 4.1 Contract definition

All frontend-facing APIs must be described through OpenAPI.

The OpenAPI specification is the authoritative API contract.

Requirements:

- Every endpoint has a documented purpose.
- Request and response schemas are defined.
- Authentication requirements are specified.
- Authorization requirements are documented.
- Error responses are standardized.
- Pagination and filtering are consistent.
- Versioning rules are explicit.

TypeScript types should be generated from the approved OpenAPI specification or maintained through a controlled contract-generation process.

Generated types must not be manually modified.

## 4.2 Standard response conventions

Successful responses should use predictable resource representations.

Example:

```json
{
  "id": "agent_123",
  "name": "Code Reviewer",
  "status": "published",
  "version": "1.0.0",
  "created_at": "2026-12-19T12:00:00Z",
  "updated_at": "2026-12-19T12:00:00Z"
}
```

For collection endpoints, use a consistent pagination envelope:

```json
{
  "items": [],
  "page": 1,
  "page_size": 20,
  "total_items": 0,
  "total_pages": 0
}
```

The backend must define whether pagination uses offset/page or cursor-based semantics. Cursor pagination is preferred for large, frequently changing collections.

## 4.3 Standard error contract

Use RFC 9457 Problem Details.

Example:

```json
{
  "type": "https://platform.example.com/problems/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "The workflow definition is invalid.",
  "instance": "/api/v1/workflows/wf_123",
  "code": "WORKFLOW_VALIDATION_FAILED",
  "correlation_id": "corr_123",
  "errors": [
    {
      "field": "nodes",
      "code": "INVALID_NODE_REFERENCE",
      "message": "The referenced agent version does not exist."
    }
  ]
}
```

Do not expose stack traces, secrets, internal file paths, or sensitive provider details in public API errors.

## 4.4 Common API requirements

All relevant endpoints must support:

- Authentication.
- Resource-level authorization.
- Tenant context.
- Input validation.
- Correlation identifiers.
- Structured error responses.
- Appropriate rate limiting.
- Audit events for sensitive operations.
- Consistent timestamp representation.
- Explicit concurrency behavior.

Sensitive mutations should support idempotency where duplicate requests could create duplicate side effects.

# 5. Frontend-to-Backend API Dependency Matrix

| Frontend epic | Required backend capabilities | Priority |
|---|---|---|
| FE-EP-01 Foundation | Health, API metadata, error contracts | P0 |
| FE-EP-02 Authentication | OIDC callback/session, user context, tenant membership | P0 |
| FE-EP-03 Design System | No dedicated business API | P0 |
| FE-EP-04 Dashboard | Execution summaries, recent activity | P0 |
| FE-EP-05 Agent Management | Agent CRUD, validation, versioning, publication | P0 |
| FE-EP-06 Workflow Designer | Workflow CRUD, validation, versioning, publication | P0 |
| FE-EP-07 Execution Management | Submission, status, cancellation, reconciliation | P0 |
| FE-EP-08 Monitoring | Execution events, traces, metrics, structured decisions | P0 |
| FE-EP-09 Human Approval | Approval inbox, details, decisions, assignment | P0 |
| FE-EP-10 Security and Quality | Security controls, audit, test interfaces | P0 |
| FE-EP-11 Integrations | Connector registry, health, tool registry | P1 |
| FE-EP-12 Governance | Policies, guardrails, security events | P1 |
| FE-EP-13 Evaluation | Datasets, runs, evaluators, comparisons | P1 |
| FE-EP-14 FinOps | Usage, costs, budgets, allocations | P1 |
| FE-EP-15 Knowledge | Sources, ingestion, retrieval, provenance | P1 |
| FE-EP-16 Artifacts | Metadata, versions, upload, download, preview | P1 |
| FE-EP-17 Configuration and Releases | Configuration registry, manifests, promotion | P1 |
| FE-EP-18 Administration | Tenants, users, roles, platform operations | P1 |
| FE-EP-19 Performance | Frontend telemetry and performance ingestion | P1 |
| FE-EP-20 Analytics | Aggregated reporting and analytics | P2 |

# 6. API Catalogue — Foundation and Identity

## 6.1 Health and platform metadata

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | Readiness |
| GET | `/api/v1/platform/info` | Platform metadata |
| GET | `/api/v1/platform/capabilities` | Available capabilities |

Health endpoints must not expose sensitive internal infrastructure information to unauthorized users.

## 6.2 Authentication and user context

Where a Backend-for-Frontend (BFF) is used, the BFF owns the browser-facing session boundary.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/auth/session` | Current session |
| POST | `/api/v1/auth/logout` | End session |
| GET | `/api/v1/auth/user-context` | Current user and permissions |
| GET | `/api/v1/tenants` | Authorized tenant memberships |
| GET | `/api/v1/tenants/{tenant_id}` | Tenant details |

OIDC login and callback endpoints may be owned by the identity provider or BFF rather than the resource API.

The backend must derive the effective tenant from trusted identity and authorization context. A client-supplied tenant identifier is not proof of tenant access.

# 7. API Catalogue — Dashboard

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/dashboard/summary` | Summary metrics |
| GET | `/api/v1/dashboard/recent-executions` | Recent executions |
| GET | `/api/v1/dashboard/recent-activity` | Recent activity |
| GET | `/api/v1/dashboard/alerts` | Relevant alerts |

Dashboard endpoints should return aggregated, permission-filtered data rather than forcing the frontend to retrieve large collections and aggregate them locally.

# 8. API Catalogue — Agent Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/agents` | List agents |
| POST | `/api/v1/agents` | Create agent |
| GET | `/api/v1/agents/{agent_id}` | Get agent |
| PATCH | `/api/v1/agents/{agent_id}` | Update draft |
| DELETE | `/api/v1/agents/{agent_id}` | Delete eligible draft |
| POST | `/api/v1/agents/validate` | Validate definition |
| GET | `/api/v1/agents/{agent_id}/versions` | List versions |
| GET | `/api/v1/agents/{agent_id}/versions/{version}` | Get version |
| POST | `/api/v1/agents/{agent_id}/publish` | Publish version |

## Required backend capabilities

- Agent definition parsing.
- Schema validation.
- Model profile validation.
- Tool capability validation.
- Execution limit validation.
- Immutable published versions.
- Version history.
- Audit events.
- Tenant-scoped resource access.

## Required agent response fields

At minimum:

- Agent ID.
- Name.
- Description.
- Status.
- Draft or published version.
- Owner.
- Created and updated timestamps.
- Model profile reference.
- Tool references.
- Input and output schema references.

Secrets must be represented by references, never returned as credential values.

# 9. API Catalogue — Workflow Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workflows` | List workflows |
| POST | `/api/v1/workflows` | Create workflow |
| GET | `/api/v1/workflows/{workflow_id}` | Get workflow |
| PATCH | `/api/v1/workflows/{workflow_id}` | Update draft |
| DELETE | `/api/v1/workflows/{workflow_id}` | Delete eligible draft |
| POST | `/api/v1/workflows/validate` | Validate workflow |
| GET | `/api/v1/workflows/{workflow_id}/versions` | List versions |
| POST | `/api/v1/workflows/{workflow_id}/publish` | Publish workflow |
| GET | `/api/v1/workflows/{workflow_id}/dependencies` | Inspect dependencies |

## Required backend capabilities

- Workflow definition persistence.
- Workflow schema validation.
- Node and connection validation.
- Agent reference validation.
- Tool capability validation.
- Version management.
- Publication lifecycle.
- Immutable dependency snapshots.
- Compatibility validation.

The frontend may provide early validation for user experience, but backend validation is authoritative.

# 10. API Catalogue — Execution Management

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/executions` | Submit execution |
| GET | `/api/v1/executions` | List executions |
| GET | `/api/v1/executions/{execution_id}` | Execution details |
| POST | `/api/v1/executions/{execution_id}/cancel` | Request cancellation |
| GET | `/api/v1/executions/{execution_id}/events` | Execution event stream |
| GET | `/api/v1/executions/{execution_id}/history` | Execution history |
| GET | `/api/v1/executions/{execution_id}/artifacts` | Execution artifacts |

## Execution submission contract

Example request:

```json
{
  "workflow_id": "wf_123",
  "workflow_version": "1.0.0",
  "input": {
    "repository": "example/repository",
    "task": "Review the latest changes."
  }
}
```

The idempotency key should be supplied through a documented request header, such as `Idempotency-Key`.

Example response:

```json
{
  "execution_id": "exec_123",
  "status": "accepted",
  "submitted_at": "2026-12-19T12:00:00Z",
  "status_url": "/api/v1/executions/exec_123"
}
```

## Critical behavior

A network timeout does not prove that execution submission failed.

The frontend must reconcile an uncertain submission using the idempotency key or another documented operation lookup mechanism before attempting another submission.

The backend must guarantee that retries using the same valid idempotency key and request context do not create duplicate execution submissions.

The backend must define:

- Idempotency-key scope.
- Retention period.
- Payload mismatch behavior.
- Concurrent duplicate behavior.
- Replay response behavior.

# 11. API Catalogue — Monitoring and Tracing

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/executions/{execution_id}/timeline` | Timeline |
| GET | `/api/v1/executions/{execution_id}/traces` | Trace tree |
| GET | `/api/v1/traces/{trace_id}` | Trace details |
| GET | `/api/v1/traces/{trace_id}/spans` | Span collection |
| GET | `/api/v1/executions/{execution_id}/decisions` | Structured decisions |
| GET | `/api/v1/executions/{execution_id}/metrics` | Execution metrics |

## Required trace fields

- Trace ID.
- Span ID.
- Parent span ID.
- Execution ID.
- Operation type.
- Start and end timestamps.
- Duration.
- Status.
- Agent and workflow references.
- Model/provider references where permitted.
- Tool reference.
- Token usage and cost where available.
- Error classification.
- Correlation identifier.

The API must enforce tenant and resource-level authorization.

Trace responses must apply redaction and visibility policies. Raw prompts, model outputs, tool arguments, and retrieved content must not be exposed merely because a user can view an execution.

# 12. API Catalogue — Human Approvals

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/approvals` | List approvals |
| GET | `/api/v1/approvals/{approval_id}` | Approval details |
| POST | `/api/v1/approvals/{approval_id}/approve` | Approve |
| POST | `/api/v1/approvals/{approval_id}/reject` | Reject |
| POST | `/api/v1/approvals/{approval_id}/assign` | Assign |
| GET | `/api/v1/approvals/{approval_id}/evidence` | Approval evidence |

## Required backend behavior

- Validate approver identity.
- Validate approval authority.
- Enforce separation of duties.
- Bind approval to exact operation parameters.
- Bind approval to resource version and relevant policy version.
- Enforce expiry.
- Prevent replay and duplicate consumption.
- Revalidate authorization immediately before the protected side effect.
- Audit every decision.

The frontend must not infer that an operation has executed successfully merely because approval was recorded.

# 13. API Catalogue — Integrations and Tools

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/integrations` | List integrations |
| POST | `/api/v1/integrations` | Register integration |
| GET | `/api/v1/integrations/{id}` | Integration details |
| PATCH | `/api/v1/integrations/{id}` | Update configuration |
| POST | `/api/v1/integrations/{id}/test` | Test connectivity |
| GET | `/api/v1/integrations/{id}/health` | Integration health |
| GET | `/api/v1/tools` | Tool catalogue |
| GET | `/api/v1/tools/{tool_id}` | Tool details |
| GET | `/api/v1/tools/{tool_id}/permissions` | Tool permissions |

Credential management should use a secure secret-management integration. The browser must never receive secret values unless an explicitly approved workflow requires a one-time secret-entry operation, and even then the value must not be persisted in ordinary application state, logs, or telemetry.

# 14. API Catalogue — Governance and Policies

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/policies` | Policy catalogue |
| POST | `/api/v1/policies` | Create policy draft |
| GET | `/api/v1/policies/{id}` | Policy details |
| PATCH | `/api/v1/policies/{id}` | Update draft |
| POST | `/api/v1/policies/{id}/validate` | Validate policy |
| POST | `/api/v1/policies/{id}/publish` | Publish policy |
| GET | `/api/v1/security/events` | Security events |
| GET | `/api/v1/security/events/{id}` | Security event details |

Policy APIs must expose policy status, version, scope, and relevant structured evaluation information.

Policy enforcement must remain in the backend execution and authorization boundaries.

# 15. API Catalogue — Evaluation

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/evaluations/datasets` | List datasets |
| POST | `/api/v1/evaluations/datasets` | Create dataset |
| GET | `/api/v1/evaluations/datasets/{id}` | Dataset details |
| GET | `/api/v1/evaluations` | List evaluation runs |
| POST | `/api/v1/evaluations` | Start evaluation |
| GET | `/api/v1/evaluations/{id}` | Evaluation details |
| GET | `/api/v1/evaluations/{id}/results` | Evaluation results |
| GET | `/api/v1/evaluations/{id}/comparison` | Compare runs |

Evaluation results must identify the agent, workflow, model profile, configuration, dataset, and evaluator versions used.

# 16. API Catalogue — FinOps

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/costs/summary` | Cost summary |
| GET | `/api/v1/costs/usage` | Usage records |
| GET | `/api/v1/costs/executions/{execution_id}` | Execution cost |
| GET | `/api/v1/costs/allocation` | Cost allocation |
| GET | `/api/v1/budgets` | List budgets |
| POST | `/api/v1/budgets` | Create budget |
| PATCH | `/api/v1/budgets/{id}` | Update budget |
| GET | `/api/v1/budgets/{id}/alerts` | Budget alerts |

The API must distinguish estimated, forecasted, and reconciled cost.

# 17. API Catalogue — Knowledge and Artifacts

## 17.1 Knowledge

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/knowledge/sources` | List sources |
| POST | `/api/v1/knowledge/sources` | Register source |
| GET | `/api/v1/knowledge/sources/{id}` | Source details |
| POST | `/api/v1/knowledge/sources/{id}/ingest` | Start ingestion |
| GET | `/api/v1/knowledge/ingestions/{id}` | Ingestion status |
| POST | `/api/v1/knowledge/retrieval/test` | Test retrieval |

Retrieval results must include authorized provenance references and source revision information.

## 17.2 Artifacts

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/artifacts` | List artifacts |
| POST | `/api/v1/artifacts/uploads` | Initiate upload |
| POST | `/api/v1/artifacts/uploads/{id}/complete` | Complete upload |
| GET | `/api/v1/artifacts/{id}` | Artifact details |
| GET | `/api/v1/artifacts/{id}/versions` | Artifact versions |
| POST | `/api/v1/artifacts/{id}/download` | Request authorized download |
| GET | `/api/v1/artifacts/{id}/preview` | Safe preview |

Uploads must support quarantine and validation before an artifact becomes available.

Downloads must be authorized before content delivery. Signed URLs, if used, must be short-lived and narrowly scoped.

# 18. API Catalogue — Configuration, Releases and Administration

## 18.1 Configuration and release management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/configurations` | List configurations |
| POST | `/api/v1/configurations` | Create draft |
| GET | `/api/v1/configurations/{id}` | Configuration details |
| POST | `/api/v1/configurations/{id}/validate` | Validate configuration |
| GET | `/api/v1/releases` | List releases |
| POST | `/api/v1/releases` | Create release manifest |
| GET | `/api/v1/releases/{id}` | Release details |
| POST | `/api/v1/releases/{id}/promote` | Promote release |
| POST | `/api/v1/releases/{id}/rollback` | Request rollback |

## 18.2 Platform administration

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/admin/tenants` | List authorized tenants |
| POST | `/api/v1/admin/tenants` | Create tenant |
| GET | `/api/v1/admin/users` | List users |
| GET | `/api/v1/admin/roles` | List roles |
| GET | `/api/v1/admin/platform/health` | Platform health |
| GET | `/api/v1/admin/operations` | Operational overview |

Administrative endpoints require privileged authorization and administrative audit.

# 19. Real-Time Event Contract

The platform should initially use Server-Sent Events (SSE) for execution updates.

Example:

```text
id: 105
event: execution.status.changed
data: {
  "execution_id": "exec_123",
  "status": "running",
  "timestamp": "2026-12-19T12:00:00Z"
}
```

## Required event categories

| Event | Purpose |
|---|---|
| `execution.accepted` | Execution accepted |
| `execution.started` | Execution started |
| `execution.status.changed` | Status transition |
| `execution.agent.started` | Agent invocation started |
| `execution.agent.completed` | Agent invocation completed |
| `execution.tool.started` | Tool call started |
| `execution.tool.completed` | Tool call completed |
| `execution.approval.required` | Human approval required |
| `execution.failed` | Execution failed |
| `execution.completed` | Execution completed |
| `execution.cancelled` | Execution cancelled |

## Event requirements

Each event must include:

- Unique event identifier.
- Execution identifier.
- Event type.
- Event timestamp.
- Sequence number or resumable event ID.
- Tenant and authorization context enforced server-side.
- Versioned payload schema.

The event stream must support:

- Reconnection.
- Resume from last event where supported.
- Duplicate event handling.
- Gap detection.
- Authoritative state reconciliation.

Native browser `EventSource` cannot attach arbitrary authorization headers. The implementation must use an approved secure cookie-based session or an authenticated fetch-streaming approach. Tokens must never be placed in query strings.

# 20. Cross-Cutting API Requirements

## 20.1 Authentication and authorization

Every protected endpoint must:

- Authenticate the caller.
- Derive trusted tenant context.
- Enforce resource-level permissions.
- Apply role and attribute-based controls where required.
- Prevent cross-tenant resource access.
- Record sensitive administrative and business actions.

## 20.2 Concurrency and data integrity

Mutable resources should expose concurrency information, such as an ETag or version.

The frontend should send conditional updates using `If-Match` where supported.

The backend should reject stale writes with a documented conflict response.

## 20.3 Request cancellation and timeouts

Long-running operations must not depend on the lifetime of an HTTP request.

The frontend may cancel its own request or subscription, but cancellation of a network request must not be interpreted as cancellation of the underlying workflow.

## 20.4 Audit and correlation

Relevant requests and operations should carry correlation information.

Sensitive mutations should generate durable audit records with:

- Actor identity.
- Tenant.
- Action.
- Resource.
- Timestamp.
- Outcome.
- Correlation identifier.

Audit records must be protected from unauthorized alteration.

# 21. Backend Readiness Checklist

A backend feature is ready for frontend integration only when its required contract and operational behavior are available.

## 21.1 API contract readiness

- [ ] OpenAPI specification is available.
- [ ] Request schemas are defined.
- [ ] Response schemas are defined.
- [ ] Error responses follow the standard contract.
- [ ] Authentication requirements are documented.
- [ ] Authorization rules are documented.
- [ ] Pagination and filtering are documented.
- [ ] Concurrency behavior is defined.
- [ ] Idempotency behavior is defined for relevant mutations.
- [ ] API examples are available.
- [ ] Contract version is identified.

## 21.2 Security readiness

- [ ] Authentication is implemented.
- [ ] Tenant context is trusted and enforced.
- [ ] Resource-level authorization is implemented.
- [ ] Sensitive data is redacted.
- [ ] Secrets are not returned to the browser.
- [ ] Rate limits are implemented where needed.
- [ ] Audit events are generated for sensitive operations.
- [ ] Security tests cover unauthorized access.
- [ ] Cross-tenant access tests pass.

## 21.3 Reliability readiness

- [ ] Timeouts are defined.
- [ ] Error classification is documented.
- [ ] Retry behavior is documented.
- [ ] Idempotency is implemented where required.
- [ ] Long-running work is asynchronous.
- [ ] Execution state is durable.
- [ ] Cancellation semantics are defined.
- [ ] Unknown operation outcomes can be reconciled.
- [ ] Real-time reconnection behavior is defined.

## 21.4 Testing readiness

- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] API contract tests pass.
- [ ] Authorization tests pass.
- [ ] Tenant isolation tests pass.
- [ ] Error scenarios are tested.
- [ ] Test fixtures are available.
- [ ] A stable integration environment is available.

# 22. Frontend Integration Readiness Matrix

| Capability | API contract | Security | Test environment | Real-time | Integration status |
|---|---|---|---|---|---|
| Authentication | Required | Required | Required | No | Pending |
| Tenant context | Required | Required | Required | No | Pending |
| Agent management | Required | Required | Required | No | Pending |
| Workflow management | Required | Required | Required | No | Pending |
| Execution management | Required | Required | Required | Recommended | Pending |
| Monitoring | Required | Required | Required | Required | Pending |
| Approval | Required | Required | Required | Recommended | Pending |
| Integrations | Required | Required | Required | Optional | Pending |
| Governance | Required | Required | Required | Optional | Pending |
| Evaluation | Required | Required | Required | Recommended | Pending |
| FinOps | Required | Required | Required | Optional | Pending |
| Knowledge | Required | Required | Required | Recommended | Pending |
| Artifacts | Required | Required | Required | Optional | Pending |
| Releases | Required | Required | Required | Recommended | Pending |
| Administration | Required | Required | Required | Recommended | Pending |

The status column must be updated as implementation progresses. `Pending` is an initial planning value, not a claim about current backend implementation.

# 23. Integration Development Strategy

Frontend and backend development should proceed in parallel against stable contracts.

Recommended workflow:

1. Agree on the feature's API contract.
2. Review authorization and tenant requirements.
3. Publish the OpenAPI specification.
4. Generate or update frontend types.
5. Implement backend behavior.
6. Implement frontend API adapters.
7. Use mock servers for independent development.
8. Validate integration in a shared environment.
9. Run contract and E2E tests.
10. Promote only after security and quality gates pass.

Mock APIs must reflect the approved contract. They must not become an alternative, undocumented API specification.

# 24. API Ownership

| Domain | Contract owner |
|---|---|
| Authentication and IAM | Identity / Platform team |
| Agent management | Agent Management team |
| Workflow management | Workflow team |
| Execution | Harness Runtime team |
| Monitoring and traces | Observability team |
| Approvals | Human Task and Approval team |
| Integrations | Integration Platform team |
| Governance | Security and Governance team |
| Evaluation | Evaluation team |
| FinOps | Cost Management team |
| Knowledge | Knowledge and Retrieval team |
| Artifacts | Artifact Management team |
| Configuration and releases | Configuration Management team |
| Administration | Platform Operations team |

Each contract must have a named technical owner in the engineering backlog before implementation.

# 25. API Versioning and Compatibility

The initial API namespace is `/api/v1`.

Rules:

- Additive optional fields should generally remain backward compatible.
- Removing or renaming fields requires a breaking-change strategy.
- Breaking changes require a new version or an approved migration mechanism.
- Deprecated endpoints must have a published migration path.
- Frontend and backend deployment order must be considered.
- Older supported frontend versions must not break unexpectedly during backend rollout.

Use expand-and-contract changes for shared contracts.

# 26. Delivery Sequence

```mermaid
flowchart TD
    A[Agree API contracts] --> B[Identity and tenant APIs]
    B --> C[Agent APIs]
    C --> D[Workflow APIs]
    D --> E[Execution APIs]
    E --> F[Monitoring and event APIs]
    E --> G[Approval APIs]
    F --> H[Core MVP integration]
    G --> H
    H --> I[Integration and governance APIs]
    I --> J[Evaluation, FinOps and knowledge APIs]
    J --> K[Administration and release APIs]
```

This sequence is a dependency-oriented recommendation. Teams may implement independent API domains in parallel when their contracts and security boundaries are agreed.

# 27. Definition of Done

A frontend/backend integration is complete when:

- The approved OpenAPI contract is implemented.
- Generated frontend types are current.
- Authentication and authorization are verified.
- Tenant isolation is tested.
- Error and recovery behavior is implemented.
- Idempotency and concurrency requirements are satisfied.
- Relevant real-time behavior is tested.
- Unit, integration, contract, and E2E tests pass.
- Security and privacy requirements are validated.
- Operational telemetry is available.
- API documentation is updated.

# 28. Open Architecture Decisions

The following decisions must be resolved before the relevant implementation:

| Decision | Recommended direction |
|---|---|
| Browser authentication | BFF with secure session cookies where practical |
| API contract | OpenAPI |
| Error contract | RFC 9457 Problem Details |
| Real-time transport | SSE initially |
| API versioning | `/api/v1` |
| Pagination | Cursor-based for large changing datasets |
| Concurrency | ETag / `If-Match` |
| Execution submission | Idempotency key |
| Contract type generation | OpenAPI-generated TypeScript |
| Mock API strategy | Contract-aligned mock server |
| File delivery | Authorized short-lived download URLs |
| API architecture | Modular FastAPI application initially |

These are proposed decisions and must be validated against the deployment and identity architecture.

# 29. Final Architecture Decision

The frontend and backend will integrate through explicitly versioned, documented, and secured API contracts.

The OpenAPI specification will be the authoritative interface definition.

The frontend will remain independent of runtime frameworks and infrastructure internals.

The backend will retain authority over identity, authorization, tenant isolation, execution state, policy enforcement, approval validation, and persistence.

**No frontend feature should be considered integration-ready until its API contract, security requirements, failure behavior, and test environment are defined and verified.**
