# API Architecture & API Standards

**Document ID:** DOC-39  
**File:** `docs/02-architecture/api-architecture-and-standards.md`  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Application Architecture

---

## 1. Purpose

This document defines the API architecture, design principles, security requirements, conventions, and standards for the Agent Harness platform.

The API layer provides controlled access to platform capabilities, including:

- Tenant and user management.
- Agent catalog and lifecycle management.
- Workflow definition and execution.
- Agent execution submission and monitoring.
- Human approval.
- Enterprise integrations.
- Security and governance.
- Observability and explainability.
- Evaluation.
- Cost and FinOps.
- Data governance.
- Administration.

The API architecture must support a React frontend, external API clients, automation systems, and future enterprise integrations.

## 2. API Architecture Principles

### 2.1 API-first design

Platform capabilities must be exposed through documented and versioned API contracts.

### 2.2 Stable public contracts

Public APIs must not expose internal framework-specific objects or implementation details.

For example, API consumers should interact with an execution resource, not a LangGraph state object.

### 2.3 Security by default

Every protected endpoint must enforce authentication, authorization, tenant isolation and input validation.

### 2.4 Asynchronous execution

Long-running agent and workflow executions must not run inside ordinary HTTP request lifecycles.

### 2.5 Consistent contracts

Use consistent naming, response formats, error structures, pagination, versioning and status codes.

### 2.6 Explicit operation semantics

Distinguish between:

- Creating a resource.
- Submitting an execution.
- Updating a configuration.
- Performing an action.
- Reading execution state.
- Cancelling an execution.
- Approving a sensitive operation.

### 2.7 Framework independence

The API must remain independent of LangGraph, Microsoft Agent Framework and future execution engines.

### 2.8 Observable operations

API requests must be correlated with execution traces, audit records and usage events where applicable.

## 3. API Consumers

| Consumer | Description | Access pattern |
|---|---|---|
| React Frontend | Main user interface | REST + SSE |
| External Client | Enterprise application | REST |
| Automation System | Scheduled or event-driven automation | REST + webhooks |
| Platform Services | Internal platform modules | Internal application interfaces |
| Integration Layer | Controlled enterprise connectivity | Internal APIs |
| Administration Tools | Operational and governance management | Restricted REST APIs |

The frontend must never directly call:

- Agent execution workers.
- LangGraph APIs.
- LLM provider APIs.
- Internal connector credentials.
- Unrestricted MCP servers.

## 4. High-Level API Architecture

```mermaid
flowchart TB
    CLIENTS["API Consumers"]

    subgraph EDGE["API Edge"]
        WAF["WAF / Ingress"]
        GATEWAY["API Gateway"]
    end

    subgraph CONTROL["Control Plane"]
        API["FastAPI Application"]
        AUTH["Authentication"]
        AUTHZ["Authorization"]
        TENANT["Tenant Context"]
        RATE["Rate Limiting"]
    end

    subgraph APPLICATION["Application Services"]
        AGENT["Agent Management"]
        WORKFLOW["Workflow Management"]
        EXEC["Execution Management"]
        APPROVAL["Approval Management"]
        GOVERNANCE["Governance APIs"]
        OBS["Observability APIs"]
        FINOPS["FinOps APIs"]
    end

    subgraph EXECUTION["Execution Plane"]
        BROKER["Message Broker"]
        WORKERS["Execution Workers"]
        TOOLGW["Tool Execution Gateway"]
        INTEGRATION["Integration Layer"]
    end

    DB[("PostgreSQL")]
    OBJECT[("Object Storage")]
    EVENTS["SSE Event Service"]

    CLIENTS --> WAF
    WAF --> GATEWAY
    GATEWAY --> API

    API --> AUTH
    API --> AUTHZ
    API --> TENANT
    API --> RATE

    API --> AGENT
    API --> WORKFLOW
    API --> EXEC
    API --> APPROVAL
    API --> GOVERNANCE
    API --> OBS
    API --> FINOPS

    AGENT --> DB
    WORKFLOW --> DB
    EXEC --> DB
    EXEC --> BROKER
    APPROVAL --> DB
    GOVERNANCE --> DB

    BROKER --> WORKERS
    WORKERS --> TOOLGW
    TOOLGW --> INTEGRATION
    WORKERS --> OBJECT

    WORKERS --> EVENTS
    EVENTS --> GATEWAY
```

