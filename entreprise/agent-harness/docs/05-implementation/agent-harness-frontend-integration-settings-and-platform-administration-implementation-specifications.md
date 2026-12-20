# Agent Harness Frontend Integration, Settings & Platform Administration Implementation Specifications

**Document ID:** DOC-136  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Platform Administration

---

# 1. Purpose

This document specifies the implementation of the Agent Harness administrative frontend.

The administrative experience provides authorized administrators with controlled interfaces to manage:

1. Enterprise integrations and connectors.
2. Tenant configuration.
3. Users and memberships.
4. Roles and permissions.
5. Environments.
6. Platform configuration.
7. Configuration versions and changes.
8. Administrative audit activity.

The frontend must expose administrative capabilities without becoming an independent security or policy enforcement layer.

All sensitive administrative operations must be authorized and validated by the backend.

# 2. Architectural Principles

The implementation must follow these principles:

- Least privilege.
- Separation of duties.
- Tenant isolation.
- Explicit administrative authorization.
- Secure configuration management.
- Auditable changes.
- Versioned configuration.
- Controlled environment promotion.
- No exposure of secrets in the browser.
- Backend-authoritative policy enforcement.

The frontend must distinguish between tenant administration and platform administration.

A tenant administrator must not automatically receive platform-wide administrative privileges.

# 3. Scope

## 3.1 In scope

- Integration catalogue.
- Connector configuration.
- Integration connection status.
- Integration health information.
- Tenant settings.
- User management.
- Role assignment.
- Permission visibility.
- Environment management.
- Platform configuration.
- Configuration history.
- Administrative audit views.

## 3.2 Out of scope

- Identity provider implementation.
- Enterprise credential storage.
- Connector runtime implementation.
- Policy engine implementation.
- Secrets manager implementation.
- Infrastructure provisioning.
- Automated deployment orchestration.

# 4. Navigation Architecture

The administration section should use the following navigation structure:

```text
Administration
├── Integrations
│   ├── Connector Catalogue
│   ├── Configured Integrations
│   └── Integration Details
│
├── Tenant Management
│   ├── Tenant Settings
│   ├── Users
│   ├── Roles
│   └── Permissions
│
├── Environments
│   ├── Environment Catalogue
│   ├── Environment Details
│   └── Environment Configuration
│
├── Platform Configuration
│   ├── General Settings
│   ├── Runtime Settings
│   ├── Model Configuration
│   └── Feature Flags
│
└── Audit
    ├── Administrative Events
    ├── Configuration Changes
    └── Access Events
```

Recommended routes:

```text
/app/integrations
/app/integrations/catalogue
/app/integrations/:integrationId

/app/admin/tenant
/app/admin/users
/app/admin/users/:userId
/app/admin/roles
/app/admin/roles/:roleId

/app/admin/environments
/app/admin/environments/:environmentId

/app/admin/configuration
/app/admin/configuration/:configurationId

/app/admin/audit
/app/admin/audit/:eventId
```

Routes are illustrative and must be aligned with the frontend routing conventions.

# 5. Integration Management

## 5.1 Objective

Integration Management provides a controlled interface for registering and managing enterprise connectivity.

The platform may integrate with:

- Source control systems.
- Issue management systems.
- Enterprise databases.
- Data platforms.
- Cloud services.
- Document management systems.
- Internal APIs.
- MCP servers.

Examples include GitHub, GitLab, Jira, SharePoint, and Power BI.

The Integration Layer remains responsible for connectivity, credentials, authorization, and execution.

The frontend only manages configuration through approved platform APIs.

## 5.2 Integration architecture

```mermaid
flowchart TD
    A[Administration UI] --> B[Integration Management API]
    B --> C[Integration Registry]
    B --> D[Policy Service]
    B --> E[Credential Broker]

    C --> F[Integration Layer]
    D --> F
    E --> F

    F --> G[Enterprise Connectors]
    G --> H[External Enterprise Systems]
```

## 5.3 Integration catalogue

Route:

```text
/app/integrations/catalogue
```

The catalogue presents supported connector types.

Example categories:

| Category | Examples |
|---|---|
| Source control | GitHub, GitLab |
| Project management | Jira |
| Collaboration | SharePoint |
| Data platforms | SQL databases, data warehouses |
| Cloud | AWS, Azure, GCP |
| MCP | Approved MCP servers |
| Internal APIs | Enterprise REST APIs |

