# RBAC and Permissions

## 1. Purpose

Define permission-based authorization for the admin control plane, including the initial role catalog, authorization checks, and deny-by-default behavior.

## 2. Principle

Authorization must not be hardcoded around role names. Handlers and application services require permissions. Roles are named bundles of permissions used for administration and display.

The initial role set is fixed for the first release. The permission catalog is designed to be extensible.

## 3. Permission Catalog

| Permission | Purpose |
|---|---|
| `organizations:read` | View organizations |
| `organizations:write` | Create or update organizations |
| `tenants:read` | View tenants |
| `tenants:write` | Create or update tenants |
| `tenants:suspend` | Suspend tenants |
| `providers:read` | View providers |
| `providers:write` | Register or update providers |
| `providers:manage_credentials` | Manage provider credentials |
| `models:read` | View models |
| `models:write` | Register or update models |
| `routing:read` | View routing rules and aliases |
| `routing:write` | Create or update routing rules |
| `routing:publish` | Publish or roll back configuration |
| `api_keys:read` | View API key metadata |
| `api_keys:create` | Create API keys |
| `api_keys:rotate` | Rotate API keys |
| `api_keys:revoke` | Revoke API keys |
| `roles:read` | View roles and permissions |
| `roles:write` | Create roles |
| `members:write` | Assign roles to members |
| `rate_limits:read` | View rate limits and quotas |
| `rate_limits:write` | Manage rate limits and quotas |
| `budgets:read` | View budgets |
| `budgets:write` | Manage budgets |
| `analytics:read` | View usage and cost reports |
| `health:read` | View gateway and provider health |
| `audit_logs:read` | View audit history |

Earlier singular permissions such as `provider:manage` map to this catalog before implementation.

## 4. Initial Roles

| Role | Permissions |
|---|---|
| Super Admin | Full platform access |
| Platform Admin | Platform configuration, organizations, providers, models, routing, health, audit |
| Organization Admin | Own organization and tenants, tenant configuration, memberships |
| Tenant Admin | Own tenant configuration, keys, limits, budgets, analytics |
| Developer | Own tenant API keys, usage, health, routing read |
| Analyst | Analytics, health, audit read where scoped |
| Viewer | Read-only access within assigned scope |

Role definitions are defaults, not authorization logic.

## 5. Authorization Flow

```mermaid
sequenceDiagram
    participant User as Admin user
    participant Web as Admin web
    participant API as Admin API
    participant AuthZ as Authorization service
    participant DB as PostgreSQL

    User->>Web: Request management action
    Web->>API: Request with session cookie
    API->>AuthZ: Check identity, permissions, scope
    AuthZ->>DB: Load roles, memberships, resource ownership
    DB-->>AuthZ: Authorization data
    AuthZ-->>API: Allow or deny
    alt Authorized
        API->>DB: Execute scoped operation
        DB-->>API: Result
        API-->>Web: 200 or 201
    else Unauthorized
        API-->>Web: 403
    end
```

## 6. Required Checks

Authorization checks must include:

1. User identity.
2. Active account status.
3. Required permission.
4. Organization membership.
5. Tenant scope.
6. Resource ownership.

Use deny-by-default authorization. Missing or ambiguous scope is a denial, not a fallback to platform access.

## 7. Cross-Tenant Operations

1. Cross-tenant operations require an explicit platform permission.
2. Platform administrator access to tenant-owned resources produces an audit event.
3. Frontend scope selectors do not grant permission.
4. Repository methods require tenant scope parameters.
5. PostgreSQL RLS is additional defense in depth.

## 8. Endpoint Permission Mapping

| Endpoint group | Required permission |
|---|---|
| `/organizations` | `organizations:read` or `organizations:write` |
| `/tenants` | `tenants:read`, `tenants:write`, or `tenants:suspend` |
| `/providers` | `providers:read` or `providers:write` |
| `/credentials` | `providers:read` or `providers:manage_credentials` |
| `/models` | `models:read` or `models:write` |
| `/routing-rules`, `/model-aliases` | `routing:read`, `routing:write`, or `routing:publish` |
| `/api-keys` | `api_keys:*` |
| `/roles`, `/permissions`, `/members` | `roles:read`, `roles:write`, or `members:write` |
| `/rate-limits`, `/quotas`, `/budgets` | `rate_limits:*` or `budgets:*` |
| `/analytics/*` | `analytics:read` |
| `/health`, `/providers/health` | `health:read` |
| `/audit-logs` | `audit_logs:read` |

## 9. Testing

| Level | Requirement |
|---|---|
| Unit | Permission evaluation and deny-by-default |
| Integration | Role assignment and scope resolution |
| Security | Cross-tenant read and write denial |
| E2E | Each role sees only permitted navigation and actions |
| Audit | Privileged access recorded |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-06 | Permission-based RBAC | Proposed |
| ADR-019-12 | Tenant isolation | Proposed |
| DEC-015-12 | Use permission-based authorization | Proposed |

## 11. Related Documents

Detailed design: `docs/11-security/authorization-and-rbac.md`.

- `docs/11-security/authorization-and-rbac.md`
- `docs/11-security/admin-authentication.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `authentication-and-sessions.md`
- `organization-and-tenant-management.md`
- `audit-logging.md`
