# ADR-023-05: Container Image Versioning

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-05` from the Step 23 deployment decision list.

## 3. Context

Production deployments need an immutable identity that links running software to source, build metadata, and release records.

## 4. Decision

Use semantic versions for human-readable releases and image digests for deployment identity:

1. Build once.
2. Tag with release metadata for humans.
3. Deploy by digest.
4. Promote the same digest through staging and production.
5. Record git commit, build time, SBOM, and migration compatibility.
6. Sign and verify images where supported.

## 5. Consequences

### Positive

1. Immutable deployment identity.
2. Reliable rollback target.
3. Clear provenance.
4. Reduced risk of environment drift.

### Negative

1. Digest-based deployment is less readable.
2. Release metadata must be maintained.
3. Registry retention policies need design.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Deploy `latest` | Mutable and unreproducible |
| Rebuild per environment | Artifacts can differ |
| Version only by git commit | Less usable for release communication |
| No signing | Weaker provenance |

## 7. Related Documents

- `docs/12-deployment/artifact-versioning.md`
- `docs/12-deployment/github-actions.md`
- `docs/12-deployment/release-management.md`
