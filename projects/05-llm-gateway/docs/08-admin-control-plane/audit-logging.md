# Audit Logging

## 1. Purpose

Define the append-only audit trail for sensitive administrative operations.

## 2. Audit Record Shape

```json
{
  "event_id": "evt_001",
  "actor_id": "user_123",
  "organization_id": "org_001",
  "tenant_id": "tenant_001",
  "action": "routing_rule.updated",
  "resource_type": "routing_rule",
  "resource_id": "route_001",
  "timestamp": "2026-11-28T17:00:00Z",
  "result": "success",
  "metadata": {
    "configuration_version": 12
  }
}
```

## 3. Audited Actions

| Category | Actions |
|---|---|
| Authentication | Login, logout, failed authentication |
| Organizations and tenants | Create, update, suspend |
| Providers | Create, update, connection test |
| Credentials | Create, rotate, revoke |
| Models | Create, update, activate, deactivate |
| Routing | Create, update, activate, deactivate, publish, rollback |
| API keys | Create, rotate, revoke |
| Access control | Role creation, role assignment |
| Limits and budgets | Rate limit, quota, budget changes |
| Configuration | Publication and rollback |
| Cross-tenant | Denied cross-tenant access |

## 4. Requirements

1. Append-only audit records.
2. No secrets or API key values in audit metadata.
3. Actor and resource identification.
4. Timestamp and outcome.
5. Tenant-aware filtering.
6. Retention policies.
7. Restricted audit access.

## 5. Separation from Operational Logs

Audit records are a dedicated security trail. Operational logs are for diagnosis and may be sampled. Important audit events are never silently sampled.

Use `AuditRecord` from `docs/11-security/foundations/data-protection-and-audit.md` as the canonical structure.

## 6. API Mapping

`GET /admin/v1/audit-logs` supports:

1. Organization and tenant scope filters.
2. Actor filter.
3. Action filter.
4. Resource type and id filter.
5. Outcome filter.
6. Time range filter.
7. Cursor pagination.

## 7. Integrity

1. Audit writes use the transactional outbox where they must coordinate with a state change.
2. Audit records are immutable to application users.
3. Audit access requires `audit_logs:read`.
4. Platform administrator access to tenant audit records produces its own audit event.
5. Retention and deletion require restricted operational procedure.

## 8. Safe Metadata

Allowed metadata examples:

| Allowed | Not allowed |
|---|---|
| `configuration_version` | Secret values |
| `secret_ref_id` | Secret references to clients |
| `provider_id` | Authorization headers |
| `model_alias` | Prompt or completion text |
| `result` | Raw provider error bodies |

## 9. Testing

| Level | Requirement |
|---|---|
| Unit | Audit record construction |
| Integration | Audit persisted with state change |
| Security | Ordinary users cannot modify or delete records |
| Tenant | Cross-tenant audit filtering denied |
| Privacy | Sensitive values absent from metadata |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-11 | Append-only audit logs | Proposed |
| DEC-015-15 | Maintain security audit records | Proposed |
| DEC-018-10 | Redact telemetry by default | Proposed |

## 11. Related Documents

- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/18-operations/observability-security.md`
- `authentication-and-sessions.md`
- `rbac-and-permissions.md`
