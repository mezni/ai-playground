# ADR-022-06: Encryption and Key Management

## 1. Status

Proposed — 2026-11-29

## 2. Context

Sensitive data crosses networks, databases, backups, and administrative exports. Keys must be separated and managed.

## 3. Decision

Use managed encryption and KMS:

1. TLS for all external and sensitive internal traffic.
2. Encryption at rest for database, Redis, backups, and exports.
3. Secrets manager for provider credentials.
4. Separate data encryption keys, key-encryption keys, session signing keys, and TLS keys.
5. No keys in Git, images, logs, or API responses.
6. Documented rotation and destruction procedures.

## 4. Consequences

### Positive

1. Reduced breach impact.
2. Clear key ownership.
3. Environment separation.
4. Compliance support.

### Negative

1. KMS dependency.
2. Key rotation complexity.
3. More operational configuration.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Single shared key | Broad blast radius |
| Application-managed encryption only | Poor key protection |
| TLS termination without internal protection | Internal traffic remains exposed |

## 6. Security Trade-offs

Managed KMS introduces availability and permission dependencies but greatly reduces key-handling risk.

## 7. Related Documents

- `docs/11-security/encryption-and-key-management.md`
- `docs/11-security/data-privacy-and-redaction.md`
