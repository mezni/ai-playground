# Trust Boundaries

## 1. Purpose

Identify boundaries where requests or data cross between components with different security assumptions.

## 2. Boundary Register

| ID | Source to destination | Required controls |
|---|---|---|
| TB-01 | Customer to Inference API | TLS, API-key authentication, request validation |
| TB-02 | Admin browser to Admin API | TLS, secure sessions, CSRF protection |
| TB-03 | API to application services | Authorization, input validation |
| TB-04 | Application to database | Service identity, least-privilege DB role |
| TB-05 | Application to Redis | Authenticated connection, network restrictions |
| TB-06 | Gateway to secrets manager | Workload identity, scoped secret access |
| TB-07 | Gateway to external provider | TLS, destination allowlist, timeouts |
| TB-08 | Gateway to telemetry systems | Redaction, access control, tenant-safe data |
| TB-09 | Deployment pipeline to production | Signed artifacts, protected deployment credentials |

## 3. TB-01: Customer to Inference API

Controls:

1. TLS only.
2. API-key authentication.
3. Body-size and token limits.
4. Strict JSON schema validation.
5. Tenant context derived from key.

## 4. TB-02: Admin Browser to Admin API

Controls:

1. OIDC session.
2. HttpOnly, Secure, SameSite cookies.
3. CSRF tokens for state-changing requests.
4. Short session lifetime.
5. Permission checks in every endpoint.

## 5. TB-03: API to Application Services

Controls:

1. Typed commands and queries.
2. Authorization before use-case execution.
3. Resource ownership validation.
4. Audit event emission.

## 6. TB-04 and TB-05: Data Stores

Controls:

1. Least-privilege roles.
2. No public database exposure.
3. TLS and authentication for Redis.
4. Tenant-scoped queries.
5. Network policies restricting access.

## 7. TB-06: Secrets Manager

Controls:

1. Workload identity.
2. References stored in database.
3. Retrieval only by authorized provider adapters.
4. Rotation auditing.

## 8. TB-07: External Provider

Controls:

1. TLS.
2. Destination allowlist.
3. Resolved-IP validation.
4. Redirect restrictions.
5. Timeouts and response-size limits.

## 9. TB-08: Telemetry

Controls:

1. Redaction before emission.
2. No prompts, completions, credentials, or headers.
3. Tenant-aware access control.
4. Separation from usage records.

## 10. TB-09: Deployment Pipeline

Controls:

1. Signed artifacts.
2. Protected CI/CD credentials.
3. Dependency and image scanning.
4. Environment separation.

## 11. Internal Traffic

Internal network traffic is not trusted by default. Where deployment topology introduces separate services, use workload identities or mTLS.

## 12. Related Documents

- `security-architecture.md`
- `network-security.md`
- `ssrf-protection.md`
- `docs/10-observability/README.md`
