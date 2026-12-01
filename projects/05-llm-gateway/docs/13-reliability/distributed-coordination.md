# Distributed Coordination

## 1. Purpose

Define which state is shared, which state is authoritative, and how gateway instances coordinate without turning every request into a distributed transaction.

Coordination must not weaken authentication, authorization, budget enforcement, tenant isolation, or data residency.

## 2. State Classification

| Class | Examples | Authority | Consistency | Recovery |
|---|---|---|---|---|
| Immutable shared state | Configuration snapshots, routing policy versions, provider and model catalog, schema version, secret references | PostgreSQL control plane | Versioned, atomic per snapshot | Fetch latest valid version; reject older versions |
| Distributed mutable state | Quota counters, shared rate-limit buckets, idempotency records, usage and outbox rows, lease ownership, sync status | PostgreSQL or Redis with atomic operations | Eventual convergence; compare-and-set where required | Reconcile, deduplicate, and fence stale owners |
| Instance-local state | Circuit breaker, semaphores, queues, local token buckets, active snapshot pointer, in-flight stream map, credential cache | Local process | Immediate and non-shared | Lost on restart; rebuilt from snapshot and shared state |

Immutable shared state is distributed by version, not by field-level mutation. Distributed mutable state requires explicit ownership and idempotency. Instance-local state is an optimization, never a source of global truth.

```mermaid
flowchart LR
    Control[Immutable snapshots] --> Instance[Gateway instance]
    Store[(Shared mutable store)] --> Instance
    Local[Local breaker and pools] --> Instance
    Instance --> Metrics[Central health metrics]
    Instance --> Status[Admin sync status]
```

## 3. Consistency Rules

1. Each request uses one immutable snapshot plus instance-local state.
2. Durable side effects require an idempotency key and a transactional write.
3. Local breaker state is never authoritative for other instances.
4. Central health metrics are advisory unless an explicit policy makes global disable authoritative.
5. Do not acquire distributed locks on the inference request hot path.
6. Mutually exclusive background work fails closed when the coordination store is unavailable.
7. Read-only and already-idempotent operations may continue under bounded degraded policy.
8. Conflicts are resolved by version, lease expiry, fencing token, or reconciliation, never by wall-clock guesswork.

## 4. Circuit Breaker Scope

| Scope | Decision authority | Benefits | Costs | Initial choice |
|---|---|---|---|---|
| Local breaker | One instance decides for its own provider calls | Fast, no coordinator dependency, accurate per-instance conditions | Instances diverge; one instance may learn a failure later | Recommended initial design |
| Centralized breaker | Shared store decides fleet state | Consistent fleet behavior and one global view | Extra dependency and latency; bad coordinator state can suppress healthy traffic | Not initial |
| Hybrid breaker | Local fast trip plus central advisory health and explicit global disable | Fast local reaction with fleet-wide visibility | More state, rollout complexity, and recovery coordination | Later evolution |

Initial recommendation: implement a local breaker with centralized health metrics. A central command to disable a provider remains authoritative because it travels through the configuration and security path, not through breaker gossip.

Half-open probes stay instance-local and jittered. When centralized coordination is introduced, use a probe coordinator so recovery does not create a fleet-wide probe burst.

## 5. Breaker Metrics and State

```rust
pub enum BreakerState {
    Closed,
    Open,
    HalfOpen,
}

pub struct Breaker {
    state: BreakerState,
    failure_count: u64,
    opened_at: Option<Instant>,
}

impl Breaker {
    pub fn allow_probe(&self, now: Instant, jitter: Duration) -> bool {
        matches!(self.state, BreakerState::HalfOpen)
            && now >= self.opened_at.unwrap_or(now) + jitter
    }
}
```

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_provider_circuit_breaker_state` | Gauge | `provider`, `region`, `deployment_group`, `state` |
| `gateway_circuit_breaker_transitions_total` | Counter | `provider`, `region`, `from_state`, `to_state` |
| `gateway_provider_health_observations_total` | Counter | `provider`, `region`, `observation`, `outcome` |

Do not add `instance_id`, request identifiers, tenant identifiers, or raw provider error text as labels. Aggregate local state by `deployment_group` and `region`.

## 6. Locks, Leases, and Fencing

| Use case | Coordination requirement |
|---|---|
| Database migration steps | Single owner, fencing for DDL or backfill side effects |
| Configuration rollout waves | Lease per wave and version |
| Secret rotation steps | Ownership token and auditable transition |
| Region promotion | Lease plus fencing token from authoritative control plane |
| Outbox compaction or usage reconciliation | Lease and idempotent processing |

Rules:

1. Every acquisition generates a unique `owner_token`.
2. Locks carry a TTL lease and must be renewed while work continues.
3. Renewal failure stops side effects until ownership is re-established.
4. Release is conditional on the matching `owner_token`.
5. A fencing token is monotonic and enforced by the resource being protected.
6. Presence of a lock is not authority; side effects check lease validity and fencing token.
7. A fenced owner rejects further work even if it still believes it holds the lease.
8. Do not hold a lease across unbounded waits; checkpoint and renew.

```sql
UPDATE coordination_lock
SET owner_token = NULL, lease_expires_at = NULL
WHERE lock_key = $1 AND owner_token = $2;
```

```rust
if observed_fence < lease.fence {
    return Err(CoordinationError::Fenced);
}
```

## 7. Coordination Failure Matrix

| Failure | Expected behavior |
|---|---|
| Coordination store unavailable | Fail closed for mutually exclusive work; continue safe read-only paths |
| Lease renewal failure | Stop side effects, report metric, reacquire only after validation |
| Duplicate lock acquisition attempt | One owner wins; others wait with jitter or fail quickly |
| Stale owner after pause | Fencing token rejects writes from the old owner |
| Lock release with wrong token | No release occurs |
| Split-brain promotion | Only the fenced leader may write authoritative state |
| Redis failover | Revalidate leases and tokens before resuming work |
| Recovered instance restart | Rebuild local state; do not assume previous breaker or lease state |

## 8. Observability

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_lock_acquisitions_total` | Counter | `lease_kind`, `region`, `outcome` |
| `gateway_lock_contention_total` | Counter | `lease_kind`, `region` |
| `gateway_lease_renewal_failures_total` | Counter | `lease_kind`, `region` |
| `gateway_fence_rejections_total` | Counter | `lease_kind`, `region`, `outcome` |
| `gateway_reconciliation_lag_seconds` | Histogram | `workflow`, `region` |

`lease_kind` and `workflow` are bounded enums. Never use raw tenant identifiers, request identifiers, credentials, prompts, or completions as labels.

## 9. Testing

| Level | Requirement |
|---|---|
| Unit | Stale version rejected; local breaker transitions are bounded |
| Integration | Conditional release fails for the wrong owner token |
| Integration | Fenced owner cannot write protected state |
| Reliability | Lease expiry stops background side effects |
| Reliability | Redis or PostgreSQL outage fails closed for exclusive work |
| Runtime | Breaker divergence stays within documented policy |
| Security | Central disable command cannot bypass configuration authorization |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-04 | Circuit breaker | Proposed |
| ADR-024-11 | Distributed coordination | Proposed |
| ADR-020-07 | Eventual configuration consistency | Proposed |

## 11. Related Documents

- `docs/09-configuration-management/configuration-consistency.md`
- `docs/10-observability/circuit-breaker-monitoring.md`
- `docs/11-security/README.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `configuration-recovery.md`
- `multi-region-reliability.md`
