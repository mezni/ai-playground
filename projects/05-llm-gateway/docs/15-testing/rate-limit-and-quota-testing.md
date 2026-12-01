# Rate-Limit and Quota Testing

## 1. Purpose

Define concurrency-aware verification for request limits, token limits, concurrency limits, quotas, and budgets. These controls remain separate administrative concepts as defined in [`../08-admin-control-plane/rate-limits-quotas-and-budgets.md`](../08-admin-control-plane/rate-limits-quotas-and-budgets.md).

Tests use synthetic tenants, synthetic keys such as `<synthetic-key>`, controlled providers, and isolated counters. Never test against shared quotas, production billing accounts, or real provider credentials. Load-attribution rules follow [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md).

## 2. Policies Under Test

| Control | Scope | Enforcement point | Test focus |
|---|---|---|---|
| Request rate limit | Platform, organization, tenant, key | Admission before provider call | Requests per minute and per day |
| Token rate limit | Platform, organization, tenant | Admission and usage reconciliation | Tokens per minute |
| Concurrency limit | Tenant, key, provider | Admission and provider bulkhead | Simultaneous in-flight requests |
| Quota | Organization, tenant | Admission and usage records | Daily requests and monthly tokens |
| Budget | Organization, tenant | Admission with hard fail-closed spend control | Warning threshold and monetary hard limit |

Scope precedence is platform default, then organization, then tenant, then key. A more specific scope may only tighten a limit. Enforcement semantics follow [`../11-security/rate-limiting-and-abuse-prevention.md`](../11-security/rate-limiting-and-abuse-prevention.md).

## 3. Concurrency Test Harness

| Element | Requirement |
|---|---|
| Identity | Dedicated synthetic key per test, supplied through environment variables |
| Barrier | All requests reach admission before release so decisions observe the same state |
| Controlled provider | Deterministic latency, streaming behavior, and error injection |
| Clock | Injected or virtual clock for deterministic window and period boundaries |
| Isolation | Fresh tenant and scoped reset before every case; no counters carried between runs |
| Evidence | Per-request decision, limit owner, provider attempt count, reservation ID, and usage record |

Requests present an `Authorization` header of the form `Bearer <synthetic-key>`. Rejections must carry the standardized API error and an owning limit reason.

## 4. Rate and Concurrency Matrix

| ID | Scenario | Setup and action | Expected result |
|---|---|---|---|
| R-01 | Below threshold | Limit 10 RPM, release 6 simultaneous requests | All 6 admitted; exactly 6 provider attempts |
| R-02 | At threshold | Limit 10 RPM, release 10 simultaneous requests | All 10 admitted; next request rejected with the owning limit reason |
| R-03 | Above threshold | Limit 10 RPM, release 15 simultaneous requests | Exactly 10 admitted; 5 rejected; no extra provider calls |
| R-04 | Reset window | Consume allowance, advance virtual clock past window boundary | Allowance restored; previous-window usage does not block new requests |
| R-05 | Concurrent threshold | Two barriers of 10 requests each against one limit | Exactly 10 admissions across both barriers; no overshoot from stale reads |
| R-06 | Multiple keys under tenant | Two keys with per-key limit 5 and tenant limit 8, release 12 requests | Per-key limits and aggregate tenant limit both hold; tenant admission count never exceeds 8 |
| R-07 | Tenant versus key policy | Tenant limit tighter than sum of key limits | Effective lower limit applies; key policy cannot loosen tenant policy |
| R-08 | Concurrency saturation | Tenant concurrency limit 4, release 12 long-running requests | At most 4 in flight; excess requests wait within bounded time or are rejected |
| R-09 | Redis unavailable | Stop or partition Redis with client rate-limit fail-open configured | Bounded fail-open tolerance only; token, quota, budget, and security controls still fail closed |
| R-10 | Redis degraded | Inject latency and partial command failures | Decisions remain bounded; no unbounded burst after recovery |

Redis degraded modes follow [`../13-reliability/redis-resilience.md`](../13-reliability/redis-resilience.md).

## 5. Quota and Budget Matrix

