# Configuration Testing

## 1. Purpose

Define Step 20 verification for immutable versioned configuration, transactional publication, and dynamic reloading. PostgreSQL is the source of truth; Redis or a broker is a notification mechanism only. Runtime configuration is a complete, validated, immutable snapshot applied atomically with `ArcSwap`.

Canonical principles and boundaries are in [`../09-configuration-management/README.md`](../09-configuration-management/README.md), [`../09-configuration-management/configuration-snapshots.md`](../09-configuration-management/configuration-snapshots.md), and [`../08-admin-control-plane/configuration-publication.md`](../08-admin-control-plane/configuration-publication.md).

## 2. Publication Path Under Test

```mermaid
flowchart LR
    A[Validated revision] --> B[Immutable snapshot]
    B --> C[Outbox event]
    C --> D[Broker notification]
    D --> E[Gateway fetch]
    E --> F[Runtime validation]
    F -->|valid| G[Atomic ArcSwap]
    F -->|invalid| H[Retain last-known-good]
```

Every instance must apply the same complete valid snapshot version. Incremental updates, partial snapshots, and unvalidated swaps are prohibited.

## 3. Step 20 Test Matrix

| ID | Scenario | Setup and action | Expected result | Evidence |
|---|---|---|---|---|
| C-01 | Valid publish | Administrator publishes structurally and domain-valid revision 6 | Revision and outbox row commit in one transaction; instances apply version 6 | Revision, outbox row, instance status |
| C-02 | Invalid reject | Submit missing model, nonpositive timeout, or cross-tenant reference | Rejected before persistence; no new version and no outbox row | Validation error and audit record |
| C-03 | Duplicate event idempotency | Deliver the same event ID and version twice | Snapshot applied once; second delivery is a no-op | Idempotency counter and unchanged applied version |
| C-04 | Out-of-order event | Deliver version 5 after version 6 is active | Version 5 ignored; active snapshot never regresses | Stale-version rejection event |
| C-05 | Missed event reconciliation | Suppress notification for version 6 | Periodic reconciliation fetches authoritative version 6 and applies it | Reconciliation metric and status convergence |
| C-06 | Runtime snapshot validation failure | Publish structurally valid snapshot whose secret reference cannot resolve | Runtime validation fails; last-known-good snapshot remains active | Failure metric, stale status, no `ArcSwap` |
| C-07 | Rollback publishes new revision | Roll back from version 6 to content of version 5 | Creates immutable version 7; version 5 and 6 unchanged; instances converge to 7 | Version history and rollback audit event |
| C-08 | Concurrent update version conflict | Two administrators read version 5; A publishes 6; B publishes with expected 5 | B receives `configuration_version_conflict`; only one version 6 exists | Conflict error and unique version constraint |
| C-09 | Instance startup loads valid published config | Start a fresh gateway instance with version 7 published | Instance fetches and validates version 7 before readiness; serves complete snapshot | Startup logs and readiness version |

## 4. Snapshot Completeness Invariants

1. A snapshot contains providers, models, aliases, routing, limits, budgets, and policy references together; no subsystem receives a partial view.
2. Snapshot checksum and schema version are verified before application.
3. Runtime validation repeats structural and domain checks before `ArcSwap`.
4. Secret values are never embedded in snapshots, events, logs, or errors; only references are present.
5. Existing inference requests keep the snapshot they started with; new requests may use the replacement.
6. Every instance reports applied version and checksum, and drift is detected by reconciliation.
7. Failure to prepare or validate a replacement leaves the active snapshot unchanged.

See [`../09-configuration-management/configuration-validation.md`](../09-configuration-management/configuration-validation.md), [`../09-configuration-management/dynamic-reloading.md`](../09-configuration-management/dynamic-reloading.md), and [`../09-configuration-management/zero-downtime-updates.md`](../09-configuration-management/zero-downtime-updates.md).

## 5. Atomicity and Ordering Tests

| Area | Test | Required assertion |
|---|---|---|
| Persistence | Save revision, snapshot, and outbox event in one transaction | All rows commit or none commit |
| Publication | Crash after commit before broker publish | Outbox relay publishes exactly once after restart |
| Consumer | Fetch by version, validate, then swap | No fetch failure or validation failure changes the active snapshot |
| Versioning | Deliver versions 4, 7, 6, 7 in sequence | Final applied version is 7; version 6 never applied after 7 |
| Concurrency | Simultaneous publish attempts with the same expected version | One succeeds; others fail with `configuration_version_conflict` |
| Rollback | Roll back repeatedly | Each rollback creates a new immutable version; history is append-only |

Versioning rules are in [`../09-configuration-management/configuration-versioning.md`](../09-configuration-management/configuration-versioning.md); rollback rules are in [`../09-configuration-management/configuration-rollback.md`](../09-configuration-management/configuration-rollback.md).

## 6. Failure and Recovery Tests

| Fault | Injection | Expected behavior |
|---|---|---|
| Broker unavailable | Stop broker container during publish | Revision persists; outbox remains pending; instances keep last-known-good |
| Broker recovery | Restore broker after C-01 | Pending event published; reconciliation converges all instances |
| Invalid runtime snapshot | Corrupt secret reference or checksum | Snapshot rejected; last-known-good remains valid and serving |
| Stale instance | Suppress event on one instance | Instance marked stale; next reconciliation applies authoritative version |
| Unauthorized publication | Principal without publish permission | Denied before revision creation; audit event emitted |
| Cross-tenant configuration access | Tenant A requests tenant B configuration | Denied by application and persistence scope |

Recovery behavior follows [`../09-configuration-management/failure-recovery.md`](../09-configuration-management/failure-recovery.md), [`../13-reliability/configuration-recovery.md`](../13-reliability/configuration-recovery.md), and [`../18-operations/runbook.md`](../18-operations/runbook.md).

## 7. Test Levels and Gates

| Level | Requirement |
|---|---|
| Unit | Validation, checksum, next-version, stale-expectation, and rollback rules |
| Integration | Transactional outbox, publisher, consumer, snapshot loading, and instance status |
| Concurrency | Version conflict and simultaneous `ArcSwap` with inference load |
| Reliability | Duplicate, out-of-order, missed, and invalid snapshot events |
| Security | Publish authorization, tenant scoping, and absence of secret values |
| Performance | Snapshot replacement under load without request stalls |

CI gates follow the shared test matrix in [`../09-configuration-management/configuration-testing.md`](../09-configuration-management/configuration-testing.md).

## 8. Acceptance

Configuration testing is accepted when every instance starts and runs a complete valid published snapshot, invalid or stale snapshots never replace last-known-good, corrections create new immutable revisions, and all nine Step 20 matrix cases have repeatable evidence.

## 9. Related Documents

- [`../08-admin-control-plane/README.md`](../08-admin-control-plane/README.md)
- [`../09-configuration-management/configuration-publication.md`](../09-configuration-management/configuration-publication.md)
- [`../09-configuration-management/configuration-synchronization.md`](../09-configuration-management/configuration-synchronization.md)
- [`../11-security/secure-configuration-management.md`](../11-security/secure-configuration-management.md)
- [`../13-reliability/reliability-architecture.md`](../13-reliability/reliability-architecture.md)
- [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md)
