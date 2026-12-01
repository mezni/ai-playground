# ADR-024-03: Retry Budget

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-03` from the Step 24 reliability decision list.

## 3. Context

Even correctly classified retries with jittered backoff can add substantial load to a struggling provider. If every distressed request retries several times, retry traffic can exceed useful traffic and delay recovery. Retry budgets bound this amplification at tenant, provider, operation, and global levels while preserving fair access to original requests.

## 4. Decision

1. A retry token bucket is maintained per provider, per tenant, and globally, with additional operation-level caps where providers differ substantially.
2. Original requests do not consume retry tokens; each retry consumes one token.
3. Tokens replenish at a configured rate and may also be credited by successful original requests. Both rates are bounded and versioned.
4. Hard caps limit maximum attempts per request, concurrent retries, and the share of provider traffic that may be retries.
5. Admission priority favors original requests over retries. When a budget is exhausted, the request returns the normal failure outcome for its final attempt rather than waiting for replenishment beyond its deadline.
6. Retry budgets are checked before each retry, after failure classification, and again before failover to an alternative provider.
7. Open breakers, load shedding, and exhausted tenant budgets suppress retries. Half-open breaker probes are separately capped and counted.
8. Budget consumption, rejection reason, and observed retry-to-original ratio are exported with bounded label cardinality.
9. Budget state is local-first; centralized health signals may tighten, but never relax, local limits.

## 5. Consequences

### Positive

1. Retry storms cannot dominate provider capacity.
2. Fairness is explicit across tenants and providers.
3. Budget exhaustion is observable and attributable.
4. Recovery is less likely to be delayed by self-generated load.

### Negative

1. Some recoverable failures will not be retried during incidents.
2. Multiple budget scopes require careful tuning and monitoring.
3. Local-only state can differ slightly across instances.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Maximum attempt count only | Allows correlated retries from all tenants at once |
| Unlimited retry token bucket | Fails to protect providers during sustained degradation |
| Central synchronous budget service | Adds a request-path dependency and a new failure domain |
| Budget charged to original requests | Penalizes callers before any failure has occurred |

## 7. Related Documents

- [`../retry-budget.md`](../retry-budget.md)
- [`../retry-policy.md`](../retry-policy.md)
- [`../load-shedding.md`](../load-shedding.md)
- [`ADR-024-07: Load Shedding`](ADR-024-07-load-shedding.md)
- [`ADR-024-11: Distributed Coordination`](ADR-024-11-distributed-coordination.md)
- `docs/18-operations/alerting-strategy.md`
