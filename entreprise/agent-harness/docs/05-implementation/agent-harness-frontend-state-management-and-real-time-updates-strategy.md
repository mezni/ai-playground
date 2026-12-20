# Agent Harness Frontend State Management & Real-Time Updates Strategy

**Document ID:** DOC-106  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering

---

# 1. Purpose

This document defines the frontend state management and real-time communication architecture for Agent Harness.

It establishes:

- Frontend state categories.
- State ownership.
- TanStack Query architecture.
- Zustand usage.
- URL state management.
- Authentication and tenant context.
- API synchronization.
- Server-Sent Events architecture.
- Execution event processing.
- Connection lifecycle.
- Reconnection and recovery.
- Cache invalidation.
- Optimistic updates.
- Error handling.
- Multi-tab behavior.
- Performance considerations.
- Security requirements.
- Testing strategy.

The objective is to ensure that the frontend presents consistent, accurate, and secure information even when executions are distributed across multiple backend services and workers.

# 2. Architecture Principles

The frontend must follow these principles:

1. The backend is the source of truth for business state.
2. Server state and local UI state must remain separate.
3. TanStack Query manages server state.
4. Zustand manages shared local UI state.
5. URL parameters represent shareable navigation state.
6. Real-time events improve responsiveness but do not replace authoritative API reads.
7. Every event must be correlated with a tenant and resource.
8. Duplicate events must be handled safely.
9. Reconnection must recover missed information.
10. Authorization must be enforced independently by the backend.
11. Tenant switching must isolate cached and live data.
12. Long-running executions must not depend on a continuously open browser connection.

# 3. Frontend State Categories

The frontend has five main categories of state.

| State category | Examples | Owner |
|---|---|---|
| Server state | Agents, workflows, executions | TanStack Query |
| UI state | Sidebar, selected panel | Zustand or local React state |
| URL state | Filters, pagination, selected tab | React Router |
| Authentication state | Session, identity, permissions | Auth integration |
| Real-time state | SSE connection and event processing | Dedicated event service |

Do not use one global store for all application state.

# 4. High-Level Architecture

```mermaid
flowchart TD
    UI[React Components]

    subgraph Frontend State
        RQ[TanStack Query]
        ZS[Zustand UI Store]
        URL[URL State]
        RT[Realtime Event Service]
    end

    API[API Client]
    SSE[SSE Connection]
    BE[FastAPI Backend]

    UI --> RQ
    UI --> ZS
    UI --> URL

    RQ --> API
    RT --> SSE

    API --> BE
    SSE --> BE

    RT --> RQ
```

Responsibilities:

- React components render state.
- TanStack Query manages backend data.
- Zustand manages shared interface state.
- React Router manages navigation state.
- API client centralizes HTTP communication.
- Real-time service processes SSE events.
- Backend APIs provide authoritative state.

# 5. TanStack Query — Server State

Use TanStack Query for all backend-owned data.

Examples:

- Agent definitions.
- Workflow definitions.
- Execution status.
- Approval tasks.
- Integration health.
- Evaluation results.
- Cost summaries.
- Audit events.

## 5.1 Query organization

Organize queries by domain.

```text
features/
├── agents/
│   ├── api/
│   │   ├── agent-api.ts
│   │   └── agent-queries.ts
│   └── hooks/
│       ├── use-agents.ts
│       └── use-agent.ts
│
├── executions/
│   ├── api/
│   │   ├── execution-api.ts
│   │   └── execution-queries.ts
│   └── hooks/
│       ├── use-executions.ts
│       └── use-execution.ts
```

Each feature owns its API functions and query definitions.

## 5.2 Query key conventions

Use centralized query key factories.

Example:

```tsx
export const executionKeys = {
  all: ["executions"] as const,

  lists: () =>
    [...executionKeys.all, "list"] as const,

  list: (filters: ExecutionFilters) =>
    [...executionKeys.lists(), filters] as const,

  details: () =>
    [...executionKeys.all, "detail"] as const,

  detail: (executionId: string) =>
    [...executionKeys.details(), executionId] as const,

  events: (executionId: string) =>
    [...executionKeys.all, "events", executionId] as const,
};
```

