# Streaming and Cancellation Testing

## 1. Purpose

Define a dedicated streaming and cancellation suite for SSE inference. It verifies framing, ordering, content preservation, terminal events, error representation, cancellation propagation, permit release, usage finalization, and bounded memory under normal and adverse stream conditions.

## 2. Scope

| Level | Fixture | What is verified |
|---|---|---|
| Unit | Fake stream source | Event mapping, finish reasons, usage attachment, protocol failures |
| Component | Controlled provider stream | Framing, ordering, timeouts, cancellation, bounded buffers |
| Integration | Gateway HTTP route | SSE headers, client disconnect, shutdown drain, finalizer behavior |
| Security | Captured responses and logs | Sanitized errors; no credentials, raw provider bodies, or content leakage |

## 3. Case Matrix

| Case | Simulator behavior | Required assertion | Terminal outcome |
|---|---|---|---|
| Normal chunks | Ordered text deltas then completion | All content preserved in order; one `[DONE]` | `Completed` |
| Delayed first chunk | Connect succeeds; first event delayed | Deadline enforced before first public chunk | `FailedBeforeHeaders` or timeout error |
| Slow chunks | Chunks arrive within idle limit but slowly | No coalescing or reordering; total deadline still enforced | `Completed` or `TimedOut` on total deadline |
| Provider disconnect | Connection reset after first delta | No failover; sanitized error or clean termination | `FailedAfterHeaders` |
| Client disconnect | Client closes connection mid-stream | Upstream cancellation observed; permit released | `Cancelled` |
| Idle timeout | No accepted normalized event before idle limit | Stream ends with idle timeout code; permit released | `TimedOut` |
| Total deadline | Active stream exceeds total duration | Total deadline wins over idle activity | `TimedOut` |
| SIGTERM during stream | Shutdown signal with configured drain deadline | Drain or cancel by deadline; no late finalizer work | `ShutdownCancelled` |
| Slow downstream reader | Client reads slowly while outbound queue fills | Deadline-bound sends; bounded memory; no full-response buffering | `FailedAfterHeaders` or clean termination |
| Final usage event | Usage arrives before completion | Usage attached once before finalization; one durable record | `Completed` |

## 4. Framing and Ordering

| Assertion | Requirement |
|---|---|
| Headers | `Content-Type: text/event-stream` and no inappropriate caching |
| Payload | Every `data:` line contains valid JSON matching the documented chunk shape |
| Ordering | Deltas appear in provider event order; role delta precedes content where used |
| Content | Concatenated deltas equal the simulator's scripted content exactly |
| Terminal events | Exactly one finish reason and one final `[DONE]` for success |
| Completion failure | No `[DONE]` when the stream fails before completion |
| Error representation | Before headers use the JSON envelope; after headers use sanitized streaming error or clean termination |
| Correlation | Gateway request ID and trace context are present in captured telemetry |

## 5. Cancellation and Finalization

| Check | Requirement |
|---|---|
| Upstream propagation | Client disconnect reaches the use case, `LlmProvider`, and provider request |
| Stop consuming | No adapter event is processed after cancellation is recorded |
| Permit release | Stream permit released on completion, failure, cancellation, timeout, and shutdown |
| Single finalizer | Exactly one terminal outcome recorded per logical request |
| Late events | Events arriving after finalization are ignored |
| Usage finalization | Partial execution recorded per accounting policy; completion usage attached only when supplied |
| Idempotency | An active duplicate does not start a second stream; no replay after partial output |

## 6. No Switch After Content

Once content has been sent to the client, the gateway must not silently switch providers, start another stream, duplicate content, duplicate billing, or emit a conflicting completion.

| Point | Allowed behavior |
|---|---|
| Before first public chunk | Validate, authenticate, authorize, admit, and retry or fall back under routing policy |
| After first public chunk | Continue only with the current provider stream |
| Provider failure after first chunk | Emit a sanitized streaming error or terminate cleanly |
| Idempotent duplicate after partial output | Do not replay through another provider |

## 7. Bounded Memory

| Bound | Test assertion |
|---|---|
| Provider event size | Oversized event produces a protocol failure, not unbounded growth |
| Delta accumulation | Content and tool-call arguments stop at the configured maximum |
| Outbound SSE queue | Fixed capacity with deadline-bound sends; slow reader cannot grow memory without limit |
| Usage accumulation | Fixed-size summary only |
| Error detail | Gateway-owned sanitized message only |
| Middleware | No component buffers the complete response before or during streaming |

## 8. CI Gates

| Gate | Tests |
|---|---|
| Pull request | Unit mapping, framing, ordering, and terminal-event tests |
| Merge check | Full case matrix with controlled provider streams |
| Merge check | Cancellation, permit release, finalizer, and redaction assertions |
| Scheduled | Long-duration slow-reader and soak variants with bounded resource checks |

## 9. Acceptance

The streaming suite is accepted when every case reaches exactly one terminal outcome, every public chunk is well-formed and ordered, cancellation and shutdown propagate without leaked permits, usage is finalized once, memory stays bounded, and no content already sent is followed by a silent provider switch or continuation.

## 10. Related Documents

- [Streaming and SSE](../04-api/streaming-and-sse.md)
- [Error Responses](../04-api/error-responses.md)
- [Provider Port Contracts](../06-architecture/provider-port-contracts.md)
- [Provider Streaming](../06-architecture/provider-streaming.md)
- [Data Protection and Audit](../11-security/foundations/data-protection-and-audit.md)
- [Streaming Resilience](../13-reliability/streaming-resilience.md)
- [Cancellation Propagation](../13-reliability/cancellation-propagation.md)
- [Concurrency Management](../13-reliability/concurrency-management.md)
- [Metrics Catalog](../18-operations/metrics-catalog.md)
- [Distributed Tracing](../18-operations/distributed-tracing.md)
- [Runbook](../18-operations/runbook.md)
- [Provider Adapter Testing](./provider-adapter-testing.md)
