# Admin Dashboard Integration

## 1. Purpose

Define how observability data appears in the Step 19 Admin Web Application.

## 2. Navigation

```text
Admin Console
├── Overview
├── Organizations & Tenants
├── Providers & Models
├── Credentials
├── Routing
├── Rate Limits & Budgets
├── Usage & Analytics
├── Health & Monitoring
│   ├── Gateway Health
│   ├── Provider Health
│   ├── Circuit Breakers
│   ├── Alerts & Incidents
│   └── Request Investigation
└── Audit Logs
```

## 3. Gateway Health Overview

Illustrative layout only:

| Panel | Content |
|---|---|
| Availability | Current and 30-day SLO |
| Request rate | Requests per minute |
| Error rate | 5xx and inference errors |
| Latency | p50/p95/p99 |
| Active streams | Current streaming requests |
| Configuration | Applied version by instance |
| Dependencies | Database, Redis, outbox, collector |

## 4. Request Investigation

Operators search by:

1. Request ID.
2. Trace ID.
3. Tenant.
4. Time range.
5. Provider.
6. Model alias.
7. Status.

Request detail timeline:

```text
[t0] HTTP request received
[t1] Authentication completed
[t2] Rate limit check passed
[t3] Model alias resolved
[t4] Provider selected
[t5] Provider request started
[t6] Provider response received
[t7] Usage recorded
[t8] HTTP response returned
```

## 5. Provider Health View

Shows:

1. Provider state.
2. Success rate.
3. Error categories.
4. Latency.
5. Circuit breaker state.
6. Recent transitions.
7. Model availability.

## 6. Usage and Cost View

Shows:

1. Token usage by tenant.
2. Usage by provider and model.
3. Estimated cost by tenant.
4. Pricing version.
5. Record completeness.
6. Export status.

## 7. Alerts and Incidents View

Shows:

1. Active alerts.
2. Severity.
3. Affected scope.
4. Acknowledgement state.
5. Linked dashboards.
6. Incident timeline.
7. Post-incident review links.

## 8. Backend Endpoints

Illustrative admin endpoints:

```text
GET /admin/v1/observability/overview
GET /admin/v1/observability/requests/{request_id}
GET /admin/v1/observability/traces/{trace_id}
GET /admin/v1/observability/providers/{provider}/health
GET /admin/v1/observability/circuit-breakers
GET /admin/v1/observability/alerts
GET /admin/v1/observability/usage
```

The Admin Web Application never queries Loki, Tempo, or Prometheus directly.

## 9. Authorization

1. Reject requests without an authenticated admin session.
2. Require explicit observability permissions.
3. Apply tenant scope in every backend query.
4. Apply field-level redaction before serialization.
5. Audit every access and export.

## 10. Performance

1. Dashboards use aggregated data where possible.
2. Request investigation is bounded by time range.
3. Query limits prevent expensive wildcard searches.
4. Placeholder values are clearly illustrative when no live telemetry is available.

## 11. Related Documents

- `tenant-observability.md`
- `alerting-and-incidents.md`
- `telemetry-data-architecture.md`
- `docs/08-admin-control-plane/health-and-monitoring.md`
- `docs/08-admin-control-plane/usage-and-analytics.md`
