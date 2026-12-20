# Agent Harness API Contract & OpenAPI Standards

**Document ID:** DOC-96  
**Status:** Proposed  
**Version:** 1.0  
**Category:** API Architecture / Technical Standards

---

# 1. Purpose

This document defines the API standards for the Agent Harness platform.

It establishes consistent contracts for:

- REST API design.
- Resource naming.
- Request and response structures.
- Pagination, filtering and sorting.
- Validation and error handling.
- Authentication and authorization.
- Tenant context.
- Idempotency.
- Concurrency control.
- API versioning.
- OpenAPI documentation.
- Server-Sent Events.
- Webhook contracts.
- API security.
- Contract testing.
- Frontend and backend integration.

The objective is to provide stable, secure, predictable interfaces across the platform.

# 2. API Architecture Decisions

## 2.1 Selected approach

| Concern | Decision |
|---|---|
| API style | REST |
| Transport | HTTPS |
| Data format | JSON |
| API versioning | URL-based major version |
| Initial version | `/api/v1` |
| API framework | FastAPI |
| API documentation | OpenAPI 3.x |
| Frontend contracts | Generated TypeScript types |
| Real-time updates | SSE |
| Authentication | OIDC |
| Authorization | RBAC + ABAC |
| Error format | RFC 9457 Problem Details |
| Pagination | Cursor-based for large collections |
| Idempotency | Idempotency keys for sensitive mutations |
| Correlation | Request and trace identifiers |

## 2.2 API architecture principles

1. APIs expose business capabilities, not internal framework implementation details.
2. Every endpoint enforces authorization on the server.
3. Tenant isolation is enforced independently of client-supplied identifiers.
4. Long-running operations are asynchronous.
5. API contracts are versioned and documented.
6. Mutations have explicit concurrency and idempotency behavior.
7. Errors use a consistent structure.
8. Sensitive information is never returned unnecessarily.
9. API changes are tested for compatibility.
10. External integrations use controlled platform interfaces.

# 3. API Architecture

```mermaid
flowchart TB
    UI["React Frontend"]
    EXT["External API Consumers"]

    GW["API Gateway / Ingress"]

    subgraph CONTROL["FastAPI Control Plane"]
        AUTH["Authentication Context"]
        TENANT["Tenant Context"]
        AUTHZ["Authorization"]
        ROUTER["Versioned API Routers"]
        APP["Application Use Cases"]
    end

    DOMAIN["Domain Services"]
    DATA["Repositories / Persistence"]
    EVENTS["Event Publishing"]

    UI --> GW
    EXT --> GW
    GW --> AUTH
    AUTH --> TENANT
    TENANT --> AUTHZ
    AUTHZ --> ROUTER
    ROUTER --> APP
    APP --> DOMAIN
    DOMAIN --> DATA
    APP --> EVENTS
```

The API Gateway provides perimeter controls, but it is not the sole authorization boundary.

The application and domain layers must enforce resource-level permissions.

# 4. API Base URL and Versioning

## 4.1 Base path

All platform APIs use:

```text
/api/v1
```

Example:

```text
GET /api/v1/agents
GET /api/v1/executions
POST /api/v1/workflows
```

## 4.2 Versioning rules

- Introduce a new major API version for breaking changes.
- Prefer additive changes within an existing major version.
- Do not silently change field meanings.
- Do not reuse retired enum values with different meanings.
- Document deprecated fields and endpoints.
- Publish a migration period for consumers.
- Maintain compatibility with supported frontend and integration clients.

## 4.3 Breaking changes

Examples:

- Removing a field.
- Renaming a field.
- Changing field types.
- Changing response semantics.
- Removing an endpoint.
- Changing authorization requirements in a way that breaks supported clients.
- Changing event payload semantics incompatibly.

# 5. Resource Naming Standards

Use plural nouns for collection resources.

