# Agent Harness Frontend API Integration & Backend Contract Implementation

**Document ID:** DOC-122  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / API Integration

---

# 1. Purpose

This document defines how the Agent Harness frontend communicates with backend services.

The objective is to establish a reusable, secure, typed, and observable API integration foundation.

It covers:

- API client architecture.
- OpenAPI contract management.
- TypeScript type generation.
- Authentication and session propagation.
- Tenant and environment context.
- Request correlation.
- Error normalization.
- Pagination and filtering.
- Idempotency.
- Optimistic concurrency.
- Request cancellation.
- File upload and download.
- Server-Sent Events.
- API versioning.
- Testing and mocking.
- Backend/frontend contract governance.

All frontend feature modules must use the shared API integration foundation.

# 2. Architectural Principles

1. Frontend modules must not implement independent HTTP clients.
2. Backend APIs are the authoritative source of business rules.
3. API contracts must be explicit and versioned.
4. TypeScript API types should be generated from OpenAPI.
5. Authentication must use the established OIDC/session architecture.
6. Tenant identity must be derived from trusted authentication context.
7. Environment selection must be validated by backend authorization.
8. Sensitive operations must support idempotency where appropriate.
9. Concurrent updates must be protected against lost updates.
10. API errors must follow a standardized contract.
11. Long-running executions must use asynchronous APIs.
12. Real-time events must support reconnection and reconciliation.
13. The frontend must not communicate directly with internal infrastructure.
14. API integration must preserve observability and audit correlation.

# 3. High-Level Architecture

```mermaid
flowchart TD
    A[React Feature Module] --> B[Feature API Adapter]
    B --> C[Shared API Client]
    C --> D[Request Middleware]
    D --> E[Authentication and Context]
    E --> F[HTTP Transport]
    F --> G[API Gateway / BFF]
    G --> H[FastAPI Control Plane]
    H --> I[Application Services]
    I --> J[Domain Services]

    C --> K[Error Normalizer]
    C --> L[Response Handling]
    C --> M[Request Telemetry]

    N[OpenAPI Specification] --> O[Type Generation]
    O --> P[Shared API Types]
    P --> B
```

## 3.1 Responsibilities

**Feature API Adapter**

Provides domain-specific methods, such as:

- `listAgents()`
- `getAgent()`
- `createAgent()`
- `submitExecution()`
- `getExecution()`

**Shared API Client**

Responsible for:

- Request execution.
- Authentication/session propagation.
- Headers.
- Serialization.
- Response handling.
- Error normalization.
- Cancellation.
- Correlation.

**Backend API**

Responsible for:

- Authentication validation.
- Authorization.
- Tenant isolation.
- Input validation.
- Business rules.
- Persistence.
- Audit.
- Execution orchestration.

# 4. Frontend API Module Structure

```text
frontend/src/
├── lib/
│   └── api/
│       ├── client.ts
│       ├── config.ts
│       ├── errors.ts
│       ├── headers.ts
│       ├── request-context.ts
│       ├── pagination.ts
│       ├── idempotency.ts
│       ├── concurrency.ts
│       ├── serialization.ts
│       ├── telemetry.ts
│       └── index.ts
├── generated/
│   └── api/
│       └── types.ts
├── features/
│   ├── agents/
│   │   └── api/
│   ├── workflows/
│   │   └── api/
│   ├── executions/
│   │   └── api/
│   └── approvals/
│       └── api/
└── types/
    └── api-common.ts
```

Generated files must not be manually edited.

# 5. OpenAPI Contract Management

The backend FastAPI application must publish an OpenAPI specification.

The frontend should consume the specification to generate TypeScript types.

## 5.1 Contract requirements

The OpenAPI specification must define:

- Paths.
- HTTP methods.
- Request schemas.
- Response schemas.
- Error responses.
- Authentication requirements.
- Pagination parameters.
- Query filters.
- Resource identifiers.
- Concurrency headers.
- Idempotency behavior.
- API versioning.

## 5.2 Type generation

Recommended approach:

Use `openapi-typescript` to generate TypeScript definitions.

Example command:

```bash
cd frontend

npx openapi-typescript \
  ../backend/openapi.json \
  -o src/generated/api/types.ts
```

The exact OpenAPI source path should be established by the repository build process.

Generated types must be reproducible in CI.

## 5.3 Contract validation

CI should verify:

1. Backend OpenAPI generation succeeds.
2. Generated TypeScript types are up to date.
3. Breaking API changes are identified.
4. Frontend compilation succeeds.
5. API contract tests pass.

# 6. Shared API Client

Implement one shared API client.

Responsibilities:

- Base URL management.
- Request headers.
- Authentication/session handling.
- JSON serialization.
- Response parsing.
- Error normalization.
- Request cancellation.
- Correlation IDs.
- Telemetry.

## 6.1 API configuration

Environment configuration:

```env
VITE_API_BASE_URL=/api/v1
VITE_API_TIMEOUT_MS=30000
VITE_APP_ENV=development
```

Do not place secrets in Vite environment variables.

Any `VITE_` variable is exposed to browser code.

For production, prefer a same-origin API/BFF deployment where practical.

## 6.2 Client implementation example

```typescript
// src/lib/api/client.ts

export interface ApiRequestOptions
  extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
}

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
  ) {}

  async request<T>(
    path: string,
    options: ApiRequestOptions = {},
  ): Promise<T> {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? 30_000,
    );

    try {
      const response = await fetch(
        `${this.baseUrl}${path}`,
        {
          ...options,
          credentials: "include",
          signal: options.signal ?? controller.signal,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...options.headers,
          },
          body:
            options.body === undefined
              ? undefined
              : JSON.stringify(options.body),
        },
      );

      if (!response.ok) {
        throw await normalizeApiError(response);
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } finally {
      clearTimeout(timeout);
    }
  }
}
```

This is an illustrative foundation, not a complete production implementation.

Before production, the client must correctly handle:

- Caller cancellation combined with timeout cancellation.
- Non-JSON response bodies.
- Request IDs.
- CSRF protection when cookie authentication is used.
- Standardized errors.
- Response schema validation where required.
- Retry restrictions.
- Streaming and file responses.

The final implementation should use a tested timeout and cancellation strategy rather than allowing a timeout to overwrite caller cancellation behavior.

# 7. Authentication and Session Propagation

Authentication follows DOC-107.

## 7.1 Preferred approach

Where practical:

- OIDC Authorization Code Flow with PKCE.
- Backend-for-Frontend (BFF).
- Secure, HttpOnly, SameSite cookies.
- CSRF protection for state-changing requests.

The browser should not store long-lived access or refresh tokens in local storage.

## 7.2 Request authentication

The API client must:

- Include session cookies when required.
- Handle unauthorized responses.
- Trigger controlled session recovery.
- Prevent duplicate refresh attempts.
- Redirect to authentication when the session is invalid.

Do not automatically retry sensitive operations after an authentication failure unless the backend provides a safe recovery mechanism.

## 7.3 Logout

Logout must:

- Invalidate the backend session.
- Clear local user context.
- Clear tenant-specific query caches.
- Close SSE connections.
- Clear sensitive UI state.
- Navigate to the login page.

# 8. Tenant and Environment Context

The active tenant and environment are part of application context.

## 8.1 Tenant context

Tenant identity must be derived from authenticated session context or an explicitly authorized tenant-switch operation.

The frontend must never treat an arbitrary tenant ID as proof of authorization.

Where an API requires a tenant header or route parameter, the backend must independently validate the user's access to that tenant.

## 8.2 Environment context

The environment selector may identify:

- Development.
- Test.
- Staging.
- Production.

The backend must verify the user's environment permissions.

## 8.3 Context switching

When tenant or environment changes:

1. Cancel obsolete requests.
2. Close previous event subscriptions.
3. Invalidate affected queries.
4. Clear tenant-specific caches.
5. Refresh the authenticated context.
6. Revalidate current route access.
7. Load the new context.

Never display data from a previously selected tenant after context switching.

# 9. Request Correlation and Traceability

Every API request should carry a correlation identifier.

Recommended headers:

```http
X-Request-ID: <request-id>
traceparent: <w3c-trace-context>
```

The backend should return the request or correlation identifier in responses.

The frontend should use these identifiers when displaying technical errors and support diagnostics.

Do not accept a client-provided correlation ID as a security identity.

Correlation identifiers support tracing, not authorization.

# 10. Standard API Error Contract

Use RFC 9457 Problem Details as the common error format.

Example:

```json
{
  "type": "https://example.com/problems/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "The submitted configuration is invalid.",
  "instance": "/api/v1/agents",
  "code": "AGENT_VALIDATION_FAILED",
  "request_id": "req-12345",
  "errors": [
    {
      "field": "model_profile",
      "message": "The selected model profile is unavailable."
    }
  ]
}
```

## 10.1 Error categories

| HTTP status | Meaning | Frontend behavior |
|---|---|---|
| 400 | Invalid request | Display validation or request error |
| 401 | Unauthenticated | Start session recovery |
| 403 | Forbidden | Display access denied |
| 404 | Resource not found | Display not found |
| 409 | Conflict | Display state conflict |
| 412 | Precondition failed | Reload and reconcile |
| 422 | Validation error | Display field-level feedback |
| 429 | Rate limited | Respect Retry-After |
| 500 | Internal error | Display safe error |
| 502/503 | Service unavailable | Display temporary unavailability |
| 504 | Gateway timeout | Reconcile operation status when applicable |

