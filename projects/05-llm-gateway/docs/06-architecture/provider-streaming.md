# Provider Streaming

## 1. Purpose

Define how provider streaming protocols are translated into normalized application events and then into the OpenAI-compatible SSE contract.

Streaming needs adapter-specific logic because providers emit different event formats.

## 2. Streaming Pipeline

```text
Provider SSE / Stream
        |
        v
Provider Streaming Adapter
        |
        v
Normalized Provider Events
        |
        v
Application Stream
        |
        v
OpenAI-Compatible SSE Mapper
        |
        v
HTTP Client
```

The API layer maps application stream events into SSE chunks. It does not consume provider-native streaming types.

## 3. Normalized Provider Events

```rust
pub enum ProviderStreamEvent {
    MessageStarted {
        provider_request_id: Option<String>,
    },
    TextDelta {
        text: String,
    },
    ToolCallDelta {
        index: u32,
        name: Option<String>,
        arguments_delta: String,
    },
    Usage {
        usage: TokenUsage,
    },
    MessageCompleted {
        finish_reason: FinishReason,
    },
    Failed {
        error: ProviderPortError,
    },
}
```

This is an illustrative starting model. A complete contract must account for refusal indicators, structured output, multiple choices if supported, and provider-specific usage timing.

## 4. Mapping to Application Events

Provider events are translated into `InferenceStreamEvent` from `docs/04-api/streaming-and-sse.md`.

| Provider event | Application event |
|---|---|
| `MessageStarted` | `Started` |
| `TextDelta` | `TextDelta` |
| `ToolCallDelta` | `ToolCallDelta` |
| `Usage` | Attached to `Completed` where possible |
| `MessageCompleted` | `Completed` |
| `Failed` | `Failed` |

The adapter preserves gateway semantics and drops provider-native event names before events reach the application layer.

## 5. Adapter Notes

### OpenAI adapter

- Parse provider chunk events.
- Accumulate tool-call argument fragments.
- Translate finish reasons.
- Preserve provider request identifier when available.
- Normalize usage when reported.

### Anthropic adapter

- Translate content blocks and delta events.
- Accumulate tool-use input fragments.
- Translate stop reasons.
- Normalize usage when reported.
- Apply Anthropic-specific headers and event semantics inside the adapter only.

## 6. Important Cases

| Case | Required behavior |
|---|---|
| Partial JSON tool arguments | Accumulate fragments and validate at completion |
| Stream ends without completion event | Terminate safely and record protocol failure |
| Usage arrives only at the end | Attach to completion where possible |
| Unknown provider event type | Ignore safely if forward-compatible, otherwise fail as protocol error |
| Client disconnects | Propagate cancellation upstream |
| Provider connection drops midway | Normalize as stream failure |
| Error after public stream started | Use streaming error contract, not JSON error response |

Never perform transparent fallback after partial content has been delivered to the client.

## 7. Timeouts and Cancellation

Cancellation propagates through:

```text
HTTP client disconnect
        |
        v
API streaming handler
        |
        v
Application use case
        |
        v
LlmProvider port
        |
        v
Provider HTTP request / stream
```

Use distinct policies for connection timeout, first-byte timeout, total request timeout, stream idle timeout, and shutdown timeout.

Every termination path must:

1. Stop consuming provider events.
2. Cancel the upstream request where supported.
3. Release concurrency permits.
4. Close stream resources.
5. Record partial execution according to the accounting policy.

See `docs/06-architecture/rate-limiting-and-concurrency.md`.

## 8. Security Requirements

- Do not stream credentials.
- Sanitize provider error details after stream initiation.
- Do not log raw content by default.
- Preserve correlation identifiers through the stream.
- Do not buffer the complete response in middleware.

See `docs/11-security/foundations/data-protection-and-audit.md`.

## 9. Testing Requirements

| Level | What to verify |
|---|---|
| Unit | Provider event to normalized event mapping |
| Adapter | Chunk parsing and event ordering |
| Contract | Correct SSE content type |
| Contract | Valid JSON in each data payload |
| Contract | Final completion marker |
| Integration | First chunk arrives before completion |
| Failure | Provider stream interruption |
| Failure | Client cancellation propagation |
| Security | No credential or raw provider error leakage |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-12 | Normalize provider streaming events before application presentation | Proposed |

## 11. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