| Resource | Collection Endpoint |
|---|---|
| Agents | `/agents` |
| Models | `/models` |
| Workflows | `/workflows` |
| Executions | `/executions` |
| Approvals | `/approvals` |
| Tools | `/tools` |
| Integrations | `/integrations` |
| Policies | `/policies` |
| Artifacts | `/artifacts` |
| Knowledge sources | `/knowledge-sources` |
| Evaluation runs | `/evaluation-runs` |
| Audit events | `/audit-events` |
| Cost records | `/cost-records` |

Use nested resources only when the relationship is meaningful and the parent provides a clear authorization boundary.

Examples:

```text
GET /api/v1/agents/{agent_id}/versions
GET /api/v1/executions/{execution_id}/events
GET /api/v1/workflows/{workflow_id}/versions
```

Avoid deeply nested resource paths.

# 6. HTTP Method Standards

| Method | Purpose | Expected Behavior |
|---|---|---|
| GET | Read | No business side effects |
| POST | Create or initiate action | May create resources or trigger commands |
| PUT | Full replacement | Idempotent replacement semantics |
| PATCH | Partial update | Explicit partial-update semantics |
| DELETE | Delete or deactivate | Defined lifecycle behavior |

Use command endpoints when an operation represents a meaningful domain action.

Examples:

```text
POST /api/v1/agents/{agent_id}/publish
POST /api/v1/executions/{execution_id}/cancel
POST /api/v1/approvals/{approval_id}/decide
POST /api/v1/workflows/{workflow_id}/validate
```

Avoid generic endpoints that allow arbitrary state mutation.

# 7. Standard Request and Response Contracts

## 7.1 Resource response

Example:

```json
{
  "id": "agt_123",
  "name": "code-reviewer",
  "description": "Reviews software changes.",
  "status": "published",
  "version": "1.0.0",
  "created_at": "2026-12-19T14:00:00Z",
  "updated_at": "2026-12-19T14:00:00Z"
}
```

Use ISO 8601 timestamps in UTC.

Use stable resource identifiers that do not expose database implementation details.

## 7.2 Collection response

Example:

```json
{
  "items": [
    {
      "id": "agt_123",
      "name": "code-reviewer",
      "status": "published"
    }
  ],
  "pagination": {
    "next_cursor": "opaque-cursor",
    "has_more": true
  }
}
```

The cursor must be opaque to consumers.

Do not expose database offsets, internal SQL expressions, or storage implementation details.

## 7.3 Response envelope policy

Do not wrap every response in unnecessary nested `data` objects.

Use:

- Direct resource representation for individual resources.
- A collection structure for lists.
- A defined asynchronous-operation representation for long-running commands.
- RFC 9457 Problem Details for errors.

# 8. Pagination, Filtering and Sorting

## 8.1 Cursor pagination

Use cursor pagination for large or frequently changing datasets.

Example:

```text
GET /api/v1/executions?limit=50&cursor=opaque-cursor
```

Response:

```json
{
  "items": [],
  "pagination": {
    "next_cursor": "opaque-cursor",
    "has_more": false
  }
}
```

Rules:

- Set a documented default page size.
- Enforce a maximum page size.
- Validate cursor integrity.
- Bind cursor semantics to the relevant tenant and query context.
- Do not expose internal query state.

## 8.2 Filtering

Example:

```text
GET /api/v1/executions?status=failed&agent_id=agt_123
```

Filtering must use documented field names and supported operators.

Never allow arbitrary SQL or expression input.

## 8.3 Sorting

Example:

```text
GET /api/v1/executions?sort=-created_at
```

Only allow explicitly supported sort fields.

Use deterministic tie-breakers for pagination.

# 9. Asynchronous Execution API

Agent executions and workflows can take seconds or minutes.

Do not keep HTTP requests open while a workflow executes.

## 9.1 Submit execution

```http
POST /api/v1/executions
Content-Type: application/json
Idempotency-Key: 6c3b2d-example
```

Request:

```json
{
  "agent_id": "agt_123",
  "input": {
    "task": "Review the pull request."
  },
  "context": {
    "project_id": "prj_123"
  }
}
```

Response:

```http
HTTP/1.1 202 Accepted
```

