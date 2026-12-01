# Admin Session Management

## 1. Objective

Define secure, server-managed sessions for the Admin Web application.

Prefer an opaque session cookie over exposing access or refresh tokens to JavaScript.

## 2. Cookie Configuration

```http
Set-Cookie: __Host-gateway_session=<opaque-session-id>;
HttpOnly;
Secure;
SameSite=Lax;
Path=/
```

Requirements:

1. `HttpOnly` prevents JavaScript access.
2. `Secure` requires TLS.
3. `SameSite=Lax` reduces cross-site request risk.
4. `__Host-` prefix requires `Secure`, `Path=/`, and no `Domain`.
5. The cookie value is a random opaque identifier, not a JWT.

## 3. Session Lifecycle

| Phase | Behavior |
|---|---|
| Created after OIDC callback | Server creates session record and sets cookie |
| Active | Request middleware resolves session and builds `AdminPrincipal` |
| Idle timeout | Session expires after configured inactivity |
| Absolute timeout | Session expires after maximum lifetime |
| Rotated | Identifier changes after authentication and on policy-triggered rotation |
| Revoked | Session immediately becomes invalid |

## 4. Principal Resolution

```rust
pub struct AdminPrincipal {
    pub user_id: UserId,
    pub session_id: SessionId,
    pub organization_ids: Vec<OrganizationId>,
}
```

The principal identifies the caller. It does not freeze every permission forever. Authorization must consult current membership status, role assignments, and resource ownership.

## 5. Storage

Session storage remains an open decision: PostgreSQL or Redis.

| Option | Strength | Trade-off |
|---|---|---|
| PostgreSQL | Durable and transactional | Higher read cost per request |
| Redis | Fast and ephemeral | Requires careful expiry and failure behavior |

Minimum record fields:

```text
session_id
user_id
status
created_at
last_accessed_at
expires_at
absolute_expires_at
revoked_at
```

## 6. CSRF Protection

State-changing Admin API requests require CSRF protection:

1. Use a per-session CSRF token for cookie-authenticated mutations.
2. Validate the token in middleware before the application use case.
3. Reject missing or mismatched tokens with a standardized security error.
4. Apply additional protections for high-risk operations.

CSRF validation is transport-level protection and does not replace authorization.

## 7. Revocation

Session revocation must be supported for:

1. User logout.
2. Administrator-forced logout.
3. Suspended user.
4. Removed organization membership where policy requires.
5. Security incident response.

On revocation, invalidate the session record and affected authorization caches. Fail closed if session state cannot be established.

## 8. Audit Events

Emit:

- `AdminLoginSucceeded`
- `AdminLoginFailed`
- `SessionCreated`
- `SessionRotated`
- `SessionExpired`
- `SessionRevoked`

Never log the session cookie, session identifier in public responses, or IdP tokens.

## 9. Related Documents

- [`admin-authentication-oidc.md`](admin-authentication-oidc.md)
- [`authentication-architecture.md`](authentication-architecture.md)
- [`security-audit.md`](security-audit.md)
- [`../design/decisions/ADR-029-02-oidc-authentication.md`](../design/decisions/ADR-029-02-oidc-authentication.md)
