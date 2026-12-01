# CI/CD Architecture

## 1. Purpose

Define an automated, repeatable, auditable release pipeline.

## 2. Pipeline Flow

```mermaid
flowchart LR
    Push[Push or pull request] --> Checks[Format and lint]
    Checks --> Tests[Unit and integration tests]
    Tests --> Security[Security and dependency scans]
    Security --> Build[Build release artifacts]
    Build --> Images[Build container images]
    Images --> Scan[Image scan and SBOM]
    Scan --> Publish[Publish immutable artifact]
    Publish --> Staging[Deploy to staging]
    Staging --> Smoke[Smoke and acceptance tests]
    Smoke --> Approval{Approved}
    Approval -- No --> Stop[Stop release]
    Approval -- Yes --> Prod[Production deployment]
    Prod --> Verify[Post-deployment verification]
```

## 3. Pull Request Checks

1. `cargo fmt --all -- --check`
2. `cargo clippy --workspace --all-targets -- -D warnings`
3. `cargo test --workspace`
4. `cargo audit`
5. `cargo deny check`
6. Frontend linting and tests.
7. API contract tests.
8. Migration validation.
9. Tenant isolation integration tests.
10. Container build verification.
11. Infrastructure format and validation.
12. Secret scanning.

## 4. Release Checks

1. Build once.
2. Publish immutable digest.
3. Generate SBOM.
4. Scan image.
5. Deploy to staging.
6. Run smoke and acceptance tests.
7. Approve production release.
8. Deploy by digest.
9. Verify deployment signals.

## 5. Scheduled Checks

Run expensive checks on a schedule or pre-release cadence:

1. Performance tests.
2. Penetration tests.
3. Dependency deep review.
4. Container base-image refresh.
5. Disaster recovery restore drills.

## 6. Credentials

1. Use short-lived deployment credentials.
2. Prefer workload identity.
3. Separate build and deploy roles.
4. Never store production credentials in repository secrets longer than necessary.
5. Audit deployment actions.

## 7. Related Documents

- `github-actions.md`
- `artifact-versioning.md`
- `release-management.md`
- `docs/11-security/supply-chain-security.md`
- `docs/15-testing/ci-testing-pipeline.md`
- `docs/15-testing/security-testing.md`
