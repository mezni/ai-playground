# BP-001: Inference Request Lifecycle

## 1. Purpose

Define how `llm-gateway` receives, authenticates, validates, routes, executes, and records an inference request.

## 2. Trigger

A client application submits an inference request to the gateway.

Example:

```http
POST /v1/chat/completions
Authorization: Bearer gw_live_xxxxxxxxx
Content-Type: application/json
```

Example request:

```json
{
  "model": "fast-chat",
  "messages": [
    {
      "role": "user",
      "content": "Explain domain-driven design."
    }
  ],
  "temperature": 0.7
}
```

## 3. Participants

- Client application
- Gateway API
- Authentication service
- Request validation
- Organization and project context
- Rate-limiting service
- Routing engine
- Provider adapter
- External LLM provider
- Usage tracking service
- Observability infrastructure

## 4. Main Process

1. Receive the inference request.
2. Generate a unique request ID and correlation ID.
3. Extract the gateway API key.
4. Authenticate the key.
5. Resolve the associated organization and project.
6. Verify that the key has permission to perform the requested operation.
7. Validate the request payload.
8. Check rate limits, concurrency limits, and applicable quotas.
9. Resolve the requested public model alias.
10. Ask the routing engine to select an eligible provider and model.
11. Create a provider attempt record or equivalent execution context.
12. Invoke the selected provider adapter.
13. Normalize the provider response into the gateway response contract.
14. Capture provider-reported usage when available.
15. Persist request, attempt, and usage information according to the configured persistence policy.
16. Calculate cost when sufficient pricing and usage information is available.
17. Return the response to the client.

## 5. Process Flow

```mermaid
flowchart TD
    A[Client Request] --> B[Generate Request ID]
    B --> C[Authenticate API Key]
    C --> D{Authenticated?}

    D -->|No| E[Return 401]
    D -->|Yes| F[Resolve Organization and Project]

    F --> G[Validate Permissions]
    G --> H{Authorized?}

    H -->|No| I[Return 403]
    H -->|Yes| J[Validate Request]

    J --> K{Valid?}
    K -->|No| L[Return 400]
    K -->|Yes| M[Enforce Limits]

    M --> N{Within Limits?}
    N -->|No| O[Return 429]
    N -->|Yes| P[Resolve Model]

    P --> Q[Select Provider]
    Q --> R[Execute Provider Attempt]

    R --> S{Successful?}
    S -->|No| T[Evaluate Retry and Fallback]
    T --> U{Eligible?}
    U -->|Yes| Q
    U -->|No| V[Return Error]

    S -->|Yes| W[Normalize Response]
    W --> X[Capture Usage]
    X --> Y[Persist Request and Usage]
    Y --> Z[Calculate Cost When Possible]
    Z --> AA[Return Response]
```

## 6. Failure Paths

| Failure | Expected behavior |
|---|---|
| Missing API key | Return 401 |
| Invalid API key | Return 401 |
| Insufficient permissions | Return 403 |
| Invalid request | Return 400 |
| Rate limit exceeded | Return 429 |
| Concurrency limit exceeded | Return an appropriate capacity error |
| Unknown model | Return a model-not-found error |
| No eligible provider | Return a routing error |
| Provider timeout | Evaluate retry and fallback policies |
| Provider unavailable | Evaluate circuit breaker and fallback |
| Usage unavailable | Mark usage as unavailable or estimated |
| Persistence failure | Follow an explicitly defined reliability policy |

## 7. Streaming Behavior

Streaming requests require special treatment.

1. Authenticate and validate before opening the provider stream.
2. Select a provider and establish the upstream stream.
3. Begin forwarding normalized chunks to the client.
4. Track stream completion, cancellation, and errors.
5. Capture final usage when supplied by the provider.
6. Persist the final request and attempt outcome.

Important rules:

- Once response data has been sent to the client, the gateway must not transparently switch to another provider and restart the response.
- A client disconnect should trigger appropriate upstream cancellation where supported.
- Usage may only become available at the end of a stream.
- A stream that fails after partial delivery must be recorded as a failed or incomplete attempt.
- Do not assume every provider reports final token usage.

## 8. Important Business Rules

- Every logical request has a unique request ID.
- Provider attempts are tracked separately from the logical request.
- Provider credentials are never returned to clients.
- The gateway must enforce applicable organization and project policies.
- Retry behavior must respect the request deadline.
- Fallback must be explicitly configured and compatible with the request.
- Do not silently report estimated usage as actual usage.
- Raw prompts and completions must not be logged by default without an approved data-handling policy.

## 9. Outputs

- Normalized inference response or error
- Request metadata
- Provider attempt records
- Usage information, when available
- Cost information, when calculable
- Metrics, logs, and traces

## 10. Related Requirements and Use Cases

- FR-001 through FR-008: Inference API
- FR-020 through FR-029: Limits and reliability
- FR-030 through FR-037: Usage, analytics, and observability
- UC-001: Send Chat Completion
- UC-002: Stream Chat Completion
- UC-003: Authenticate Gateway Request
- UC-004: Validate Inference Request
- UC-005: Route Inference Request
- UC-006: Execute Provider Fallback
- UC-007: Track Request Usage

## 11. Open Questions

- Should request metadata be persisted synchronously or asynchronously?
- What happens if usage persistence fails?
- What is the maximum request execution deadline?
- Should clients be allowed to request idempotency?
- Which request fields may be retained for debugging?
