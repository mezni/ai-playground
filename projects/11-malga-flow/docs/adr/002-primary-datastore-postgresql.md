# adr/002-primary-datastore-postgresql.md

Title: Use PostgreSQL as the Single Primary Relational Store with Multi-Tenant Schema Readiness

Status: Accepted (Draft v0.1) | Date: 2026-12-04 | Deciders: [TBD]

## Context

malga-flow needs transactional integrity for immutable workflow_version creation (US-B6), run metadata, node_execution inputs/outputs/traces (US-O3), approval_request state transitions (US-A1–US-A4), encrypted credential storage (US-D2), budget ledgers (US-D1, US-S3), and an append-only audit_log (US-D4). While v1 launches single-tenant, the data model must support multi-tenant SaaS isolation (US-D5) without a schema migration rewrite.

## Options

**PostgreSQL 16+ (Single Primary Store):** Strong ACID guarantees, native JSONB with GIN indexing for dynamic node configs/schemas/payloads, pgcrypto/application-level envelope encryption, table partitioning for high-volume run logs, and native Row-Level Security (RLS).

**PostgreSQL + Separate Document/Log Store (e.g., MongoDB or ClickHouse for traces):** Separates high-volume node_execution traces from transactional entities, but adds operational overhead and split-transaction complexity in v1.

**SQLite / MySQL:** Lighter footprint (SQLite) or familiar relational model (MySQL), but lacks PostgreSQL's JSONB indexing ergonomics and native RLS policies.

## Choice

Use PostgreSQL as the sole transactional and trace persistence layer for v1, enforcing a non-null tenant_id column and RLS policies on every domain table from M0, while storing large binary/payload blobs externally only if payload sizes exceed configurable thresholds.

## Consequences

**Positive:** One database to back up, secure, and operate; atomic transactions across run state updates, budget deductions, and audit_log inserts; clean path to multi-tenant enforcement (US-D5) via RLS and SET LOCAL app.current_tenant_id.

**Negative:** High-frequency node_execution updates and verbose agent traces can create write amplification and table bloat at scale.

**Mitigation:** Design node_execution and audit_log tables with time-based partitioning readiness, cap inline trace payload sizes, and index (tenant_id, workflow_id, created_at) for fast run-history filtering (US-O2).