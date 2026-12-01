# ADR-026-004: Quality Gates

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-026-004` from the Step 26 testing decision list.

## 3. Context

A release gate must give fast feedback on pull requests while still blocking critical security, isolation, contract, and migration defects before production. Running every expensive suite on every change would slow development and increase flakiness. A single late gate would detect defects too late and make diagnosis expensive.

## 4. Decision

1. Use staged gates: PR, main, staging, and production release, with scheduled checks for expensive suites as defined in [`ci-testing-pipeline.md`](../ci-testing-pipeline.md).
2. Block merge or promotion on critical failures: build, authentication, RBAC, tenant isolation, contract compatibility, migration safety, and critical security findings.
3. Block on any real secret exposure in logs, metrics, public errors, or artifacts; fixtures use `<synthetic-key>` only.
4. Run expensive E2E, DAST, soak, and full performance suites in staging or on a schedule, not on every PR.
5. Evaluate gate results with the metrics in [`coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md), including trend, mutation score, and flaky rate, rather than one arbitrary coverage threshold.
6. Quarantine flaky tests only with a tracked owner, defect, and expiry; deletions of assertions are not allowed.
7. Record waivers with owner, reason, and expiry, and require approval for production gate exceptions through [`../../12-deployment/release-management.md`](../../12-deployment/release-management.md).
8. Follow the pyramid in [`ADR-026-001`](ADR-026-001-testing-pyramid.md) so each stage runs the smallest sufficient layer.

## 5. Consequences

### Positive

1. Developers get rapid PR feedback while critical risks still block release.
2. Expensive suites run where their signal is strongest and their cost is acceptable.
3. Gate decisions are auditable through recorded commands, artifact digests, and environment versions.

### Negative

1. Pipeline configuration and ownership are more complex than a single gate.
2. Waiver and quarantine processes can be abused without expiry enforcement.
3. Some defects are found later than the originating change, so traceability matters.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Single gate immediately before production | Late discovery and high diagnosis cost |
| Every suite on every PR | Slow feedback, flakiness, and high compute cost |
| Advisory-only checks with manual review | Critical controls could be released with known failures |
| Manual testing only | Not repeatable and not auditable at release speed |

## 7. Related Documents

- [`../security-testing.md`](../security-testing.md)
- [`../ci-testing-pipeline.md`](../ci-testing-pipeline.md)
- [`../test-environments-and-data.md`](../test-environments-and-data.md)
- [`../coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md)
- [`../../14-performance/regression-testing.md`](../../14-performance/regression-testing.md)
- [`../../16-infrastructure/database-migrations-and-testing.md`](../../16-infrastructure/database-migrations-and-testing.md)
- [`../../18-operations/runbook.md`](../../18-operations/runbook.md)
