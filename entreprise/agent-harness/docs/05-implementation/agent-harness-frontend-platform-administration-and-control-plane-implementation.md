# Agent Harness Frontend Platform Administration & Control Plane Implementation

**Document ID:** DOC-119  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Platform Administration

---

# 1. Purpose

This document defines the frontend implementation for Platform Administration and the Control Plane in Agent Harness.

The module provides centralized administration for:

- Tenant lifecycle management.
- Platform users and identities.
- Roles and permissions.
- Platform service catalogues.
- Agent and workflow catalogues.
- Model provider administration.
- Integration administration.
- Platform configuration.
- Environment administration.
- Resource quotas and limits.
- Operational controls.
- Platform health.
- Administrative audit.
- Privileged access management.

The module must support platform administrators, security administrators, tenant administrators, operations administrators, and governance administrators.

# 2. Architectural Principles

1. The Control Plane and Execution Plane must remain logically separated.
2. Platform administration must not automatically grant access to tenant business data.
3. Administrative permissions must follow least privilege.
4. Privileged actions must be auditable.
5. Tenant isolation must be enforced by backend services.
6. Administrative APIs must enforce resource-level authorization.
7. Sensitive administrative actions must require additional controls.
8. Configuration changes must be versioned where applicable.
9. Operational controls must not bypass security policies.
10. Platform health must be observable independently from individual executions.
11. The frontend must not directly access worker processes or infrastructure management interfaces.
12. Administrative operations must support idempotency and safe retry behavior.

# 3. Control Plane and Execution Plane Separation

The frontend must clearly distinguish administrative functions from execution operations.

## 3.1 Control Plane responsibilities

- Tenant administration.
- User and role administration.
- Platform configuration.
- Agent and workflow catalogue management.
- Model provider configuration.
- Integration administration.
- Policy administration.
- Quota and budget administration.
- Environment configuration.
- Platform health.
- Administrative audit.

## 3.2 Execution Plane responsibilities

- Agent execution.
- Workflow orchestration.
- Tool execution.
- LLM invocation.
- Integration operations.
- Runtime state management.
- Artifact generation.
- Execution event processing.

## 3.3 Frontend interaction model

The frontend communicates with the Control Plane through authorized platform APIs.

Execution monitoring is exposed through controlled operational APIs.

The frontend must never directly:

- Connect to worker containers.
- Access internal message brokers.
- Query internal databases.
- Connect to LLM providers using platform credentials.
- Execute infrastructure commands.
- Bypass the Integration Layer.