Tenant identity must be part of the effective query isolation strategy. Use a trusted tenant context identifier in query keys where multiple tenant contexts can exist in the same application session.

## 5.3 Query configuration

Recommended initial defaults:

| Setting | Initial value |
|---|---|
| staleTime | 30 seconds |
| gcTime | 5 minutes |
| retry | Limited |
| refetchOnWindowFocus | Enabled for selected resources |
| refetchOnReconnect | Enabled |
| refetchOnMount | Based on freshness |

These defaults must be adjusted by domain.

Examples:

- Execution status: short freshness interval.
- Agent catalog: longer freshness interval.
- Audit history: server pagination.
- Cost reports: refresh based on reporting frequency.

Avoid aggressive polling where SSE or explicit refresh is more appropriate.

# 6. Zustand — Local UI State

Use Zustand for shared interface state only.

Examples:

- Sidebar expanded/collapsed.
- Active workspace panel.
- Selected execution subpanel.
- Workflow designer preferences.
- Theme preference.
- Temporary user interface selections.

Example:

```tsx
import { create } from "zustand";

interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),
}));
```

Do not store complete server entities in Zustand when TanStack Query already owns them.

# 7. URL State Management

Use URL query parameters for state that should survive refreshes and be shareable.

Examples:

```text
/executions?status=running&page=2

/agents?type=reviewer&search=code

/observability/traces?execution_id=123

/executions/123?tab=artifacts
```

Use URL state for:

- Search.
- Filters.
- Pagination.
- Sorting.
- Selected tabs where appropriate.

Do not put sensitive information, access tokens, secrets, or private prompt content in URLs.

When a user opens a shared URL, the backend must still enforce resource authorization.

# 8. Authentication and Tenant Context

## 8.1 Authentication state

Authentication is managed through the configured OIDC integration.

The frontend must support:

- Login.
- Logout.
- Session expiry.
- Token refresh through the approved authentication mechanism.
- Authentication failure.
- Access denied.

Avoid storing long-lived bearer tokens in local storage.

Prefer an architecture using secure, HttpOnly, SameSite cookies where supported by the deployment model, or a carefully designed OIDC browser-client approach.

## 8.2 Tenant context

The active tenant must be explicit.

Tenant context affects:

- Queries.
- Mutations.
- Execution streams.
- Notifications.
- Resource navigation.
- Cached data.

The frontend may send a tenant selector or tenant context reference, but the backend must validate membership and authorization.

The client must never be trusted to establish tenant identity by itself.

## 8.3 Tenant switching

When a user switches tenants:

1. Update the active tenant context.
2. Stop subscriptions associated with the previous tenant.
3. Cancel or discard pending tenant-scoped requests.
4. Clear or isolate tenant-scoped query cache.
5. Reset tenant-specific local state.
6. Load the new tenant's authorized context.
7. Establish new real-time subscriptions.

Never allow previous tenant data to remain visible after switching.

# 9. API Client Architecture

Create a centralized API client.

Responsibilities:

- Base URL configuration.
- Authentication handling.
- Request and response normalization.
- Error mapping.
- Correlation ID propagation.
- Request cancellation.
- Timeout handling.
- Tenant context propagation where required.

Recommended structure:

```text
services/
├── api/
│   ├── api-client.ts
│   ├── api-error.ts
│   ├── api-types.ts
│   ├── auth-interceptor.ts
│   └── request-context.ts
│
└── realtime/
    ├── event-client.ts
    ├── event-parser.ts
    ├── event-router.ts
    └── connection-manager.ts
```

Use backend-generated OpenAPI types where practical.

Do not independently redefine backend contracts in multiple frontend features.

# 10. Real-Time Communication Strategy

Agent Harness uses asynchronous execution.

Users need real-time visibility into:

- Execution started.
- Agent invoked.
- LLM call started and completed.
- Tool operation started and completed.
- Approval requested.
- Workflow step completed.
- Execution failed.
- Execution completed.
- Cancellation requested and completed.

Recommended initial transport: Server-Sent Events (SSE).

## 10.1 Why SSE