Never expose stack traces, secrets, internal hostnames, or database details.

# 11. Pagination, Filtering and Sorting

All large resource collections should support server-side pagination.

Recommended request:

```http
GET /api/v1/agents?page=1&page_size=20&sort=name&order=asc
```

Recommended response:

```json
{
  "items": [],
  "page": 1,
  "page_size": 20,
  "total_items": 0,
  "total_pages": 0
}
```

For large or frequently changing collections, cursor pagination may be preferable.

The API contract must explicitly identify the pagination strategy.

Filtering and sorting must be validated by the backend.

# 12. Idempotency

Sensitive mutation requests should support idempotency.

Examples:

- Execution submission.
- Tenant creation.
- Release promotion.
- Payment or billing-related actions if introduced.
- External integration operations.
- Administrative operational commands.

Example:

```http
POST /api/v1/executions
Idempotency-Key: <unique-key>
```

The frontend must reuse the same key when retrying the same logical operation.

It must generate a new key for a new logical operation.

The backend must persist idempotency outcomes and reject conflicting reuse.

A timeout does not prove that an operation failed.

For execution submission, the frontend must reconcile the submission outcome before creating another execution.

# 13. Optimistic Concurrency

Resources that support concurrent editing must expose a version or ETag.

Example:

```http
GET /api/v1/agents/agent-123
```

Response:

```http
ETag: "version-12"
```

Update:

```http
PATCH /api/v1/agents/agent-123
If-Match: "version-12"
```

If the resource has changed, the backend returns:

```http
412 Precondition Failed
```

The frontend must:

1. Preserve unsaved user input.
2. Load the latest version.
3. Display the conflict.
4. Allow the user to review differences.
5. Require an explicit resolution.

Do not silently overwrite another user's changes.

# 14. Request Cancellation and Timeouts

Use `AbortController` for:

- Route changes.
- Search requests.
- Tenant switching.
- Component unmounting.
- Explicit user cancellation where applicable.

Define timeouts according to operation type.

| Operation | Suggested client timeout |
|---|---|
| Simple read | 15 seconds |
| Standard mutation | 30 seconds |
| Complex validation | 60 seconds |
| Execution submission | 30 seconds |
| File upload | Configurable |
| Long-running execution | No long-lived HTTP wait |

These values are initial defaults and must be tuned.

Long-running executions must use asynchronous execution APIs.

The frontend must poll or subscribe to status rather than holding a request open until the workflow finishes.

# 15. Real-Time API Integration

Use Server-Sent Events initially for execution and operational status updates.

Example:

```http
GET /api/v1/executions/{execution_id}/events
```

The event stream should support:

- Execution started.
- Agent started.
- LLM call completed.
- Tool call completed.
- Approval required.
- Execution progress.
- Execution failed.
- Execution completed.

## 15.1 Event contract

Each event should contain:

- Event ID.
- Execution ID.
- Event type.
- Timestamp.
- Sequence number.
- Correlation ID.
- Sanitized payload.

## 15.2 Reconnection

The frontend must:

- Reconnect after disconnection.
- Use the last known event ID where supported.
- Detect sequence gaps.
- Reconcile missing events.
- Retrieve authoritative execution state.
- Avoid duplicate timeline entries.

SSE events are notifications, not the authoritative execution record.

## 15.3 Authentication

Native EventSource does not support arbitrary authorization headers.

Prefer secure same-origin cookies or an authenticated fetch-based streaming implementation.

Never put access tokens in event-stream URLs.

# 16. File Upload and Download

File operations must use dedicated API methods.

## 16.1 Upload

The upload process should support:

- File size validation.
- Allowed file type validation.
- Upload progress.
- Cancellation.
- Quarantine status.
- Backend validation result.
- Error recovery.

The frontend must not treat a successful upload as proof that the artifact is safe to access.

## 16.2 Download

Downloads must require authorization.

Use short-lived signed URLs when appropriate.

Do not store signed URLs permanently.

# 17. API Client Testing

## Unit tests

- Request construction.
- Header propagation.
- Error normalization.
- Timeout behavior.
- Request cancellation.
- Idempotency key handling.
- ETag handling.
- Response parsing.

## Integration tests

- Authentication.
- Tenant context.
- Pagination.
- Validation errors.
- Conflict handling.
- Rate limiting.
- Session expiry.
- SSE reconnection.

## Contract tests

- OpenAPI schema validation.
- Generated type consistency.
- Request and response compatibility.
- Error contract compatibility.
- API version compatibility.