The API Gateway may initially be implemented using the deployment's ingress and FastAPI application. It does not need to be a separate service in the MVP.

## 5. API Boundary and Responsibilities

### 5.1 Public API

The public API provides stable business-level operations.

Examples:

- Create an agent.
- Publish an agent version.
- Create a workflow.
- Submit an execution.
- Retrieve execution status.
- Cancel an execution.
- Approve a pending operation.
- Retrieve execution traces.
- View cost reports.

### 5.2 Internal APIs

Internal APIs support platform components.

Examples:

- Worker coordination.
- Integration execution.
- Event publishing.
- Policy evaluation.
- Checkpoint persistence.
- Usage collection.

Internal APIs must still enforce service authentication and authorization.

### 5.3 Provider APIs

LLM and enterprise provider APIs are accessed through their respective controlled abstractions.

The public API must not expose provider-specific credentials or unrestricted provider endpoints.

## 6. API Organization

Use a consistent resource-oriented structure.

Proposed top-level resources:

```text
/api/v1/
├── auth/
├── tenants/
├── users/
├── roles/
├── agents/
├── workflows/
├── executions/
├── approvals/
├── integrations/
├── policies/
├── guardrails/
├── traces/
├── audit-events/
├── evaluations/
├── datasets/
├── costs/
├── budgets/
├── data-assets/
├── reports/
└── administration/
```

These are logical API domains. They do not require separate FastAPI applications.

### 6.1 Resource naming

Use:

- Lowercase plural nouns.
- Hyphen-separated multiword resource names.
- Consistent resource identifiers.
- Explicit action endpoints where an operation is not a standard CRUD operation.

Examples:

```http
GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/agents/{agent_id}
PATCH  /api/v1/agents/{agent_id}
DELETE /api/v1/agents/{agent_id}

POST   /api/v1/agents/{agent_id}/publish
POST   /api/v1/executions
POST   /api/v1/executions/{execution_id}/cancel
```

Do not use inconsistent singular and plural resource naming.

## 7. HTTP Method Standards

| Method | Purpose | Idempotent |
|---|---|---|
| GET | Retrieve a resource | Yes |
| POST | Create or initiate an operation | Not inherently |
| PUT | Replace a resource representation | Yes |
| PATCH | Partially update a resource | Not inherently |
| DELETE | Delete a resource | Yes, when designed accordingly |

### 7.1 GET

GET operations must not cause business side effects.

### 7.2 POST

POST is used for:

- Resource creation.
- Execution submission.
- Approval decisions.
- Explicit actions.

### 7.3 PUT

Use PUT when the client supplies the complete replacement representation.

### 7.4 PATCH

Use PATCH for partial updates.

Define whether omitted properties remain unchanged and whether explicit null values clear fields.

### 7.5 DELETE

Use DELETE for resource deletion or deactivation.

Where deletion requires asynchronous processing, return an operation or deletion-job resource.

## 8. API Versioning

Use URL-based major versioning:

```http
/api/v1/
```

### Rules

- Breaking changes require a new major API version.
- Additive backward-compatible changes may be introduced within the current version.
- Deprecated endpoints must have a documented migration period.
- API contracts must be version-controlled.
- Old clients must not silently receive incompatible response structures.

### 8.1 Version compatibility

API versioning is separate from:

- Agent definition versions.
- Workflow definition versions.
- Policy versions.
- Execution framework versions.
- Connector versions.

Each must have its own lifecycle and compatibility rules.

## 9. Authentication and Authorization

### 9.1 Authentication

Use OpenID Connect (OIDC) with an approved identity provider.

The API must validate:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Not-before timestamp.
- Required claims.
- Approved signing algorithms.

The frontend should use a secure authentication flow appropriate to the deployment model, preferably an authorization-code flow with PKCE for browser-based public clients.

### 9.2 Authorization

