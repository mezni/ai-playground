# Authorization Architecture

## 1. Objective

Define how authenticated identities are authorized for administrative and runtime operations.

Authorization evaluates identity, current membership, assigned roles, permissions, resource scope, and resource ownership. It never trusts a client-supplied organization ID as proof of ownership.

## 2. Authorization Decision Inputs

```text
Identity
  +
Organization membership
  +
Assigned roles
  +
Role permissions
  +
Resource scope
  +
Resource ownership
  =
Authorization decision
```

Additional attribute-based conditions may be introduced for complex policies without replacing RBAC:

```text
ALLOW provider.credential.rotate
IF:
    membership.status == active
    AND permission exists
    AND resource.organization_id == membership.organization_id
    AND credential belongs to the organization
```

## 3. Request and Resource Types

```rust
pub struct AuthorizationRequest {
    pub principal: AdminPrincipal,
    pub permission: Permission,
    pub resource: Resource,
}

pub enum Resource {
    Organization(OrganizationId),
    Project(ProjectId),
    Provider(ProviderId),
    ApiKey(ApiKeyId),
}
```

## 4. Application Port

```rust
#[async_trait]
pub trait AuthorizationService: Send + Sync {
    async fn require(
        &self,
        principal: &AdminPrincipal,
        permission: Permission,
        resource: Resource,
    ) -> Result<(), AuthorizationError>;

    async fn require_runtime_permission(
        &self,
        principal: &ApiKeyPrincipal,
        permission: RuntimePermission,
    ) -> Result<(), AuthorizationError>;
}
```

Authorization policies live in the domain/application layer. Axum middleware only establishes identity.

## 5. Use Case Enforcement

```rust
pub async fn get_project(
    &self,
    principal: AdminPrincipal,
    project_id: ProjectId,
) -> Result<Project, ApplicationError> {
    self.authorization
        .require(
            &principal,
            Permission::ProjectRead,
            Resource::Project(project_id),
        )
        .await?;

    self.projects
        .find_by_id(project_id)
        .await?
        .ok_or(ApplicationError::NotFound)
}
```

The authorization service must establish the resource's organization ownership from trusted persistence before deciding. It must not rely on an `organization_id` supplied by the caller.

## 6. Runtime Authorization

Inference authorization follows a different chain:

```text
API Key
  -> Project
  -> Organization
  -> Allowed Models
  -> Rate Limit Policy
  -> Inference
```

```rust
pub async fn execute_inference(
    &self,
    principal: ApiKeyPrincipal,
    command: InferenceCommand,
) -> Result<InferenceResponse, ApplicationError> {
    self.authorization
        .require_runtime_permission(
            &principal,
            RuntimePermission::InferenceExecute,
        )
        .await?;

    self.model_policy
        .validate_model(principal.project_id, &command.model)
        .await?;

    self.inference.execute(command, principal).await
}
```

The application layer also enforces request limits, concurrency, quotas, and routing policies.

## 7. Default Deny

1. Every `/admin/v1` endpoint has an explicit permission requirement.
2. Unlisted routes are denied.
3. New routes are not exposed until authenticated and authorized.
4. Role names are never checked directly in controllers or use cases.

Avoid:

```rust
if user.role == "admin" {
    // Allow operation
}
```

Prefer the permission-based call shown in section 5.

## 8. Endpoint Permission Matrix

| Endpoint | HTTP | Permission |
|---|---|---|
| `/admin/v1/organizations` | GET | `organization.read` |
| `/admin/v1/organizations/{id}` | PATCH | `organization.update` |
| `/admin/v1/members` | POST | `member.invite` |
| `/admin/v1/projects` | POST | `project.create` |
| `/admin/v1/projects/{id}` | GET | `project.read` |
| `/admin/v1/api-keys` | POST | `api_key.create` |
| `/admin/v1/api-keys/{id}/revoke` | POST | `api_key.revoke` |
| `/admin/v1/providers` | POST | `provider.create` |
| `/admin/v1/providers/{id}/credentials` | PUT | `credential.configure` |
| `/admin/v1/usage` | GET | `usage.read` |
| `/admin/v1/audit-logs` | GET | `audit.read` |

## 9. Error Codes

| Scenario | HTTP | Code |
|---|---:|---|
| Insufficient permissions | 403 | `permission_denied` |
| Cross-tenant access | 404 or 403 | `resource_not_found` or `permission_denied` |
| Membership verification unavailable | 503 | `authorization_service_unavailable` |

Prefer `404 resource_not_found` when revealing existence would leak resources across tenant boundaries.

## 10. Related Documents

- [`rbac-model.md`](rbac-model.md)
- [`tenant-isolation.md`](tenant-isolation.md)
- [`../11-security/authorization-and-rbac.md`](../11-security/authorization-and-rbac.md)
- [`../design/decisions/ADR-029-04-rbac-authorization.md`](../design/decisions/ADR-029-04-rbac-authorization.md)