```json
{
  "execution_id": "exe_123",
  "status": "queued",
  "status_url": "/api/v1/executions/exe_123",
  "events_url": "/api/v1/executions/exe_123/events",
  "created_at": "2026-12-19T14:00:00Z"
}
```

The backend must validate:

- Agent exists and is published.
- Caller can execute the agent.
- Tenant owns or has access to the agent.
- Input conforms to the agent contract.
- Execution limits and quotas permit admission.
- Policies permit the requested execution.

The tenant identity must come from trusted authentication context, not an arbitrary request field.

## 9.2 Retrieve execution

```text
GET /api/v1/executions/{execution_id}
```

## 9.3 Cancel execution

```text
POST /api/v1/executions/{execution_id}/cancel
```

Cancellation is a request to stop execution, not proof that all remote side effects have been reversed.

The response must distinguish cancellation requested, cancellation accepted, and execution terminal state where applicable.

## 9.4 Execution states

Recommended lifecycle:

```text
CREATED
QUEUED
ADMITTED
RUNNING
WAITING_FOR_APPROVAL
WAITING_FOR_INPUT
COMPLETED
FAILED
CANCEL_REQUESTED
CANCELLED
TIMED_OUT
```

The backend owns state transitions.

Clients must not assume every state transition is immediately observable.

# 10. Idempotency Standards

Idempotency is required for operations where retries could cause duplicate effects.

Examples:

- Execution submission.
- Approval decisions.
- Tool operations.
- Integration commands.
- Release promotion.
- Billing-related operations.

## 10.1 Idempotency key

Clients send:

```http
Idempotency-Key: unique-client-generated-value
```

The backend stores:

- Key.
- Tenant.
- Caller identity or client context.
- Operation.
- Request fingerprint.
- Result reference.
- Expiration.
- Processing state.

## 10.2 Rules

- Same key and same request: return the original operation/result.
- Same key and different request: return a conflict.
- Different tenant: never share idempotency records.
- Expired keys: follow documented retention behavior.
- Concurrent duplicate submissions: serialize or safely deduplicate.

Idempotency does not replace authorization, transaction design, or external operation reconciliation.

# 11. Concurrency Control

Use optimistic concurrency for mutable resources.

For example, a resource response may contain:

```http
ETag: "version-12"
```

A client updates using:

```http
If-Match: "version-12"
```

If the resource has changed, return:

```http
HTTP/1.1 412 Precondition Failed
```

This protects agent definitions, workflow configurations, policies, and release manifests against accidental overwrites.

For sensitive approvals, bind the approval to the exact operation parameters and resource version.

# 12. Standard Error Contract

Use RFC 9457 Problem Details.

Example:

```json
{
  "type": "https://platform.example.com/problems/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "The agent definition contains invalid configuration.",
  "instance": "/api/v1/agents",
  "code": "AGENT_DEFINITION_INVALID",
  "correlation_id": "cor_123",
  "errors": [
    {
      "field": "model_profile_id",
      "code": "MODEL_PROFILE_REQUIRED",
      "message": "A model profile is required."
    }
  ]
}
```

## 12.1 HTTP status conventions

| Status | Meaning |
|---|---|
| 200 | Successful read or action |
| 201 | Resource created |
| 202 | Asynchronous operation accepted |
| 204 | Successful operation with no response body |
| 400 | Malformed request |
| 401 | Authentication required or invalid |
| 403 | Authenticated but not authorized |
| 404 | Resource not found or intentionally concealed |
| 409 | State or idempotency conflict |
| 412 | Concurrency precondition failed |
| 422 | Semantic validation failed |
| 429 | Rate limit or quota exceeded |
| 500 | Unexpected internal error |
| 502 | Upstream dependency error |
| 503 | Temporarily unavailable |
| 504 | Gateway timeout |

Do not reveal whether another tenant owns a resource.

# 13. Authentication and Authorization

## 13.1 Authentication

Use OIDC-based authentication.

The API validates:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Not-before time.
- Required scopes or claims.
- Token revocation or session status where supported by the selected identity architecture.