# 4. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/administration/
├── api/
│   ├── administration-api.ts
│   ├── tenants-api.ts
│   ├── users-api.ts
│   ├── roles-api.ts
│   ├── permissions-api.ts
│   ├── catalogues-api.ts
│   ├── platform-settings-api.ts
│   ├── environments-api.ts
│   ├── service-health-api.ts
│   ├── operational-controls-api.ts
│   └── administrative-audit-api.ts
├── components/
│   ├── tenant-table.tsx
│   ├── tenant-details-panel.tsx
│   ├── tenant-lifecycle-dialog.tsx
│   ├── user-table.tsx
│   ├── role-editor.tsx
│   ├── permission-matrix.tsx
│   ├── catalogue-table.tsx
│   ├── model-provider-card.tsx
│   ├── platform-settings-form.tsx
│   ├── service-health-card.tsx
│   ├── operational-control-panel.tsx
│   ├── privileged-action-dialog.tsx
│   └── administrative-audit-table.tsx
├── hooks/
│   ├── use-tenants.ts
│   ├── use-users.ts
│   ├── use-roles.ts
│   ├── use-permissions.ts
│   ├── use-catalogues.ts
│   ├── use-platform-settings.ts
│   ├── use-service-health.ts
│   ├── use-operational-controls.ts
│   └── use-administrative-audit.ts
├── pages/
│   ├── administration-dashboard-page.tsx
│   ├── tenants-page.tsx
│   ├── tenant-details-page.tsx
│   ├── users-page.tsx
│   ├── roles-and-permissions-page.tsx
│   ├── catalogues-page.tsx
│   ├── model-providers-page.tsx
│   ├── platform-settings-page.tsx
│   ├── environments-page.tsx
│   ├── platform-health-page.tsx
│   ├── operational-controls-page.tsx
│   ├── privileged-access-page.tsx
│   └── administrative-audit-page.tsx
├── schemas/
├── types/
└── utils/
```

# 5. Main Navigation

```text
Platform Administration
├── Overview
├── Tenants
├── Users
├── Roles & Permissions
├── Catalogues
├── Model Providers
├── Integrations
├── Platform Settings
├── Environments
├── Platform Health
├── Operational Controls
├── Privileged Access
└── Administrative Audit
```

The navigation must be permission-aware.

Users must not see administrative functions they are not authorized to access.

# 6. Administration Dashboard

The administration dashboard provides a consolidated view of platform status.

## 6.1 Summary metrics

Display:

- Total tenants.
- Active tenants.
- Suspended tenants.
- Total registered users.
- Active users.
- Active agents.
- Active workflows.
- Registered model providers.
- Registered integrations.
- Active worker pools.
- Platform health status.
- Pending administrative approvals.
- Recent security events.

## 6.2 Platform health visualization

Display health information for:

- API services.
- Workflow services.
- Agent workers.
- Integration workers.
- Message broker.
- PostgreSQL.
- Redis.
- Object storage.
- LLM Gateway.
- Observability services.

Health information must be sourced from backend health APIs.

The frontend must distinguish:

- Healthy.
- Degraded.
- Unavailable.
- Unknown.

Unknown health must not be presented as healthy.

# 7. Tenant Management

Tenant Management provides administration of tenant lifecycle and platform access.

## 7.1 Tenant inventory

Recommended columns:

| Column | Description |
|---|---|
| Tenant ID | Unique tenant identifier |
| Name | Tenant name |
| Status | Lifecycle status |
| Plan | Service plan or tier |
| Users | Number of users |
| Agents | Number of registered agents |
| Executions | Usage summary |
| Created | Creation date |
| Actions | Authorized operations |

## 7.2 Tenant creation

The tenant registration process should include:

1. Tenant name and identifier.
2. Business metadata.
3. Tenant administrator assignment.
4. Default role configuration.
5. Initial resource quotas.
6. Budget configuration.
7. Approved model availability.
8. Integration availability.
9. Data residency configuration where supported.
10. Tenant activation.

Tenant creation must be a backend-controlled operation.

## 7.3 Tenant lifecycle

Recommended states:

```text
PENDING
   |
   v
PROVISIONING
   |
   v
ACTIVE
   |
   +----> SUSPENDED
   |
   +----> DEACTIVATING
   |
   v
