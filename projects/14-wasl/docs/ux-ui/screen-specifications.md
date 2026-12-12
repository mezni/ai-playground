# Wasl — Screen Specifications

## 1. Purpose

This document defines the functional and UI specifications for Wasl frontend screens.

For every screen, it specifies:
- Purpose and user goals.
- Route and navigation context.
- Layout and components.
- Data displayed.
- User actions.
- Form fields and validation.
- Loading, empty, success, and error states.
- Permissions.
- Acceptance criteria.

This document is intended for frontend developers, backend developers, QA engineers, and AI coding assistants.

## 2. Screen Design Standards

Every screen must follow these standards.

### 2.1 Page structure

```text
+--------------------------------------------------+
| Page title                         Primary action |
| Short description                                |
+--------------------------------------------------+
| Filters / Tabs / Context                          |
+--------------------------------------------------+
|                                                  |
| Main content                                     |
|                                                  |
+--------------------------------------------------+
| Pagination / Supporting information              |
+--------------------------------------------------+
```

### 2.2 Required screen states

Every data-driven screen must define:

| State | Expected behavior |
|---|---|
| Initial | Display the page structure |
| Loading | Display skeleton or progress indicator |
| Success | Display retrieved data |
| Empty | Explain that no data is available and offer an appropriate action |
| Error | Display an understandable error and recovery action |
| Saving | Prevent duplicate submission and indicate progress |
| Success feedback | Confirm the completed operation |

### 2.3 Interaction rules

- Every visible action must have a defined behavior.
- Destructive actions require confirmation.
- Forms must preserve entered values after recoverable failures.
- Unsaved changes must be protected.
- Permissions must be enforced by the backend.
- UI permission checks must not be treated as security controls.
- All asynchronous operations must provide feedback.

## 3. Screen Inventory

| ID | Screen | Route |
|---|---|---|
| SCR-001 | Login | `/login` |
| SCR-002 | Registration | `/register` |
| SCR-003 | Password Recovery | `/forgot-password` |
| SCR-004 | Dashboard | `/dashboard` |
| SCR-005 | Project List | `/projects` |
| SCR-006 | Create Project | `/projects/new` |
| SCR-007 | Project Overview | `/projects/:projectId/overview` |
| SCR-008 | Business Context | `/projects/:projectId/discovery/business-context` |
| SCR-009 | Requirements List | `/projects/:projectId/discovery/requirements` |
| SCR-010 | Requirement Details | `/projects/:projectId/discovery/requirements/:requirementId` |
| SCR-011 | Requirements Assessment | `/projects/:projectId/assessment` |
| SCR-012 | Architecture Overview | `/projects/:projectId/architecture/overview` |
| SCR-013 | Pattern Recommendations | `/projects/:projectId/architecture/patterns` |
| SCR-014 | Technology Recommendations | `/projects/:projectId/architecture/technologies` |
| SCR-015 | Architecture Decisions | `/projects/:projectId/architecture/decisions` |
| SCR-016 | Security Assessment | `/projects/:projectId/security` |
| SCR-017 | Governance | `/projects/:projectId/governance` |
| SCR-018 | Cost Estimate | `/projects/:projectId/costing` |
| SCR-019 | Diagram Workspace | `/projects/:projectId/diagrams` |
| SCR-020 | Document List | `/projects/:projectId/documents` |
| SCR-021 | Artifact List | `/projects/:projectId/artifacts` |
| SCR-022 | Artifact Details | `/projects/:projectId/artifacts/:artifactId` |
| SCR-023 | Regeneration Proposal | `/projects/:projectId/artifacts/:artifactId/regeneration/:proposalId` |
| SCR-024 | Review Summary | `/projects/:projectId/reviews` |
| SCR-025 | User Administration | `/admin/users` |
| SCR-026 | Rules Management | `/admin/rules` |
| SCR-027 | Catalog Management | `/admin/patterns`, `/admin/technologies`, `/admin/frameworks`, `/admin/costs` |
| SCR-028 | User Profile | `/profile` |