| ID | Scenario | Setup and action | Expected result |
|---|---|---|---|
| Q-01 | Token quota | Monthly token quota with a streamed response | Admission reserves estimated tokens; final usage reconciles actual tokens; quota closes at the allowance |
| Q-02 | Request quota | Daily request quota consumed by synthetic requests | Next request rejected before provider call; no usage charge |
| Q-03 | Monetary budget | Cost per request and hard monthly budget | Warning emitted at configured threshold; hard limit denies before provider call |
| Q-04 | Daily reset | Use full daily quota, advance virtual clock to next day | New daily allowance available; monthly allowance unchanged |
| Q-05 | Monthly reset | Use full monthly quota, advance virtual clock across month boundary | New monthly allowance available; period key and timezone are explicit |
| Q-06 | Concurrent exhaustion | Remaining allowance of 1, release 20 simultaneous requests | Exactly one reservation succeeds; others denied; charged total never exceeds allowance |
| Q-07 | Duplicate usage event | Replay the same usage event ID twice | Single durable charge; idempotency duplicate counter increments |
| Q-08 | Delayed usage event | Withhold reconciliation, admit more requests, then deliver event | Reserved amount remains unavailable; late event reconciles once; no double count |
| Q-09 | Failed provider request | Provider returns a non-billable normalized failure | Reservation released or finalized per documented policy; no charge for non-billable failure |
| Q-10 | Partial stream | Reset a stream after some tokens are emitted | Charge actual reported tokens once; reservation reconciled; cancellation releases outstanding reservation |

Cost must be derived from usage records, not dashboard aggregates, as required by [`../18-operations/llm-usage-and-cost-monitoring.md`](../18-operations/llm-usage-and-cost-monitoring.md).

## 6. Critical Invariant: Concurrent Hard Budget

Concurrent requests must never exceed a hard budget because each request observed the same remaining balance. Boundary checks alone are insufficient: all admissions for a budget period must be serialized through atomic enforcement using a single transactional decision or equivalent compare-and-set, and every admitted request must hold a bounded reservation.

```text
Given:
  Hard monthly budget is 100 units
  Current charged spend is 99 units
  Twenty synthetic requests arrive behind a barrier
When:
  All requests evaluate remaining balance concurrently
Then:
  At most one request is admitted
  Each admitted request creates a reservation before provider work starts
  Nineteen requests are denied with the budget error
  Charged spend plus active reservations never exceeds 100 units
```

| Check | Method | Required assertion |
|---|---|---|
| Atomic decision | Barrier test with one remaining budget unit | Exactly one atomic winner; no read-modify-write race |
| Reservation before work | Inspect reservation record before provider stub records an attempt | No provider call exists without an active reservation |
| Reservation visibility | Delay reconciliation for an admitted request | Later requests see the reservation as unavailable balance |
| Reconciliation | Deliver final usage once | Reservation becomes final charge exactly once |
| Stale reservation expiry | Stop request after reservation but before provider call | Reservation expires within TTL; budget restored |
| Crash recovery | Terminate instance after provider success but before reconciliation | Replayed usage event finalizes charge without duplication |
| Ledger invariant | Compare usage records, reservations, and hard budget after every case | `charges + active reservations <= hard budget` at all sample points |
| Horizon lag | Inject delayed cross-instance counter propagation | Local share bounds overshoot; no instance admits beyond its allocation |

Published policy versions are consumed atomically from [`../09-configuration-management/README.md`](../09-configuration-management/README.md); a changed budget must not be partially applied across instances.

## 7. Observability Assertions

1. Rejections are attributed to the owning limit or budget using bounded labels.
2. Metrics distinguish rate-limit, quota, concurrency, and budget denials from overload `503` responses.
3. No key value, tenant secret, prompt, completion, or raw provider error body appears in telemetry.
4. Warning and hard-limit alerts use usage records and budget status, as specified in [`../18-operations/metrics-catalog.md`](../18-operations/metrics-catalog.md).

## 8. Test Levels and Gates

| Level | Requirement |
|---|---|
| Unit | Scope precedence, window arithmetic, budget calculation, and idempotency keys |
| Integration | Atomic limiter and reservation store against Testcontainers-backed Redis and PostgreSQL |
| Concurrency | Barrier-driven threshold, exhaustion, and cross-instance allocation tests |
| Streaming | Reservation reconciliation after success, reset, and cancellation |
| Load | Rate and concurrency saturation with quota effects excluded from capacity conclusions |

A failing atomic-enforcement or ledger-invariant test blocks release in the same way as a functional failure.

## 9. Acceptance

Rate-limit and quota testing is accepted when all threshold and reset cases hold under simultaneous load, tenant and key policies compose correctly, degraded Redis behavior never bypasses spend or security controls, and the hard-budget invariant is demonstrated through atomic decisions and reservation reconciliation.

## 10. Related Documents

- [`../08-admin-control-plane/README.md`](../08-admin-control-plane/README.md)
- [`../09-configuration-management/configuration-consistency.md`](../09-configuration-management/configuration-consistency.md)
- [`../11-security/README.md`](../11-security/README.md)
- [`../13-reliability/reliability-architecture.md`](../13-reliability/reliability-architecture.md)
- [`../18-operations/runbook.md`](../18-operations/runbook.md)
