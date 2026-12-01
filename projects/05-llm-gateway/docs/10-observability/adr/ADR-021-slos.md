# ADR-021-10: Define SLIs, SLOs, and Error Budgets

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-10` from the Step 21 decision list.

## 3. Context

The gateway needs measurable reliability targets and a consistent basis for alerting, incident review, and change decisions.

## 4. Decision

Define initial SLI/SLO targets for:

1. Availability.
2. Inference success rate.
3. Request latency.
4. Streaming time to first token.
5. Provider overhead.
6. Usage record completeness.
7. Trace coverage.

Use rolling windows and error budget policy to guide reliability work.

## 5. Consequences

### Positive

1. Shared reliability language.
2. Actionable alerting.
3. Data-driven release decisions.
4. Clear distinction between gateway and provider failures.

### Negative

1. Targets need baseline tuning.
2. Measurement gaps may affect accuracy.
3. SLO review process is required.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Uptime only | Misses inference quality and latency |
| No error budget policy | No decision framework |
| Provider-only SLOs | Gateway behavior remains unmeasured |

## 7. Related Documents

- `docs/10-observability/slis-slos-error-budgets.md`
- `docs/10-observability/alerting-and-incidents.md`
- `docs/10-observability/performance-and-reliability.md`
