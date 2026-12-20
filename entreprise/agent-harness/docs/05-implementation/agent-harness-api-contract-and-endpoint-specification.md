# Agent Harness API Contract & Endpoint Specification

**Document ID:** DOC-100  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Backend Engineering / API Design

---

# 1. Purpose

This document defines the API contract and endpoint standards for the Agent Harness platform.

It establishes:

- REST API conventions.
- Resource naming.
- Endpoint organization.
- Request and response structures.
- Authentication and authorization.
- Tenant isolation.
- API versioning.
- Pagination, filtering, and sorting.
- Validation and error handling.
- Idempotency.
- Asynchronous execution.
- SSE event streaming.
- Webhook conventions.
- Rate limiting.
- OpenAPI documentation.
- API testing and implementation standards.

The objective is to provide a stable, secure, predictable API that supports the platform frontend, enterprise integrations, and future external consumers.

# 2. API Design Principles

The API must follow these principles:

1. RESTful resource-oriented design.
2. Consistent naming and response structures.
3. Explicit API versioning.
4. Strong request and response validation.
5. Authentication and authorization at every protected boundary.
6. Tenant isolation enforced by the backend.
7. Asynchronous processing for long-running operations.
8. Idempotency for operations that may be retried.
9. Consistent error responses.
10. Explicit lifecycle states.
11. Pagination for collection endpoints.
12. Traceability through correlation and trace identifiers.
13. Backward-compatible evolution where practical.
14. OpenAPI as the authoritative API contract.

# 3. API Architecture

```mermaid
flowchart TB
    UI["React Frontend"]
    EXT["External API Consumers"]
    GW["API Gateway / Ingress"]
    API["FastAPI Control Plane"]

    AUTH["Authentication and Authorization"]
    APP["Application Services"]
    DOM["Domain Modules"]
    DB[("PostgreSQL")]
    OUT["Transactional Outbox"]
    MQ["Message Broker"]
    WORK["Execution Workers"]
    SSE["SSE Event Service"]

    UI --> GW
    EXT --> GW
    GW --> API

    API --> AUTH
    API --> APP
    APP --> DOM
    DOM --> DB
    DB --> OUT
    OUT --> MQ
    MQ --> WORK

    WORK --> DB
    WORK --> SSE
    SSE --> UI
```

## 3.1 API layers

| Layer | Responsibility |
|---|---|
| API Gateway | TLS, routing, edge protection, rate limits |
| FastAPI | HTTP handling, validation, dependency injection |
| Authentication | Identity verification |
| Authorization | RBAC, ABAC, tenant and resource access |
| Application services | Use-case execution |
| Domain modules | Business rules and state transitions |
| Infrastructure | Database, broker, external services |

The API Gateway is not the only authorization boundary. Application services must enforce resource-level authorization.

# 4. API Base URL and Versioning

Use:

```text
/api/v1
```

Example:

```text
GET /api/v1/agents
```

The version represents the public API contract, not the internal application release.

## 4.1 Versioning policy

- Introduce breaking changes through a new API version.
- Prefer additive changes within an existing version.
- Do not change the meaning of existing fields.
- Do not silently change lifecycle semantics.
- Publish deprecation notices.
- Maintain a documented compatibility period.
- Monitor deprecated endpoint usage.

## 4.2 API compatibility

Examples of generally compatible changes:

- Adding optional response fields.
- Adding new endpoints.
- Adding optional query parameters.
- Adding new resource types.

Potentially breaking changes:

- Removing fields.
- Changing field types.
- Renaming fields.
- Changing authorization behavior.
- Changing status meanings.
- Making optional fields mandatory.

Clients must not assume that an additive response field will always be present.

# 5. Naming Conventions

Use:

- Lowercase plural resource names.
- Hyphen-separated multiword paths where appropriate.
- UUID resource identifiers.
- ISO 8601 timestamps in UTC.
- JSON request and response bodies.
- `snake_case` for JSON field names.

Examples:

```text
/agents
/agent-versions
/workflows
/executions
/approvals
/integrations
/model-profiles
/evaluation-runs
```

Use explicit action subresources when an operation represents a command rather than ordinary CRUD.

Examples:

```text
POST /executions/{execution_id}/cancel
POST /approvals/{approval_id}/approve
POST /releases/{release_id}/promote
POST /executions/{execution_id}/retry
```

