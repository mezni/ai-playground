# Testing Pyramid

## 1. Purpose

Define the layered test pyramid for `llm-gateway`, what each layer validates, its typical speed, and where it runs.

The pyramid is a confidence structure, not a quota of test counts. Lower layers give fast, precise feedback; upper layers prove behavior that cannot be inferred from parts.

## 2. Pyramid Model

```mermaid
flowchart TB
    Operational[Operational exercises] --> E2E[End-to-end]
    E2E --> Contract[Contract]
    Contract --> Integration[Integration]
    Integration --> Application[Application]
    Application --> Unit[Unit]
```

Arrows mean "rests on". Each layer must be trustworthy before the layer above it adds useful evidence.

## 3. Layer Catalog

| Layer | Validates | Typical speed | CI tier |
|---|---|---|---|
| Unit | Domain invariants, value objects, pure transforms | Milliseconds | Every commit |
| Application | Use-case orchestration, policy, port error handling | Milliseconds to tens of milliseconds | Every commit |
| Integration | SQL, migrations, Redis behavior, adapter mappings | Hundreds of milliseconds to seconds | Pull request |
| Contract | Request, response, error, and SSE shapes | Seconds | Pull request |
| End-to-end | Full gateway flow with a controlled provider | Tens of seconds to minutes | Merge or nightly |
| Performance | Latency, throughput, bounded buffers, regressions | Minutes | Scheduled |
| Security | Authorization, tenant isolation, abuse controls | Minutes to hours | Pull-request subset, scheduled |
| Resilience | Timeouts, retries, failover, outages, cancellation | Minutes to hours | Scheduled |

Speeds are targets for test design, not measured promises. A layer that becomes slow should be split or moved to a higher tier.

## 4. Unit and Application Layers

| Aspect | Unit | Application |
|---|---|---|
| Subject | Domain entities, value objects, pure functions | Use cases and routing policy |
| Doubles | None or simple value fixtures | Port mocks for `LlmProvider`, repositories, clock, policy |
| Runtime | Plain `#[test]` | Plain `#[test]` or controlled async harness |
| Example assertion | Invalid state transition rejected | Retry decision made above `LlmProvider` |
| Forbidden | Database, Redis, HTTP, Tokio runtime | Real provider calls and real infrastructure |

Domain tests use `LogicalRequest` and `LogicalRequestId` vocabulary. Application tests verify that adapters classify failures into `ProviderPortError` variants while routing and application code own retry and fallback decisions.

## 5. Integration and Contract Layers

| Layer | Realistic environment | Example evidence |
|---|---|---|
| Integration | PostgreSQL and Redis through containers | Migration applies; version is read from PostgreSQL; Redis notification loss changes no authoritative state |
| Integration | HTTP simulation for provider endpoints | 429 becomes `ProviderPortError::RateLimited` with `retry-after` preserved |
| Contract | Gateway router and serializers | `/v1` request validation and canonical error format |
| Contract | Admin router and serializers | `/admin/v1` resource shapes and status codes |
| Contract | SSE fixtures | Event framing, `chatcmpl-*` public identifier, and terminal event |

Contract tests assert external shapes, not internal type names. They must reject legacy forms such as `/api/admin/v1` and must never expose `LogicalRequestId` as a public completion identifier.

## 6. End-to-End Layer

1. Run the real gateway with real routing, authentication, configuration snapshots, and adapters.
2. Use a controlled provider with fixed first-event latency, inter-token delay, and error rate.
3. Cover at least one non-streaming request, one streaming request, one authorized admin action, and one denied cross-plane action.
4. Assert observable results: status, body shape, SSE termination, usage record, and audit evidence.
5. Use synthetic credentials and isolated tenants; see `test-environments-and-data.md`.
6. Keep the controlled provider from becoming the bottleneck before drawing conclusions.

End-to-end tests supplement lower layers; they do not replace targeted assertions for domain, persistence, or error mapping.

## 7. Performance, Security, and Resilience Layers

| Layer | Primary question | Tooling anchor |
|---|---|---|
| Performance | Do gateway-owned latency, throughput, and bounded resources hold? | Criteria benchmarks and k6 scenarios in `../14-performance/README.md` |
| Security | Can a caller bypass authz, tenant isolation, quotas, or credential scope? | Boundary tests in `../11-security/README.md` |
| Resilience | Does the gateway fail predictably under timeouts, throttling, outages, and cancellation? | Fault injection in `../13-reliability/fault-injection-testing.md` |

These layers are observational as well as assertive: they record evidence for release review, dashboards, and runbooks. They must respect the same synthetic-data and credential rules as functional tests.

## 8. Keeping the Pyramid Healthy

1. Fix a defective lower-layer test instead of compensating with a slower upper-layer test.
2. Avoid duplicating the same assertion at every layer; each layer owns a distinct question.
3. Keep upper-layer scenarios short enough to diagnose from their failure output.
4. Quarantine flaky tests immediately and restore determinism before re-enabling them.
5. Review test speed trends alongside failure rates.
6. Do not allow mocked infrastructure to create an inverted pyramid where slow system tests are the only real evidence.

## 9. Acceptance

The pyramid is accepted when each layer has a defined validation target and typical speed, lower layers remain fast and deterministic, real infrastructure evidence exists above port mocks, and operational layers provide release evidence rather than replacing functional tests.

## 10. Related Documents

- `README.md`
- `testing-strategy.md`
- `rust-testing-toolchain.md`
- `clean-architecture-testing.md`
- `../13-reliability/fault-injection-testing.md`
- `../14-performance/benchmarking-strategy.md`
- `../14-performance/load-testing-strategy.md`
