# Domain Unit Testing

## 1. Purpose

Define pure domain unit tests for `llm-gateway`. These tests prove invariants, decisions, and emitted facts without an external runtime.

A domain unit test must be deterministic, synchronous, and independent of delivery mechanisms.

## 2. Boundary

| Concern | In scope | Out of scope |
|---|---|---|
| State | Aggregate methods and rejected transitions | SQL repositories and schema mapping |
| Time | Injected clock, deadline, and counters | Tokio timers and wall-clock sleeps |
| Policy | Pure eligibility and admission decisions | Configuration fetch and publication |
| Events | Recorded domain events and payloads | Broker publication and Redis streams |
| Concurrency | Version arguments and conflict decisions | Threads, pools, and async runtimes |

No PostgreSQL, Redis, HTTP, Axum, SQLx, provider SDK, or Tokio runtime appears in these tests. Adapter behavior belongs in `../15-testing/infrastructure-integration-testing.md`.

## 3. Test Targets

| Target | Question | Evidence |
|---|---|---|
| Entity invariants | Is every successful mutation legal? | State before and after the operation |
| Value objects | Are invalid values rejected at construction? | Constructor errors and boundary values |
| State transitions | Is the next state reachable from the current state? | Accepted and rejected transitions |
| Policies | Does the rule produce the expected decision and reason? | Decision value and reason code |
| Domain events | Which facts were recorded? | Exact event types, order, and safe payloads |
| Business rules | Is a cross-aggregate rule enforced without infrastructure? | Denial with no state change |

Invariants are defined in `../03-domain-modeling/aggregate-invariants.md`.

## 4. Value Object Example

`ConcurrencyLimit` is a pure value object. It cannot fetch configuration, acquire a permit, or sleep.

```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ConcurrencyLimit(u32);

impl ConcurrencyLimit {
    pub fn new(value: u32) -> Result<Self, DomainError> {
        if value == 0 {
            return Err(DomainError::InvalidConcurrencyLimit);
        }
        Ok(Self(value))
    }

    pub fn value(self) -> u32 {
        self.0
    }

    pub fn admits(self, in_flight: u32) -> bool {
        in_flight < self.0
    }
}

#[test]
fn concurrency_limit_rejects_zero_and_admits_below_limit() {
    assert!(ConcurrencyLimit::new(0).is_err());

    let limit = ConcurrencyLimit::new(2).unwrap();

    assert_eq!(limit.value(), 2);
    assert!(limit.admits(0));
    assert!(limit.admits(1));
    assert!(!limit.admits(2));
}
```

## 5. Test Matrix

| Scenario | Given | When | Then | Canonical reference |
|---|---|---|---|---|
| Tenant disabled | Tenant with `enabled = false` | Authorize inference | Deny with a tenant-disabled rule; no request state change | `../03-domain-modeling/aggregate-invariants.md` |
| API key expired | Key with past expiry | Authenticate key | Reject as expired; no tenant context or provider request | `../03-domain-modeling/aggregate-invariants.md` |
| Alias resolution | Public alias with one active descriptor | Resolve alias | Return the descriptor; provider-native identifiers stay outside the domain | `../03-domain-modeling/routing-domain-model.md` |
| Incompatible provider | Candidate lacks a required capability | Evaluate model compatibility | Mark ineligible; no attempt can be created | `../03-domain-modeling/routing-domain-model.md` |
| Rate limit | Consumed count equals the configured limit | Evaluate admission | Deny; no side effect and no success event | `../13-reliability/load-shedding.md` |
| Hard budget | Remaining hard budget is zero | Evaluate synchronous admission | Deny; asynchronous usage hints are not sufficient | `../03-domain-modeling/event-delivery-and-outbox.md` |
| Disabled provider | Provider with `enabled = false` | Select routing candidate | Exclude candidate with an eligibility reason | `../03-domain-modeling/aggregate-invariants.md` |
| Invalid config publication | Candidate snapshot fails validation | Publish candidate version | Reject; active version and effective rules are unchanged | `../09-configuration-management/configuration-testing.md` |
| Non-negative usage | Token counts supplied as signed inputs | Construct `TokenUsage` | Reject negative values; valid total equals input plus output | `../03-domain-modeling/inference-domain-model.md` |
| Idempotency consistency | Same tenant, operation, key, and fingerprint | Compare stored and submitted scope | Replay the same decision; different fingerprint yields a conflict | `../13-reliability/idempotency-and-deduplication.md` |
| Breaker transitions | `CLOSED` breaker with threshold failures | Failure, cooldown, then bounded probes | `OPEN` to `HALF_OPEN` to `CLOSED`; non-retryable errors do not open it | `../13-reliability/circuit-breaker-architecture.md` |

## 6. Assertion Rules

1. Cover the valid transition, the invalid transition, and the relevant boundary for each invariant.
2. Assert that a rejected operation leaves the aggregate and event list unchanged.
3. Assert event type, order, and version; never assert on raw provider content or credentials.
4. Inject clocks, counters, and decision inputs instead of sleeping or spawning tasks.
5. Keep one business rule per test so a failure identifies the broken rule.
6. Treat breaker transitions as state-machine decisions; reliability timing policy is not retested here.

## 7. Coverage and Gates

| Gate | Requirement |
|---|---|
| Pull request | All domain unit tests pass with no containers or network |
| Merge check | New or changed invariants have valid, invalid, and boundary cases |
| Nightly | Generated boundary cases and property checks pass |
| Release | Coverage report maps each invariant in `../03-domain-modeling/` to a test |

A failing domain test blocks release in the same way as a functional test failure.

## 8. Related Documents

- `../03-domain-modeling/`
- `../05-application/`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/`
- `../13-reliability/fault-injection-testing.md`
- `../16-infrastructure/`
