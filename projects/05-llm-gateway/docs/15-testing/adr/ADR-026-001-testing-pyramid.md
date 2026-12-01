# ADR-026-001: Testing Pyramid

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-026-001` from the Step 26 testing decision list.

## 3. Context

The gateway spans domain logic, application use cases, provider adapters, persistence, API presentation, admin control plane, and deployment infrastructure. Running every test at the highest level is slow, nondeterministic, and hard to diagnose. Running only unit tests misses real SQL, Redis, HTTP, streaming, and authorization behavior. Test investment must be distributed by risk and feedback speed, and expensive suites must have a defined place outside the pull-request path.

## 4. Decision

1. Build a broad, fast unit and application-test base using fakes for pure logic and use-case behavior.
2. Add fewer integration and contract tests that exercise real PostgreSQL, Redis, HTTP adapters, and API contracts.
3. Keep selective end-to-end tests for critical data-plane and control-plane journeys only.
4. Maintain separate non-functional suites for security, performance, reliability, and deployment testing rather than mixing them into the unit layer.
5. Place suites on pipeline stages as defined in [`ci-testing-pipeline.md`](../ci-testing-pipeline.md) and gate them by [`ADR-026-004`](ADR-026-004-quality-gates.md).
6. Use deterministic provider simulation from [`ADR-026-002`](ADR-026-002-provider-simulation.md) and the isolated environment from [`ADR-026-003`](ADR-026-003-integration-test-environment.md).
7. Evaluate quality with layer-specific signals from [`coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md), not one universal coverage number.

## 5. Consequences

### Positive

1. Fast feedback on ordinary changes while deeper suites protect integration boundaries.
2. Failures are easier to localize because the smallest relevant layer runs first.
3. Expensive tests run where they provide the most value instead of slowing every pull request.

### Negative

1. Multiple layers require fixture and ownership discipline to avoid duplicated coverage.
2. Simulator and real-environment drift must be monitored continuously.
3. Diagnosing failures can require correlating results across stages.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| End-to-end tests for every behavior | Slow, flaky, and expensive to diagnose |
| Unit tests only | Misses real database, Redis, provider, streaming, and authorization behavior |
| Single coverage threshold as the gate | Rewards execution without proving control correctness |
| Manual exploratory testing only | Not repeatable and cannot gate automated releases |

## 7. Related Documents

- [`../security-testing.md`](../security-testing.md)
- [`../ci-testing-pipeline.md`](../ci-testing-pipeline.md)
- [`../test-environments-and-data.md`](../test-environments-and-data.md)
- [`../coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md)
- [`../../12-deployment/ci-cd-architecture.md`](../../12-deployment/ci-cd-architecture.md)
- [`../../13-reliability/fault-injection-testing.md`](../../13-reliability/fault-injection-testing.md)
- [`../../14-performance/README.md`](../../14-performance/README.md)
