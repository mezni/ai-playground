# ADR-024-13: Chaos Engineering

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-13` from the Step 24 reliability decision list.

## 3. Context

Reliability designs are assumptions until they are exercised under failure. Unit and integration tests verify individual mechanisms, but they do not prove that deadlines, retries, breakers, bulkheads, shedding, streaming cancellation, degraded modes, and runbooks work together. Fault injection must therefore be controlled, observable, and stoppable.

## 4. Decision

1. Every experiment starts with a hypothesis, a defined blast radius, success and stop conditions, an owner, and a rollback plan.
2. Experiments begin in pre-production. Production experiments require approval, a defined window, on-call coverage, synthetic or explicitly consenting traffic, and a tested immediate abort switch.
3. Automatic stop guards use SLO burn rate, error rate, latency, saturation, and tenant-impact thresholds. An experiment stops when any guard is breached.
4. Initial experiments inject provider latency, connection failures, timeout spikes, transient errors, Redis failure, database unavailability, network partition, instance loss, stream client disconnect, and load surges.
5. Later experiments test combinations, such as a provider outage with retry pressure or Redis loss during failover.
6. Experiments never disable authentication, authorization, tenant isolation, budgets, residency checks, or audit logging. They never use literal secrets or sensitive customer data.
7. Blast radius is limited by tenant allowlists, synthetic identities, provider sandboxes, rate caps, and bounded experiment duration.
8. Observability is verified before the experiment: relevant metrics, traces, logs, dashboards, and alerts must be live and attributable.
9. Each experiment ends with a written comparison of expected and observed behavior, discovered gaps, action items, and follow-up verification. Recurring game days use the results to prioritize fixes.
10. Chaos tooling itself is least-privilege, time-bounded, audited, and separate from ordinary application credentials.

## 5. Consequences

### Positive

1. Reliability behavior is validated under realistic failure.
2. Hidden coupling and stale runbooks are found before customer incidents.
3. Teams practice coordination and recovery.
4. Improvements are driven by evidence rather than assumptions.

### Negative

1. Experiments require planning and operational discipline.
2. Poorly scoped tests can cause user-visible impact.
3. Guardrail and tooling maintenance is ongoing.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| No intentional failure testing | Recovery paths remain unverified until real outages |
| Unannounced production experiments | Unacceptable risk and unclear ownership |
| Unlimited blast radius | Makes stop conditions ineffective |
| Experiments that bypass controls | Could weaken security or budget enforcement during the test |

## 7. Related Documents

- [`../chaos-engineering.md`](../chaos-engineering.md)
- [`../fault-injection-testing.md`](../fault-injection-testing.md)
- [`../reliability-sli-slo.md`](../reliability-sli-slo.md)
- [`ADR-024-04: Circuit Breaker`](ADR-024-04-circuit-breaker.md)
- [`ADR-024-10: Redis Degraded Mode`](ADR-024-10-redis-degraded-mode.md)
- `docs/18-operations/alerting-strategy.md`
