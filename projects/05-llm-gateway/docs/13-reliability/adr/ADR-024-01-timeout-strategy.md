# ADR-024-01: Timeout Strategy

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-01` from the Step 24 reliability decision list.

## 3. Context

A gateway request can wait on admission queues, policy checks, provider connections, provider generation, retries, failover candidates, streaming responses, and telemetry. Any unbounded wait can convert a single dependency slowdown into exhausted threads, memory growth, and client-side retries that amplify the outage. Timeouts must be coordinated rather than configured independently at each layer, and cancellation must preserve security and budget enforcement.

## 4. Decision

1. The edge assigns one absolute deadline to each request and propagates it through the application context.
2. Every operation computes its effective limit as the minimum of the remaining request deadline and its configured local limit. No child operation may extend its parent deadline.
3. The timeout hierarchy is: request deadline, endpoint or operation limit, queue wait, provider connect or TLS limit, provider response or first-byte limit, stream idle limit, and a small cleanup budget.
4. Retry backoff, failover attempts, and cancellation work consume the same request deadline. A failed primary does not reset the deadline.
5. Each deadline expiry cancels downstream work and releases admission permits, provider permits, streams, and database or cache operations.
6. Timeout classes are recorded separately from provider error classes so slow calls can be distinguished from explicit provider failures.
7. Streaming requests have a first-byte timeout, an idle timeout, and an overall lifetime bound as defined by the streaming policy.
8. Timeout values are versioned configuration, not per-request caller input, and a disabled local timeout never disables the request deadline.
9. Metrics and traces expose deadline remaining, timeout stage, and cancellation reason without exposing request content.

## 5. Consequences

### Positive

1. Requests fail predictably before client patience or instance capacity is exhausted.
2. Retries and failover cannot turn a short incident into a long outage.
3. Slow dependencies are attributable to a specific timeout stage.
4. Cancellation releases capacity promptly for other tenants.

### Negative

1. Deadlines require consistent propagation across all asynchronous boundaries.
2. Conservative limits may abort work that could eventually succeed.
3. Streaming and batch operations need separate tuning.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Independent per-layer timeouts | Effective request time can exceed the sum of all local limits |
| No deadlines with client-side timeouts | Server resources remain occupied after the client gives up |
| Unlimited generation time | A single slow provider call can exhaust gateway capacity |
| Caller-supplied maximum durations | Allows deadline manipulation and inconsistent policy enforcement |

## 7. Related Documents

- [`../timeout-and-deadline-management.md`](../timeout-and-deadline-management.md)
- [`../reliability-architecture.md`](../reliability-architecture.md)
- [`../cancellation-propagation.md`](../cancellation-propagation.md)
- [`ADR-024-02: Retry Policy`](ADR-024-02-retry-policy.md)
- [`ADR-024-05: Provider Failover`](ADR-024-05-provider-failover.md)
- `docs/18-operations/slo-sli-error-budget.md`