## 4. Authentication Screens

### SCR-001 — Login

**Route:** `/login`

**Purpose:** Authenticate an existing user.

**Layout:**
- Wasl logo.
- Login heading.
- Email field.
- Password field.
- Login button.
- Forgot password link.
- Registration link, if registration is enabled.

**Fields:**

| Field | Type | Validation |
|---|---|---|
| Email | Email input | Required, valid email |
| Password | Password input | Required |

**Actions:**
- Sign in.
- Navigate to password recovery.
- Navigate to registration.

**States:**
- Loading while authenticating.
- Generic authentication error.
- Account disabled or unavailable message where appropriate.
- Successful authentication redirects to the dashboard or intended destination.

**Security:**
- Do not store session tokens in browser storage.
- Use the server-managed session cookie.
- Avoid revealing whether an email address exists.

**Acceptance criteria:**
- [ ] Invalid input is rejected.
- [ ] Login errors are understandable.
- [ ] Duplicate submissions are prevented.
- [ ] Successful login establishes a server-managed session.
- [ ] Protected routes require authentication.

### SCR-002 — Registration

**Route:** `/register`

**Purpose:** Create a Wasl user account.

**Fields:**

| Field | Type | Validation |
|---|---|---|
| Full name | Text | Required |
| Email | Email | Required, valid format |
| Password | Password | Required, backend password policy |
| Confirm password | Password | Must match password |

**Actions:**
- Create account.
- Navigate to login.

**States:**
- Submitting.
- Email already in use.
- Validation error.
- Successful registration.

**Acceptance criteria:**
- [ ] All required fields are validated.
- [ ] Password confirmation is checked.
- [ ] Server-side validation errors are displayed.
- [ ] Password is never displayed in error messages or logs.

### SCR-003 — Password Recovery

**Route:** `/forgot-password`

**Purpose:** Request a password reset.

**Fields:**
- Email address.

**Actions:**
- Request reset.

**Behavior:**
- Display a generic confirmation message regardless of whether the account exists.
- Do not expose account existence.
- Do not display or store reset tokens in frontend logs.

## 5. Dashboard

### SCR-004 — Dashboard

**Route:** `/dashboard`

**Purpose:** Give users an overview of their architecture projects.

**Layout:**

```text
+------------------------------------------------------+
| Dashboard                            [New Project]   |
| Overview of your architecture work                  |
+------------------------------------------------------+
| Total Projects | Active Projects | Draft Projects    |
+------------------------------------------------------+
| Recent Projects                                      |
| Project | Category | Status | Updated | Action       |
+------------------------------------------------------+
| Pending Reviews                                      |
+------------------------------------------------------+
| Recent Activity                                      |
+------------------------------------------------------+
```

**Components:**
- PageHeader.
- SummaryCard.
- RecentProjectsTable.
- PendingReviewsList.
- RecentActivityList.

**Data:**
- Total projects.
- Project counts by status.
- Recent projects.
- Pending reviews.
- Recent activity.

**Actions:**
- Create project.
- Open project.
- View all projects.
- Open pending review.

**Empty state:**
- Explain that the user has no projects.
- Display a Create Project action.

**Acceptance criteria:**
- [ ] Summary metrics are retrieved from the backend.
- [ ] Recent projects are displayed.
- [ ] Project links open the correct workspace.
- [ ] Empty state offers project creation.
- [ ] Dashboard handles API failures.

## 6. Project Screens

### SCR-005 — Project List

**Route:** `/projects`

**Purpose:** Display and manage the user's projects.

**Layout:**

```text
+------------------------------------------------------+
| Projects                              [New Project]  |
| Manage your architecture projects                   |
+------------------------------------------------------+
| Search | Category Filter | Status Filter             |
+------------------------------------------------------+
| Name | Category | Status | Updated | Actions          |
|------------------------------------------------------|
| ...                                                  |
+------------------------------------------------------+
| Pagination                                           |
+------------------------------------------------------+
```