Authorization uses RBAC and ABAC.

Evaluate:

- Subject identity.
- Tenant.
- Role and permissions.
- Resource ownership.
- Agent capability.
- Requested operation.
- Environment.
- Relevant policy constraints.

### 9.3 Tenant context

Tenant context must be derived from a trusted identity or server-side authorization context.

Do not authorize requests based only on a tenant ID supplied by the client.

### 9.4 Service authentication

Internal services must authenticate using workload identity or an approved service-to-service authentication mechanism.

### 9.5 Authorization enforcement

Authorization must occur at the API boundary and again at sensitive execution boundaries.

A successful API request must not automatically authorize every downstream tool operation.

## 10. Request Standards

### 10.1 Content type

Use JSON for ordinary request and response bodies.

```http
Content-Type: application/json
Accept: application/json
```

### 10.2 Request validation

Validate:

- Required fields.
- Data types.
- Field lengths.
- Enumeration values.
- Nested structures.
- Resource identifiers.
- Input size.
- Business constraints.

Use Pydantic models for request and response contracts.

### 10.3 Unknown fields

Define a consistent policy for unknown fields.

For security-sensitive requests, reject unexpected fields where appropriate instead of silently accepting potentially dangerous input.

### 10.4 Request correlation

Support or generate a correlation identifier.

Example:

```http
X-Request-ID: req-123456
```

The server must not blindly trust a caller-supplied identifier as globally unique or use it as an authorization attribute.

### 10.5 Idempotency keys

For operations that may be retried, support an idempotency mechanism.

Example:

```http
Idempotency-Key: 7d9c1e2a-...
```

Recommended use cases:

- Execution submission.
- Integration operation submission.
- Approval submission.
- Expensive asynchronous jobs.

The server must scope idempotency keys to the authenticated tenant and operation.

Store:

- Key.
- Tenant.
- Operation type.
- Request fingerprint.
- Result or operation reference.
- Creation time.
- Expiration.

A repeated request with the same key and same request fingerprint should return the original operation result.

A repeated key with a different request fingerprint should be rejected.

## 11. Response Standards

### 11.1 Successful response

Use standard HTTP status codes and consistent JSON response structures.

Example:

```json
{
  "data": {
    "id": "agent-123",
    "name": "code-reviewer",
    "status": "active"
  },
  "meta": {
    "request_id": "req-123456"
  }
}
```

The response envelope is a proposed convention. It may be omitted for simple resources if the API contract consistently defines that behavior.

### 11.2 HTTP status codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 202 | Accepted for asynchronous processing |
| 204 | Successful operation with no response body |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Authenticated but not authorized |
| 404 | Resource not found or intentionally concealed |
| 409 | Conflict with current resource state |
| 412 | Precondition failed |
| 413 | Payload too large |
| 415 | Unsupported media type |
| 422 | Semantic validation error |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 502 | Upstream dependency failure |
| 503 | Service temporarily unavailable |
| 504 | Upstream timeout |

The implementation must use status codes consistently.

## 12. Error Handling

Use a consistent error structure.

Example:

```json
{
  "error": {
    "code": "EXECUTION_NOT_FOUND",
    "message": "The requested execution was not found.",
    "details": [],
    "request_id": "req-123456"
  }
}
```

### 12.1 Error requirements

- Stable machine-readable error codes.
- Safe user-facing messages.
- No stack traces in production responses.
- No secrets in error details.
- No internal infrastructure information.
- Consistent validation errors.
- Correlation with internal logs and traces.

### 12.2 Error categories

Suggested categories:

- Authentication.
- Authorization.
- Validation.
- Resource not found.
- State conflict.
- Rate limiting.
- Dependency unavailable.
- Execution failure.
- Internal failure.

### 12.3 RFC 9457 consideration

Problem Details for HTTP APIs (RFC 9457) may be adopted as the standard error representation.

If adopted, use it consistently rather than mixing incompatible error formats.

## 13. Pagination, Filtering and Sorting

Collection endpoints must support pagination.

### 13.1 Cursor pagination

Cursor pagination is recommended for large and frequently changing collections.

Example:

