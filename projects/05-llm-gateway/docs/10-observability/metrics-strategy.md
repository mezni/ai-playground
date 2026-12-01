# Metrics Strategy

## 1. Purpose

Define Prometheus-compatible metrics for gateway, LLM, provider, and infrastructure behavior.

## 2. Naming Rules

1. Counters end with `_total`.
2. Durations end with `_seconds` and use histograms.
3. Gauges describe current state.
4. Labels are lowercase snake_case.
5. Metric names include the owning subsystem prefix where useful.

## 3. HTTP Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_http_requests_total` | Counter | Total HTTP requests |
| `gateway_http_request_duration_seconds` | Histogram | Request duration |
| `gateway_http_requests_in_flight` | Gauge | Active requests |
| `gateway_http_errors_total` | Counter | HTTP errors |

Labels: `method`, `route`, `status_class`.

## 4. LLM Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_inference_requests_total` | Counter | Inference requests |
| `gateway_inference_duration_seconds` | Histogram | Inference duration |
| `gateway_inference_input_tokens_total` | Counter | Input tokens |
| `gateway_inference_output_tokens_total` | Counter | Output tokens |
| `gateway_provider_errors_total` | Counter | Provider errors |
| `gateway_provider_retries_total` | Counter | Retry attempts |
| `gateway_provider_fallbacks_total` | Counter | Fallback executions |

Labels: `provider`, `model_family`, `status`, `streaming`.

## 5. Provider Metrics

| Metric | Description |
|---|---|
| `gateway_provider_requests_total` | Requests per provider |
| `gateway_provider_duration_seconds` | Provider latency |
| `gateway_provider_errors_total` | Provider failures and timeouts |
| `gateway_provider_circuit_breaker_state` | Circuit breaker state |

Labels: `provider`, `error_category`, `status`.

## 6. Infrastructure Metrics

Monitor:

1. CPU utilization.
2. Memory consumption.
3. Network throughput.
4. Database connection pool usage.
5. Database query latency.
6. Redis availability.
7. Outbox queue depth.
8. Event publication failures.
9. Tokio runtime saturation.
10. HTTP connection pool utilization.

## 7. Cardinality Rules

Bad:

```text
gateway_inference_requests_total{request_id="req_123456", api_key="sk-123456", prompt="..."}
```

Good:

```text
gateway_inference_requests_total{provider="openai", model_family="model-a", status="success"}
```

1. Never use request IDs as labels.
2. Never use API keys, credentials, prompts, or completions as labels.
3. Avoid unrestricted tenant IDs and user IDs as labels.
4. Use bounded enum labels.
5. Use logs, traces, and analytical storage for per-tenant investigation.

## 8. Histogram Buckets

Initial buckets for request duration:

```text
0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30, 60
```

Provider latency may use a separate bucket set. Buckets are reviewed against workload data.

## 9. Exemplars

Where supported, attach exemplars linking histogram observations to trace IDs. Exemplars must not leak sensitive attributes.

## 10. Measurement Boundaries

1. `gateway_http_request_duration_seconds` measures full HTTP request duration.
2. `gateway_inference_duration_seconds` measures logical inference execution.
3. `gateway_provider_duration_seconds` measures adapter-to-provider calls.
4. Gateway processing overhead is measured separately from provider execution.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Metric registration and label validation |
| Integration | `/metrics` endpoint exposes expected metrics |
| Security | No secret or high-cardinality labels |
| Performance | Metric recording overhead is bounded |
| Operational | Dashboards use documented metric names |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-03 | Prometheus metrics | Proposed |
| ADR-021-07 | Trace sampling is independent from metrics | Proposed |

## 13. Related Documents

- `docs/18-operations/metrics-catalog.md`
- `llm-observability.md`
- `provider-monitoring.md`
- `performance-and-reliability.md`
