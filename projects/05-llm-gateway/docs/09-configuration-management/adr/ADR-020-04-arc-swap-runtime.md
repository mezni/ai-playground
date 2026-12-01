# ADR-020-04: ArcSwap Runtime Configuration

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-06

## Context

Inference requests run concurrently while configuration changes are published. A lock around configuration reads would add contention, while incremental mutation could expose partial state.

## Decision

Use immutable runtime snapshots with `ArcSwap` for atomic replacement.

- Requests load an `Arc<RuntimeConfig>` snapshot.
- New configuration is built separately.
- Validated snapshots are swapped atomically.
- In-flight requests keep their original snapshot.
- Operational state stays outside the snapshot.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| `Mutex` | Contention on every request |
| `RwLock` | Reader and writer contention |
| In-place mutation | Partial state during updates |
| Rebuild process per config | Violates zero downtime |

## Consequences

Positive:

- Consistent per-request configuration.
- Efficient reads and swaps.
- Simple rollback through prior snapshot semantics.

Negative:

- Runtime configuration must be fully immutable.
- Resource preparation must happen before swap.
- Old snapshots remain alive until requests finish.

## Related

- `../dynamic-reloading.md`
- `../configuration-snapshots.md`
- `../zero-downtime-updates.md`
