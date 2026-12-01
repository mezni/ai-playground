# Authentication Architecture

## 1. Purpose

Define how client, administrator, and service identities are authenticated.

Authentication answers “who or what is calling?” It does not answer “what may it do?”.

## 2. Identity Classes

| Identity | Mechanism | Primary route |
|---|---|---|
| Customer application | Gateway API key | `/v1` |
| Administrator | OIDC session | `/admin/v1` |
| Internal service | Workload identity or mTLS | Internal APIs |
| Gateway workload | Workload identity | Secrets manager, data stores |

## 3. Inference Authentication Flow

```text
Authorization: Bearer <gateway-api-key>
      |
      v
Parse and validate key format
      |
      v
Look up non-secret identifier/prefix
      |
      v
Constant-time hash comparison
      |
      v
Check status and expiration
      |
      v
Load tenant and permissions
      |
      v
Build RequestContext
```

## 4. Trusted Request Context

```rust
pub struct RequestContext {
    pub request_id: RequestId,
    pub tenant_id: TenantId,
    pub api_key_id: ApiKeyId,
    pub permissions: Vec<Permission>,
}
```

The context is constructed by authentication middleware. It is never deserialized from arbitrary client JSON.

## 5. Admin Authentication Flow

```text
Browser -> Identity Provider -> Callback -> Server session -> Admin API
```

1. Use OIDC.
2. Delegate passwords and MFA to the identity provider.
3. Store short-lived tokens server-side or use server-managed sessions.
4. Use `HttpOnly`, `Secure`, `SameSite` cookies.
5. Do not place long-lived access tokens in local storage.

## 6. Service-to-Service Authentication

1. Prefer cloud workload identity.
2. Use Kubernetes service-account identity integration where available.
3. Use mTLS where justified by deployment topology.
4. Avoid shared permanent secrets in source code or images.

## 7. Failure Behavior

| Failure | Result |
|---|---|
| Missing credentials | `401` or `403` per route policy |
| Malformed credentials | Authentication failure |
| Revoked key | Authentication failure |
| Expired key | Authentication failure |
| Identity provider unavailable | Admin authentication fails closed |
| Secrets manager unavailable | Provider call fails closed |

## 8. Separation Rules

1. API keys cannot call `/admin/v1`.
2. Admin sessions do not authorize inference billing to another tenant by default.
3. Service identities require explicit permissions for every operation.
4. Authentication errors do not reveal tenant existence.

## 9. Related Documents

- `api-key-management.md`
- `admin-authentication.md`
- `authorization-and-rbac.md`
- `docs/08-admin-control-plane/authentication-and-sessions.md`
