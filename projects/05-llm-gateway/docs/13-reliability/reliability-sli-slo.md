# Reliability SLIs, SLOs, and Error Budgets

## 1. Purpose

Define measurable reliability objectives for the gateway, including numerator, denominator, window, exclusions, owners, alerts, and response.

Targets are illustrative internal starting points, not customer guarantees. Validate them after a production baseline and align them with `docs/18-operations/slo-sli-error-budget.md`.

## 2. Measurement Principles

1. Separate gateway availability, provider availability, and end-to-end inference success.
2. Count each logical request once, regardless of retry or failover attempts.
3. Exclude client-caused failures from gateway SLOs and track them separately.
4. Count provider-caused failures in end-to-end inference success when the gateway cannot complete the request.
5. Use bounded labels from `reliability-observability.md`.
6. Report declared experiments separately; never hide user-visible impact silently.

## 3. SLI Definitions

| SLI | Numerator | Denominator | Window | Primary source |
|---|---|---|---|---|
| Gateway API availability | Valid requests without gateway failure or 5xx | Valid requests received | 1 h alert; 30 d report | `gateway_http_requests_total`, `gateway_failure_total` |
| End-to-end inference success | Logical inferences completed with a usable final response | Inference attempts excluding documented exclusions | 1 h alert; 30 d report | `gateway_inference_requests_total` |
| Provider attempt success | Provider attempts without timeout or normalized provider failure | Provider attempts | 30 d | `gateway_provider_requests_total` |
| Gateway processing latency | Valid requests with gateway processing duration at or below 300 ms | Valid requests with a latency observation | 30 d | `gateway_inference_duration_seconds` minus provider spans |
| Streaming TTFT | Streams with first token at or below 2 s | Streams expected to produce a first token | 30 d | `gateway_stream_time_to_first_token_seconds` |
| Stream completion | Streams completed cleanly | Streams started excluding client cancellation | 30 d | `gateway_streams_completed_total`, `gateway_stream_interrupted_total` |
| Usage completeness | Successful inferences with a durable usage record within 5 min | Successful inferences | 30 d | outbox and usage reconciliation metrics |
| Configuration freshness | Required instances with applied age within class limit and version at or above target | Required instances | 1 h alert; 30 d report | `gateway_config_snapshot_age_seconds` |
| Recovery completion | Detected failures recovered within 5 min | Detected failure events | 30 d | `gateway_recovery_duration_seconds` |

For latency SLIs, the bound is an SLI threshold. The reported value is the p95 of the underlying histogram.

## 4. Exclusions

| Event | Gateway availability | Inference success | Notes |
|---|---|---|---|
| Invalid client request | Excluded | Excluded | Counted for API quality |
| Authentication or authorization failure | Excluded | Excluded | Security telemetry remains mandatory |
| Rate-limit or policy rejection | Excluded | Excluded | Tracked with `POLICY_REJECTED` |
| Client cancellation | Excluded | Excluded | Tracked separately |
| Provider failure | Excluded | Included | Gateway may be healthy while inference fails |
| Retry that later succeeds | Successful | Successful | Attempts counted separately |
| Duplicate suppressed | Successful | Excluded | Tracked with idempotency metrics |
| Declared chaos experiment | Reported separately | Reported separately | Requires named owner and experiment record |
| Declared maintenance | Suppressed when approved | Suppressed when approved | Must be documented and bounded |

Do not exclude internal server errors, load shedding, circuit-open rejections, config staleness, or failed durable usage writes.

## 5. Illustrative Targets and Owners

| SLI | Illustrative SLO | Owner | Escalation |
|---|---:|---|---|
| Gateway API availability | 99.9% monthly | Gateway Runtime | On-call platform lead |
| End-to-end inference success | 99.5% monthly | Inference and Routing | On-call service owner |
| Provider attempt success | 99.0% monthly | Provider Integrations | Provider operations lead |
| Gateway processing latency | p95 under 300 ms (external API SLO) | Gateway Runtime | Service owner |
| Streaming TTFT | p95 under 2 s | Streaming | Streaming owner |
| Stream completion | 99.0% monthly | Streaming | Streaming owner |
| Usage completeness | 99.99% monthly | Usage and Billing | Billing operations lead |
| Configuration freshness | 99.9% of required instances | Configuration Platform | Platform lead |
| Recovery completion | 95% within 5 min | SRE | Incident commander |

