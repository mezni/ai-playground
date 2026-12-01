# Security Testing

## 1. Objective

Verify both allowed and denied operations across authentication, authorization, tenant isolation, and revocation.

Security tests must execute against real PostgreSQL and Redis where behavior depends on persistence or cache invalidation.

## 2. Unit Tests

| Component | Test |
|---|---|
| API key generator | Generates unique credentials |
| API key hasher | Correctly verifies valid secrets |
| API key hasher | Rejects invalid secrets |
| Authentication service | Rejects revoked keys |
| Authentication service | Rejects expired keys |
| Authorization service | Allows permitted operations |
| Authorization service | Rejects missing permissions |
| Membership service | Rejects suspended memberships |
| Resource policy | Rejects cross-tenant access |

## 3. Integration Tests

| Scenario | Expected |
|---|---|
| Valid project API key | 200 |
| Missing API key | 401 |
| Invalid API key | 401 |
| Revoked API key | 401 |
| Expired API key | 401 |
| Valid admin session | 200 |
| Invalid admin session | 401 |
| Admin without permission | 403 |
| User accesses another tenant's project | Denied |
| User accesses another tenant's provider | Denied |
| User tries to reveal provider secret | Denied |
| Revoked membership with stale cache | Denied within defined revocation SLA |
| API key from Project A accesses Project B | Denied |

## 4. Automated Security Tests

Include:

1. IDOR testing.
2. Broken Access Control testing.
3. Tenant isolation testing.
4. JWT algorithm-confusion testing.
5. Session fixation testing.
6. CSRF testing.
7. API key brute-force protection.
8. Replay and credential leakage testing.
9. Cache invalidation testing.
10. Concurrent key rotation and revocation testing.

Use property-based tests for authorization invariants where useful.

## 5. Critical Invariants

For every resource `R`:

```text
IF principal.organization_id != R.organization_id
THEN authorization must never succeed
```

Also verify:

```text
ApiKeyPrincipal cannot be escalated into AdminPrincipal
AdminPrincipal cannot authenticate /v1
ServicePrincipal has no implicit permissions
Inactive membership grants no permission
```

## 6. Log and Response Scanning

Automated tests must assert that no response, log line, trace span, or audit event contains:

1. `gw_live_` secrets.
2. Authorization header values.
3. Session cookie values.
4. JWT strings.
5. Provider secrets.
6. Encryption keys.

## 7. Related Documents

- [`security-audit.md`](security-audit.md)
- [`implementation roadmap`](../implementation/authentication-authorization-roadmap.md)
- `../15-testing/authentication-and-rbac-testing.md`
- `../15-testing/multi-tenant-isolation-testing.md`
- `../15-testing/security-testing.md`
- `../11-security/security-testing-strategy.md`