**Components:**
- PageHeader.
- SearchInput.
- CategoryFilter.
- StatusFilter.
- ProjectTable.
- Pagination.
- ArchiveConfirmationDialog.

**Filters:**
- Search by project name.
- Project category.
- Project status.

**Actions:**
- Create.
- Open.
- Edit.
- Archive.

**Validation and behavior:**
- Search should be debounced.
- Filters must be reflected in the displayed results.
- Archive requires confirmation.
- Preserve filters when returning from a project, where practical.

**Acceptance criteria:**
- [ ] Projects are paginated.
- [ ] Search and filters work together.
- [ ] Unauthorized projects are not exposed.
- [ ] Archive requires confirmation.
- [ ] Empty and error states are implemented.

### SCR-006 — Create Project

**Route:** `/projects/new`

**Purpose:** Create a new architecture project.

**Form fields:**

| Field | Type | Required |
|---|---|---|
| Project name | Text | Yes |
| Description | Multiline text | No |
| Category | Select | Yes |

**Category options:**
- Traditional Solution.
- AI Enhancement.
- AI Solution.
- Agentic AI.

**Actions:**
- Create project.
- Cancel.

**Validation:**
- Name is required.
- Name must satisfy the project naming rules.
- Category must be a supported value.
- Backend validation remains authoritative.

**Success behavior:**
- Create the project.
- Navigate to the new project overview.
- Display confirmation.

**Acceptance criteria:**
- [ ] Project details are validated.
- [ ] Duplicate submissions are prevented.
- [ ] Project is created through the API.
- [ ] Successful creation opens the correct workspace.

### SCR-007 — Project Overview

**Route:** `/projects/:projectId/overview`

**Purpose:** Show the project's current status and architecture progress.

**Sections:**
1. Project information.
2. Project status.
3. Workflow progress.
4. Requirements summary.
5. Architecture summary.
6. Security summary.
7. Cost summary.
8. Recent artifacts.
9. Outstanding actions.

**Components:**
- ProjectHeader.
- ProjectStatusBadge.
- WorkflowProgress.
- SummaryCard.
- RecentArtifactsList.
- OutstandingActionsPanel.

**Actions:**
- Edit project.
- Continue workflow.
- Open requirements.
- Open architecture.
- Open artifacts.

**Acceptance criteria:**
- [ ] Project identity is visible.
- [ ] Workflow progress reflects persisted data.
- [ ] Blocked stages explain why they are blocked.
- [ ] Summary information links to its detailed module.

## 7. Discovery Screens

### SCR-008 — Business Context

**Route:** `/projects/:projectId/discovery/business-context`

**Purpose:** Capture the business context needed for architecture design.

**Form sections:**

**Business problem**
- Problem statement.
- Current situation.
- Desired outcome.

**Business objectives**
- Objective title.
- Description.
- Expected business value.

**Stakeholders**
- Stakeholder name.
- Role.
- Responsibility.

**Scope**
- In scope.
- Out of scope.

**Constraints and assumptions**
- Description.
- Category.
- Impact.

**Success criteria**
- Metric.
- Target.
- Measurement method.

**Actions:**
- Save draft.
- Save changes.
- Continue to requirements.

**Rules:**
- Preserve incomplete work.
- Clearly distinguish assumptions from confirmed information.
- Warn users before leaving with unsaved changes.

**Acceptance criteria:**
- [ ] Business context can be saved.
- [ ] Incomplete information can be retained.
- [ ] Confirmed and assumed information are distinguishable.
- [ ] Changes are traceable.

### SCR-009 — Requirements List

**Route:** `/projects/:projectId/discovery/requirements`

**Purpose:** Manage project requirements.

**Layout:**

```text
+------------------------------------------------------+
| Requirements                         [Add Requirement]|
+------------------------------------------------------+
| Search | Type | Priority | Status                     |
+------------------------------------------------------+
| ID | Title | Type | Priority | Status | Actions       |
+------------------------------------------------------+
```

