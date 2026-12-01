# Testing Strategy

## 1. Purpose

Define how `llm-gateway` builds confidence across domain, application, infrastructure, API, and operational boundaries.

Success is a release decision supported by evidence that each boundary behaves as designed. Coverage numbers are collected as diagnostics, never treated as proof of correctness.

## 2. Confidence Boundaries

| Boundary | Risk | Evidence that reduces it |
|---|---|---|
| Domain | Wrong invariants, invalid state transitions | Pure unit tests over value objects and aggregates |
| Application | Wrong orchestration, policy, or error handling | Use-case tests with port mocks and deterministic clocks |
| Infrastructure | SQL, migration, serialization, or adapter mapping defects | Real PostgreSQL and Redis, realistic HTTP simulations |
| API and presentation | Broken parsing, status, serialization, auth, or SSE frames | Contract, middleware, and streaming protocol tests |
| Operational | Degradation under load, failure, or attack | Performance, security, and resilience exercises |

The boundaries are complementary. A test suite strong in one boundary cannot compensate for an untested boundary.

```mermaid
flowchart LR
    Domain[Domain behavior] --> Application[Application orchestration]
    Application --> Infrastructure[Infrastructure adapters]
    Infrastructure --> API[API and presentation]
    API --> Operational[Operational behavior]
```

## 3. Testing Principles

1. Assert behavior and observable outcomes, not private implementation choices.
2. Keep domain rules independent of databases, Redis, HTTP clients, and Tokio runtimes.
3. Use real infrastructure for infrastructure behavior; mocks cannot prove SQL or Redis semantics.
4. Mock external systems at boundaries; do not mock gateway-owned routing, quotas, or policy.
5. Make every test deterministic and repeatable with fixed fixtures, injected clocks, and isolated state.
6. Deliberately test failure paths: deadlines, throttling, provider outages, configuration drift, and cancellation.
7. Use coverage to find untested branches, not to declare readiness.
8. Verify authorization at every protected boundary, including `/v1`, `/admin/v1`, and background entry points.

## 4. Evidence Model

| Question | Primary evidence | Layer |
|---|---|---|
| Is a domain rule correct? | Invariant and transition assertions | Unit |
| Is a use case orchestrated correctly? | Port call order and outcome assertions | Application |
| Does persistence behave correctly? | Real database transaction and migration tests | Integration |
| Does an adapter normalize failures? | Simulated provider responses mapped to canonical errors | Integration |
| Is the external contract stable? | Request, response, error, and SSE shape assertions | Contract |
| Does the whole flow work? | Full gateway with a controlled provider | End-to-end |
| Does it hold under stress or failure? | Baselines, fault injection, and abuse scenarios | Operational |

Every requirement that gates release must name its evidence source. Unmapped requirements are not covered by testing claims.

## 5. Canonical Contract Anchors

| Topic | Canonical decision | Test implication |
|---|---|---|
| Public API | `/v1` | Contract tests target this base path only |
| Admin API | `/admin/v1` | Inference credentials must never reach admin operations |
| Internal request | `LogicalRequest`, `LogicalRequestId` | Use these names in domain and application tests |
| Public completion ID | `chatcmpl-*` | Assert public responses never expose `LogicalRequestId` |
| Provider port | `LlmProvider` | Use this name, not `ProviderGateway` or `LlmProviderPort` |
| Provider errors | `ProviderPortError` | Assert canonical variants, not provider SDK errors |
| Configuration truth | PostgreSQL versions | Tests read authoritative state from PostgreSQL |
| Notifications | Redis is notification only | Redis loss must not change authoritative configuration |
| Retry and fallback | Owned by routing and application | Test policy above the provider port |
| Failure classification | Owned by adapters | Test mapping into `ProviderPortError` variants |

The canonical `ProviderPortError` variants are `RateLimited`, `Unavailable`, `Timeout`, `ConnectionFailed`, `AuthenticationFailed`, `ModelUnavailable`, `UnsupportedCapability`, `InvalidRequest`, `ProtocolError`, and `Internal`.

See `../06-architecture/provider-error-mapping.md`, `../08-admin-control-plane/management-api-specification.md`, and `../09-configuration-management/README.md` for the authoritative definitions.

## 6. Failure-Path Expectations

| Scenario | Expected behavior | Evidence |
|---|---|---|
| Provider timeout | One adapter attempt; routing decides retry | Application test with `LlmProvider` mock |
| Provider 429 with `retry-after` | `ProviderPortError::RateLimited` with delay preserved | HTTP simulation in adapter test |
| Redis notification loss | PostgreSQL version remains authoritative | Integration test with Redis stopped |
| PostgreSQL unavailable | Safe fail-closed or documented degraded behavior | Failure-injection test |
| Client disconnect mid-stream | Provider work cancelled and stream resources released | Concurrency and stream test |
| Invalid admin credential | 401 or 403 with canonical error format | Authorization boundary test |
| Inference credential used on `/admin/v1` | Denied | Cross-plane authorization test |
| Unknown model alias | Predictable rejection, not provider-specific error | Contract and application tests |

Failure-path tests assert both the outcome and that security, quota, and isolation controls were not bypassed.

## 7. Determinism and Test Data

1. Inject clocks, identifiers, and randomness through ports instead of reading global state.
2. Use fixed fixtures for requests, configuration versions, and provider events.
3. Use synthetic credentials such as `<synthetic-key>` and isolated test tenants.
4. Never use production data, billable provider accounts, or real bearer tokens.
5. Give each test its own database schema, tenant scope, or container instance.
6. Avoid sleeps where an injected clock, notification, or awaitable condition can be used.
7. Set explicit timeouts so a hung test fails rather than blocking a pipeline.

See `test-environments-and-data.md` and `../14-performance/load-testing-strategy.md` for fixture and credential rules.

## 8. Confidence Tiers

| Tier | Trigger | Contents | Gate |
|---|---|---|---|
| Local | Developer iteration | Unit and application tests | Must pass before push |
| Pull request | Every change | Unit, application, fast integration, contract, authz | Must pass before merge |
| Merge | Protected branches | Full integration, end-to-end, streaming | Must pass before release candidate |
| Scheduled | Nightly or weekly | Performance, security, resilience, soak | Trend and threshold review |
| Release | Release candidate | Full suite plus operational smoke checks | Explicit release approval |

Fast tiers must stay fast enough to be routine. Slow tiers must remain mandatory for release confidence.

## 9. Coverage as a Diagnostic

1. Report line and branch coverage by layer, not as a single project number.
2. Investigate uncovered failure paths before uncovered happy paths.
3. Prefer fewer high-value assertions over many redundant ones.
4. Delete or rewrite tests that never fail for meaningful defects.
5. Use mutation-style questions during review: which defect would this test catch?

## 10. Acceptance

Testing strategy is accepted when each boundary has named evidence, canonical anchors are enforced by tests, failure paths are deliberate, credentials are synthetic, coverage is diagnostic only, and CI tiers match the confidence model.

## 11. Related Documents

- `README.md`
- `testing-pyramid.md`
- `rust-testing-toolchain.md`
- `clean-architecture-testing.md`
- `../06-architecture/provider-error-mapping.md`
- `../11-security/README.md`
- `../13-reliability/fault-injection-testing.md`
- `../14-performance/regression-testing.md`
