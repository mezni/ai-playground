# Alerting Strategy

## 1. Purpose

Define actionable alerts that indicate operational problems rather than simple metric changes.

Alerts should be tied to SLOs, dashboards, and runbooks. Use multi-window alerting to avoid noisy alerts caused by short-lived spikes.

## 2. Alert Rules

| Alert | Condition example | Severity |
|---|---|---|
| Gateway unavailable | Readiness failures sustained | Critical |
| High API error rate | 5xx rate above threshold | Critical |
| High provider failure rate | Provider errors sustained | High |
| Provider rate limiting | Sustained 429 responses | High |
| High first-token latency | p95 above target | Warning |
| Database connection exhaustion | Pool nearing capacity | Critical |
| Outbox backlog | Oldest pending event exceeds threshold | Warning |
| Unusual cost increase | Spend exceeds budget threshold | High |
| Excessive stream interruptions | Sustained interruption rate | High |

Existing outbox and event alerts remain canonical:

- Outbox backlog exceeds threshold.
- Event publication repeatedly fails.
- Consumer processing latency increases.
- Dead-letter queue receives unexpected volume.
- Usage events are delayed beyond the billing SLA.

See `docs/06-architecture/event-driven-communication.md`.

## 3. Required Documentation per Alert

Every production alert must document:

- What it means.
- How to verify it.
- Likely causes.
- Immediate mitigation.
- Escalation procedure.
- Relevant dashboard link.
- Runbook link.

## 4. Severity and Escalation

| Severity | Meaning | Response |
|---|---|---|
| Critical | User-visible outage or major resource exhaustion | Immediate on-call response |
| High | Significant degradation or financial risk | Prompt investigation |
| Warning | Trend or early signal | Business-hours investigation unless worsening |

Severity is operational impact. It must not be confused with retryability or error category.

## 5. Alert Quality Rules

1. Every alert must be actionable.
2. Avoid alerts that only say a metric changed.
3. Use short and long evaluation windows.
4. Deduplicate related alerts.
5. Route provider-specific alerts to the responsible team.
6. Suppress alerts during declared maintenance where appropriate.
7. Review noisy alerts and tune thresholds.
8. Never include prompts, credentials, or raw provider error bodies in alert payloads.

## 6. Dashboards

| Dashboard | Purpose |
|---|---|
| Gateway Overview | Availability, p95 API latency, traffic, error rate |
| Provider Performance | Requests, errors, latency, rate limits, retries, fallbacks, health |
| LLM Usage and Cost | Tokens, public model, provider model, estimated cost, trends |
| Streaming Performance | Active streams, first-token latency, completion rate, interruptions |
| Infrastructure | CPU, memory, database pool, database latency, outbox backlog, worker failures |

## 7. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-12 | Use SLO-oriented alerting | Proposed |

## 8. Related Documents

- `docs/18-operations/slo-sli-error-budget.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/runbook.md`
- `docs/18-operations/observability-architecture.md`
