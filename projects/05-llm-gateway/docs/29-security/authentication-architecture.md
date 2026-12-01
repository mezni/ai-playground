# Authentication Architecture

## 1. Objective

Define how identities are established for the inference data plane, the administrative control plane, and internal service communication.

Authentication answers: **who or what is calling?** Authorization answers: **what may it do?**. These concerns must not be collapsed into one principal type or one middleware stack.

## 2. Identity Types

| Identity | Purpose | Authentication | Accepted on |
|---|---|---|---|
| `ApiKeyPrincipal` | Application inference access | Project API key | `/v1` |
| `AdminPrincipal` | Administrative access | OIDC + server session | `/admin/v1` |
| `ServicePrincipal` | Internal service communication | Workload identity | Internal APIs only |

Identity types are intentionally distinct and not interchangeable:

1. An `ApiKeyPrincipal` can never be converted into an `AdminPrincipal`.
2. An `AdminPrincipal` can never be used as an inference credential.
3. A `ServicePrincipal` requires explicit permissions for every operation.

## 3. Security Boundaries

```text
Control Plane
  admin-web
     |
     v
  admin-api: OIDC callback + session authentication
     |
     v
  RBAC + resource policies
     |
     v
  Identity, Organizations, Projects, Providers, Models

---------------- separate security boundary ----------------

Data Plane
  external applications
     |
     v
  gateway-api: API key authentication
     |
     v
  Project and permission validation
     |
     v
  Rate limiting -> Routing -> Inference -> Usage
```

Both planes share identity and authorization contracts, but have separate entry points and authentication mechanisms.

## 4. Dependency Rule

The domain must not depend on:

- Axum
- SQLx
- Redis
- OAuth SDKs
- JWT libraries
- HTTP request types

The application layer defines the required abstractions. Infrastructure implements them. Presentation invokes application use cases.

```text
Presentation  -> Application -> Domain
                     ^
                     |
               Infrastructure implements ports
```

## 5. Authentication Pipeline

```text
Incoming HTTP request
  |
  v
Extract credentials
  |
  v
Identify authentication mechanism
  |
  v
Validate credentials
  |
  v
Build authenticated principal
  |
  v
Authorize requested action
  |
  v
Execute application use case
```

Rejected requests return a standardized security error with a gateway-owned error code and a correlation ID.

HTTP authentication middleware establishes identity. It does not implement business-specific authorization rules such as RBAC, model policy, or provider credential policy.

## 6. Application Ports

```rust
#[async_trait]
pub trait ApiKeyAuthenticator: Send + Sync {
    async fn authenticate(
        &self,
        credential: &str,
    ) -> Result<ApiKeyPrincipal, AuthenticationError>;
}

#[async_trait]
pub trait SessionAuthenticator: Send + Sync {
    async fn authenticate(
        &self,
        session_id: &str,
    ) -> Result<AdminPrincipal, AuthenticationError>;
}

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

#[async_trait]
pub trait AuthorizationService: Send + Sync {
    async fn require(
        &self,
        principal: &AdminPrincipal,
        permission: Permission,
        resource: Resource,
    ) -> Result<(), AuthorizationError>;
}
```

The infrastructure layer provides repository, cache, and cryptographic implementations of these ports.

## 7. Principal Shape

```rust
pub struct ApiKeyPrincipal {
    pub api_key_id: ApiKeyId,
    pub project_id: ProjectId,
    pub organization_id: OrganizationId,
    pub permissions: Vec<RuntimePermission>,
}

pub struct AdminPrincipal {
    pub user_id: UserId,
    pub session_id: SessionId,
    pub organization_ids: Vec<OrganizationId>,
}

pub struct ServicePrincipal {
    pub service_id: ServiceId,
    pub workload_identity: String,
}
```

Do not put every permission into a long-lived principal and assume it stays valid. Authorization must account for current membership, active status, and current role assignments.

## 8. Recommended Rust Layout

