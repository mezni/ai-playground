# Provider Failover

## 1. Purpose

Define how routing moves a request attempt from one provider/path to an eligible alternative after failure or explicit unavailability.

Failover is a new attempt for the same logical request. It is not a retry against the same provider and is not a capability or model downgrade; those are covered by `retry-policy.md` and `provider-fallback-policy.md`.

## 2. Eligibility Gates

Every candidate must pass all gates before any provider request is built. A failed gate stops failover for that candidate with a safe, standardized error; it never relaxes the gate.

| Gate | Check | Enforcement point | Failure action |
|---|---|---|---|
| Tenant authorization | Tenant may use target provider/model | Routing policy with authenticated context | Reject candidate |
| Capability compatibility | Requested features supported by target model | Model catalog and `docs/06-architecture/provider-capabilities.md` | Reject candidate |
| Streaming mode | Target supports required stream mode | Routing request contract | Reject candidate |
| Data residency | Target region and processing location permitted for tenant | Residency policy from `docs/11-security/` | Reject candidate |
| Budget and quota | Remaining budget/quota covers another attempt | Domain policy before attempt | Stop with quota/budget error |
| Capacity | Provider bulkhead and global capacity available | `bulkhead-pattern.md` | Reject candidate or shed |
| Explicit config permission | Target is enabled for failover in current config version | `docs/09-configuration-management/` | Reject candidate |
| Deadline and retry budget | Remaining time and retry credits permit attempt | `timeout-and-deadline-management.md`, `retry-budget.md` | Stop failover |
| Idempotency | Work is safe to repeat or protected by idempotency key | Request policy | Stop failover |

## 3. Failover Flow

```mermaid
flowchart TD
    A[Provider attempt failed] --> B[Classify normalized error]
    B --> C{Retryable and budgeted}
    C -->|no| K[Stop with standardized error]
    C -->|yes| D[Build candidate set from config]
    D --> E[Run all eligibility gates]
    E -->|candidate rejected| F[Try next candidate]
    F --> E
    E -->|no candidates| K
    E -->|candidate accepted| G[Reserve budget and capacity]
    G --> H[Recheck auth and residency]
    H --> I[Attempt alternative provider]
    I --> J[Record bounded telemetry]
    J --> L[Response before first chunk or stream error]
```

## 4. Candidate Selection

1. Build the candidate set only from the active versioned configuration.
2. Filter by the gates in section 2 before ranking.
3. Rank by configured priority, health signal, residency fit, capacity headroom, and expected cost.
4. Use deterministic tie-breaking to avoid unpredictable routing.
5. Do not select a candidate whose breaker is `OPEN`.
6. Debit retry budget and re-acquire capacity for each attempted candidate.
7. Do not loop indefinitely over rejected candidates; cap attempts.

Centralized health metrics inform ranking but do not bypass local breaker state. See `circuit-breaker-architecture.md`.

## 5. Streaming Constraint

| Point in stream | Allowed action |
|---|---|
| Before provider request sent | Retry, failover, or fallback after all gates |
| Before first public chunk | Failover allowed; emit no earlier output |
| After first public chunk | No provider switch of any kind |
| Mid-stream error | Emit stream error event and close per `docs/04-api/streaming-and-sse.md` |
| Client retry after error | New request with idempotency key where applicable |

A silent switch after the first chunk is prohibited even if the target supports streaming. Mixed-provider output would violate response integrity and could bypass residency or capability policy.

## 6. Request and Failure State

```rust
pub struct FailoverCandidate {
    pub provider: ProviderId,
    pub credential: CredentialId,
    pub model: ModelId,
    pub region: Region,
}

pub struct FailoverDecision {
    pub candidate: Option<FailoverCandidate>,
    pub reason: FailoverReason,
    pub attempt_index: u32,
}
```

The decision contains bounded identifiers only. It never carries credentials, prompts, completions, or raw provider error bodies.

## 7. Accounting

| Resource | Rule |
|---|---|
| Deadline | Unchanged; derived from original absolute deadline |
| Retry budget | Debited for every failover attempt |
| Attempt limit | Shared across retries and failovers |
| Bulkhead | Provider permit acquired fresh, prior permit released |
| Usage and cost | Attributed to the provider that produced output |
| Idempotency | Same key used across attempts where supported |

## 8. Observability

Record normalized failure reason, from/to domain, gate failures, attempt index, and final outcome. Correlate with `docs/10-observability/distributed-tracing.md`, record metrics in `docs/18-operations/metrics-catalog.md`, and alert on excessive failover rate in `docs/18-operations/alerting-strategy.md`.

## 9. Verification

| Level | What to verify |
|---|---|
| Unit | Candidate filtering for each gate |
| Integration | Authorization and residency failures stop failover |
| Integration | Budget and deadline stop failover |
| Streaming | No switch after first chunk |
| Security | No raw error body or secret in decision metadata |
| Chaos | Provider outage selects only eligible candidates |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-05 | Failover requires explicit config permission and full eligibility checks | Proposed |
| ADR-024-08 | No provider switch occurs after the first stream chunk | Proposed |
| DEC-024-02 | Failover attempts consume retry budget | Proposed |

## 11. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/18-operations/runbook.md`
- `provider-fallback-policy.md`
