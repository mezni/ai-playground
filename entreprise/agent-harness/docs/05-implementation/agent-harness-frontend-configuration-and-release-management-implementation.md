# Agent Harness Frontend Configuration & Release Management Implementation

**Document ID:** DOC-118  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Configuration and Release Management

---

# 1. Purpose

This document defines the frontend implementation for Configuration and Release Management in Agent Harness.

The module provides a centralized interface for managing configuration assets, environments, immutable versions, release manifests, validation, approvals, promotion, deployment visibility, and rollback.

Users must be able to:

- Browse configuration assets.
- Create and edit configuration drafts.
- Inspect version history.
- Compare configuration versions.
- Validate configuration changes.
- Review security and governance findings.
- Manage environments.
- Create release manifests.
- Inspect release dependencies.
- Submit releases for approval.
- Promote releases between environments.
- Monitor deployment progress.
- Detect configuration drift.
- Roll back eligible releases.
- Inspect release history and audit records.

# 2. Architectural Principles

1. Configuration assets are versioned.
2. Published versions are immutable.
3. Releases reference exact configuration versions.
4. Release manifests are immutable and checksummed.
5. Environment-specific configuration must not weaken mandatory security controls.
6. Every release must pass validation before promotion.
7. Production promotion requires the configured approval process.
8. Running executions must remain pinned to their original configuration snapshot.
9. Rollback must not reverse external side effects.
10. Secrets must be referenced, never embedded in configuration.
11. The backend is authoritative for validation, approval, and promotion.
12. Every administrative operation must be auditable.
13. The frontend must not directly modify runtime infrastructure.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/releases/
├── api/
│   ├── configurations-api.ts
│   ├── configuration-versions-api.ts
│   ├── environments-api.ts
│   ├── releases-api.ts
│   ├── release-validation-api.ts
│   ├── release-approvals-api.ts
│   ├── deployments-api.ts
│   └── drift-api.ts
├── components/
│   ├── configuration-asset-table.tsx
│   ├── configuration-editor.tsx
│   ├── configuration-version-history.tsx
│   ├── configuration-diff-viewer.tsx
│   ├── environment-selector.tsx
│   ├── environment-card.tsx
│   ├── release-manifest-viewer.tsx
│   ├── release-dependency-tree.tsx
│   ├── release-validation-panel.tsx
│   ├── release-approval-panel.tsx
│   ├── promotion-dialog.tsx
│   ├── deployment-progress.tsx
│   ├── drift-indicator.tsx
│   └── rollback-dialog.tsx
├── hooks/
│   ├── use-configurations.ts
│   ├── use-configuration-versions.ts
│   ├── use-environments.ts
│   ├── use-releases.ts
│   ├── use-release-validation.ts
│   ├── use-release-approvals.ts
│   ├── use-deployments.ts
│   └── use-configuration-drift.ts
├── pages/
│   ├── release-dashboard-page.tsx
│   ├── configurations-page.tsx
│   ├── configuration-details-page.tsx
│   ├── configuration-editor-page.tsx
│   ├── environments-page.tsx
│   ├── releases-page.tsx
│   ├── release-details-page.tsx
│   ├── deployment-details-page.tsx
│   ├── drift-management-page.tsx
│   └── release-history-page.tsx
├── schemas/
├── types/
└── utils/
```

# 4. Main Navigation

```text
Configuration & Release Management
├── Overview
├── Configuration Assets
├── Version History
├── Environments
├── Release Management
├── Validation
├── Approvals
├── Deployment History
├── Configuration Drift
└── Audit History
```

Navigation and actions must be permission-aware.

# 5. Release Dashboard

The dashboard provides a consolidated view of configuration and release activity.

## 5.1 Summary metrics

Display:

- Total configuration assets.
- Draft configurations.
- Published configuration versions.
- Active environments.
- Pending releases.
- Releases awaiting approval.
- Active deployments.
- Failed deployments.
- Configuration drift findings.
- Recent rollback operations.

## 5.2 Dashboard visualizations

Recommended:

- Release activity over time.
- Deployment success and failure.
- Releases by environment.
- Configuration drift by environment.
- Pending approval distribution.
- Release validation status.

# 6. Configuration Asset Management

Configuration assets represent versioned components that determine platform and agent behavior.

## 6.1 Supported asset categories

| Category | Examples |
|---|---|
| Agent definitions | Role, instructions, tools, limits |
| Workflow definitions | Nodes, edges, routing |
| Model profiles | Provider and model configuration |
| Prompt templates | Versioned prompt templates |
| Tool definitions | Tool contracts and permissions |
| Guardrail policies | Security and governance rules |
| Knowledge configurations | Retrieval settings |
| Integration configurations | Connector references and parameters |
| Evaluation configurations | Datasets and evaluator settings |
| Runtime configurations | Approved execution parameters |

## 6.2 Asset inventory

Recommended columns:

| Column | Description |
|---|---|
| Name | Configuration name |
| Type | Asset category |
| Current version | Latest published version |
| Draft status | Draft availability |
| Environment | Applicable environment |
| Owner | Responsible team |
| Last updated | Update timestamp |
| Status | Lifecycle state |

## 6.3 Asset details

Display:

- Asset ID.
- Name.
- Description.
- Asset type.
- Owner.
- Current published version.
- Draft version.
- Dependencies.
- Environment usage.
- Validation history.
- Release history.

# 7. Configuration Editor

The editor supports the creation and modification of configuration drafts.

## 7.1 Editor capabilities

Depending on asset type:

- Structured form editor.
- YAML editor.
- JSON editor.
- Markdown editor.
- Schema-aware validation.
- Syntax highlighting.
- Field descriptions.
- Validation messages.
- Change preview.

## 7.2 Draft lifecycle

```text
DRAFT
  |
  v
