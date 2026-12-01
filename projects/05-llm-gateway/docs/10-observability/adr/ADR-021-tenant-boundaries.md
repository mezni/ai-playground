# ADR-021-09: Enforce Tenant-Level Observability Boundaries

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-09` from the Step 21 decision list.

## 3. Context

Observability data can reveal tenant activity, usage, and cost. Tenant isolation must apply to operational data as well as business data.

## 4. Decision

Enforce tenant boundaries in the backend:

1. Every observability query resolves an allowed tenant scope.
2. Cross-tenant queries are denied by default.
3. Logs, traces, usage, and dashboards use consistent scoping.
4. Field-level redaction is applied before response serialization.
5. Access and export actions are audited.
6. Grafana permissions are not the primary security boundary.

## 5. Consequences

### Positive

1. Tenant isolation preserved.
2. Centralized authorization logic.
3. Auditable access.
4. Safer admin dashboard integration.

### Negative

1. Backend query complexity increases.
2. Tenant scope tests are mandatory.
3. Platform views need explicit permissions.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Trust frontend filters | Insufficient security |
| Direct tenant access to telemetry stores | Cannot enforce field/tenant policy |
| No tenant observability | Poor product experience |

## 7. Related Documents

- `docs/10-observability/tenant-observability.md`
- `docs/10-observability/admin-dashboard-integration.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