Do not expose internal database table names as public API concepts.

# 6. Standard API Headers

| Header | Purpose |
|---|---|
| Authorization | Bearer token |
| Content-Type | Request content type |
| Accept | Expected response type |
| X-Correlation-ID | Request correlation |
| Idempotency-Key | Duplicate mutation protection |
| If-Match | Optimistic concurrency |
| ETag | Resource version |
| traceparent | Distributed tracing context |

The server may generate a correlation ID when the client does not supply one.

Client-supplied correlation identifiers must be validated and must not be treated as authentication credentials.

# 7. Authentication and Authorization

## 7.1 Authentication

Use OIDC-compatible authentication.

The frontend obtains an access token through the approved identity provider and sends it in the Authorization header.

```http
Authorization: Bearer <access-token>
```

The backend must validate:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Not-before time.
- Required scopes or claims.
- Approved signing algorithms.

Never trust client-supplied identity headers unless inserted and protected by a trusted gateway configuration.

## 7.2 Authorization

Use RBAC and ABAC together.

Authorization considers:

- User identity.
- Tenant membership.
- Role and permissions.
- Agent or workflow ownership.
- Project scope.
- Resource classification.
- Requested operation.
- Current policy.
- Approval requirements.

## 7.3 Tenant isolation

Tenant context must be derived from trusted authentication and membership information.

Do not trust an arbitrary `tenant_id` supplied in a request body or query parameter.

For administrative cross-tenant operations, require explicit platform-level permission and audit the action.

# 8. Standard Response Formats

## 8.1 Resource response

Example:

```json
{
  "id": "uuid",
  "name": "Code Reviewer",
  "description": "Reviews software changes.",
  "status": "ACTIVE",
  "created_at": "2026-12-19T12:00:00Z",
  "updated_at": "2026-12-19T12:00:00Z"
}
```

Resource responses should:

- Use stable identifiers.
- Include timestamps where relevant.
- Avoid exposing internal implementation details.
- Exclude secrets and sensitive internal fields.
- Use explicit status values.

## 8.2 Collection response

Use a consistent pagination structure:

```json
{
  "items": [],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_items": 0,
    "total_pages": 0
  }
}
```

For large or frequently changing collections, cursor-based pagination may be preferable.

Do not promise that offset pagination produces a stable snapshot while concurrent modifications occur.

# 9. Pagination, Filtering and Sorting

## 9.1 Pagination

Example:

```http
GET /api/v1/agents?page=1&page_size=20
```

Proposed defaults:

- Default page size: 20.
- Maximum page size: 100.

These values should be configurable.

## 9.2 Filtering

Example:

```http
GET /api/v1/executions?status=RUNNING&agent_id=uuid
```

Support documented filters only.

## 9.3 Sorting

Example:

```http
GET /api/v1/executions?sort_by=created_at&sort_order=desc
```

Validate sort fields against an allowlist.

Do not pass arbitrary user-supplied field names directly into database queries.

# 10. Standard Error Contract

Use RFC 9457 Problem Details.

Content type:

```http
Content-Type: application/problem+json
```

Example:

```json
{
  "type": "https://api.example.com/problems/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "One or more request fields are invalid.",
  "instance": "/api/v1/agents",
  "code": "VALIDATION_ERROR",
  "correlation_id": "uuid",
  "errors": [
    {
      "field": "name",
      "message": "Name is required."
    }
  ]
}
```

## 10.1 Standard error codes

| Code | HTTP status | Meaning |
|---|---:|---|
| VALIDATION_ERROR | 422 | Invalid request |
| AUTHENTICATION_REQUIRED | 401 | Missing or invalid identity |
| ACCESS_DENIED | 403 | Operation not permitted |
| RESOURCE_NOT_FOUND | 404 | Resource unavailable |
| RESOURCE_CONFLICT | 409 | State conflict |
| IDEMPOTENCY_CONFLICT | 409 | Key reused with different request |
| PRECONDITION_FAILED | 412 | Version mismatch |
| RATE_LIMIT_EXCEEDED | 429 | Rate limit reached |
| QUOTA_EXCEEDED | 429 | Resource quota exceeded |
| BUDGET_EXCEEDED | 429 | Financial budget exceeded |
| DEPENDENCY_UNAVAILABLE | 503 | Required dependency unavailable |
| INTERNAL_ERROR | 500 | Unexpected server error |

