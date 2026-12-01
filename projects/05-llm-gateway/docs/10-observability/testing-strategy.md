# Testing Strategy

## 1. Purpose

Verify that observability works correctly, preserves privacy, and does not compromise inference reliability.

## 2. Test Matrix

| Level | Focus |
|---|---|
| Unit | Metric names, log fields, span names, redaction |
| Integration | Logs, metrics, traces reach a test collector |
| Contract | Public and admin observability endpoints |
| Security | Sensitive data absent from telemetry |
| Reliability | Export failure isolation |
| Performance | Instrumentation overhead |
| Data | Usage record durability and correctness |
| Operational | Dashboards and alerts use documented values |

## 3. Instrumentation Tests

| Test | Expected result |
|---|---|
| Request lifecycle | Root span and child spans exist |
| Retry | Retry span present with attempt number |
| Fallback | Fallback span present with decision reason |
| Provider failure | Error category recorded |
| Streaming | TTFT and stream duration recorded |
| Usage | Usage record emitted once per successful inference |
| Correlation | Logs and spans share request and trace IDs |

## 4. Security Tests

Verify that telemetry output does not contain:

1. API keys.
2. Provider credentials.
3. Authorization headers.
4. Session tokens.
5. Prompts.
6. Completions.
7. Raw provider error bodies.
8. Literal production-style secret values.

## 5. Reliability Tests

| Scenario | Expected behavior |
|---|---|
| Collector unavailable | Inference succeeds |
| Loki unavailable | Inference succeeds |
| Tempo unavailable | Inference succeeds |
| Prometheus scrape fails | Inference succeeds |
| Telemetry queue full | Low-priority telemetry dropped, inference continues |
| Usage write fails | Retry/durable outbox preserves record |
| Shutdown with exporter down | Bounded flush timeout |

## 6. Performance Tests

1. Measure latency with and without instrumentation.
2. Measure memory under sustained telemetry load.
3. Verify bounded queues.
4. Verify batch exporting.
5. Verify high request concurrency.
6. Verify no synchronous remote export.

## 7. SLO and Alert Tests

1. Metric thresholds trigger expected alerts.
2. Alert labels match documented values.
3. Dashboards render expected panels.
4. Error budget calculations match formulas.
5. Alert payloads contain no sensitive data.

## 8. Tenant Isolation Tests

| Test | Expected result |
|---|---|
| Tenant A queries Tenant B request | Denied |
| Platform admin queries global view | Allowed with permission |
| User without permission queries telemetry | Denied |
| Export includes foreign tenant | Denied |
| Field-level redaction disabled by tenant | Not possible |

## 9. Usage Accuracy Tests

1. Provider-reported tokens dominate estimates.
2. Pricing version captured.
3. Cost calculation uses decimal-safe arithmetic.
4. Duplicate usage events detected.
5. Streaming final usage event handled.
6. Missing usage information marked as gap.

## 10. Acceptance Scenarios

| Scenario | Acceptance |
|---|---|
| Failed provider call | Trace shows provider error and retry/fallback |
| High latency | Metrics and traces identify slow provider |
| Client asks for request status | Admin can search by request ID |
| Telemetry platform down | Inference remains available |
| Tenant requests own usage | Authorized data returned |
| Tenant requests another tenant data | Denied and audited |

## 11. Related Documents

- `structured-logging.md`
- `metrics-strategy.md`
- `distributed-tracing.md`
- `performance-and-reliability.md`
- `tenant-observability.md`
