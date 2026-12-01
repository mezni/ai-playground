# Data Classification

## 1. Purpose

Define data sensitivity levels and required treatment.

## 2. Classification Levels

| Classification | Examples | Required treatment |
|---|---|---|
| Public | Public model names, documentation | Normal handling |
| Internal | Service configuration, operational metrics | Authenticated internal access |
| Confidential | Tenant metadata, usage records, audit events | Access control, encryption, retention policy |
| Secret | API keys, provider credentials, signing keys | Secrets manager, restricted access, rotation |
| Sensitive customer data | Prompts, completions, personal information | Minimize collection, restrict access, redact, define retention |

## 3. Sensitive-by-Default Rule

A prompt may contain confidential business information or personal information even when the gateway does not explicitly classify it as such. Treat request content as sensitive by default.

## 4. Handling Matrix

| Data | Storage | Logs | Telemetry | API responses |
|---|---|---|---|---|
| API key secret | Not stored; hash stored | Never | Never | Once at creation |
| API key hash | Gateway database | Never | Never | Never |
| Provider credential | Secrets manager | Never | Never | Never |
| Tenant metadata | PostgreSQL | Sanitized | Tenant-safe fields | Authorized only |
| Usage record | Usage/billing store | Aggregate only | Aggregate only | Authorized only |
| Prompt | Not persisted by default | Never | Never | Returned only in provider response flow |
| Completion | Not persisted by default | Never | Never | Returned to caller |
| Audit event | Protected audit storage | Separate from app logs | Metadata only | Authorized only |

## 5. Encryption Requirements

| Classification | At rest | In transit |
|---|---|---|
| Internal | Managed encryption | TLS |
| Confidential | Managed encryption | TLS |
| Secret | Secrets manager/KMS | TLS |
| Sensitive customer data | Minimize storage; encrypt if stored | TLS |

## 6. Retention Direction

Exact retention periods remain policy decisions. Direction:

1. Secrets: until rotated/revoked.
2. Audit events: long, policy-driven.
3. Usage records: long, policy-driven.
4. Prompt/completion content: no default retention.
5. Debug telemetry: short.
6. Metrics: downsampled over time.

## 7. Related Documents

- `data-privacy-and-redaction.md`
- `encryption-and-key-management.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
