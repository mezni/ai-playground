# Retry Policy

## 1. Purpose

Define which failures may be retried, how retry delay is computed, and which conditions stop retrying.

Provider adapters classify failures into the canonical `ProviderPortError` from `docs/06-architecture/error-handling.md` and `docs/06-architecture/provider-error-mapping.md`. Routing owns the retry decision. Adapters never retry internally.

## 2. Classification

| Normalized error | Class | Retry condition |
|---|---|---|
| `Unavailable` | Retryable | Idempotent work, budget available, deadline remaining |
| `ConnectionFailed` | Retryable | Idempotent work, budget available, deadline remaining |
| `Timeout` | Retryable | Idempotent work, budget available, deadline remaining |
| `RateLimited` | Conditional | Structured hint honored, bounded by deadline and budget |
| `Internal` | Conditional | Only when clearly transient and idempotent |
| `AuthenticationFailed` | Non-retryable | Stop; credential/config issue |
| `InvalidRequest` | Non-retryable | Stop; request validation issue |
| `UnsupportedCapability` | Non-retryable | Stop; capability mismatch |
| `ModelUnavailable` | Non-retryable | Stop; routing or catalog issue |
| `ProtocolError` | Usually non-retryable | Stop by default; narrow transient exception requires explicit config |

Retryability is context-dependent. A retryable error class does not authorize a retry by itself.

## 3. Decision Order

1. Confirm the request still has a valid deadline and cancellation state.
2. Confirm the operation is idempotent or protected by an idempotency key.
3. Classify the normalized error as retryable, conditional, or non-retryable.
4. Check the configured maximum attempts across retries and failovers.
5. Check the per-domain retry budget from `retry-budget.md`.
6. Check breaker state from `circuit-breaker-architecture.md`.
7. Compute delay with exponential backoff and full jitter.
8. Clamp delay to `Retry-After` when present and to remaining deadline minus reserve.
9. Recheck authorization, tenant, residency, budget, and quota before the next attempt.
10. Re-acquire bulkhead capacity for the next attempt.

## 4. Backoff and Jitter

```text
ceiling = min(max_backoff, base_backoff * 2^attempt)
delay = random_uniform(0, ceiling)
delay = max(delay, retry_after_hint)
delay = min(delay, remaining_deadline - response_reserve)
```

Full jitter prevents synchronized retry waves. `Retry-After` never extends the request deadline; an oversized hint stops retries. See `timeout-and-deadline-management.md`.

## 5. Decision Contract

```rust
pub enum StopReason {
    NonRetryable,
    NonIdempotent,
    BudgetExhausted,
    AttemptLimit,
    DeadlineExceeded,
    BreakerOpen,
}

pub enum RetryDecision {
    Retry { delay: std::time::Duration },
    Stop { reason: StopReason },
}

pub trait Jitter {
    fn sample(&self, ceiling: std::time::Duration) -> std::time::Duration;
}

pub fn backoff_with_jitter(
    attempt: u32,
    base: std::time::Duration,
    cap: std::time::Duration,
    jitter: &dyn Jitter,
) -> std::time::Duration {
    let ceiling = cap.min(base.saturating_mul(1u32 << attempt.min(16)));
    jitter.sample(ceiling)
}

pub fn decide_retry(
    error: &ProviderPortError,
    idempotent: bool,
    usable: std::time::Duration,
    hint: Option<std::time::Duration>,
    attempt: u32,
    max_attempts: u32,
    jitter: &dyn Jitter,
) -> RetryDecision {
    if usable.is_zero() {
        return RetryDecision::Stop { reason: StopReason::DeadlineExceeded };
    }
    if !idempotent {
        return RetryDecision::Stop { reason: StopReason::NonIdempotent };
    }
    if attempt >= max_attempts {
        return RetryDecision::Stop { reason: StopReason::AttemptLimit };
    }
    let backoff = |attempt| backoff_with_jitter(
        attempt,
        std::time::Duration::from_millis(100),
        std::time::Duration::from_secs(2),
        jitter,
    );
    let delay = match error {
        ProviderPortError::Unavailable
        | ProviderPortError::ConnectionFailed
        | ProviderPortError::Timeout => backoff(attempt),
        ProviderPortError::RateLimited { retry_after } => {
            backoff(attempt).max(hint.unwrap_or_default().max(retry_after.unwrap_or_default()))
        }
        ProviderPortError::Internal => backoff(attempt),
        _ => return RetryDecision::Stop { reason: StopReason::NonRetryable },
    };
    RetryDecision::Retry { delay: delay.min(usable) }
}
```

`Jitter` is an injected application port; infrastructure supplies the random source. The contract and bounds are authoritative.

## 6. Idempotency

| Work | Retry posture | Reason |
|---|---|---|
| Text generation with no external effect | Retryable when idempotency key is present | Prevents duplicate billable or observable effects |
| Read-only normalization or catalog lookup | Retryable | No external effect |
| Tool invocation with side effects | No blind retry | Duplicate execution may be unsafe |
| Non-streaming completion already returned to client | Not retried | Response already delivered |
| Stream after first public chunk | Not retried | Output already partially delivered |
| Usage or idempotency write | Retryable with idempotency key | Avoid duplicate records |

Where duplicate execution could have business effects, use `docs/13-reliability/` idempotency design and `docs/16-infrastructure/database-migrations-and-testing.md` for persistence semantics.

## 7. Configuration

```yaml
retry:
  max_attempts: 3
  base_backoff: 100ms
  max_backoff: 2s
  jitter: full
  retry_after:
    honor_structured_hint: true
    never_exceed_deadline: true
  non_retryable:
    - AuthenticationFailed
    - InvalidRequest
    - UnsupportedCapability
    - ModelUnavailable
```

Configuration is versioned through `docs/09-configuration-management/`. Changes affect new attempts only and do not extend in-flight deadlines.

## 8. Interaction With Other Controls

| Control | Rule |
|---|---|
| Deadline | Retry wait plus next attempt must fit before waiting |
| Retry budget | Each retry debits budget; exhausted budget stops retries |
| Circuit breaker | Open domain stops retries before adapter selection |
| Failover | Counts as a retry attempt and consumes budget |
| Bulkhead | Each attempt re-acquires capacity |
| Auth and policy | Rechecked before every new attempt |

## 9. Observability

Emit one bounded event per retry decision with domain key, attempt index, normalized class, delay, and stop reason. Record metrics in `docs/10-observability/` and `docs/18-operations/metrics-catalog.md`. Never record prompts, completions, credentials, or raw provider error bodies.

## 10. Verification

| Level | What to verify |
|---|---|
| Unit | Every normalized error maps to the expected class |
| Unit | Backoff stays within bounds and jitter varies |
| Integration | `Retry-After` is clamped to deadline |
| Integration | Budget and breaker stop retries |
| Security | No retry bypasses auth, budgets, or residency |
| Streaming | No retry after first chunk |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-02 | Retry decisions use normalized errors and exponential backoff with full jitter | Proposed |
| ADR-024-01 | Retry waits are bounded by the original request deadline | Proposed |
| ADR-024-03 | Retry budgets bound amplification across all retry causes | Proposed |

## 12. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/error-handling.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `timeout-and-deadline-management.md`
- `retry-budget.md`
- `circuit-breaker-architecture.md`
