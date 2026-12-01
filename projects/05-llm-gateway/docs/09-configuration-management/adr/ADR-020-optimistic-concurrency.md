# ADR-020: Optimistic Concurrency Control

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-08

## Context

Two administrators can read the same configuration version and attempt conflicting updates. Without concurrency control, the later write could silently overwrite the earlier change.

## Decision

Require an expected version for configuration updates and publications.

- Clients send `If-Match` or an equivalent expected version.
- Server compares expected and current versions in a transaction.
- Mismatch returns `409 Conflict` with `configuration_version_conflict`.
- Row lock or conditional update enforces the check.
- ETags may expose the version for HTTP representation-level concurrency.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Last write wins | Silent data loss |
| Pessimistic locks held across admin edits | Poor usability and stale locks |
| No version check | Unsafe concurrent publication |

## Consequences

Positive:

- Conflicting edits are detected.
- Clients can rebase and retry deliberately.
- Fits immutable version model.

Negative:

- Admin UI must handle conflict responses.
- Users may need to reapply changes after rebase.
- Requires careful transaction implementation.

## Related

- `../configuration-versioning.md`
- `../configuration-schema.md`
- `../configuration-testing.md`