Do not return stack traces, secrets, database queries, internal hostnames, or sensitive policy details to clients.

# 11. Idempotency and Concurrency

## 11.1 Idempotency

Require idempotency keys for sensitive mutation operations that may be retried.

Example:

```http
POST /api/v1/executions
Idempotency-Key: 2e8c9b...
```

The backend must:

1. Identify the authenticated tenant and caller.
2. Validate the key.
3. Calculate a request fingerprint.
4. Check for an existing result.
5. Return the previous result for an identical request.
6. Reject reuse of the same key with a different request.
7. Persist the idempotency result atomically with the operation.

Idempotency records must have a documented retention period.

Idempotency keys do not replace downstream connector idempotency or reconciliation.

## 11.2 Optimistic concurrency

Use ETags and `If-Match` for mutable resources.

Example:

```http
PATCH /api/v1/agents/{agent_id}
If-Match: "version-4"
```

Return `412 Precondition Failed` when the supplied version does not match the current resource version.

For immutable published versions, use explicit new-version creation rather than in-place modification.

# 12. Core API Domains and Endpoints

The following endpoint inventory defines the initial public API surface. Individual modules must provide their complete schemas and authorization requirements in their implementation specifications.

## 12.1 Platform and health

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | Readiness |
| GET | `/api/v1/platform/info` | Platform information |
| GET | `/api/v1/platform/capabilities` | Enabled capabilities |

Health endpoints must not expose sensitive infrastructure information publicly.

## 12.2 Tenants and identity

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/me` | Current user |
| GET | `/api/v1/me/permissions` | Effective permissions |
| GET | `/api/v1/tenants` | Accessible tenants |
| GET | `/api/v1/tenants/{tenant_id}` | Tenant details |
| PATCH | `/api/v1/tenants/{tenant_id}` | Update tenant |
| GET | `/api/v1/tenants/{tenant_id}/members` | List members |
| POST | `/api/v1/tenants/{tenant_id}/members` | Add member |
| PATCH | `/api/v1/tenants/{tenant_id}/members/{member_id}` | Update membership |
| DELETE | `/api/v1/tenants/{tenant_id}/members/{member_id}` | Remove membership |

Platform-level tenant administration requires separate authorization.

## 12.3 Agent management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/agents` | List agents |
| POST | `/api/v1/agents` | Create agent |
| GET | `/api/v1/agents/{agent_id}` | Get agent |
| PATCH | `/api/v1/agents/{agent_id}` | Update draft |
| DELETE | `/api/v1/agents/{agent_id}` | Archive or delete according to policy |
| GET | `/api/v1/agents/{agent_id}/versions` | List versions |
| POST | `/api/v1/agents/{agent_id}/versions` | Create version |
| GET | `/api/v1/agents/{agent_id}/versions/{version_id}` | Get version |
| POST | `/api/v1/agents/{agent_id}/validate` | Validate definition |
| POST | `/api/v1/agents/{agent_id}/publish` | Publish version |

Published versions are immutable.

## 12.4 Model management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/model-profiles` | List model profiles |
| POST | `/api/v1/model-profiles` | Create profile |
| GET | `/api/v1/model-profiles/{profile_id}` | Get profile |
| PATCH | `/api/v1/model-profiles/{profile_id}` | Update draft |
| GET | `/api/v1/model-profiles/{profile_id}/versions` | List versions |
| POST | `/api/v1/model-profiles/{profile_id}/validate` | Validate configuration |

Never expose provider credentials through these endpoints.

## 12.5 Workflow management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workflows` | List workflows |
| POST | `/api/v1/workflows` | Create workflow |
| GET | `/api/v1/workflows/{workflow_id}` | Get workflow |
| PATCH | `/api/v1/workflows/{workflow_id}` | Update draft |
| GET | `/api/v1/workflows/{workflow_id}/versions` | List versions |
| POST | `/api/v1/workflows/{workflow_id}/versions` | Create version |
| POST | `/api/v1/workflows/{workflow_id}/validate` | Validate workflow |
| POST | `/api/v1/workflows/{workflow_id}/publish` | Publish workflow |