```http
GET /api/v1/executions?limit=50&cursor=eyJpZCI6...
```

Response:

```json
{
  "data": [],
  "pagination": {
    "limit": 50,
    "next_cursor": "eyJpZCI6...",
    "has_more": true
  }
}
```

### 13.2 Filtering

Use explicit supported filter parameters.

Examples:

```http
GET /api/v1/executions?status=running
GET /api/v1/agents?type=developer
GET /api/v1/audit-events?event_type=authorization.denied
```

Do not accept arbitrary database query expressions from clients.

### 13.3 Sorting

Example:

```http
GET /api/v1/executions?sort=created_at&order=desc
```

Only allow documented sortable fields.

### 13.4 Pagination limits

Define:

- Default page size.
- Maximum page size.
- Cursor expiration.
- Stable ordering.
- Tenant scope.

## 14. Asynchronous Execution API

Agent and workflow executions are long-running operations.

The API must use asynchronous submission and resource-based status monitoring.

### 14.1 Submit execution

```http
POST /api/v1/executions
```

Request:

```json
{
  "workflow_id": "workflow-123",
  "workflow_version": "1.0",
  "input": {
    "repository": "example/repository",
    "task": "Review the latest changes"
  },
  "metadata": {
    "source": "frontend"
  }
}
```

Response:

```http
HTTP/1.1 202 Accepted
Location: /api/v1/executions/exec-123
```

```json
{
  "data": {
    "execution_id": "exec-123",
    "status": "queued",
    "status_url": "/api/v1/executions/exec-123",
    "events_url": "/api/v1/executions/exec-123/events"
  }
}
```

### 14.2 Retrieve execution

```http
GET /api/v1/executions/{execution_id}
```

The response should include:

- Execution ID.
- Tenant-scoped resource metadata.
- Workflow and version.
- Status.
- Creation time.
- Start time.
- Completion time.
- Current step.
- Progress information where available.
- Failure summary.
- Artifact references.

### 14.3 Cancel execution

```http
POST /api/v1/executions/{execution_id}/cancel
```

Cancellation must be treated as a controlled workflow operation.

The platform must:

- Validate authorization.
- Check execution state.
- Signal cancellation.
- Prevent new operations where possible.
- Handle already-submitted external operations.
- Persist the cancellation outcome.
- Generate audit evidence.

Cancellation does not guarantee that an external side effect already submitted to another system can be reversed.

### 14.4 Execution states

Use a stable, documented state model.

Suggested states:

- `queued`
- `running`
- `waiting_for_approval`
- `waiting_for_dependency`
- `cancelling`
- `cancelled`
- `completed`
- `failed`

Do not expose framework-specific internal state names as public execution states.

### 14.5 Execution event history

```http
GET /api/v1/executions/{execution_id}/events
```

This endpoint retrieves persisted execution events where authorized.

It must not require the user to have been continuously connected to the event stream.

## 15. Server-Sent Events

SSE is the initial mechanism for live execution updates.

Example:

```http
GET /api/v1/executions/{execution_id}/events
Accept: text/event-stream
```

### 15.1 Event format

```text
id: evt-1001
event: execution.status_changed
data: {"execution_id":"exec-123","status":"running"}

id: evt-1002
event: agent.started
data: {"execution_id":"exec-123","agent":"code-reviewer"}

id: evt-1003
event: tool.completed
data: {"execution_id":"exec-123","tool":"repository.read","status":"success"}
```

### 15.2 Event categories

- `execution.created`
- `execution.queued`
- `execution.started`
- `execution.status_changed`
- `agent.started`
- `agent.completed`
- `tool.started`
- `tool.completed`
- `approval.required`
- `approval.completed`
- `execution.completed`
- `execution.failed`
- `execution.cancelled`

### 15.3 SSE requirements

- Authenticate the connection.
- Authorize access to the execution.
- Scope events by tenant and execution.
- Use stable event identifiers.
- Support reconnection through `Last-Event-ID` where supported.
- Avoid exposing sensitive tool arguments or raw LLM content.
- Support heartbeats.
- Handle disconnects and reconnections.
- Apply connection limits and rate controls.

