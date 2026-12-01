# ADR-028-004: Credential Storage

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-004` from the Step 28 data architecture decision list.

## 3. Context

Gateway-issued API keys and provider credentials have different risks. A gateway key is presented by a client and must be verifiable without retaining its raw value. A provider credential is used by the gateway to call an external provider and must not be exposed through ordinary database dumps or administrative reads. Both classes are tenant-owned and must remain within the tenant isolation strategy.

## 4. Decision

1. Store gateway-issued API keys in `security.api_keys` with `tenant_id`, `key_prefix`, `verifier`, permissions, status, expiration, and metadata.
2. Use environment-specific non-secret prefixes: `gw_live_` for production and `gw_test_` for non-production. `key_prefix` supports lookup and display only.
3. Generate key material with a cryptographically secure random source and compute the verifier with HMAC-SHA-256.
4. Hold the HMAC key outside the database in a managed key or secret service. The database stores the verifier only, never the HMAC key.
5. Verify keys by computing the keyed verifier and comparing using a constant-time operation; then check status, expiration, permissions, and tenant context.
6. Raw keys are displayed once at creation and never stored or logged. Subsequent reads return metadata only.
7. Store provider credential metadata in `security.provider_credentials` with `tenant_id`, provider reference, version, status, and `security.provider_credentials.secret_ref`.
8. The gateway may recover the secret from the secret manager at runtime; the database stores only the reference. Secret values are never placed in ordinary migrations, dumps, archives, logs, API responses, or traces.
9. Audit creation, rotation, revocation, and secret-manager access failures without recording secret values.
10. Rotate HMAC keys and provider credentials through versioned references with an approved overlap window.

## 5. Consequences

### Positive

1. A database compromise does not reveal raw client keys or provider secrets.
2. Verification remains fast while retaining strong keyed integrity.
3. Backups and archives contain only metadata and references.
4. Tenant scoping and audit attribution remain available for credential lifecycle events.

### Negative

1. Runtime verification depends on an external HMAC key service.
2. Rotation requires version handling for verifiers and secret references.
3. Secret-manager outages can block provider calls even when the database is healthy.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Plaintext API keys in the database | Exposure through dumps, logs, reads, and backups |
| Fast unsalted hashes | Vulnerable to offline attacks and unsuited to high-entropy key verification requirements |
| Provider secrets stored in database columns | Violates secret-manager boundary and leaks secrets into backups and dumps |

## 7. Related Documents

- [`ADR-028-003-tenant-isolation.md`](ADR-028-003-tenant-isolation.md)
- [`../../11-security/api-key-management.md`](../../11-security/api-key-management.md)
- [`../../11-security/provider-credential-security.md`](../../11-security/provider-credential-security.md)
- [`../../11-security/secrets-management.md`](../../11-security/secrets-management.md)
- [`../../11-security/encryption-and-key-management.md`](../../11-security/encryption-and-key-management.md)
- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
