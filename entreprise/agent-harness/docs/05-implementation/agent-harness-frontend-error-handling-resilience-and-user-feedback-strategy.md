# Agent Harness Frontend Error Handling, Resilience & User Feedback Strategy

**Document ID:** DOC-108  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Reliability

---

# 1. Purpose

This document defines the frontend error-handling and resilience architecture for Agent Harness.

It covers:

- Centralized error handling.
- API and network failures.
- Authentication and authorization errors.
- Backend service unavailability.
- Request timeouts.
- Long-running execution failures.
- Real-time event disconnections.
- Retry and recovery behavior.
- Partial data availability.
- User notifications.
- Error boundaries.
- Form validation.
- Optimistic updates.
- Observability and diagnostics.
- Testing and implementation standards.

The objective is to provide a reliable user experience without hiding failures, creating inconsistent application state, or triggering unsafe duplicate operations.

# 2. Design Principles

The frontend must follow these principles:

1. Errors must be handled consistently across features.
2. Users must receive actionable feedback.
3. Technical details must not leak into user-facing messages.
4. The application must distinguish temporary failures from permanent failures.
5. Retry behavior must respect operation idempotency.
6. Unknown operation outcomes must be reconciled before retrying.
7. Partial service outages must not unnecessarily disable unrelated functionality.
8. Long-running executions must remain independent of browser connectivity.
9. The backend remains the authoritative source of execution state.
10. Errors must be observable and traceable.
11. Sensitive information must never appear in error messages or logs.
12. Recovery actions must be explicit and safe.

# 3. Error Classification

The frontend must classify errors into standardized categories.

| Category | Examples | Default handling |
|---|---|---|
| Validation | Invalid form input | Display field errors |
| Authentication | Expired session | Reauthenticate |
| Authorization | Insufficient permission | Access denied |
| Not found | Missing resource | Display not found |
| Conflict | Version mismatch | Refresh and reconcile |
| Rate limit | HTTP 429 | Respect retry guidance |
| Network | Connection lost | Show connectivity state |
| Timeout | Request exceeded deadline | Reconcile outcome |
| Server | HTTP 5xx | Display recoverable error |
| Dependency | LLM or integration unavailable | Show service-specific status |
| Business rule | Invalid workflow transition | Explain the restriction |
| Unknown | Unexpected failure | Safe generic error |

# 4. Standard Frontend Error Contract

The backend should expose a consistent error response based on RFC 9457 Problem Details.

Example:

```json
{
  "type": "https://example.com/problems/resource-conflict",
  "title": "Resource conflict",
  "status": 409,
  "detail": "The resource has been modified.",
  "instance": "/api/v1/agents/123",
  "code": "RESOURCE_VERSION_CONFLICT",
  "correlation_id": "corr-123",
  "retryable": false
}
```

The frontend must parse known fields and map them to application errors.

Recommended frontend type:

```typescript
interface ApiError {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  correlationId?: string;
  retryable?: boolean;
}
```

Do not assume every backend error contains every optional field.

# 5. Centralized Error Architecture

Error handling must be centralized rather than independently implemented in each feature.

Recommended structure:

```text
frontend/src/
├── lib/
│   ├── api/
│   │   ├── api-client.ts
│   │   ├── api-error.ts
│   │   ├── error-parser.ts
│   │   └── retry-policy.ts
│   ├── errors/
│   │   ├── error-codes.ts
│   │   ├── error-mapper.ts
│   │   ├── error-reporter.ts
│   │   └── user-messages.ts
│   └── resilience/
│       ├── connectivity-monitor.ts
│       ├── request-coordinator.ts
│       └── recovery-manager.ts
├── components/
│   └── feedback/
│       ├── error-boundary.tsx
│       ├── error-state.tsx
│       ├── empty-state.tsx
│       ├── loading-state.tsx
│       ├── offline-banner.tsx
│       └── retry-button.tsx
```

Responsibilities:

- API client: request and response handling.
- Error parser: normalize backend errors.
- Error mapper: translate errors into application categories.
- Error reporter: capture diagnostic information.
- Retry policy: determine whether an operation can safely be retried.
- Recovery manager: coordinate reconciliation and recovery.
- UI feedback components: present consistent messages.

# 6. API Error Handling

All API calls must use the centralized API client.

The client must:

- Apply authentication.
- Apply tenant context according to the backend contract.
- Parse successful responses.
- Normalize errors.
- Handle session expiration.
- Attach correlation information.
- Respect request cancellation.
- Apply safe retry policies.
- Avoid exposing internal implementation details.

Example:

