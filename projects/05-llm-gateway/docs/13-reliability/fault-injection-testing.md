# Fault-Injection Testing

## 1. Purpose

Define deterministic fault-injection tests that verify resilience behavior before runtime chaos experiments.

Tests use synthetic tenants, synthetic providers, and normalized failure classes. They never use real credentials, prompts, completions, or raw provider error bodies.

## 2. Relationship to Chaos Engineering

| Concern | Fault-injection testing | Chaos engineering |
|---|---|---|
| Goal | Deterministic verification of expected behavior | Discovery under realistic controlled failure |
| Environment | Unit, integration, and staging by default | Staging or approved controlled production |
| Execution | Automated and repeatable | Planned experiment with guardrails |
| Evidence | Assertions and CI artifacts | Timelines, dashboards, and SLO impact |
| Production | No automatic injection | L4 only with approval |

Runtime experiment design is defined in `chaos-engineering.md`.

## 3. Levels

| Level | Scope | Tools | Typical faults |
|---|---|---|---|
| L0 | Pure unit | In-process fakes | Error classification, timeout classification, label validation |
| L1 | Component | Tokio test utilities and fake ports | Deadline expiry, cancellation, semaphore saturation |
| L2 | Integration | Testcontainers and Toxiproxy | PostgreSQL restart, Redis outage, latency, connection reset |
| L3 | Service | Ephemeral deployment and provider stub | Failover, fallback, idempotency, outbox replay, breaker transitions |
| L4 | Staging cluster | Chaos Mesh or Litmus, k6 or Locust | Pod kill, partition, resource pressure, realistic load |
| L5 | Controlled production game day | Approved experiment tooling | Narrow, manually authorized faults only |

CI automates L0 through L4 staging where available. L5 is never an automatic pipeline step.

## 4. Injection Points

| Injection point | Fault | Required assertion |
|---|---|---|
| Provider adapter | Timeout, normalized error, rate-limit class | Bounded retries and correct `GatewayFailure` code |
| Deadline context | Early expiry | No downstream work after deadline |
| Retry budget | Exhaustion | Final failure and no retry amplification |
| Circuit breaker | Forced open and half-open | Rejections bounded; jittered probe allowed |
| Bulkhead | Saturated semaphore | Pool-specific rejection without cross-pool impact |
| Queue and backpressure | Full queue | Bounded wait, deterministic load shedding |
| Stream | Reset after partial output | No provider switch after output; resources released |
| Idempotency | Duplicate delivery | Single durable side effect |
| Configuration store | Invalid snapshot, missed event, old version | Active snapshot preserved; reconciliation recovers |
| Secret store | Unavailable or stale version | No invented credentials; fail closed after cache TTL |
| PostgreSQL | Connection loss or failover | Durable writes fail closed; outbox resumes |
| Redis | Latency or outage | Degraded mode respects security and quota limits |
| Lease and fence | Expired lease, stale token | Side effects stop; fenced owner rejected |
| Region control | Partition and promotion race | Only one fenced leader writes |

## 5. Test Patterns

```rust
#[tokio::test]
async fn provider_timeout_uses_bounded_retries() {
    let provider = StubProvider::failing_with(ProviderFault::Timeout);
    let result = gateway.infer(&request, &provider).await;

    assert!(matches!(result, Err(GatewayFailure::FailoverExhausted)));
    assert_eq!(provider.attempts(), MAX_ATTEMPTS);
}
```

```rust
#[tokio::test]
async fn invalid_snapshot_preserves_active_config() {
    let before = runtime.active_config_version();
    store.publish_invalid_snapshot();

    let result = runtime.reconcile().await;

    assert!(result.is_err());
    assert_eq!(runtime.active_config_version(), before);
}
```

```rust
#[tokio::test]
async fn fenced_worker_stops_side_effects() {
    let lease = coordinator.acquire("usage_reconcile").await.unwrap();
    lease_store.expire(&lease).await;

    assert!(worker.step(&lease).await.is_err());
}
```

## 6. Verification Matrix

