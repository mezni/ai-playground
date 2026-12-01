# Tenant-Level Observability

## 1. Purpose

Define observability access boundaries for platform operators, organizations, and tenants.

## 2. Scopes

| Scope | Visibility |
|---|---|
| Platform | All gateway telemetry |
| Organization | Tenants within the organization |
| Tenant | Own tenant only |
| User | Own request metadata where policy allows |

## 3. Access Rules

1. Backend enforces tenant authorization on every query.
2. Grafana data source permissions alone are not the security boundary.
3. Logs, traces, metrics, and usage data use consistent tenant scoping.
4. Cross-tenant searches are denied by default.
5. Platform-only fields are hidden from tenant views.

## 4. Telemetry Fields by Scope

| Field | Tenant view | Platform view |
|---|---|---|
| `request_id` | Allowed for own requests | Allowed |
| `trace_id` | Allowed for own requests | Allowed |
| `tenant_id` | Own tenant only | All |
| Provider | Allowed | Allowed |
| Model alias | Allowed | Allowed |
| Token usage | Allowed | Allowed |
| Cost | Allowed where authorized | Allowed |
| Prompt/completion | Hidden by default | Hidden by default |
| Provider credentials | Never | Never |
| Internal secret references | Never | Allowed only to authorized admins |

## 5. Dashboards

Tenant dashboards provide:

1. Request volume.
2. Error rate.
3. Token usage.
4. Cost.
5. Model and provider distribution.
6. Latency.
7. Rate-limit events.
8. Recent request metadata.

Platform dashboards provide global health, provider health, breaker state, and infrastructure health.

## 6. Query Enforcement

```text
Admin request
    -> Authenticate admin session
    -> Authorize permission
    -> Resolve allowed tenant scope
    -> Build telemetry query with tenant filter
    -> Apply field-level redaction
    -> Return response
```

## 7. Audit

Record admin actions:

1. Telemetry search performed.
2. Request detail viewed.
3. Usage report exported.
4. Tenant scope changed.
5. Alert silenced.

Audit events are append-only and are not sampled.

## 8. Aggregation Safety

1. Tenant dashboards query raw usage records through authorized APIs.
2. Prometheus labels do not carry unrestricted tenant IDs.
3. Platform aggregate dashboards do not expose tenant identities unless authorized.
4. Derived tenant metrics use analytical storage with access controls.

## 9. Testing

| Level | Requirement |
|---|---|
| Authorization | Cross-tenant query denied |
| Data | Tenant filter always applied |
| Redaction | Sensitive fields hidden |
| Audit | Access events recorded |
| UI | Tenant selector cannot escape allowed scope |

## 10. Related Documents

- `admin-dashboard-integration.md`
- `telemetry-data-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
