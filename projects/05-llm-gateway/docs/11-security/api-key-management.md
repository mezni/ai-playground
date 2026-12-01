# API Key Management

## 1. Purpose

Define gateway-issued API keys for machine-to-machine inference authentication.

## 2. Key Properties

1. Cryptographically secure random generation.
2. At least 256 bits of random secret material.
3. Separate public identifier and secret value.
4. Environment-specific prefixes such as `gw_live_` and `gw_test_`.
5. Only a keyed HMAC verifier is stored; raw secrets are never stored.
6. Associated with a tenant.
7. Explicit permissions.
8. Expiration and status.
9. Immediate revocation.

## 3. Key Record

```text
ApiKey
├── id
├── tenant_id
├── key_prefix
├── verifier
├── permissions
├── status
├── expires_at
├── last_used_at
├── created_by
└── created_at
```

## 4. Generation

```rust
use hmac::{Hmac, Mac};
use rand::{rngs::OsRng, RngCore};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

pub struct GeneratedApiKey {
    pub prefix: String,
    pub secret: String,
    pub verifier: String,
}

pub fn generate_api_key(hmac_key: &[u8]) -> GeneratedApiKey {
    let mut bytes = [0u8; 32];
    OsRng.fill_bytes(&mut bytes);

    let secret = hex::encode(bytes);
    let prefix = "gw_live".to_string();
    let full_key = format!("{prefix}_{secret}");

    let mut mac = HmacSha256::new_from_slice(hmac_key).expect("valid HMAC key");
    mac.update(full_key.as_bytes());
    let verifier = hex::encode(mac.finalize().into_bytes());

    GeneratedApiKey {
        prefix,
        secret: full_key,
        verifier,
    }
}
```

## 5. Verification

1. Validate key format.
2. Resolve record using non-secret identifier or prefix.
3. Compute the keyed HMAC-SHA-256 verifier with the KMS/HSM-held key.
4. Compare using constant-time comparison.
5. Check status and expiration.
6. Load tenant and permissions.

Use a vetted constant-time primitive such as the `subtle` crate.

## 6. One-Time Display

The complete key is displayed only at creation. Subsequent reads return metadata only:

```json
{
  "id": "key_123",
  "tenant_id": "tenant_001",
  "key_prefix": "gw_live_",
  "status": "active",
  "expires_at": null,
  "created_at": "2026-11-29T15:00:00Z"
}
```

## 7. Lifecycle

| State | Meaning |
|---|---|
| `active` | Valid for authentication |
| `expired` | Past expiration time |
| `revoked` | Explicitly disabled |
| `suspended` | Temporarily disabled |

## 8. Rotation

1. Create new key.
2. Deploy new key to client.
3. Verify usage.
4. Revoke old key.
5. Audit both operations.

## 9. Storage Schema Direction

```sql
CREATE TABLE security.api_keys (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    key_prefix TEXT NOT NULL UNIQUE,
    verifier TEXT NOT NULL,
    permissions JSONB NOT NULL,
    status TEXT NOT NULL,
    expires_at TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_keys_tenant_status
    ON security.api_keys (tenant_id, status);
```

## 10. Security Requirements

1. Never store complete keys.
2. Never log complete keys.
3. Never return complete keys after creation.
4. Use high-entropy generation.
5. Revoke immediately when needed.
6. Audit creation, rotation, and revocation.

## 11. Related Documents

- `authentication-architecture.md`
- `secrets-management.md`
- `docs/11-security/foundations/api-key-management.md`
