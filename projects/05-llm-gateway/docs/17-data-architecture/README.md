# Gateway Data Architecture and Database Design

## 1. Purpose

This directory defines the persistent data model for `llm-gateway`: what is durable, what is operational, who owns each schema, and how tenant-scoped data is stored and queried.

PostgreSQL is the durable source of truth. Redis is operational and ephemeral. Object storage holds exports and artifacts, not authoritative business state.

Top-level directory: `17-data-architecture`.

This Step 28 addition is documentation only. No migrations or repository code are added here.

## 2. Scope

1. Data categories and storage ownership.
2. Ten canonical PostgreSQL schemas and bounded contexts.
3. Logical storage architecture and consistency boundaries.
4. Organization, tenant, user, and application ownership chain.
5. Repository and query isolation rules.
6. Canonical DDL for every important table, with constraints and indexes.
7. API key and provider credential storage rules.
8. Per-1K pricing, immutable cost records, and usage traceability.
9. Configuration identity, versions, publication, and outbox commit.
10. Relationship to persistence, security, testing, migration, and operations docs.
11. Roadmap and acceptance criteria for this docs-only step.

## 3. Documentation Map

The Step 28 map contains this README, seven core documents, and ten governance decisions in `adr/`. All seven core documents and all ten ADR records are present. This addition delivers the README, data architecture, and database schema documents; the other documents were added alongside it.

| Document | Covers | Status |
|---|---|---|
| [`README.md`](README.md) | Purpose, scope, map, principles, roadmap, acceptance | Delivered |
| [`data-architecture.md`](data-architecture.md) | Data categories, storage strategy, ownership, isolation, consistency | Delivered |
| [`database-schema.md`](database-schema.md) | Canonical DDL for all 30 tables, constraints, key indexes | Delivered |
| [`entity-relationship-diagram.md`](entity-relationship-diagram.md) | Logical entities and relationships across schemas | Present |
| [`consistency-and-transactions.md`](consistency-and-transactions.md) | Transaction boundaries, reconciliation, consistency guarantees | Present |
| [`indexing-and-partitioning.md`](indexing-and-partitioning.md) | Index shapes, tenant-leading plans, partitioning | Present |
| [`data-retention.md`](data-retention.md) | Retention classes, archival, and deletion workflow | Present |
| [`backup-and-recovery.md`](backup-and-recovery.md) | Backup scope, restore testing, and reconciliation | Present |

The `adr/` subdirectory holds the ten governance decisions below. These records are documentation only; no implementation is implied.

## 4. Relationship to Existing Documentation

| Area | Role |
|---|---|
| [`../06-architecture/persistence-strategy.md`](../06-architecture/persistence-strategy.md) | Initial schema organization, repository mapping, persistence rules |
| [`../11-security/README.md`](../11-security/README.md) | Authentication, authorization, tenant isolation, secret handling |
| [`../15-testing/postgres-testing.md`](../15-testing/postgres-testing.md) | Real PostgreSQL tests for SQL, constraints, transactions, and outbox |
| [`../15-testing/redis-testing.md`](../15-testing/redis-testing.md) | Redis atomic scripts, TTLs, notifications, and outage tests |
| [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md) | Migration ordering, expand and contract, upgrade-path verification |
| [`../18-operations/runbook.md`](../18-operations/runbook.md) | Operational procedures and incident evidence |
| [`../18-operations/llm-usage-and-cost-monitoring.md`](../18-operations/llm-usage-and-cost-monitoring.md) | Usage and cost monitoring behavior |
| [`../09-configuration-management/configuration-schema.md`](../09-configuration-management/configuration-schema.md) | Configuration version and publication design |
| [`../08-admin-control-plane/usage-and-analytics.md`](../08-admin-control-plane/usage-and-analytics.md) | Admin reporting over durable usage data |

This directory consolidates the data-design direction scattered across those areas. It does not replace their behavioral, security, testing, or operational guidance. Where an earlier document used a provisional table name or schema placement, the canonical names and ownership in [`database-schema.md`](database-schema.md) and [`ADR-028-002`](adr/ADR-028-002-bounded-context-schemas.md) apply.

## 5. Principles

1. PostgreSQL is the durable source of truth for business state.
2. Redis holds operational state only; its loss must not lose business data.
3. A PostgreSQL schema is a namespace, not a security boundary.
4. Organization to Tenant to User or Application is the ownership chain.
5. Tenant-owned records carry `tenant_id` where appropriate.
6. Tenant identity comes from authenticated context, never from a client-controlled field.
7. Raw API keys are never stored; `security.api_keys` stores `key_prefix` and a keyed HMAC-SHA-256 `verifier` only.
8. Gateway keys use `gw_live_` and `gw_test_` prefixes.
9. Provider secrets are never stored in tables; `security.provider_credentials.secret_ref` references an external secret manager.
10. Prices are per 1K tokens and become immutable once accounting uses them.
11. Usage and cost records are durable, append-only, and traceable to a logical request.
12. `LogicalRequest` maps to `operations.logical_requests` and `operations.provider_attempts`; no separate request schema is introduced.
13. Configuration changes commit identity, an immutable version, a publication, and an outbox event atomically.
14. The public API is `/v1`; the admin API is `/admin/v1`; both consume the same durable model.

