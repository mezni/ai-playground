# Test Environments and Data

## 1. Purpose

Define environment isolation, synthetic data, and determinism rules so tests are reproducible and never depend on real provider credentials or production data.

## 2. Environment Matrix

| Environment | Isolation | Data | Permitted tests | Prohibited tests or actions |
|---|---|---|---|---|
| Unit | In-process with fakes | In-memory synthetic values | Domain and pure application logic | Network, database, Redis, or provider calls |
| Integration | Ephemeral Testcontainers per run | Isolated schema, keys, and synthetic records | SQL, Redis, transaction, recovery, adapter, and security boundary tests | Shared mutable fixtures and cross-run state |
| Local | Developer containers with the same pinned versions | Synthetic fixtures only | All unit and integration suites, simulator-backed E2E | Real customer data and production credentials |
| CI | Ephemeral runners, pinned images, controlled simulator | Fresh synthetic data per job | PR and mainline gates, contract tests, E2E smoke | Live commercial providers and destructive staging actions |
| Staging | Dedicated account and cluster | Synthetic tenants and keys | Full E2E, DAST, performance smoke, migration drills | Production data copies and unreviewed secret exposure |
| Production | Live system | Real customer data | Read-only smoke probes and telemetry verification | Synthetic writes, destructive tests, exported real credentials |

Environment configuration follows [`../12-deployment/environment-configuration.md`](../12-deployment/environment-configuration.md) and [`../12-deployment/adr/ADR-023-07-environment-configuration.md`](../12-deployment/adr/ADR-023-07-environment-configuration.md).

## 3. Synthetic Data Example

```yaml
tenants:
  - id: tenant-test-001
    name: Synthetic Test Tenant
api_keys:
  - id: key-test-001
    tenant_id: tenant-test-001
    value: "<synthetic-key>"
providers:
  - id: provider-test-001
    kind: simulator
    credential: "<synthetic-key>"
model_aliases:
  - alias: test-fast-model
    provider_id: provider-test-001
    model: simulated-fast
```

These identifiers are fixtures only. No real provider credentials, customer prompts, usage records, or production data are copied into any test environment.

## 4. Determinism

| Source of nondeterminism | Risk | Required control |
|---|---|---|
| Live provider availability | Outages and rate limits change results | Use the controlled simulator described in [`adr/ADR-026-002-provider-simulation.md`](adr/ADR-026-002-provider-simulation.md) |
| Model variability | Different outputs break assertions | Pin simulated model responses and assert structure rather than free text |
| Wall-clock time | Timeouts and expiry tests drift | Inject a clock and advance it explicitly |
| Delay and jitter | Flaky timing assertions and false regressions | Inject delay and jitter with fixed values where practical |
| Shared mutable data | Order dependence and cross-test leakage | Isolate schemas and keys per test or run with teardown |
| Uncontrolled concurrency | Race conditions and resource contention | Use explicit bounded concurrency and isolation |
| Random IDs without reproducible reporting | Failures cannot be replayed | Seed generators and record identifiers in the test report |

Timeout and cancellation behavior is specified in [`../13-reliability/timeout-and-deadline-management.md`](../13-reliability/timeout-and-deadline-management.md); workload timing follows [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md).

## 5. Data Lifecycle

1. Create fixtures from explicit synthetic definitions such as the example above.
2. Apply migrations from the canonical scripts before tests run.
3. Reset or destroy the isolated schema and keys after each run, including on failure.
4. Scan artifacts for synthetic and real secret values before publishing them.
5. Keep production telemetry and usage data out of test fixtures and reports.

Migration practice is in [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md); artifact handling is in [`../12-deployment/artifact-versioning.md`](../12-deployment/artifact-versioning.md).

## 6. Related Documents

- [`ci-testing-pipeline.md`](ci-testing-pipeline.md)
- [`security-testing.md`](security-testing.md)
- [`coverage-and-quality-metrics.md`](coverage-and-quality-metrics.md)
- [`adr/ADR-026-003-integration-test-environment.md`](adr/ADR-026-003-integration-test-environment.md)
- [`../13-reliability/fault-injection-testing.md`](../13-reliability/fault-injection-testing.md)
- [`../18-operations/structured-logging.md`](../18-operations/structured-logging.md)