The stream should publish sanitized operational events, not unrestricted prompts, chain-of-thought or sensitive payloads.

### 15.4 Event durability

SSE is a delivery mechanism, not the source of truth.

Persist important execution events before publishing them.

A reconnecting client must be able to recover missed events through event history or replay.

## 16. Human Approval API

Approval is a security-sensitive operation.

Suggested endpoints:

```http
GET  /api/v1/approvals
GET  /api/v1/approvals/{approval_id}
POST /api/v1/approvals/{approval_id}/approve
POST /api/v1/approvals/{approval_id}/reject
```

### 16.1 Approval request

An approval resource should include:

- Approval ID.
- Tenant.
- Workflow ID.
- Execution ID.
- Requested operation.
- Target resource.
- Requesting agent.
- Initiating user where applicable.
- Operation details.
- Relevant artifact or evidence references.
- Expiration.
- Approval state.

### 16.2 Approval integrity

Approval must be bound to the exact operation being authorized.

For example, a pull-request approval should be associated with the exact repository, PR and commit SHA.

If the operation changes, the approval must be invalidated or re-evaluated.

### 16.3 Separation of duties

Where required, the requester must not approve their own operation.

The API must enforce this through authorization policy, not frontend logic.

## 17. API Security Standards

The API must follow the security architecture and authorization model.

### 17.1 Required controls

- OIDC authentication.
- RBAC and ABAC.
- Tenant isolation.
- Input validation.
- Output filtering.
- Rate limiting.
- Request size limits.
- Secure error handling.
- Audit logging.
- CORS restrictions.
- TLS.
- Idempotency for retryable operations.
- Abuse detection.
- API inventory and version control.

### 17.2 Sensitive operations

Examples:

- Publishing agent versions.
- Changing policy.
- Modifying guardrails.
- Exporting restricted data.
- Changing connector credentials.
- Approving privileged operations.
- Deleting important resources.
- Modifying tenant security settings.

These operations may require stronger authorization, reauthentication, explicit approval or additional audit controls.

### 17.3 Request size and execution limits

Define limits for:

- JSON payload size.
- File upload size.
- Request duration.
- Concurrent requests.
- SSE connections.
- Pagination size.
- Export size.
- Execution submission rate.

Do not use HTTP request timeouts as the primary mechanism for controlling long-running agent executions.

### 17.4 CORS and browser security

- Allow only approved frontend origins.
- Avoid wildcard origins with credentialed requests.
- Configure secure cookies where used.
- Protect cookie-authenticated state-changing requests against CSRF.
- Apply an appropriate Content Security Policy.
- Never expose secrets in browser storage or frontend configuration.

### 17.5 File upload APIs

File upload endpoints must validate:

- File size.
- Allowed file types.
- Actual file content.
- File name.
- Malware scanning where appropriate.
- Tenant ownership.
- Data classification.
- Storage destination.

Uploaded files must be treated as untrusted content.

## 18. Webhooks

Webhooks allow the platform to notify external systems about important events.

Suggested endpoint:

```http
POST /api/v1/webhooks/subscriptions
```

Potential event subscriptions:

- Execution completed.
- Execution failed.
- Approval required.
- Agent published.
- Evaluation completed.
- Budget threshold reached.

### 18.1 Webhook security

- Sign outgoing webhook payloads.
- Include timestamp and event ID.
- Support signature verification.
- Prevent replay attacks.
- Use bounded retries.
- Deduplicate events.
- Apply destination restrictions.
- Record delivery attempts.

### 18.2 Incoming webhooks

Incoming webhooks must:

- Validate signatures.
- Validate source identity.
- Enforce replay protection.
- Deduplicate delivery.
- Validate payload schemas.
- Apply rate limits.
- Avoid trusting payload tenant identifiers.

## 19. Rate Limiting and Quotas

Rate limiting must be applied at multiple levels.

| Scope | Example |
|---|---|
| User | Requests per minute |
| Tenant | API requests and execution submissions |
| Client application | API consumption |
| Endpoint | Sensitive or expensive operations |
| Integration | External API request rate |
| SSE | Concurrent event connections |
| Export | Data export volume |
| Execution | Concurrent workflows and resource consumption |

