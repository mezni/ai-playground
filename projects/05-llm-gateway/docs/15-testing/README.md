# Gateway Testing and Quality Assurance

## 1. Purpose

This directory defines how `llm-gateway` earns release confidence across domain, application, infrastructure, API, and operational boundaries.

The objective is defensible confidence that behavior holds at each boundary, not a coverage percentage. A passing test matters only when a real defect in that behavior could make it fail.

Top-level directory: `15-testing`.

## 2. Scope

1. Confidence goals and testing principles.
2. Layered test pyramid from unit tests through operational exercises.
3. Rust test framework and supporting crates.
4. Clean-architecture boundaries and allowed test doubles.
5. Domain invariants and application use-case orchestration.
6. Port mocks, repository tests, and provider adapter tests.
7. Public `/v1` and admin `/admin/v1` contract tests.
8. Streaming protocol, authorization, and error-format tests.
9. Configuration, resilience, security, and performance-regression tests.
10. End-to-end flows with a controlled provider.
11. Synthetic fixtures, deterministic clocks, and credential hygiene.
12. Continuous integration gating and acceptance criteria.

## 3. Documentation Map

The Step 26 set contains 23 core documents plus this README and four governance ADRs in `adr/`. All core documents are listed below.

| Document | Covers |
|---|---|
| `README.md` | Directory purpose, map, governance, roadmap |
| `testing-strategy.md` | Confidence goals, principles, canonical anchors |
| `testing-pyramid.md` | Eight layers, validation targets, typical speed |
| `rust-testing-toolchain.md` | Rust crates, dependency scope, test patterns |
| `clean-architecture-testing.md` | Boundary rules and test-double policy |
| `domain-unit-testing.md` | Pure domain invariants and value objects |
| `application-testing.md` | Use-case orchestration through ports |
| `provider-adapter-testing.md` | One provider attempt and error normalization |
| `postgres-testing.md` | Migrations, SQL, transactions, and outbox |
| `redis-testing.md` | Atomic scripts, TTLs, notifications, and outages |
| `infrastructure-integration-testing.md` | Real dependencies, serialization, and secrets |
| `api-contract-testing.md` | `/v1` and `/admin/v1` contract shapes |
| `authentication-and-rbac-testing.md` | Authentication and role-based authorization |
| `multi-tenant-isolation-testing.md` | Tenant boundary verification |
| `rate-limit-and-quota-testing.md` | Limits, quotas, and budgets |
| `configuration-testing.md` | Versioned configuration and reload behavior |
| `streaming-and-cancellation-testing.md` | SSE framing and cancellation propagation |
| `resilience-testing.md` | Timeouts, retries, failover, and outages |
| `security-testing.md` | Fail-closed security controls and data protection |
| `llm-evaluation-strategy.md` | Offline model-quality evaluation boundary |
| `end-to-end-testing.md` | Full workflows with a controlled provider |
| `test-environments-and-data.md` | Isolation, synthetic data, and determinism |
| `coverage-and-quality-metrics.md` | Coverage as a diagnostic quality signal |
| `ci-testing-pipeline.md` | Tiered pipeline and release gates |
| `adr/` | Step 26 governance decisions ADR-026-001 through ADR-026-004 |

The `adr/` subdirectory holds the four governance records listed below.

## 4. Relationship to Existing Documentation

| Area | Role |
|---|---|
| `../04-api/api-architecture.md` | Public and admin API surface under test |
| `../06-architecture/provider-port-contracts.md` | Canonical `LlmProvider` and `ProviderPortError` |
| `../09-configuration-management/README.md` | PostgreSQL configuration versions and snapshots |
| `../11-security/README.md` | Authentication, authorization, and tenant isolation |
| `../12-deployment/ci-cd-architecture.md` | CI wiring and pipeline stages |
| `../13-reliability/fault-injection-testing.md` | Failure injection levels and verification matrix |
| `../14-performance/regression-testing.md` | Performance baselines and regression checks |
| `../17-data-architecture/database-schema.md` | Canonical tables, constraints, and ownership under test |
| `../29-security/security-testing.md` | Step 29 authentication and authorization security test matrix |
| `../16-infrastructure/database-migrations-and-testing.md` | Migration and persistence verification |
| `../18-operations/runbook.md` | Operational procedures and incident evidence |

