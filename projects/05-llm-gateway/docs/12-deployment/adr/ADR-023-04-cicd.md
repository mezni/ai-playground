# ADR-023-04: CI/CD Pipeline Architecture

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-04` from the Step 23 deployment decision list.

## 3. Context

Releases must pass repeatable quality and security checks and remain auditable.

## 4. Decision

Implement an automated pipeline:

1. Pull requests run format, lint, unit, integration, contract, migration, and security checks.
2. Release builds create artifacts once.
3. Images are scanned and receive SBOMs.
4. The same digest is deployed to staging and production.
5. Staging runs smoke and acceptance tests.
6. Production requires approval.
7. Deployment credentials are least-privilege and short-lived where possible.
8. Deployment events are recorded.

## 5. Consequences

### Positive

1. Consistent release quality.
2. Reduced manual error.
3. Strong auditability.
4. Faster rollback through known digests.

### Negative

1. Pipeline maintenance required.
2. Checks can slow releases.
3. Credential and approval design must be carefully maintained.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Manual deployment | High operational risk and weak audit trail |
| Rebuild per environment | Artifacts may differ |
| No approval gate | Insufficient production control |
| Tests only after deployment | Too late to prevent bad releases |

## 7. Related Documents

- `docs/12-deployment/ci-cd-architecture.md`
- `docs/12-deployment/github-actions.md`
- `docs/12-deployment/release-management.md`