## 6. Governance Decision Index

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-028-001 | PostgreSQL as Primary Durable Store | [`ADR-028-001`](adr/ADR-028-001-postgresql-primary-database.md) | Proposed |
| ADR-028-002 | Bounded-Context Schemas | [`ADR-028-002`](adr/ADR-028-002-bounded-context-schemas.md) | Proposed |
| ADR-028-003 | Tenant Isolation Strategy | [`ADR-028-003`](adr/ADR-028-003-tenant-isolation.md) | Proposed |
| ADR-028-004 | Credential Storage | [`ADR-028-004`](adr/ADR-028-004-credential-storage.md) | Proposed |
| ADR-028-005 | Redis vs PostgreSQL Responsibilities | [`ADR-028-005`](adr/ADR-028-005-redis-vs-postgresql.md) | Proposed |
| ADR-028-006 | Usage Accounting and Pricing History | [`ADR-028-006`](adr/ADR-028-006-usage-accounting.md) | Proposed |
| ADR-028-007 | Table Partitioning | [`ADR-028-007`](adr/ADR-028-007-table-partitioning.md) | Proposed |
| ADR-028-008 | Transactional Outbox and Inbox | [`ADR-028-008`](adr/ADR-028-008-transactional-outbox.md) | Proposed |
| ADR-028-009 | Data Retention and Archival | [`ADR-028-009`](adr/ADR-028-009-data-retention.md) | Proposed |
| ADR-028-010 | Backup and Disaster Recovery | [`ADR-028-010`](adr/ADR-028-010-backup-recovery.md) | Proposed |

## 7. Implementation Roadmap

| Stage | Implementation | Expected result |
|---:|---|---|
| 1 | Agree on the ten canonical schemas and table ownership | One namespace map |
| 2 | Convert the documented DDL into ordered migrations | Reproducible schema creation |
| 3 | Map `LogicalRequest` and `ProviderAttempt` to `operations` tables | Explicit aggregate persistence |
| 4 | Enforce tenant scoping in repositories and queries | No cross-tenant access path |
| 5 | Implement keyed verifiers and secret references | No raw secrets in PostgreSQL |
| 6 | Implement per-1K pricing and append-only cost records | Traceable accounting |
| 7 | Commit configuration version, publication, and outbox together | No orphaned publication |
| 8 | Add PostgreSQL and Redis integration tests | Real infrastructure evidence |
| 9 | Record the ten ADRs | Governance traceability |
| 10 | Review the complete core document set | Consistent Step 28 documentation |

## 8. Acceptance Criteria

- [x] README, data architecture, and database schema documents are present.
- [x] Ten schemas and 30 tables are identified.
- [x] PostgreSQL durability and Redis ephemerality are explicit.
- [x] Organization to Tenant to User or Application model is explicit.
- [x] API key and provider credential storage rules are explicit.
- [x] Per-1K pricing and immutable cost rules are explicit.
- [x] `LogicalRequest` maps to `operations` tables without a separate request schema.
- [x] Configuration publication commit is explicit.
- [x] The seven core documents exist.
- [x] ADR-028-001 through ADR-028-010 records exist.
- [ ] Migrations and repository code implement this design.
- [ ] PostgreSQL and Redis tests verify the documented invariants.

## 9. Related Documents

- [`data-architecture.md`](data-architecture.md)
- [`database-schema.md`](database-schema.md)
- [`entity-relationship-diagram.md`](entity-relationship-diagram.md)
- [`consistency-and-transactions.md`](consistency-and-transactions.md)
- [`indexing-and-partitioning.md`](indexing-and-partitioning.md)
- [`data-retention.md`](data-retention.md)
- [`backup-and-recovery.md`](backup-and-recovery.md)
- [`../03-domain-modeling/repository-boundaries.md`](../03-domain-modeling/repository-boundaries.md)
- [`../04-api/api-architecture.md`](../04-api/api-architecture.md)
- [`../06-architecture/persistence-strategy.md`](../06-architecture/persistence-strategy.md)
- [`../11-security/README.md`](../11-security/README.md)
- [`../15-testing/postgres-testing.md`](../15-testing/postgres-testing.md)
- [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
- [`../18-operations/runbook.md`](../18-operations/runbook.md)