DEPROVISIONED
```

The frontend must display the current state and permitted transitions.

## 7.4 Tenant details

Display:

- Tenant identity.
- Lifecycle status.
- Tenant administrator.
- User count.
- Assigned roles.
- Enabled services.
- Resource quotas.
- Budget configuration.
- Model availability.
- Integration availability.
- Environment configuration.
- Audit history.

## 7.5 Tenant suspension

Suspension must follow explicit backend policy.

The confirmation interface should explain:

- Affected users.
- Admission-control behavior.
- Active execution handling.
- Integration access implications.
- Data retention implications.

Suspension must not silently delete tenant data.

The treatment of already-running workflows must be explicitly defined by backend policy.

# 8. User and Identity Administration

User administration provides visibility into platform identities and their access.

## 8.1 User inventory

Display:

- User identifier.
- Display name.
- Email where authorized.
- Tenant.
- Identity provider.
- Account status.
- Assigned roles.
- Last authentication timestamp.

## 8.2 User administration

Authorized administrators may:

- Assign tenant membership.
- Assign roles.
- Remove tenant membership.
- Suspend platform access where permitted.
- Inspect access history.
- Initiate approved identity lifecycle operations.

Authentication credentials remain managed by the configured identity provider.

The frontend must not manage user passwords directly.

## 8.3 Identity types

The administration interface should distinguish:

1. Human identities.
2. Agent identities.
3. Workload identities.
4. Connector identities.

These identities have different authorization and lifecycle requirements.

# 9. Roles and Permissions

The platform uses RBAC combined with ABAC.

## 9.1 Initial administrative roles

| Role | Primary responsibility |
|---|---|
| Platform Admin | Platform-level administration |
| Security Admin | Security configuration and investigation |
| Tenant Admin | Tenant-level administration |
| Operations Admin | Platform operational management |
| Governance Admin | Policies and governance |
| Business User | Authorized business operations |

Additional roles may be introduced as platform capabilities evolve.

## 9.2 Permission matrix

The frontend should provide a permission matrix displaying:

- Role.
- Resource.
- Action.
- Scope.
- Environment.
- Permission status.

Examples of actions:

- View.
- Create.
- Update.
- Delete.
- Approve.
- Promote.
- Suspend.
- Configure.
- Export.
- Investigate.

## 9.3 Authorization presentation

The frontend may hide unavailable actions and explain access restrictions.

However, hiding an action is not authorization enforcement.

All operations must be checked by backend services.

# 10. Platform Catalogues

Platform catalogues provide approved reusable resources.

## 10.1 Catalogue categories

Support:

- Agent templates.
- Workflow templates.
- Tool definitions.
- Model profiles.
- Integration connectors.
- Evaluation templates.
- Guardrail policies.
- Knowledge templates.

## 10.2 Catalogue management

Authorized administrators may:

- Register catalogue entries.
- Publish entries.
- Deprecate entries.
- Inspect versions.
- Define availability scope.
- Configure tenant visibility.

Published catalogue versions should be immutable.

## 10.3 Catalogue visibility

Support:

- Platform-wide entries.
- Tenant-specific entries.
- Restricted administrative entries.

Tenant visibility must be enforced by backend authorization.

# 11. Model Provider Administration

The platform administrator must be able to inspect approved model providers.

## 11.1 Provider inventory

Display:

- Provider name.
- Provider type.
- Status.
- Approved models.
- Available regions.
- Configured rate limits.
- Last health check.
- Configuration version.

## 11.2 Provider configuration

Authorized users may configure:

- Provider endpoint references.
- Approved model identifiers.
- Provider-specific limits.
- Availability by environment.
- Data classification restrictions.
- Routing eligibility.

Provider credentials must be managed through the approved secrets manager.

The frontend must only display credential references and connection status.

## 11.3 Model availability

Model availability should be controlled through approved model profiles and policy configuration.

The frontend must not enable a model merely because a provider API reports that it exists.

# 12. Integration Administration

Integration administration must integrate with the Enterprise Integration Layer.

Display:

- Connector catalogue.
- Registered integrations.
- Connector health.
- Enabled tenants.
- Approved operations.
- Configuration versions.
- Credential reference status.
- Last successful connection.

The frontend must not expose connector secrets or allow unrestricted direct connector configuration.

All integration access remains mediated by the Integration Layer.

# 13. Platform Settings

Platform Settings provides controlled access to platform-level configuration.

## 13.1 Configuration categories

Examples:

- Global execution defaults.
- Maximum execution duration.
- Global resource limits.
- Default retry policy.
- Admission-control settings.
- Platform-wide feature availability.
- Default observability settings.
- Default retention settings.
- Approved provider policies.

## 13.2 Configuration lifecycle

```text
DRAFT
  |
  v
VALIDATION
  |
  v
APPROVAL
  |
  v
PUBLICATION
  |
  v
