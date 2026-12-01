# API Key Management

## 1. Purpose

Define gateway API key generation, verification, lifecycle, rotation, and revocation.

Gateway API keys authenticate external clients. They are distinct from provider credentials, which the gateway uses to call OpenAI, Anthropic, and other providers.

## 2. Lifecycle

```text
Created
   |
   v
Active
   |
   +----> Expired
   |
   +----> Revoked
```

A key must not become valid simply because a row exists. Its status, expiration, ownership, and permissions are checked during authentication.

## 3. Key Format

Use a recognizable prefix and a cryptographically random secret.

```text
gw_live_<random-secret>
```

The prefix identifies credential type and environment. It is not the secret.

Recommended properties:

- At least 256 bits of cryptographically secure randomness.
- Recognizable public prefix.
- No personally identifiable information in the secret.
- Separate production and development credentials.
- No secret values in logs, URLs, responses, or error messages.

## 4. Store a Verifier, Not the Raw Key

The gateway needs to verify a supplied key but normally does not need to retrieve the original client key.

| Field | Purpose |
|---|---|
| `id` | Internal API key identifier |
| `tenant_id` | Owning tenant |
| `key_prefix` | Public lookup prefix |
| `key_hash` | Cryptographic verifier |
| `status` | Active, revoked, or expired |
| `expires_at` | Optional expiration |
| `last_used_at` | Last successful use |
| `created_at` | Creation timestamp |
| `revoked_at` | Revocation timestamp |

Recommended design: random 256-bit API keys with a keyed HMAC-SHA-256 verifier. The HMAC key is held in a secret manager or KMS, not in the same database as the verifier.

This differs from password storage. Passwords are low entropy and require a slow password hash such as Argon2id. High-entropy random API keys do not.

Never retrieve and display an existing client secret. If a client loses it, issue a replacement.

## 5. Authentication Flow

```text
Client -> API middleware: Authorization: Bearer <key>
API middleware -> Authentication service: PresentedApiKey
Authentication service -> Database: Lookup by key prefix
Database -> Authentication service: Key metadata and verifier
Authentication service -> Authentication service: Verify secret and lifecycle
Authentication service -> API middleware: AuthenticatedPrincipal
API middleware -> Application use case: Authorized command context
```

Authentication produces an `AuthenticatedPrincipal`, not unrestricted access.

```rust
pub struct AuthenticatedPrincipal {
    pub api_key_id: ApiKeyId,
    pub organization_id: OrganizationId,
    pub permissions: Vec<Permission>,
}
```

For a larger system, permissions may be resolved through a policy service rather than copied into the principal.

Do not pass the raw API key into the application workflow after authentication.

## 6. Authentication Port

```rust
#[async_trait::async_trait]
pub trait ApiKeyAuthenticator: Send + Sync {
    async fn authenticate(
        &self,
        credential: &PresentedApiKey,
    ) -> Result<AuthenticatedPrincipal, AuthenticationError>;
}
```

Infrastructure implements this port using a verifier store and a protected HMAC key.

## 7. Rotation

1. Create a new API key.
2. Deliver the new secret to the authorized client once.
3. Allow a documented overlap period.
4. Monitor usage of the old key.
5. Revoke the old key.
6. Record an audit event.

Do not silently replace a key in active use.

## 8. Revocation

The gateway must support immediate API key revocation.

If validation results are cached:

- Define a maximum revocation propagation delay.
- Invalidate cache entries on revocation where possible.
- Keep the delay short enough for the security policy.
- Verify propagation in integration tests.

A cache must not make revocation ineffective for an unacceptably long period.

## 9. Storage Schema Direction

The `security.api_keys` table belongs to the security schema described in `docs/17-data-architecture/database-schema.md`.

The table stores metadata and a verifier. It does not store plaintext keys, authorization headers, or raw client secrets.

## 10. Security Requirements

- Use a cryptographically secure random generator.
- Use constant-time comparison where applicable.
- Check status and expiration on every authentication.
- Scope keys to one organization.
- Record last successful use.
- Record failed authentication categories without logging the key.
- Never return key values from administrative reads.
- Emit audit events for create, rotate, and revoke actions.

## 11. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Key format and prefix parsing |
| Unit | Verifier calculation and comparison |
| Unit | Expired and revoked key rejection |
| Integration | Authentication against persisted metadata |
| Integration | Revocation propagation with caching |
| Security | No raw key appears in logs or responses |
| Security | Organization scope comes from the key, not the request body |
| Audit | Key lifecycle events are recorded |

Use generated test keys only. Never use production credentials in tests.

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-01 | Authenticate external clients using gateway API keys | Proposed |
| DEC-015-02 | Store API key verifiers, never plaintext client keys | Proposed |
| DEC-015-10 | Support API key rotation and immediate revocation | Proposed |

## 13. Related Documents

Detailed design: `docs/11-security/api-key-management.md`.

- `docs/11-security/api-key-management.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/17-data-architecture/adr/ADR-028-004-credential-storage.md`
- `docs/07-domain/error-taxonomy.md`
