# SLI, SLO, and Error Budget

## 1. Purpose

Define reliability targets for `llm-gateway` and how they are measured.

- SLI: Service Level Indicator, what you measure.
- SLO: Service Level Objective, the internal target.
- SLA: Service Level Agreement, a formal customer commitment.
- Error budget: The acceptable amount of unreliability within an SLO period.

## 2. Proposed Initial Targets

These are starting targets, not guarantees. Validate them against traffic, provider dependencies, and product requirements.

| SLI | Initial SLO |
|---|---:|
| Gateway API availability | 99.9% monthly |
| Successful gateway processing of valid requests | 99.5% monthly |
| API latency, excluding provider generation | p95 under 300 ms |
| Routing decision latency | p95 under 50 ms |
| Provider connection timeout rate | Below 1% |
| Internal server error rate | Below 0.5% |

## 3. Three Availability Dimensions

Do not combine gateway availability and provider availability into one misleading number.

1. Gateway internal availability.
2. Provider availability.
3. End-to-end inference success rate.

A gateway can be healthy while an external provider is unavailable. Track provider-specific and end-to-end success separately.

## 4. Exclusions

Define exclusions explicitly per SLI:

| Exclusion | Gateway internal availability | End-to-end inference success |
|---|---|---|
| Invalid client requests | Excluded | Excluded |
| Client cancellation | Excluded | Excluded or separately tracked |
| Provider failure | Excluded from gateway availability | Included |
| Internal server error | Included | Included |
| Rate-limit rejection | Excluded when policy is working | Tracked separately |

## 5. Measurement Sources

| SLI | Primary source |
|---|---|
| Gateway API availability | HTTP metrics and health checks |
| Valid request processing success | Inference metrics and error codes |
| API latency excluding generation | HTTP and application spans |
| Routing latency | Routing spans and metrics |
| Provider timeout rate | Provider metrics |
| Internal error rate | Error codes and HTTP status class |

Metric names are defined in `docs/18-operations/metrics-catalog.md`.

## 6. Error Budget Policy

```text
error_budget = 1 - SLO_target
```

Example: a 99.9% monthly availability SLO permits about 0.1% unreliable time in that month.

Suggested policy:

- Track burn rate, not only total consumption.
- Alert on fast burn and slow burn windows.
- Reduce risky deployments when the budget is exhausted.
- Require explicit approval for exceptions.
- Review recurring causes in post-incident work.

## 7. Relationship to Provider Reliability

Provider failures consume the end-to-end inference error budget but not the gateway internal availability budget. Provider health and retry/fallback behavior are tracked separately.

See `docs/06-architecture/provider-integration-architecture.md` and `docs/06-architecture/error-handling.md`.

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-12 | Use SLO-oriented alerting | Proposed |

## 9. Related Documents

- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/runbook.md`
- `docs/01-discovery/requirements/non-functional-requirements.md`
