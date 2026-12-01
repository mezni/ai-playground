# Memory Management

## 1. Purpose

Define memory limits and bounded-buffer policy for `llm-gateway`.

Memory must remain predictable under peak RPS, long streams, large payloads, dependency failure, and slow clients. Provider execution latency is measured separately; long provider generation increases stream occupancy and therefore memory exposure, but it is not gateway processing overhead.

## 2. Memory Envelope

| Class | Bound | Owner | On limit |
|---|---|---|---|
| Request body | Maximum bytes at edge | HTTP layer | Reject with typed error |
| Prompt payload | Input bytes and tokens before dispatch | API normalization | Reject or limit by policy |
| Output tokens | Per-request maximum tokens | Route policy | Stop generation or reject |
| Active streams | Global, tenant, and provider permits | Admission layer | Shed or queue within deadline |
| Per-stream buffer | Chunk count and byte budget | Stream forwarder | Terminal stream error |
| Provider response | Incremental decode only | Provider adapter | Terminal failure |
| Telemetry queue | Fixed channel capacity | Telemetry sink | Drop, sample, or degrade by policy |
| Caches | Fixed entry and byte budget | Cache owner | Evict with bounded staleness |

## 3. Request Body Limits

1. Enforce `Content-Length` limits before reading a body.
2. Count chunked transfer bytes while reading and stop at the configured limit.
3. Do not buffer a larger body "temporarily" for validation.
4. Return a typed client error defined in `../04-api/error-responses.md`.
5. Apply separate limits to admin imports and inference requests.
6. Record rejection counters with bounded reason categories only.

Limits come from versioned configuration in `../09-configuration-management/configuration-schema.md`; values are hypotheses until validated by load and soak tests.

## 4. Prompt and Output Limits

| Limit | Enforcement point | Reason |
|---|---|---|
| Prompt bytes | Request normalization | Prevent large parsing and serialization allocations |
| Prompt tokens | Route policy before dispatch | Bound provider cost and request duration |
| Output tokens | Provider request and stream guard | Bound response duration and occupancy |
| Tool arguments | Per-round size limit | Prevent tool orchestration from accumulating unbounded state |
| Error detail | Sanitized message budget | Prevent error paths from becoming memory sinks |

Never log or label prompt, completion, or tool argument content. Use the telemetry rules in `../10-observability/metrics-strategy.md`.

## 5. Active Streams

```rust
let stream_permit = stream_semaphore.acquire().await?;
let mut stream = provider.open_stream(request).await?;
let outcome = forward_stream(&mut stream, outbound_tx, &limits).await;
drop(stream);
drop(stream_permit);
outcome
```

1. A stream permit is acquired before the provider stream opens.
2. The permit is held for the full stream duration, including finalization.
3. Global, tenant, and provider stream limits are independent and all enforced.
4. Client disconnect, idle timeout, total timeout, and shutdown release the permit once.
5. Active stream gauges feed `capacity-planning.md` and `autoscaling-strategy.md`.

## 6. Bounded Channels and Telemetry Queues

```rust
let (stream_tx, stream_rx) = tokio::sync::mpsc::channel::<StreamEvent>(
    limits.stream_channel_capacity,
);
let (telemetry_tx, telemetry_rx) = tokio::sync::mpsc::channel::<TelemetryEvent>(
    limits.telemetry_queue_capacity,
);
```

1. No request-path channel is unbounded.
2. Telemetry producers use non-blocking sends with an explicit drop, sample, or degrade policy.
3. Telemetry failure must not stall inference or admin request completion.
4. Queue depth and dropped-event counters are bounded-enum metrics.
5. Per-request identifiers and payload content are never placed in telemetry queues.

## 7. Bounded Buffers and Backpressure

| Buffer | Policy |
|---|---|
| Provider event | Fixed maximum normalized event size |
| Stream delta | Fixed accumulation window for partial tokens or arguments |
| Outbound SSE queue | Fixed chunk count and byte budget |
| Serialization scratch | Reused where safe, released after dispatch |
| Persistence outbox | Bounded batch and retention policy |

A slow client applies backpressure through bounded channels; it must not grow gateway memory without limit. Exceeding a buffer bound is a terminal stream failure, not a reason to retry or buffer more. See `streaming-performance.md` and `backpressure-and-queues.md`.

## 8. Avoiding Premature Unsafe or Custom Allocator Optimization

1. Start with safe Rust, bounded allocations, and shared immutable data.
2. Prefer `Bytes`, narrow `Arc` scopes, and reuse only where profile evidence supports it.
3. Avoid cloning large payloads across task boundaries.
4. Profile allocation rate, heap growth, and RSS before changing allocation strategy.
5. Use `unsafe` only for documented invariants reviewed under `../06-architecture/error-handling.md` and covered by tests.
6. Consider a custom allocator only after profiling proves the allocator is the bottleneck; it is not a default optimization.
7. Validate any change with Criterion, soak tests, and `profiling-and-diagnostics.md`.

## 9. Observability

| Metric | Purpose |
|---|---|
| `gateway_process_rss_bytes` | Detect container pressure and leaks |
| `gateway_heap_allocated_bytes` | Track allocator trend |
| `gateway_stream_active` | Track stream occupancy |
| `gateway_stream_buffered_bytes` | Track per-stream and aggregate buffers |
| `gateway_channel_depth` | Detect queue growth |
| `gateway_telemetry_dropped_total` | Verify degraded telemetry policy |
| `gateway_rejected_payload_total` | Verify payload limits |

Metric cardinality follows `performance-observability.md`; no payload excerpts or identifiers are emitted.

## 10. Validation

1. Load tests cover large payloads, long streams, slow clients, and tool-call rounds.
2. Soak tests verify stable RSS, channel depth, and active stream counts.
3. Heap profiles identify allocation hotspots before optimization.
4. Stress tests verify rejection happens before memory exhaustion.
5. Numeric limits remain hypotheses until validated on representative hardware.

## 11. Related Documents

- `README.md`
- `performance-requirements.md`
- `latency-budgets.md`
- `streaming-performance.md`
- `rust-tokio-performance.md`
- `async-io-and-task-scheduling.md`
- `backpressure-and-queues.md`
- `capacity-planning.md`
- `profiling-and-diagnostics.md`
- `../04-api/error-responses.md`
- `../09-configuration-management/configuration-schema.md`
- `../10-observability/metrics-strategy.md`
- `../13-reliability/backpressure.md`
- `../18-operations/runbook.md`
