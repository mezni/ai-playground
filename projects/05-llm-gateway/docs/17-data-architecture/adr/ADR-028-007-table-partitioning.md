# ADR-028-007: Table Partitioning

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-007` from the Step 28 data architecture decision list.

## 3. Context

Accounting, audit, and delivery tables grow with request volume and are commonly queried by time range. An unpartitioned table can become harder to vacuum, index, backfill, and retire. PostgreSQL partitioning improves time-bounded access and retention operations, but it changes uniqueness rules and migration complexity. Partitioning is not justified for every table at every scale.

## 4. Decision

1. Partition only when measured volume, query patterns, or retention operations justify it. Keep a plain table until a capacity or operational trigger is approved; do not partition speculatively.
2. Treat `billing.usage_records`, `billing.usage_costs`, `audit.audit_events`, and possibly `integration.outbox_events` as the partition candidates. Each candidate uses monthly range partitions on its event or record time column aligned to UTC month boundaries. Ingress time must not silently replace event time when late records are possible.
3. Include the partition key everywhere uniqueness is required. PostgreSQL unique and primary key constraints on a partitioned table must include every partition key column, so an identifier-only key cannot be globally enforced on a monthly partitioned table. Per-partition indexes do not provide global uniqueness across partitions.

```sql
CREATE TABLE billing.usage_records (
    usage_record_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    usage_recorded_at TIMESTAMPTZ NOT NULL,
    input_tokens BIGINT NOT NULL,
    output_tokens BIGINT NOT NULL,
    cached_input_tokens BIGINT NOT NULL,
    PRIMARY KEY (usage_record_id, usage_recorded_at)
) PARTITION BY RANGE (usage_recorded_at);

CREATE TABLE billing.usage_records_2026_11
    PARTITION OF billing.usage_records
    FOR VALUES FROM ('2026-11-01T00:00:00Z') TO ('2026-12-01T00:00:00Z');
```

4. Apply the same caveat to `billing.usage_costs`, `audit.audit_events`, and `integration.outbox_events`: include the monthly partition key in any partitioned-table primary key or unique constraint. If a globally unique business identifier is required independently of time, use a separate registry or an explicit uniqueness service with a documented failure posture.
5. Design for partition pruning. Reporting, audit search, retention jobs, and outbox maintenance include a time predicate that matches the partition key. Do not wrap the partition column in functions in common predicates, and do not require a full scan of all partitions for routine queries.
6. Keep indexes local to partitions and aligned with tenant-scoped, time-bounded access. Add indexes from observed query plans rather than from speculative access paths.
7. Roll out partitioning through reviewed migrations: create the parent and future partitions, backfill in bounded batches, verify counts and checksums, replay or freeze concurrent writes, swap access in a controlled step, and retain the old table read-only until the cutover is proven. Follow [`../../16-infrastructure/database-migrations-and-testing.md`](../../16-infrastructure/database-migrations-and-testing.md).
8. Create future partitions before they are needed and alert on missing partitions, unexpectedly old writes, and partitions approaching retention boundaries. Test pruning and cutover with real PostgreSQL plans in [`../../15-testing/postgres-testing.md`](../../15-testing/postgres-testing.md).
9. Retention safety comes before space recovery. A partition may be detached only after its records are outside the approved retention window, any legal hold is cleared, an archive is verified, and the detach is recorded. Late events for a detached period go to a governed correction workflow, not back into a silently recreated partition.

## 5. Consequences

### Positive

1. Time-bounded queries can prune partitions and scan less data.
2. Retention and archival can operate on closed time units.
3. Index and maintenance work can be isolated to active partitions.

### Negative

1. Unique constraints must include the partition key, changing key design.
2. Migrations and backfills are more complex and require careful cutover.
3. Poorly chosen predicates can defeat pruning and make performance worse.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Partition every large table immediately | Adds complexity before a measured need |
| Keep all data in one unpartitioned table | Time-range maintenance and retention become harder at scale |
| Partition by tenant only | Does not align with time-based retention and produces uneven partitions |
| Use identifier-only unique keys on partitioned tables | PostgreSQL requires the partition key in such constraints |
| Delete old rows directly without archive verification | Risks irreversible loss of accounting or audit evidence |

## 7. Related Documents

- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
- [`ADR-028-006: Usage Accounting and Pricing History`](ADR-028-006-usage-accounting.md)
- [`ADR-028-008: Transactional Outbox and Inbox`](ADR-028-008-transactional-outbox.md)
- [`ADR-028-009: Data Retention and Archival`](ADR-028-009-data-retention.md)
- [`../../14-performance/database-performance.md`](../../14-performance/database-performance.md)
- [`../../16-infrastructure/database-migrations-and-testing.md`](../../16-infrastructure/database-migrations-and-testing.md)
- [`../../15-testing/postgres-testing.md`](../../15-testing/postgres-testing.md)
- [`../../08-admin-control-plane/audit-logging.md`](../../08-admin-control-plane/audit-logging.md)
