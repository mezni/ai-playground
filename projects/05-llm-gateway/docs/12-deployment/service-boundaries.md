# Service Boundaries

## 1. Purpose

Define deployment boundaries and why Gateway API and Admin API are separate units.

## 2. Deployment Units

| Unit | Responsibility | Scaling characteristic |
|---|---|---|
| Gateway API | Inference, routing, streaming | Traffic and concurrency |
| Admin API | Management operations | Administrative volume |
| Admin Web | User interface | Static/web traffic |
| Migration job | Schema updates | One controlled execution |
| Outbox worker | Event publication | Event backlog |
| Observability collector | Telemetry | Telemetry throughput |

## 3. Gateway API vs Admin API

| Characteristic | Gateway API | Admin API |
|---|---|---|
| Traffic | High volume | Low to moderate |
| Latency | Critical | Less critical |
| Connections | Long-lived streams | Mostly short-lived |
| Authentication | Customer API keys | OIDC sessions |
| Scaling | High concurrency | Administrative workload |
| Availability | Customer-critical | Operational management |

## 4. Shared Code Boundary

Separate deployment does not require separate business logic.

```text
crates/domain
crates/application
crates/infrastructure
crates/gateway-api
crates/admin-api
crates/shared
```

Both binaries may share domain and application crates while exposing different presentation adapters and policies.

## 5. Policy Boundary

1. `/v1` never inherits `/admin/v1` permissions.
2. Admin routes require OIDC session, RBAC, and tenant scope checks.
3. Gateway routes require API key authentication and tenant resolution.
4. Jobs use dedicated service identities.

## 6. Data Ownership

| Data | Owner |
|---|---|
| API key metadata | Admin API writes, Gateway API reads |
| Configuration | Admin API writes, Gateway API consumes snapshots |
| Usage records | Gateway API writes, Admin API reads |
| Audit records | Both may emit, only authorized roles read |
| Provider credentials | Admin API metadata, Gateway adapter retrieval |

## 7. Related Documents

- `docs/08-admin-control-plane/admin-architecture.md`
- `docs/11-security/security-architecture.md`
- `production-deployment-architecture.md`
