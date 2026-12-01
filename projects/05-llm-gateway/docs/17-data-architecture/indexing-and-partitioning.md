# Indexing and Partitioning

## 1. Purpose

Define index, tenant-scope, query-plan, and partitioning guidance for the core PostgreSQL tables.

PostgreSQL is the durable source of truth. Redis is operational and ephemeral only. Indexes serve known access patterns; speculative indexes increase write cost without improving correctness. Billing indexes preserve access to immutable pricing versions with `input_price_per_1k`, `output_price_per_1k`, and `cached_input_price_per_1k`; costs use `NUMERIC` with tokens divided by 1000.

## 2. Important Indexes

This table lists important indexes, not every constraint or migration detail.

| Table | Index shape | Access pattern | Notes |
|---|---|---|---|
| `identity.tenants` | `(organization_id, slug)` | Find a tenant in an organization | Unique within the organization |
| `identity.users` | `(tenant_id, email)` | Authenticated user lookup | Unique within the tenant |
| `identity.applications` | `(tenant_id, status, created_at DESC)` | Admin application list | Status is low-cardinality; tenant leads |
| `security.api_keys` | `(key_prefix, id)` | Authentication lookup | `key_prefix` is public and repeats; `verifier` is checked after lookup |
| `security.api_keys` | `(tenant_id, status, created_at DESC)` | Key lifecycle views | Supports revocation and expiry reviews |
| `security.provider_credentials` | `(tenant_id, provider_id, status)` | Credential selection | Values remain in the secret manager |
| `provider.provider_models` | `(provider_id, provider_model_id)` | Catalog resolution | Provider model code is stable |
| `provider.model_aliases` | `(tenant_id, alias_name)` | Alias resolution | Platform aliases use a dedicated scope |
| `routing.routing_policies` | `(tenant_id, status, name)` | Policy administration | Active policy lookup uses `status` |
| `routing.routing_targets` | `(routing_policy_id, priority)` | Ordered target evaluation | Keep `priority` deterministic |
| `governance.tenant_model_permissions` | `(tenant_id, provider_model_id)` | Authorization check | Composite primary key |
| `governance.rate_limit_policies` | `(tenant_id, application_id, scope)` | Policy selection | Application may be null for tenant scope |
| `governance.quota_policies` | `(tenant_id, period)` | Quota window lookup | Do not infer billing from policy rows |
| `billing.budgets` | `(tenant_id, status)` | Active budget lookup | Currency is part of the row, not the index prefix |
| `billing.pricing_versions` | `(provider_model_id, version_number DESC)` | Latest immutable price | Rows are never updated after creation |
| `billing.usage_records` | `(tenant_id, recorded_at DESC, id DESC)` | Tenant usage timeline | Primary keyset index |
| `billing.usage_records` | `(tenant_id, provider_model_id, recorded_at DESC)` | Model-level reporting | Avoid duplicating the timeline index prefix |
| `billing.usage_records` | `(tenant_id, logical_request_id)` | Request to usage lookup | Enforce one record per request where required |
| `billing.usage_costs` | `(usage_record_id)` | Cost breakdown by usage | Pricing version is retained on the cost row |
| `configuration.configurations` | `(scope_type, scope_id, name)` | Scope lookup | Unique within scope |
| `configuration.configuration_versions` | `(configuration_id, version_number DESC)` | Latest revision | Immutable revision history |
| `configuration.configuration_publications` | `(status, started_at)` | Pending publication scan | See partial outbox index below |
| `audit.audit_events` | `(tenant_id, occurred_at DESC, id DESC)` | Tenant audit timeline | Append-only and retention governed |
| `integration.inbox_events` | `(consumer_id, outbox_event_id)` | Consumer dedupe | Composite uniqueness is required |
| `operations.logical_requests` | `(tenant_id, created_at DESC, id DESC)` | Request timeline | `LogicalRequest` maps to this table |
| `operations.logical_requests` | `(tenant_id, status, created_at DESC)` | Operational queues | Avoid unbounded status scans |
| `operations.provider_attempts` | `(logical_request_id, attempt_number)` | Attempt replay and inspection | Composite uniqueness is required |
| `operations.idempotency_records` | `(tenant_id, operation, idempotency_key)` | Idempotent request claim | Composite uniqueness is required |

