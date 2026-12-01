# ADR-026-002: Provider Simulation

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-026-002` from the Step 26 testing decision list.

## 3. Context

Commercial LLM providers introduce availability failures, rate limits, cost, model drift, credential handling, and nondeterministic output into tests. Ordinary CI cannot depend on them without making builds slow, flaky, and dependent on real secrets. Provider adapters still need realistic HTTP, authentication, error, timeout, and streaming behavior, including malformed responses and partial streams.

## 4. Decision

1. Use WireMock or an equivalent controlled simulator for provider-backed tests in unit, integration, local, and CI environments.
2. Do not call live commercial providers in ordinary CI; real credentials are never stored in test fixtures or repository configuration.
3. Use synthetic fixtures only: `tenant-test-001`, `key-test-001`, `provider-test-001`, model alias `test-fast-model`, and `<synthetic-key>` as shown in [`test-environments-and-data.md`](../test-environments-and-data.md).
4. Define deterministic scenarios for success, authentication failure, rate limiting, server error, timeout, malformed body, cancelled stream, and chunked streaming output.
5. Pin simulated responses and model identifiers so assertions never depend on live model behavior.
6. Verify adapter request construction, header mapping, credential lookup, retry and failover triggers, and response normalization against simulator records.
7. Permit live smoke tests only in an approved release or scheduled cadence with short-lived credentials, never as a PR gate.
8. Feed simulator behavior from the failure modes documented in [`../../13-reliability/provider-failover.md`](../../13-reliability/provider-failover.md) and the workload cases in [`../../14-performance/load-testing-strategy.md`](../../14-performance/load-testing-strategy.md).

## 5. Consequences

### Positive

1. CI is deterministic, offline-capable, free of provider cost, and free of real credentials.
2. Rare failure and streaming conditions can be reproduced on demand.
3. Provider adapter contracts are tested explicitly rather than incidentally.

### Negative

1. A simulator can drift from real provider behavior; contract tests and periodic live smoke tests mitigate this.
2. Simulator scenarios must be maintained when provider APIs change.
3. Load tests using a simulator do not prove real provider capacity.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Live commercial providers in CI | Nondeterministic, costly, rate-limited, and requires real secrets |
| Domain mocks only | Misses HTTP status, header, streaming, and malformed-response behavior |
| Recorded cassettes | Stale recordings and brittle replay across API versions |
| Real provider credentials in fixtures | Prohibited secret exposure and audit risk |

## 7. Related Documents

- [`../security-testing.md`](../security-testing.md)
- [`../ci-testing-pipeline.md`](../ci-testing-pipeline.md)
- [`../test-environments-and-data.md`](../test-environments-and-data.md)
- [`../coverage-and-quality-metrics.md`](../coverage-and-quality-metrics.md)
- [`../../12-deployment/environment-configuration.md`](../../12-deployment/environment-configuration.md)
- [`../../13-reliability/provider-failover.md`](../../13-reliability/provider-failover.md)
- [`../../14-performance/load-testing-strategy.md`](../../14-performance/load-testing-strategy.md)