**Requirement categories:**
- Business.
- Functional.
- Non-functional.
- Technical constraint.

**Displayed fields:**
- Requirement identifier.
- Title.
- Category.
- Priority.
- Status.
- Source.
- Last updated.

**Actions:**
- Add requirement.
- Edit requirement.
- View details.
- Delete, subject to dependency and audit rules.
- Filter and search.

**Acceptance criteria:**
- [ ] Requirements are displayed with identifiers.
- [ ] Filters work.
- [ ] Requirement details are accessible.
- [ ] Changes preserve traceability.
- [ ] Deletion does not silently break dependent artifacts.

### SCR-010 — Requirement Details

**Route:** `/projects/:projectId/discovery/requirements/:requirementId`

**Purpose:** Create, view, and edit an individual requirement.

**Fields:**
- Title.
- Description.
- Category.
- Priority.
- Status.
- Source.
- Acceptance criteria.
- Dependencies.
- Notes.

**Actions:**
- Save.
- Cancel.
- View linked artifacts.
- View change history.

**Rules:**
- Validate required fields.
- Display dependency information.
- Record meaningful changes.
- Warn when modifying requirements that affect downstream artifacts.

**Acceptance criteria:**
- [ ] Requirement can be created and updated.
- [ ] Validation is enforced.
- [ ] Source information is preserved.
- [ ] Related artifacts can be inspected.

## 8. Assessment Screens

### SCR-011 — Requirements Assessment

**Route:** `/projects/:projectId/assessment`

**Purpose:** Assess requirement quality and architecture readiness.

**Sections:**
- Assessment summary.
- Completeness.
- Clarity.
- Consistency.
- Priority coverage.
- Dependencies.
- Missing information.
- Findings and recommendations.

**Actions:**
- Run assessment.
- View finding.
- Open related requirement.
- Reassess after changes.

**Rules:**
- Show the assessment date and version.
- Explain each finding.
- Link findings to affected requirements.
- Distinguish rule-based findings from user-confirmed findings.

**Acceptance criteria:**
- [ ] Assessment can be executed.
- [ ] Findings are explainable.
- [ ] Related requirements are linked.
- [ ] Previous assessment results remain traceable.

## 9. Architecture Screens

### SCR-012 — Architecture Overview

**Route:** `/projects/:projectId/architecture/overview`

**Purpose:** Present the proposed architecture at a high level.

**Sections:**
- Architecture summary.
- Architecture characteristics.
- Selected pattern.
- Technology overview.
- Key architecture decisions.
- Architecture risks.
- Related requirements.

**Actions:**
- View pattern recommendations.
- View technology recommendations.
- View decisions.
- Open diagrams.

**Acceptance criteria:**
- [ ] Selected architecture information is visible.
- [ ] Supporting requirements are linked.
- [ ] Decisions are traceable.
- [ ] Proposed and accepted choices are distinguishable.

### SCR-013 — Pattern Recommendations

**Route:** `/projects/:projectId/architecture/patterns`

**Purpose:** Present architecture pattern recommendations.

**Recommendation card fields:**
- Pattern name.
- Description.
- Suitability indicator, if defined.
- Recommendation status.
- Supporting requirements.
- Applied rules.
- Benefits.
- Trade-offs.
- Limitations.

**Actions:**
- View explanation.
- Compare alternatives.
- Accept recommendation.
- Reject recommendation.

**Rules:**
- Explain why a pattern is recommended.
- Display alternatives.
- Record user decisions.
- Do not silently replace an accepted decision when recommendations change.

**Acceptance criteria:**
- [ ] Recommendation rationale is visible.
- [ ] Applied rules are inspectable.
- [ ] Supporting requirements are linked.
- [ ] User decisions are recorded.

### SCR-014 — Technology Recommendations

**Route:** `/projects/:projectId/architecture/technologies`

**Purpose:** Recommend technology choices.

