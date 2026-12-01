# ADR-020: Configuration Rollback

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-09

## Context

A published configuration can cause elevated errors, latency, or cost. Operators need a safe way to restore an earlier effective configuration without rewriting history.

## Decision

Implement rollback as a new immutable configuration revision.

- Administrator selects a target prior version.
- System loads and revalidates that snapshot under current rules.
- Credential references and dependencies are rechecked.
- A new version is created and published.
- Instances apply rollback through the normal synchronization path.
- Audit event records target version and reason.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Reactivate historical row | Breaks immutability and audit |
| Delete bad version | Destroys history |
| Local manual override on instances | Untracked and inconsistent |

## Consequences

Positive:

- History remains intact.
- Rollback is auditable and observable.
- Same validation and publication path applies.

Negative:

- Old snapshots may fail current validation.
- Rollback takes the same propagation time as any version.
- Operators must understand that rollback is a new version.

## Related

- `../configuration-rollback.md`
- `../configuration-versioning.md`
- `ADR-020-02-immutable-versions.md`