Return HTTP 429 when the caller exceeds applicable limits.

Where appropriate, include:

```http
Retry-After: 30
```

Rate limiting must complement, not replace, execution budgets and FinOps controls.

## 20. API Observability and Audit

Every API request should be correlated with:

- Request ID.
- Trace ID.
- Tenant ID.
- Authenticated actor.
- Client application.
- Endpoint.
- HTTP method.
- Status code.
- Duration.

Sensitive operations must generate audit records.

Avoid logging:

- Access tokens.
- Passwords.
- API keys.
- Secret values.
- Unredacted sensitive payloads.
- Unnecessary personal data.

API telemetry and business audit events must remain logically distinct.

## 21. API Documentation and Contract Management

Use OpenAPI as the API contract format.

FastAPI can generate OpenAPI documentation from route definitions and Pydantic schemas.

### Requirements

- Document all public endpoints.
- Document authentication requirements.
- Document authorization expectations.
- Document request and response schemas.
- Document status codes.
- Document pagination.
- Document error codes.
- Document rate limits.
- Document asynchronous behavior.
- Document event contracts.
- Version API specifications.

### Contract validation

Introduce:

- OpenAPI linting.
- Schema validation.
- Contract tests.
- Backward compatibility checks.
- Generated client validation where appropriate.

Do not treat automatically generated API documentation as a substitute for architectural API governance.

## 22. Recommended Backend Structure

```text
backend/src/agent_harness/
├── api/
│   ├── v1/
│   │   ├── agents.py
│   │   ├── workflows.py
│   │   ├── executions.py
│   │   ├── approvals.py
│   │   ├── integrations.py
│   │   ├── policies.py
│   │   ├── traces.py
│   │   ├── evaluations.py
│   │   ├── costs.py
│   │   └── data_assets.py
│   ├── dependencies/
│   │   ├── authentication.py
│   │   ├── authorization.py
│   │   ├── tenant_context.py
│   │   └── request_context.py
│   ├── middleware/
│   │   ├── correlation.py
│   │   ├── error_handling.py
│   │   └── request_logging.py
│   ├── schemas/
│   │   ├── common.py
│   │   ├── pagination.py
│   │   ├── errors.py
│   │   └── events.py
│   └── main.py
├── application/
├── domain/
└── infrastructure/
```

API routes should remain thin.

They should:

1. Validate the request.
2. Establish trusted request context.
3. Enforce authorization.
4. Invoke application services.
5. Map results to API response schemas.

Business logic must not accumulate inside route handlers.

## 23. API Testing Strategy

### 23.1 Unit tests

Test:

- Request validation.
- Response serialization.
- Error mapping.
- Pagination.
- Idempotency.
- State transitions.

### 23.2 Integration tests

Test:

- Authentication.
- Authorization.
- Tenant isolation.
- Database transactions.
- Broker submission.
- Execution retrieval.
- Approval flows.
- SSE event delivery.
- Webhook processing.

### 23.3 Security tests

Test:

- Unauthorized access.
- Cross-tenant access.
- Privilege escalation.
- Token validation failures.
- Replay attacks.
- Rate-limit bypass.
- Mass assignment.
- Injection.
- SSRF through URL or connector-related fields.
- Sensitive data disclosure.
- Unsafe file uploads.

### 23.4 Contract tests

Verify:

- OpenAPI consistency.
- Schema compatibility.
- Required response fields.
- Error contract stability.
- API version compatibility.

### 23.5 End-to-end tests

Validate critical user journeys:

- Create and publish an agent.
- Create a workflow.
- Submit an execution.
- Monitor execution events.
- Approve a pending operation.
- Cancel an execution.
- Retrieve execution artifacts.
- Inspect execution traces.

## 24. API Requirements

