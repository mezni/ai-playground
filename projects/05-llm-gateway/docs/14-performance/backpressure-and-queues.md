# Backpressure and Queues

## 1. Purpose

Define bounded admission, queue limits, wait limits, and overload responses for `llm-gateway`.

Backpressure protects latency by limiting how long work waits. Once a bound or deadline is reached, work is rejected through the standardized overload path. Performance bounds in this document rely on the failure semantics established in Step 24 reliability architecture, especially `docs/13-reliability/backpressure.md` and `docs/13-reliability/load-shedding.md`.

## 2. Limit Inventory

| Limit | Definition | Example default |
|---|---|---|
| Max in-flight | Concurrent requests held by an instance | 512 |
| Max queue depth | Waiting requests in a bounded channel | 256 |
| Max queue wait | Time a request may wait for admission | 50 ms |
| Max provider concurrency | Concurrent provider operations per adapter | 128 |
| Max active streams | Live stream slots per instance | 256 |
| Max stream buffer | Queued bytes per stream | 262144 bytes |
| Max worker queue | Depth per background queue | 1024 |

```toml
[limits]
max_in_flight = 512
max_queue_depth = 256
max_queue_wait_ms = 50
max_provider_in_flight = 128
max_active_streams = 256
max_stream_buffer_bytes = 262144

[limits.workers.usage]
queue_depth = 1024
concurrency = 8
```

These values are illustrative defaults; production values come from `docs/09-configuration-management/configuration-schema.md` and `capacity-planning.md`.

## 3. Admission Decision

```mermaid
flowchart TD
    Request[Request with deadline] --> Global{In-flight below limit?}
    Global -- No --> Wait{Bounded queue has room and time?}
    Wait -- No --> Reject[Reject with standardized error]
    Wait -- Yes --> Enqueue[Enqueue with deadline]
    Global -- Yes --> Tenant{Tenant limit available?}
    Tenant -- No --> Reject
    Tenant -- Yes --> Provider{Provider slot available?}
    Provider -- No --> Wait
    Provider -- Yes --> Stream{Streaming request?}
    Stream -- Yes --> Slot{Stream slot available?}
    Slot -- No --> Reject
    Slot -- Yes --> Execute[Execute]
    Enqueue --> Execute
```

Every wait uses the remaining request deadline. No wait resets or extends that deadline.

## 4. Bounded Waiting vs Immediate Rejection

| Scope | Policy | Rationale |
|---|---|---|
| Instance in-flight | Bounded wait when queue has room | Absorbs short bursts |
| Tenant | Immediate rejection above contract | Preserves published fairness |
| Provider | Bounded wait, then fallback or reject | Avoids unbounded provider backlog |
| Streaming | Immediate rejection when slots are full | Prevents long-lived overload |
| Database and Redis pools | Bounded acquisition using remaining deadline | Protects shared dependencies |
| Background workers | Bounded enqueue or durable retry | Prevents silent loss and memory growth |

Channels and semaphores are fixed-capacity. There is no unbounded fallback queue, no task spawned per waiting request, and no retry of a rejection caused by an expired deadline. See `provider-concurrency.md` for provider limits and `database-performance.md` for pool budgets.

## 5. Overload Responses

| Condition | Status | Retry-After | Reason |
|---|---|---|---|
| Tenant exceeds contracted rate or quota | 429 | Window-based value when known | Contract enforcement |
| Instance queue full or in-flight limit reached | 503 | Short bounded value when recovery is expected | Gateway overload |
| Provider slot unavailable and no fallback | 503 | Short bounded value | Capacity exhaustion |
| Deadline expires while waiting | 503 or 504 per API contract | Optional | Latency protection |
| Streaming slots full | 503 | Short bounded value | Long-lived capacity protection |
| Provider returns 429 | Preserve provider contract mapping | Preserve or derive from provider signal | Provider throttling |

```rust
pub struct Rejection {
    pub status: u16,
    pub retry_after_ms: Option<u64>,
}

pub fn overload(status: u16, recovered_within_ms: Option<u64>) -> Rejection {
    Rejection {
        status,
        retry_after_ms: recovered_within_ms,
    }
}
```

Gateway overload is not reported as a tenant quota error. A rate-limit decision is not converted into a generic overload error. Error envelopes follow `docs/04-api/error-responses.md`.

## 6. Relationship to Step 24 Resilience

1. This document defines performance bounds and their sizing; Step 24 documents define failure behavior.
2. Load shedding policy remains authoritative in `docs/13-reliability/load-shedding.md`.
3. Retry behavior and budgets remain authoritative in `docs/13-reliability/retry-budget.md`.
4. Cancellation and permit release remain authoritative in `docs/13-reliability/cancellation-propagation.md`.
5. Queue-full errors use the public error taxonomy and never include raw provider errors or request content.
6. Failover decisions must respect partial-output rules in `docs/13-reliability/streaming-resilience.md`.

## 7. Queue Ownership and Fairness

1. Request queues and background worker queues are separate.
2. Each queue has an owner, a fixed capacity, and a documented rejection path.
3. Acquire gates in a fixed order and release through guards in reverse order.
4. Administrative and health paths use dedicated bounded capacity.
5. A single tenant cannot consume the global reserve; see `provider-concurrency.md`.
6. Queue occupancy is observed by scope, not by request content.

## 8. Metrics and Acceptance

| Metric | Purpose |
|---|---|
| `gateway_queue_depth` | Observe bounded queue occupancy |
| `gateway_queue_wait_seconds` | Observe time spent waiting |
| `gateway_queue_rejected_total` | Count full or deadline-expired rejections |
| `gateway_in_flight` | Observe active requests |
| `gateway_stream_active` | Observe stream slots |
| `gateway_retry_after_seconds` | Observe emitted backoff values |

Accepted backpressure behavior requires fixed bounds on every queue, deadline-bound waits, no unbounded task growth, correct 429 versus 503 semantics, and permit release on all terminal paths. Validate under overload with `load-testing-strategy.md` and `stress-and-soak-testing.md`.

## 9. Related Documents

- `docs/04-api/error-responses.md`
- `docs/09-configuration-management/configuration-schema.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/13-reliability/backpressure.md`
- `docs/13-reliability/load-shedding.md`
- `docs/13-reliability/retry-budget.md`
- `memory-management.md`
- `streaming-performance.md`
