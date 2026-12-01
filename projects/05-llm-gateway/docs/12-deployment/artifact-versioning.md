# Artifact Versioning

## 1. Purpose

Define immutable artifact identity and environment promotion.

## 2. Promotion Model

```text
Commit
  |
  v
Build image
  |
  v
Image digest
  |
  +--> Staging
  |
  +--> Production
```

## 3. Rules

1. Build once and promote the same artifact.
2. Deploy by immutable image digest.
3. Do not rebuild independently for staging and production.
4. Record image digest in release metadata.
5. Record git commit and build timestamp.
6. Generate SBOM for the image.
7. Sign images where supported.
8. Verify signatures before deployment.

## 4. Version Identifiers

| Identifier | Purpose |
|---|---|
| Semantic version | Human-readable release label |
| Git commit | Source identity |
| Image digest | Immutable artifact identity |
| Migration version | Database compatibility |
| Configuration compatibility | Runtime config constraints |

## 5. Rollback

1. Redeploy previous known-good digest.
2. Verify database compatibility.
3. Verify configuration compatibility.
4. Do not assume schema rollback is safe.
5. Record rollback in release metadata.

## 6. Related Documents

- `github-actions.md`
- `database-migration-strategy.md`
- `release-management.md`