**Technology categories may include:**
- Frontend.
- Backend.
- Database.
- Messaging.
- Cloud infrastructure.
- AI/ML platform.
- Observability.
- Security.

**Technology card fields:**
- Technology name.
- Category.
- Description.
- Recommendation rationale.
- Compatibility.
- Benefits.
- Limitations.
- Applied rules.
- Supporting requirements.

**Actions:**
- Compare technologies.
- Inspect explanation.
- Accept.
- Reject.

**Acceptance criteria:**
- [ ] Technology options are grouped by category.
- [ ] Recommendations include rationale.
- [ ] Trade-offs are visible.
- [ ] Decisions are persisted.

### SCR-015 — Architecture Decisions

**Route:** `/projects/:projectId/architecture/decisions`

**Purpose:** Record and inspect architecture decisions.

**List columns:**
- Decision ID.
- Title.
- Status.
- Date.
- Related requirements.

**Decision details:**
- Context.
- Problem.
- Options considered.
- Selected option.
- Rationale.
- Consequences.
- Related requirements.
- Related artifacts.

**Actions:**
- Create decision.
- Edit decision.
- View history.
- Open related artifacts.

**Acceptance criteria:**
- [ ] Decisions have stable identifiers.
- [ ] Context and rationale are recorded.
- [ ] Related requirements are linked.
- [ ] Decision history is retained.

## 10. Security and Governance Screens

### SCR-016 — Security Assessment

**Route:** `/projects/:projectId/security`

**Purpose:** Assess project security requirements and controls.

**Sections:**
- Security summary.
- Security requirements.
- Threats and risks.
- Recommended controls.
- Implemented controls.
- Missing controls.
- Findings.

**Control statuses:**
- Not assessed.
- Applicable.
- Implemented.
- Partially implemented.
- Missing.
- Not applicable.

**Actions:**
- Run assessment.
- View control details.
- Update implementation status.
- Open related requirement.

**Acceptance criteria:**
- [ ] Security controls are categorized.
- [ ] Control status is explicit.
- [ ] Findings link to relevant requirements.
- [ ] Assessment results are traceable.

### SCR-017 — Governance

**Route:** `/projects/:projectId/governance`

**Purpose:** Evaluate compliance and governance requirements.

**Sections:**
- Selected frameworks.
- Framework requirements.
- Control mappings.
- Compliance findings.
- Evidence references.
- Coverage summary.

**Supported framework catalog may include:**
- ISO 27001.
- SOC 2.
- GDPR.
- PCI-DSS.
- NIST.

**Actions:**
- Select applicable frameworks.
- Run governance assessment.
- View mapped controls.
- Inspect findings.

**Rules:**
- Distinguish framework mapping from formal certification.
- Display applicable scope and assessment assumptions.
- Do not claim compliance solely because a control has been recommended.

**Acceptance criteria:**
- [ ] Frameworks can be selected.
- [ ] Controls are mapped and inspectable.
- [ ] Coverage and findings are displayed.
- [ ] Assessment limitations are clear.

## 11. Costing Screen

### SCR-018 — Cost Estimate

**Route:** `/projects/:projectId/costing`

**Purpose:** Estimate architecture costs.

**Sections:**
- Estimate summary.
- Monthly total.
- Annual total.
- Cost categories.
- Service-level breakdown.
- Assumptions.
- Pricing sources.
- Estimate limitations.

**Actions:**
- Generate estimate.
- Update assumptions.
- Recalculate.
- Export estimate.

**Rules:**
- Show currency.
- Identify the pricing source and date where available.
- Explain assumptions.
- Distinguish estimated from confirmed costs.
- Do not present indicative estimates as guaranteed quotes.

**Acceptance criteria:**
- [ ] Cost breakdown is visible.
- [ ] Assumptions can be inspected.
- [ ] Estimate can be recalculated.
- [ ] Pricing source information is available.
- [ ] Limitations are communicated.

## 12. Diagram Screen

### SCR-019 — Diagram Workspace

**Route:** `/projects/:projectId/diagrams`

