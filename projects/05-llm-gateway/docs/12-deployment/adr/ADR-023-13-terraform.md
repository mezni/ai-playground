# ADR-023-13: Infrastructure as Code with Terraform

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-13` from the Step 23 deployment decision list.

## 3. Context

Infrastructure must be reproducible, reviewable, and consistent across environments.

## 4. Decision

Use Terraform:

1. Version infrastructure definitions.
2. Organize reusable modules and environment roots.
3. Keep remote state encrypted, versioned, and locked.
4. Separate state per environment.
5. Require format, validate, and plan checks.
6. Require review of production plans.
7. Keep credentials out of Terraform files and state inputs.
8. Detect and investigate drift.

## 5. Consequences

### Positive

1. Reproducible environments.
2. Reviewable infrastructure changes.
3. Reduced configuration drift.
4. Clearer disaster recovery path.

### Negative

1. Terraform and provider expertise required.
2. State management is critical.
3. Plan and apply workflows add process overhead.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Manual console changes | Not reproducible or auditable |
| Environment-specific scripts | Drift and duplication |
| Storing plaintext secrets in state inputs | Unsafe |
| No state locking | Concurrent changes can corrupt state |

## 7. Related Documents

- `docs/12-deployment/infrastructure-as-code.md`
- `docs/12-deployment/technology-stack.md`
- `docs/12-deployment/production-security.md`
