# ADR-022-01: API Key Generation, Hashing, and Lifecycle

## 1. Status

Proposed — 2026-11-29

## 2. Context

Gateway API keys authenticate machine-to-machine inference clients. They are high-value bearer credentials and must resist guessing, leakage, replay, and unauthorized reuse.

## 3. Decision

Use gateway-issued API keys with:

1. Cryptographically secure random generation of at least 256 bits.
2. Environment prefixes such as `gw_live_` and `gw_test_`.
3. Separate public identifier and secret value.
4. Hash-only persistence.
5. Constant-time verification.
6. Permissions, status, expiration, and immediate revocation.
7. One-time display at creation.
8. Tenant and optional project association.

## 4. Consequences

### Positive

1. Strong resistance to guessing.
2. Database compromise does not reveal raw keys.
3. Lifecycle controls support rotation and revocation.
4. Tenant attribution is reliable.

### Negative

1. Lost keys cannot be recovered.
2. Clients must store keys securely.
3. Hashing lookup requires a prefix or identifier strategy.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| UUIDs as secrets | Insufficient secret entropy if treated as bearer credentials |
| Storing plaintext keys | Severe breach impact |
| Password-style hashing | Unnecessary for high-entropy generated keys |
| Client-selected keys | Weak key risk |

## 6. Security Trade-offs

Keyed HMAC-SHA-256 is required because it adds a separately managed secret to high-entropy generated keys. The HMAC key is held in KMS or a secret manager and is not stored with the verifier. Password hashing algorithms are reserved for human passwords.

## 7. Related Documents

- `docs/11-security/api-key-management.md`
- `docs/11-security/authentication-architecture.md`