## 12.6 Execution management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/executions` | List executions |
| POST | `/api/v1/executions` | Submit execution |
| GET | `/api/v1/executions/{execution_id}` | Get execution |
| POST | `/api/v1/executions/{execution_id}/cancel` | Request cancellation |
| POST | `/api/v1/executions/{execution_id}/retry` | Retry eligible execution |
| GET | `/api/v1/executions/{execution_id}/events` | Stream execution events |
| GET | `/api/v1/executions/{execution_id}/timeline` | Get execution timeline |
| GET | `/api/v1/executions/{execution_id}/artifacts` | List execution artifacts |

Retry must create a governed execution attempt or recovery operation according to the lifecycle contract. It must not blindly repeat completed external side effects.

### Execution submission request

```json
{
  "agent_id": "uuid",
  "agent_version_id": "uuid",
  "workflow_id": null,
  "workflow_version_id": null,
  "input": {
    "repository": "example/repository",
    "task": "Review the latest changes."
  },
  "priority": "NORMAL",
  "deadline_seconds": 600
}
```

The API must validate that the requested agent or workflow is published and available to the caller.

### Execution submission response

```json
{
  "execution_id": "uuid",
  "status": "QUEUED",
  "created_at": "2026-12-19T12:00:00Z",
  "status_url": "/api/v1/executions/uuid",
  "events_url": "/api/v1/executions/uuid/events"
}
```

## 12.7 Human approvals

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/approvals` | Approval inbox |
| GET | `/api/v1/approvals/{approval_id}` | Approval details |
| POST | `/api/v1/approvals/{approval_id}/approve` | Approve |
| POST | `/api/v1/approvals/{approval_id}/reject` | Reject |
| POST | `/api/v1/approvals/{approval_id}/request-changes` | Request changes |

Approval requests must be bound to the exact operation, resource version, and relevant policy version.

An approval does not replace current authorization. The Tool Execution Gateway must revalidate the operation immediately before execution.

## 12.8 Tool management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/tools` | List tools |
| GET | `/api/v1/tools/{tool_id}` | Tool details |
| POST | `/api/v1/tools` | Register tool |
| PATCH | `/api/v1/tools/{tool_id}` | Update draft |
| POST | `/api/v1/tools/{tool_id}/validate` | Validate tool contract |
| POST | `/api/v1/tools/{tool_id}/publish` | Publish tool |

Tool registration must not automatically grant an agent permission to execute the tool.

## 12.9 Integrations

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/integrations` | List integrations |
| POST | `/api/v1/integrations` | Register integration |
| GET | `/api/v1/integrations/{integration_id}` | Get integration |
| PATCH | `/api/v1/integrations/{integration_id}` | Update configuration |
| POST | `/api/v1/integrations/{integration_id}/test` | Test connectivity |
| POST | `/api/v1/integrations/{integration_id}/activate` | Activate |
| POST | `/api/v1/integrations/{integration_id}/deactivate` | Deactivate |

Secret values must never be returned in integration responses.

## 12.10 Guardrails and policies

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/policies` | List policies |
| POST | `/api/v1/policies` | Create policy |
| GET | `/api/v1/policies/{policy_id}` | Get policy |
| PATCH | `/api/v1/policies/{policy_id}` | Update draft |
| POST | `/api/v1/policies/{policy_id}/validate` | Validate policy |
| POST | `/api/v1/policies/{policy_id}/publish` | Publish policy |
| POST | `/api/v1/policies/evaluate` | Evaluate authorized policy test |

Policy evaluation endpoints must not become a way to bypass enforcement or discover sensitive policy logic.

## 12.11 Observability and explainability

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/traces` | Search traces |
| GET | `/api/v1/traces/{trace_id}` | Trace details |
| GET | `/api/v1/executions/{execution_id}/explanations` | Structured explanations |
| GET | `/api/v1/executions/{execution_id}/audit-events` | Authorized audit events |

Do not expose hidden chain-of-thought. Explanations should contain structured decisions, reason codes, evidence references, policy results, and observable actions.

## 12.12 Cost and FinOps

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/costs/summary` | Cost summary |
| GET | `/api/v1/costs/executions` | Execution cost details |
| GET | `/api/v1/usage` | Usage records |
| GET | `/api/v1/budgets` | List budgets |
| POST | `/api/v1/budgets` | Create budget |
| PATCH | `/api/v1/budgets/{budget_id}` | Update budget |
| GET | `/api/v1/quotas` | View quotas |

