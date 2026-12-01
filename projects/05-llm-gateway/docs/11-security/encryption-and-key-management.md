# Encryption and Key Management

## 1. Purpose

Define transport encryption, storage encryption, and key separation.

## 2. Protection Matrix

| Data | Protection |
|---|---|
| Client to gateway | HTTPS/TLS |
| Admin to management API | HTTPS/TLS |
| Service-to-service | TLS or mTLS where required |
| Database | Encryption at rest |
| Redis | TLS and authentication |
| Provider credentials | Dedicated secrets manager |
| Backups | Encrypted and access-controlled |
| Audit exports | Encrypted and controlled |

## 3. Key Management Service

Use a managed KMS or equivalent.

Separate:

1. Data encryption keys.
2. Key-encryption keys.
3. API key hashing material if HMAC is selected.
4. Session signing keys.
5. TLS private keys.

Do not reuse one key for unrelated purposes.

## 4. Key Lifecycle

| Stage | Requirement |
|---|---|
| Generation | Secure random generation in KMS/HSM where available |
| Storage | KMS or secrets manager only |
| Access | Least-privilege workload identity |
| Rotation | Defined procedure and audit |
| Revocation | Immediate where supported |
| Destruction | Policy-driven and recorded |

## 5. API Key Hashing

Generated API keys have high entropy, so a strong cryptographic hash is appropriate.

1. SHA-256 hashing is acceptable for high-entropy gateway keys.
2. HMAC with a separately managed key adds protection.
3. Password hashing is different: use Argon2id.
4. Use constant-time comparison.

## 6. TLS Requirements

1. TLS 1.2 or newer; TLS 1.3 preferred.
2. Strong cipher suites.
3. Certificate validation enabled.
4. No disabled verification.
5. HSTS where appropriate.
6. Internal service TLS where topology requires it.

## 7. Backup Security

1. Encrypted backups.
2. Restricted restore permissions.
3. Periodic restore testing.
4. Separate backup credentials.
5. No secrets in application-level dumps.

## 8. Prohibitions

1. No keys in Git.
2. No keys in container images.
3. No keys in logs.
4. No keys in API responses.
5. No single key across environments.

## 9. Related Documents

- `secrets-management.md`
- `api-key-management.md`
- `docs/11-security/foundations/secrets-management.md`
