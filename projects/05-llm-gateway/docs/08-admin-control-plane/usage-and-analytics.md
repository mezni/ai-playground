# Usage and Analytics

## 1. Purpose

Define platform-level and tenant-level usage, cost, and request analytics for the admin application, and separate those views from usage accounting, billing, and operational monitoring.

## 2. Responsibility Boundary

| Subsystem | Answers | Source of truth |
|---|---|---|
| Observability | What happened and where did time go? | Logs, metrics, traces |
| Usage accounting | How much did a tenant consume? | Usage records |
| Billing | What should a tenant be charged? | Pricing versions and billing records |
| Admin analytics | What does the administrator need to see? | Aggregated read models |

Prometheus is not the billing database. Dashboard aggregates are not authorization or budget-enforcement sources.

## 3. Dashboard Metrics

| Metric | Description |
|---|---|
| Total requests | Number of inference requests |
| Successful requests | Successful responses |
| Failed requests | Failed responses |
| Input tokens | Prompt tokens |
| Output tokens | Completion tokens |
| Total tokens | Input plus output |
| Total cost | Estimated provider cost |
| Average latency | Average request duration |
| P95 latency | 95th percentile latency |
| Provider availability | Provider health |
| Error rate | Failed requests divided by total requests |

## 4. Recommended Dashboard Layout

| Section | Content |
|---|---|
| Gateway Overview | Total requests, total tokens, estimated cost, error rate |
| Requests over time | Time-series request volume |
| Token usage | Input, output, total tokens by model and provider |
| Cost analysis | Estimated and reconciled cost by tenant, alias, provider |
| Provider health | `healthy`, `degraded`, `unavailable`, `unknown` |
| Errors | Error category distribution and trend |

Illustrative values in design mockups are not live metrics. Actual values come from gateway telemetry and usage records.

## 5. Analytics Architecture

```text
Operational database
  └── Configuration and administrative records

Usage events
  └── Request-level UsageRecord and CostCalculated events

Aggregated analytics
  ├── Hourly usage summaries
  └── Daily usage summaries
```

Do not calculate every dashboard metric by querying transactional configuration tables.

For the first implementation, PostgreSQL is sufficient. Consider ClickHouse or another analytical database when usage volume and reporting requirements justify it.

## 6. API Mapping

| Operation | Endpoint |
|---|---|
| Dashboard overview | `GET /admin/v1/analytics/overview` |
| Token usage | `GET /admin/v1/analytics/usage` |
| Cost analysis | `GET /admin/v1/analytics/costs` |
| Request statistics | `GET /admin/v1/analytics/requests` |

All analytics endpoints require `analytics:read` and tenant scope where applicable.

## 7. Query Rules

1. Every query is scoped by organization and tenant unless the caller has platform analytics permission.
2. Time range and granularity are explicit request parameters.
3. Currency is explicit in cost responses.
4. Cost status distinguishes `estimated`, `reconciled`, and `unavailable`.
5. Provider-reported token usage is preferred over gateway estimates.
6. Prompt and completion text are never returned by analytics endpoints.

## 8. Freshness and Correctness

| Data | Expected freshness |
|---|---|
| Live health | Seconds |
| Request/error metrics | Minutes |
| Usage records | Per event durability SLA |
| Hourly aggregates | After hour close plus processing delay |
| Reconciled cost | After provider billing feed |

Dashboards display freshness timestamps. Missing data is shown as `unavailable`, not zero.

## 9. Audit and Access

1. Analytics reads are access-controlled.
2. Platform administrators accessing tenant analytics are audited.
3. Exports inherit the same permission and tenant scope checks.
4. Aggregated values that could expose another tenant are excluded from platform views.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-11 | Dedicated usage records | Proposed |
| DEC-018-15 | LLM latency and token metrics | Proposed |
| DEC-018-16 | Streaming metrics | Proposed |
| ADR-019-06 | Permission-based RBAC | Proposed |

## 11. Related Documents

- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/slo-sli-error-budget.md`
- `rate-limits-quotas-and-budgets.md`