## 13.2 Authorization

Authorization uses RBAC and ABAC.

Relevant context includes:

- Tenant.
- User.
- Agent identity.
- Workload identity.
- Resource.
- Operation.
- Environment.
- Data classification.
- Approval status.

Authorization must be checked at the application boundary and again at sensitive execution boundaries.

## 13.3 Tenant context

Tenant context must be established from trusted identity and membership.

A client may select an active tenant only when the authenticated principal is authorized for it.

Never trust a client-provided `tenant_id` as proof of membership.

## 13.4 Resource-level authorization

Every resource access must validate:

- Resource ownership or sharing.
- Tenant boundary.
- User or workload permission.
- Required operation permission.
- Applicable policy restrictions.

# 14. API Security Standards

Mandatory controls:

- HTTPS only.
- Request size limits.
- Input validation.
- Output filtering.
- Rate limiting.
- Per-tenant quotas.
- Authentication and authorization.
- Secure CORS configuration.
- CSRF protection when cookie-based authentication requires it.
- Security headers.
- Safe error responses.
- Audit of sensitive operations.
- Request timeout and cancellation controls.
- Protection against mass assignment.
- Protection against object-level authorization failures.
- SSRF controls for endpoints that accept external URLs.

Never expose:

- Provider API keys.
- Connector credentials.
- Database credentials.
- Internal service tokens.
- Raw stack traces.
- Unfiltered sensitive model outputs.
- Internal infrastructure addresses unless explicitly required.

# 15. OpenAPI Standards

## 15.1 OpenAPI as contract source

FastAPI generates the OpenAPI specification.

The specification must be treated as a versioned API artifact.

It should include:

- Endpoint descriptions.
- Request schemas.
- Response schemas.
- Authentication requirements.
- Error responses.
- Pagination parameters.
- Enum values.
- Deprecation metadata.
- Examples.
- Operation identifiers.

## 15.2 Operation identifiers

Use stable and descriptive operation IDs.

Examples:

```text
listAgents
getAgent
createAgent
updateAgent
publishAgent
submitExecution
getExecution
cancelExecution
listApprovals
decideApproval
```

Avoid unstable automatically generated identifiers.

## 15.3 Schema conventions

- Use explicit field types.
- Document required and optional fields.
- Define enum values.
- Define constraints.
- Document timestamp formats.
- Use reusable schemas.
- Avoid generic untyped dictionaries unless the domain genuinely requires extensibility.
- Separate public API schemas from internal domain entities.

## 15.4 Generated TypeScript contracts

Recommended workflow:

1. Backend changes API schema.
2. OpenAPI specification is generated.
3. Schema compatibility checks run.
4. TypeScript client types are regenerated.
5. Frontend compiles against generated types.
6. Contract tests validate request and response behavior.

Generated artifacts must be reproducible in CI.

# 16. Server-Sent Events Contract

## 16.1 Purpose

SSE provides live updates for execution monitoring.

Endpoint:

```text
GET /api/v1/executions/{execution_id}/events
```

## 16.2 Event format

Example:

```text
id: evt_123
event: tool_execution_completed
data: {"execution_id":"exe_123","tool_call_id":"tool_123","status":"completed","timestamp":"2026-12-19T14:01:00Z"}

```

## 16.3 Common event envelope

Each event should contain:

```json
{
  "event_id": "evt_123",
  "event_type": "tool_execution_completed",
  "event_version": "1.0",
  "execution_id": "exe_123",
  "tenant_id": "ten_123",
  "occurred_at": "2026-12-19T14:01:00Z",
  "sequence_number": 42,
  "payload": {}
}
```

The frontend must not assume events arrive exactly once or in perfect order.

## 16.4 Reconnection

Support:

- `Last-Event-ID`.
- Replay from a durable event position where available.
- Duplicate detection.
- Sequence validation.
- Bounded reconnection.
- Polling fallback.

The backend must reauthorize the event stream and replayed events.

## 16.5 Event privacy

Do not broadcast raw prompts, credentials, unredacted tool arguments, or sensitive outputs by default.