This directory adds test evidence for designs defined elsewhere. It does not replace the API, reliability, performance, security, or operational documents.

## 5. Testing Principles

1. Prefer behavior over implementation detail; assert observable outcomes and contracts.
2. Keep domain tests independent of databases, Redis, HTTP, and Tokio runtimes.
3. Use real infrastructure when the behavior under test belongs to that infrastructure.
4. Mock external systems at boundaries; never mock gateway-owned policy.
5. Keep tests deterministic, repeatable, and independent of wall-clock time and shared state.
6. Treat failure paths as first-class cases: timeouts, throttling, outages, and cancellation.
7. Treat coverage as a diagnostic signal, not a release target.
8. Verify authorization at every protected boundary, including `/v1` and `/admin/v1`.

## 6. Governance Decision Index

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-026-001 | Testing Pyramid | [`ADR-026-001-testing-pyramid.md`](adr/ADR-026-001-testing-pyramid.md) | Proposed |
| ADR-026-002 | Provider Simulation | [`ADR-026-002-provider-simulation.md`](adr/ADR-026-002-provider-simulation.md) | Proposed |
| ADR-026-003 | Integration Test Environment | [`ADR-026-003-integration-test-environment.md`](adr/ADR-026-003-integration-test-environment.md) | Proposed |
| ADR-026-004 | Quality Gates | [`ADR-026-004-quality-gates.md`](adr/ADR-026-004-quality-gates.md) | Proposed |

## 7. Implementation Roadmap

| Step | Implementation | Expected result |
|---:|---|---|
| 1 | Adopt confidence goals and principles | Shared definition of test value |
| 2 | Publish canonical contract anchors | One naming and ownership reference |
| 3 | Pin workspace test dependencies | Reproducible toolchain |
| 4 | Add domain unit tests | Fast invariant protection |
| 5 | Add application tests with port mocks | Policy and orchestration confidence |
| 6 | Add repository tests with containers | Real SQL and migration evidence |
| 7 | Add provider adapter tests with HTTP simulation | Deterministic failure classification |
| 8 | Add `/v1` and `/admin/v1` contract tests | Stable external shapes |
| 9 | Add streaming, error-format, and authz tests | Protected protocol boundaries |
| 10 | Add resilience and security scenarios | Deliberate failure-path evidence |
| 11 | Add performance regression checks | Protected latency and buffer limits |
| 12 | Wire tiered CI gates | Fast feedback plus scheduled depth |

## 8. Acceptance Criteria

- [x] The goal is confidence across boundaries rather than coverage alone.
- [x] Eight test layers, their targets, and typical speeds are documented.
- [x] Canonical API, identifier, port, error, and configuration decisions are documented.
- [x] Toolchain roles and dev-only dependency placement are documented.
- [x] Clean-architecture test boundaries and allowed doubles are documented.
- [x] Domain tests exist in `crates/gateway-domain`.
- [ ] Application tests exist in `crates/gateway-application`.
- [ ] PostgreSQL and Redis behavior is verified with real infrastructure.
- [ ] Protected `/v1` and `/admin/v1` boundaries have authorization tests.
- [ ] CI separates fast pull-request checks from slower scheduled exercises.
- [ ] Test fixtures use synthetic credentials only.

## 9. Related Documents

- `../04-api/api-architecture.md`
- `../06-architecture/provider-port-contracts.md`
- `../12-deployment/ci-cd-architecture.md`
- `../13-reliability/README.md`
- `../14-performance/README.md`
- `../16-infrastructure/database-migrations-and-testing.md`
- `../18-operations/runbook.md`
- `../29-security/security-testing.md`
- `../implementation/authentication-authorization-roadmap.md`
- `testing-strategy.md`
- `testing-pyramid.md`
- `rust-testing-toolchain.md`
- `clean-architecture-testing.md`
