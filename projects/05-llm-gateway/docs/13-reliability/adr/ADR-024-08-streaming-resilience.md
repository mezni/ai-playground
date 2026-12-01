# ADR-024-08: Streaming Resilience

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-08` from the Step 24 reliability decision list.

## 3. Context

Streaming responses are long-lived, hold provider and gateway resources, and may expose partial output to a client. A stalled provider, slow client, or disconnected client can keep those resources occupied. Reliability behavior for streams differs from ordinary requests because once output is committed, the request cannot be replayed transparently.

## 4. Decision

1. Every stream inherits the request deadline and additionally uses a first-byte timeout and an idle timeout configured by operation class.
2. Client disconnect, deadline expiry, explicit cancellation, administrative shutdown, or provider failure cancels the upstream provider call and releases stream, provider, and tenant permits.
3. No failover or retry may switch providers after any response byte or stream chunk has been committed to the client.
4. A pre-output failure follows the retry, budget, breaker, and failover rules. A post-output failure terminates the stream with a typed error and records partial completion; the client may start a new request under documented idempotency rules.
5. Client backpressure is bounded by a small configured buffer. A client that does not consume within the idle policy is disconnected rather than allowed to grow memory without limit.
6. Partial output is never recorded as a successful complete response, and provider-specific content is not recombined across attempts.
7. Provider keepalive events count as progress only when they advance the streaming protocol; they do not renew the idle timer indefinitely without meaningful data.
8. Cancellation cleanup closes provider connections, finalizes spans, counters, and usage records, and releases bulkhead permits even when the client is gone.
9. Metrics and traces capture first-byte latency, stream duration, completion state, reset reason, cancellation source, and emitted chunk count without capturing content.

## 5. Consequences

### Positive

1. Stalled or abandoned streams do not leak capacity.
2. Clients never see output from multiple providers in a single stream.
3. Backpressure protects memory and provider connections.
4. Failures are distinguishable from normal completion.

### Negative

1. Idle timeout tuning must account for legitimate slow generation.
2. Mid-stream recovery requires client cooperation.
3. Accurate cleanup is required across every cancellation path.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| No stream deadline | A single stalled generation can hold resources indefinitely |
| Transparent mid-stream provider switch | Produces mixed, duplicated, or inconsistent output |
| Unbounded client buffers | Converts slow readers into memory exhaustion |
| Ignore client disconnect | Wastes provider capacity and delays cancellation |

## 7. Related Documents

- [`../streaming-resilience.md`](../streaming-resilience.md)
- [`../cancellation-propagation.md`](../cancellation-propagation.md)
- [`../timeout-and-deadline-management.md`](../timeout-and-deadline-management.md)
- [`ADR-024-05: Provider Failover`](ADR-024-05-provider-failover.md)
- [`ADR-024-09: Idempotency`](ADR-024-09-idempotency.md)
- `docs/18-operations/distributed-tracing.md`
