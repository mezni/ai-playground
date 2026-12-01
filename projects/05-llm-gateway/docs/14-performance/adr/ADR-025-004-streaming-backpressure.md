# ADR-025-004: Bounded Buffers and Streaming Backpressure

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-025-004` and `ADR-025-008` from the Step 25 performance decision list.

## 3. Context

Streaming responses deliver tokens over an extended period. A slow or disconnected client can cause token events to accumulate faster than they are consumed. Without bounded buffers and queues, memory grows with the number and duration of streams, time-to-first-token and inter-token latency degrade, and a few slow consumers can affect unrelated traffic.

Workloads differ substantially: short non-streaming completions, long generations, embeddings, tool-calling, admin traffic, and streams with very different output rates. Realistic k6 load tests are required to validate that buffer limits, pause behavior, and cancellation work under these conditions rather than only under a uniform synthetic stream.

## 4. Decision

1. Every stream uses a bounded channel with a fixed capacity and a defined high-water mark derived from the immutable runtime snapshot in [`ADR-025-005`](ADR-025-005-capacity-planning.md). Unbounded buffers and unbounded queues are prohibited.
2. When a downstream consumer falls behind, the gateway applies backpressure: it stops reading from the provider stream where flow control allows, pauses token forwarding, and keeps the producer waiting within the request deadline. The gateway does not silently discard tokens.
3. If the deadline expires, buffer pressure cannot be relieved, or the client disconnects, the stream is cancelled and cleaned up with a typed terminal condition. Provider resources and in-flight slots from [`ADR-025-003`](ADR-025-003-bounded-concurrency.md) are released promptly.
4. Request and response payload sizes, event sizes, and buffered token counts are bounded. Oversized payloads are rejected before they enter a queue, and telemetry records the rejection without recording payload content.
5. Streaming work remains non-blocking. Buffer operations do not run blocking calls on Tokio worker threads, as required by [`ADR-025-001`](ADR-025-001-async-io.md), and transport reuse follows [`ADR-025-002`](ADR-025-002-connection-pooling.md).
6. Buffer occupancy, pause duration, cancellation reasons, dropped or rejected events, active stream count, time to first token, and inter-token latency are measured with bounded label cardinality. Buffer waiting and pause time are recorded as gateway overhead and are never attributed to provider generation latency, consistent with [`ADR-025-001`](ADR-025-001-async-io.md).
7. Fairness rules prevent a small number of slow streams from consuming global buffer or worker capacity at the expense of other tenants.
8. k6 load tests model realistic workloads from [`../workload-modeling.md`](../workload-modeling.md): short, long, streaming, embeddings, tool-calling, and admin traffic at normal, peak, and overload levels. Scenarios include slow consumers, abrupt disconnects, stream-heavy mixes, spikes, and soak durations.
9. k6 results validate bounded memory, stable time to first token and inter-token latency, correct cancellation, and adherence to the SLOs in [`../performance-requirements.md`](../performance-requirements.md). Criterion component baselines from [`ADR-025-002`](ADR-025-002-connection-pooling.md) and release gates from [`ADR-025-003`](ADR-025-003-bounded-concurrency.md) complement these end-to-end checks.

## 5. Consequences

### Positive

1. Memory consumption stays proportional to configured limits rather than client speed.
2. Slow consumers are contained without silently corrupting responses.
3. Streaming-specific latency and pressure signals are observable.
4. Realistic k6 scenarios expose problems that uniform synthetic traffic misses.

### Negative

1. Backpressure may reduce effective provider throughput for slow clients.
2. Buffer capacities and high-water marks need workload-specific tuning.
3. Cancellation and cleanup paths add test complexity.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Unbounded stream buffers | Memory grows without limit as clients slow down |
| Silent token dropping | Produces incorrect or incomplete responses |
| Client polling instead of streaming | Changes the API contract and increases request overhead |
| Fully synchronous forwarding | Blocks workers and couples producer speed to client speed |
| Uniform synthetic k6 streams only | Fails to represent real workload mix and slow-consumer behavior |

## 7. Related Documents

- [`../streaming-performance.md`](../streaming-performance.md)
- [`../backpressure-and-queues.md`](../backpressure-and-queues.md)
- [`../memory-management.md`](../memory-management.md)
- [`../workload-modeling.md`](../workload-modeling.md)
- [`../load-testing-strategy.md`](../load-testing-strategy.md)
- [`../stress-and-soak-testing.md`](../stress-and-soak-testing.md)
- [`ADR-025-001: Asynchronous I/O for Network-Bound Operations`](ADR-025-001-async-io.md)
- [`ADR-025-002: Shared HTTP Clients and Connection Pools`](ADR-025-002-connection-pooling.md)
- [`ADR-025-003: Bounded Gateway, Tenant, and Provider Concurrency`](ADR-025-003-bounded-concurrency.md)
- [`ADR-025-005: Immutable Runtime Snapshots and Multi-Signal Capacity Planning`](ADR-025-005-capacity-planning.md)