SSE is suitable because the initial use case primarily requires server-to-client event delivery.

Advantages:

- Standard HTTP transport.
- Automatic reconnection support in native implementations.
- Simple event streaming.
- Compatible with server-side event infrastructure.
- No requirement for bidirectional communication.

Use ordinary REST APIs for commands such as cancellation and approval decisions.

Consider WebSockets later if the platform requires substantial bidirectional real-time interactions.

# 11. SSE Architecture

```mermaid
flowchart TD
    UI[Execution Console]

    RT[Realtime Event Service]
    CM[Connection Manager]
    SSE[SSE Stream]

    API[FastAPI Event Endpoint]
    AUTH[Authorization]
    BROKER[Event Distribution]
    WORKER[Execution Workers]

    UI --> RT
    RT --> CM
    CM --> SSE
    SSE --> API

    API --> AUTH
    API --> BROKER
    WORKER --> BROKER
```

The backend must authorize each subscription and ensure events are scoped to the correct tenant and resource.

Do not expose broker connections directly to the browser.

# 12. Event Contract

All frontend-consumable events must follow a consistent envelope.

Example:

```json
{
  "event_id": "evt_123",
  "event_type": "execution.step.completed",
  "event_version": "1.0",
  "tenant_id": "tenant_123",
  "execution_id": "exec_123",
  "sequence": 42,
  "occurred_at": "2026-12-19T14:00:00Z",
  "correlation_id": "corr_123",
  "payload": {
    "step_id": "step_01",
    "step_name": "Developer Agent",
    "status": "completed"
  }
}
```

Required envelope fields:

| Field | Purpose |
|---|---|
| event_id | Unique event identity |
| event_type | Event classification |
| event_version | Contract version |
| tenant_id | Tenant scope |
| execution_id | Related execution |
| sequence | Ordering within defined stream scope |
| occurred_at | Event timestamp |
| correlation_id | Distributed correlation |
| payload | Event-specific content |

The event payload must be schema-versioned.

The frontend must not assume events are delivered exactly once or always in order.

# 13. Event Categories

Initial event catalogue:

| Event | Purpose |
|---|---|
| execution.created | Execution created |
| execution.queued | Execution queued |
| execution.started | Execution started |
| execution.completed | Execution completed |
| execution.failed | Execution failed |
| execution.cancel_requested | Cancellation requested |
| execution.cancelled | Execution cancelled |
| execution.step.started | Workflow step started |
| execution.step.completed | Workflow step completed |
| execution.step.failed | Workflow step failed |
| agent.invocation.started | Agent started |
| agent.invocation.completed | Agent completed |
| llm.call.started | Model request started |
| llm.call.completed | Model request completed |
| tool.call.started | Tool operation started |
| tool.call.completed | Tool operation completed |
| approval.requested | Approval required |
| approval.completed | Approval decided |
| artifact.created | Artifact created |
| policy.violation | Policy violation detected |

Do not emit raw secrets or unrestricted sensitive content in event payloads.

# 14. Event Processing

The frontend event service must:

1. Receive an event.
2. Parse the envelope.
3. Validate required fields.
4. Check tenant context.
5. Check event version support.
6. Deduplicate by event identity.
7. Detect sequence gaps where applicable.
8. Route the event to the appropriate feature.
9. Update or invalidate relevant queries.
10. Record the latest processed event position when supported.

Events should be processed independently of individual component lifecycles.

Components subscribe to application state rather than each creating independent SSE connections.

# 15. Query Synchronization

The event service should synchronize TanStack Query.

Example:

```tsx
queryClient.setQueryData(
  executionKeys.detail(executionId),
  (current) => {
    if (!current) {
      return current;
    }

    return {
      ...current,
      status: event.payload.status,
    };
  }
);
```

Only apply partial updates when the event contract and current cached state provide sufficient guarantees.

Otherwise invalidate the relevant query:

```tsx
queryClient.invalidateQueries({
  queryKey: executionKeys.detail(executionId),
});
```

Use authoritative API reads to resolve uncertain or incomplete updates.

# 16. Event Ordering and Deduplication