VALIDATING
  |
  +----> INVALID
  |
  v
VALIDATED
  |
  v
PUBLISHED
```

Published versions cannot be edited in place.

Changes to published configurations must create new drafts.

## 7.3 Autosave

The editor should support:

- Controlled autosave.
- Explicit save.
- Unsaved-change indication.
- Optimistic concurrency using resource versions or ETags.
- Conflict resolution.
- Recovery of unsaved drafts where supported.

Sensitive values must not be persisted in browser storage.

# 8. Configuration Version Management

## 8.1 Version history

Display:

- Version identifier.
- Version number.
- Creation timestamp.
- Created by.
- Change summary.
- Checksum.
- Validation status.
- Publication status.
- Associated release.

## 8.2 Version comparison

Allow comparison of:

- Configuration values.
- Instructions.
- Model profiles.
- Tool references.
- Workflow definitions.
- Guardrail policies.
- Knowledge settings.

The comparison must identify:

- Added values.
- Removed values.
- Modified values.
- Dependency changes.
- Security-sensitive changes.

## 8.3 Version integrity

Published configuration versions must be immutable.

The backend must validate checksums and version identity before release creation.

# 9. Environment Management

Environments represent isolated deployment and execution contexts.

Initial environments:

- Development.
- Test.
- Staging.
- Production.

## 9.1 Environment inventory

Display:

- Environment name.
- Environment identifier.
- Deployment status.
- Active release.
- Last deployment.
- Configuration drift status.
- Environment health.
- Environment owner.

## 9.2 Environment details

Display:

- Environment configuration.
- Active release manifest.
- Deployed asset versions.
- Runtime compatibility.
- Available integrations.
- Model provider configuration.
- Policy enforcement status.
- Deployment history.

## 9.3 Environment overlays

Environment-specific overlays may configure approved operational differences.

Examples:

- Endpoint references.
- Resource limits.
- Feature availability.
- Integration references.
- Runtime parameters.

Overlays must not weaken mandatory platform policies, authorization controls, or security guardrails.

Secrets must remain external references managed through the approved secrets infrastructure.

# 10. Release Management

A release is an immutable manifest containing exact configuration references.

## 10.1 Release contents

A release manifest may include:

- Agent versions.
- Workflow versions.
- Model profile versions.
- Tool definition versions.
- Guardrail policy versions.
- Knowledge configuration versions.
- Integration configuration versions.
- Evaluation configuration versions.
- Runtime compatibility information.
- Environment-specific references.
- Artifact checksums.

## 10.2 Release creation

The release workflow:

1. Select target configuration assets.
2. Select exact versions.
3. Resolve dependencies.
4. Validate compatibility.
5. Generate release manifest.
6. Calculate manifest checksum.
7. Run security and governance checks.
8. Run evaluation gates.
9. Submit for approval.

The frontend must display the complete dependency set before the release is submitted.

## 10.3 Release details

Display:

- Release ID.
- Release name.
- Manifest checksum.
- Target environment.
- Included assets.
- Dependency versions.
- Validation results.
- Evaluation results.
- Approval status.
- Deployment status.
- Created by.
- Creation timestamp.

# 11. Release Validation

The frontend provides visibility into release validation.

## 11.1 Validation categories

| Category | Validation |
|---|---|
| Schema | Configuration structure |
| Syntax | YAML, JSON and Markdown validity |
| Semantic | Business and runtime constraints |
| Dependencies | Required assets and versions |
| Security | Permission and policy validation |
| Governance | Required controls and approvals |
| Compatibility | Runtime and adapter compatibility |
| Evaluation | Quality and regression gates |
| Operations | Resource limits and operational readiness |

## 11.2 Validation results

Display:

- Validation category.
- Rule identifier.
- Severity.
- Result.
- Description.
- Affected configuration.
- Suggested remediation.
- Timestamp.

Critical security and governance failures must block release promotion.

A warning must not be presented as a successful validation of a mandatory control.

# 12. Release Approval

Release approval must integrate with the centralized Human Task and Approval Management module.

## 12.1 Approval details

Display:

- Release ID.
- Manifest checksum.
- Target environment.
- Included configuration versions.
- Validation evidence.
- Evaluation results.
- Security findings.
- Requested promotion scope.
- Approval policy.
- Expiry.

## 12.2 Approval integrity

Approval must bind to the exact release manifest checksum.

Any change to the manifest must invalidate the previous approval.

Approval is not authorization to bypass backend deployment checks.

The backend must revalidate:

- Approver authority.
- Current approval status.
- Manifest checksum.
- Target environment.
- Policy version.
- Required validation results.
- Current deployment authorization.

# 13. Release Promotion

Release promotion moves an approved release into a target environment.

## 13.1 Promotion workflow

```text
RELEASE_CREATED
      |
      v
