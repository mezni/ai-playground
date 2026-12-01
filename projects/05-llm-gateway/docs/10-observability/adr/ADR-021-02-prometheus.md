# ADR-021-02: Use Prometheus for Metrics

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-03` from the Step 21 decision list. The filename is retained from the requested ADR deliverables.

## 3. Context

The gateway needs a reliable, queryable metrics system for counters, histograms, gauges, dashboards, and alerting.

## 4. Decision

Use Prometheus-compatible metrics:

1. Counters for totals.
2. Histograms for latency.
3. Gauges for current state.
4. Low-cardinality labels only.
5. Expose a metrics endpoint for collection.
6. Route metrics through the OpenTelemetry Collector where appropriate.

## 5. Consequences

### Positive

1. Mature alerting ecosystem.
2. Strong histogram support.
3. Simple operational model.
4. Wide Grafana compatibility.

### Negative

1. Cardinality must be actively controlled.
2. Prometheus is unsuitable for billing records.
3. Long-term storage requires additional planning.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Logs-derived metrics only | Expensive and less reliable |
| Vendor-only metrics | Vendor lock-in |
| Metrics as billing data | Incorrect source of truth |

## 7. Related Documents

- `docs/10-observability/metrics-strategy.md`
- `docs/10-observability/llm-observability.md`
- `docs/10-observability/provider-monitoring.md`
