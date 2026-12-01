# ADR-023-11: High Availability and Disaster Recovery

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-11` from the Step 23 deployment decision list.

## 3. Context

Production service must survive component, replica, and infrastructure failures without unsafe degradation.

## 4. Decision

Implement layered availability:

1. Multiple gateway and Admin API replicas.
2. Workload spread across availability zones.
3. Managed PostgreSQL and Redis HA.
4. PodDisruptionBudgets and topology spread.
5. Explicit safe-degradation policy per dependency.
6. Documented RPO and RTO targets.
7. Tested recovery procedures for major failure scenarios.

Illustrative RPO/RTO values are proposed as a starting point and require business validation.

## 5. Consequences

### Positive

1. Better failure tolerance.
2. Clearer incident behavior.
3. Reduced single points of failure.
4. Defined recovery expectations.

### Negative

1. Higher infrastructure cost.
2. More operational procedures.
3. Some failure modes require product policy decisions.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Single replica | No failure tolerance |
| Single availability zone | Large failure blast radius |
| Degrade every dependency equally | Unsafe for auth, usage, and audit |
| No documented RPO/RTO | Recovery expectations remain ambiguous |

## 7. Related Documents

- `docs/12-deployment/high-availability.md`
- `docs/12-deployment/disaster-recovery.md`
- `docs/12-deployment/backup-and-restore.md`