All cost and usage endpoints must enforce tenant and project visibility.

## 12.13 Evaluation

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/evaluation/datasets` | List datasets |
| POST | `/api/v1/evaluation/datasets` | Create dataset |
| GET | `/api/v1/evaluation/runs` | List runs |
| POST | `/api/v1/evaluation/runs` | Start evaluation |
| GET | `/api/v1/evaluation/runs/{run_id}` | Run details |
| GET | `/api/v1/evaluation/runs/{run_id}/results` | Evaluation results |

Evaluation jobs must be dispatched asynchronously.

# 13. Asynchronous Execution and SSE

Long-running execution uses asynchronous processing.

The client submits an execution, receives its identifier, and subscribes to events.

## 13.1 SSE endpoint

```http
GET /api/v1/executions/{execution_id}/events
Accept: text/event-stream
```

Example:

```text
id: 101
event: execution.started
data: {"execution_id":"uuid","status":"RUNNING"}

id: 102
event: agent.started
data: {"agent_id":"uuid","name":"Developer Agent"}

id: 103
event: tool.completed
data: {"tool_name":"repository.read","status":"SUCCEEDED"}

id: 104
event: execution.completed
data: {"execution_id":"uuid","status":"COMPLETED"}
```

## 13.2 SSE requirements

- Authenticate the connection.
- Authorize access to the execution.
- Filter events by tenant and resource permissions.
- Support event identifiers and reconnection.
- Support `Last-Event-ID` where event replay is available.
- Send heartbeat comments.
- Close inactive connections safely.
- Avoid exposing sensitive payloads.
- Do not rely on SSE delivery as the authoritative record of execution state.

The frontend should recover from disconnection by fetching execution status and reconnecting.

Browser EventSource does not support arbitrary authorization headers in its standard interface. Use an approved same-origin secure session or a carefully designed streaming transport. Do not place long-lived bearer tokens in query strings.

## 13.3 Event persistence

Persist important execution events before making them available to the event stream.

This enables:

- Reconnection.
- Timeline reconstruction.
- Audit correlation.
- Debugging.
- Operational support.

# 14. Webhook API Standards

Webhooks are used for external notifications and asynchronous integration events.

## 14.1 Incoming webhooks

Requirements:

- Verify signatures.
- Validate timestamps.
- Prevent replay.
- Deduplicate events.
- Enforce payload size limits.
- Resolve tenant binding securely.
- Persist accepted events.
- Process asynchronously.

## 14.2 Outgoing webhooks

Requirements:

- Sign payloads.
- Use delivery identifiers.
- Retry transient failures.
- Apply endpoint rate limits.
- Restrict destination URLs.
- Prevent SSRF.
- Record delivery attempts.
- Provide controlled redelivery.

Do not treat a webhook delivery response as proof that the receiving business operation completed.

# 15. Rate Limiting and Quotas

Apply limits at multiple levels:

- IP address.
- Authenticated user.
- Tenant.
- API client.
- Endpoint.
- Integration.
- Model provider.

Use HTTP `429 Too Many Requests` and provide `Retry-After` when appropriate.

Distinguish API rate limits from execution quotas and financial budgets.

A request accepted into the execution queue must still be governed by execution-level resource limits.

# 16. File and Artifact APIs

Use dedicated upload and download workflows.

Example:

```text
POST /api/v1/artifacts/uploads
GET  /api/v1/artifacts/{artifact_id}
GET  /api/v1/artifacts/{artifact_id}/versions
POST /api/v1/artifacts/{artifact_id}/download
```

Upload and download operations must:

- Validate authorization.
- Validate file size and type.
- Use quarantine and scanning where required.
- Apply retention policies.
- Use narrowly scoped short-lived signed URLs when applicable.
- Record artifact provenance.

Object storage paths and identifiers are not authorization controls.

# 17. OpenAPI Standards

FastAPI should generate the OpenAPI specification.

Requirements:

- Every endpoint has a summary and description.
- Request and response schemas are explicit.
- Error responses are documented.
- Authentication requirements are documented.
- Deprecated endpoints are marked.
- Examples are supplied.
- Enums are documented.
- Internal endpoints are separated from public contracts.
- Schema changes are reviewed in CI.

The generated OpenAPI document should be treated as a version-controlled contract artifact.

# 18. Backend Implementation Structure

Recommended structure:

```text
src/agent_harness/
├── api/
│   └── v1/
│       ├── router.py
│       ├── dependencies/
│       ├── agents/
│       ├── workflows/
│       ├── executions/
│       ├── approvals/
│       ├── integrations/
│       ├── policies/
│       ├── artifacts/
│       ├── evaluations/
│       └── costs/
├── application/
├── domain/
├── infrastructure/
└── shared/
```

API modules must remain thin.

They should:

1. Validate HTTP input.
2. Resolve authenticated context.
3. Invoke application use cases.
4. Map application results to response schemas.
5. Return appropriate HTTP responses.

They must not contain complex domain rules or direct unrestricted database logic.

# 19. Testing Strategy

## 19.1 Contract tests

Validate:

- Request schemas.
- Response schemas.
- Required fields.
- Error contracts.
- Version compatibility.
- Pagination behavior.

## 19.2 Security tests

Validate:

- Authentication failures.
- Authorization failures.
- Tenant isolation.
- IDOR prevention.
- Mass assignment.
- Sensitive field exposure.
- Rate limiting.
- Idempotency conflicts.
- SSE access control.
- Webhook signature validation.

## 19.3 Integration tests

Validate:

- Database transactions.
- Outbox publishing.
- Execution submission.
- Cancellation.
- Approval workflows.
- SSE event delivery.
- Artifact access.
- API behavior during dependency failures.

## 19.4 Frontend integration

Use generated API types where practical.

The frontend must not independently redefine server lifecycle semantics or security-sensitive business rules.

# 20. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| API-01 | API foundation | FastAPI router and versioning |
| API-02 | Authentication | OIDC integration |
| API-03 | Authorization | RBAC and ABAC dependencies |
| API-04 | Common schemas | Pagination and response contracts |
| API-05 | Error handling | RFC 9457 error mapping |
| API-06 | Agent APIs | Agent management |
| API-07 | Workflow APIs | Workflow management |
| API-08 | Execution APIs | Submission, status and cancellation |
| API-09 | SSE | Live execution events |
| API-10 | Approval APIs | Human approval operations |
| API-11 | Integration APIs | Connector management |
| API-12 | Policy APIs | Guardrail and policy management |
| API-13 | Artifact APIs | Secure artifact access |
| API-14 | FinOps APIs | Usage, costs and budgets |
| API-15 | Evaluation APIs | Dataset and evaluation management |
| API-16 | Contract testing | Automated API compatibility checks |

# 21. Definition of Done

The API foundation is ready when:

- API versioning is implemented.
- OpenAPI is generated and validated.
- Authentication is integrated.
- Resource-level authorization is enforced.
- Tenant isolation is tested.
- Standard error responses are implemented.
- Pagination and filtering are consistent.
- Idempotency is implemented for designated operations.
- Optimistic concurrency is supported where required.
- Execution submission is asynchronous.
- SSE supports authorized event streaming and reconnection.
- Webhook security is implemented.
- Sensitive information is not exposed.
- Contract and security tests run in CI.

# 22. Open Architecture Decisions

| Decision | Initial Recommendation |
|---|---|
| API style | REST |
| API framework | FastAPI |
| API versioning | URI versioning |
| Response format | JSON |
| Error format | RFC 9457 |
| Real-time execution | SSE |
| Authentication | OIDC |
| Authorization | RBAC + ABAC |
| Pagination | Offset initially; cursor for high-volume streams |
| API specification | OpenAPI |
| Idempotency | PostgreSQL-backed records |
| Concurrency | ETag and If-Match |
| API Gateway | Deployment-specific gateway |

# 23. Final Architecture Decision

The Agent Harness will expose a versioned REST API implemented using FastAPI.

The API will provide a consistent contract for agent management, workflow management, execution, approvals, integrations, policies, artifacts, evaluation, observability, and FinOps.

Long-running execution will be asynchronous. SSE will provide live execution updates, while PostgreSQL remains the authoritative source for execution state and persisted events.

All endpoints will enforce authentication, resource-level authorization, tenant isolation, input validation, and audit requirements.

**The API is a governed platform boundary, not simply a transport layer over internal database operations.**
