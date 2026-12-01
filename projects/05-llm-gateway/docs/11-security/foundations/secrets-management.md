# Secrets Management

## 1. Purpose

Define how `llm-gateway` stores, retrieves, protects, rotates, and revokes provider credentials.

This is different from client API key authentication. The gateway receives client credentials, but it also holds credentials that allow it to authenticate with external LLM providers.

```text
Client -- Gateway API key --> LLM Gateway -- Provider API key --> OpenAI
                                          -- Provider API key --> Anthropic
```

A client must never be able to retrieve gateway provider credentials.

## 2. Provider Credential Lifecycle

```text
Created
   |
   v
Encrypted
   |
   v
Active
   |
   +----> Rotation pending
   |          |
   |          v
   |        Active
   |
   +----> Revoked
```

Provider configuration references a credential identifier. It does not contain a plaintext secret.

```rust
pub struct ProviderCredentialReference {
    pub credential_id: CredentialId,
    pub provider_id: ProviderId,
}
```

The actual credential is retrieved only by a trusted infrastructure adapter when required.

## 3. Separate Configuration from Secrets

Provider configuration:

```text
Provider
├── id
├── name
├── base_url
├── status
└── credential_reference
```

Secret storage:

```text
ProviderCredential
├── credential_id
├── encrypted_value
├── encryption_key_version
├── created_at
├── rotated_at
└── status
```

The encrypted value belongs in an approved secrets system or protected credential store, not in ordinary provider configuration.

## 4. Storage Options

| Option | Use case | Recommendation |
|---|---|---|
| Environment variables | Local development and deployment injection | Suitable for bootstrap secrets |
| HashiCorp Vault | Centralized secrets management | Strong option |
| AWS Secrets Manager | AWS deployments | Strong option |
| Azure Key Vault | Azure deployments | Strong option |
| Google Secret Manager | GCP deployments | Strong option |
| PostgreSQL encrypted values | Database-backed credential storage | Rejected for provider secrets |

Use a `SecretStore` port with a production implementation backed by a managed secrets manager or Vault. For local development, use environment-injected secrets.

Do not build custom cryptography or a home-grown key-management system.

## 5. SecretStore Port

```rust
#[async_trait::async_trait]
pub trait SecretStore: Send + Sync {
    async fn get_secret(
        &self,
        reference: &SecretReference,
    ) -> Result<SecretValue, SecretStoreError>;

    async fn store_secret(
        &self,
        secret: SecretValue,
    ) -> Result<SecretReference, SecretStoreError>;

    async fn delete_secret(
        &self,
        reference: &SecretReference,
    ) -> Result<(), SecretStoreError>;
}
```

The application depends on the abstraction. Infrastructure implements it using the selected secrets provider.

### Provider Adapter Resolution

A provider adapter resolves its credential only when executing a provider request (DEC-017-11):

```text
ProviderConfiguration.credential_reference
        |
        v
SecretStore::get_secret
        |
        v
Provider client
        |
        v
Provider API
```

The adapter must not place the resolved value in the `LlmProvider` contract, domain entity, `Debug` output, error message, log, event, or outbox payload. Cache resolved secrets only where an explicit policy defines the maximum lifetime and invalidation path.

See `docs/06-architecture/provider-integration-architecture.md`.

`SecretValue` is a sensitive type:

- Avoid `Debug` output containing its value.
- Avoid serialization unless strictly required.
- Avoid unnecessary cloning.
- Limit its lifetime in memory.
- Never include it in error messages or logs.

## 6. Hashing, Encryption, and Key Management

| Concept | Purpose |
|---|---|
| Hashing | Verify a secret without retrieving the original |
| Encryption | Recover protected data when needed |
| Key management | Create, protect, rotate, and revoke encryption keys |

Client API keys use verifier hashes. Provider credentials use encryption because the gateway must recover them to call the provider.

## 7. Envelope Encryption

```text
Key Management Service (KMS)
    protects the key-encryption key

Data Encryption Key (DEK)
    encrypts the provider credential

Stored credential
    ciphertext + wrapped DEK + key metadata
```

Recommended properties:

- Use a vetted authenticated encryption algorithm such as AES-256-GCM.
- Use a unique nonce for every encryption under a given key.
- Authenticate relevant metadata as additional authenticated data.
- Keep key-encryption keys outside the database.
- Restrict decryption permissions to services that need them.
- Log key operations without logging plaintext secrets.

Prefer a cloud KMS or established secrets manager over implementing this mechanism directly.

## 8. Rotation

```text
Old credential active
        |
        v
Create new credential
        |
        v
Validate new credential
        |
        v
Switch provider reference
        |
        v
Monitor provider requests
        |
        v
Revoke old credential
```

Do not revoke the old credential before confirming the replacement works, unless responding to an active compromise.

Record rotation events in the audit log using credential references, never plaintext values.

## 9. Emergency Revocation

The gateway must support:

- Immediate provider credential disablement.
- Cache invalidation.
- Audit event creation.
- Operational alerts.
- Incident investigation.

Define maximum propagation delay if provider credential references are cached.

## 10. Data Safety

- Never store provider secrets in provider configuration tables.
- Never return secrets from administrative APIs.
- Never include secrets in integration event payloads.
- Never include secrets in outbox records.
- Never log authorization headers or decrypted credentials.
- Use least-privilege workload identities for secret access.

## 11. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Secret references do not expose values |
| Unit | Sensitive type debug and display behavior |
| Integration | Resolve provider credential through the port |
| Integration | Rotation switches the active reference |
| Integration | Revocation prevents provider calls |
| Security | Secrets absent from logs, errors, events, and responses |
| Security | Least-privilege access to secret store |
| Audit | Rotation and revocation events recorded |

Use generated test credentials. Never use real provider credentials in automated tests.

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-07 | Store provider credentials outside ordinary provider configuration | Proposed |
| DEC-015-08 | Introduce a SecretStore port | Proposed |
| DEC-015-09 | Use managed key management for production encryption | Proposed |
| DEC-017-11 | Resolve provider credentials through `SecretStore` | Proposed |
| ADR-019-07 | Use PostgreSQL for transactional control-plane configuration | Proposed |
| ADR-019-08 | Use an external secrets manager for provider secrets | Proposed |

## 13. Related Documents

Detailed design: `docs/11-security/secrets-management.md` and `docs/11-security/provider-credential-security.md`.

- `docs/11-security/secrets-management.md`
- `docs/11-security/provider-credential-security.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/02-domain-discovery/anti-corruption-layers.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-testing-strategy.md`
- `docs/08-admin-control-plane/credential-management.md`
- `docs/08-admin-control-plane/adr/ADR-019-06-secrets-management.md`
