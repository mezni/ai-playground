# ADR-026-003: Integration Test Environment

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-026-003` from the Step 26 testing decision list.

## 3. Context

Integration tests require real PostgreSQL and Redis semantics for queries, transactions, migrations, caching, and recovery. A long-lived shared database creates cross-test leakage, order dependence, and stale state, while production data must never be used for testing. Local and CI results must be reproducible from the same pinned dependency versions.

## 4. Decision

1. Use Testcontainers to start PostgreSQL and Redis for integration runs, with pinned image versions recorded in the pipeline.
2. Create an isolated schema, tenant keys, and synthetic records for each test or run; no shared mutable fixtures.
3. Apply migrations from the canonical migration scripts before tests execute, as required by [`../../16-infrastructure/database-migrations-and-testing.md`](../../16-infrastructure/database-migrations-and-testing.md).
4. Use the provider simulator from [`ADR-026-002`](ADR-026-002-provider-simulation.md) and synthetic values from [`test-environments-and-data.md`](../test-environments-and-data.md); use `<synthetic-key>` for all keys and credentials.
5. Destroy or reset containers and isolated state on success and failure.
6. Keep local and CI integration runs equivalent in dependency versions and fixture setup; staging adds E2E and DAST rather than replacing integration isolation.
7. Never copy production data, real credentials, or real customer prompts into any integration environment.

## 5. Consequences

### Positive

1. Tests exercise real SQL, Redis, transaction, and recovery behavior with reproducible state.
2. Parallel runs and retries are safe because fixtures are isolated.
3. Environment definitions are versioned with the code.

### Negative

1. Container startup adds time and requires adequate runner resources.
2. Pinned versions must be upgraded deliberately to catch compatibility issues.
3. Failure cleanup must be reliable to avoid leaked state on aborted runs.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Shared long-lived database | Mutable fixtures cause order dependence and flaky results |
| SQLite or in-memory substitutes | Missing PostgreSQL and Redis semantics hides real defects |
| Persistence fully mocked | Cannot validate SQL, migrations, transactions, or recovery |
| Shared staging database for all tests | Cross-team interference and weaker isolation |

## 7. Related Documents

- [`../security-testing.md`](../security-testing.md)
- [`../ci-testing-pipeline.md`](../ci-testing-pipeline.md)
- [`../test-environments-and-data.md`](../test-environments-and-data.md)
- [`../coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md)
- [`../../12-deployment/environment-configuration.md`](../../12-deployment/environment-configuration.md)
- [`../../13-reliability/database-resilience.md`](../../13-reliability/database-resilience.md)
- [`../../13-reliability/redis-resilience.md`](../../13-reliability/redis-resilience.md)
