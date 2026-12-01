# SLIs, SLOs, and Error Budgets

## 1. Purpose

Define gateway service-level objectives and the signals used to measure them.

## 2. Definitions

| Term | Meaning |
|---|---|
| SLI | Service Level Indicator |
| SLO | Service Level Objective |
| Error budget | Allowed unreliability before policy action |

## 3. Proposed SLIs and SLOs

Initial targets are proposed and should be reviewed after a production baseline.

| SLI | Measurement | Proposed SLO |
|---|---|---:|
| Availability | Successful HTTP responses / valid requests | 99.9% |
| Inference success | Successful inferences / attempts excluding client errors | 99.5% |
| Request latency p95 | `gateway_http_request_duration_seconds` | < 3 s |
| Streaming TTFT p95 | `gateway_stream_time_to_first_token_seconds` | < 2 s |
| Provider overhead p95 | Gateway duration minus provider duration | < 250 ms |
| Usage completeness | Usage records / successful inferences | 99.99% |
| Trace coverage | Requests with valid trace context | 95% |

## 4. Error Budget

```text
error_budget = (1 - SLO) * measurement_window
```

For a 99.9% monthly availability SLO:

```text
43.2 minutes of severe unavailability per 30-day month
```

## 5. Window Types

| Window | Use |
|---|---|
| Rolling 1 hour | Fast alerting |
| Rolling 24 hours | Operational review |
| Rolling 30 days | SLO compliance and error budget |

## 6. Measurement Sources

| SLI | Source |
|---|---|
| Availability | Access logs and HTTP metrics |
| Inference success | `gateway_inference_requests_total` |
| Latency | Prometheus histograms |
| TTFT | Streaming histogram |
| Provider overhead | Trace span durations |
| Usage completeness | Usage records and inference completion events |
| Trace coverage | Sampled trace records and request logs |

## 7. Exclusions

Do not count as gateway failures:

1. Invalid API key.
2. Missing required request field.
3. Client cancellation.
4. Unsupported model or capability rejected before provider call.
5. Explicitly disabled provider when another eligible provider succeeds.

Provider-caused failures count when the gateway cannot complete the logical request.

## 8. Error Budget Policy

| Budget remaining | Action |
|---|---|
| Above 50% | Normal feature delivery |
| 25% to 50% | Review reliability risks |
| 10% to 25% | Prioritize reliability work |
| Below 10% | Freeze risky changes unless approved |
| Exhausted | Incident review and remediation plan |

## 9. Reporting

1. Monthly reliability report.
2. Per-tenant experience review where authorized.
3. Provider contribution analysis.
4. Error-budget burn alerts.
5. SLO dashboard in Grafana.

## 10. Related Documents

- `metrics-strategy.md`
- `alerting-and-incidents.md`
- `performance-and-reliability.md`
- `docs/18-operations/slo-sli-error-budget.md`
