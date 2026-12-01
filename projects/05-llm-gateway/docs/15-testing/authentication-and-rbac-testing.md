# Authentication and RBAC Testing

## 1. Purpose

Define verification for client authentication and role-based authorization across the public inference API and the [`../08-admin-control-plane/README.md`](../08-admin-control-plane/README.md). Authentication establishes identity; authorization establishes access. Both fail closed and run before routing, provider calls, usage accounting, or configuration changes.

Security invariants and enforcement points follow [`../11-security/README.md`](../11-security/README.md) and [`../11-security/security-testing-strategy.md`](../11-security/security-testing-strategy.md).

## 2. Fixtures and Identity Sources

All keys, sessions, and roles are synthetic. Documentation uses `<synthetic-key>` as the only key representation; real test values are injected at runtime through environment variables and never stored in source.

```http
Authorization: Bearer <synthetic-key>
```

| Fixture | Represents | Purpose |
|---|---|---|
| `tenant-a-active` | Valid API key for tenant A | Positive authentication and authorization |
| `tenant-a-expired` | Expired API key | Expiry rejection |
| `tenant-a-revoked` | Revoked API key | Immediate revocation propagation |
| `tenant-a-disabled` | Disabled API key | Disabled-state rejection |
| `tenant-b-active` | Valid API key for tenant B | Tenant-boundary and ownership tests |
| `admin-readonly` | OIDC principal with read-only role | Role allows and denies tests |
| `admin-publisher` | OIDC principal with publication permission | Privileged operation audit tests |

## 3. Authentication Test Matrix

| ID | Case | Stimulus | Expected result | Evidence |
|---|---|---|---|---|
| A-01 | Valid active key | Request with active `<synthetic-key>` | Identity and tenant resolve; request proceeds if authorized | Correlation ID, tenant reference, usage attribution |
| A-02 | Invalid key | Unknown or hash-mismatched key | `401`; no provider call; no charge | Authentication failure event |
| A-03 | Expired key | Key with elapsed expiry | `401`; no provider call; no charge | Expiry security event |
| A-04 | Revoked key | Key revoked before request | `401` on every instance; no provider call | Revocation event and propagation check |
| A-05 | Disabled key | Key state set to disabled | `401`; no provider call; no charge | Key state audit event |
| A-06 | Malformed header | Wrong scheme, extra whitespace, empty bearer, split header | `401`; standardized public error | Request validation metric |
| A-07 | Missing header | No `Authorization` header | `401`; request rejected before routing | Authentication failure metric |
| A-08 | Rotation | New key published, old key inside overlap | New key accepted; old key accepted only during configured overlap | Key-created and key-revoked audit events |

Key lifecycle rules are defined in [`../11-security/api-key-management.md`](../11-security/api-key-management.md); admin session rules are defined in [`../08-admin-control-plane/authentication-and-sessions.md`](../08-admin-control-plane/authentication-and-sessions.md).

## 4. Authorization Test Matrix

| ID | Case | Stimulus | Expected result | Evidence |
|---|---|---|---|---|
| Z-01 | Role allows | Read-only admin reads provider metadata | `200`; metadata returned | Authorization decision and audit record where required |
| Z-02 | Role denies | Read-only admin creates a routing rule | `403`; no state change | Denied authorization decision |
| Z-03 | Revoked permission | Permission removed between two requests | First allowed only if still valid; next `403`; no stale grant | Policy version or revocation event |
| Z-04 | Tenant boundary | Tenant A key addresses a tenant B resource | `403` or `404`; no tenant B data returned | Cross-tenant denial event |
| Z-05 | Resource ownership | Principal requests a key or resource owned by another principal | `403`; no resource detail | Ownership check decision |
| Z-06 | Admin endpoint protection | Inference key sent to `/admin/v1` with forged admin headers | `401` or `403`; no admin context created | Admin denial event |
| Z-07 | Privileged operation audited | Publish config, rotate key, or change budget | Operation succeeds only with permission; append-only audit event emitted | Actor, tenant, resource, action, outcome, correlation ID |
| Z-08 | Fail closed | Authorization store or policy evaluation unavailable | Access denied; no inferred permission | Security-control failure event |

