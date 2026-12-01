# Observability Architecture

## 1. Purpose

Define how operators and developers understand `llm-gateway` behavior without collecting unnecessary sensitive customer data.

The architecture uses three complementary pillars:

| Pillar | Question it answers | Implementation |
|---|---|---|
| Logs | What happened? | Structured events via `tracing` |
| Metrics | How often and how much? | Prometheus-compatible counters, gauges, histograms |
| Traces | Where did time go, and which components were involved? | OpenTelemetry spans |

## 2. Architecture

```text
Gateway Services
    API · Application · Routing · Provider adapters · Background workers
                 |
                 v
Instrumentation
    Logs ─────── Structured events
    Metrics ──── Counters and histograms
    Traces ───── Request spans
                 |
                 v
Observability Backend
    OpenTelemetry Collector · Prometheus · Grafana · Log storage · Trace storage
                 |
                 v
Operations and Admin Web App
    Dashboards · Alerts · Provider health · Investigations · Cost analysis
```

The gateway depends on instrumentation abstractions, not on Prometheus, Grafana, or a tracing vendor. OpenTelemetry provides the portable collection model.

## 3. Instrumentation by Layer

| Layer | What to instrument |
|---|---|
| API | HTTP request count, status, latency, authentication failures |
| Application | Use-case duration, validation failures, execution outcomes |
| Routing | Route selection, eligible providers, fallback attempts |
| Provider adapter | Provider latency, errors, rate limits, usage |
| Streaming | Time to first token, stream duration, interruptions |
| Persistence | Database latency, query failures, connection pool |
| Background workers | Outbox processing, retries, job failures |
| Security | Authentication, authorization, and audit events |

Domain entities must not contain telemetry exporters or vendor-specific monitoring types. Domain events can express meaningful business occurrences; application and infrastructure instrumentation observes their execution.

## 4. Ownership

| Responsibility | Owner |
|---|---|
| Request correlation | API middleware |
| Use-case spans | Application layer |
| Route selection metrics | Routing application service |
| Provider latency and errors | Provider adapter |
| HTTP server metrics | API infrastructure |
| Database metrics | Persistence adapter |
| Outbox metrics | Background worker |
| Redaction policy | Security and observability infrastructure |
| Export configuration | Observability infrastructure |

## 5. Telemetry Pipeline

```text
Rust Gateway
     |
     | OTLP
     v
OpenTelemetry Collector
     |
     +------------------+
     |                  |
     v                  v
Metrics Backend     Trace Backend
Prometheus          Tempo / Jaeger
     |
     v
Grafana

Structured Logs
     |
     v
Log Backend
Loki / equivalent
```

The collector is separate from the gateway. It centralizes export, filtering, and routing. Telemetry export failures must not fail inference requests. Use bounded queues and explicit sampling policies to prevent telemetry overload.

## 6. Proposed Observability Crate

```text
crates/
├── application/
│   └── src/
│       └── ...
├── infrastructure/
│   └── src/
│       └── ...
├── observability/
│   └── src/
│       ├── lib.rs
│       ├── logging.rs
│       ├── metrics.rs
│       ├── tracing.rs
│       ├── correlation.rs
│       ├── redaction.rs
│       └── config.rs
└── api/
    └── src/
        └── middleware/
            ├── request_id.rs
            └── telemetry.rs
```

The observability crate contains reusable instrumentation helpers and configuration. It must not contain business rules.

## 7. Recommended Libraries

| Library | Purpose |
|---|---|
| `tracing` | Structured instrumentation |
| `tracing-subscriber` | Subscriber and log formatting |
| `tracing-appender` | File appender where appropriate |
| `opentelemetry` | Telemetry API |
| `opentelemetry_sdk` | SDK and processors |
| `tracing-opentelemetry` | Bridge tracing spans to OpenTelemetry |
| `opentelemetry-otlp` | OTLP exporter |
| `metrics` | Application metrics facade |
| `metrics-exporter-prometheus` | Prometheus-compatible exporter |
| `axum` | HTTP middleware and metrics endpoint |
| `reqwest` | Outbound provider instrumentation |

Check library compatibility and versions before implementation. Prefer a small number of instrumentation abstractions over overlapping telemetry systems.

## 8. Operational Endpoints

The API exposes `GET /metrics` as a restricted Prometheus endpoint. Health endpoints are defined in `docs/04-api/api-architecture.md`. Administrative health and analytics views consume these telemetry sources without owning provider health state; see `docs/08-admin-control-plane/health-and-monitoring.md` and `docs/08-admin-control-plane/usage-and-analytics.md`.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-01 | Use structured `tracing` logs | Proposed |
| DEC-018-02 | Use OpenTelemetry for distributed tracing | Proposed |
| DEC-018-03 | Use Prometheus-compatible metrics | Proposed |
| DEC-018-04 | Use OTLP for telemetry transport | Proposed |
| DEC-018-05 | Use an OpenTelemetry Collector | Proposed |
| DEC-018-06 | Use Grafana for dashboards | Proposed |
| DEC-018-07 | Use Tempo or Jaeger for trace storage | Proposed |
| DEC-018-08 | Use Loki or equivalent for log storage | Proposed |
| DEC-018-09 | Correlate with request ID and W3C Trace Context | Proposed |
| DEC-018-13 | Keep telemetry vendor dependencies out of the domain | Proposed |
| DEC-018-14 | Instrument by architectural layer | Proposed |

## 10. Related Documents

Detailed design: `docs/10-observability/README.md`.

- `docs/10-observability/README.md`
- `docs/10-observability/observability-architecture.md`
- `docs/18-operations/structured-logging.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/08-admin-control-plane/health-and-monitoring.md`
- `docs/08-admin-control-plane/usage-and-analytics.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `docs/18-operations/slo-sli-error-budget.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/observability-security.md`
- `docs/18-operations/runbook.md`
- `docs/04-api/api-architecture.md`
