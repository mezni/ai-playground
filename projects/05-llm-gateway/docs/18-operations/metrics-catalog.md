# Metrics Catalog

## 1. Purpose

Define metric names, types, labels, and meanings for `llm-gateway`. Names in this catalog are canonical across all architecture docs.

Use Prometheus-compatible metrics. Prefer OpenTelemetry metrics instrumentation with a Prometheus exporter or collector pipeline. The restricted endpoint is `GET /metrics`.

## 2. Label Rules

Good labels have bounded cardinality:

```text
provider="openai"
operation="chat_completion"
status="success"
environment="production"
```

Avoid:

```text
request_id="req_12345"
tenant_id="tenant_9382"
user_id="user_19283"
prompt="Explain DDD"
```

Request IDs, tenant references, and user identifiers belong in logs and traces. Tenant-level cost reporting belongs in usage records, not Prometheus labels.

## 3. HTTP Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_http_requests_total` | Counter | Total HTTP requests |
| `gateway_http_request_duration_seconds` | Histogram | HTTP request duration |
| `gateway_http_requests_in_flight` | Gauge | Active HTTP requests |
| `gateway_http_errors_total` | Counter | Failed HTTP requests |

Suggested bounded labels: `method`, `route_template`, `status_class`, `environment`.

## 4. Inference Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_inference_requests_total` | Counter | Inference executions |
| `gateway_inference_duration_seconds` | Histogram | End-to-end inference duration |
| `gateway_inference_input_tokens_total` | Counter | Input tokens processed |
| `gateway_inference_output_tokens_total` | Counter | Output tokens generated |
| `gateway_inference_failures_total` | Counter | Failed inference executions |
| `gateway_inference_time_to_first_token_seconds` | Histogram | Time until first generated token |

Suggested labels: `public_model`, `operation`, `status`, `stream`.

## 5. Provider Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_provider_requests_total` | Counter | Requests per provider |
| `gateway_provider_duration_seconds` | Histogram | Provider request duration |
| `gateway_provider_errors_total` | Counter | Provider failures |
| `gateway_provider_retries_total` | Counter | Provider retry attempts |
| `gateway_provider_fallbacks_total` | Counter | Routing fallback attempts |
| `gateway_provider_rate_limits_total` | Counter | Provider rate-limit responses |
| `gateway_provider_success_total` | Counter | Successful provider requests |
| `gateway_provider_circuit_breaker_state` | Gauge | Circuit breaker state |
| `gateway_provider_in_flight` | Gauge | Active provider requests |

Suggested labels: `provider`, `operation`, `error_code`, `attempt_class`.

## 6. Streaming Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_streams_started_total` | Counter | Streams initiated |
| `gateway_streams_completed_total` | Counter | Streams completed |
| `gateway_streams_interrupted_total` | Counter | Streams interrupted |
| `gateway_stream_time_to_first_token_seconds` | Histogram | First-token latency |
| `gateway_stream_duration_seconds` | Histogram | Total stream duration |
| `gateway_stream_active` | Gauge | Active streams |

Suggested labels: `provider`, `public_model`, `outcome`.

## 7. Infrastructure Metrics

Monitor:

- Database connection pool utilization.
- Database query latency.
- Database connection failures.
- Outbox backlog and oldest event age.
- Background worker failures.
- Memory and CPU utilization.
- Network connection failures.
- Queue or task backlog, if introduced later.

Existing outbox and event metric names are canonical and must be reused:

| Metric | Description |
|---|---|
| `outbox_pending_events` | Events waiting to be published |
| `outbox_publish_failures_total` | Failed publication attempts |
| `outbox_publish_duration_seconds` | Publication duration |
| `event_consumer_failures_total` | Consumer failures |
| `event_processing_duration_seconds` | Consumer processing duration |
| `event_duplicate_deliveries_total` | Duplicate deliveries |
| `event_dlq_messages` | Dead-lettered events |

See `docs/06-architecture/event-driven-communication.md`.

## 8. Latency Breakdown

| Measurement | Meaning |
|---|---|
| Gateway latency | Total time spent processing the request |
| Routing latency | Time to select a route |
| Provider connection latency | Time to establish the provider connection |
| Time to first token | Time until first generated content |
| Generation duration | Time spent receiving generated content |
| Total inference duration | Complete inference execution time |

For streaming, distinguish time to first byte from time to first meaningful token.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-03 | Use Prometheus-compatible metrics | Proposed |
| DEC-018-14 | Instrument by architectural layer | Proposed |
| DEC-018-15 | Measure LLM-specific latency and token usage | Proposed |
| DEC-018-16 | Track streaming lifecycle with dedicated metrics | Proposed |

## 10. Related Documents

Detailed design: `docs/10-observability/metrics-strategy.md`.

- `docs/10-observability/metrics-strategy.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/slo-sli-error-budget.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `docs/18-operations/distributed-tracing.md`
