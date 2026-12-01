# Retry Budget

## 1. Purpose

Define the amplification control that limits how much retry traffic the gateway may generate, regardless of failure cause.

A retry budget is a token bucket credited by admitted original requests and debited by retry or failover attempts. It bounds the ratio of retries to original work, so a provider incident cannot turn client traffic into a self-sustaining load surge. See `retry-policy.md` and `fmea.md`.

## 2. Amplification Problem

| Original request rate | Retries per request | Provider attempt rate | Amplification |
|---:|---:|---:|---:|
| 100/s | 0 | 100/s | 1x |
| 100/s | 2 | 300/s | 3x |
| 100/s | 5 | 600/s | 6x |

The budget caps this multiplier even when many independent requests retry at once. Jitter spreads attempts but does not reduce their total count.

## 3. Budget Model

```text
credit_rate = original_requests_per_second * ratio
tokens = min(burst, tokens + elapsed * credit_rate)
retry allowed when tokens >= 1
each retry or failover attempt debits one token
```

The first provider attempt is not debited; it is already paid for by admission. Failover attempts, breaker probe retries, and database/idempotency retries that generate provider work are debited.

| Parameter | Meaning | Failure when absent |
|---|---|---|
| `ratio` | Allowed retry attempts per original request | Unbounded amplification |
| `burst` | Maximum stored retry credits | No tolerance for short bursts |
| `refill_source` | Admission events for original requests | Budget can be inflated by retries |
| `scope` | Key under which the budget applies | One tenant or domain can consume all credit |

## 4. Budget State

```rust
pub struct RetryBudget {
    tokens: f64,
    burst: f64,
    refill_per_second: f64,
    last_refill: std::time::Instant,
}

impl RetryBudget {
    pub fn try_debit(&mut self) -> bool {
        let now = std::time::Instant::now();
        let elapsed = now.duration_since(self.last_refill).as_secs_f64();
        self.tokens = (self.tokens + elapsed * self.refill_per_second).min(self.burst);
        self.last_refill = now;
        if self.tokens >= 1.0 {
            self.tokens -= 1.0;
            true
        } else {
            false
        }
    }
}
```

A rejection stops retry and failover immediately. The client receives the documented error for the original failure, not a misleading budget error, unless overload policy states otherwise in `docs/04-api/error-responses.md`.

## 5. Scope

| Scope | Purpose | Notes |
|---|---|---|
| Global | Protect the whole gateway from amplification | Baseline control |
| Provider + credential + model family | Protect a failing domain | Aligns with breaker scope in `circuit-breaker-architecture.md` |
| Tenant | Fairness under correlated failures | Bounded labels only; no credential values |
| Operation class | Separate interactive traffic from background work | Prevents jobs from consuming live retry credit |

Centralized coordination is optional for budget accuracy; each instance must remain safe with local accounting. Any shared counter is advisory and failure-isolated per `failure-domain-analysis.md`.

## 6. Configuration

```yaml
retry_budget:
  ratio: 0.2
  burst: 100
  scopes:
    - global
    - provider_credential_model_family
    - tenant
  failover_debits_budget: true
  probe_debits_budget: true
```

Values are illustrative and must be versioned through `docs/09-configuration-management/`.

## 7. Decision Interaction

| Control | Budget rule |
|---|---|
| Retry policy | Debit before waiting; no debit for the first attempt |
| Deadline | Budget approval does not extend the deadline |
| Circuit breaker | Open state prevents attempts before budget debit |
| Failover | Each alternative attempt consumes retry credit |
| Bulkhead | Budget approval does not reserve capacity |
| Load shedding | Shedding rejects original work and credits no retry budget |
| Idempotency | Budget does not make non-idempotent retries safe |

Budget exhaustion is fail-closed for retries. It never causes a bypass of authorization, quotas, budgets, tenant isolation, or data residency.

## 8. Observability

| Metric | Purpose |
|---|---|
| Tokens available by scope | Detect credit starvation |
| Debit and reject count with bounded labels | Detect amplification |
| Retry cause distribution | Identify dominant failure class |
| Failover debit count | Detect excessive routing churn |

Correlate with traces in `docs/10-observability/distributed-tracing.md` and alert via `docs/18-operations/alerting-strategy.md`. Do not label metrics with tenant secrets, API keys, prompts, completions, or raw provider error bodies.

## 9. Verification

| Level | What to verify |
|---|---|
| Unit | Refill, burst cap, and debit behavior |
| Unit | No credit from retry attempts |
| Integration | Budget exhaustion stops retries and failover |
| Integration | Tenant scope prevents cross-tenant credit consumption |
| Load | Provider attempt rate stays within configured multiplier |
| Security | Budget controls cannot disable spend or policy enforcement |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-03 | Token-bucket retry budgets bound retry amplification | Proposed |
| DEC-024-03 | Failover attempts consume the same retry budget as retries | Proposed |
| ADR-024-11 | Shared budget state is advisory; local accounting remains authoritative | Proposed |

## 11. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/18-operations/metrics-catalog.md`
- `timeout-and-deadline-management.md`
- `retry-policy.md`
- `circuit-breaker-architecture.md`
- `provider-failover.md`
