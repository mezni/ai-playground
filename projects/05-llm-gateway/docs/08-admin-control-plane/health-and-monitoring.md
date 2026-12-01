# Health and Monitoring

## 1. Purpose

Define the gateway and provider health information exposed through the admin control plane and the telemetry sources behind it.

## 2. Health Classifications

| Status | Meaning |
|---|---|
| `healthy` | Checks and telemetry indicate normal operation |
| `degraded` | Partial failures, elevated latency, or rate-limit pressure |
| `unavailable` | Failing or administratively disabled |
| `unknown` | Insufficient recent data |

Health status is distinct from enabled state. A provider may be enabled but unavailable, or disabled but not unhealthy.

## 3. Gateway Health

Admin views expose:

1. Instance availability.
2. Active configuration version.
3. Request processing status.
4. Database connectivity.
5. Redis connectivity.
6. Queue and outbox processing.

These views consume existing operational telemetry under `docs/18-operations/`.

## 4. Provider Health

Admin views expose:

1. Provider availability.
2. Connection failures.
3. Latency.
4. Timeout rate.
5. Rate-limit responses.
6. Circuit breaker state.

Health monitoring does not rely exclusively on manually triggered provider tests. It uses actual inference telemetry and controlled health checks.

## 5. Ownership

Provider Health is owned by Provider Management per `DEC-017-13`. Observability consumes health events and telemetry but does not own provider health state.

```text
Provider adapter telemetry
    |
    v
Provider Management -> ProviderHealthChanged
    |
    +-> Admin health view
    +-> Observability dashboards and alerts
```

## 6. API Mapping

| Operation | Endpoint |
|---|---|
| Gateway health | `GET /admin/v1/health` |
| Provider health | `GET /admin/v1/providers/health` |

The public gateway also exposes `/health/live`, `/health/ready`, and `/metrics` under `docs/04-api/api-architecture.md`.

## 7. Data Sources

| Source | Used for |
|---|---|
| `/health/live` | Instance liveness |
| `/health/ready` | Dependency readiness |
| `gateway_http_requests_total` | Request/error rates |
| `gateway_inference_duration_seconds` | Latency |
| Provider metrics | Provider latency and failures |
| Outbox metrics | Publication backlog and failures |
| Configuration version reports | Applied version drift |
| Controlled connection tests | Supplemental reachability |

## 8. Alerting Boundary

Admin health views are diagnostic. Production alerting uses `docs/18-operations/alerting-strategy.md` and `docs/18-operations/slo-sli-error-budget.md`.

1. Control-plane outages alert operators without failing inference.
2. Configuration publication failures alert immediately.
3. Provider degradation is evaluated against SLOs, not a single failed test.
4. `unknown` status is visible and explained rather than rendered as healthy.

## 9. Testing

| Level | Requirement |
|---|---|
| Unit | Status mapping and staleness rules |
| Integration | Health endpoints use tenant-safe queries |
| Operational | Dashboards match metric definitions |
| Failure injection | Dependencies can degrade independently |
| Security | `health:read` permission required |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-13 | Provider Health owned by Provider Management | Proposed |
| DEC-018-12 | SLO-oriented alerting | Proposed |
| ADR-019-01 | Separate control plane and data plane | Proposed |

## 11. Related Documents

Detailed design: `docs/10-observability/admin-dashboard-integration.md`.

- `docs/10-observability/admin-dashboard-integration.md`
- `docs/10-observability/provider-monitoring.md`
- `docs/10-observability/circuit-breaker-monitoring.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/alerting-strategy.md`
- `provider-and-model-management.md`
- `configuration-publication.md`
