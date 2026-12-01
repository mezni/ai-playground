# API Key Management

## 1. Objective

Define project-scoped gateway API keys used by external applications to authenticate inference requests.

API keys are machine credentials for the data plane only. They never authorize administrative operations.

## 2. Key Format

```text
gw_live_<public_id>_<secret>
```

Example:

```text
gw_live_k8f3m2_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

| Component | Purpose |
|---|---|
| `gw` | Gateway identifier |
| `live` | Production environment; `test` may be used for non-production |
| `public_id` | Identifies the stored key record; not a credential |
| `secret` | Cryptographically random credential with at least 256 bits of entropy |

The secret must be generated with a cryptographically secure random number generator. The public identifier is safe to use for lookups, logs, and cache keys, but must not be treated as proof of authentication.

## 3. Generation Use Case

```rust
pub struct CreateApiKeyCommand {
    pub project_id: ProjectId,
    pub name: String,
    pub expires_at: Option<DateTime<Utc>>,
}

pub struct GeneratedApiKey {
    pub api_key_id: ApiKeyId,
    pub plaintext_key: String,
}
```

Workflow:

1. Validate the project exists and the caller is authorized to manage it.
2. Generate a unique `public_id`.
3. Generate at least 32 random bytes for the secret.
4. Construct the complete `gw_live_<public_id>_<secret>` value.
5. Calculate the keyed cryptographic hash of the secret.
6. Persist `api_key_id`, `project_id`, `public_id`, hash, metadata, and status.
7. Return the plaintext key exactly once.
8. Emit `ApiKeyCreated` through the transactional outbox.

## 4. Hashing and Verification

Never store plaintext API keys.

Recommended approach:

1. Generate the secret with a CSPRNG.
2. Compute HMAC-SHA-256 using a server-side pepper held in a secrets manager.
3. Store only the resulting digest in `secret_hash BYTEA`.
4. Compare digests in constant time.
5. Keep the pepper outside PostgreSQL, source code, and ordinary configuration.

Conceptual port:

```rust
pub struct ApiKeyHasher {
    pepper: SecretBytes,
}

impl ApiKeyHasher {
    pub fn hash(&self, secret: &[u8]) -> ApiKeyHash;

    pub fn verify(
        &self,
        secret: &[u8],
        expected: &ApiKeyHash,
    ) -> bool;
}
```

Because API key secrets contain high-entropy random material, a keyed hash is appropriate. This differs from password storage, which requires a deliberately slow password hashing algorithm such as Argon2id.

Verification workflow:

1. Parse the credential and reject malformed prefixes.
2. Look up the record by `public_id`.
3. Compute the keyed HMAC over the presented secret.
4. Compare with the stored digest in constant time.
5. Check status and expiration.
6. Resolve project and organization ownership from persistence.
7. Build `ApiKeyPrincipal` with current runtime permissions and key-level restrictions.

## 5. Lifecycle

| State | Meaning |
|---|---|
| `Created` | Key generated and hash stored; plaintext displayed once |
| `Active` | Key can authenticate inference requests |
| `Rotated` | New key coexists with the old key during a controlled transition |
| `Revoked` | Key is immediately invalid after revocation propagation |
| `Expired` | Key cannot authenticate after `expires_at` |

Rotation procedure:

1. Create the replacement key.
2. Deploy the new credential to the client.
3. Confirm traffic moved to the new key.
4. Revoke the old key.
5. Emit `ApiKeyRotated` and `ApiKeyRevoked`.

## 6. Persistence Model

The canonical namespace from `../17-data-architecture/database-schema.md` is `security`. This table corresponds to the design brief's `api_keys` table.

```sql
CREATE TABLE security.api_keys (
    id UUID PRIMARY KEY,
    project_id UUID NOT NULL REFERENCES projects(id),
    public_id VARCHAR(32) NOT NULL UNIQUE,
    secret_hash BYTEA NOT NULL,
    name VARCHAR(120) NOT NULL,
    status VARCHAR(20) NOT NULL,
    expires_at TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT api_keys_status_valid
        CHECK (status IN ('active', 'rotated', 'revoked', 'expired'))
);

CREATE INDEX idx_api_keys_project
    ON security.api_keys(project_id);

CREATE INDEX idx_api_keys_public_id
    ON security.api_keys(public_id);
```

Additional requirements:

1. `secret_hash` must never appear in API responses, logs, traces, metrics, or audit payloads.
2. Reads return metadata only: `id`, `project_id`, `public_id`, `name`, `status`, timestamps.
3. Key-level permissions and restrictions are stored in separate policy tables.
4. Revoked and expired keys must fail authentication with the same external error as invalid keys.

## 7. Runtime Restrictions

A project API key supports restrictions that are key-level or project-level policies, not administrative RBAC roles:

| Restriction | Enforcement point |
|---|---|
| Allowed models | Model policy use case |
| Allowed inference endpoints | Route policy use case |
| Expiration | Authentication service |
| Rate limits | Rate-limit service using authenticated project context |
| Usage limits | Quota service |
| Network/IP restrictions | Edge or middleware policy |

A `RuntimePermission` may include:

| Permission | Description |
|---|---|
| `inference.execute` | Execute inference |
| `model.list` | List available models |
| `usage.read` | Read permitted usage data |

## 8. Cache and Revocation

Suggested cache key:

```text
authz:api-key:{public_id}
```

Strategy:

1. Use a short TTL for API key validity.
2. Invalidate on `ApiKeyRevoked`, `ApiKeyRotated`, and key policy changes.
3. Fail closed when revocation state cannot be established.
4. Do not rely solely on asynchronous invalidation for immediate revocation.

See [`../implementation/authentication-authorization-roadmap.md`](../implementation/authentication-authorization-roadmap.md) for the revocation SLA milestone; the SLA itself remains an open decision.

## 9. Audit Events

Emit:

- `ApiKeyCreated`
- `ApiKeyRotated`
- `ApiKeyRevoked`
- `AuthenticationSucceeded`
- `AuthenticationFailed`

Never include the plaintext key, secret hash, authorization header, or pepper value in audit metadata.

## 10. Security Tests

| Component | Test |
|---|---|
| API key generator | Generates unique credentials |
| API key hasher | Verifies valid secrets |
| API key hasher | Rejects invalid secrets |
| Authentication service | Rejects revoked keys |
| Authentication service | Rejects expired keys |
| Cache | Stale revoked key is denied |
| Repository | Cross-project key lookup is impossible |

Automated checks must scan logs and responses for `gw_live_` secret patterns.

## 11. Related Documents

- [`authentication-architecture.md`](authentication-architecture.md)
- [`authorization-architecture.md`](authorization-architecture.md)
- [`security-audit.md`](security-audit.md)
- `../11-security/api-key-management.md`
- [`../design/decisions/ADR-029-03-api-key-security.md`](../design/decisions/ADR-029-03-api-key-security.md)