ACTIVE
```

Sensitive configuration changes must follow release and approval governance.

Mandatory security controls cannot be disabled through ordinary platform settings.

# 14. Environment Administration

Display:

- Environment identifier.
- Environment type.
- Environment status.
- Active release.
- Deployment status.
- Service health.
- Available model providers.
- Available integrations.
- Resource configuration.

Environment administration must integrate with DOC-118.

The frontend must not independently manage infrastructure deployment.

# 15. Platform Health

Platform Health provides an operational overview of the Control Plane and Execution Plane.

## 15.1 Service health inventory

Display:

| Service | Health | Version | Last check |
|---|---|---|---|
| Control Plane API | Healthy | Version | Timestamp |
| Workflow Engine | Healthy | Version | Timestamp |
| Agent Workers | Degraded | Version | Timestamp |
| Integration Layer | Healthy | Version | Timestamp |
| LLM Gateway | Healthy | Version | Timestamp |
| Message Broker | Healthy | Version | Timestamp |

Values are illustrative.

## 15.2 Service details

Display:

- Service name.
- Service type.
- Health status.
- Deployment version.
- Environment.
- Dependency status.
- Last health check.
- Related incidents.
- Operational metrics.

Detailed infrastructure diagnostics must be restricted to authorized operators.

# 16. Operational Controls

Operational Controls allow authorized operators to manage platform execution capacity and recovery.

## 16.1 Supported controls

Depending on backend capabilities:

- Pause new execution admission.
- Resume execution admission.
- Drain worker pools.
- Enable maintenance mode.
- Inspect queue health.
- Inspect dead-letter queues.
- Retry eligible failed operations.
- Cancel eligible executions.
- Initiate approved recovery procedures.

## 16.2 Operational control workflow

Every privileged action must follow:

1. Check authorization.
2. Display action scope.
3. Display expected impact.
4. Require confirmation.
5. Submit idempotent request.
6. Display backend operation status.
7. Record audit event.

## 16.3 Execution recovery

Retry operations must not blindly replay non-idempotent external side effects.

The backend must reconcile operation state and determine whether a retry is safe.

The frontend must display recovery eligibility and backend-provided reasons.

# 17. Privileged Access Management

The platform must support controlled privileged access.

## 17.1 Privileged access capabilities

Support visibility into:

- Privileged roles.
- Temporary access grants.
- Access expiry.
- Break-glass sessions.
- Access justification.
- Approval status.
- Administrative session history.

## 17.2 Just-in-time access

Where supported, administrators should request time-limited privileged access.

The request should include:

- Requested role.
- Scope.
- Duration.
- Business justification.
- Approval requirement.

Privileged access must expire automatically.

## 17.3 Break-glass access

Break-glass access must be restricted to defined emergency procedures.

The frontend must require:

- Explicit justification.
- Strong authentication.
- Scope selection.
- Time limitation.
- Audit recording.
- Post-event review.

Break-glass access must not silently bypass all security controls.

# 18. Administrative Audit

Administrative Audit provides searchable records of platform administration.

## 18.1 Audited operations

Include:

- Tenant creation.
- Tenant suspension.
- User membership changes.
- Role assignment.
- Permission changes.
- Model provider configuration.
- Integration changes.
- Platform configuration changes.
- Operational controls.
- Privileged access requests.
- Break-glass sessions.
- Environment administration.

## 18.2 Audit inventory

Display:

- Event ID.
- Actor.
- Tenant scope.
- Action.
- Resource.
- Timestamp.
- Result.
- Correlation ID.

## 18.3 Audit details

Display:

- Previous state.
- New state.
- Request context.
- Approval reference.
- Reason.
- Outcome.
- Related execution or deployment.

Sensitive information must be redacted.

Audit records must be immutable from the frontend.

# 19. API Integration

Illustrative endpoints:

```http
GET    /api/v1/admin/dashboard

GET    /api/v1/admin/tenants
POST   /api/v1/admin/tenants
GET    /api/v1/admin/tenants/{tenant_id}
PATCH  /api/v1/admin/tenants/{tenant_id}
POST   /api/v1/admin/tenants/{tenant_id}/suspend
POST   /api/v1/admin/tenants/{tenant_id}/activate

GET    /api/v1/admin/users
GET    /api/v1/admin/users/{user_id}
POST   /api/v1/admin/users/{user_id}/roles

GET    /api/v1/admin/roles
GET    /api/v1/admin/permissions
GET    /api/v1/admin/roles/{role_id}/permissions

GET    /api/v1/admin/catalogues
POST   /api/v1/admin/catalogues
GET    /api/v1/admin/catalogues/{catalogue_id}

GET    /api/v1/admin/model-providers
GET    /api/v1/admin/integrations