The catalogue must display only integrations supported and enabled by the platform.

## 5.4 Catalogue UI

```text
IntegrationCataloguePage
├── PageHeader
├── CategoryFilter
├── SearchInput
├── IntegrationGrid
│   └── IntegrationCard
│       ├── IntegrationLogo
│       ├── IntegrationName
│       ├── Description
│       ├── Category
│       └── ConfigureAction
└── EmptyState
```

Each card should show:

- Integration name.
- Description.
- Category.
- Availability.
- Configuration action.

Do not imply that an integration is operational simply because its connector type is listed.

## 5.5 Configured integrations

Route:

```text
/app/integrations
```

Display:

| Field | Description |
|---|---|
| Integration | Connector name |
| Type | Connector category |
| Environment | Associated environment |
| Status | Current connection state |
| Authentication | Authentication method |
| Last health check | Latest check timestamp |
| Updated | Last configuration update |
| Actions | View or manage |

Suggested statuses:

- Draft.
- Configured.
- Connected.
- Degraded.
- Disconnected.
- Disabled.
- Error.

Status must come from backend state.

## 5.6 Integration configuration

The configuration interface should support:

- Integration name.
- Connector type.
- Environment association.
- Endpoint or tenant identifier where applicable.
- Authentication method.
- Permitted operations.
- Resource scope.
- Connection options.
- Health-check settings.

Sensitive credentials must never be entered into or persisted in ordinary frontend application state unless a specifically approved secure credential-entry flow requires temporary handling.

Prefer redirect-based OAuth or a backend-mediated secret-registration flow.

The backend must return a masked credential status, not the credential value.

Example:

```typescript
export interface IntegrationConfiguration {
  id: string;
  name: string;
  connector_type: string;
  environment_id: string;
  status: IntegrationStatus;
  authentication_method: string;
  credential_configured: boolean;
  permitted_operations: string[];
  updated_at: string;
}
```

## 5.7 Integration detail

```text
IntegrationDetailsPage
├── IntegrationHeader
├── StatusPanel
├── ConfigurationSummary
├── AuthenticationPanel
├── PermissionsPanel
├── HealthPanel
├── RecentActivityPanel
└── IntegrationActions
```

Supported actions may include:

- Edit configuration.
- Test connection.
- Enable.
- Disable.
- Rotate credentials through a secure flow.
- View activity.
- View audit history.

Actions must be displayed only when authorized.

## 5.8 Connection testing

The UI should submit a connection test request and display:

- Test status.
- Start time.
- Completion time.
- Sanitized diagnostic summary.
- Correlation ID.
- Failure reason category.

Never display raw credential values, authorization headers, or sensitive connector responses.

A test connection must not execute business operations or mutate external resources.

## 5.9 Integration security requirements

- Connector credentials are managed by the credential broker or approved secrets manager.
- Integration permissions are explicitly configured.
- Agents cannot bypass the Integration Layer.
- MCP tool availability does not imply authorization.
- Every tool invocation is authorized at execution time.
- Integration access is scoped by tenant, environment, identity, resource, and operation.
- Connector configuration changes are audited.
- Connection tests are rate-limited.
- Integration disablement must be enforced by the backend.

# 6. Tenant Administration

## 6.1 Objective

Tenant administration provides controlled management of tenant-level platform settings.

Tenant configuration must be isolated from platform-wide configuration.

Route:

```text
/app/admin/tenant
```

## 6.2 Tenant settings page

```text
TenantSettingsPage
├── TenantHeader
├── GeneralSettings
├── SecuritySettings
├── UsageSettings
├── RetentionSettings
├── FeatureSettings
└── SaveActions
```

Potential settings:

| Category | Configuration |
|---|---|
| General | Tenant name, description |
| Security | Session and authentication policies |
| Usage | Execution and concurrency quotas |
| FinOps | Budget thresholds |
| Data | Retention and classification defaults |
| Integrations | Allowed connector categories |
| Features | Enabled platform capabilities |

Not every setting must be editable by tenant administrators.

Each field must have an explicit authorization and ownership definition.

## 6.3 Tenant context

The frontend must use the trusted tenant context established by authentication and backend authorization.