**Purpose:** Create and maintain architecture diagrams.

**Layout:**

```text
+------------------------------------------------------+
| Diagrams                         [Generate Diagram]  |
+------------------+-----------------------------------+
| Diagram List     | Diagram Preview                   |
|                  |                                   |
| Context          |                                   |
| Container        |                                   |
|                  |                                   |
+------------------+-----------------------------------+
| Mermaid Source                                       |
|                                                      |
| [Save] [Preview] [Regenerate]                         |
+------------------------------------------------------+
```

**Components:**
- DiagramList.
- DiagramCanvas.
- MermaidEditor.
- DiagramToolbar.
- DiagramValidationMessage.
- VersionHistory.

**Actions:**
- Select diagram.
- Edit Mermaid source.
- Preview.
- Save.
- Generate.
- Request regeneration.
- View version history.

**Rules:**
- Validate Mermaid source before saving.
- Display syntax errors.
- Preserve the previous valid diagram when validation fails.
- Protect manual edits during regeneration.
- Regeneration must create a proposal.

**Acceptance criteria:**
- [ ] Diagram preview renders.
- [ ] Source editing works.
- [ ] Syntax errors are displayed.
- [ ] Saved versions are traceable.
- [ ] Regeneration does not overwrite manual edits.

## 13. Document Screen

### SCR-020 — Document List

**Route:** `/projects/:projectId/documents`

**Purpose:** Manage generated architecture documents.

**Document types:**
- Architecture Recommendation.
- Security Controls.
- Cost Estimate.
- High-Level Design.

**List columns:**
- Document name.
- Type.
- Version.
- Status.
- Last updated.
- Actions.

**Actions:**
- Generate.
- View.
- Edit.
- Regenerate.
- Export.
- Open artifact history.

**Rules:**
- Generated documents must have versions.
- Display document status.
- Preserve manual edits.
- Use regeneration proposals for changes to existing documents.

**Acceptance criteria:**
- [ ] Documents are listed.
- [ ] Document versions are visible.
- [ ] Documents can be opened.
- [ ] Export is available where supported.
- [ ] Regeneration follows the safe regeneration workflow.

## 14. Artifact Screens

### SCR-021 — Artifact List

**Route:** `/projects/:projectId/artifacts`

**Purpose:** Provide a centralized view of project artifacts.

**Filters:**
- Artifact type.
- Status.
- Last updated.
- Source requirement.

**Columns:**
- Name.
- Type.
- Version.
- Status.
- Last updated.
- Actions.

**Actions:**
- Open.
- View history.
- View dependencies.
- Request regeneration.

**Acceptance criteria:**
- [ ] Artifacts are grouped or filterable by type.
- [ ] Status and version are visible.
- [ ] Dependencies can be inspected.
- [ ] Artifact details are accessible.

### SCR-022 — Artifact Details

**Route:** `/projects/:projectId/artifacts/:artifactId`

**Purpose:** Inspect and manage an artifact.

**Sections:**
1. Artifact metadata.
2. Artifact content.
3. Version history.
4. Source requirements.
5. Source architecture decisions.
6. Dependencies.
7. Manual edits.
8. Regeneration history.

**Actions:**
- Edit.
- Save.
- View version.
- Compare versions.
- Request regeneration.

**Rules:**
- Clearly identify manually edited content.
- Display the artifact's current version.
- Display stale status when source changes affect the artifact.
- Preserve historical versions.

**Acceptance criteria:**
- [ ] Metadata is displayed.
- [ ] Content is accessible.
- [ ] Sources are traceable.
- [ ] Version history is available.
- [ ] Manual changes are identifiable.

### SCR-023 — Regeneration Proposal

**Route:** `/projects/:projectId/artifacts/:artifactId/regeneration/:proposalId`

**Purpose:** Review proposed artifact changes before applying them.

**Layout:**

