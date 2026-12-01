# ADR-021-04: Separate Observability Data from Usage Data

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-06` from the Step 21 decision list. The filename is retained from the requested ADR deliverables.

## 3. Context

Operational telemetry is optimized for debugging and alerting. Usage and billing data must be accurate, durable, auditable, and never sampled. Mixing them risks incorrect billing and sensitive-data leakage.

## 4. Decision

Maintain separate pipelines:

1. Logs, metrics, and traces are operational telemetry.
2. Usage records and cost records are business data.
3. Usage records are persisted durably through the outbox.
4. Trace sampling never affects usage records.
5. Prometheus is never the billing source of truth.
6. Telemetry stores never contain billing-critical records as authoritative data.

## 5. Consequences

### Positive

1. Billing accuracy.
2. Clear ownership boundaries.
3. Independent retention policies.
4. Reduced sensitive-data exposure.

### Negative

1. More pipelines to operate.
2. Correlation fields must be maintained in both domains.
3. Reconciliation logic required.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Derive billing from traces | Sampling and retention make it unsafe |
| Store usage only in Prometheus | Not durable or auditable |
| Single store for all data | Conflicting access and retention needs |

## 7. Related Documents

- `docs/10-observability/telemetry-data-architecture.md`
- `docs/10-observability/token-and-cost-tracking.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
