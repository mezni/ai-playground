# ADR-021-03: Standardize Distributed Trace Context Propagation

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-05` from the Step 21 decision list. The filename is retained from the requested ADR deliverables.

## 3. Context

An inference request crosses HTTP middleware, authentication, routing, provider adapters, usage calculation, and external calls. Without propagated context, these operations cannot be correlated.

## 4. Decision

Use W3C Trace Context:

1. Accept `traceparent` from trusted or validated callers.
2. Continue valid trace context.
3. Start a new trace when context is absent or invalid.
4. Attach request IDs to logs and spans.
5. Propagate context to downstream services where supported.
6. Never use trace context as an identity or authorization mechanism.

## 5. Consequences

### Positive

1. End-to-end request visibility.
2. Cross-service correlation.
3. Standard trace format.
4. Better incident investigation.

### Negative

1. Invalid incoming context must be validated.
2. Trust-boundary policy required.
3. Async propagation must be tested.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Request ID only | Cannot show operation hierarchy |
| Proprietary headers | Poor interoperability |
| No propagation | Unacceptable diagnostic gap |

## 7. Related Documents

- `docs/10-observability/distributed-tracing.md`
- `docs/10-observability/request-correlation.md`
- `docs/10-observability/llm-observability.md`