```text
+------------------------------------------------------+
| Regeneration Proposal                                |
+------------------------------------------------------+
| Current Version             Proposed Version         |
+-----------------------------+------------------------+
| Current content             | Proposed content       |
|                             |                        |
+-----------------------------+------------------------+
| Change Explanation                                   |
+------------------------------------------------------+
| [Reject Proposal]                  [Accept Proposal]  |
+------------------------------------------------------+
```

**Sections:**
- Proposal metadata.
- Source versions.
- Previous content.
- Proposed content.
- Added changes.
- Modified changes.
- Removed changes.
- Change rationale.

**Actions:**
- Accept proposal.
- Reject proposal.

**Rules:**
- Acceptance creates a new artifact version.
- Rejection preserves the current artifact version.
- The proposal decision must be recorded.
- The UI must clearly distinguish proposal generation from application.
- A stale proposal must be revalidated before acceptance.

**Acceptance criteria:**
- [ ] Changes are clearly displayed.
- [ ] Change explanations are available.
- [ ] Accept and reject actions are explicit.
- [ ] The current version is preserved until acceptance.
- [ ] Decisions are traceable.

## 15. Review Screen

### SCR-024 — Review Summary

**Route:** `/projects/:projectId/reviews`

**Purpose:** Review architecture deliverables and manage approval.

**Sections:**
- Review overview.
- Artifacts requiring review.
- Review checklist.
- Findings.
- Outstanding issues.
- Approval status.
- Review history.

**Actions:**
- Start review.
- Record findings.
- Request changes.
- Approve, if authorized.

**Rules:**
- Approval must follow backend authorization.
- Only eligible artifacts can be approved.
- Display unresolved findings.
- Record reviewer and decision information.

**Acceptance criteria:**
- [ ] Review items are visible.
- [ ] Findings can be recorded.
- [ ] Approval status is explicit.
- [ ] Unauthorized approval is prevented.

## 16. Administration Screens

### SCR-025 — User Administration

**Route:** `/admin/users`

**Purpose:** Manage Wasl user accounts.

**Columns:**
- Name.
- Email.
- Roles.
- Account status.
- Created date.
- Actions.

**Actions:**
- View user.
- Assign roles.
- Change status.

**Rules:**
- Require appropriate permissions.
- Protect the last active administrator.
- Record administrative actions in audit logs.
- Do not expose sensitive credentials.

### SCR-026 — Rules Management

**Route:** `/admin/rules`

**Purpose:** Manage deterministic recommendation rules.

**Sections:**
- Rule list.
- Rule details.
- Conditions.
- Actions.
- Priority.
- Severity.
- Version history.
- Activation status.

**Rule list columns:**
- Rule ID.
- Name.
- Category.
- Priority.
- Version.
- Status.

**Actions:**
- Create rule.
- Edit rule.
- Validate rule.
- Activate/deactivate.
- View history.

**Rules:**
- Rule changes must be versioned.
- Rule definitions must be validated.
- Active rule versions must be identifiable.
- Changes must be auditable.
- Existing recommendation results must retain their applied rule versions.

### SCR-027 — Catalog Management

**Routes:**
- `/admin/patterns`
- `/admin/technologies`
- `/admin/frameworks`
- `/admin/costs`

**Purpose:** Manage reference data used by Wasl.

**Catalog operations:**
- List items.
- View details.
- Create item.
- Edit item.
- Activate/deactivate item.

**Rules:**
- Validate catalog entries.
- Preserve references used by existing projects.
- Avoid deleting catalog entries referenced by historical artifacts.
- Track changes where required.

## 17. Profile Screen

### SCR-028 — User Profile

**Route:** `/profile`

**Purpose:** Manage personal account information.

**Sections:**
- Personal information.
- Email address.
- Password.
- Account security.
- Session management, if supported.

**Actions:**
- Update profile.
- Change password.
- Review active sessions, if supported.

**Rules:**
- Validate email changes.
- Require appropriate verification where configured.
- Use the established backend session policy.
- Do not expose session secrets.

## 18. Shared Component Specifications

The following components should be implemented once and reused.