Formal external API latency ownership is `docs/18-operations/slo-sli-error-budget.md`. Internal engineering budgets in `docs/14-performance/latency-budgets.md` are stricter hypotheses and do not replace the external SLO.

Security-critical config staleness has a zero-tolerance local policy: the affected operation fails closed when its maximum age is exceeded.

## 6. Windows

| Window | Use |
|---|---|
| Rolling 5 min and 1 h | Fast burn alerting |
| Rolling 30 min and 6 h | Sustained degradation alerting |
| Rolling 2 h and 1 d | Slow burn alerting |
| Rolling 30 d | SLO compliance and error budget review |

Use paired short and long windows to avoid alerts for transient spikes.

## 7. Error Budget Calculation

```text
error_budget_minutes = (1 - slo_target) * window_minutes
allowed_bad_events = (1 - slo_target) * total_valid_events
error_budget_consumed = observed_bad_events / allowed_bad_events
burn_rate = observed_error_rate / (1 - slo_target)
```

For a 99.9% monthly availability SLO over 30 days:

```text
error_budget_minutes = 0.001 * 43200 = 43.2 minutes
```

For count-based SLIs, compare observed bad events to `allowed_bad_events` over the same denominator window.

## 8. Alerts

| Alert | Condition example | Severity | Owner | Response |
|---|---|---|---|---|
| API availability fast burn | Burn rate at or above 14.4 over 5 min and 1 h | Critical | Gateway Runtime | Page owner, verify readiness, stop bad rollout, drain unhealthy instances |
| Inference success fast burn | Burn rate at or above 14.4 over 5 min and 1 h | Critical | Inference and Routing | Check provider health, breakers, quotas, and fallback eligibility |
| Provider failure sustained | Burn rate at or above 6 over 30 min and 6 h | High | Provider Integrations | Isolate provider, apply documented disable or fallback policy |
| Gateway latency burn | p95 above target over 30 min and 6 h | Warning | Gateway Runtime | Inspect saturation, queues, and routing overhead |
| Streaming interruption burn | Interruption rate above target over 30 min and 6 h | High | Streaming | Check provider streaming health and cancellation propagation |
| Usage reconciliation lag | Oldest pending event age above billing threshold for 15 min | High | Usage and Billing | Inspect outbox publisher and reconciliation workers |
| Config security staleness | Any required instance exceeds maximum security-class age | Critical | Configuration Platform | Fail closed for affected operations, restore publication and reconciliation |
| Region failover detected | Failover event with incomplete fence or reconciliation | High | SRE | Execute region failover runbook and verify split-brain controls |

Alert payloads use taxonomy fields and bounded labels only. See `docs/18-operations/alerting-strategy.md`.

## 9. Error Budget Response

| Budget remaining | Action |
|---:|---|
| Above 50% | Normal feature delivery |
| 25% to 50% | Review reliability risks in planning |
| 10% to 25% | Prioritize reliability work and reduce risky changes |
| Below 10% | Freeze risky changes unless explicitly approved |
| Exhausted | Incident review, remediation plan, and owner sign-off |

Track burn rate alongside remaining budget. A fast burn requires immediate response even when the monthly budget appears healthy.

## 10. Reporting

1. Monthly SLO compliance report by owner.
2. Error-budget burn trend and contributing failure codes.
3. Provider contribution analysis for end-to-end inference failures.
4. Usage completeness and reconciliation lag summary.
5. Configuration freshness and regional drift summary.
6. Experiment impact reported separately from organic incidents.

Reports use aggregates. Per-tenant analysis belongs in authorized analytical storage, not in Prometheus labels.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Numerator and denominator exclude the documented cases |
| Integration | Retry success counts once as successful logical request |
| Integration | Provider failure counts in end-to-end SLI but not gateway availability |
| Data | Reconciliation lag and usage completeness use the same time window |
| Operational | Alerts reference owners and runbooks |
| Security | Reports contain no credentials, prompts, completions, or raw tenant identifiers |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-12 | SLO-oriented alerting | Proposed |
| DEC-024-01 | Standardized failure taxonomy | Proposed |

## 13. Related Documents

- `docs/10-observability/slis-slos-error-budgets.md`
- `docs/18-operations/slo-sli-error-budget.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `docs/18-operations/runbook.md`
- `configuration-recovery.md`
- `multi-region-reliability.md`
- `reliability-observability.md`
- `chaos-engineering.md`
