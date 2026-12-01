# Configuration Management, Versioning, and Dynamic Reloading

## 1. Purpose

This directory defines the centralized configuration management system that connects the Step 19 Admin Management API with the inference data plane.

Administrators must be able to change provider, model, routing, limit, and budget behavior without restarting or redeploying gateways. Every change must be validated, versioned, published, applied atomically, and recoverable.

## 2. Documentation Map

| Document | Covers |
|---|---|
| `configuration-architecture.md` | Subsystem boundaries, responsibilities, static/dynamic split |
| `configuration-domain-model.md` | Entities, value objects, invariants, domain services |
| `configuration-schema.md` | PostgreSQL tables, constraints, indexes, transaction rules |
| `configuration-validation.md` | Structural, domain, and runtime validation |
| `configuration-versioning.md` | Monotonic versions, immutability, optimistic concurrency |
| `configuration-snapshots.md` | Complete runtime configuration representation |
| `configuration-publication.md` | Transactional Outbox and notification publication |
| `configuration-synchronization.md` | Gateway Config Manager, reconciliation, status |
| `dynamic-reloading.md` | `ArcSwap`, immutable snapshots, live replacement |
| `configuration-consistency.md` | Consistency model, version ordering, instance drift |
| `cache-invalidation.md` | Cache authority and Redis counter safety |
| `configuration-rollback.md` | Rollback as a new immutable revision |
| `failure-recovery.md` | Infrastructure and application failure behavior |
| `zero-downtime-updates.md` | Request isolation during swaps, staged rollout |
| `configuration-testing.md` | Unit, integration, reliability, concurrency, security tests |
| `adr/` | Architecture Decision Records for Step 20 |

## 3. Canonical Principles

1. PostgreSQL is the source of truth.
2. Redis or a message broker is a notification mechanism only.
3. Published versions are immutable; corrections create new versions.
4. Runtime configuration is a complete, validated, immutable snapshot.
5. Gateway instances apply snapshots atomically with `ArcSwap`.
6. Existing inference requests keep the snapshot they started with.
7. Distribution is eventually consistent; persistence is strongly consistent.
8. Missed notifications are recovered by periodic version reconciliation.
9. Secret values are never stored in configuration snapshots.
10. Configuration audit records are separate from the technical outbox.

## 4. ADR Numbering Note

The brief lists ten governance decision IDs and five requested ADR files. The five requested filenames are preserved. Each requested file states the canonical governance IDs it records. Five additional ADR documents cover the remaining governance decisions without reusing numeric filename prefixes.

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-020-01 | Centralized configuration management | `adr/ADR-020-01-centralized-configuration.md` | Proposed |
| ADR-020-02 | Immutable configuration versions | `adr/ADR-020-02-immutable-versions.md` | Proposed |
| ADR-020-03 | Configuration snapshots | `adr/ADR-020-snapshots.md` | Proposed |
| ADR-020-04 | Transactional Outbox pattern | `adr/ADR-020-03-transactional-outbox.md` | Proposed |
| ADR-020-05 | Redis or message broker notifications | `adr/ADR-020-notifications.md` | Proposed |
| ADR-020-06 | `ArcSwap` runtime configuration | `adr/ADR-020-04-arc-swap-runtime.md` | Proposed |
| ADR-020-07 | Eventual consistency across instances | `adr/ADR-020-05-eventual-consistency.md` | Proposed |
| ADR-020-08 | Optimistic concurrency control | `adr/ADR-020-optimistic-concurrency.md` | Proposed |
| ADR-020-09 | Configuration rollback | `adr/ADR-020-rollback.md` | Proposed |
| ADR-020-10 | Staged configuration rollout | `adr/ADR-020-staged-rollout.md` | Proposed |

## 5. Implementation Roadmap

| Stage | Implementation | Expected outcome |
|---|---|---|
| 1 | Configuration domain model | Domain entities and invariants |
| 2 | Configuration snapshot | Runtime representation |
| 3 | Configuration persistence | PostgreSQL repositories |
| 4 | Version management | Immutable revisions |
| 5 | Configuration validation | Structural and domain validation |
| 6 | Publication workflow | Publish validated versions |
| 7 | Transactional Outbox | Reliable publication |
| 8 | Event publisher | Redis or message broker |
| 9 | Gateway Config Manager | Receive updates |
| 10 | Dynamic reload | Atomic `ArcSwap` |
| 11 | Synchronization | Instance version tracking |
| 12 | Reconciliation | Recover missed updates |
| 13 | Rollback | Restore previous configuration |
| 14 | Audit integration | Trace changes |
| 15 | Staged rollout | Controlled deployment |
| 16 | Integration testing | Verify production behavior |

## 6. Acceptance Criteria

- [x] Static and dynamic configuration are separated.
- [x] Configuration domain model is defined.
- [x] Configuration snapshots are immutable.
- [x] Configuration versions are persisted.
- [x] Structural and domain validation are documented.
- [x] Runtime validation is documented.
- [x] Transactional Outbox is designed.
- [x] Gateway instances can receive updates.
- [x] `ArcSwap` provides atomic snapshot replacement.
- [x] Existing inference requests remain unaffected by swaps.
- [x] Instance synchronization is observable.
- [x] Missed notifications can be recovered.
- [x] Rollback creates a new revision.
- [x] Optimistic concurrency is enforced.
- [x] Configuration changes are audited.
- [x] Failure recovery is documented.
- [x] Zero-downtime updates are supported.
- [x] Integration and reliability tests are defined.

## 7. Related Documents

Security design: `docs/11-security/secure-configuration-management.md`.

- `docs/11-security/secure-configuration-management.md`
- `docs/08-admin-control-plane/README.md`
- `docs/08-admin-control-plane/configuration-publication.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/18-operations/runbook.md`
- `docs/12-deployment/environment-configuration.md`
- `docs/12-deployment/adr/ADR-023-07-environment-configuration.md`
- `docs/13-reliability/configuration-recovery.md`
- `docs/13-reliability/distributed-coordination.md`
- `docs/15-testing/configuration-testing.md`