It must not allow arbitrary tenant identifiers to be supplied as a way to gain access to another tenant.

When a user switches tenant context:

- Clear tenant-specific cached data.
- Close active event streams.
- Reset tenant-specific selections.
- Revalidate permissions.
- Reload the appropriate tenant context.

# 7. User Management

## 7.1 Objective

User Management allows authorized administrators to inspect and manage tenant membership.

Route:

```text
/app/admin/users
```

## 7.2 User catalogue

```text
UserManagementPage
├── PageHeader
├── UserToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   ├── RoleFilter
│   └── InviteUserButton
├── UserTable
│   ├── UserIdentityCell
│   ├── EmailCell
│   ├── RoleCell
│   ├── StatusCell
│   ├── LastActivityCell
│   └── ActionsMenu
└── Pagination
```

Columns:

- Name.
- Email.
- Assigned roles.
- Membership status.
- Last activity, if available and permitted.
- Actions.

## 7.3 User invitation

The invitation workflow should support:

1. Enter email address.
2. Select tenant role or roles.
3. Review the requested permissions summary.
4. Submit invitation.
5. Display invitation status.

The backend must validate that the inviter can assign the selected roles.

The frontend must not allow users to grant themselves additional privileges.

## 7.4 User detail

Display:

- User identity.
- Tenant membership.
- Assigned roles.
- Membership status.
- Invitation status.
- Relevant access history, subject to permissions.

Supported administrative actions:

- Change role assignment.
- Suspend membership.
- Reactivate membership.
- Revoke membership.

Sensitive actions should require confirmation and an audit record.

# 8. Role and Permission Management

## 8.1 Objective

Role management provides visibility and controlled administration of access permissions.

The platform uses RBAC combined with ABAC.

RBAC provides role-based permissions.

ABAC evaluates contextual attributes such as:

- Tenant.
- Environment.
- Resource.
- Operation.
- Resource classification.
- Identity type.
- Risk level.

## 8.2 Role catalogue

```text
RoleManagementPage
├── PageHeader
├── RoleTable
│   ├── RoleName
│   ├── Description
│   ├── PermissionCount
│   ├── AssignedUsers
│   └── Actions
└── CreateRoleAction
```

## 8.3 Role detail

```text
RoleDetailsPage
├── RoleHeader
├── RoleInformation
├── PermissionGroups
├── AssignedUsers
├── RoleChangeHistory
└── Actions
```

Example permission groups:

- Agent management.
- Workflow management.
- Execution operations.
- Trace visibility.
- Approval management.
- Integration management.
- Tenant administration.
- Audit access.

## 8.4 Permission model

Permissions should use stable identifiers.

Example:

```text
agents.read
agents.create
agents.update
agents.publish

workflows.read
workflows.create
workflows.update
workflows.publish

executions.read
executions.submit
executions.cancel

traces.read
traces.read_sensitive

approvals.read
approvals.decide

integrations.read
integrations.manage

tenant.settings.read
tenant.settings.update

users.read
users.manage

roles.read
roles.manage

audit.read
```

This list is illustrative. The backend permission registry is authoritative.

## 8.5 Role assignment controls

The UI must:

- Show effective permissions where available.
- Identify privileged roles.
- Prevent unauthorized assignment attempts.
- Require confirmation for high-impact changes.
- Display the result of role changes.
- Refresh authorization context after relevant changes.

A hidden button is not an authorization mechanism.

# 9. Environment Management

## 9.1 Objective

Environment Management provides administrative visibility and controlled configuration of execution environments.

Typical environments:

- Development.
- Testing.
- Staging.
- Production.

Environments are security and configuration boundaries, not just labels.

## 9.2 Environment catalogue

Route:

```text
/app/admin/environments
```

Display:

- Environment name.
- Environment type.
- Status.
- Enabled capabilities.
- Integration count.
- Last configuration update.
- Actions.

## 9.3 Environment detail

```text
EnvironmentDetailsPage
├── EnvironmentHeader
├── EnvironmentSummary
├── RuntimeConfiguration
├── IntegrationAssociations
├── ModelConfiguration
├── QuotaConfiguration
├── SecurityPolicySummary
├── ChangeHistory
└── Actions
```

## 9.4 Environment configuration

Configuration may include:

- Allowed models.
- LLM Gateway routing policy.
- Execution limits.
- Connector availability.
- Resource quotas.
- Data classification rules.
- Retention configuration.
- Environment-specific guardrails.

Production configuration changes must follow the platform's approved change-management process.

The UI must not offer direct modification of protected infrastructure secrets.

## 9.5 Environment promotion

If configuration promotion is supported, use a controlled promotion model:

```mermaid
flowchart TD
    A[Development Configuration] --> B[Validation]
    B --> C[Staging]
    C --> D[Integration and Security Tests]
    D --> E[Authorized Review]
    E --> F[Production Promotion]
    F --> G[Post-Promotion Verification]
    G --> H[Audit Record]
```

Promotion must preserve configuration version identity and provide a way to inspect the proposed change.

# 10. Platform Configuration

## 10.1 Objective

Platform Configuration provides authorized administrators with controlled access to platform-level settings.

Platform-wide settings must be separated from tenant settings.

Only explicitly authorized platform administrators may access this area.

## 10.2 Configuration categories

| Category | Examples |
|---|---|
| General | Platform name and defaults |
| Runtime | Execution defaults and limits |
| Models | Approved model catalogue |
| Routing | LLM Gateway routing policy |
| Features | Feature flags |
| Observability | Telemetry configuration |
| Retention | Platform retention defaults |
| Security | Platform security defaults |

## 10.3 Configuration detail

Each configuration should display:

- Name.
- Description.
- Current value, if visible.
- Scope.
- Configuration version.
- Last updated by.
- Last updated timestamp.
- Applicable environment.
- Change history.

Secrets must never be displayed as configuration values.

## 10.4 Configuration lifecycle

Configuration changes should follow:

1. Load current configuration.
2. Create a proposed change.
3. Validate schema and constraints.
4. Display a change summary.
5. Obtain required authorization or approval.
6. Submit the change.
7. Receive backend result.
8. Refresh effective configuration.
9. Display audit reference.

Where supported, use optimistic concurrency with ETags or version identifiers.

A stale configuration update must return a conflict rather than silently overwrite a newer version.

# 11. Administrative Audit

## 11.1 Objective

The Audit interface provides authorized users with visibility into administrative and security-relevant changes.

It is a read interface over authoritative backend audit records.

The frontend must never modify or delete immutable audit records.

## 11.2 Audit catalogue

Route:

```text
/app/admin/audit
```

Display:

- Timestamp.
- Actor.
- Tenant.
- Action.
- Resource.
- Result.
- Correlation ID.

Filters:

- Date range.
- Actor.
- Event category.
- Resource type.
- Result.
- Environment.

## 11.3 Event categories

Examples:

- User invited.
- User suspended.
- Role changed.
- Integration configured.
- Integration disabled.
- Environment updated.
- Model configuration changed.
- Policy changed.
- Approval decision recorded.
- Administrative access denied.

## 11.4 Audit detail

Display authorized event metadata:

- Event identifier.
- Timestamp.
- Actor identity.
- Action.
- Resource reference.
- Previous and new configuration references where permitted.
- Result.
- Reason code.
- Correlation ID.

Avoid exposing secrets, raw credentials, or sensitive payloads.

# 12. Frontend Component Architecture

Recommended structure:

```text
frontend/src/features/
├── integrations/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── schemas/
│   └── types/
│
├── administration/
│   ├── tenant/
│   ├── users/
│   ├── roles/
│   ├── environments/
│   ├── configuration/
│   └── audit/
│
└── shared/
    ├── components/
    ├── hooks/
    └── types/
```

Each feature should own its:

- API adapter.
- TypeScript models.
- Query hooks.
- Form schemas.
- Components.
- Pages.
- Tests.

Shared components must not contain tenant-specific business logic.

# 13. State Management

Use the existing frontend state-management conventions:

| State | Owner |
|---|---|
| Integration catalogue | TanStack Query |
| Integration details | TanStack Query |
| User catalogue | TanStack Query |
| Role details | TanStack Query |
| Environment configuration | TanStack Query |
| Audit results | TanStack Query |
| Form state | React Hook Form |
| Form validation | Zod |
| Temporary UI state | React state |
| Shared tenant context | Existing application context/store |

After administrative mutations:

- Invalidate affected queries.
- Refresh effective permissions when required.
- Refresh configuration versions.
- Avoid optimistic updates for high-risk security operations unless consistency guarantees are explicit.