```typescript
async function handleApiError(
  response: Response
): Promise<ApiError> {
  const body = await response
    .json()
    .catch(() => ({}));

  return {
    status: response.status,
    title: body.title,
    detail: body.detail,
    code: body.code,
    correlationId: body.correlation_id,
    retryable: body.retryable,
  };
}
```

The parser must also handle non-JSON responses and empty response bodies.

# 7. Retry Strategy

Retries must be centralized and operation-aware.

## 7.1 Retryable operations

Potentially retryable operations include:

- GET requests.
- Read-only searches.
- Retrieval of execution status.
- Retrieval of trace information.
- Retrieval of artifact metadata.

Even read-only retries must be bounded.

## 7.2 Non-retryable operations by default

Do not automatically retry:

- Creating an execution.
- Publishing an agent.
- Activating a policy.
- Approving an operation.
- Rejecting an approval.
- Triggering an external integration action.
- Cancelling an execution.
- Deleting a resource.

These operations may be retried only when the backend contract provides safe idempotency semantics.

## 7.3 Retry algorithm

For eligible requests:

- Use bounded exponential backoff.
- Add jitter.
- Respect `Retry-After`.
- Stop after a defined retry budget.
- Cancel retries when the user navigates away or the operation is no longer relevant.

Example:

```typescript
function calculateRetryDelay(
  attempt: number
): number {
  const baseDelay = 500;
  const maximumDelay = 10_000;

  const exponentialDelay = Math.min(
    baseDelay * 2 ** attempt,
    maximumDelay
  );

  const jitter = Math.random() * 300;

  return exponentialDelay + jitter;
}
```

The example is illustrative. Production behavior must also enforce maximum attempts and total elapsed time.

# 8. Unknown Operation Outcomes

This is one of the most important frontend reliability requirements.

Consider the following scenario:

1. User submits an execution request.
2. Backend accepts and persists the execution.
3. Backend begins processing.
4. Network connection is lost.
5. Frontend receives no response.

The frontend cannot assume the execution failed.

The correct state is:

**Submission outcome unknown.**

Recommended recovery flow:

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend
    participant DB as Database

    U->>FE: Submit execution
    FE->>API: POST /executions
    API->>DB: Persist execution
    DB-->>API: Execution created
    API--xFE: Response lost
    FE->>FE: Mark outcome unknown
    FE->>API: Reconcile using idempotency key
    API->>DB: Find existing request
    DB-->>API: Existing execution
    API-->>FE: Existing execution ID and state
    FE-->>U: Display confirmed execution
```

Requirements:

- Generate and retain an idempotency key for the submission attempt.
- Use the same key when reconciling or safely retrying.
- Prefer a backend endpoint that can retrieve the result associated with the idempotency key.
- Do not generate a new key merely because the response was lost.
- Do not submit a second execution until the first outcome is resolved or the user explicitly chooses an independent new operation.

# 9. Error Boundaries

Use React Error Boundaries to isolate unexpected rendering failures.

Recommended levels:

1. Application-level boundary.
2. Page-level boundary.
3. Complex feature-level boundary.

Example:

```tsx
<ErrorBoundary fallback={<ApplicationError />}>
  <App />
</ErrorBoundary>
```

A rendering failure in the trace explorer should not unnecessarily crash the entire application.

Error boundaries do not handle every asynchronous failure. API errors and event-handler errors must be handled explicitly.

# 10. Loading, Empty and Error States

Every data-driven screen must support distinct states.

| State | Meaning | UI |
|---|---|---|
| Initial loading | Data not loaded | Skeleton or spinner |
| Empty | No matching data | Empty state |
| Success | Data available | Normal content |
| Refreshing | Existing data being updated | Preserve data and indicate refresh |
| Partial | Some dependencies failed | Show available data and warnings |
| Error | Required data unavailable | Error state with recovery |
| Offline | Network unavailable | Connectivity banner |
| Unauthorized | Access unavailable | Access-denied state |

Do not show an empty state when a request failed.

An empty list and an unavailable service are different conditions.

# 11. Partial Failure and Graceful Degradation

Agent Harness depends on multiple services.

A failure in one service should not automatically make the entire frontend unusable.

Examples:

| Failure | Frontend behavior |
|---|---|
| LLM provider unavailable | Show provider status and execution impact |
| Integration unavailable | Show affected connector as degraded |
| Evaluation service unavailable | Preserve execution and monitoring access |
| FinOps unavailable | Show other operational screens |
| Trace backend unavailable | Show trace availability warning |
| Knowledge service unavailable | Disable affected retrieval functionality |
| SSE disconnected | Preserve current data and initiate recovery |
| Broker unavailable | Display execution submission restrictions from backend |
| PostgreSQL unavailable | Display platform service outage |

The frontend must use backend capability and health information rather than independently assuming which operations remain possible.

# 12. Real-Time Connection Resilience

SSE connections may disconnect because of:

- Network interruption.
- Backend restart.
- Proxy timeout.
- Session expiration.
- Tenant switching.
- Authorization changes.

The frontend must:

1. Detect disconnection.
2. Display connection status.
3. Attempt bounded reconnection.
4. Use the last received event ID where supported.
5. Detect event sequence gaps.
6. Reconcile state through authoritative APIs.
7. Avoid duplicating event effects.
8. Stop subscriptions after logout or tenant switching.

```mermaid
flowchart TD
    A[Receive SSE event] --> B[Validate event]
    B --> C{Sequence valid?}
    C -->|Yes| D[Update UI and cache]
    C -->|No| E[Detect event gap]
    E --> F[Fetch authoritative state]
    F --> G[Reconcile cache]
    D --> H{Connection active?}
    G --> H
    H -->|Yes| A
    H -->|No| I[Reconnect with backoff]
    I --> J[Resume or reload state]
    J --> A
