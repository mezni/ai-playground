# ADR-024-04: Circuit Breaker

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-04` from the Step 24 reliability decision list.

## 3. Context

A provider or provider endpoint can fail in ways that make immediate retries useless. Continuing to send traffic while a dependency is unhealthy wastes deadline budget, occupies bulkhead capacity, and increases latency for every tenant. A breaker must isolate the failing failure domain without incorrectly declaring a whole provider or every tenant unhealthy, and it must return to service safely.

## 4. Decision

1. Breakers are scoped to actual failure domains: provider, endpoint family, credential scope where isolated, and model family where behavior differs. They are not globally shared across unrelated providers.
2. Each breaker implements the `CLOSED`, `OPEN`, and `HALF_OPEN` states.
3. `CLOSED` permits traffic while a sliding window measures failure rate, timeouts, and slow-call ratio against minimum sample thresholds.
4. Retryable transport failures, explicit transient provider errors, and provider timeouts count as failures. Client cancellations do not count unless the provider confirms a failure.
5. `OPEN` rejects new calls immediately with a typed error, suppresses retries to that scope, and allows evaluation of eligible alternatives.
6. After a jittered open interval, the breaker moves to `HALF_OPEN` and permits a strictly limited number of probes.
7. Successful probes close the breaker; a failed probe reopens it with a bounded backoff increase. Probe concurrency cannot starve normal traffic or exceed its retry budget.
8. Breaker state is authoritative locally per instance. Centralized health signals are advisory and are reconciled through the distributed coordination design.
9. Breaker rejection never bypasses authentication, authorization, tenant isolation, quotas, or data-residency policy.

## 5. Consequences

### Positive

1. Failing dependencies are isolated quickly.
2. Callers receive fast, explainable failures.
3. Recovery probes are controlled rather than open-ended.
4. Failure scope matches operational routing reality.

### Negative

1. Poorly chosen thresholds can trip or recover at the wrong time.
2. Per-instance breakers react at slightly different times.
3. Probe design requires care to avoid false recovery or renewed overload.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| No breaker | Continued traffic slows recovery for all tenants |
| Single global breaker | One provider failure would suppress healthy providers |
| Distributed synchronous breaker state | Adds latency and a new dependency to the request path |
| Automatic permanent removal | Cannot recover when the provider becomes healthy |

## 7. Related Documents

- [`../circuit-breaker-architecture.md`](../circuit-breaker-architecture.md)
- [`../provider-failover.md`](../provider-failover.md)
- [`../reliability-observability.md`](../reliability-observability.md)
- [`ADR-024-05: Provider Failover`](ADR-024-05-provider-failover.md)
- [`ADR-024-11: Distributed Coordination`](ADR-024-11-distributed-coordination.md)
- `docs/18-operations/runbook.md`