The frontend must tolerate:

- Duplicate events.
- Delayed events.
- Out-of-order events.
- Missing events.
- Replayed events.
- Unsupported event versions.

Use:

- Unique event IDs.
- Stream sequence numbers.
- Execution identifiers.
- Event timestamps.
- Authoritative resource versions.

Do not use timestamps alone to establish event ordering.

The backend must define the scope and semantics of sequence numbers.

If a sequence gap is detected, request reconciliation through the API or reconnect using a supported replay mechanism.

# 17. Connection Lifecycle

The connection manager should implement:

```text
DISCONNECTED
    |
    v
CONNECTING
    |
    v
CONNECTED
    |
    +------> RECONNECTING
    |
    +------> FAILED
    |
    v
CLOSED
```

Connection state should be visible to the relevant UI.

Examples:

- Connected.
- Reconnecting.
- Disconnected.
- Recovered.

A disconnected event stream must not be presented as proof that the execution has stopped.

# 18. Reconnection and Recovery

SSE reconnection alone does not guarantee recovery of every event.

The frontend must support:

1. Reconnect using the last event ID where supported.
2. Resume from the last valid sequence.
3. Detect missing events.
4. Retrieve current execution state from the REST API.
5. Retrieve event history when available.
6. Rebuild the execution timeline.
7. Continue receiving live events.

Suggested recovery sequence:

```mermaid
sequenceDiagram
    participant UI as Frontend
    participant SSE as SSE Endpoint
    participant API as Execution API

    UI->>SSE: Subscribe to execution events
    SSE-->>UI: Event sequence 10
    SSE--xUI: Connection lost

    UI->>SSE: Reconnect with last event ID
    SSE-->>UI: Replay available events

    UI->>API: Fetch authoritative execution state
    API-->>UI: Current state and version

    UI->>SSE: Continue subscription
    SSE-->>UI: New events
```

If the server cannot replay the complete history, the frontend must refresh the authoritative execution state and event history.

# 19. Polling Strategy

SSE should be the preferred mechanism for live execution updates.

Polling remains useful for:

- Initial state retrieval.
- Recovery.
- Environments where SSE is unavailable.
- Low-frequency status updates.
- Periodic reconciliation.

Avoid running aggressive polling and SSE simultaneously without a clear reconciliation purpose.

# 20. Long-Running Execution UX

The user must be able to leave the execution screen without affecting execution.

The frontend must:

- Preserve execution identity.
- Retrieve current state when reopened.
- Resume the event stream.
- Display the latest known status.
- Show when the information was last synchronized.

Closing the browser must not cancel a backend execution.

Execution cancellation is an explicit user operation subject to authorization.

# 21. Optimistic Updates

Optimistic updates may be used for low-risk operations.

Examples:

- Sidebar preferences.
- UI filters.
- Local display preferences.

Avoid optimistic final-state updates for:

- Approval decisions.
- Execution completion.
- Policy activation.
- Integration credential changes.
- Tenant suspension.
- Other irreversible or security-sensitive actions.

These actions must wait for backend confirmation.

# 22. Error Handling

Standardize frontend API errors.

Example:

```tsx
interface ApiError {
  code: string;
  message: string;
  correlationId?: string;
  retryable: boolean;
  details?: unknown;
}
```

Handle:

- 400: Validation error.
- 401: Authentication required.
- 403: Permission denied.
- 404: Resource not found or not accessible.
- 409: Conflict.
- 422: Semantic validation error.
- 429: Rate limited.
- 500: Internal server error.
- 503: Service unavailable.

Do not expose sensitive internal details.

For retryable operations, use bounded retry behavior and avoid retrying non-idempotent mutations automatically.

# 23. Multi-Tab Behavior

Multiple browser tabs may be open for the same tenant.

Requirements:

- Each tab must maintain valid authorization context.
- Tenant switching must not leak data across tabs.
- Avoid unnecessary duplicate event subscriptions where practical.
- Do not assume that a shared browser notification means every tab has synchronized its cache.
- Reconcile state when a tab becomes active.
- Ensure logout is propagated appropriately across tabs.