```

The frontend must not treat SSE as the source of truth.

# 13. Long-Running Execution Resilience

An execution may continue when:

- The user closes the browser.
- The user refreshes the page.
- The network becomes unavailable.
- The frontend application crashes.

The frontend must never assume that browser disconnection cancels an execution.

When the user returns:

1. Reload the execution by ID.
2. Retrieve authoritative execution state.
3. Retrieve available event history.
4. Reconnect to the event stream.
5. Reconcile missing updates.
6. Display the current execution state.

Execution cancellation must be an explicit user action and must be confirmed by the backend.

# 14. Optimistic Updates

Optimistic updates may be used for low-risk UI operations.

Suitable examples:

- Updating local display preferences.
- Changing a non-sensitive filter.
- Reordering local dashboard widgets.

Avoid optimistic updates for:

- Execution creation.
- Execution cancellation.
- Human approvals.
- Policy activation.
- Agent publication.
- Integration permission changes.
- Tenant administration.
- Financial or billing operations.

For sensitive operations, display a pending state until the backend confirms the result.

# 15. Conflict Handling

When the backend returns HTTP 409:

- Preserve the user's work where possible.
- Retrieve the latest resource version.
- Display the conflict.
- Offer a comparison or reload.
- Avoid silently overwriting newer data.

For versioned resources, use ETags or equivalent version identifiers.

Example:

```text
Your agent definition has changed.

Your version: 1.4
Current version: 1.5

