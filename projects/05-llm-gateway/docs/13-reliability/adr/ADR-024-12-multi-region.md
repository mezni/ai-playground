# ADR-024-12: Multi-Region

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-12` from the Step 24 reliability decision list.

## 3. Context

A regional outage can remove providers, configuration services, shared state, and gateway instances at once. Multi-region operation reduces that blast radius but introduces consistency, residency, capacity, and routing risks. A single large jump to active-active traffic would hide those risks until a real incident.

## 4. Decision

1. Multi-region capability evolves in stages with explicit gates:
   - Stage 1: high availability inside one region with tested instance recovery.
   - Stage 2: warm standby with replicated configuration and metadata, rehearsed traffic shift, and measured recovery point and recovery time objectives.
   - Stage 3: active-active local traffic with tenant affinity, regional health signals, and no synchronous cross-region request path.
   - Stage 4: selective active-active write capability only after the consistency model, fencing, and residency controls are proven.
2. A stage advances only with evidence from load tests, failure tests, runbooks, and observed SLO compliance.
3. Regional failover eligibility includes provider availability, model compatibility, tenant entitlement, data residency, provider breaker state, local capacity, retry budget, and remaining deadline.
4. Traffic shifting uses versioned configuration and health signals. It does not rely on a synchronous coordination call in the request path.
5. Cross-region failover follows the same no-post-chunk-switch rule as provider failover. A stream that has emitted committed output fails locally rather than moving regions.
6. Early stages do not assume strong cross-region consistency. Exclusive operations require leases and fencing, and actions that cannot be made safe during partition fail closed.
7. Configuration and secrets are distributed through the approved deployment and management systems; no region receives ad hoc runtime changes during an incident.
8. Metrics and alerts track regional health, signal age, traffic share, eligibility rejections, replication lag, failover duration, and stream failures.
9. Runbooks define who may shift traffic, how rollback is performed, and how tenant residency constraints are verified.

## 5. Consequences

### Positive

1. Regional blast radius is reduced incrementally.
2. Each stage has measurable readiness gates.
3. Residency and entitlement remain enforced during shifts.
4. Operational experience accumulates before active-active writes.

### Negative

1. Full multi-region operation requires sustained investment.
2. Eventually consistent state needs clear product-level limits.
3. Cross-region testing and runbooks add operational overhead.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Single region only | Leaves a known correlated outage domain |
| Immediate active-active writes | Introduces unproven consistency and residency risk |
| Synchronous cross-region coordination per request | Adds latency and turns regional links into request-path dependencies |
| Manual ad hoc failover | High error risk and weak auditability |

## 7. Related Documents

- [`../multi-region-reliability.md`](../multi-region-reliability.md)
- [`../provider-failover.md`](../provider-failover.md)
- [`../distributed-coordination.md`](../distributed-coordination.md)
- [`ADR-024-05: Provider Failover`](ADR-024-05-provider-failover.md)
- [`ADR-024-11: Distributed Coordination`](ADR-024-11-distributed-coordination.md)
- `docs/18-operations/runbook.md`
