# ADR-028-001: PostgreSQL as Primary Durable Store

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-001` from the Step 28 data architecture decision list.

## 3. Context

The gateway needs a durable source of truth for tenant identity, credential metadata, provider configuration, routing, governance decisions, billing records, configuration versions, audit events, integration state, and operational records. These classes require transactions, constraints, ordered writes, point-in-time recovery, and auditable history. Redis provides low-latency operational state but can evict or lose data. Object storage is suited to archives and backups, not transactional access.

## 4. Decision

1. Use PostgreSQL as the durable source of truth for all authoritative gateway state.
2. Organize durable state using the bounded-context schemas in [`ADR-028-002`](ADR-028-002-bounded-context-schemas.md).
3. Keep Redis operational and ephemeral only. Redis must not be authoritative for usage, billing, tenant configuration, or financial limits.
4. Use object storage for encrypted archives and backups with verified manifests; restore follows [`../backup-and-recovery.md`](../backup-and-recovery.md).
5. Use transactions, constraints, migrations, and transactional outbox and inbox records to preserve correctness across services and workers.
6. Store API key metadata in `security.api_keys` with `key_prefix` and `verifier` only. Store provider credential metadata in `security.provider_credentials` with `secret_ref`; the secret value remains outside the database.
7. Apply tenant scoping at repository boundaries as required by [`ADR-028-003`](ADR-028-003-tenant-isolation.md).
8. Apply class-specific retention rules from [`../data-retention.md`](../data-retention.md).

## 5. Consequences

### Positive

1. Authoritative writes have ACID guarantees and an auditable history.
2. Billing and audit data remain independent of cache eviction or telemetry sampling.
3. A single durable store simplifies transaction boundaries, migrations, and restore drills.
4. Credential records can be protected without placing secret values in backups.

### Negative

1. PostgreSQL becomes a critical dependency and requires capacity planning and failover design.
2. Some operational workloads need a separate Redis path to meet latency targets.
3. Schema ownership and migration discipline are required to prevent context coupling.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Redis as primary database | Eviction, recovery semantics, and query model do not satisfy durable audit and billing needs |
| Document store as primary database | Weakens relational integrity and cross-context consistency requirements |
| Object store as primary database | No transactional record access or point-in-time write semantics |

## 7. Related Documents

- [`../data-retention.md`](../data-retention.md)
- [`../backup-and-recovery.md`](../backup-and-recovery.md)
- [`ADR-028-002-bounded-context-schemas.md`](ADR-028-002-bounded-context-schemas.md)
- [`ADR-028-005-redis-vs-postgresql.md`](ADR-028-005-redis-vs-postgresql.md)
- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
- [`../../13-reliability/database-resilience.md`](../../13-reliability/database-resilience.md)
- [`../../12-deployment/backup-and-restore.md`](../../12-deployment/backup-and-restore.md)
