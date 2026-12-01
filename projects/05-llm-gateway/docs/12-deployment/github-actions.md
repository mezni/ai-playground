# GitHub Actions

## 1. Purpose

Provide an example backend CI workflow and production hardening guidance.

## 2. Backend CI Workflow

```yaml
name: Rust CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install Rust
        uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy
      - name: Check formatting
        run: cargo fmt --all -- --check
      - name: Clippy
        run: cargo clippy --workspace --all-targets -- -D warnings
      - name: Test
        run: cargo test --workspace
      - name: Build
        run: cargo build --workspace --release
```

## 3. Additional Jobs

Separate jobs should cover:

1. Frontend build and tests.
2. API contract tests.
3. Database migration validation.
4. `cargo audit` and `cargo deny check`.
5. Secret scanning.
6. Container build and scan.
7. Terraform format, validate, and plan.
8. SBOM generation.

## 4. Production Hardening

1. Pin third-party actions to reviewed commit SHAs.
2. Use least-privilege `GITHUB_TOKEN` permissions.
3. Use environment protection rules.
4. Require review for production deployment.
5. Use short-lived cloud credentials through workload identity.
6. Protect deployment secrets.
7. Record deployment actor and commit.

## 5. Artifact Flow

1. CI builds once.
2. Artifact digest is recorded.
3. Release job deploys the digest.
4. Staging and production use the same digest.

## 6. Related Documents

- `ci-cd-architecture.md`
- `artifact-versioning.md`
- `release-management.md`