| ID | Requirement | Priority |
|---|---|---|
| API-001 | The platform must expose versioned public APIs. | Must |
| API-002 | Public APIs must remain independent of agent frameworks. | Must |
| API-003 | Protected endpoints must require authentication. | Must |
| API-004 | Protected operations must enforce authorization. | Must |
| API-005 | Tenant context must originate from trusted identity context. | Must |
| API-006 | APIs must use consistent request and response contracts. | Must |
| API-007 | APIs must validate request payloads. | Must |
| API-008 | APIs must use consistent error structures. | Must |
| API-009 | Long-running executions must be asynchronous. | Must |
| API-010 | Execution submission must return a durable execution reference. | Must |
| API-011 | Execution status must be independently retrievable. | Must |
| API-012 | Execution cancellation must be supported. | Must |
| API-013 | The platform must support live execution events. | Must |
| API-014 | Important execution events must be recoverable after disconnection. | Must |
| API-015 | Sensitive operations must generate audit events. | Must |
| API-016 | Retryable operations must support idempotency where appropriate. | Must |
| API-017 | Collection endpoints must support pagination. | Must |
| API-018 | APIs must enforce rate and request-size limits. | Must |
| API-019 | API documentation must be generated and maintained through OpenAPI. | Must |
| API-020 | API contracts must have automated tests. | Must |
| API-021 | The platform must support secure webhook delivery. | Should |
| API-022 | The platform must support backward-compatible API evolution. | Must |
| API-023 | APIs must correlate requests with traces and audit records. | Must |
| API-024 | File uploads must enforce content and security validation. | Must |
| API-025 | API errors must not disclose internal secrets or infrastructure details. | Must |

## 25. Implementation Roadmap

### Phase 1 — API foundations

- Establish FastAPI application structure.
- Define `/api/v1`.
- Configure OIDC integration.
- Implement request context.
- Implement tenant context.
- Establish common response and error schemas.
- Generate OpenAPI documentation.

### Phase 2 — Core platform APIs

- Agent management.
- Workflow management.
- Execution submission.
- Execution status.
- Execution cancellation.
- Approval management.

### Phase 3 — Asynchronous communication

- Message broker integration.
- Durable execution events.
- SSE event streaming.
- Event replay and reconnection.
- Idempotency support.

### Phase 4 — Governance APIs

- Policies and guardrails.
- Audit and traces.
- Evaluation.
- FinOps.
- Data governance.

### Phase 5 — Enterprise API capabilities

- Webhooks.
- External client authentication.
- API quotas.
- Advanced rate limiting.
- Contract compatibility automation.
- API usage reporting.

## 26. Definition of Done

The API architecture is considered implemented when:

- Public APIs follow a versioned contract.
- FastAPI routes remain separate from business logic.
- OIDC authentication is integrated.
- Authorization and tenant isolation are enforced.
- Execution APIs support asynchronous submission.
- Execution status is durable and retrievable.
- Cancellation is supported.
- SSE events support reconnection and recovery.
- Sensitive operations are audited.
- Idempotency protects retryable operations.
- Pagination and filtering are standardized.
- Errors follow a consistent contract.
- OpenAPI documentation is available.
- API contract and security tests pass.

## 27. Open Decisions

1. Will an API Gateway be deployed as a separate component or handled by ingress initially?
2. Which OIDC identity provider will be used?
3. Which API error standard will be adopted?
4. What is the idempotency key retention period?
5. Which SSE event persistence strategy will be used?
6. Will external customers receive separate API client credentials?
7. Which API endpoints require stronger authentication?
8. What are the default rate limits and quotas?
9. Will webhook delivery use the same broker infrastructure?
10. Which API compatibility tooling will be adopted?
11. What are the requirements for public API documentation?
12. Will API versioning eventually include a formal deprecation policy?

## 28. Final Architecture Recommendation

Adopt REST as the primary platform API and SSE for real-time execution updates.

Keep the public API independent from agent frameworks and internal worker implementations.

Prioritize:

1. Secure authentication and authorization.
2. Trusted tenant context.
3. Asynchronous execution APIs.
4. Durable execution status and events.
5. Idempotency and safe retries.
6. Human approval APIs.
7. Consistent contracts and OpenAPI documentation.
8. API observability and auditability.

**The central principle is: the API is the governed contract between platform consumers and the Agent Harness, not a direct exposure of its internal execution machinery.**
