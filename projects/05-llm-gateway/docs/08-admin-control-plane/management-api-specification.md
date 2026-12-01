# Management API Specification

## 1. Purpose

Define the REST contract for the administrative management API.

Canonical base URL: `/admin/v1`.

The earlier draft form `/api/admin/v1` is not canonical. All documented paths below are relative to `/admin/v1`.

## 2. API Principles

| Principle | Requirement |
|---|---|
| Style | REST over HTTPS with JSON request and response bodies |
| Authentication | Administrator session through OIDC BFF |
| Authorization | Permission-based RBAC with deny-by-default |
| Scoping | Organization and tenant scope required where applicable |
| Versioning | `/admin/v1`; additive compatible fields within `v1`; breaking changes in `/admin/v2` |
| Validation | Serde + validator on all inputs |
| Errors | Reuse `docs/04-api/error-responses.md` codes and envelope |
| Audit | Every sensitive write emits an audit event |
| Documentation | OpenAPI generated from Axum route definitions |
| Secrets | Never return stored secret values |

## 3. Common List Parameters

All list endpoints support pagination, filtering, and sorting unless stated otherwise.

| Parameter | Example | Meaning |
|---|---|---|
| `limit` | `50` | Page size within configured maximum |
| `cursor` | `eyJpZCI6ImV4YW1wbGUiLCJpZCI6MX0` | Opaque continuation cursor |
| `sort` | `created_at:desc` | Sort field and direction |
| `filter[status]` | `active` | Field filter |
| `organization_id` | `org_001` | Organization scope |
| `tenant_id` | `tenant_001` | Tenant scope |

List response shape:

```json
{
  "data": [],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

## 4. Organizations and Tenants

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/organizations` | List organizations |
| `POST` | `/organizations` | Create organization |
| `GET` | `/organizations/{id}` | Get organization |
| `PATCH` | `/organizations/{id}` | Update organization |
| `POST` | `/organizations/{id}/suspend` | Suspend organization |
| `GET` | `/tenants` | List tenants |
| `POST` | `/tenants` | Create tenant |
| `GET` | `/tenants/{id}` | Get tenant |
| `PATCH` | `/tenants/{id}` | Update tenant |

## 5. Providers and Models

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/providers` | List providers |
| `POST` | `/providers` | Register provider |
| `PATCH` | `/providers/{id}` | Update provider |
| `POST` | `/providers/{id}/test` | Test connection |
| `GET` | `/models` | List models |
| `POST` | `/models` | Register model |
| `PATCH` | `/models/{id}` | Update model |
| `POST` | `/models/{id}/activate` | Activate model |
| `POST` | `/models/{id}/deactivate` | Deactivate model |

## 6. Credentials

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/credentials` | List credential metadata |
| `POST` | `/credentials` | Create credential |
| `POST` | `/credentials/{id}/rotate` | Rotate credential |
| `POST` | `/credentials/{id}/revoke` | Revoke credential |
| `POST` | `/credentials/{id}/test` | Test credential |

No credential endpoint returns a stored secret.

## 7. Routing and Aliases

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/routing-rules` | List rules |
| `POST` | `/routing-rules` | Create rule |
| `PATCH` | `/routing-rules/{id}` | Update rule |
| `POST` | `/routing-rules/{id}/activate` | Activate rule |
| `POST` | `/routing-rules/{id}/deactivate` | Deactivate rule |
| `GET` | `/model-aliases` | List aliases |
| `POST` | `/model-aliases` | Create alias |
| `PATCH` | `/model-aliases/{id}` | Update alias |

## 8. API Keys and Access Control

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api-keys` | List key metadata |
| `POST` | `/api-keys` | Generate key |
| `GET` | `/api-keys/{id}` | Get key metadata |
| `POST` | `/api-keys/{id}/rotate` | Rotate key |
| `POST` | `/api-keys/{id}/revoke` | Revoke key |
| `GET` | `/roles` | List roles |
| `POST` | `/roles` | Create role |
| `GET` | `/permissions` | List permissions |
| `PUT` | `/members/{id}/roles` | Assign roles |

Generated key material is returned only in the create response and is never stored in plaintext.

## 9. Limits, Quotas, and Budgets

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/rate-limits` | List limits |
| `POST` | `/rate-limits` | Create limit |
| `PATCH` | `/rate-limits/{id}` | Update limit |
| `GET` | `/quotas` | List quotas |
| `POST` | `/quotas` | Create quota |
| `GET` | `/budgets` | List budgets |
| `POST` | `/budgets` | Create budget |
| `PATCH` | `/budgets/{id}` | Update budget |

## 10. Analytics and Monitoring

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/analytics/overview` | Dashboard metrics |
| `GET` | `/analytics/usage` | Token usage |
| `GET` | `/analytics/costs` | Cost analysis |
| `GET` | `/analytics/requests` | Request statistics |
| `GET` | `/health` | Gateway health |
| `GET` | `/providers/health` | Provider health |
| `GET` | `/audit-logs` | Audit history |

## 11. Endpoint Conventions

1. Action endpoints use `POST` with a verb suffix such as `/activate`, `/revoke`, or `/rotate`.
2. State-changing requests may require an `Idempotency-Key` header.
3. Resource identifiers are opaque strings; clients must not construct them from names.
4. Tenant-owned resources require `tenant_id` scope in the request context.
5. Cross-tenant operations require an explicit platform permission and produce an audit event.
6. `GET` endpoints never return secret values or privileged tokens.
7. Write responses include the new aggregate version when the resource is versioned.

## 12. Management API versus Inference API

| Concern | Inference API | Management API |
|---|---|---|
| Base URL | `/v1` | `/admin/v1` |
| Credential | Client API key | Administrator session |
| Latency target | Low and predictable | Management-oriented |
| Writes | None to control-plane configuration | Configuration mutations |
| Failure impact | Interrupt inference | Interrupt administration only |
| Secret exposure | Never | Metadata only |

## 13. Contract Testing

1. OpenAPI is generated from route and DTO definitions.
2. Contract tests verify every documented endpoint, method, and error response.
3. Authorization tests verify inference credentials cannot call `/admin/v1`.
4. Tenant tests verify cross-tenant reads and writes are denied.
5. Secret tests verify no response body contains credential values.

## 14. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-04 | REST management API | Proposed |
| DEC-016-15 | Keep administrative APIs separate from inference APIs | Proposed |

## 15. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/error-responses.md`
- `docs/04-api/api-contract-testing.md`
- `rbac-and-permissions.md`
- `configuration-publication.md`