A future optimization may use `BroadcastChannel` for non-sensitive coordination.

Never broadcast access tokens or sensitive execution payloads.

# 24. Performance Considerations

The frontend must handle large event streams and execution histories.

Requirements:

- Virtualize long event lists.
- Limit retained events in memory.
- Use pagination for historical data.
- Avoid rerendering unrelated components.
- Batch compatible cache updates.
- Avoid high-cardinality client-side state.
- Close unused streams.
- Use appropriate event filtering.
- Avoid placing large artifacts in event payloads.

Events should contain metadata and references rather than large document or binary content.

# 25. Security Requirements

The frontend real-time implementation must:

- Authenticate connections.
- Enforce tenant context.
- Respect resource-level authorization.
- Avoid exposing credentials.
- Redact sensitive event content.
- Validate event schemas.
- Reject events for unexpected tenant contexts.
- Handle revoked access.
- Close subscriptions after logout.
- Avoid sensitive content in URLs.
- Prevent stale data from being displayed after tenant switching.

The backend must authorize every subscription and enforce event-level access control.

For native browser EventSource, authentication constraints must be considered because it does not support arbitrary authorization headers. Use an approved secure cookie-based approach or a fetch-based streaming client where appropriate.

Do not place bearer tokens in query strings.

# 26. Testing Strategy

## 26.1 Unit tests

Test:

- Query key factories.
- State stores.
- Event parsing.
- Event validation.
- Deduplication.
- Sequence gap detection.
- Event routing.

## 26.2 Integration tests

Test:

- API client behavior.
- Query invalidation.
- Cache updates.
- Tenant switching.
- SSE connection lifecycle.
- Reconnection and recovery.

## 26.3 End-to-end tests

Test:

1. Start an execution.
2. Open execution details.
3. Receive execution events.
4. Disconnect the stream.
5. Reconnect.
6. Verify recovered state.
7. Navigate away.
8. Return to the execution.
9. Verify the final state.

## 26.4 Security tests

Test:

- Unauthorized subscriptions.
- Cross-tenant event rejection.
- Expired sessions.
- Revoked permissions.
- Sensitive event redaction.
- Logout and stream closure.

# 27. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| STM-01 | State architecture | State ownership standards |
| STM-02 | Query configuration | TanStack Query setup |
| STM-03 | Query keys | Domain query factories |
| STM-04 | API client | Central HTTP client |
| STM-05 | UI store | Zustand configuration |
| STM-06 | Tenant context | Tenant isolation |
| STM-07 | URL state | Search and filter synchronization |
| STM-08 | SSE client | Event stream client |
| STM-09 | Event contracts | Typed event envelopes |
| STM-10 | Event processing | Validation and routing |
| STM-11 | Cache synchronization | Query updates and invalidation |
| STM-12 | Recovery | Reconnection and reconciliation |
| STM-13 | Multi-tab | Cross-tab lifecycle |
| STM-14 | Testing | Automated state and event tests |
| STM-15 | Security | Tenant and event isolation validation |

# 28. Definition of Done

The state management architecture is ready when:

- Server state is managed by TanStack Query.
- Shared UI state is managed consistently.
- URL state is implemented where appropriate.
- API communication is centralized.
- Tenant switching isolates application data.
- SSE connections are managed centrally.
- Events follow a versioned contract.
- Duplicate events are handled safely.
- Reconnection and recovery are implemented.
- Authoritative API reconciliation is supported.
- Long-running execution state survives browser navigation.
- Sensitive data is not exposed through event streams.
- Automated tests validate event and cache behavior.

# 29. Final Architecture Decision

Agent Harness will use a clear state ownership model:

- **TanStack Query:** server-owned application data.
- **Zustand:** shared local UI state.
- **React Router:** navigation and URL state.
- **Central API client:** backend communication.
- **Central real-time event service:** SSE lifecycle and event processing.

SSE will provide real-time execution updates, while REST APIs remain authoritative for resource state and recovery.

The frontend must tolerate duplicate, delayed, missing, and out-of-order events.

**Real-time updates are a responsiveness mechanism, not a replacement for durable backend state or authoritative API synchronization.**