Provide safe summaries and authorized detail endpoints.

# 17. Webhook API Standards

Webhooks support integrations with external systems.

## 17.1 Incoming webhooks

Requirements:

- Verify signatures.
- Validate timestamps.
- Prevent replay.
- Deduplicate event IDs.
- Validate tenant and integration binding.
- Enforce payload size limits.
- Process asynchronously.
- Store delivery and processing status.
- Audit sensitive operations.

## 17.2 Outgoing webhooks

Requirements:

- Sign outgoing payloads.
- Use delivery identifiers.
- Apply retry with backoff.
- Define delivery timeout.
- Protect against SSRF.
- Support endpoint verification.
- Record delivery attempts.
- Support secret rotation.

A successful HTTP response does not necessarily mean the receiving business process completed successfully.

# 18. API Endpoint Catalog

Initial platform endpoint groups:

| Domain | Example Endpoints |
|---|---|
| Identity | `/api/v1/me`, `/api/v1/me/permissions` |
| Tenants | `/api/v1/tenants` |
| Agents | `/api/v1/agents` |
| Agent versions | `/api/v1/agents/{id}/versions` |
| Models | `/api/v1/models` |
| Workflows | `/api/v1/workflows` |
| Workflow versions | `/api/v1/workflows/{id}/versions` |
| Executions | `/api/v1/executions` |
| Execution events | `/api/v1/executions/{id}/events` |
| Approvals | `/api/v1/approvals` |
| Tools | `/api/v1/tools` |
| Integrations | `/api/v1/integrations` |
| Policies | `/api/v1/policies` |
| Traces | `/api/v1/traces` |
| Audit | `/api/v1/audit-events` |
| Cost | `/api/v1/cost-records` |
| Budgets | `/api/v1/budgets` |
| Evaluation | `/api/v1/evaluation-runs` |
| Artifacts | `/api/v1/artifacts` |
| Knowledge | `/api/v1/knowledge-sources` |
| Administration | `/api/v1/administration` |

This is an initial catalog, not a requirement to implement every endpoint in the MVP.

# 19. FastAPI Implementation Structure

Recommended organization:

```text
backend/src/agent_harness/
├── api/
│   ├── dependencies/
│   │   ├── authentication.py
│   │   ├── tenant_context.py
│   │   └── authorization.py
│   │
│   ├── middleware/
│   │   ├── correlation.py
│   │   ├── request_logging.py
│   │   └── security_headers.py
│   │
│   ├── errors/
│   │   └── exception_handlers.py
│   │
│   └── v1/
│       ├── router.py
│       ├── agents.py
│       ├── executions.py
│       ├── workflows.py
│       ├── approvals.py
│       └── integrations.py
│
├── application/
├── domain/
├── infrastructure/
└── main.py
```

The package name should be aligned with the repository's final naming decision.

## 19.1 Router responsibilities

Routers should:

- Validate HTTP input.
- Establish authenticated request context.
- Invoke application use cases.
- Map application results to API schemas.
- Return appropriate HTTP responses.

Routers should not:

- Contain domain business logic.
- Execute long-running workflows.
- Access database tables directly.
- Call LLM providers.
- Bypass the tool execution gateway.

# 20. Contract Testing

Contract tests must validate:

- OpenAPI schema generation.
- Request validation.
- Response schemas.
- Status codes.
- Error contracts.
- Pagination behavior.
- Authentication requirements.
- Authorization enforcement.
- Tenant isolation.
- Idempotency behavior.
- Concurrency conflicts.
- SSE event schemas.
- Webhook signature validation.

Frontend and backend should test against the same API contract.

Use mock servers or MSW for frontend tests, but ensure mock schemas remain aligned with OpenAPI.

# 21. API Performance and Reliability

Requirements:

- Bounded request processing time.
- Database connection pooling.
- Query pagination.
- Request size limits.
- Rate limiting.
- Async execution submission.
- Efficient serialization.
- Cache only where safe.
- Explicit cache invalidation.
- Correlation IDs.
- Distributed tracing.

