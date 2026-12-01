# Deployment Observability

## 1. Purpose

Connect deployment events to operational monitoring.

## 2. Signals to Monitor

1. Deployment success and failure.
2. Replica availability.
3. Restart count.
4. Startup time.
5. Readiness transition time.
6. Error rate before and after deployment.
7. Latency changes.
8. Memory and CPU changes.
9. Active streaming connections.
10. Database pool health.
11. Configuration version divergence.

## 3. Dashboard Annotations

Annotate dashboards with:

1. Release ID.
2. Image digest.
3. Git commit.
4. Deployment timestamp.
5. Deployment actor.

## 4. Deployment Events

Emit structured events for:

1. `deployment.started`.
2. `deployment.approved`.
3. `deployment.applied`.
4. `deployment.verified`.
5. `deployment.rolled_back`.
6. `migration.started`.
7. `migration.completed`.
8. `migration.failed`.

## 5. Alerting

| Alert | Condition |
|---|---|
| Readiness never reached | New replicas fail readiness |
| Restart spike | Restart count rises after release |
| Error regression | Error rate increases after deployment |
| Latency regression | p95/p99 degrades |
| Config divergence | Instances report different versions |
| Migration failure | Migration job fails |

## 6. Verification Window

Define a post-deployment verification window with explicit success criteria. Proceed with canary or full rollout only when criteria are met.

## 7. Related Documents

- `docs/10-observability/README.md`
- `docs/18-operations/runbook.md`
- `release-management.md`
