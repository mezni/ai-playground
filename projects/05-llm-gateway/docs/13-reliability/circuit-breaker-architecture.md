# Circuit Breaker Architecture

## 1. Purpose

Define circuit breaker states, failure-domain scope, and probe behavior for isolating unhealthy provider paths.

The breaker prevents repeated attempts against a failing domain while allowing controlled recovery probes. It is one input to routing policy; it is not an authorization, budget, or residency mechanism. See `failure-domain-analysis.md` and `retry-policy.md`.

## 2. Failure-Domain Scope

The initial scope key is provider + credential + model family.

| Scope component | Why it is included |
|---|---|
| Provider | Endpoint and provider-level incidents are usually provider-specific |
| Credential | Revocation, quota, or misconfiguration affects one credential path |
| Model family | Retired or degraded models affect one family, not the whole provider |

A single provider outage affecting all credentials may trip multiple domains. That is preferable to an over-broad breaker that hides a healthy path. Scope keys come from immutable configuration and authenticated routing context, never from raw error bodies or secrets.

## 3. State Machine

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: failure threshold reached
    OPEN --> HALF_OPEN: cooldown elapsed
    HALF_OPEN --> CLOSED: probe successes reach threshold
    HALF_OPEN --> OPEN: probe fails or cooldown exceeded
```

Only three states exist: `CLOSED`, `OPEN`, and `HALF_OPEN`. No hidden partial-open state is permitted.

## 4. State Behavior

| State | Admission | Counters | Timer | Effect on request |
|---|---|---|---|---|
| `CLOSED` | All eligible attempts allowed | Sliding window of successes and normalized failures | None | Normal retry and failover policy |
| `OPEN` | Attempts rejected for the domain | Failure count frozen | Cooldown until probe window | Skip retry; evaluate failover eligibility |
| `HALF_OPEN` | Small bounded probe set | Probe success/failure counters | Probe window deadline | One probe at a time per domain per instance |

Non-retryable failures such as `AuthenticationFailed`, `InvalidRequest`, and `UnsupportedCapability` do not drive the normal failure threshold. They are policy/config signals and result in a stop decision, not repeated probing.

## 5. Failure Inputs

| Input | Counts as failure? | Notes |
|---|---|---|
| `Unavailable`, `ConnectionFailed`, `Timeout` after retries | Yes | Primary failure signals |
| `RateLimited` after bounded retries | Conditional | Count only when sustained and configured |
| `Internal` | Conditional | Only when classified transient |
| `ProtocolError` | No by default | Avoid flapping on malformed responses |
| Budget exhaustion | No | Budget controls retries; it is not provider health |
| Tenant rejection | No | Not a provider failure |
| Security/policy rejection | No | Never infer health from policy denials |

## 6. Configuration

```yaml
circuit_breaker:
  scope: [provider, credential, model_family]
  sliding_window: 50
  failure_threshold: 5
  failure_rate_threshold: 0.2
  cooldown: 30s
  probe:
    max_in_flight: 1
    success_threshold: 2
    timeout: 5s
  mode: local_first
```

Thresholds are illustrative and versioned through `docs/09-configuration-management/`. A config change does not reset in-flight cooldowns unless explicitly specified.

## 7. State Representation

```rust
pub enum BreakerState {
    CLOSED,
    OPEN { opened_at: std::time::Instant },
    HALF_OPEN { probes_in_flight: usize },
}

pub struct BreakerOutcome {
    pub state: BreakerState,
    pub allow_attempt: bool,
}
```

The breaker returns an outcome to routing. It does not execute provider calls, choose another provider, or alter request policy.

## 8. `HALF_OPEN` Probe Policy

1. Admit at most one probe per domain per instance at a time.
2. Use a deadline-clamped timeout shorter than the request deadline.
3. Probe only idempotent work; never probe non-idempotent or partially streamed requests.
4. Debit retry budget for probes that represent retry traffic.
5. Recheck authorization, tenant, residency, and budget before probing.
6. Return to `CLOSED` after the configured success threshold.
7. Return to `OPEN` on probe failure or probe-window expiry.
8. Release bulkhead permits and cancellation state on every probe path.

## 9. Local-First and Centralized Health

| Concern | Local instance | Centralized view |
|---|---|---|
| Breaker state and admission | Authoritative | Not authoritative for admission |
| State transitions | Instance-local counters and timers | Aggregated events |
| Health dashboards | Local decision trace | Fleet-wide health view in `docs/18-operations/` |
| Shared coordination | Optional advisory signal | Metrics and alerts only |
| Backend outage | Inference continues with local state | Dashboards degrade, not inference |

Local-first design avoids making Redis or any central service a hard dependency for failure isolation. Cross-instance behavior is described in `failure-domain-analysis.md` and `docs/12-deployment/high-availability.md`.

## 10. Security and Policy Invariants

1. Breaker-open never bypasses auth, authorization, budgets, tenant isolation, or residency.
2. Failover after breaker-open repeats all eligibility checks from `provider-failover.md`.
3. Probe traffic is subject to the same policy checks as original traffic.
4. No raw provider error body, credential, prompt, or completion enters breaker metadata or logs.
5. Security-denied requests do not increment provider health failure counters.

## 11. Observability

Emit state transitions, failure-window counts, cooldown duration, probe outcomes, and rejection counts with bounded domain labels. Follow `docs/10-observability/` and `docs/18-operations/metrics-catalog.md`; alert on flapping and long-open domains through `docs/18-operations/alerting-strategy.md`.

## 12. Verification

| Level | What to verify |
|---|---|
| Unit | Threshold and state transitions |
| Unit | Non-retryable errors do not trip breaker |
| Integration | `OPEN` rejects attempts and triggers eligible failover |
| Integration | `HALF_OPEN` is single-flight and deadline-bounded |
| Multi-instance | Central metrics outage does not affect local decisions |
| Security | Probes and open-state paths enforce all policy checks |

## 13. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-04 | Three-state breaker scoped to provider, credential, and model family | Proposed |
| ADR-024-11 | Breaker decisions are local-first with centralized health metrics | Proposed |

## 14. Related Documents

- `docs/06-architecture/provider-error-mapping.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/high-availability.md`
- `docs/18-operations/runbook.md`
- `failure-domain-analysis.md`
- `retry-policy.md`
- `provider-failover.md`
