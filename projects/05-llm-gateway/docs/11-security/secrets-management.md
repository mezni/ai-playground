# Secrets Management

## 1. Purpose

Define integration with external secret storage and safe handling of secret material in Rust.

## 2. Secrets Manager Role

Use a dedicated secrets manager such as a cloud secrets service or HashiCorp Vault.

Responsibilities:

1. Encrypted secret storage.
2. Access policy enforcement.
3. Rotation.
4. Versioning.
5. Audit events.
6. Workload identity integration.

## 3. Secrets Port

```rust
use async_trait::async_trait;

#[async_trait]
pub trait SecretsManager: Send + Sync {
    async fn get_secret(
        &self,
        reference: &SecretReference,
    ) -> Result<SecretValue, SecretsError>;

    async fn rotate_secret(
        &self,
        reference: &SecretReference,
    ) -> Result<SecretReference, SecretsError>;
}
```

Infrastructure implements this port using the selected provider.

## 4. Secret Wrapper

```rust
pub struct SecretValue(String);

impl SecretValue {
    pub fn expose(&self) -> &str {
        &self.0
    }
}

impl std::fmt::Debug for SecretValue {
    fn fmt(
        &self,
        f: &mut std::fmt::Formatter<'_>,
    ) -> std::fmt::Result {
        f.write_str("SecretValue([REDACTED])")
    }
}
```

Also ensure the wrapper is not serializable into API responses or telemetry.

## 5. Storage Rules

1. Database stores references, not values.
2. Configuration snapshots store references, not values.
3. Images and source code never contain secrets.
4. Environment-specific secrets are separated.
5. Runtime caching is avoided unless strictly bounded and protected.

## 6. Access Rules

1. Workload identity scopes access.
2. Adapters retrieve only assigned secrets.
3. Retrieval failures fail closed.
4. Secret material is minimized and discarded after use.
5. All secret operations are audited.

## 7. Redaction

1. Redact before logging.
2. Redact before telemetry export.
3. Redact error bodies.
4. Never place secrets in URLs.
5. Never place secrets in metric labels or span attributes.

## 8. Related Documents

- `provider-credential-security.md`
- `api-key-management.md`
- `encryption-and-key-management.md`
- `docs/11-security/foundations/secrets-management.md`
