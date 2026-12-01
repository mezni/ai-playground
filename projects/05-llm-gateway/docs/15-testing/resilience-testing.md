# Resilience Testing

## 1. Purpose

Define Step 24 verification that reliability controls behave predictably under provider, network, infrastructure, and internal failures. Reliability is a whole request-path property and must never bypass authentication, authorization, tenant isolation, quota, budget, residency, or configuration policy from [`../13-reliability/reliability-architecture.md`](../13-reliability/reliability-architecture.md) and [`../11-security/README.md`](../11-security/README.md).

Tests use synthetic tenants, synthetic keys such as `<synthetic-key>`, controlled providers, and normalized failure classes. They never use real credentials, prompts, completions, or raw provider error bodies.

## 2. Verification Flow

```mermaid
flowchart TD
    A[Synthetic request] --> B[Inject bounded fault]
    B --> C[Observe policy decision]
    C --> D[Restore dependency]
    D --> E[Assert recovery and evidence]
```

Every arrow is bounded by the request deadline. Faults are time-boxed, scoped to a test tenant or deployment group, and automatically aborted on security bypass, data loss, or unbounded retry behavior.

## 3. Failure Scenario Matrix

| ID | Scenario | Injection | Expected behavior | Recovery assertion |
|---|---|---|---|---|
| F-01 | Provider timeout | WireMock delay beyond attempt timeout | Attempt cancelled at deadline; bounded retry only if eligible | No provider call after deadline; no leaked permits |
| F-02 | Provider `429` | WireMock normalized rate-limit response | Jittered bounded backoff or eligible failover; no retry storm | Retry budget and attempt count within configured bounds |
| F-03 | Provider `500` | WireMock normalized internal error | Conditional policy applies; safe public error when exhausted | No raw error body in logs or responses |
| F-04 | Provider connection reset | Toxiproxy reset before and after first stream chunk | Pre-output retry may proceed; post-output switch prohibited | Stream resources released; cancellation propagates |
| F-05 | Redis unavailable | Testcontainers Redis stopped or partitioned | Client rate limits use only documented bounded tolerance; quota and budget fail closed | No leaked permits; no security or spend bypass after recovery |
| F-06 | PostgreSQL unavailable | Testcontainers PostgreSQL stopped | Durable writes fail closed; reads follow documented policy; outbox resumes later | No duplicate usage record after restart |
| F-07 | Secrets manager unavailable | Secrets-manager stub stopped or stale version served | Cached references resolve only within TTL; otherwise fail closed | No invented credential and no secret value exposed |
| F-08 | Config broker unavailable | Broker container stopped | Active snapshot remains authoritative; reconciliation retries with backoff | Last-known-good config remains valid and checksum matches |
| F-09 | Telemetry exporter unavailable | Exporter sink rejected or paused | Bounded exporter queue; inference not interrupted | Buffering or dropping follows declared policy; failure is observable |
| F-10 | Instance terminated | Chaos Mesh pod kill during in-flight requests | Other instances continue; in-flight work cancelled | Leases expire or are fenced; no duplicate charges or side effects |
| F-11 | All providers unavailable | All WireMock stubs return normalized errors | Failover and fallback exhausted; standardized public error | No provider bypass; no uncharged completed inference |
| F-12 | Breaker open | Force failure threshold and cooldown | Open state rejects immediately with documented error | Closed to open to half-open to closed transitions observed; probes bounded and jittered |

Scenario design follows [`../13-reliability/fault-injection-testing.md`](../13-reliability/fault-injection-testing.md) and [`../13-reliability/chaos-engineering.md`](../13-reliability/chaos-engineering.md).

## 4. Tooling

| Tool | Use |
|---|---|
| WireMock | Provider `timeout`, `429`, `500`, reset, and streaming fault stubs |
| Toxiproxy | Latency, bandwidth restriction, and connection faults on provider or dependency links |
| Testcontainers | PostgreSQL, Redis, broker, secrets-manager stub, and exporter sink |
| Chaos Mesh | Instance termination and network partition in staging |
| Rust mocks | In-process `LlmProvider`, `SecretStore`, telemetry exporter, and policy fakes |

WireMock and Toxiproxy provide deterministic L2 and L3 faults; Chaos Mesh is limited to approved L4 staging experiments. Production injection is never an automatic pipeline step.

## 5. Recovery Assertion Checklist

| Assertion | Verification |
|---|---|
| No leaked permits | Compare acquired and released bulkhead, concurrency, and reservation handles after every case |
| No unbounded retries | Assert attempt count, retry-budget debits, and rejection count against configured ceilings |
| No duplicate charges | Reconcile reservations and usage records by idempotency key; replay produces one charge |
| Correct breaker transitions | Inspect transition events and metrics for each state change and bounded half-open probes |
| Deadlines respected | Trace timestamps show no downstream work after absolute deadline or client cancellation |
| Resource recovery | Connections, streams, queues, and leases return to bounded baseline after dependency restore |
| Last-known-good config valid | Applied version and checksum unchanged during config faults; reconciliation succeeds afterward |
| Logs and metrics identify failure | Normalized reason, failure-domain key, request ID, trace ID, and attempt index are present without sensitive content |

Observability requirements are in [`../18-operations/metrics-catalog.md`](../18-operations/metrics-catalog.md) and [`../18-operations/structured-logging.md`](../18-operations/structured-logging.md).

## 6. Policy Invariants Under Fault

1. Authorization, quota, budget, tenant, and residency checks run before every provider attempt and failover.
2. Retry, failover, or fallback never re-enters admission without rechecking policy.
3. Streaming requests do not switch provider after the first public stream chunk.
4. Degraded infrastructure modes do not silently disable security or spend controls.
5. Breaker-open, budget-exhausted, and overload states return documented public errors.
6. Telemetry failure does not become an authorization source or block inference.

Provider execution and classification rules are in [`../13-reliability/provider-failover.md`](../13-reliability/provider-failover.md) and [`../13-reliability/circuit-breaker-architecture.md`](../13-reliability/circuit-breaker-architecture.md).

## 7. Levels and Gates

| Gate | Levels | Requirement |
|---|---|---|
| Pull request | L0 to L1 | Deadline, classification, jitter, and label-bound unit tests pass |
| Merge check | L2 | Testcontainers and Toxiproxy integration matrix passes |
| Nightly | L3 | Failover, idempotency, outbox replay, and breaker recovery pass |
| Scheduled staging | L4 | Chaos Mesh cases pass with SLO guardrails and automatic abort |
| Manual game day | L5 | Approved plan, narrow scope, kill switch, and [`../18-operations/runbook.md`](../18-operations/runbook.md) |

A failing resilience test blocks release in the same way as a functional test failure.

## 8. Acceptance

Resilience testing is accepted when all twelve failure scenarios are reproducible, every recovery assertion holds, deadlines and policy checks remain intact in every degraded mode, and failure evidence is attributable without exposing secrets or customer content.

## 9. Related Documents

- [`../09-configuration-management/failure-recovery.md`](../09-configuration-management/failure-recovery.md)
- [`../11-security/security-testing-strategy.md`](../11-security/security-testing-strategy.md)
- [`../13-reliability/redis-resilience.md`](../13-reliability/redis-resilience.md)
- [`../13-reliability/database-resilience.md`](../13-reliability/database-resilience.md)
- [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md)
- [`../18-operations/slo-sli-error-budget.md`](../18-operations/slo-sli-error-budget.md)
