# Observability Architecture

## 1. Purpose

Define the production observability architecture for inference and administrative operations.

## 2. Operator Questions

A failed `POST /v1/chat/completions` must be diagnosable without manual reconstruction:

1. Was the API key valid?
2. Which tenant submitted the request?
3. Which model alias was requested?
4. Which provider was selected?
5. Did routing choose a fallback?
6. Did the provider respond?
7. Was the request retried?
8. How long did each operation take?
9. How many tokens were consumed?
10. What was the estimated cost?
11. Was the failure caused by the gateway or provider?

## 3. Three Pillars

| Pillar | Answers | Primary store |
|---|---|---|
| Logs | What happened? | Loki |
| Metrics | How much / how often? | Prometheus |
| Traces | Where / why? | Tempo |

Unified observability correlates all three using trace IDs, request IDs, and consistent resource attributes.

## 4. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Instrumentation | OpenTelemetry | Standard telemetry |
| Rust logging | `tracing` | Structured application events |
| Trace export | OTLP | Telemetry transport |
| Metrics | Prometheus | Metrics collection |
| Dashboards | Grafana | Visualization |
| Trace storage | Grafana Tempo | Distributed tracing |
| Log storage | Grafana Loki | Centralized logs |
| Alerting | Grafana Alerting / Alertmanager | Notifications |
| Collector | OpenTelemetry Collector | Receive, process, filter, export |
| Error tracking | Sentry, optional | Error investigation |

## 5. Pipeline

```mermaid
flowchart LR
    App[AI applications and agents] --> Gateway[Rust LLM Gateway]
    Gateway --> OTel[OpenTelemetry instrumentation]
    OTel --> Collector[OpenTelemetry Collector]
    Collector --> Loki[(Loki logs)]
    Collector --> Prometheus[(Prometheus metrics)]
    Collector --> Tempo[(Tempo traces)]
    Loki --> Grafana[Grafana dashboards and alerts]
    Prometheus --> Grafana
    Tempo --> Grafana
```

## 6. Failure Isolation

The inference gateway must not depend on the observability platform being available.

1. No synchronous remote telemetry export on the request path.
2. Telemetry queues are bounded.
3. Export failures retry with backoff.
4. Lower-priority telemetry may be dropped under backpressure.
5. Metrics collection remains independent of trace sampling.
6. Shutdown flushes telemetry with a bounded timeout.

Loss of Grafana, Loki, Tempo, or the collector must not interrupt inference whenever possible.

## 7. Instrumentation Boundaries

| Layer | Instrumentation |
|---|---|
| HTTP middleware | Request received, response returned, status, duration |
| Authentication | Success, failure, key category, no key material |
| Authorization | Permission denial and scope |
| Rate limiting | Check result and policy category |
| Routing | Alias, selected provider/model, fallback decision |
| Provider adapter | Request start/end, error category, latency |
| Usage and cost | Token counts, pricing version, cost record |
| Configuration | Applied version, apply failure, reconciliation |
| Infrastructure | Database, Redis, outbox, Tokio runtime |

## 8. Domain and Infrastructure Boundary

Not all telemetry belongs in the domain layer.

| Telemetry | Layer |
|---|---|
| Trace spans | Infrastructure instrumentation |
| Prometheus counters | Infrastructure instrumentation |
| Usage and cost records | Business data |
| Provider health and circuit state | Operational state |
| Request ID and trace context | Cross-cutting value objects |

Domain entities must not depend on OpenTelemetry or Prometheus.

## 9. Collector Responsibilities

1. Receive OTLP logs, metrics, and traces.
2. Apply resource attributes.
3. Redact sensitive fields.
4. Apply tail sampling where configured.
5. Route telemetry to Loki, Prometheus, and Tempo.
6. Emit collector health metrics.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-01 | OpenTelemetry as telemetry standard | Proposed |
| ADR-021-08 | Telemetry failure isolation | Proposed |

## 11. Related Documents

- `README.md`
- `structured-logging.md`
- `metrics-strategy.md`
- `distributed-tracing.md`
- `performance-and-reliability.md`
- `docs/18-operations/observability-architecture.md`