# 14. API Integration

The frontend must use the shared API client.

Proposed API resources:

## 14.1 Integrations

```http
GET    /api/v1/integrations
GET    /api/v1/integrations/catalogue
GET    /api/v1/integrations/{id}
POST   /api/v1/integrations
PATCH  /api/v1/integrations/{id}
POST   /api/v1/integrations/{id}/test
POST   /api/v1/integrations/{id}/enable
POST   /api/v1/integrations/{id}/disable
```

## 14.2 Tenant and users

```http
GET    /api/v1/tenant
PATCH  /api/v1/tenant

GET    /api/v1/users
GET    /api/v1/users/{id}
POST   /api/v1/users/invitations
PATCH  /api/v1/users/{id}
POST   /api/v1/users/{id}/suspend
POST   /api/v1/users/{id}/reactivate
```

## 14.3 Roles

```http
GET    /api/v1/roles
GET    /api/v1/roles/{id}
POST   /api/v1/roles
PATCH  /api/v1/roles/{id}
GET    /api/v1/permissions
```

## 14.4 Environments

```http
GET    /api/v1/environments
GET    /api/v1/environments/{id}
PATCH  /api/v1/environments/{id}
GET    /api/v1/environments/{id}/configuration
```

## 14.5 Configuration

```http
GET    /api/v1/configuration
GET    /api/v1/configuration/{id}
POST   /api/v1/configuration/changes
GET    /api/v1/configuration/{id}/history
```

## 14.6 Audit

```http
GET    /api/v1/audit/events
GET    /api/v1/audit/events/{id}
```

These are proposed contracts. The approved OpenAPI specification remains authoritative.

# 15. Mutation Safety and Error Handling

Administrative changes must use safe mutation patterns.

Requirements:

- Idempotency for operations where duplicate requests could create duplicate effects.
- ETags or version checks for configuration updates.
- Explicit confirmation for high-impact operations.
- Structured API errors.
- Clear distinction between validation, authorization, conflict, and infrastructure errors.
- Reconciliation after unknown outcomes.
- Audit references after successful changes where available.

Do not assume a timeout means an administrative operation failed.

For example, after a user suspension request times out, retrieve the user's current membership status before attempting another mutation.

# 16. Security and Privacy

## 16.1 Authentication

Use the existing OIDC authentication architecture.

The frontend must not store long-lived access tokens in localStorage.

Prefer the established Backend-for-Frontend session architecture where applicable.

## 16.2 Authorization

- Apply permission-aware navigation.
- Apply permission-aware actions.
- Enforce permissions on every backend request.
- Distinguish tenant administrators from platform administrators.
- Restrict sensitive audit and configuration fields.
- Revalidate permissions after role or tenant changes.

## 16.3 Secret handling

- Never expose secrets in API responses.
- Never write secrets to browser logs.
- Never persist credentials in application state.
- Do not include credentials in URLs.
- Do not expose credentials in error messages.
- Use backend-managed secret registration and rotation flows.

## 16.4 Tenant isolation

- Scope all tenant data by trusted backend identity.
- Clear tenant-specific caches on tenant switch.
- Avoid stale cross-tenant data in UI components.
- Close subscriptions and reset state when context changes.
- Never infer tenant authorization from a client-side selector.

## 16.5 Auditability

Administrative mutations must be recorded by the backend.

The frontend should display audit references and relevant history without becoming the source of audit truth.

# 17. UX and Accessibility

All administration pages must follow the existing design system.

Requirements:

- Consistent page headers and actions.
- Search and filtering.
- Pagination for large datasets.
- Clear status indicators.
- Loading, empty, and error states.
- Confirmation dialogs for high-impact actions.
- Keyboard-accessible controls.
- Accessible form labels and errors.
- WCAG 2.2 AA alignment.
- Responsive layouts.

Avoid presenting technical connector errors without a useful explanation or correlation reference.

# 18. Testing Strategy

## 18.1 Integration tests

- Load integration catalogue.
- Configure an integration.
- Test connection.
- Handle connection failure.
- Disable an integration.
- Verify credential masking.

## 18.2 Tenant administration tests

- Load tenant settings.
- Update permitted settings.
- Reject unauthorized updates.
- Verify tenant context isolation.