| Scenario | Fault | Level | Assertion | Taxonomy or metric |
|---|---|---|---|---|
| Provider latency | Toxiproxy delay | L2-L3 | Deadline enforced and retries bounded | `PROVIDER_TIMEOUT`, `gateway_retries_total` |
| Provider failure | Normalized error class | L2 | Retry and failover proceed only when eligible | `PROVIDER_ERROR`, `gateway_failovers_total` |
| Provider rate limiting | Normalized rate-limit class | L2 | Backoff uses jitter and quota policy | `PROVIDER_RATE_LIMITED` |
| Stream reset | Connection reset after first token | L2-L3 | No switch after partial output; cancellation propagates | `STREAM_INTERRUPTED` |
| Client cancellation | Dropped client connection | L1-L2 | Provider work cancelled and resources released | `CLIENT_CANCELLED` |
| Retry amplification | High failure rate and burst load | L3 | Retry budget prevents amplification | `RETRY_BUDGET_EXHAUSTED` |
| Breaker recovery | Forced open then half-open | L1-L2 | Probes are jittered and bounded | `CIRCUIT_OPEN`, `gateway_circuit_breaker_transitions_total` |
| Bulkhead saturation | Filled provider pool | L1-L2 | Other pools remain unaffected | `BULKHEAD_REJECTED` |
| Queue overflow | Full bounded queue | L1-L2 | Load shed is deterministic | `QUEUE_OVERFLOW`, `gateway_load_shed_total` |
| Invalid snapshot | Bad checksum | L2 | Active snapshot unchanged | `CONFIG_STALE`, rejection metric |
| Missed notification | Suppressed event | L2 | Reconciliation applies authoritative version | `gateway_config_reconciliations_total` |
| Expired security config | Stale revocation snapshot | L2-L3 | Affected operation fails closed | `CONFIG_STALE` |
| Secret unavailable | Missing resolved version | L2 | No credential value created or exposed | `SECRET_UNAVAILABLE` |
| PostgreSQL outage | Container stop | L2 | Durable writes fail closed; reads follow policy | `DATABASE_UNAVAILABLE` |
| Outbox replay | Duplicate publish | L2-L3 | Single durable usage record | `gateway_idempotency_duplicates_total` |
| Redis outage | Container stop or latency | L2 | Quota and security policy never bypassed | `CACHE_UNAVAILABLE` |
| Lease expiry | TTL advancement | L2 | Background work stops before next side effect | `gateway_lease_renewal_failures_total` |
| Split-brain promotion | Two promotion attempts | L3 | Old owner fenced before new owner writes | `COORDINATION_FENCED` |
| Global quota lag | Delayed counter update | L3 | Allocated share bounds overshoot | `gateway_global_quota_adjustments_total` |
| Residency override | Stale region policy | L3 | Request rejected, data not moved | `gateway_residency_denials_total` |
| Region loss | Staged partition | L4 | Promote with quorum and fence; reconcile usage | `gateway_region_failover_total` |

## 7. CI Gates

| Gate | Levels | Requirement |
|---|---|---|
| Pull request | L0-L1 | All tests deterministic and fast |
| Merge check | L2 | Integration tests with containers and Toxiproxy pass |
| Nightly | L3 | Service-level failover, idempotency, and reconciliation tests pass |
| Scheduled staging | L4 | Load and cluster fault tests pass with SLO guardrails |
| Manual game day | L5 | Approved plan, narrow scope, and automatic abort |

A failing reliability test blocks release in the same way as a functional test failure.

## 8. Safeguards

1. Use synthetic data and provider stubs by default.
2. Bound every fault by time, traffic share, target service, and deployment group.
3. Assert label validity with the closed vocabulary from `reliability-observability.md`.
4. Assert redaction of sensitive content in logs, traces, and errors.
5. Require approval and a kill switch for L4 and L5.
6. Never configure CI to inject faults into production automatically.
7. Stop immediately on security bypass, data loss, or unbounded retry behavior.
8. Preserve test evidence without recording prompts, completions, or credentials.

## 9. Coverage Ownership

| Area | Owner | Primary evidence |
|---|---|---|
| Timeouts and retries | Runtime | L0-L2 assertions and retry metrics |
| Provider failover and fallback | Provider Integrations | L2-L3 assertions and failover metrics |
| Streaming | Streaming | Stream reset and cancellation tests |
| Configuration recovery | Configuration Platform | Snapshot, reconciliation, and stale-security tests |
| Persistence and outbox | Platform | PostgreSQL and outbox tests |
| Coordination and fencing | Platform | Lease and split-brain tests |
| Security-critical paths | Security | Fail-closed and redaction tests |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-13 | Chaos engineering | Proposed |

## 11. Related Documents

- `docs/10-observability/testing-strategy.md`
- `docs/11-security/README.md`
- `docs/12-deployment/deployment-testing.md`
- `docs/15-testing/configuration-testing.md`
- `docs/15-testing/resilience-testing.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `chaos-engineering.md`
- `configuration-recovery.md`
- `distributed-coordination.md`
- `multi-region-reliability.md`
- `reliability-observability.md`
