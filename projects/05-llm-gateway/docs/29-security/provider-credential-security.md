# Provider Credential Security

## 1. Objective

Protect provider secrets that grant access to external model providers.

Examples include OpenAI API keys, Anthropic API keys, and other provider access tokens. Provider credentials are more sensitive than ordinary provider metadata and must not be exposed through the ordinary Admin API.

## 2. Access Rules

| Operation | Required permission |
|---|---|
| View provider metadata | `provider.read` |
| Configure credentials | `credential.configure` |
| Rotate credentials | `credential.rotate` |
| Delete credentials | `credential.delete` |
| Reveal plaintext credentials | Not available through ordinary Admin API |

The gateway must never expose the original provider secret after creation.

## 3. Credential Architecture

```text
Admin Web
  |
  v
Admin API
  |
  v
Provider Management Application
  |
  v
Credential Encryption Port
  |
  v
KMS / Secrets Manager
  |
  v
Encrypted Credential Reference
```

Provider adapters receive credentials through controlled infrastructure interfaces, not through public inference requests.

## 4. Encryption Approach

Recommended approach:

1. Use envelope encryption.
2. KMS-managed key encryption keys protect separate data encryption keys.
3. Bind encryption context to organization and provider identity.
4. Support key rotation.
5. Store only encrypted credential references or ciphertext in PostgreSQL.
6. Mask credential metadata in API responses.

Encryption context example:

```text
organization_id
provider_id
credential_version
```

Validation of this context must fail closed; a credential encrypted for Organization A must not be decryptable for Organization B.

## 5. Application Port

```rust
#[async_trait]
pub trait CredentialEncryptionPort: Send + Sync {
    async fn encrypt(
        &self,
        plaintext: SecretBytes,
        context: CredentialContext,
    ) -> Result<EncryptedCredentialReference, CredentialError>;

    async fn decrypt(
        &self,
        reference: &EncryptedCredentialReference,
        context: CredentialContext,
    ) -> Result<SecretBytes, CredentialError>;
}
```

The domain and application layers depend on the port only. KMS and secrets-manager clients live in infrastructure.

## 6. API Response Rules

Allowed metadata:

```json
{
  "provider_id": "provider-123",
  "credential_status": "active",
  "masked_hint": "sk-***xyz",
  "rotated_at": "2026-11-29T12:00:00Z"
}
```

Prohibited:

1. Plaintext secrets.
2. Decrypted values in error messages.
3. Encryption keys.
4. KMS key material.
5. Secrets in logs, traces, metrics, or audit payloads.

## 7. Failure Behavior

| Failure | Behavior |
|---|---|
| KMS unavailable | Do not access encrypted credentials |
| Authorization unavailable | Do not configure or rotate |
| Tenant context mismatch | Fail closed |
| Decryption error | Fail closed and emit security event |

## 8. Audit Events

Emit:

- `ProviderCredentialConfigured`
- `ProviderCredentialRotated`
- `ProviderCredentialDeleted`
- `PermissionDenied` when reveal or access is attempted

Audit records include references and outcomes only, never secret material.

## 9. Related Documents

- [`authorization-architecture.md`](authorization-architecture.md)
- [`security-audit.md`](security-audit.md)
- [`production-security.md`](production-security.md)
- `../11-security/provider-credential-security.md`
- `../17-data-architecture/database-schema.md`
