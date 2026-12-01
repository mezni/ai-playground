# Streaming and SSE

## 1. Purpose

Define streaming Chat Completions behavior using Server-Sent Events (SSE), internal stream event normalization, cancellation, and failure handling.

Streaming is critical for clients that display generated content as it arrives.

## 2. Request and Response Headers

The client sets `stream: true`:

```json
{
  "model": "smart-chat",
  "messages": [
    {
      "role": "user",
      "content": "Explain DDD."
    }
  ],
  "stream": true
}
```

The server responds with:

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
```

## 3. SSE Event Format

```text
data: {"id":"chatcmpl-example","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"chatcmpl-example","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":"Domain"},"finish_reason":null}]}

data: {"id":"chatcmpl-example","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":" Driven Design"},"finish_reason":null}]}

data: {"id":"chatcmpl-example","object":"chat.completion.chunk","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

Each `data:` message is an SSE event payload. The final `[DONE]` marker is part of the conventional Chat Completions streaming contract.

## 4. Streaming Architecture

```mermaid
sequenceDiagram
    participant Client as API Client
    participant API as HTTP API
    participant UseCase as Streaming Use Case
    participant Gateway as LlmProvider adapter
    participant Provider as Provider

    loop Generated chunks
        Client->>API: Request with stream=true
        API->>UseCase: ExecuteStreamingInference
        UseCase->>Gateway: Open provider stream
        Gateway->>Provider: Native streaming request
        Provider->>Gateway: Provider chunk
        Gateway->>UseCase: Normalized inference event
        UseCase->>API: Application stream event
        API->>Client: SSE data chunk
    end

    Provider->>Gateway: Completion event
    Gateway->>UseCase: Completed
    UseCase->>API: Final chunk
    API->>Client: data: [DONE]
```

The API layer maps application stream events into OpenAI-compatible SSE chunks. It does not consume provider-native streaming types directly.

## 5. Internal Stream Event Model

```rust
pub enum InferenceStreamEvent {
    Started {
        logical_request_id: LogicalRequestId,
    },
    TextDelta {
        content: String,
    },
    ToolCallDelta {
        index: u32,
        content: String,
    },
    Completed {
        finish_reason: FinishReason,
        usage: Option<UsageSummary>,
    },
    Failed {
        error: InferenceError,
    },
}
```

This is an illustrative starting model. A complete contract must address tool-call identifiers, argument fragments, multiple choices if supported, and provider-specific usage information.

`LogicalRequestId` is the canonical internal identifier for one inference request. The public response uses the gateway completion identifier.

## 6. Provider Stream Mapping

Provider-native streams are translated inside provider adapters before events reach the application.

```text
ProviderStreamEvent
        |
        v
Adapter normalization
        |
        v
InferenceStreamEvent
        |
        v
OpenAI-compatible SSE chunk
```

Adapters accumulate partial tool-call arguments, translate finish reasons, normalize usage, and map provider failures into `ProviderPortError`. Unknown provider events are either safely ignored when forward-compatible or normalized as a protocol failure.

Do not perform transparent fallback after partial content has been delivered to the client. See `docs/06-architecture/provider-streaming.md` and DEC-017-12.

## 7. Failure Handling

Streaming introduces additional operational challenges:

- Client disconnects.
- Provider timeouts.
- Partial output followed by provider failure.
- Provider stream interruption.
- Gateway cancellation.
- Missing final usage information.

Once the HTTP response has started, the gateway cannot reliably replace it with an ordinary HTTP error status.

Required behavior:

1. Validate, authenticate, authorize, and admit before starting the stream.
2. Establish the provider connection before sending initial response data where practical.
3. Define how failures after stream initiation are represented.
4. Propagate cancellation when clients disconnect.
5. Release concurrency permits on every termination path.
6. Record partial execution and usage according to the accounting policy.
7. Ensure the stream terminates and resources are cleaned up.

Do not assume a disconnected client means the provider has stopped generating.

## 8. Security and Data Protection

- Do not stream credentials or provider error bodies.
- Sanitize error details after stream initiation.
- Avoid logging raw content by default.
- Carry correlation identifiers through the stream.
- Do not buffer the complete response in middleware.

See `docs/11-security/foundations/data-protection-and-audit.md`.

## 9. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Stream event mapping |
| Contract | Correct SSE content type |
| Contract | Valid JSON in each data payload |
| Contract | Final `[DONE]` marker |
| Integration | First chunk arrives before completion |
| Integration | Provider failure during streaming |
| Integration | Client cancellation propagation |
| Integration | Concurrency permit release on all paths |
| Observability | Correlation propagation |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-09 | Support SSE for streaming Chat Completions | Proposed |
| DEC-016-10 | Normalize provider streaming events | Proposed |
| DEC-017-12 | Normalize provider streaming events before application presentation | Proposed |

## 11. Streaming Observability

Track stream lifecycle with dedicated metrics:

| Metric | Purpose |
|---|---|
| `gateway_streams_started_total` | Streams initiated |
| `gateway_streams_completed_total` | Streams completed |
| `gateway_streams_interrupted_total` | Streams interrupted |
| `gateway_stream_time_to_first_token_seconds` | First-token latency |
| `gateway_stream_duration_seconds` | Total stream duration |
| `gateway_stream_active` | Active streams |

Record structured events for client cancellation, provider disconnection, idle timeout, stream parsing failure, completion without expected termination, and failure after the HTTP response has started.

Do not log every generated token. See `docs/18-operations/metrics-catalog.md`, `docs/18-operations/distributed-tracing.md`, and `docs/18-operations/runbook.md`.

## 12. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/chat-completions-api.md`
- `docs/04-api/api-contract-testing.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-testing-strategy.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/runbook.md`
- `docs/13-reliability/streaming-resilience.md`
- `docs/13-reliability/cancellation-propagation.md`
- `docs/14-performance/streaming-performance.md`
