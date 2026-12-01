# LLM Observability

## 1. Purpose

Define observability dimensions unique to LLM inference requests.

## 2. Request Dimensions

| Dimension | Examples |
|---|---|
| Provider | `openai`, `anthropic` |
| Model | Provider model identifier |
| Model family | Grouped model category |
| Model alias | Public alias |
| Tenant | Tenant identifier |
| Modality | Text, vision, tools |
| Streaming | `true`, `false` |
| Status | Success, error, timeout |
| Retry count | Number of retries |
| Fallback used | Boolean |
| Configuration version | Applied configuration revision |
| Cost category | Reported, estimated |

## 3. Non-Streaming Metrics

| Metric | Meaning |
|---|---|
| `gateway_inference_requests_total` | Inference requests |
| `gateway_inference_duration_seconds` | End-to-end inference duration |
| `gateway_inference_input_tokens_total` | Input tokens |
| `gateway_inference_output_tokens_total` | Output tokens |
| `gateway_provider_errors_total` | Provider failures |
| `gateway_provider_retries_total` | Retry attempts |
| `gateway_provider_fallbacks_total` | Fallback executions |

## 4. Streaming Metrics

| Metric | Meaning |
|---|---|
| `gateway_streams_started_total` | Streams started |
| `gateway_streams_completed_total` | Streams completed normally |
| `gateway_streams_interrupted_total` | Streams interrupted |
| `gateway_stream_time_to_first_token_seconds` | Time to first token |
| `gateway_stream_duration_seconds` | Stream duration |
| `gateway_stream_active` | Active streams |
| `gateway_stream_tokens_total` | Streamed output tokens |

## 5. Streaming Timeline

```text
request received
    |
provider connected
    |
first token received
    |
intermediate tokens
    |
[final chunk | error | client disconnect]
    |
usage record written
```

## 6. Derived Measurements

| Measurement | Formula |
|---|---|
| Time to first token | `first_token_time - request_start` |
| Inter-token latency | `token_n_time - token_n-1_time` |
| Total stream duration | `stream_end - stream_start` |
| Output tokens per second | `output_tokens / generation_duration` |
| Interruption rate | `interruptions / streams_started` |

## 7. Routing Visibility

Record:

1. Requested model alias.
2. Resolved provider/model candidates.
3. Selected candidate.
4. Reason for selection.
5. Retry attempts.
6. Fallback selection.
7. Final outcome.

Never record prompts or raw responses in metrics or span attributes.

## 8. Error Visibility

Use canonical error categories:

1. `rate_limited`
2. `unavailable`
3. `timeout`
4. `connection_failed`
5. `authentication_failed`
6. `model_unavailable`
7. `unsupported_capability`
8. `invalid_request`
9. `protocol_error`
10. `internal`

## 9. Quality Dimensions

Optional quality measurements must be explicitly governed:

1. Refusal rate.
2. Tool-call failure rate.
3. Finish reason distribution.
4. Response length distribution.
5. Truncation rate.

These measurements must not require storing prompt or completion text by default.

## 10. Dashboards

Recommended panels:

1. Request rate.
2. Error rate.
3. p50/p95/p99 latency.
4. Provider distribution.
5. Token usage by model family.
6. Estimated cost by provider.
7. Retry and fallback rate.
8. TTFT for streaming requests.
9. Interruption rate.
10. Active circuit breakers.

## 11. Related Documents

- `metrics-strategy.md`
- `token-and-cost-tracking.md`
- `provider-monitoring.md`
- `slis-slos-error-budgets.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
