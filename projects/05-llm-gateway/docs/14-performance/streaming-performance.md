# Streaming Performance

## 1. Purpose

Define latency, forwarding, buffering, and cancellation behavior for inference streams in `llm-gateway`.

Streaming performance is measured at three layers: provider events, gateway forwarding, and client delivery. Provider generation time is never reported as gateway processing time; see `latency-budgets.md` and `docs/10-observability/performance-and-reliability.md`.

## 2. Latency Metrics

| Metric | Definition | Measurement point |
|---|---|---|
| TTFT | Admission to first public SSE data chunk | Gateway outbound write |
| Inter-token latency | Gap between consecutive forwarded content chunks | Gateway outbound write |
| Stream duration | Admission to terminal outcome | Finalizer |
| Forwarding overhead | Time from provider event to outbound write | Normalization boundary |
| Throughput | Forwarded bytes and chunks per second | Outbound write counter |
| Buffered bytes | Current per-stream queued bytes | Outbound channel gauge |

TTFT includes authentication, admission, configuration snapshot load, provider connect, and first-event normalization. Report p50, p95, and p99 separately for streaming and non-streaming traffic; targets come from `performance-requirements.md`, not from provider model speed.

Inter-token latency has two views: client-observed gaps include network delivery, while gateway-observed gaps isolate queueing and normalization. A slow client can increase client-observed gaps without increasing provider latency.

## 3. Stream Lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant G as Gateway
    participant P as Provider
    C->>G: Inference request (stream)
    G->>G: Admit and acquire stream slot
    G->>P: Open provider stream
    P-->>G: First normalized event
    G-->>C: First SSE chunk
    loop Until terminal outcome
        P-->>G: Next normalized event
        G-->>C: Forwarded chunk
    end
    P-->>G: Completion or usage signal
    G->>G: Finalize and release slot
```

## 4. Chunk Forwarding

| Rule | Reason |
|---|---|
| Forward each normalized event as soon as it is validated | Minimizes TTFT and inter-token latency |
| Never buffer the complete response in middleware | Bounds memory for long generations |
| Never aggregate chunks for cosmetic compaction | Preserves provider pacing and low latency |
| Enforce per-event size limits before encoding | Prevents oversize SSE frames |
| Write SSE frames through a bounded outbound channel | Applies downstream backpressure |

```rust
pub async fn forward_stream(
    mut provider: ProviderStream,
    outbound: mpsc::Sender<NormalizedEvent>,
    limits: &StreamLimits,
) -> Result<StreamOutcome, StreamError> {
    loop {
        let event = timeout(limits.idle, provider.next())
            .await
            .map_err(|_| StreamError::IdleTimeout)??;

        match event {
            ProviderEvent::Chunk(chunk) => {
                timeout(limits.send, outbound.send(chunk))
                    .await
                    .map_err(|_| StreamError::DownstreamTimeout)??;
            }
            ProviderEvent::Usage(usage) => return Ok(StreamOutcome::Completed(Some(usage))),
            ProviderEvent::End => return Ok(StreamOutcome::Completed(None)),
        }
    }
}
```

Usage and completion events are forwarded according to the public SSE contract in `docs/04-api/streaming-and-sse.md`. Provider-specific framing is translated by the adapter in `docs/06-architecture/provider-streaming.md`.

## 5. Bounded Buffers

| Buffer | Bound |
|---|---|
| Provider event | Maximum normalized event bytes |
| Per-stream delta accumulation | Maximum content and tool-call argument bytes |
| Outbound SSE queue | Fixed chunk count and byte budget |
| Usage accumulation | Fixed-size summary only |
| Error detail | Sanitized gateway-owned message |

```toml
[streams]
max_event_bytes = 65536
max_buffered_bytes = 262144
outbound_queue_chunks = 64
send_timeout_ms = 20
idle_timeout_ms = 30000
max_duration_ms = 600000
```

Exceeding a stream bound is a terminal protocol failure, not a reason to buffer further or retry the provider. See `memory-management.md` for the instance-wide memory budget.

## 6. Downstream Backpressure

1. The outbound writer owns a bounded channel; producers never replace a full channel with an unbounded one.
2. Each send uses the smaller of the configured send timeout and the remaining request deadline.
3. A slow client applies pressure through the channel; it must not grow gateway memory without bound.
4. On timeout, the stream terminates with a gateway-owned error code and the slot is released.
5. Compression, logging, and telemetry sinks use their own bounded queues and must not block stream forwarding indefinitely.

## 7. Client Disconnect and Cancel Propagation

```rust
tokio::select! {
    result = forward_stream(provider, outbound, &limits) => result,
    _ = client_disconnect.notified() => Err(StreamError::ClientCancelled),
    _ = tokio::time::sleep_until(total_deadline) => Err(StreamError::TotalTimeout),
}
```

1. Client disconnect cancels the forwarding task and drops the outbound sender.
2. Finalization sends a cancellation signal through the provider port; the adapter aborts the upstream stream when the provider transport supports it.
3. The stream permit is released once, on every success, failure, timeout, shutdown, or disconnect path.
4. Late provider events are ignored after the terminal outcome is recorded.
5. No new provider call, retry, or fallback is started after cancellation or partial output; see `docs/13-reliability/cancellation-propagation.md` and `docs/13-reliability/streaming-resilience.md`.

## 8. Idle and Maximum Duration

| Timeout | Starts from | Reset rule | Outcome |
|---|---|---|---|
| First event | Provider stream open | Not reset | Fail before first public chunk |
| Idle | Last accepted normalized event | Reset on accepted event | Terminate stream |
| Total duration | Admission | Never reset | Terminate stream |
| Shutdown drain | Shutdown signal | Fixed drain deadline | Cancel remaining streams |

Idle time is based on application progress, not transport keep-alives that carry no normalized event. The total duration must remain below the parent request deadline from `docs/13-reliability/timeout-and-deadline-management.md`.

## 9. Usage and Partial Failures

1. Partial streams are not successful completions and are not replayed.
2. Token and cost accounting records partial execution according to the accounting policy in `docs/10-observability/token-and-cost-tracking.md`.
3. Completion usage is attached only when supplied by the provider before finalization.
4. Idempotency state records the terminal outcome; an active duplicate never starts a second stream.
5. Streaming failures after headers use a sanitized streaming error event or a clean termination defined by `docs/04-api/error-responses.md`.

## 10. Metrics and Acceptance

| Metric | Purpose |
|---|---|
| `gateway_stream_time_to_first_token_seconds` | Observe first-chunk latency by provider and model |
| `gateway_stream_inter_token_seconds` | Observe pacing and forwarding jitter |
| `gateway_stream_active` | Observe active stream slots |
| `gateway_stream_buffered_bytes` | Observe queued bytes per stream and in aggregate |
| `gateway_stream_cancelled_total` | Count client disconnect and cancel propagation |
| `gateway_stream_forward_seconds` | Isolate gateway forwarding overhead |

Accepted streaming performance requires bounded buffers, no full-response buffering, a terminal outcome for every stream, permit release on every path, and TTFT/inter-token reporting that excludes provider generation from gateway overhead. Validate under load with `load-testing-strategy.md`.

## 11. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/09-configuration-management/configuration-snapshots.md`
- `docs/10-observability/performance-and-reliability.md`
- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/13-reliability/streaming-resilience.md`
- `backpressure-and-queues.md`
- `capacity-planning.md`
