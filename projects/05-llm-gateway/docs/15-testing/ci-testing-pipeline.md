# CI Testing Pipeline

## 1. Purpose

Define the automated test pipeline for pull requests, mainline builds, staging promotion, production release, and scheduled verification. Fast checks run on every change; expensive and environment-dependent checks run at later stages or on a schedule.

## 2. Pipeline Flow

```mermaid
flowchart LR
    PR[Pull request] --> Fmt[Format check]
    Fmt --> Clippy[Clippy]
    Clippy --> Unit[Unit tests]
    Unit --> App[Application tests]
    App --> Integ[Integration tests]
    Integ --> Contract[Contract tests]
    Contract --> Security[Security scans]
    Security --> Build[Container build]
    Build --> E2E[E2E tests]
    E2E --> Perf[Performance smoke]
    Perf --> Gates{Quality gates}
    Gates -- Pass --> Merge[Merge and release]
    Gates -- Fail --> Block[Block change]
```

Environment details are in [`test-environments-and-data.md`](test-environments-and-data.md), and gate criteria are in [`coverage-and-quality-metrics.md`](coverage-and-quality-metrics.md).

## 3. Commands

| Step | Command | Purpose |
|---|---|---|
| Formatting | `cargo fmt --all -- --check` | Reject unformatted Rust |
| Lint | `cargo clippy --workspace --all-targets --all-features -- -D warnings` | Treat all clippy warnings as errors |
| Tests | `cargo test --workspace` | Run workspace unit, application, integration, and contract suites |
| Advisories | `cargo audit` | Detect known Rust dependency advisories |
| Policy | `cargo deny check` | Enforce advisory, source, and license policy |
| Build | `cargo build --workspace --all-targets` | Verify all targets compile with the tested feature set |

Additional stages add SAST, secret scanning, container scanning, DAST, E2E execution, and performance smoke tests as described in [`security-testing.md`](security-testing.md).

## 4. Stage Matrix

| Stage | Trigger | Required checks | Notes |
|---|---|---|---|
| PR | Pull request update | Format, clippy, `cargo test --workspace`, `cargo build --workspace --all-targets`, `cargo audit`, `cargo deny check`, SAST, secret scan, contract tests | Fast and deterministic; no live providers, no full E2E, no soak tests |
| main | Merge to main | Full PR set plus container build and image scan, integration tests with pinned dependencies, E2E smoke | Produces the candidate artifact referenced by [`../12-deployment/artifact-versioning.md`](../12-deployment/artifact-versioning.md) |
| staging | Candidate promotion | Full E2E, DAST, performance smoke, migration validation, tenant isolation tests, privileged audit checks | Runs against isolated synthetic data in staging |
| production release | Approved release | Staging gate result, digest deployment, post-deployment smoke and telemetry verification | Does not repeat expensive suites; verifies the promoted artifact |
| scheduled | Timer | Full performance, soak, deep dependency review, penetration test scheduling, flaky-rate and metric-trend review | Owns non-functional coverage that is too expensive for PRs |

Not every expensive test runs on every PR; placement follows the pyramid recorded in [`adr/ADR-026-001-testing-pyramid.md`](adr/ADR-026-001-testing-pyramid.md) and gate rules in [`adr/ADR-026-004-quality-gates.md`](adr/ADR-026-004-quality-gates.md).

## 5. Gate Policy

1. Critical failures block merge or promotion: build, authentication, RBAC, tenant isolation, contract compatibility, migration safety, and critical security findings.
2. Non-critical warnings are tracked with an owner and expiry; advisory-only checks do not silently block releases.
3. Flaky tests are quarantined with a tracked defect and restore date, never by deleting the assertion.
4. Performance regressions compare against the recorded baseline in [`../14-performance/regression-testing.md`](../14-performance/regression-testing.md).
5. Each gate records the commands, artifact digest, and environment version for diagnosis.

## 6. Related Documents

- [`../12-deployment/ci-cd-architecture.md`](../12-deployment/ci-cd-architecture.md)
- [`../12-deployment/github-actions.md`](../12-deployment/github-actions.md)
- [`../12-deployment/adr/ADR-023-04-cicd.md`](../12-deployment/adr/ADR-023-04-cicd.md)
- [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
- [`../18-operations/runbook.md`](../18-operations/runbook.md)
- [`security-testing.md`](security-testing.md)
- [`coverage-and-quality-metrics.md`](coverage-and-quality-metrics.md)
