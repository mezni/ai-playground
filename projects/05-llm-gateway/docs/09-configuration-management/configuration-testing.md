# Configuration Testing

## 1. Purpose

Define the test strategy for configuration management, including critical reliability and concurrency scenarios.

## 2. Test Matrix

| Type | Example |
|---|---|
| Unit | Reject invalid configuration |
| Unit | Reject stale versions |
| Unit | Validate rollback |
| Integration | Save revision and outbox atomically |
| Integration | Publish event to broker |
| Integration | Fetch snapshot from PostgreSQL |
| Integration | Apply new runtime snapshot |
| Concurrency | Simultaneous administrator updates |
| Reliability | Redis unavailable |
| Reliability | Duplicate event delivery |
| Reliability | Missed notification recovery |
| Performance | Snapshot replacement under load |
| Security | Cross-tenant configuration access |
| Security | Unauthorized publication |

## 3. Important Scenarios

1. Gateway continues processing requests while configuration changes.
2. A failed snapshot preparation preserves the old snapshot.
3. A gateway that misses an event eventually synchronizes.
4. Duplicate events do not cause repeated application.
5. An older configuration version is never applied.
6. Concurrent updates do not silently overwrite one another.
7. Rollback creates a new immutable version.
8. A failed publication does not falsely report synchronization success.

## 4. Unit Tests

| Area | Cases |
|---|---|
| Structural validation | Missing fields, invalid types, nonpositive timeout |
| Domain validation | Missing model, disabled fallback, cross-tenant reference |
| Versioning | Next version, unique version, stale expectation |
| Rollback | New revision created, historical version unchanged |
| Checksum | Valid checksum, tampered snapshot |

## 5. Integration Tests

| Area | Cases |
|---|---|
| Persistence | Version, publication, and outbox commit in one transaction |
| Snapshot loading | Fetch by configuration id and version |
| Publisher | Pending event published and marked |
| Consumer | Notification triggers fetch and apply |
| Status | Instance state reflects applied version |

## 6. Concurrency Tests

1. Two administrators read version 5.
2. Admin A publishes version 6.
3. Admin B attempts publish with expected version 5.
4. Admin B receives `configuration_version_conflict`.
5. Only one version 6 exists.

## 7. Reliability Tests

1. Broker unavailable during publication.
2. Publisher crash before marking event published.
3. Duplicate notification delivery.
4. Missed notification recovered by reconciliation.
5. Stale instance marked and later synchronized.
6. Invalid checksum rejected.
7. Secret reference unavailable during runtime validation.

## 8. Performance Tests

1. Snapshot replacement under inference load.
2. Snapshot fetch latency.
3. Outbox backlog processing rate.
4. Reconciliation scan cost.
5. No request stalls during `ArcSwap`.

## 9. Security Tests

1. Tenant cannot read another tenant's configuration.
2. Tenant cannot publish platform configuration.
3. Missing publish permission is denied.
4. Secret values absent from snapshots, events, logs, and errors.
5. Unauthorized scope is rejected by consumers.

## 10. Acceptance Verification

| Criterion | Test evidence |
|---|---|
| Static and dynamic split | Configuration docs and startup tests |
| Immutable snapshots | Checksum and mutation tests |
| Persisted versions | Repository integration tests |
| Validation | Validation unit and integration tests |
| Outbox | Atomic commit test |
| Dynamic reload | `ArcSwap` concurrency test |
| Synchronization | Status and reconciliation tests |
| Rollback | Rollback integration test |
| Concurrency | Conflict test |
| Zero downtime | Load test during swap |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-01 | Centralized configuration management | Proposed |
| ADR-020-08 | Optimistic concurrency control | Proposed |
| ADR-020-10 | Staged configuration rollout | Proposed |

## 12. Related Documents

- `README.md`
- `configuration-validation.md`
- `configuration-synchronization.md`
- `zero-downtime-updates.md`
- `docs/08-admin-control-plane/management-api-specification.md`
