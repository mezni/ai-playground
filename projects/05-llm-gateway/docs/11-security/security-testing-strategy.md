# Security Testing Strategy

## 1. Purpose

Verify that security controls work and that unauthorized operations are rejected.

## 2. Test Matrix

| Category | Scenarios |
|---|---|
| Authentication | Invalid, expired, revoked, malformed API keys |
| Authorization | Missing permissions, unauthorized roles |
| Tenant isolation | Tenant A cannot read or modify Tenant B resources |
| Credential protection | Secrets never appear in responses or logs |
| Configuration | Unauthorized publication and rollback rejected |
| API security | Oversized bodies, malformed JSON, unsupported parameters |
| SSRF | Private IPs, localhost, metadata endpoints, redirects |
| Rate limiting | Key, tenant, model, global limits |
| Session security | Expiration, revocation, CSRF, cookie settings |
| Audit | Sensitive actions generate complete records |
| Infrastructure | Non-root execution and restricted network access |
| Dependencies | Vulnerability and license policy checks |

## 3. Critical Integration Test A: Cross-Tenant Isolation

```text
Given:
  API key belongs to tenant A
  Resource belongs to tenant B

When:
  Tenant A requests the resource

Then:
  Access is denied
  No tenant B data is returned
  Security event is recorded
```

## 4. Critical Integration Test B: Provider Credential Secrecy

```text
Given:
  Provider credential exists in the secrets manager

When:
  Tenant administrator requests provider details

Then:
  Credential metadata may be returned
  Secret value is never returned
  Secret value is not logged
```

## 5. Critical Integration Test C: Revoked API Key

```text
Given:
  An API key has been revoked

When:
  A client submits the revoked key

Then:
  Authentication fails
  No inference request reaches the provider
```

## 6. Critical Integration Test D: SSRF Protection

```text
Given:
  An administrator attempts to configure an internal destination

When:
  The configuration is validated

Then:
  Validation rejects the destination
  The invalid destination is not published
```

## 7. Verification Tools

| Tool | Purpose |
|---|---|
| `cargo audit` | Rust dependency advisories |
| `cargo deny` | Dependency and license policies |
| OWASP ZAP | Web application security testing |
| Trivy | Container and filesystem scanning |
| Semgrep | Static security rules |
| Burp Suite | Manual API and web testing |
| Property-based tests | Authorization and input invariants |

## 8. Penetration Testing

Include both `/v1` and `/admin/v1`, emphasizing:

1. Tenant isolation.
2. API key lifecycle.
3. Admin privilege boundaries.
4. Credential secrecy.
5. SSRF.
6. Session and CSRF behavior.

## 9. Acceptance

Security work is complete only when:

1. Unauthorized paths fail closed.
2. Secrets never leak through APIs, logs, traces, or audit metadata.
3. Cross-tenant access is impossible through tested paths.
4. Audit records are complete for sensitive actions.
5. Dependency and image gates are enforced.
6. Incident response is exercised.

## 10. Related Documents

- `threat-model.md`
- `stride-analysis.md`
- `incident-response.md`
