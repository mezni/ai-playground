# Security Architecture

## 1. Purpose

Define the security architecture for `llm-gateway` before implementing authentication, authorization, credential storage, and security controls.

The gateway handles client API keys, provider credentials, organization identities, prompts, responses, usage data, and audit events. A security failure could expose credentials, allow unauthorized inference, leak tenant data, or create unexpected provider costs.

## 2. Security Responsibilities

```text
Client Authentication
    API keys · Identity · Credential validation

Authorization
    RBAC · Permissions · Organization isolation

Policy Enforcement
    Model access · Quotas · Rate limits

Secrets Management
    Provider credentials · Encryption · Rotation

Data Protection
    Redaction · Retention · Audit
```

These responsibilities are related but must not be collapsed into one authentication service.

A valid API key does not automatically grant access to every resource or operation.

## 3. Design Principles

1. Authenticate identity before evaluating permissions.
2. Authorization always includes tenant scope.
3. Client credentials and provider credentials have different lifecycles.
4. Store verifiers for client API keys; encrypt provider credentials because the gateway must recover them.
5. Keep secrets behind application ports and trusted infrastructure adapters.
6. Treat prompts and completions as potentially sensitive content.
7. Minimize retained data by default.
8. Record security-relevant actions in a dedicated audit trail.
9. Never expose credentials or sensitive request content in logs, errors, or events.
10. Define security controls as explicit, testable boundaries.

## 4. Trust Boundaries

| Boundary | Control requirement |
|---|---|
| External client to API gateway | API key authentication, transport security, request validation |
| API gateway to application layer | Trusted principal, no raw credentials forwarded |
| Application to PostgreSQL | Tenant-scoped queries, least-privilege roles, RLS where appropriate |
| Application to Redis | Authenticated access, namespace isolation |
| Gateway to external LLM providers | Provider credentials from secret store, response validation |
| Gateway to secrets manager or KMS | Workload identity, least-privilege decryption |
| Gateway to administrative application | User identity, RBAC, audit |

Detailed threat analysis is in `docs/11-security/foundations/threat-model.md`.

## 5. Request Security Flow

```mermaid
sequenceDiagram
    participant Client as API Client
    participant API as API Middleware
    participant Auth as Authentication Service
    participant DB as PostgreSQL
    participant App as Application Use Case
    participant Authz as Authorization Service
    participant Policy as Rate Limits and Quotas

    Client->>API: Bearer API key
    API->>Auth: Authenticate presented key
    Auth->>DB: Lookup key prefix and verifier
    DB->>Auth: Key metadata
    Auth->>API: Authenticated principal
    API->>Authz: Authorize principal, permission, resource
    Authz->>API: Authorization decision
    API->>Policy: Check limits and quotas
    Policy->>API: Admission decision
    API->>App: Authorized command
    App->>API: Result
    API->>Client: Response
```

Authentication produces a trusted principal, not unrestricted access.

## 6. Rust Security Abstractions

The application layer defines security ports. Infrastructure provides implementations.

```rust
#[async_trait::async_trait]
pub trait ApiKeyAuthenticator: Send + Sync {
    async fn authenticate(
        &self,
        credential: &PresentedApiKey,
    ) -> Result<AuthenticatedPrincipal, AuthenticationError>;
}

#[async_trait::async_trait]
pub trait AuthorizationService: Send + Sync {
    async fn authorize(
        &self,
        request: AuthorizationRequest,
    ) -> Result<AuthorizationDecision, AuthorizationError>;
}

#[async_trait::async_trait]
pub trait SecretStore: Send + Sync {
    async fn get_secret(
        &self,
        reference: &SecretReference,
    ) -> Result<SecretValue, SecretStoreError>;
}
```

A request-scoped security context carries trusted identity information:

```rust
pub struct SecurityContext {
    pub principal: AuthenticatedPrincipal,
    pub correlation_id: CorrelationId,
}
```

Raw credentials must never be placed in `SecurityContext` or passed through application workflows after authentication.

## 7. Security Error Mapping

| Internal condition | Public response |
|---|---|
| Missing API key | 401 Unauthorized |
| Invalid API key | 401 Unauthorized |
| Revoked API key | 401 Unauthorized |
| Expired API key | 401 Unauthorized |
| Insufficient permission | 403 Forbidden |
| Resource inaccessible within tenant | 404 or 403, by disclosure policy |
| Rate limit exceeded | 429 Too Many Requests |

Do not disclose whether a particular API key exists, which organization owns it, or why a secret failed verification.

Public messages use the OpenAI-compatible error envelope in `docs/04-api/error-responses.md`. Internal diagnostics remain in protected logs.

## 8. Security and Architecture Layers

| Concern | Owner |
|---|---|
| Extract Bearer credential | API middleware |
| Validate credential | Authentication adapter |
| Resolve permissions and tenant scope | Authorization service |
| Enforce policy on use case | Application layer |
| Store and retrieve secrets | Infrastructure secret adapter |
| Persist tenant-scoped data | Repository adapters |
| Record security events | Audit service |
| Apply telemetry redaction | Observability and security infrastructure |
| Define threat model | Architecture and security reviews |

Security is cross-cutting. It must not become one large security aggregate.

## 9. Testing Requirements

| Level | What to verify |
|---|---|
| Unit | Credential format and verifier logic |
| Unit | Permission and tenant authorization decisions |
| Unit | Secret reference handling and redaction |
| Integration | Authentication against stored verifiers |
| Integration | Tenant-scoped repository access |
| Integration | Provider credential resolution |
| Integration | Revocation propagation |
| Security | Cross-tenant access attempts |
| Security | Log and response redaction |
| Security | Threat-model scenarios |

Security tests must never use real production credentials.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-03 | Use a trusted authenticated principal | Proposed |
| DEC-015-11 | Separate authentication from authorization | Proposed |
| DEC-015-16 | Establish a formal threat model and security test strategy | Proposed |

## 11. Related Documents

Detailed design: `docs/11-security/security-architecture.md`.

- `docs/11-security/README.md`
- `docs/11-security/security-architecture.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/11-security/foundations/threat-model.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/observability-security.md`
- `docs/18-operations/runbook.md`
