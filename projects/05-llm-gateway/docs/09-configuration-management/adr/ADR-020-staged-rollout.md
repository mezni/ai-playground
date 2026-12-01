# ADR-020: Staged Configuration Rollout

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-10

## Context

Some configuration changes affect external dependencies and can cause failures even after validation. Publishing to all instances at once increases blast radius.

## Decision

Support staged rollout for high-risk configuration changes.

- Configuration progresses through draft, validated, canary, observe, and full publication stages.
- Canary targets are explicit instance groups or deployment groups.
- Metrics are observed before full publication.
- Rollback creates a new version if canary metrics degrade.
- Redis Pub/Sub alone is not treated as rollout orchestration.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Always publish to all instances | High blast radius |
| Manual per-instance edits | Untracked and inconsistent |
| Assume broker ordering provides canary | Not supported by notification semantics |

## Consequences

Positive:

- Reduced blast radius for risky changes.
- Explicit observation gate before full rollout.
- Compatible with versioned snapshots.

Negative:

- Requires deployment group metadata.
- Requires orchestration and observation tooling.
- Rollout takes longer than immediate publication.

## Related

- `../zero-downtime-updates.md`
- `../configuration-consistency.md`
- `../configuration-testing.md`
