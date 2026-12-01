# ADR-024-02: Retry Policy

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-02` from the Step 24 reliability decision list.

## 3. Context

Provider connections, transient overload, and short network faults can be recovered by repeating a request. Uncontrolled retries, however, multiply load during exactly the periods when providers are least able to serve it, and retrying non-idempotent or already-committed work can create duplicate effects. Retry rules must be shared by all call sites and subordinate to request deadlines, budgets, breaker state, and streaming constraints.

## 4. Decision

1. A shared failure taxonomy defines retryable and non-retryable classes.
2. Retryable classes include connection establishment failures, transport resets, provider timeouts before committed output, explicit transient overload such as `429` or `503`, and documented transient `5xx` responses.
3. Non-retryable classes include authentication and authorization failures, validation errors, unsupported models or capabilities, policy denials, permanent quota denials, malformed provider responses, budget exhaustion, and any failure with committed output.
4. An unclassified failure is non-retryable until the taxonomy is updated through reviewed configuration.
5. Retries use exponential backoff with full jitter, a bounded base, and a bounded maximum delay. A provider `Retry-After` value is honored only when it fits within the remaining deadline and configured ceiling.
6. A retry is allowed only while the breaker is closed, the retry budget has capacity, the deadline permits another attempt, and the operation is duplicate-safe or reuses the same idempotency key.
7. Replays preserve the original payload, tenant, routing policy, idempotency key, and data-residency constraints. Different providers are handled by failover policy, not by this retry rule.
8. No retry is attempted after any response byte or stream chunk has been committed to the client.
9. Attempt count, failure class, backoff, and final outcome are recorded as bounded metrics and trace events.

## 5. Consequences

### Positive

1. Transient faults recover without caller intervention.
2. Jitter reduces synchronized retry waves.
3. Non-retryable failures fail fast instead of burning capacity.
4. One taxonomy produces consistent behavior across providers and call sites.

### Negative

1. Classification requires ongoing provider-specific maintenance.
2. Backoff adds latency to recoverable requests.
3. Duplicate-safe guarantees still depend on idempotency coverage.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Retry every failure | Amplifies outages and can duplicate committed effects |
| Never retry | Low tolerance for normal transient provider faults |
| Fixed-delay retries | Causes thundering herds after correlated failures |
| Per-caller retry logic | Inconsistent budgets and poor system-wide observability |

## 7. Related Documents

- [`../retry-policy.md`](../retry-policy.md)
- [`../timeout-and-deadline-management.md`](../timeout-and-deadline-management.md)
- [`../idempotency-and-deduplication.md`](../idempotency-and-deduplication.md)
- [`ADR-024-03: Retry Budget`](ADR-024-03-retry-budget.md)
- [`ADR-024-04: Circuit Breaker`](ADR-024-04-circuit-breaker.md)
- `docs/18-operations/metrics-catalog.md`
