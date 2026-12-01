# Provider Monitoring

## 1. Purpose

Define provider reliability, latency, error, and health monitoring.

## 2. Provider Health Ownership

Provider Health is owned by Provider Management. Observability consumes health events and metrics but does not own provider state transitions.

## 3. Provider Metrics

| Metric | Type | Description |
|---|---|---|
| `gateway_provider_requests_total` | Counter | Requests sent to provider |
| `gateway_provider_duration_seconds` | Histogram | Provider latency |
| `gateway_provider_errors_total` | Counter | Provider failures and timeouts |
| `gateway_provider_rate_limits_total` | Counter | Provider rate limits |
| `gateway_provider_success_total` | Counter | Provider successes |
| `gateway_provider_circuit_breaker_state` | Gauge | Breaker state |

## 4. Error Categories

| Category | Meaning |
|---|---|
| `rate_limited` | Provider throttled the request |
| `unavailable` | Provider temporarily unavailable |
| `timeout` | Provider did not respond in time |
| `connection_failed` | Network connection failed |
| `authentication_failed` | Provider credentials invalid |
| `model_unavailable` | Model not available to provider credentials |
| `unsupported_capability` | Provider cannot satisfy capability |
| `invalid_request` | Provider rejected request shape |
| `protocol_error` | Unexpected provider protocol response |
| `internal` | Unclassified gateway/provider failure |

## 5. Health States

| State | Meaning | Routing behavior |
|---|---|---|
| `healthy` | Normal operation | Eligible |
| `degraded` | Elevated errors or latency | Eligible with caution |
| `unhealthy` | Breaker open or severe failures | Not eligible |
| `disabled` | Administrator disabled provider | Not eligible |

## 6. Illustrative Provider Comparison

| Provider | Success rate | p95 latency | Timeout rate | Circuit state |
|---|---:|---:|---:|---|
| OpenAI | 99.8% | 1.2 s | 0.1% | Closed |
| Anthropic | 99.6% | 1.5 s | 0.2% | Closed |
| Gemini | 98.9% | 2.1 s | 0.7% | Half-open |

These values illustrate the dashboard layout; they are not guaranteed runtime values.

## 7. Dashboards

Recommended panels:

1. Requests per provider.
2. Success rate per provider.
3. Error rate by category.
4. p50/p95/p99 latency.
5. Timeouts and rate limits.
6. Circuit breaker state.
7. Model availability.
8. Token usage by provider.
9. Estimated cost by provider.
10. Recent provider health transitions.

## 8. Alerts

| Alert | Condition |
|---|---|
| Provider error rate high | Sustained increase above baseline |
| Provider timeout spike | Sustained timeout increase |
| Provider rate limit spike | Sustained rate-limit increase |
| Circuit breaker open | State transition to open |
| All providers unhealthy | No eligible provider for a model |
| Authentication failures | Provider credential problem suspected |

## 9. Correlation

Provider operations carry request ID, trace ID, provider, model, and error category. Raw provider error bodies are not exported by default.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Error mapping to canonical categories |
| Integration | Metrics emitted per provider call |
| Resilience | Telemetry export failure does not affect calls |
| Security | Credentials absent from telemetry |
| Operational | Dashboard and alert labels match catalog |

## 11. Related Documents

- `metrics-strategy.md`
- `distributed-tracing.md`
- `circuit-breaker-monitoring.md`
- `alerting-and-incidents.md`
- `docs/06-architecture/provider-error-mapping.md`
