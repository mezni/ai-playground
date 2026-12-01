# Admin Authentication with OIDC

## 1. Objective

Define administrator authentication through an external OpenID Connect provider. The gateway does not build its own password authentication system.

Supported provider choices remain open: Keycloak, Microsoft Entra ID, Auth0, Okta, or another conforming OIDC provider.

## 2. Authentication Flow

```text
1. Administrator opens Admin Web.
2. Admin Web redirects to the Identity Provider.
3. Administrator authenticates with the IdP.
4. IdP redirects to the registered callback with an authorization code.
5. Backend exchanges the code for tokens.
6. Backend validates the OIDC response.
7. Backend resolves or provisions the local user.
8. Backend creates an authenticated session.
9. Browser receives a secure session cookie.
```

Use Authorization Code Flow with PKCE, plus `state` and `nonce` validation.

## 3. Technology Responsibilities

| Technology | Responsibility |
|---|---|
| OAuth 2.0 | Delegated authorization |
| OpenID Connect | Authentication and identity |
| JWT | Token representation |
| JWKS | Public signing keys |
| PKCE | Authorization code interception protection |

## 4. JWT Validation Requirements

When validating an OIDC ID token or access token, validate:

1. Signature.
2. Allowed signing algorithm.
3. Issuer (`iss`).
4. Audience (`aud`).
5. Expiration (`exp`).
6. Not-before (`nbf`), when present.
7. Issued-at (`iat`) according to token policy.
8. Nonce for the OIDC authentication flow.
9. Key identifier (`kid`) against the trusted JWKS.
10. Token purpose and expected claims.

Never accept an arbitrary JWT merely because its signature is valid. Never accept unsigned tokens. Never allow attacker-controlled algorithm selection.

## 5. Identity Provider Port

```rust
#[async_trait]
pub trait IdentityProviderPort: Send + Sync {
    async fn exchange_code(
        &self,
        code: &str,
        code_verifier: &str,
    ) -> Result<OidcIdentity, AuthenticationError>;

    async fn validate_identity(
        &self,
        token: &str,
    ) -> Result<OidcIdentity, AuthenticationError>;
}
```

Infrastructure implements this port for the selected IdP. The application layer consumes the port and has no dependency on a concrete OAuth SDK.

`OidcIdentity` should carry only verified claims needed to resolve or provision the local `User`, such as issuer, subject, email, and equality-safe claim metadata.

## 6. Local User Resolution

1. Resolve the user by `(identity_provider, external_subject)`.
2. If absent, provision a new local user when policy permits.
3. Check the local user `status`.
4. Load active organization memberships.
5. Create the session.
6. Emit `AdminLoginSucceeded` or `AdminLoginFailed`.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    external_subject VARCHAR(255) NOT NULL,
    identity_provider VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(identity_provider, external_subject)
);
```

## 7. Token Handling Rules

1. Do not expose access tokens or refresh tokens to JavaScript.
2. Do not store refresh tokens in browser local storage.
3. Do not use an access token as a gateway API key.
4. Do not trust IdP roles as local authorization decisions without explicit mapping.
5. Rotate the session identifier after authentication.
6. Use TLS for all session and callback traffic.

## 8. Failure Behavior

| Scenario | Result |
|---|---|
| Missing or invalid state | Reject callback, emit security event |
| PKCE verification failure | Reject callback, emit security event |
| Invalid JWT | `401 invalid_identity_token` |
| IdP unavailable | `503 authentication_service_unavailable` |
| Local user suspended | Authentication rejected |

Detailed diagnostics are internal and correlated by `correlation_id`.

## 9. Related Documents

- [`authentication-architecture.md`](authentication-architecture.md)
- [`session-management.md`](session-management.md)
- [`rbac-model.md`](rbac-model.md)
- `../11-security/admin-authentication.md`
- `../design/decisions/ADR-029-02-oidc-authentication.md`
