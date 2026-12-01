# ADR-020-05: Eventual Consistency Across Instances

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-07

## Context

Multiple gateway instances receive configuration notifications. Networks fail, instances disconnect, and notifications may be missed. Requiring a global atomic switch would block configuration updates on slow or unavailable instances.

## Decision

Use eventual consistency for distribution.

- Strong consistency for PostgreSQL persistence.
- At-least-once notifications.
- Atomic application within each instance.
- Explicit applied-version reporting.
- Periodic reconciliation for missed notifications.
- Synchronization status distinguishes synchronized, pending, stale, failed, and removed instances.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Global atomic switch | Blocking and operationally fragile |
| Ignore drift | Instances could run stale configuration indefinitely |
| Treat notification as state | Missed or duplicate notifications become correctness issues |

## Consequences

Positive:

- Updates proceed while instances are temporarily unavailable.
- Drift is visible and recoverable.
- Instances apply complete snapshots.

Negative:

- Instances may temporarily run different versions.
- Admin status must be interpreted carefully.
- High-risk changes may need staged rollout.

## Related

- `../configuration-consistency.md`
- `../configuration-synchronization.md`
- `ADR-020-staged-rollout.md`