```text
llm-gateway/
|
├── apps/
│   ├── gateway-api/
│   │   └── src/
│   │       ├── middleware/
│   │       │   ├── api_key_auth.rs
│   │       │   ├── request_context.rs
│   │       │   └── error_handler.rs
│   │       ├── routes/
│   │       └── main.rs
│   │
│   └── admin-api/
│       └── src/
│           ├── middleware/
│           │   ├── session_auth.rs
│           │   ├── csrf.rs
│           │   └── error_handler.rs
│           ├── routes/
│           └── main.rs
│
├── crates/
│   ├── gateway-domain/
│   │   └── src/identity/
│   │       ├── entities/
│   │       │   ├── api_key.rs
│   │       │   ├── user.rs
│   │       │   ├── role.rs
│   │       │   └── membership.rs
│   │       ├── value_objects/
│   │       │   ├── permission.rs
│   │       │   ├── principal.rs
│   │       │   └── resource.rs
│   │       └── errors.rs
│   │
│   ├── gateway-application/
│   │   └── src/identity/
│   │       ├── commands/
│   │       ├── queries/
│   │       ├── services/
│   │       │   ├── authentication_service.rs
│   │       │   └── authorization_service.rs
│   │       └── ports/
│   │
│   ├── gateway-infrastructure/
│   │   └── src/
│   │       ├── persistence/postgres/
│   │       ├── cache/redis/
│   │       ├── security/
│   │       │   ├── api_key_hasher.rs
│   │       │   ├── oidc_client.rs
│   │       │   └── credential_encryption.rs
│   │       └── repositories/
│   │
│   └── gateway-shared/
│
└── migrations/identity/
```

## 9. Axum Middleware Responsibilities

Middleware may:

1. Extract credentials from headers or cookies.
2. Identify the credential mechanism.
3. Delegate validation to an application port.
4. Insert the resulting principal into request extensions.
5. Map authentication errors to the standardized response.

Middleware must not:

1. Execute SQL directly.
2. Implement RBAC rules.
3. Know provider credential encryption details.
4. Contain business-specific authorization logic.

Conceptual gateway middleware:

```rust
pub async fn api_key_auth_middleware(
    State(state): State<AppState>,
    mut request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let credential = extract_bearer_token(&request)?;

    let principal = state
        .api_key_authenticator
        .authenticate(&credential)
        .await?;

    request.extensions_mut().insert(principal);

    Ok(next.run(request).await)
}
```

Admin middleware follows the same pattern with `SessionAuthenticator` and inserts `AdminPrincipal`.

## 10. Separate Middleware Stacks

Gateway API:

```text
Request
  -> Request ID
  -> API Key Authentication
  -> Request Validation
  -> Inference Use Case
  -> Runtime Authorization
  -> Rate Limiting
  -> Inference Execution
```

Admin API:

```text
Request
  -> Request ID
  -> Session Authentication
  -> CSRF Validation
  -> Membership Resolution
  -> Admin Application Use Case
  -> Resource Authorization
  -> Persistence
```

Rate limiting placement varies by purpose. Authentication endpoints need pre-authentication abuse protection; inference quotas require authenticated project context.

## 11. Failure Handling

| Scenario | HTTP | Code |
|---|---:|---|
| Missing API key | 401 | `authentication_required` |
| Invalid API key | 401 | `invalid_api_key` |
| Revoked API key | 401 | `invalid_api_key` |
| Expired API key | 401 | `invalid_api_key` |
| Invalid session | 401 | `authentication_required` |
| Expired session | 401 | `session_expired` |
| Invalid JWT | 401 | `invalid_identity_token` |
| Authentication service unavailable | 503 | `authentication_service_unavailable` |

Authentication failures never reveal whether a particular credential exists.

## 12. Related Documents

- [`api-key-management.md`](api-key-management.md)
- [`admin-authentication-oidc.md`](admin-authentication-oidc.md)
- [`session-management.md`](session-management.md)
- [`authorization-architecture.md`](authorization-architecture.md)
- `../11-security/authentication-architecture.md`
- `../design/decisions/ADR-029-01-security-boundaries.md`
- [`../design/decisions/ADR-029-04-rbac-authorization.md`](../design/decisions/ADR-029-04-rbac-authorization.md)