| Component | Responsibility |
|---|---|
| AppLayout | Authenticated application shell |
| Sidebar | Primary navigation |
| Header | Global header |
| Breadcrumbs | Navigation hierarchy |
| PageHeader | Page title and primary action |
| ProjectHeader | Project identity and status |
| StatusBadge | Consistent lifecycle status |
| SummaryCard | Key metrics |
| DataTable | Structured records |
| SearchInput | Search interaction |
| FilterBar | Reusable filters |
| FormField | Consistent form controls |
| EmptyState | No-data experience |
| ErrorState | Error and recovery |
| LoadingState | Loading feedback |
| ConfirmDialog | Destructive action confirmation |
| UnsavedChangesDialog | Protect unsaved work |
| VersionHistory | Artifact version timeline |
| SourceReferences | Requirement and decision links |
| RuleExplanationPanel | Explain applied rules |
| DiffViewer | Compare artifact versions |
| MermaidEditor | Diagram source editor |

## 19. API Integration Standards

Every screen that retrieves or modifies server data must use the appropriate feature API service.

Rules:
- Keep API calls outside presentation components.
- Use TanStack Query for server-state retrieval and mutations.
- Define request and response types.
- Validate external data at appropriate boundaries.
- Handle HTTP errors consistently.
- Invalidate or update relevant queries after successful mutations.
- Avoid unnecessary duplicate requests.
- Use server pagination and filtering when appropriate for larger datasets.

Example feature organization:

```text
features/
└── projects/
    ├── api/
    │   ├── projectApi.ts
    │   └── projectQueries.ts
    ├── components/
    ├── hooks/
    ├── schemas/
    ├── pages/
    └── types/
```

## 20. Accessibility Requirements

Every screen must:
- Support keyboard navigation.
- Provide visible focus indicators.
- Use semantic HTML.
- Have accessible form labels.
- Provide accessible names for icon-only buttons.
- Announce relevant validation and status feedback.
- Meet WCAG 2.2 AA requirements.
- Avoid relying on color alone.

## 21. Testing Requirements

Every screen must have appropriate tests.

| Test | Example |
|---|---|
| Rendering | Screen renders expected content |
| Loading | Loading indicator is displayed |
| Empty | Empty state is displayed |
| Error | API failure is handled |
| Validation | Invalid input is rejected |
| Interaction | Buttons trigger expected actions |
| Permissions | Unauthorized actions are unavailable |
| Navigation | Correct destination is opened |
| Persistence | Changes are saved correctly |
| Accessibility | Keyboard and screen-reader behavior |

Critical end-to-end journeys:
1. Register and sign in.
2. Create a project.
3. Add business context.
4. Create requirements.
5. Run assessment.
6. Inspect architecture recommendations.
7. Review security and cost.
8. Generate diagrams and documents.
9. Review artifact regeneration.
10. Approve deliverables.

## 22. Screen Definition of Done

A screen is complete when:

- [ ] Purpose and route are implemented.
- [ ] Layout follows the design system.
- [ ] Required data is displayed.
- [ ] User actions are implemented.
- [ ] Validation is implemented.
- [ ] Loading state is implemented.
- [ ] Empty state is implemented.
- [ ] Error state is implemented.
- [ ] Success feedback is implemented.
- [ ] Permissions are respected.
- [ ] Responsive behavior is implemented.
- [ ] Accessibility requirements are addressed.
- [ ] Unit and integration tests pass.
- [ ] API integration is complete.
- [ ] Documentation is updated.

## 23. Implementation Governance

Before implementing a screen, developers must review:

1. `docs/product/product.md`
2. `docs/requirements/user-stories.md`
3. The corresponding epic specification.
4. `docs/architecture/architecture-overview.md`
5. `docs/ux-ui/development-rules.md`
6. `docs/ux-ui/design-system.md`
7. `docs/ux-ui/information-architecture.md`
8. This document.

If a screen requires behavior that is not defined, document the open question instead of inventing business rules.