Partial outbox index:

```sql
CREATE INDEX idx_outbox_pending_dispatch
    ON integration.outbox_events (created_at, id)
    WHERE status = 'pending';
```

The partial index keeps dispatch scans small when most outbox rows are already published.

## 3. Tenant-Scope Rules

1. Every tenant-owned table carries `tenant_id`.
2. Repository methods accept tenant context from the authenticated principal.
3. Request bodies never supply the effective `tenant_id`.
4. Shared composite indexes lead with `tenant_id` for tenant-scoped access.
5. Global administrative lookups use an explicit separate index where required.
6. PostgreSQL Row-Level Security is defense in depth, not a replacement for application predicates.
7. Cross-tenant joins require a documented platform-level permission check.
8. Redis keys are tenant-scoped and never used as durable authority.
9. Time-partitioned tables still keep `tenant_id` in the local index prefix.

## 4. Keyset Pagination

Use keyset pagination with a stable tuple of sort column plus unique identifier. Pass the last row's `(recorded_at, id)` as the next cursor.

First page:

```sql
SELECT id, provider_model_id, input_tokens, output_tokens, recorded_at
FROM billing.usage_records
WHERE tenant_id = $1
ORDER BY recorded_at DESC, id DESC
LIMIT $2;
```

Next page:

```sql
SELECT id, provider_model_id, input_tokens, output_tokens, recorded_at
FROM billing.usage_records
WHERE tenant_id = $1
  AND (recorded_at, id) < ($2, $3)
ORDER BY recorded_at DESC, id DESC
LIMIT $4;
```

The same tuple pattern applies to `operations.logical_requests (created_at DESC, id DESC)` and `audit.audit_events (occurred_at DESC, id DESC)`. Do not paginate large tables with `OFFSET` on hot paths.

## 5. EXPLAIN Guidance

Run plans on production-like data volumes and tenant cardinality. Never copy tenant content into development environments for plan analysis.

```sql
EXPLAIN (ANALYZE, BUFFERS, VERBOSE)
SELECT id, provider_model_id, input_tokens, output_tokens, recorded_at
FROM billing.usage_records
WHERE tenant_id = $1
  AND recorded_at >= $2
  AND recorded_at < $3
ORDER BY recorded_at DESC, id DESC
LIMIT 100;
```

Checklist:

1. Confirm an Index Scan or Index Only Scan on the intended index.
2. Confirm partition pruning excludes unrelated monthly partitions.
3. Reject plans with a large Sort over the full tenant history.
4. Compare estimated rows with actual rows before accepting a new predicate.
5. Inspect shared and local buffer counts for unnecessary heap fetches.
6. Verify that RLS predicates do not force a sequential scan on large tables.
7. Record accepted plans as baselines for regression comparison.

## 6. Write-Amplification Warnings

| Warning | Mitigation |
|---|---|
| Every index adds insert and update cost | Keep hot tables indexed only for measured access patterns |
| Duplicate left prefixes waste writes and storage | Merge overlapping indexes into one ordered composite index |
| Terminal outbox and inbox rows dominate volume | Use partial indexes for pending work and prune completed rows by policy |
| Partitioned parent indexes create one index per partition | Keep partition-local indexes narrow and review before adding partitions |
| Unique keys with partition keys are wider | Include only columns required for correctness |
| JSONB indexes on configuration snapshots are expensive | Add only when snapshot subqueries are a measured requirement |
| Per-tenant indexes do not scale | Use shared composite indexes with `tenant_id` as the leading column |
| Status updates cause index churn | Exclude unchanged columns from hot index keys |
| Cross-partition foreign keys require wider keys | Validate key coverage before enabling them on partitioned tables |

## 7. Partition Candidates

