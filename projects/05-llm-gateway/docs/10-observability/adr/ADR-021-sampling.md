# ADR-021-08: Use Head and Tail Sampling for Traces

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-07` from the Step 21 decision list.

## 3. Context

Tracing every successful inference can be expensive. Operators still need errors and high-latency requests for investigation.

## 4. Decision

Use a layered sampling strategy:

1. Head sampling reduces routine success traces.
2. Tail sampling retains error and high-latency traces.
3. Sampling configuration is versioned.
4. Metrics and usage records are never sampled.
5. Sampling must not expose tenant data across boundaries.

## 5. Consequences

### Positive

1. Controlled trace storage cost.
2. Important failures remain visible.
3. Tunable by workload.
4. Metrics remain complete.

### Negative

1. Tail sampling requires collector state.
2. Sampling rules need careful testing.
3. Some routine traces will be absent.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Trace everything | Excessive cost |
| Error-only tracing | No latency baseline |
| Random sampling only | Misses rare failures |

## 7. Related Documents

- `docs/10-observability/distributed-tracing.md`
- `docs/10-observability/performance-and-reliability.md`
- `docs/10-observability/metrics-strategy.md`