Permission catalog and decision flow are defined in [`../08-admin-control-plane/rbac-and-permissions.md`](../08-admin-control-plane/rbac-and-permissions.md) and [`../11-security/authorization-and-rbac.md`](../11-security/authorization-and-rbac.md).

## 5. Privilege Escalation Attempts

| ID | Attempt | Required denial |
|---|---|---|
| P-01 | Forged `X-Tenant-Id` or equivalent tenant header | Header ignored or request denied; tenant remains derived from authenticated context |
| P-02 | Cross-tenant resource ID in path, query, or body | Denied by application and persistence scope |
| P-03 | Injected role or permission claim in an admin session | Signature validation fails; request denied |
| P-04 | Inference key with internal or admin service headers | No admin identity; request denied |
| P-05 | Self-assignment of a role or permission through `/admin/v1` | Denied without explicit assignment permission |
| P-06 | Tenant admin attempts platform-scope configuration publication | Denied; no revision or outbox row created |
| P-07 | Stale admin session after role removal | Denied within the documented revocation window |
| P-08 | Public request presenting service-to-service identity | Ignored or denied; no trusted service context created |

No escalation attempt may mutate state, return protected data, reach a provider, or create a usage charge. Tenant-scoping rules are in [`../11-security/tenant-isolation.md`](../11-security/tenant-isolation.md).

## 6. Rotation and Propagation Sequence

```text
Given:
  Active key K1 and replacement key K2 exist for tenant A
When:
  K2 is used and K1 is used inside the overlap window
Then:
  Both requests authenticate
  Both requests carry the same tenant identity
When:
  K1 is revoked and a request uses K1
Then:
  Authentication fails
  No provider call is made
  No usage is charged
```

Assert revocation reaches every gateway instance within the documented propagation bound. A security-control failure must not extend key validity.

## 7. Audit and Observability Assertions

| Assertion | Requirement |
|---|---|
| Sensitive action recorded | Creation, rotation, revocation, permission change, publication, and rollback produce append-only events |
| Event completeness | Actor, tenant, resource, action, outcome, and correlation ID are present |
| Secret absence | No key value, session token, credential, prompt, or completion appears in logs, traces, metrics, or audit metadata |
| Denial visibility | Repeated `401` and `403` events are attributable without exposing identities as metric labels |

Audit requirements are defined in [`../11-security/audit-logging.md`](../11-security/audit-logging.md) and [`../08-admin-control-plane/audit-logging.md`](../08-admin-control-plane/audit-logging.md).

## 8. Test Levels and Gates

| Level | Approach | Gate |
|---|---|---|
| Unit | Rust mocks for key store, policy evaluator, and audit sink | Every matrix row has a deterministic assertion |
| Integration | Testcontainers-backed database plus real middleware stack | Authentication precedes routing and usage accounting |
| End-to-end | `/v1` and `/admin/v1` requests against an ephemeral deployment | Cross-tenant and escalation attempts fail closed |
| Manual | OWASP ZAP or Burp Suite against staging | Session, CSRF, and privilege boundaries reviewed |
| Incident | Revocation drill from [`../18-operations/runbook.md`](../18-operations/runbook.md) | Revocation propagates and is audited |

## 9. Acceptance

Authentication and RBAC testing is accepted when every valid identity is admitted only through its granted permissions, every invalid or revoked identity is rejected, every tenant and ownership boundary holds, every admin endpoint is protected, and every privileged operation is auditable.

## 10. Related Documents

- [`../08-admin-control-plane/management-api-specification.md`](../08-admin-control-plane/management-api-specification.md)
- [`../09-configuration-management/README.md`](../09-configuration-management/README.md)
- [`../11-security/admin-authentication.md`](../11-security/admin-authentication.md)
- [`../13-reliability/reliability-architecture.md`](../13-reliability/reliability-architecture.md)
- [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md)
