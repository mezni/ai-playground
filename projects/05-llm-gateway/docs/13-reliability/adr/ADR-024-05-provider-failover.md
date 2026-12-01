# ADR-024-05: Provider Failover

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-05` from the Step 24 reliability decision list.

## 3. Context

A primary provider can be unavailable, saturated, or unhealthy while an alternative provider remains able to serve the same logical request. Failover can improve availability, but only when the alternative satisfies model compatibility, tenant entitlement, residency, budget, and capacity constraints. Switching a live stream after output has begun would mix provider behavior and duplicate or truncate visible content.

## 4. Decision

1. Failover eligibility is evaluated before each candidate attempt. A candidate must support the requested model and capabilities, tenant permissions, data residency, configuration version, provider health, breaker state, and remaining capacity.
2. Failover is attempted only for retryable failures and only while request deadline and retry budget remain.
3. The candidate list is ordered, bounded, and derived from reviewed configuration. Failover never becomes an unbounded search across all providers.
4. Replays reuse the original request payload and idempotency key. Provider-specific options that are not semantically equivalent are not silently translated.
5. No provider switch is allowed after any response byte or stream chunk has been committed to the client. For streaming requests, failover is permitted only before first committed output.
6. A mid-stream provider failure terminates that stream with a typed error. The client may start a new request using the documented retry and idempotency rules; the gateway does not transparently continue with another provider.
7. Non-retryable failures such as authorization, validation, policy denial, or permanent quota denial do not trigger failover.
8. Failover records primary and candidate attempts, eligibility rejection reasons, latency, and final outcome without exposing request content.
9. Failover never bypasses authentication, authorization, budget enforcement, tenant isolation, or residency policy.

## 5. Consequences

### Positive

1. Availability improves for eligible transient provider failures.
2. Tenants cannot be routed to providers they are not entitled to use.
3. Clients never see mixed provider output in one stream.
4. Rejection reasons make routing behavior auditable.

### Negative

1. Eligibility rules add routing complexity.
2. Candidate providers may have different quality or cost characteristics.
3. Mid-stream failures still require client-level recovery.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Fail over on every error | Repeats non-retryable failures against unrelated providers |
| Fail over after partial stream output | Produces mixed or duplicated visible responses |
| Static ordered list without eligibility checks | Violates entitlement, compatibility, or residency constraints |
| Unlimited candidate fan-out | Amplifies incidents and consumes deadline budget |

## 7. Related Documents

- [`../provider-failover.md`](../provider-failover.md)
- [`../provider-fallback-policy.md`](../provider-fallback-policy.md)
- [`../streaming-resilience.md`](../streaming-resilience.md)
- [`ADR-024-02: Retry Policy`](ADR-024-02-retry-policy.md)
- [`ADR-024-04: Circuit Breaker`](ADR-024-04-circuit-breaker.md)
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
