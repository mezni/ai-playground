# Alerting and Incident Management

## 1. Purpose

Define alert rules, routing, and incident workflow for gateway operations.

## 2. Alert Rules

Thresholds and windows below are proposed starting points and should be tuned against baseline traffic.

| Alert | Severity | Condition | Window |
|---|---|---|---|
| High gateway error rate | Critical | 5xx rate above threshold | 5 min |
| All providers unhealthy | Critical | No eligible provider for a model | 1 min |
| Provider circuit breaker open | High | Any breaker transitions to open | Instant |
| High provider timeout rate | High | Timeout rate above baseline | 10 min |
| High p95 latency | Warning | p95 above SLO | 15 min |
| Streaming TTFT degradation | Warning | TTFT p95 above SLO | 15 min |
| Usage record failures | High | Failed usage writes above zero tolerance | 5 min |
| Configuration apply failures | High | Instance apply failures persist | 10 min |
| Collector unavailable | Warning | Telemetry export failures persist | 10 min |
| Database pool saturated | High | Pool utilization above threshold | 5 min |
| Outbox backlog growth | High | Pending events grow continuously | 15 min |

## 3. Alert Content

Each alert includes:

1. Alert name and severity.
2. Service and environment.
3. Provider, model family, route, or tenant scope where authorized.
4. Metric value and threshold.
5. Window.
6. Runbook link.
7. Relevant dashboard links.
8. Correlation examples, not raw sensitive data.

## 4. Routing

| Severity | Destination |
|---|---|
| Critical | On-call paging channel |
| High | Operations channel |
| Warning | Dashboard annotation and team channel |
| Info | Log-only event |

## 5. Deduplication

1. Group by alert name, environment, provider, and model family.
2. Avoid grouping by request ID or tenant in page titles.
3. Use stable labels for grouping.
4. Suppress flapping with for-clauses and recovery notifications.

## 6. Incident Workflow

```mermaid
flowchart LR
    Alert[Alert triggered] --> Triage[Triage severity]
    Triage --> Scope[Identify scope]
    Scope --> Trace[Investigate via logs metrics traces]
    Trace --> Mitigate[Mitigate]
    Mitigate --> Verify[Verify SLO recovery]
    Verify --> Review[Post-incident review]
```

## 7. Triage Steps

1. Check gateway availability and error rate.
2. Check provider health and breaker state.
3. Check configuration version and recent publications.
4. Search by request ID or trace ID from an affected report.
5. Check dependency health: database, Redis, outbox, collector.
6. Determine gateway-side versus provider-side impact.
7. Apply mitigation and verify recovery.

## 8. Mitigation Options

1. Disable failing provider.
2. Change routing policy through versioned configuration.
3. Reduce traffic to degraded model.
4. Scale gateway instances.
5. Pause non-critical telemetry export.
6. Fail readiness for instances with invalid configuration.
7. Roll back configuration by publishing a new version.

## 9. Runbook Links

| Runbook | Source |
|---|---|
| General operations | `docs/18-operations/runbook.md` |
| Observability architecture | `observability-architecture.md` |
| Provider monitoring | `provider-monitoring.md` |
| Circuit breaker monitoring | `circuit-breaker-monitoring.md` |
| Configuration failure recovery | `docs/09-configuration-management/failure-recovery.md` |

## 10. Alert Hygiene

1. Every alert has an owner and runbook.
2. Every alert is actionable.
3. Alerts are reviewed for false positives.
4. Alert thresholds are versioned with operations documentation.
5. Sensitive data is never included in alert payloads.

## 11. Related Documents

- `slis-slos-error-budgets.md`
- `tenant-observability.md`
- `admin-dashboard-integration.md`