Do not use the API process as a long-running agent execution worker.

API availability and workflow completion availability must be monitored separately.

# 22. API Governance

Establish:

- API ownership by domain.
- OpenAPI review in pull requests.
- Breaking-change review.
- Security review for sensitive endpoints.
- Schema compatibility checks.
- Deprecation policy.
- Documentation requirements.
- Version release notes.
- Contract test requirements.

Every endpoint must have an identified owning domain and application use case.

# 23. Requirements

| ID | Requirement | Priority |
|---|---|---|
| API-001 | APIs use HTTPS | P0 |
| API-002 | APIs use versioned base paths | P0 |
| API-003 | OpenAPI is generated and versioned | P0 |
| API-004 | API requests use explicit schemas | P0 |
| API-005 | Tenant context comes from trusted identity | P0 |
| API-006 | Resource authorization is enforced | P0 |
| API-007 | Errors follow RFC 9457 | P0 |
| API-008 | Large collections support pagination | P0 |
| API-009 | Long-running executions are asynchronous | P0 |
| API-010 | Sensitive operations support idempotency | P0 |
| API-011 | Mutable resources support concurrency control | P1 |
| API-012 | SSE supports authorized execution updates | P1 |
| API-013 | SSE supports event replay where available | P1 |
| API-014 | Webhooks support signature verification | P1 |
| API-015 | APIs support correlation IDs | P0 |
| API-016 | API rate limits are enforced | P0 |
| API-017 | Sensitive operations generate audit events | P0 |
| API-018 | OpenAPI generates frontend types | P0 |
| API-019 | Contract tests run in CI | P0 |
| API-020 | API deprecation is governed | P1 |
| API-021 | API errors do not expose sensitive internals | P0 |
| API-022 | API supports tenant-aware quotas | P0 |
| API-023 | SSE event schemas are versioned | P1 |
| API-024 | API mutations enforce concurrency rules | P1 |
| API-025 | API changes are compatibility-checked | P0 |

# 24. Implementation Roadmap

## Phase 1 — API foundation

- Configure FastAPI.
- Establish `/api/v1`.
- Configure OpenAPI.
- Implement common schemas.
- Implement error handling.
- Add correlation IDs.
- Add authentication dependencies.

## Phase 2 — Security and tenancy

- Tenant context.
- RBAC and ABAC integration.
- Resource authorization.
- Rate limiting.
- Audit integration.
- Input/output validation.

## Phase 3 — Core business APIs

- Agents.
- Models.
- Workflows.
- Executions.
- Approvals.

## Phase 4 — Real-time and integration

- SSE event endpoint.
- Event replay.
- Webhook processing.
- Idempotency.
- Concurrency control.

## Phase 5 — Contract governance

- OpenAPI generation.
- TypeScript type generation.
- Compatibility checks.
- Frontend contract tests.
- API release documentation.

# 25. Definition of Done

The API foundation is complete when:

- API versioning is implemented.
- OpenAPI is generated.
- Request and response schemas are explicit.
- Authentication is integrated.
- Tenant context is trusted.
- Resource authorization is enforced.
- Error responses follow the standard contract.
- Pagination is implemented.
- Long-running operations are asynchronous.
- Sensitive mutations support idempotency.
- Correlation IDs are propagated.
- Audit events are produced for sensitive operations.
- Contract tests run in CI.
- Frontend types can be generated reproducibly.
- Security and compatibility checks pass.

# 26. Final Architecture Decision

The Agent Harness platform will expose versioned REST APIs using FastAPI and OpenAPI.

The API layer will remain independent of agent execution frameworks and internal infrastructure.

The frontend will consume generated TypeScript contracts. Long-running execution will use asynchronous submission and status retrieval, with SSE for live updates.

Authorization, tenant isolation, validation, idempotency, audit, and policy enforcement remain backend responsibilities.

**The API contract is the formal boundary between platform capabilities and their consumers. It must remain stable even when internal runtime frameworks, workers, or infrastructure evolve.**