## End-to-end tests

1. Authenticate.
2. Load a resource collection.
3. Filter and paginate.
4. Create a resource.
5. Edit a resource.
6. Trigger a concurrent edit conflict.
7. Submit an execution.
8. Simulate an uncertain submission outcome.
9. Reconcile execution state.
10. Receive real-time updates.
11. Handle session expiry.

# 18. Backend Contract Governance

Frontend and backend teams must share ownership of API contracts.

Every API change must identify:

- Business purpose.
- Request schema changes.
- Response schema changes.
- Authorization implications.
- Tenant isolation implications.
- Idempotency implications.
- Compatibility implications.
- Testing requirements.

Breaking changes require an explicit versioning and migration strategy.

Avoid silently changing the meaning of existing fields.

# 19. Frontend Requirements

| ID | Requirement |
|---|---|
| API-FE-001 | Provide a shared API client |
| API-FE-002 | Use OpenAPI-generated types |
| API-FE-003 | Centralize API configuration |
| API-FE-004 | Propagate authenticated sessions securely |
| API-FE-005 | Support tenant context |
| API-FE-006 | Support environment context |
| API-FE-007 | Provide request correlation |
| API-FE-008 | Normalize API errors |
| API-FE-009 | Support standard pagination |
| API-FE-010 | Support filtering and sorting |
| API-FE-011 | Support idempotent mutation workflows |
| API-FE-012 | Support optimistic concurrency |
| API-FE-013 | Support request cancellation |
| API-FE-014 | Support configurable timeouts |
| API-FE-015 | Support SSE subscriptions |
| API-FE-016 | Support event reconciliation |
| API-FE-017 | Support file upload |
| API-FE-018 | Support authorized downloads |
| API-FE-019 | Support API contract testing |
| API-FE-020 | Support API telemetry |
| API-FE-021 | Prevent tenant-context cache leakage |
| API-FE-022 | Support safe unknown-outcome recovery |
| API-FE-023 | Support API version compatibility |
| API-FE-024 | Prevent sensitive data exposure |
| API-FE-025 | Provide consistent feature API adapters |

# 20. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| API-FE-01 | OpenAPI | Backend contract baseline |
| API-FE-02 | Type Generation | Generated TypeScript types |
| API-FE-03 | Shared Client | HTTP client foundation |
| API-FE-04 | Authentication | Session integration |
| API-FE-05 | Context | Tenant and environment propagation |
| API-FE-06 | Errors | Standard error normalization |
| API-FE-07 | Pagination | Shared collection handling |
| API-FE-08 | Idempotency | Safe mutation handling |
| API-FE-09 | Concurrency | ETag/version handling |
| API-FE-10 | Real-time | SSE and reconciliation |
| API-FE-11 | Files | Upload and download |
| API-FE-12 | Telemetry | Request correlation |
| API-FE-13 | Testing | Contract and integration tests |
| API-FE-14 | Documentation | API integration standards |

# 21. Definition of Done

The API integration foundation is complete when:

- Shared API client is implemented.
- OpenAPI types are generated.
- Authentication propagation is implemented.
- Tenant and environment context are supported.
- Request correlation is available.
- Error normalization is implemented.
- Pagination is standardized.
- Idempotency is supported for applicable mutations.
- Optimistic concurrency is supported.
- Cancellation and timeout handling are tested.
- SSE reconnect and reconciliation are implemented.
- File operations are supported.
- Contract tests pass.
- No feature module introduces an independent API client without an approved exception.

# 22. Architecture Decisions

1. **ADR-API-FE-01:** Use a shared API client.
2. **ADR-API-FE-02:** Generate TypeScript types from OpenAPI.
3. **ADR-API-FE-03:** Prefer same-origin BFF and secure cookie authentication where practical.
4. **ADR-API-FE-04:** Use RFC 9457 Problem Details for API errors.
5. **ADR-API-FE-05:** Use ETags or explicit versions for concurrency.
6. **ADR-API-FE-06:** Use idempotency keys for sensitive mutations.
7. **ADR-API-FE-07:** Use SSE initially for execution updates.
8. **ADR-API-FE-08:** Reconcile unknown outcomes before retrying operations.

# 23. Final Architecture Decision

Agent Harness will use a centralized, typed API integration foundation.

All frontend feature modules will communicate with backend services through shared API infrastructure and domain-specific API adapters.

OpenAPI will serve as the contract source for TypeScript type generation and API compatibility validation.

Authentication, tenant isolation, idempotency, concurrency, error handling, and real-time reconciliation will be implemented as shared capabilities.

**The API integration layer is a platform boundary: it must make frontend/backend communication consistent without weakening backend security or execution guarantees.**
