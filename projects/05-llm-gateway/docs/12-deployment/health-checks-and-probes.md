# Health Checks and Probes

## 1. Purpose

Define distinct health endpoints for deployment orchestration.

## 2. Endpoints

| Endpoint | Meaning | Used by |
|---|---|---|
| `/health/live` | Process is alive and not irrecoverably stuck | Liveness probe |
| `/health/ready` | Instance can accept traffic safely | Readiness probe |
| `/health/startup` | Startup initialization completed | Startup probe |

## 3. Liveness Rules

Liveness must not depend on every external dependency.

Do not fail liveness because of:

1. Temporary Redis outage.
2. Temporary provider outage.
3. Telemetry collector outage.
4. Transient database connection issue that does not impair the process.

Use liveness for unrecoverable internal states only.

## 4. Readiness Rules

Readiness reflects whether the instance can safely serve its intended workload.

Readiness may depend on:

1. Valid runtime configuration snapshot.
2. Required repository availability for durable operations.
3. Critical initialization completion.
4. Explicitly defined degraded-mode policy.

Avoid restart storms during shared dependency outages.

## 5. Startup Rules

Startup checks cover:

1. Configuration load.
2. Database migration compatibility check.
3. Secret reference validation.
4. Initial dependency connection where required.
5. Telemetry initialization where non-blocking.

## 6. Shutdown Interaction

When shutdown begins:

1. Fail readiness immediately.
2. Keep liveness healthy until draining completes.
3. Allow active requests to finish within the drain window.
4. Exit cleanly after bounded timeout.

## 7. Probe Tuning

| Probe | Initial guidance |
|---|---|
| Startup | Longer timeout, slower failure threshold |
| Readiness | Frequent checks, conservative failure threshold |
| Liveness | Less frequent, stricter criteria |

Tune with observed startup and load data.

## 8. Related Documents

- `kubernetes-architecture.md`
- `graceful-shutdown-and-stream-draining.md`
- `deployment-observability.md`
