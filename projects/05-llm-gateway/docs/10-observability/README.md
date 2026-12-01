# Gateway Observability, Monitoring, and Distributed Tracing

## 1. Purpose

This directory defines the production observability design for `llm-gateway`.

The central requirement: every inference request must be traceable across internal components and external provider calls without exposing sensitive data.

The gateway must provide visibility into:

1. Incoming inference requests.
2. Authentication and authorization.
3. Tenant identification.
4. Model resolution.
5. Provider selection.
6. Routing decisions.
7. Rate-limit enforcement.
8. Provider requests and responses.
9. Retry and fallback execution.
10. Token consumption.
11. Cost calculations.
12. Request latency.
13. Errors and timeouts.
14. Configuration changes.
15. Provider health.

## 2. Documentation Map

| Document | Covers |
|---|---|
| `observability-architecture.md` | Three pillars, pipeline, technology choices, failure isolation |
| `structured-logging.md` | JSON logs, categories, levels, sensitive-data policy |
| `metrics-strategy.md` | HTTP, LLM, provider, infrastructure metrics and cardinality |
| `distributed-tracing.md` | Inference lifecycle spans, retries, fallbacks |
| `request-correlation.md` | Request IDs, trace IDs, W3C Trace Context |
| `opentelemetry-rust.md` | Rust crates, instrumentation, exporters, shutdown |
| `llm-observability.md` | LLM-specific dimensions and streaming measurements |
| `token-and-cost-tracking.md` | Token usage, pricing versions, cost formula |
| `provider-monitoring.md` | Provider metrics, error taxonomy, health |
| `circuit-breaker-monitoring.md` | Breaker states, transitions, runtime state boundary |
| `slis-slos-error-budgets.md` | SLIs, SLOs, error budget policy |
| `alerting-and-incidents.md` | Alerts, incident workflow, investigation |
| `tenant-observability.md` | Platform, organization, tenant access boundaries |
| `admin-dashboard-integration.md` | Admin Observability module and investigation screens |
| `telemetry-data-architecture.md` | Operational telemetry versus business usage data |
| `performance-and-reliability.md` | Bounded export, sampling, backpressure, isolation |
| `testing-strategy.md` | Instrumentation, reliability, security, performance tests |
| `adr/` | Architecture Decision Records for Step 21 |

## 3. Relationship to Existing Documentation

| Existing area | Role |
|---|---|
| `docs/18-operations/` | Operational runbooks and concise monitoring reference |
| `docs/08-admin-control-plane/` | Control-plane endpoints and admin application structure |
| `docs/09-configuration-management/` | Versioned configuration and applied-version status |
| `docs/12-deployment/` | Deployment events and release verification signals |
| `docs/10-observability/` | Authoritative detailed observability architecture |

This directory extends, rather than replaces, `docs/18-operations/`.

## 4. Canonical Principles

1. Logs answer “what happened”.
2. Metrics answer “how much / how often”.
3. Traces answer “where / why”.
4. Logs, metrics, and traces are correlated by request ID and trace ID.
5. OpenTelemetry is the vendor-neutral telemetry standard.
6. `tracing` is the Rust instrumentation API.
7. Prometheus-compatible metrics use low-cardinality labels.
8. Telemetry export is asynchronous, bounded, and failure-isolated.
9. Business usage records are distinct from operational telemetry.
10. Tenant authorization is enforced in the backend for every observability query.
11. Secrets, prompts, completions, and authorization headers are not logged by default.

## 5. ADR Numbering Note

The brief lists ten governance decision IDs and five requested ADR files. The five requested filenames are preserved. Each requested file states the canonical governance IDs it records. Additional ADR documents cover the remaining governance decisions without reusing numeric filename prefixes.

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-021-01 | OpenTelemetry as telemetry standard | `adr/ADR-021-01-opentelemetry.md` | Proposed |
| ADR-021-02 | Structured logging with `tracing` | `adr/ADR-021-structured-logging.md` | Proposed |
| ADR-021-03 | Prometheus metrics | `adr/ADR-021-02-prometheus.md` | Proposed |
| ADR-021-04 | Grafana Loki and Tempo | `adr/ADR-021-loki-tempo.md` | Proposed |
| ADR-021-05 | Distributed trace context propagation | `adr/ADR-021-03-distributed-tracing.md` | Proposed |
| ADR-021-06 | Observability and usage data separation | `adr/ADR-021-04-usage-data-separation.md` | Proposed |
| ADR-021-07 | Trace sampling strategy | `adr/ADR-021-sampling.md` | Proposed |
| ADR-021-08 | Telemetry failure isolation | `adr/ADR-021-05-telemetry-failure-isolation.md` | Proposed |
| ADR-021-09 | Tenant-level observability boundaries | `adr/ADR-021-tenant-boundaries.md` | Proposed |
| ADR-021-10 | SLI/SLO definitions | `adr/ADR-021-slos.md` | Proposed |

## 6. Implementation Roadmap

| Stage | Implementation | Expected outcome |
|---|---|---|
| 1 | Structured logging | JSON application logs |
| 2 | Request correlation | Request and trace IDs |
| 3 | OpenTelemetry setup | Trace instrumentation |
| 4 | HTTP instrumentation | Request lifecycle traces |
| 5 | Provider instrumentation | Provider latency and errors |
| 6 | Prometheus metrics | Gateway metrics |
| 7 | Token usage tracking | Accurate usage records |
| 8 | Cost tracking | Pricing-aware calculations |
| 9 | Circuit breaker metrics | Provider resilience visibility |
| 10 | Grafana dashboards | Operational visibility |
| 11 | Loki and Tempo | Centralized logs and traces |
| 12 | Alerting | Operational notifications |
| 13 | SLO monitoring | Reliability measurement |
| 14 | Admin integration | Tenant-aware observability |
| 15 | Reliability testing | Failure isolation and performance |

## 7. Acceptance Criteria

- [x] Logs, metrics, and traces are designed.
- [x] OpenTelemetry integration is specified.
- [x] Structured logging is defined.
- [x] Request and trace correlation is defined.
- [x] Provider operations are traceable.
- [x] Retry and fallback operations are observable.
- [x] LLM-specific metrics are defined.
- [x] Token and cost tracking are designed.
- [x] Provider health monitoring is defined.
- [x] Circuit breaker monitoring is defined.
- [x] SLI, SLO, and error budgets are established.
- [x] Alerting and incident management are documented.
- [x] Tenant-level observability is secured.
- [x] Admin dashboard integration is designed.
- [x] Telemetry failure does not interrupt inference.
- [x] Security and data retention requirements are documented.
- [x] Testing strategy is defined.

## 8. Related Documents

- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/runbook.md`
- `docs/08-admin-control-plane/health-and-monitoring.md`
- `docs/09-configuration-management/configuration-snapshots.md`
- `docs/12-deployment/deployment-observability.md`
- `docs/13-reliability/reliability-observability.md`
- `docs/13-reliability/reliability-sli-slo.md`
- `docs/14-performance/performance-observability.md`
