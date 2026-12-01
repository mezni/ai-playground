# Timeout and Deadline Management

## 1. Purpose

Define the timeout hierarchy and how one absolute request deadline bounds all work performed for an inference request.

A deadline is an absolute point in time created at admission and passed through `ExecutionContext` on every provider attempt, as defined in `docs/06-architecture/provider-port-contracts.md`. Timeouts are local bounds derived from that deadline; they never extend it.

## 2. Timeout Hierarchy

| Layer | Bound | On expiry | Notes |
|---|---|---|---|
| Client request | Absolute total deadline from API policy | Stop with documented timeout error | Set at admission |
| Authentication and authorization | Short fixed bound within total | Reject; never proceed unauthenticated | Security checks cannot be skipped |
| Admission and bulkhead wait | Configured max wait, clamped to deadline | `concurrency_limit_exceeded` per `docs/04-api/error-responses.md` | Bounded queue only |
| Provider connect | Fixed short bound | `ConnectionFailed` | Adapter-level transport bound |
| Provider response / first token | `min(configured, remaining - reserve)` | `Timeout`, then policy decision | Applies per attempt |
| Inter-token idle (streaming) | Fixed idle bound per stream | Stream error event and close | See `docs/04-api/streaming-and-sse.md` |
| Total stream | Parent request deadline | Cancel and close | Never reset by tokens |
| Retry backoff | `min(computed delay, remaining - reserve)` | Stop retrying | See `retry-policy.md` |
| `Retry-After` wait | `min(provider hint, remaining - reserve)` | Stop or use smaller bounded delay | Hint never extends deadline |
| Database and Redis operations | Client timeout clamped to deadline | Per-dependency degraded mode | Limits must be configured |
| Telemetry export | Independent bounded async timeout | Counted drop | Does not fail the request |
| Graceful shutdown drain | Deployment-configured drain window | Force cancel remaining work | See `docs/12-deployment/graceful-shutdown-and-stream-draining.md` |

## 3. Deriving Per-Attempt Timeouts

```text
remaining = deadline - now
usable = remaining - response_reserve
attempt_timeout = min(configured_provider_timeout, usable)
```

If `usable` is not positive, no new provider attempt is admitted. The reserve preserves time for usage recording, telemetry, and a safe public error.

```rust
impl RequestDeadline {
    pub fn remaining(&self) -> Option<std::time::Duration> {
        self.0.checked_duration_since(std::time::Instant::now())
    }

    pub fn usable(&self, reserve: std::time::Duration) -> Option<std::time::Duration> {
        self.0
            .checked_duration_since(std::time::Instant::now())?
            .checked_sub(reserve)
    }

    pub fn clamp(
        &self,
        candidate: std::time::Duration,
        reserve: std::time::Duration,
    ) -> Option<std::time::Duration> {
        Some(candidate.min(self.usable(reserve)?))
    }
}
```

`RequestDeadline` is the application-owned type used by the provider port. Adapters receive it through `ExecutionContext` and must map their client timeout onto it rather than starting an independent deadline.

## 4. Propagation Rules

1. Create the deadline once, before any provider work.
2. Pass the same deadline to admission, provider calls, retry waits, failover attempts, and database/Redis calls for that request.
3. Derive each timeout from remaining time; never clone a fresh full timeout for a retry.
4. Ensure backoff plus the next attempt fit inside remaining time before waiting.
5. Cancel the provider operation when the deadline fires or the client disconnects.
6. Release bulkhead permits and concurrency leases on success, error, cancellation, and stream end.
7. Keep provider-specific SDK timeouts below the application timeout so the adapter can classify a normalized `Timeout`.
8. Never use deadline expiry as a reason to relax authorization, budget, residency, or tenant checks.

## 5. `Retry-After` Handling

| Provider hint | Action |
|---|---|
| Absent | Use jittered backoff bounded by remaining time |
| Present and shorter than backoff | Use jittered backoff |
| Present and longer than remaining usable time | Stop retrying; return safe public error or eligible failover |
| Present within remaining usable time | Wait no longer than `min(hint, remaining - reserve)` |
| Repeated or inconsistent hints | Stop after bounded attempts; count as normalized rate-limit signal |

Only parse the structured hint value. Never retain or log raw provider error bodies.

## 6. Streaming Deadlines

| Phase | Timer | Behavior |
|---|---|---|
| Before first chunk | Response/first-token timeout | Retry or fail over only before public stream starts |
| Active stream | Inter-token idle timeout | Emit stream error and close |
| Entire stream | Parent total deadline | Cancel provider stream and close |
| Client disconnect | Cancellation token | Stop reading, cancel upstream, release permits |
| Shutdown | Drain window | Finish or cancel within deployment policy |

A stream must not switch providers after the first public chunk, even if the new deadline would permit another attempt. See `provider-failover.md` and `docs/06-architecture/provider-streaming.md`.

## 7. Failure Modes and Controls

| Failure | Effect | Control |
|---|---|---|
| Missing deadline | Unbounded request | Reject admission without a deadline |
| Timeout reset per attempt | Deadline inflation | Derive from original absolute deadline |
| Backoff exceeds deadline | Wasted wait then immediate failure | Pre-wait remaining-time check |
| Adapter timeout longer than port deadline | Unbounded provider wait | Enforce shorter SDK client timeout |
| Leak on cancellation | Capacity exhaustion | Permit release in all termination paths |
| Telemetry timeout treated as request failure | Unnecessary outage | Isolate export and count drops |

## 8. Observability

Record deadline budget at admission, remaining time at each attempt, timeout reason, and cancellation source. Use bounded labels and correlation IDs from `docs/10-observability/request-correlation.md`. Alert on deadline-expiry rate through `docs/18-operations/alerting-strategy.md`.

## 9. Verification

| Level | What to verify |
|---|---|
| Unit | `clamp`, `usable`, and zero/negative remaining cases |
| Integration | Deadline survives retry and failover attempts |
| Integration | Permits are released on timeout and disconnect |
| Streaming | Idle and total deadlines end streams predictably |
| Security | Expiry never bypasses auth, authz, budget, or residency |
| Chaos | Provider hangs terminate within configured bounds |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-01 | One absolute deadline bounds all request work | Proposed |
| ADR-024-02 | Backoff and `Retry-After` are clamped to the request deadline | Proposed |
| ADR-024-08 | Streaming deadlines are independent of provider switching | Proposed |

## 11. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/distributed-tracing.md`
- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/18-operations/runbook.md`
- `retry-policy.md`
- `provider-failover.md`
