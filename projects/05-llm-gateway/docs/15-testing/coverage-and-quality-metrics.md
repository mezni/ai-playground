# Coverage and Quality Metrics

## 1. Purpose

Define quality signals for the test suite. Coverage is useful evidence that code paths were exercised, but it is not proof of correctness, security, or reliability. Metrics guide risk decisions and gate placement rather than setting one universal threshold.

## 2. Metric Catalog

| Metric | What it measures | How it is used |
|---|---|---|
| Line coverage | Executed source lines | Finds wholly untested modules and broad regressions |
| Branch coverage | Executed decision outcomes | Exposes untested error, authorization, and boundary branches |
| Mutation score | Faults detected by tests | Distinguishes assertion quality from mere execution |
| Integration pass rate | Stable passes across repeated runs | Tracks cross-component behavior and isolation quality |
| Contract compatibility | API and provider contract checks passing | Detects breaking changes before consumers or adapters are affected |
| Security pass rate | Security checks passing by category and stage | Tracks control effectiveness and unresolved findings |
| Performance regression | Deviation from recorded latency and throughput baselines | Detects gateway overhead growth |
| Flaky rate | Share of tests requiring reruns or quarantine | Measures suite trustworthiness and diagnose cost |
| Mean time to diagnose | Time from failure to identified root cause | Measures observability and failure-report quality |

## 3. Layer Expectations

| Layer | Primary emphasis | Scenario expectations |
|---|---|---|
| Domain | High branch coverage and mutation resistance | Invariants, state transitions, boundary values, and error branches |
| Authentication and authorization | Comprehensive positive and negative cases | Valid identities, revoked identities, missing scopes, role escalation, and tenant crossings |
| Financial boundaries and concurrency | Correctness under boundary and contention conditions | Quotas, credits, billing edges, idempotency, races, and atomic updates |
| Provider adapters | Success and failure protocol behavior | Success, error, timeout, malformed response, rate limit, and streaming cases |
| Infrastructure | Real dependency behavior and recovery | SQL, Redis, transactions, retries, migrations, and restart recovery |
| Presentation and API | Validation and contract conformance | Request validation, status codes, error shapes, streaming contract, and backward compatibility |

These expectations are qualitative by design. Different layers carry different risk, so a single arbitrary coverage percentage is not a meaningful quality gate.

## 4. Gate Policy

1. Use layer-specific expectations, mutation results, critical-path coverage, and trend direction together.
2. Require positive and negative tests for every security control; a covered happy path is not sufficient.
3. Block on critical failures defined in [`ci-testing-pipeline.md`](ci-testing-pipeline.md), not on a universal coverage number.
4. Record waivers with an owner, reason, and expiry; do not hide uncovered critical branches.
5. Track flaky tests and diagnose time as first-class quality metrics.

## 5. Reporting

Publish per-layer coverage and mutation summaries, pass rates, security findings, performance deltas, and flaky queues with each mainline build. Trend reports are reviewed on the scheduled cadence in [`ci-testing-pipeline.md`](ci-testing-pipeline.md). Operational follow-up uses [`../18-operations/runbook.md`](../18-operations/runbook.md) and [`../18-operations/metrics-catalog.md`](../18-operations/metrics-catalog.md).

## 6. Related Documents

- [`security-testing.md`](security-testing.md)
- [`test-environments-and-data.md`](test-environments-and-data.md)
- [`adr/ADR-026-001-testing-pyramid.md`](adr/ADR-026-001-testing-pyramid.md)
- [`adr/ADR-026-004-quality-gates.md`](adr/ADR-026-004-quality-gates.md)
- [`../14-performance/regression-testing.md`](../14-performance/regression-testing.md)
- [`../13-reliability/README.md`](../13-reliability/README.md)
- [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