GET    /api/v1/admin/settings
PATCH  /api/v1/admin/settings

GET    /api/v1/admin/environments

GET    /api/v1/admin/health
GET    /api/v1/admin/health/services/{service_id}

POST   /api/v1/admin/operations/admission/pause
POST   /api/v1/admin/operations/admission/resume
POST   /api/v1/admin/operations/workers/drain
GET    /api/v1/admin/operations/status/{operation_id}

GET    /api/v1/admin/privileged-access
POST   /api/v1/admin/privileged-access/requests

GET    /api/v1/admin/audit
GET    /api/v1/admin/audit/{event_id}
```

These endpoints are illustrative and must follow the common platform API standards.

All administrative APIs must enforce backend authorization and audit requirements.

# 20. Frontend State Management

Use TanStack Query for:

- Tenant inventory.
- User inventory.
- Roles and permissions.
- Catalogues.
- Model providers.
- Integrations.
- Platform settings.
- Environment information.
- Service health.
- Operational control status.
- Privileged access.
- Administrative audit.

Use Zustand for:

- Selected tenant.
- Administration filters.
- Selected environment.
- Permission matrix view state.

Use React Hook Form and Zod for:

- Tenant registration.
- Role assignment.
- Platform settings.
- Privileged access requests.
- Operational action confirmation.

Sensitive information must not be persisted unnecessarily in browser storage.

# 21. Error Handling

The frontend must handle:

- Unauthorized administrative operation.
- Tenant lifecycle conflict.
- Concurrent configuration update.
- Invalid role assignment.
- Platform service unavailable.
- Operational control failure.
- Worker drain timeout.
- Privileged access expiration.
- Audit retrieval failure.
- Unknown operation outcome.

Use the standardized error contract defined in DOC-108.

For privileged operations with uncertain outcomes, reconcile backend operation status before retrying.

# 22. Security and Privacy

Required controls:

- OIDC authentication.
- RBAC and ABAC.
- Least privilege.
- Tenant isolation.
- Separation of administrative and business-data access.
- Strong authentication for privileged operations.
- Time-limited elevated access.
- Break-glass audit.
- Secure configuration handling.
- Credential references only.
- Audit trail for administrative changes.
- Protected production controls.
- Restricted diagnostic visibility.

Platform administration must not automatically provide unrestricted access to tenant documents, prompts, execution artifacts, or business data.

# 23. Accessibility and Usability

The interface must support:

- Keyboard-accessible administration.
- Accessible data tables.
- Clear operational status.
- Accessible confirmation dialogs.
- Clear impact summaries.
- Accessible permission matrices.
- Screen-reader-friendly audit tables.
- Responsive administrative layouts.

High-risk operations must have explicit, understandable confirmation steps.

# 24. Testing Strategy

## Unit tests

- Tenant status mapping.
- Role and permission presentation.
- Service health mapping.
- Operational status mapping.
- Privileged access expiry.
- Audit event formatting.

## Component tests

- Tenant table.
- Tenant details.
- User table.
- Role editor.
- Permission matrix.
- Catalogue table.
- Model provider card.
- Service health card.
- Operational control panel.
- Privileged action dialog.
- Audit table.

## Integration tests

- Tenant management.
- User role assignment.
- Permission retrieval.
- Catalogue administration.
- Model provider retrieval.
- Platform settings.
- Service health.
- Operational control requests.
- Privileged access requests.
- Administrative audit retrieval.

## End-to-end tests

1. Open administration dashboard.
2. Inspect tenant inventory.
3. Create a tenant.
4. Assign a tenant administrator.
5. Inspect user roles.
6. Review permissions.
7. Inspect platform catalogues.
8. Inspect model provider status.
9. Inspect platform health.
10. Pause execution admission through an authorized operation.
11. Confirm operational status.
12. Resume admission.
13. Submit a privileged access request.
14. Inspect administrative audit history.

## Security tests

- Unauthorized platform administration.
- Cross-tenant administrative data access.
- Privilege escalation.
- Unauthorized tenant suspension.
- Unauthorized operational controls.
- Break-glass abuse.
- Sensitive configuration exposure.
- Credential exposure.
- Audit record modification.

# 25. Frontend Requirements

| ID | Requirement |
|---|---|
| ADM-FE-001 | Provide an administration dashboard |
| ADM-FE-002 | Manage tenant lifecycle |
| ADM-FE-003 | Display tenant details |
| ADM-FE-004 | Provide user administration |
| ADM-FE-005 | Display roles and permissions |
| ADM-FE-006 | Provide permission matrix visibility |
| ADM-FE-007 | Manage platform catalogues |
| ADM-FE-008 | Display model provider configuration |
| ADM-FE-009 | Display integration administration |
| ADM-FE-010 | Manage approved platform settings |
| ADM-FE-011 | Display environment information |
| ADM-FE-012 | Display platform health |
| ADM-FE-013 | Provide controlled operational actions |
| ADM-FE-014 | Support privileged access requests |
| ADM-FE-015 | Support break-glass audit visibility |
| ADM-FE-016 | Provide administrative audit search |
| ADM-FE-017 | Preserve Control Plane and Execution Plane separation |
| ADM-FE-018 | Enforce tenant isolation |
| ADM-FE-019 | Enforce role-aware presentation |
| ADM-FE-020 | Prevent unauthorized administrative operations |
| ADM-FE-021 | Protect sensitive platform configuration |
| ADM-FE-022 | Support real-time operational status |
| ADM-FE-023 | Support accessible administrative interfaces |
| ADM-FE-024 | Provide safe recovery from uncertain operations |
| ADM-FE-025 | Preserve administrative action traceability |

# 26. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| ADM-FE-01 | Administration Dashboard | Platform overview |
| ADM-FE-02 | Tenant Management | Tenant lifecycle |
| ADM-FE-03 | User Management | User administration |
| ADM-FE-04 | Roles & Permissions | Access administration |
| ADM-FE-05 | Catalogues | Platform catalogue |
| ADM-FE-06 | Model Providers | Provider administration |
| ADM-FE-07 | Integrations | Integration visibility |
| ADM-FE-08 | Platform Settings | Global configuration |
| ADM-FE-09 | Environments | Environment administration |
| ADM-FE-10 | Platform Health | Service health dashboard |
| ADM-FE-11 | Operational Controls | Controlled operations |
| ADM-FE-12 | Privileged Access | JIT and break-glass visibility |
| ADM-FE-13 | Administrative Audit | Audit explorer |
| ADM-FE-14 | Security | Administrative access controls |
| ADM-FE-15 | Testing | Administration module quality validation |

# 27. Definition of Done

The implementation is complete when:

- Administration dashboard is available.
- Tenant lifecycle can be managed.
- User administration is available.
- Roles and permissions can be inspected.
- Platform catalogues can be managed.
- Model providers and integrations can be inspected.
- Platform settings can be managed through controlled APIs.
- Environment status is visible.
- Platform health is available.
- Operational controls are permission-protected.
- Privileged access requests are supported.
- Administrative audit is searchable.
- Control Plane and Execution Plane boundaries are respected.
- Tenant isolation is verified.
- Security and accessibility tests pass.

# 28. Architecture Decisions to Confirm

1. **ADR-ADM-FE-01:** Tenant administration experience and lifecycle controls.
2. **ADR-ADM-FE-02:** User and role administration boundaries.
3. **ADR-ADM-FE-03:** Platform catalogue ownership and publication.
4. **ADR-ADM-FE-04:** Operational control confirmation and recovery experience.
5. **ADR-ADM-FE-05:** Privileged access and break-glass experience.
6. **ADR-ADM-FE-06:** Separation of administrative and business-data access.

# 29. Final Architecture Decision

Agent Harness will provide a dedicated Platform Administration frontend module.

The module will manage tenant lifecycle, identities, roles, permissions, platform catalogues, model providers, integrations, platform settings, environments, operational controls, privileged access, and administrative audit.

The Control Plane will remain logically separate from the Execution Plane.

Administrative access will not automatically grant unrestricted access to tenant business data.

**The Control Plane governs the platform; it must not become an unrestricted gateway into every tenant's data and executions.**
