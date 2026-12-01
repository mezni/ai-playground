# Streaming Resilience

## 1. Purpose

Define failure behavior for long-lived inference streams in `llm-gateway`.

Streaming requests have different failure semantics from buffered requests: once response headers and partial output have been sent, the gateway cannot replace the response with an ordinary JSON error.

## 2. Stream Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Admitted
    Admitted --> Connecting: Provider stream opened
    Connecting --> Streaming: First normalized event
    Connecting --> FailedBeforeHeaders: Connect or first-event failure
    Streaming --> Completed: Completion event
    Streaming --> FailedAfterHeaders: Provider or protocol failure
    Streaming --> Cancelled: Client disconnect
    Streaming --> TimedOut: Idle or total deadline
    Streaming --> ShutdownCancelled: Drain deadline
    Completed --> Finalized
    FailedBeforeHeaders --> Finalized
    FailedAfterHeaders --> Finalized
    Cancelled --> Finalized
    TimedOut --> Finalized
    ShutdownCancelled --> Finalized
    Finalized --> [*]
```

Every stream reaches exactly one terminal outcome and one finalization path.

## 3. Timeout Policy

| Timeout | Measured from | Required behavior |
|---|---|---|
| Connection | Provider request start | Fail before headers when possible |
| First event | Provider stream open | Fail before first public chunk |
| Idle | Last accepted normalized event | Terminate the stream with an idle timeout outcome |
| Total duration | Admission | Terminate before the parent request deadline expires |
| Shutdown drain | Shutdown signal | Cancel after the configured drain deadline |

Idle time is measured on accepted normalized events, not on transport keep-alives that carry no application progress. The total duration is never reset by idle activity.

## 4. Bounded Buffers

| Buffer | Bound |
|---|---|
| Provider event size | Maximum normalized event bytes |
| Per-stream delta accumulation | Maximum accumulated content and tool-call arguments |
| Outbound SSE queue | Fixed channel capacity with deadline-bound sends |
| Usage accumulation | Fixed-size summary only |
| Error detail | Sanitized gateway-owned message |

The gateway must not buffer the complete response in middleware. Exceeding a stream bound is a protocol failure with a terminal outcome; it is not a reason to retry the provider call.

## 5. No Retry After Partial Output

1. Provider failover is allowed only before the first public stream chunk.
2. After partial output is delivered, the gateway must not switch providers.
3. The gateway must not start another stream for the same request.
4. The gateway must not emit a second completion or a conflicting final state.
5. A failed stream is not converted into a successful request because another provider might work.

This rule prevents duplicated content, duplicated billing, and inconsistent client-visible output.

## 6. Errors After Headers

| Point | Gateway response |
|---|---|
| Before response headers | Standard JSON error envelope from `docs/04-api/error-responses.md` |
| After response headers | Sanitized streaming error event or clean termination defined by the SSE contract |
| Completion failure | Emit no `data: [DONE]` marker |
| Client disconnect | No response is possible; record cancellation as the terminal outcome |

Streaming errors use stable gateway-owned codes such as `provider_stream_failed`, `stream_idle_timeout`, and `stream_total_timeout`. Codes must be registered in the public taxonomy before use. Raw provider error bodies, credentials, prompt content, and completion content are never emitted or logged.

## 7. Permit Release and Finalization

The stream permit is acquired before headers and held until finalization. A single finalizer records the terminal outcome, releases the permit, closes upstream resources, and records usage.

```rust
pub struct StreamLimits {
    pub first_event: std::time::Duration,
    pub idle: std::time::Duration,
    pub total: std::time::Duration,
    pub max_buffered_bytes: usize,
}

pub enum StreamOutcome {
    Completed,
    FailedBeforeHeaders,
    FailedAfterHeaders,
    Cancelled,
    TimedOut,
    ShutdownCancelled,
    ProtocolFailure,
}

pub struct StreamGuard {
    permit: Option<tokio::sync::OwnedSemaphorePermit>,
}

impl Drop for StreamGuard {
    fn drop(&mut self) {
        self.permit.take();
    }
}
```

Finalization is idempotent per logical request. Late events from the provider adapter are ignored after the terminal outcome is recorded.

## 8. Usage and Idempotency

1. Partial streams are not successful completions.
2. Token and cost accounting records the partial execution according to the accounting policy.
3. Completion usage is attached only when supplied by the provider before finalization.
4. Idempotency state records the terminal stream outcome; an active duplicate must not start a second stream.
5. A stream failure is not retried through idempotent replay after partial output.

## 9. Observability

| Metric | Purpose |
|---|---|
| `gateway_streams_started_total` | Streams admitted |
| `gateway_streams_completed_total` | Streams with a successful terminal outcome |
| `gateway_streams_interrupted_total` | Failed, cancelled, or timed-out streams |
| `gateway_stream_idle_timeouts_total` | Idle timeout outcomes |
| `gateway_stream_total_timeouts_total` | Total duration outcomes |
| `gateway_stream_buffer_exceeded_total` | Bound violations |
| `gateway_stream_active` | Active stream occupancy |

Structured events carry request correlation identifiers and bounded failure reasons. Do not log every generated token.

## 10. Testing and Acceptance

| Level | Requirement |
|---|---|
| Contract | SSE content type, chunk shape, and completion marker |
| Integration | Idle timeout terminates the stream and releases the permit |
| Integration | Total duration timeout wins over an active stream |
| Integration | Provider failure after first chunk does not trigger failover |
| Integration | Client disconnect cancels the provider stream |
| Integration | Buffer bound produces a terminal failure |
| Integration | Finalizer records exactly one outcome |
| Security | Errors after headers contain no raw provider detail |

Streaming resilience is accepted when every stream has bounded buffers, bounded duration, no post-output retry, and exactly one terminal outcome with permit release.

## 11. Related Documents

- `docs/04-api/error-responses.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/18-operations/runbook.md`
- `cancellation-propagation.md`
- `concurrency-management.md`
