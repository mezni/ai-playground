# Token and Cost Tracking

## 1. Purpose

Define token usage collection and cost calculation without conflating telemetry with billing data.

## 2. Principles

1. Token usage is business data, not merely a metric.
2. Usage records are not sampled.
3. Provider-reported token counts are preferred.
4. Estimated counts are labeled as estimates.
5. Pricing versions are captured with each calculated cost.
6. Monetary values use decimal-safe arithmetic.

## 3. Usage Record

```json
{
  "usage_id": "use_123",
  "request_id": "req_123",
  "trace_id": "abc123",
  "tenant_id": "tenant_001",
  "provider": "openai",
  "model": "model-a",
  "pricing_version": "pv_2026_11",
  "input_tokens": 1250,
  "output_tokens": 380,
  "cached_input_tokens": 0,
  "reasoning_tokens": 0,
  "cost_input": "0.001250",
  "cost_output": "0.003040",
  "cost_total": "0.004290",
  "currency": "USD",
  "source": "provider_reported",
  "created_at": "2026-11-29T15:00:00Z"
}
```

## 4. Cost Formula

```text
input_cost = input_tokens / 1000 * input_price_per_1k
output_cost = output_tokens / 1000 * output_price_per_1k
cached_input_cost = cached_input_tokens / 1000 * cached_input_price_per_1k
reasoning_cost = reasoning_tokens / 1000 * reasoning_price_per_1k

total_cost = input_cost + output_cost + cached_input_cost + reasoning_cost
```

## 5. Pricing Ownership

1. Pricing metadata belongs to Usage & Billing.
2. Provider adapters do not calculate customer cost.
3. Provider pricing changes create a new pricing version.
4. In-flight requests use the pricing version selected for that request.
5. Historical cost records are never rewritten.

## 6. Sources

| Source | Treatment |
|---|---|
| Provider usage response | Preferred |
| Gateway tokenization estimate | Marked `estimated` |
| Streaming final usage event | Preferred when provided |
| No usage information | Record gap; do not invent authoritative values |

## 7. Reliability Rules

1. Emit usage records through the outbox or equivalent durable mechanism.
2. Retry failed usage writes.
3. Never lose a successful inference usage record because telemetry export failed.
4. Reconciliation jobs compare gateway usage to provider billing exports where available.
5. Duplicate detection uses request ID and provider request identity.

## 8. Observability Metrics

| Metric | Description |
|---|---|
| `gateway_inference_input_tokens_total` | Aggregated input tokens |
| `gateway_inference_output_tokens_total` | Aggregated output tokens |
| `usage_records_written_total` | Usage records persisted |
| `usage_write_failures_total` | Failed usage writes |

Metrics provide aggregate visibility; the usage record remains the source of truth for reporting and billing inputs.

## 9. Tenant Reporting

1. Tenant dashboards query usage records through authorized backend APIs.
2. Platform-wide cost aggregation may use analytical storage.
3. Provider cost and customer billing are distinct concepts.
4. Cost estimates are labeled in user-facing views.

## 10. Security

Usage records must not contain prompts, completions, credentials, or raw provider responses.

## 11. Related Documents

- `llm-observability.md`
- `telemetry-data-architecture.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `docs/08-admin-control-plane/usage-and-analytics.md`
