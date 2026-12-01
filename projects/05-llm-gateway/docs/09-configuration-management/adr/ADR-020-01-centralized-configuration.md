# ADR-020-01: Centralized Configuration Management

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-01

## Context

Administrators need to change provider, model, routing, limit, and budget behavior without restarts or redeployments. Configuration must be validated, versioned, published, applied atomically, and recoverable across multiple gateway instances.

## Decision

Introduce a dedicated Configuration Management subsystem connecting the Step 19 Admin Management API to the inference data plane.

- PostgreSQL is the source of truth.
- Redis or a message broker provides notifications only.
- Configuration domain owns lifecycle, version, validation, publication, and rollback rules.
- Gateway instances synchronize through a Config Manager.
- Runtime behavior changes through immutable snapshots.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Direct database edits | No validation, versioning, or audit |
| Restart per configuration change | Violates zero-downtime requirement |
| Configuration files mounted into instances | Slow, inconsistent, hard to roll back |
| Admin API writing runtime memory directly | Unsafe and non-durable |

## Consequences

Positive:

- Centralized validation and governance.
- Safe dynamic reload without redeployment.
- Auditable history and rollback path.

Negative:

- New subsystem with persistence and publication complexity.
- Eventual consistency across instances.
- Requires operational monitoring of versions and drift.

## Related

- `../configuration-architecture.md`
- `../configuration-domain-model.md`
- `docs/08-admin-control-plane/configuration-publication.md`
