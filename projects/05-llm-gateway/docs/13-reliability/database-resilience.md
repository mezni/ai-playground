# Database Resilience

## 1. Purpose

Define how `llm-gateway` handles PostgreSQL connection, query, transaction, and recovery failures.

PostgreSQL is a required dependency for identity, routing, usage, idempotency, and outbox state. Required data paths fail closed; optional analytics paths may fail open only within documented bounds.

## 2. Failure Classes

| Failure | Example | Gateway response |
|---|---|---|
| Pool exhaustion | No connection before deadline | Reject with bounded overload error |
| Connection failure | Reset or refused connection | Bounded transient retry where safe |
| Query timeout | Statement exceeds budget | Cancel statement and fail the operation |
| Transaction conflict | Serialization failure or deadlock | Retry only in a fresh transaction when safe |
| Failover or read-only | Primary unavailable or promoted replica | Stop writes; recover through health and reconciliation |
| Lock contention | Migration or long transaction blocks work | Bound wait; do not retry blindly |
| Schema mismatch | Application version expects missing schema | Fail readiness and block affected traffic |
| Unknown commit outcome | Connection lost during commit | Reconcile by durable key; never blind replay |

## 3. Pool Limits

1. Size each SQLx pool from instance count, workload class, and PostgreSQL connection capacity.
2. Keep the sum of all instance and worker pools below the database maximum with operational headroom.
3. Use separate pools for interactive work, background workers, and migration or maintenance tasks where contention matters.
4. Use transaction-mode pooling when the chosen pooler requires it; verify prepared-statement behavior before enabling session features.
5. Bound pool acquisition with the remaining request deadline.
6. Do not create a new connection per request.
7. Reserve a small health-check path so pool saturation does not hide database state.

Pool limits are configuration-driven and follow `docs/12-deployment/capacity-planning.md`.

## 4. Query and Transaction Timeouts

Every database operation has three distinct budgets: acquisition, query, and transaction. These budgets are derived from the request deadline and never extend it.

```rust
use std::time::{Duration, Instant};

pub struct DatabaseBudgets {
    pub acquire: Duration,
    pub query: Duration,
    pub transaction: Duration,
}

pub async fn load_with_budget(
    pool: &sqlx::PgPool,
    budgets: &DatabaseBudgets,
    deadline: Instant,
    scope: &Scope,
) -> Result<Record, DatabaseError> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    let mut tx = tokio::time::timeout(remaining.min(budgets.acquire), pool.begin())
        .await
        .map_err(|_| DatabaseError::DeadlineExceeded)??;

    let remaining = deadline.saturating_duration_since(Instant::now());
    let record = tokio::time::timeout(remaining.min(budgets.query), load(&mut tx, scope))
        .await
        .map_err(|_| DatabaseError::QueryTimeout)??;

    let remaining = deadline.saturating_duration_since(Instant::now());
    tokio::time::timeout(remaining.min(budgets.transaction), tx.commit())
        .await
        .map_err(|_| DatabaseError::DeadlineExceeded)??;

    Ok(record)
}
```

Idle-in-transaction time is bounded. A transaction is never held while waiting for a provider, Redis lock, or client input.

## 5. Transient Retry Limits

| Category | Retry policy |
|---|---|
| Connection reset or refused | Bounded retry with full jitter when no work was committed |
| Serialization failure | Retry in a fresh transaction with bounded attempts |
| Deadlock detected | Retry in a fresh transaction with bounded attempts |
| Failover shutdown | Fail closed; retry only after health recovery |
| Query timeout | No automatic retry |
| Deadline exceeded | No retry |
| Constraint or validation failure | No retry |
| Unknown commit outcome | Reconcile by durable key; do not replay blindly |

The default proposal is at most one or two retries, configured per operation class. Every retry consumes a retry budget and respects the remaining request deadline.

No blind transaction retry is permitted:

1. Never retry inside a failed transaction.
2. Never replay a write unless it is idempotent or protected by a unique key.
3. Never ignore a partially observed commit outcome.
4. Never retry after the parent deadline expires.
5. Never treat a retry as a new logical request for usage or idempotency.

## 6. Health Checks and Readiness

| Check | Scope | Policy |
|---|---|---|
| Startup | Connectivity, schema version, required tables | Fail readiness if unavailable or invalid |
| Readiness | Bounded lightweight query and recent failure streak | Remove instance after sustained failures |
| Liveness | Process health only | Do not restart for a single database error |
| Migration state | Applied version compatibility | Block traffic that requires an unapplied schema |
| Replica state | Lag and promotion status | Route according to persistence policy |

Health checks use bounded time and safe databases. They never include tenant data, credentials, or raw database error text in responses.

A single transient query failure is not enough to flap readiness. Sustained failure degrades the instance according to `graceful-degradation.md`.

## 7. Recovery

```mermaid
flowchart LR
    Detect[Failure detected] --> Stop[Stop new required work]
    Stop --> Bound[Bounded transient retry]
    Bound --> Probe[Health probe]
    Probe -- Unhealthy --> Wait[Backoff and alert]
    Wait --> Probe
    Probe -- Healthy --> Reconcile[Reconcile outbox and idempotency]
    Reconcile --> Resume[Resume workers and admission]
```

Recovery steps:

1. Confirm connectivity and schema compatibility.
2. Rebuild pools gradually without exceeding database limits.
3. Reconcile outbox records and incomplete idempotency states.
4. Resume background workers with bounded concurrency.
5. Revalidate configuration snapshots affected by failover.
6. Restore admission only after consecutive successful health checks.
7. Review failed transactions through correlation identifiers, not blind replay.

Migration and schema recovery follow `docs/16-infrastructure/database-migrations-and-testing.md`. Operator procedures are recorded in `docs/18-operations/runbook.md`.

## 8. Error Mapping

Database failures are converted to gateway-owned errors by the application and API layers. Public responses never contain SQL text, connection strings, driver messages, credentials, or raw provider data.

Required state failures fail closed. Optional enrichment failures degrade with bounded buffering and an explicit degraded-mode signal.

## 9. Observability and Testing

| Metric | Purpose |
|---|---|
| `gateway_db_pool_acquire_seconds` | Observe bounded acquisition waits |
| `gateway_db_pool_active` | Observe active connections |
| `gateway_db_query_seconds` | Observe query duration |
| `gateway_db_retry_total` | Count bounded retries by category |
| `gateway_db_reconciled_total` | Count recovered uncertain outcomes |

| Level | Requirement |
|---|---|
| Integration | Acquisition timeout respects request deadline |
| Integration | Transaction rollback releases connection and permits |
| Failure | Connection reset retries only safe operations |
| Failure | Serialization failure retries in a fresh transaction |
| Failure | Unknown commit outcome reconciles by durable key |
| Operations | Readiness degrades after sustained failures |
| Security | Database detail never reaches public responses |

## 10. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/09-configuration-management/failure-recovery.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/12-deployment/health-checks-and-probes.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `backpressure.md`
- `idempotency-and-deduplication.md`
