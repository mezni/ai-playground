# ADR-029-03: API Key Security and Propagation

## Status

Proposed

## Date

2026-11-29

## Recorded Governance Decisions

- `ADR-029-04`: HMAC-SHA-256 API key hashing.
- `ADR-029-07`: Redis for authorization caching.
- `ADR-029-08`: Transactional Outbox for security events.

## Context

Gateway API keys are high-entropy machine credentials used for inference. They must be verifiable at low latency without storing plaintext values in PostgreSQL.

Authorization checks also read memberships, roles, policies, and key state on many requests. Loading all of that from PostgreSQL every time adds avoidable latency. Caching helps, but a revoked key or permission must not keep working because of stale cache state.

State changes and cache invalidation must survive process failure.

## Decision

### API Key Hashing

Generate each secret with a CSPRNG and compute HMAC-SHA-256 using a server-side pepper held outside PostgreSQL.

1. Key format is `gw_live_<public_id>_<secret>`.
2. `public_id` supports lookup but is not a credential.
3. Store only `secret_hash BYTEA` and non-secret metadata.
4. Compare digests in constant time.
5. Keep the pepper in a secrets manager.
6. Return plaintext exactly once at creation.

Argon2id is not used because API keys contain at least 256 bits of random material; a deliberate password-hashing cost is inappropriate for high-volume inference authentication.

### Authorization Caching

Use Redis for derived authorization data with bounded lifetime and explicit invalidation.

| Data | Strategy |
|---|---|
| API key validity | Short TTL plus revocation invalidation |
| Membership status | Short TTL plus invalidation |
| Role permissions | Versioned cache plus invalidation |
| Static permission definitions | Longer TTL |
| Provider metadata | Independent cache policy |

Suggested keys:

```text
authz:api-key:{public_id}
authz:membership:{user_id}:{organization_id}
authz:permissions:{membership_id}
authz:project-policy:{project_id}
```

Do not rely solely on asynchronous invalidation for immediate revocation. If revocation state cannot be established, deny access.

### Transactional Outbox

Commit security state changes and their events atomically:

1. Update PostgreSQL.
2. Write the outbox event in the same transaction.
3. Publish the event.
4. Invalidate affected Redis entries.
5. Record propagation failures and retry until successful.

Events include `ApiKeyRevoked`, `ApiKeyRotated`, `MembershipRevoked`, `RolePermissionsChanged`, and `ProjectPolicyUpdated`.

## Alternatives Considered

### Plaintext API key storage

- Pros: Fast and simple verification.
- Cons: Database compromise reveals all live credentials.
- Rejected: Violates the core security requirement.

### No authorization cache

- Pros: Always fresh from PostgreSQL.
- Cons: Higher latency and database load.
- Rejected: Bounded caching is acceptable when invalidation and fail-closed behavior are enforced.

### Direct publish after commit

- Pros: Simpler implementation.
- Cons: A crash between commit and publish loses invalidation.
- Rejected: Revocation propagation must be reliable.

## Consequences

- Pepper rotation requires a controlled rehash plan.
- Redis failure must use a safe PostgreSQL fallback if available.
- Outbox consumers must be idempotent and propagation failures must be monitored.
- Tests must cover hash verification, stale revoked keys, and concurrent rotation and revocation.

## Related

- [`docs/29-security/api-key-management.md`](../../29-security/api-key-management.md)
- [`docs/29-security/rbac-model.md`](../../29-security/rbac-model.md)
- [`docs/29-security/security-audit.md`](../../29-security/security-audit.md)
