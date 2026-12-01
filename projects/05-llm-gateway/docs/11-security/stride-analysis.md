# STRIDE Analysis

## 1. Purpose

Systematically identify threats using Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, and Elevation of privilege.

## 2. STRIDE Register

| STRIDE | Threat | Example attack | Primary mitigation |
|---|---|---|---|
| Spoofing | Identity impersonation | Stolen API key impersonates tenant | High-entropy keys, hashing, revocation |
| Spoofing | Admin impersonation | Stolen admin session | OIDC, MFA, short sessions, CSRF |
| Tampering | Configuration change | Attacker changes routing rule | RBAC, validation, versioning, audit |
| Tampering | Usage manipulation | Actor edits usage record | Append-only records, restricted writes |
| Repudiation | Denied action | Admin denies deleting an API key | Immutable audit trail and actor identity |
| Information disclosure | Secret leak | Provider key in error log | Redaction and response filtering |
| Information disclosure | Tenant leak | Tenant A reads Tenant B data | Tenant scoping at every layer |
| Denial of service | Resource exhaustion | Oversized streaming requests | Body limits, concurrency limits, timeouts |
| Denial of service | Provider abuse | Retry storm | Retry budgets and backoff |
| Elevation of privilege | Scope escape | Tenant admin accesses platform settings | Scoped RBAC and object-level authorization |

## 3. Spoofing Controls

1. API keys with at least 256 bits of random material.
2. Separate public identifier and secret value.
3. Hash-only persistence.
4. OIDC for admin identity.
5. Workload identity for service-to-service calls.
6. TLS for transport identity.

## 4. Tampering Controls

1. Strict request and configuration validation.
2. Immutable configuration versions.
3. Authorization before publication.
4. Audit events for sensitive changes.
5. Restricted database write roles.

## 5. Repudiation Controls

1. Authenticated actor identity.
2. Append-only audit records.
3. Request ID and trace ID correlation.
4. Source IP and user agent capture where appropriate.
5. Optional integrity verification.

## 6. Information Disclosure Controls

1. Secret redaction.
2. Safe error mapping.
3. No raw provider body export.
4. No prompts/completions in logs, metrics, or traces by default.
5. Field-level authorization in admin responses.

## 7. Denial-of-Service Controls

1. Maximum body size.
2. Token and metadata limits.
3. Concurrency limits.
4. Stream duration limits.
5. Provider timeout budgets.
6. Per-key, per-tenant, per-model, and global rate limits.

## 8. Elevation-of-Privilege Controls

1. Explicit permissions.
2. Resource-level ownership checks.
3. Tenant and organization scope validation.
4. No authorization based solely on client-supplied tenant ID.
5. Separate admin and inference route policies.

## 9. Residual Risk Notes

| Threat | Residual risk |
|---|---|
| Prompt injection | Gateway cannot guarantee model behavior or downstream tool safety |
| Stolen valid API key | Reduced by rotation/revocation and anomaly detection, not eliminated |
| Provider compromise | Limited by segmentation and credential scoping |
| Insider with broad infrastructure access | Reduced by least privilege and audit, requires organizational controls |

## 10. Related Documents

- `threat-model.md`
- `prompt-injection-boundaries.md`
- `rate-limiting-and-abuse-prevention.md`
- `docs/11-security/foundations/threat-model.md`