VALIDATION
      |
      v
EVALUATION
      |
      v
APPROVAL
      |
      v
PROMOTION_REQUESTED
      |
      v
DEPLOYMENT_IN_PROGRESS
      |
      +------> FAILED
      |
      v
DEPLOYED
      |
      v
POST_DEPLOYMENT_VALIDATION
      |
      v
ACTIVE
```

## 13.2 Promotion interface

Display:

- Source environment.
- Target environment.
- Release manifest.
- Approval status.
- Pre-deployment checks.
- Promotion strategy.
- Expected impact.
- Deployment progress.

## 13.3 Promotion strategies

Support visibility into:

- Standard promotion.
- Rolling deployment.
- Canary deployment.
- Controlled tenant rollout.
- Blue-green deployment where supported.

The frontend submits the promotion request and displays backend-reported progress.

It must not directly orchestrate infrastructure changes.

# 14. Deployment Monitoring

## 14.1 Deployment details

Display:

- Deployment ID.
- Release ID.
- Environment.
- Deployment strategy.
- Start timestamp.
- Current status.
- Completed stages.
- Failed stages.
- Health validation.
- Deployment events.

## 14.2 Real-time updates

Use the centralized SSE infrastructure.

Supported events:

- Deployment started.
- Stage completed.
- Stage failed.
- Health check completed.
- Deployment paused.
- Deployment resumed.
- Deployment completed.
- Deployment rolled back.

The frontend must reconcile event streams with authoritative deployment status.

# 15. Configuration Drift Management

Configuration drift occurs when deployed configuration differs from the approved release manifest.

## 15.1 Drift detection

Display:

- Environment.
- Asset.
- Expected version.
- Observed version.
- Expected checksum.
- Observed checksum.
- Detection timestamp.
- Severity.

## 15.2 Drift categories

Examples:

- Unexpected configuration change.
- Missing configuration asset.
- Version mismatch.
- Environment overlay mismatch.
- Runtime compatibility mismatch.
- Policy mismatch.

## 15.3 Drift resolution

Authorized users may initiate:

- Investigation.
- Reconciliation to approved release.
- Approved new release.
- Exception request where policy allows.

The frontend must not silently overwrite detected changes.

Drift resolution must be audited.

# 16. Rollback Management

Rollback restores a previously approved release configuration where technically supported.

## 16.1 Rollback interface

Display:

- Current release.
- Target previous release.
- Manifest checksum.
- Environment.
- Rollback reason.
- Impact assessment.
- Required approval.
- Validation status.

## 16.2 Rollback constraints

Rollback must:

- Reference an existing immutable release.
- Validate runtime compatibility.
- Check current environment state.
- Respect approval policies.
- Record the rollback operation.
- Preserve deployment history.

Rollback does not reverse external side effects produced by executions.

For example, a workflow that has already created a pull request or updated a business system cannot be assumed to have its side effects undone by reverting the workflow configuration.

# 17. Audit and Release History

The module must provide an audit view of:

- Configuration creation.
- Draft modifications.
- Publication.
- Version changes.
- Release creation.
- Validation.
- Approval.
- Promotion.
- Deployment.
- Drift detection.
- Rollback.
- Exception handling.

Each event should expose:

- Actor.
- Timestamp.
- Action.
- Resource.
- Environment.
- Previous state.
- New state.
- Correlation ID.

Audit records must be retrieved from the backend and must not be editable through the frontend.

# 18. API Integration

Illustrative endpoints:

```http
GET    /api/v1/configurations
POST   /api/v1/configurations
GET    /api/v1/configurations/{asset_id}
PATCH  /api/v1/configurations/{asset_id}

