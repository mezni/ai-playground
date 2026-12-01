# ADR-021-07: Use Grafana Loki and Tempo for Logs and Traces

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-04` from the Step 21 decision list.

## 3. Context

The gateway needs centralized log search and distributed trace storage with Grafana-based investigation.

## 4. Decision

Use Grafana Loki for logs and Grafana Tempo for traces:

1. Collector exports logs to Loki.
2. Collector exports traces to Tempo.
3. Grafana correlates dashboards, logs, metrics, and traces.
4. Retention is policy-driven.
5. Sensitive data is redacted before storage.

## 5. Consequences

### Positive

1. Strong Grafana integration.
2. Trace/log correlation.
3. Operationally familiar tooling.
4. Efficient label-based log indexing.

### Negative

1. Requires collector configuration.
2. Loki label discipline is required.
3. Long-term trace storage has cost implications.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Self-built log store | High maintenance |
| Vendor-only tracing | Vendor lock-in |
| Store traces forever | Costly and often unnecessary |

## 7. Related Documents

- `docs/10-observability/observability-architecture.md`
- `docs/10-observability/distributed-tracing.md`
- `docs/10-observability/structured-logging.md`
