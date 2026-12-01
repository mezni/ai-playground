# ADR-023-08: Deployment Strategies

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-08` from the Step 23 deployment decision list.

## 3. Context

Different changes carry different risk. Long-lived streams, provider behavior, and tenant-specific routing require controlled rollout choices.

## 4. Decision

Use deployment strategy by risk:

1. Rolling deployment for routine compatible releases.
2. Blue-green deployment for higher-risk or operationally sensitive releases.
3. Canary deployment for behavioral changes.
4. Expand-and-contract migrations before any schema contract change.
5. Canary traffic may be weighted by tenant, API key, or request percentage.
6. Rollout proceeds only when defined verification signals are healthy.

## 5. Consequences

### Positive

1. Risk-matched release behavior.
2. Faster rollback through previous versions.
3. Better observation of behavior changes.
4. Reduced blast radius.

### Negative

1. Multiple strategies increase operational complexity.
2. Blue-green increases cost.
3. Canary requires traffic controls and careful metric interpretation.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Full replacement deployment | Unacceptable downtime |
| Always blue-green | Unnecessary cost for routine releases |
| Always canary | Excess complexity for simple changes |
| Ignore post-deployment signals | Bad releases can spread unchecked |

## 7. Related Documents

- `docs/12-deployment/deployment-strategies.md`
- `docs/12-deployment/deployment-observability.md`
- `docs/12-deployment/database-migration-strategy.md`
