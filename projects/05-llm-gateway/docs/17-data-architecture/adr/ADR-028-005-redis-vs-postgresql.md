# ADR-028-005: Redis vs PostgreSQL Responsibilities

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-005` from the Step 28 data architecture decision list.

## 3. Context

Redis improves latency for caches, counters, locks, and short-lived coordination, but it is operational state and can be evicted, expired, or lost during failover. Usage, billing, tenant configuration, financial limits, and audit records require durable authority, reconciliation, and retention. Conflating these roles risks incorrect charges and unsafe control decisions.

## 4. Decision

1. Keep PostgreSQL authoritative for the usage ledger, pricing versions, tenant configuration, financial limits, idempotency records, outbox and inbox state, audit events, and credential metadata.
2. Use Redis only for operational or ephemeral roles: caches, short-window counters, locks, temporary idempotency acceleration, and coordination notifications.
3. Redis must not be authoritative for usage, billing, tenant configuration, or financial limits. When Redis and PostgreSQL disagree, PostgreSQL is reconciled as the source of truth.
4. Define a declared failure posture for each Redis role: bounded miss for caches, bounded fallback or fail-closed for counters and hard limits, fail-closed for locks, and durable fallback for idempotency and safety coordination.
5. Rebuild Redis datasets from PostgreSQL or published configuration; no Redis dataset is restored into an authoritative record.
6. Pricing fields are per-1k tokens only; calculate stored cost from fields such as `input_price_per_1k` held in the billing schema. No other pricing granularity fields are introduced.
7. Require any new Redis role to declare its source of truth, loss behavior, tenant scoping, and reconciliation path before adoption.
8. Follow [`../data-retention.md`](../data-retention.md) for durable classes and [`../backup-and-recovery.md`](../backup-and-recovery.md) for restore and reconciliation.

## 5. Consequences

### Positive

1. Billing and financial controls survive Redis loss without silent state loss.
2. Caches and counters can fail according to role-specific safety needs.
3. Retention, audit, and recovery ownership remain clear.
4. Pricing calculations remain reproducible from immutable per-1k versions.

### Negative

1. Reconciliation logic is needed when Redis is degraded.
2. Some hot-path reads require a PostgreSQL fallback.
3. Adding a Redis role carries a design review obligation.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Redis as source of truth | Eviction, expiry, and failover semantics are unsafe for billing and tenant configuration |
| PostgreSQL for all counters and runtime coordination | Adds avoidable latency and write contention on hot paths |

## 7. Related Documents

- [`ADR-028-001-postgresql-primary-database.md`](ADR-028-001-postgresql-primary-database.md)
- [`../data-retention.md`](../data-retention.md)
- [`../backup-and-recovery.md`](../backup-and-recovery.md)
- [`../../13-reliability/redis-resilience.md`](../../13-reliability/redis-resilience.md)
- [`../../13-reliability/idempotency-and-deduplication.md`](../../13-reliability/idempotency-and-deduplication.md)
- [`../../10-observability/token-and-cost-tracking.md`](../../10-observability/token-and-cost-tracking.md)
- [`../../09-configuration-management/configuration-versioning.md`](../../09-configuration-management/configuration-versioning.md)
- [`../../08-admin-control-plane/rate-limits-quotas-and-budgets.md`](../../08-admin-control-plane/rate-limits-quotas-and-budgets.md)
