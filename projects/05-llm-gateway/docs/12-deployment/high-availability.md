# High Availability

## 1. Purpose

Define availability strategies for each critical component.

## 2. Component Strategies

| Component | Availability strategy |
|---|---|
| Gateway API | Multiple replicas across failure domains |
| Admin API | Multiple replicas |
| Admin Web | CDN or redundant static hosting |
| PostgreSQL | Managed HA, backups, point-in-time recovery |
| Redis | Managed replication and persistence as needed |
| Secrets manager | Managed HA and recovery procedures |
| Message broker | Replication and durable delivery |
| Observability | Independent telemetry infrastructure |

## 3. Failure Behavior

| Failure | Expected behavior |
|---|---|
| One gateway pod fails | Traffic routes to healthy replicas |
| One availability zone fails | Remaining zones serve within capacity |
| Redis unavailable | Apply designed degraded-mode policy |
| PostgreSQL unavailable | Reject durable-state operations safely |
| Provider unavailable | Retry and fallback within policy |
| Observability unavailable | Inference continues with bounded buffering |
| Secrets manager unavailable | Do not invent or expose credentials |
| Config distribution unavailable | Use last valid snapshot within freshness policy |

## 4. Safe Degradation

The system distinguishes failures that can safely degrade from failures that must stop processing.

Examples:

1. Telemetry failure can degrade.
2. Authentication failure cannot degrade.
3. Rate-limit coordination may degrade only under bounded policy.
4. Durable usage writes cannot be silently dropped.

## 5. Failure-Domain Design

1. Multiple replicas.
2. Anti-affinity or topology spread.
3. PodDisruptionBudgets.
4. Managed database HA.
5. Independent observability.

## 6. Validation

1. Pod failure test.
2. Zone failure simulation where available.
3. Dependency outage tests.
4. Capacity test during degraded state.
5. Restore test.

## 7. Related Documents

- `disaster-recovery.md`
- `backup-and-restore.md`
- `horizontal-scaling.md`
