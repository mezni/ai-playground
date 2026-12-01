# Security Architecture

## 1. Purpose

Define the gateway security architecture across the inference data plane and administrative control plane.

## 2. Two Security Domains

```mermaid
flowchart LR
    Customer[Customer applications] --> DataPlane[Inference API]
    DataPlane --> Pipeline[Authenticated inference pipeline]
    Pipeline --> Adapter[Provider adapter]
    Adapter --> Provider[External LLM provider]

    Admin[Admin browser] --> ControlPlane[Admin Management API]
    ControlPlane --> Services[Management services]
    Services --> Config[(Configuration)]
    Services --> Credentials[(Credential metadata)]
    Services --> Audit[(Audit records)]
```

The inference API must not inherit administrative privileges simply because both APIs run in the same application.

## 3. Control Plane

The control plane handles:

1. Admin authentication.
2. Authorization.
3. Tenant and organization management.
4. API key lifecycle.
5. Provider and credential management.
6. Routing policy publication.
7. Budgets and quotas.
8. Audit-log access.

Controls: TLS, OIDC sessions, CSRF protection, RBAC, tenant scoping, validation, immutable configuration, audit events.

## 4. Data Plane

The data plane handles:

1. Gateway API key authentication.
2. Tenant resolution.
3. Request authorization.
4. Rate limits and budgets.
5. Model access.
6. Routing.
7. Provider calls.
8. Usage tracking.

Controls: API keys, request limits, tenant context, policy checks, secrets-manager retrieval, destination validation, redaction.

## 5. Security Enforcement Points

| Point | Control |
|---|---|
| Edge/load balancer | TLS, body-size limits, coarse rate limits |
| HTTP middleware | Authentication, context construction, security headers |
| Use cases | Authorization and domain policy |
| Repositories | Tenant-scoped queries |
| Provider adapters | Credential retrieval, destination validation, TLS |
| Configuration publication | Authorization, validation, audit |
| Telemetry export | Redaction and tenant-safe attributes |
| Deployment | Signed artifacts and protected credentials |

## 6. Layered Responsibilities

| Layer | Security responsibility |
|---|---|
| Presentation | Transport security, request limits, session/header handling |
| Application | Authentication orchestration, authorization checks, audit events |
| Domain | Permission, tenant isolation, credential, and configuration policies |
| Infrastructure | Hashing, encryption, secrets manager, repositories, outbound clients |

## 7. Fail-Secure Rules

1. Missing or invalid credentials deny access.
2. Authorization service failure denies the operation.
3. Tenant context resolution failure denies the operation.
4. Invalid configuration is rejected, not partially applied.
5. Rate-limiter outage never bypasses authentication or authorization.
6. Secret retrieval failure fails the provider call, not an open credential path.

## 8. Security Context Flow

```text
Credentials -> Authentication -> AuthenticatedIdentity
            -> Authorization -> Permission decision
            -> TenantContext -> Scoped repository access
            -> AuditEvent -> Protected audit storage
```

## 9. Cross-Cutting Controls

1. Consistent error mapping.
2. Redaction by default.
3. Short-lived credentials where possible.
4. Least-privilege database and workload roles.
5. Network segmentation.
6. Security observability without sensitive payload capture.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-022-01 | API key lifecycle | Proposed |
| ADR-022-02 | Admin OIDC | Proposed |
| ADR-022-03 | RBAC | Proposed |
| ADR-022-04 | Tenant isolation | Proposed |
| ADR-022-05 | Provider credentials | Proposed |

## 11. Related Documents

- `README.md`
- `security-principles.md`
- `trust-boundaries.md`
- `authentication-architecture.md`
- `docs/11-security/foundations/security-architecture.md`