## 18.3 User and role tests

- Invite user.
- Change role assignment.
- Suspend membership.
- Prevent unauthorized role escalation.
- Refresh permissions after changes.

## 18.4 Environment tests

- Load environment catalogue.
- Update configuration.
- Detect stale configuration.
- Display change history.
- Prevent unauthorized production changes.

## 18.5 Audit tests

- Retrieve audit events.
- Filter events.
- Inspect event details.
- Verify sensitive fields are not displayed.
- Verify unauthorized access is rejected.

# 19. Implementation Backlog

| ID | Work item | Priority |
|---|---|---|
| FE-ADM-01 | Integration catalogue | P1 |
| FE-ADM-02 | Configured integration list | P1 |
| FE-ADM-03 | Integration configuration form | P1 |
| FE-ADM-04 | Connection testing | P1 |
| FE-ADM-05 | Integration lifecycle actions | P1 |
| FE-ADM-06 | Tenant settings page | P1 |
| FE-ADM-07 | User catalogue | P1 |
| FE-ADM-08 | User invitation and membership management | P1 |
| FE-ADM-09 | Role catalogue | P1 |
| FE-ADM-10 | Permission visibility | P1 |
| FE-ADM-11 | Environment catalogue | P1 |
| FE-ADM-12 | Environment configuration | P1 |
| FE-ADM-13 | Platform configuration | P2 |
| FE-ADM-14 | Configuration history | P1 |
| FE-ADM-15 | Audit catalogue | P1 |
| FE-ADM-16 | Audit detail | P1 |
| FE-ADM-17 | Administrative security tests | P0 |

# 20. Delivery Sequence

## Phase 1 — Integration Visibility

- Integration catalogue.
- Configured integrations.
- Integration details.
- Health status.

## Phase 2 — Tenant Administration

- Tenant settings.
- User catalogue.
- User invitation.
- Membership management.
- Role visibility.

## Phase 3 — Environment Administration

- Environment catalogue.
- Environment details.
- Configuration visibility.
- Controlled configuration updates.

## Phase 4 — Platform Administration

- Platform settings.
- Model configuration visibility.
- Feature flags.
- Configuration history.

## Phase 5 — Audit

- Administrative audit catalogue.
- Event details.
- Search and filters.
- Audit correlation.

Security, authorization, tenant isolation, and audit requirements are mandatory from the first phase, not deferred until the final phase.

# 21. Definition of Done

The implementation is complete when:

- Integration catalogue is available.
- Integration configuration uses approved backend APIs.
- Credentials are never exposed in the frontend.
- Tenant administration is isolated.
- User and role management respect authorization boundaries.
- Environment configuration uses version-aware updates.
- Platform administration is restricted to authorized administrators.
- Audit records are accessible according to permissions.
- Administrative changes are auditable.
- Unknown mutation outcomes are reconciled.
- Sensitive actions require explicit confirmation.
- Automated tests cover authorization and tenant isolation.
- Accessibility and responsive behavior are validated.

# 22. Open Architecture Decisions

1. Should integration configuration be managed by tenant administrators, platform administrators, or both depending on connector type?
2. Should custom roles be supported in the MVP, or should the first release use predefined roles?
3. Should tenant administrators be allowed to configure model availability?
4. Should production environment changes require approval by a second administrator?
5. Should configuration promotion be part of the initial platform release?
6. Which audit events should be available to tenant administrators?
7. Should platform-wide configuration have a dedicated administrative application or remain within the main frontend?
8. Which integration authentication methods are supported initially?
9. Should integration health checks run automatically or only on demand?
10. What is the authoritative source for user identity and tenant membership?

# 23. Final Architecture Decision

The Agent Harness administration frontend will be implemented as feature-oriented modules within the main React application.

Integration Management, Tenant Administration, Environment Management, Platform Configuration, and Audit will remain distinct functional areas with explicit permission boundaries.

The frontend will manage configuration through platform APIs only. Credentials and enterprise connectivity remain the responsibility of the Integration Layer and credential broker.

Tenant administrators and platform administrators will have separate authorization scopes.

All sensitive changes will be validated and authorized by the backend, protected against stale or duplicate mutations, and recorded in the authoritative audit system.

This approach provides a secure administrative experience while preserving the Agent Harness separation of concerns and enterprise governance model.
