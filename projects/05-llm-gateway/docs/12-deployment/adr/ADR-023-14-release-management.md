# ADR-023-14: Production Release Management

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-14` from the Step 23 deployment decision list.

## 3. Context

Production releases require explicit ownership, approval boundaries, metadata, and rollback authority.

## 4. Decision

Define a release management process:

1. Assign release ownership.
2. Require approval for production releases.
3. Record release metadata including image digest, git commit, migration version, actor, and status.
4. Make release metadata visible to operators.
5. Define rollback authority.
6. Require migration and configuration compatibility checks.
7. Record all rollbacks and post-release incidents.

## 5. Consequences

### Positive

1. Clear accountability.
2. Better incident investigation.
3. Repeatable releases and rollbacks.
4. Stronger auditability.

### Negative

1. Approval overhead.
2. Ownership must be kept current.
3. Emergency release process must remain practical.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Ad hoc deployments | Weak accountability and auditability |
| No release metadata | Difficult incident diagnosis |
| No rollback authority | Slow incident response |
| Unrestricted production access | Unacceptable security risk |

## 7. Related Documents

- `docs/12-deployment/release-management.md`
- `docs/12-deployment/artifact-versioning.md`
- `docs/12-deployment/deployment-observability.md`
