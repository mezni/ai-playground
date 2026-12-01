# ADR-021-01: Use OpenTelemetry as the Telemetry Standard

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-01` from the Step 21 decision list.

## 3. Context

The gateway needs traces, metrics, and logs with consistent semantics. Vendor-specific instrumentation would make provider changes and backend changes expensive.

## 4. Decision

Use OpenTelemetry as the vendor-neutral standard for telemetry:

1. Use `tracing` as the Rust instrumentation API.
2. Bridge spans through `tracing-opentelemetry`.
3. Export over OTLP through an OpenTelemetry Collector.
4. Expose Prometheus-compatible metrics for scraping.
5. Keep domain code free of SDK dependencies.

## 5. Consequences

### Positive

1. Vendor-neutral instrumentation.
2. Consistent trace, metric, and log semantics.
3. Easier backend migration.
4. Rich Rust ecosystem support.

### Negative

1. Additional collector configuration.
2. Operational skill requirement.
3. SDK upgrades require review.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Direct vendor SDK | Vendor lock-in |
| Custom telemetry format | High maintenance and poor ecosystem support |
| Logs only | Cannot diagnose distributed latency |

## 7. Related Documents

- `docs/10-observability/observability-architecture.md`
- `docs/10-observability/opentelemetry-rust.md`
- `docs/10-observability/README.md`