| Table | Candidate partition key | Reason | Decision rule |
|---|---|---|---|
| `billing.usage_records` | `recorded_at` | High-volume append workload and time-range reporting | Partition when measured volume warrants it |
| `billing.usage_costs` | `calculated_at` | Follows usage volume; immutable cost rows | Partition with usage records when aligned |
| `audit.audit_events` | `occurred_at` | Append-heavy with time-based review and archival | Partition by month |
| `integration.outbox_events` | `created_at` | Queue depth and completed-row cleanup | Possible when dispatch volume warrants it |

Other tables remain unpartitioned initially. A partition decision must include index, foreign-key, retention, and migration impact.

## 8. Monthly Range Partition DDL

```sql
CREATE TABLE billing.usage_records (
    id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    provider_model_id UUID NOT NULL,
    logical_request_id UUID NOT NULL,
    input_tokens BIGINT NOT NULL,
    output_tokens BIGINT NOT NULL,
    cached_input_tokens BIGINT NOT NULL DEFAULT 0,
    recorded_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (tenant_id, id, recorded_at)
) PARTITION BY RANGE (recorded_at);

CREATE TABLE billing.usage_records_2026_11
    PARTITION OF billing.usage_records
    FOR VALUES FROM ('2026-11-01T00:00:00Z') TO ('2026-12-01T00:00:00Z');

CREATE TABLE billing.usage_records_2026_12
    PARTITION OF billing.usage_records
    FOR VALUES FROM ('2026-12-01T00:00:00Z') TO ('2027-01-01T00:00:00Z');

CREATE INDEX idx_usage_records_tenant_time
    ON billing.usage_records (tenant_id, recorded_at DESC, id DESC);
```

Apply the same monthly range pattern to `billing.usage_costs` on `calculated_at` and `audit.audit_events` on `occurred_at` when those table volumes justify it.

## 9. Partition-Key and Unique-Constraint Caveats

1. PostgreSQL requires every unique or primary key on a partitioned table to include the partition key.
2. The example primary key is `(tenant_id, id, recorded_at)`, not `id` alone.
3. A uniqueness rule such as one usage record per logical request must also include the partition key, or use a deterministic partition key that carries the same guarantee.
4. A timestamp partition key can allow the same business key in two months if its timestamp changes; keep the recorded timestamp immutable.
5. Foreign keys referencing a partitioned table must reference a unique index containing all partition-key columns.
6. Cross-partition foreign keys add write and validation cost; use application-level integrity checks only with an explicit reconciliation path.
7. Avoid a catch-all default partition when retention depends on clean month boundaries; route late arrivals through a defined policy.
8. Partition pruning works only when queries constrain the partition key with a sargable predicate.

## 10. Retention and Archival

| Data | Action | Policy source |
|---|---|---|
| `billing.usage_records` and `billing.usage_costs` | Archive durable rows to approved analytical storage before pruning partitions | [Data Classification](../11-security/data-classification.md) |
| `audit.audit_events` | Retain append-only records under legal and security policy | [Data Protection and Audit](../11-security/foundations/data-protection-and-audit.md) |
| `integration.outbox_events` | Prune published rows after delivery verification | [Event Delivery and Outbox](../03-domain-modeling/event-delivery-and-outbox.md) |
| `integration.inbox_events` | Prune after consumer retention and dedupe windows expire | [Event Delivery and Outbox](../03-domain-modeling/event-delivery-and-outbox.md) |
| `operations.idempotency_records` | Expire keys under the documented idempotency policy | [Idempotency and Deduplication](../13-reliability/idempotency-and-deduplication.md) |
| `configuration.configuration_versions` | Retain immutable revisions under configuration policy | [Configuration Schema](../09-configuration-management/configuration-schema.md) |

Retention periods and archival timing are policy inputs. This document does not assign concrete durations.

## 11. Related Documents

- [Entity Relationship Diagram](./entity-relationship-diagram.md)
- [Consistency and Transactions](./consistency-and-transactions.md)
- [Persistence Strategy](../06-architecture/persistence-strategy.md)
- [Database Performance](../14-performance/database-performance.md)
- [Database Resilience](../13-reliability/database-resilience.md)
- [Database Migrations and Testing](../16-infrastructure/database-migrations-and-testing.md)