Reload the latest version before saving.
```

# 16. Connectivity Monitoring

Implement a centralized connectivity monitor.

It should distinguish:

- Browser network connectivity.
- API availability.
- Authentication availability.
- Individual platform dependency health.

Browser online/offline events are useful hints, not proof that the platform API is reachable.

The frontend should use lightweight health checks or request outcomes to determine application service availability.

# 17. User Feedback Standards

Use a consistent feedback taxonomy.

| Severity | UI element | Example |
|---|---|---|
| Information | Inline message | Execution is being processed |
| Success | Toast | Agent saved successfully |
| Warning | Banner | Event stream temporarily disconnected |
| Error | Error state or toast | Unable to load agents |
| Critical | Persistent alert | Platform access temporarily unavailable |

Messages must be:

- Clear.
- Actionable.
- Concise.
- Non-technical unless appropriate for an operator.
- Free from sensitive details.

Examples:

**Good:**

"Unable to load execution details. Your execution may still be running. Retry loading its status."

**Bad:**

"Internal server error: database connection pool exhausted."

Technical diagnostics belong in authorized operational views and backend telemetry.

# 18. Error Reporting and Correlation

Every relevant frontend failure should carry diagnostic context.

Capture where appropriate:

- Correlation ID.
- Request ID.
- Execution ID.
- Tenant identifier.
- Route or feature.
- Error category.
- HTTP status.
- Timestamp.
- Frontend application version.

Never capture:

- Access tokens.
- Refresh tokens.
- Session cookies.
- Passwords.
- API keys.
- Raw secrets.
- Unredacted sensitive prompts or tool arguments.

Frontend telemetry must follow tenant isolation, privacy, and retention requirements.

# 19. Accessibility

Error feedback must be accessible.

Requirements:

- Associate validation errors with their fields.
- Use accessible alert semantics for important errors.
- Ensure keyboard access to recovery actions.
- Avoid relying on color alone.
- Provide meaningful error descriptions.
- Manage focus after blocking errors.
- Avoid excessive announcements during repeated connection failures.

# 20. Frontend Requirements

| ID | Requirement |
|---|---|
| ERR-FE-001 | Centralize error normalization |
| ERR-FE-002 | Support standard backend error contracts |
| ERR-FE-003 | Classify errors by category |
| ERR-FE-004 | Provide consistent user-facing messages |
| ERR-FE-005 | Support bounded retry policies |
| ERR-FE-006 | Respect operation idempotency |
| ERR-FE-007 | Reconcile unknown operation outcomes |
| ERR-FE-008 | Implement React Error Boundaries |
| ERR-FE-009 | Support loading, empty and error states |
| ERR-FE-010 | Support partial failure states |
| ERR-FE-011 | Detect connectivity changes |
| ERR-FE-012 | Recover SSE connections |
| ERR-FE-013 | Reconcile event sequence gaps |
| ERR-FE-014 | Recover long-running execution views |
| ERR-FE-015 | Prevent unsafe optimistic updates |
| ERR-FE-016 | Handle resource conflicts |
| ERR-FE-017 | Support service degradation |
| ERR-FE-018 | Correlate frontend and backend diagnostics |
| ERR-FE-019 | Prevent sensitive data leakage |
| ERR-FE-020 | Meet accessibility requirements |

# 21. Testing Strategy

## Unit tests

- Error parser.
- Error mapper.
- Retry policy.
- Correlation ID propagation.
- Connectivity state.
- Recovery manager.

## Component tests

- Error boundary.
- Error state.
- Loading state.
- Offline banner.
- Retry button.
- Session-expired dialog.

## Integration tests

- API 401 handling.
- API 403 handling.
- API 409 handling.
- API 429 handling.
- API 5xx handling.
- Network interruption.
- SSE disconnection.
- SSE event gaps.
- Session expiration during an active screen.

## End-to-end tests

- Recover an execution after browser refresh.
- Recover an execution after network interruption.
- Handle an unknown execution submission outcome.
- Switch tenants during an active SSE connection.
- Recover from an API outage.
- Handle partial service degradation.

## Reliability tests

- Simulate delayed API responses.
- Simulate duplicate events.
- Simulate out-of-order events.
- Simulate lost responses after successful backend persistence.
- Simulate backend restarts.
- Simulate repeated dependency failures.

# 22. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| ERR-FE-01 | Error contract | Shared error types |
| ERR-FE-02 | API client | Centralized API error handling |
| ERR-FE-03 | Error mapper | Standard error classification |
| ERR-FE-04 | Retry policy | Safe retry mechanism |
| ERR-FE-05 | Recovery manager | Unknown outcome reconciliation |
| ERR-FE-06 | Error boundaries | Rendering failure isolation |
| ERR-FE-07 | Feedback components | Shared error and status components |
| ERR-FE-08 | Connectivity | Network and API monitoring |
| ERR-FE-09 | SSE resilience | Reconnection and reconciliation |
| ERR-FE-10 | Execution recovery | Long-running execution restoration |
| ERR-FE-11 | Conflict handling | Version conflict UX |
| ERR-FE-12 | Telemetry | Frontend diagnostics |
| ERR-FE-13 | Accessibility | Accessible error feedback |
| ERR-FE-14 | Reliability testing | Automated failure scenarios |

# 23. Definition of Done

The implementation is complete when:

- Error handling is centralized.
- API errors are normalized.
- User-facing messages are consistent.
- Retry policies are bounded and operation-aware.
- Unknown operation outcomes are reconciled.
- Error boundaries isolate rendering failures.
- Loading, empty, partial, and error states are implemented.
- Connectivity changes are detected.
- SSE reconnection and reconciliation work.
- Long-running executions can be recovered after browser interruption.
- Sensitive actions do not use unsafe optimistic updates.
- Resource conflicts are handled safely.
- Frontend diagnostics are correlated with backend telemetry.
- Sensitive data is excluded from frontend error reporting.
- Accessibility requirements are verified.

# 24. Architecture Decisions to Confirm

1. **ADR-ERR-01:** Standard frontend error contract and backend error mapping.
2. **ADR-ERR-02:** Retry policy and operation idempotency.
3. **ADR-ERR-03:** Execution submission reconciliation mechanism.
4. **ADR-ERR-04:** SSE reconnection and event replay strategy.
5. **ADR-ERR-05:** Frontend error reporting platform.
6. **ADR-ERR-06:** Service health and degradation API.

# 25. Final Architecture Decision

Agent Harness will implement centralized frontend error handling, bounded retries, explicit recovery workflows, and consistent user feedback.

The frontend will distinguish between confirmed failure, temporary unavailability, partial degradation, and unknown operation outcomes.

Long-running executions will remain independent of browser connectivity. The frontend will recover their state through authoritative backend APIs and event reconciliation.

Sensitive operations will never be automatically repeated unless the backend provides verified idempotency guarantees.

**The frontend must never convert uncertainty into a false success or failure state.**
