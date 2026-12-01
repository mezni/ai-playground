# Disaster Recovery

## 1. Purpose

Define recovery objectives and strategies for major failures.

## 2. Objectives

| Term | Meaning |
|---|---|
| RPO | Maximum acceptable data loss measured in time |
| RTO | Maximum acceptable time to restore service |

## 3. Illustrative Initial Targets

| System | RPO | RTO |
|---|---:|---:|
| Gateway configuration | 5 minutes | 30 minutes |
| Tenant and API key metadata | 5 minutes | 30 minutes |
| Usage and cost records | 1 minute | 30 minutes |
| Audit records | 1 minute | 60 minutes |
| Observability dashboards | 24 hours | 4 hours |

These are examples, not guarantees. Final values require business validation and cost analysis.

## 4. Recovery Scenarios

1. Application image rollback.
2. Database restore to point in time.
3. Configuration rollback by publishing a new version.
4. Secret rotation after compromise.
5. Region or availability-zone failure.
6. Observability backend rebuild.

## 5. Recovery Principles

1. A backup is not proven until restoration is tested.
2. Application rollback does not imply schema rollback.
3. Provider credentials recover through the secrets manager.
4. Usage records require durable protection.
5. Audit records require restricted and tested recovery.

## 6. Decision Criteria

| Question | Required answer |
|---|---|
| What data must be restored? | Defined per system |
| Who can authorize restore? | Defined owner |
| How long may restore take? | RTO |
| How much loss is acceptable? | RPO |
| How is restore tested? | Scheduled drill |

## 7. Related Documents

- `high-availability.md`
- `backup-and-restore.md`
- `release-management.md`