GET    /api/v1/configurations/{asset_id}/versions
POST   /api/v1/configurations/{asset_id}/drafts
POST   /api/v1/configurations/{asset_id}/validate
POST   /api/v1/configurations/{asset_id}/publish

GET    /api/v1/environments
GET    /api/v1/environments/{environment_id}

GET    /api/v1/releases
POST   /api/v1/releases
GET    /api/v1/releases/{release_id}
POST   /api/v1/releases/{release_id}/validate
POST   /api/v1/releases/{release_id}/submit-for-approval
POST   /api/v1/releases/{release_id}/promote

GET    /api/v1/deployments
GET    /api/v1/deployments/{deployment_id}

GET    /api/v1/configuration-drift
GET    /api/v1/configuration-drift/{drift_id}

POST   /api/v1/releases/{release_id}/rollback

GET    /api/v1/releases/{release_id}/audit
```

These endpoints are illustrative and must follow the common API standards.

All mutation endpoints must enforce backend authorization, idempotency, concurrency controls, and audit recording.

# 19. Frontend State Management

Use TanStack Query for:

- Configuration assets.
- Configuration versions.
- Environments.
- Releases.
- Validation results.
- Approval status.
- Deployments.
- Drift records.
- Release history.

Use Zustand for:

- Selected environment.
- Configuration editor state.
- Release composition state.
- Comparison selection.

Use React Hook Form and Zod for:

- Configuration metadata.
- Environment overlays.
- Release creation.
- Promotion requests.
- Rollback requests.

Published configuration versions must not be edited through local state as though they were mutable resources.

# 20. Error Handling

The frontend must handle:

- Configuration validation failure.
- Concurrent configuration modification.
- Missing dependency.
- Invalid release manifest.
- Approval expiration.
- Approval checksum mismatch.
- Promotion conflict.
- Deployment failure.
- Environment unavailable.
- Drift detection failure.
- Rollback rejection.

Use the standardized error contract defined in DOC-108.

For operations with uncertain outcomes, reconcile deployment and release state before retrying.

# 21. Security and Privacy

Required controls:

- Role-based administrative access.
- Tenant and environment isolation.
- Backend authorization for all mutations.
- Immutable published versions.
- Manifest checksum validation.
- Approval integrity.
- Secret references only.
- Protected production promotion.
- Secure audit access.
- Prevention of unauthorized policy weakening.
- Controlled deployment visibility.

Production access must follow least privilege and separation of duties.

# 22. Accessibility and Usability

The interface must support:

- Accessible configuration editors.
- Keyboard navigation.
- Clear validation feedback.
- Accessible version diffs.
- Deployment status announcements.
- Responsive dependency visualization.
- Accessible approval workflows.
- Clear rollback impact information.

# 23. Testing Strategy

## Unit tests

- Configuration state mapping.
- Release status mapping.
- Manifest metadata presentation.
- Validation severity mapping.
- Drift state mapping.
- Deployment state mapping.

## Component tests

- Configuration asset table.
- Configuration editor.
- Version history.
- Diff viewer.
- Environment selector.
- Release manifest viewer.
- Validation panel.
- Approval panel.
- Deployment progress.
- Drift panel.
- Rollback dialog.

## Integration tests

- Configuration retrieval and editing.
- Version creation.
- Configuration validation.
- Release creation.
- Manifest retrieval.
- Approval submission.
- Promotion request.
- Deployment monitoring.
- Drift retrieval.
- Rollback request.

## End-to-end tests

1. Create a configuration draft.
2. Validate the configuration.
3. Publish an immutable version.
4. Compare two configuration versions.
5. Create a release manifest.
6. Inspect release dependencies.
7. Run validation.
8. Submit the release for approval.
9. Approve the exact manifest.
10. Promote to staging.
11. Inspect deployment progress.
12. Promote to production through the required approval process.
13. Detect configuration drift.
14. Initiate an authorized rollback.

## Security tests

- Unauthorized configuration modification.
- Published version mutation.
- Manifest checksum mismatch.
- Unauthorized production promotion.
- Approval replay.
- Approval invalidation after manifest change.
- Secret exposure.
- Unauthorized drift resolution.
- Unauthorized rollback.

# 24. Frontend Requirements

| ID | Requirement |
|---|---|
| CRM-FE-001 | Provide a configuration dashboard |
| CRM-FE-002 | Browse configuration assets |
| CRM-FE-003 | Create configuration drafts |
| CRM-FE-004 | Edit supported configuration formats |
| CRM-FE-005 | Validate configuration drafts |
| CRM-FE-006 | Display immutable version history |
| CRM-FE-007 | Compare configuration versions |
| CRM-FE-008 | Manage environment visibility |
| CRM-FE-009 | Display environment overlays |
| CRM-FE-010 | Create release manifests |
| CRM-FE-011 | Display exact release dependencies |
| CRM-FE-012 | Display release validation |
| CRM-FE-013 | Submit releases for approval |
| CRM-FE-014 | Display approval status |
| CRM-FE-015 | Submit authorized promotion requests |
| CRM-FE-016 | Monitor deployment progress |
| CRM-FE-017 | Display configuration drift |
| CRM-FE-018 | Support controlled rollback requests |
| CRM-FE-019 | Display release history |
| CRM-FE-020 | Display administrative audit history |
| CRM-FE-021 | Integrate with Evaluation and Continuous Improvement |
| CRM-FE-022 | Preserve exact configuration versions |
| CRM-FE-023 | Prevent unauthorized production promotion |
| CRM-FE-024 | Protect secrets and sensitive configuration |
| CRM-FE-025 | Support accessible release administration |

# 25. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| CRM-FE-01 | Configuration Inventory | Configuration catalogue |
| CRM-FE-02 | Configuration Editor | Draft editing |
| CRM-FE-03 | Version Management | Immutable versions |
| CRM-FE-04 | Environment Management | Environment visibility |
| CRM-FE-05 | Release Management | Release manifests |
| CRM-FE-06 | Validation | Validation results |
| CRM-FE-07 | Approval | Release approvals |
| CRM-FE-08 | Promotion | Environment promotion |
| CRM-FE-09 | Deployment Monitoring | Deployment visibility |
| CRM-FE-10 | Drift Management | Drift detection and resolution |
| CRM-FE-11 | Rollback | Controlled rollback |
| CRM-FE-12 | Audit | Release history |
| CRM-FE-13 | Security | Administrative access controls |
| CRM-FE-14 | Testing | Release module quality validation |

# 26. Definition of Done

The implementation is complete when:

- Configuration assets can be browsed.
- Drafts can be created and validated.
- Published versions are immutable.
- Version comparisons are available.
- Environments can be inspected.
- Release manifests can be created.
- Dependencies are visible.
- Validation results are accessible.
- Approval is bound to the exact manifest checksum.
- Promotion is backend-controlled.
- Deployment progress is visible.
- Configuration drift is detectable.
- Rollback requests are controlled.
- Audit history is accessible.
- Tenant and environment isolation are verified.
- Security and accessibility tests pass.

# 27. Architecture Decisions to Confirm

1. **ADR-CRM-FE-01:** Configuration editor architecture and supported formats.
2. **ADR-CRM-FE-02:** Release dependency visualization.
3. **ADR-CRM-FE-03:** Environment overlay management.
4. **ADR-CRM-FE-04:** Promotion approval experience.
5. **ADR-CRM-FE-05:** Configuration drift visualization and remediation.
6. **ADR-CRM-FE-06:** Rollback workflow and impact presentation.

# 28. Final Architecture Decision

Agent Harness will provide a dedicated Configuration and Release Management frontend module.

The module will manage configuration drafts, immutable versions, environments, release manifests, validation, approval, promotion, deployment visibility, drift detection, and rollback.

All configuration publication and deployment operations will be controlled by backend services.

**A production release must be reproducible, traceable, validated, and approved against an immutable manifest.**
