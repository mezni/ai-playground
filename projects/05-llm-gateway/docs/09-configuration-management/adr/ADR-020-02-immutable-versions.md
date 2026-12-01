# ADR-020-02: Immutable Configuration Versions

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-02

## Context

Administrators may correct a published configuration. Editing historical revisions would destroy audit evidence, break rollback, and make instance version comparisons unreliable.

## Decision

Make every published configuration version immutable.

- Version numbers are monotonically increasing within a configuration scope.
- Published versions are insert-only.
- Corrections create a new version.
- Rollback creates a new version.
- Checksums protect snapshot integrity.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Update published row in place | Breaks audit and rollback |
| Mutable current-only configuration | No history or drift detection |
| Global version numbers | Contention and poor scope isolation |

## Consequences

Positive:

- Reliable audit and rollback history.
- Simple consumer ordering rules.
- Safe concurrent publication checks.

Negative:

- More storage for revisions.
- Requires cleanup and retention policy.
- Old snapshots need revalidation on rollback.

## Related

- `../configuration-versioning.md`
- `../configuration-schema.md`
- `ADR-020-rollback.md`
