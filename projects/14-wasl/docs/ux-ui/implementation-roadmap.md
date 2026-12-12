# Frontend Implementation Roadmap

**Document:** `docs/ux-ui/implementation-roadmap.md`  
**Project:** Wasl  
**Status:** Proposed  
**Scope:** Frontend implementation planning  
**Frontend stack:** React, TypeScript, Vite, MUI, TanStack Query, Zustand, React Hook Form, Zod

---

## 1. Purpose

This document defines the recommended implementation sequence for the Wasl frontend.

The roadmap translates the UX/UI documentation into incremental development work.

It establishes:

- Implementation phases.
- Feature dependencies.
- Development priorities.
- Expected deliverables.
- Acceptance criteria.
- Testing requirements.
- Suggested Git commits.

The objective is to build a functional frontend incrementally without creating unnecessary dependencies or implementing incomplete workflows.

## 2. Implementation Strategy

Wasl should be implemented using a foundation-first, feature-oriented approach.

The frontend implementation follows these principles:

1. Establish the application foundation before implementing business screens.
2. Build shared components before duplicating UI behavior.
3. Implement authentication and application navigation early.
4. Implement the project lifecycle before architecture workflows.
5. Implement architecture capabilities in dependency order.
6. Build artifact management before safe regeneration.
7. Integrate backend APIs incrementally.
8. Test each feature before moving to dependent features.

### Recommended implementation sequence

```mermaid
flowchart TD
    A["Phase 1: Frontend Foundation"] --> B["Phase 2: Application Shell"]
    B --> C["Phase 3: Identity and Access"]
    C --> D["Phase 4: Project Management"]
    D --> E["Phase 5: Discovery and Requirements"]
    E --> F["Phase 6: Architecture Assessment"]
    F --> G["Phase 7: Recommendations"]
    G --> H["Phase 8: Architecture Design"]
    H --> I["Phase 9: Security and Governance"]
    I --> J["Phase 10: Cost Estimation"]
    H --> K["Phase 11: Diagrams and Documents"]
    K --> L["Phase 12: Artifact Management"]
    L --> M["Phase 13: Safe Regeneration"]
    M --> N["Phase 14: Review and Approval"]
    N --> O["Phase 15: Administration and Polish"]
```

Some phases can proceed in parallel after their dependencies are satisfied.

## 3. Phase Overview

| Phase | Name | Priority | Main outcome |
|---|---|---|---|
| 01 | Frontend Foundation | Critical | Running frontend application |
| 02 | Application Shell | Critical | Navigation and layouts |
| 03 | Identity and Access | Critical | Authentication experience |
| 04 | Project Management | Critical | Project lifecycle |
| 05 | Discovery and Requirements | Critical | Project requirements workflow |
| 06 | Architecture Assessment | High | Assessment experience |
| 07 | Recommendations | High | Explainable recommendations |
| 08 | Architecture Design | High | Architecture decisions and structure |
| 09 | Security and Governance | High | Security and compliance workflows |
| 10 | Cost Estimation | Medium | Costing experience |
| 11 | Diagrams and Documents | High | Architecture artifacts |
| 12 | Artifact Management | Critical | Artifact lifecycle and versioning |
| 13 | Safe Regeneration | Critical | Proposal and diff workflow |
| 14 | Review and Approval | High | Architecture review lifecycle |
| 15 | Administration and Polish | Medium | Administration and production readiness |

---

# Phase 01: Frontend Foundation

**Goal:** Establish a maintainable frontend application.

### Implementation tasks

1. Initialize the Vite React TypeScript application.
2. Configure TypeScript strict mode.
3. Configure ESLint and Prettier.
4. Install and configure MUI.
5. Define the MUI theme.
6. Configure TanStack Query.
7. Configure React Router.
8. Configure React Hook Form and Zod.
9. Configure Vitest and React Testing Library.
10. Configure environment variables.
11. Implement the API client.
12. Establish the feature-oriented folder structure.

### Suggested structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── providers/
│   │   ├── router/
│   │   └── theme/
│   ├── shared/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utilities/
│   ├── features/
│   ├── layouts/
│   ├── stores/
│   └── main.tsx
├── tests/
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Acceptance criteria

- [ ] Application starts successfully.
- [ ] TypeScript strict mode is enabled.
- [ ] MUI theme is configured.
- [ ] Router is operational.
- [ ] Query client is configured.
- [ ] API client is operational.
- [ ] Environment variables are documented.
- [ ] Testing framework is operational.
- [ ] Linting and formatting work.
- [ ] CI can build and test the frontend.

**Deliverable:** Working frontend foundation.

Suggested commit:

`wasl: initialize frontend application foundation`

# Phase 02: Application Shell

**Goal:** Implement the common application layout and navigation.

### Implementation tasks

1. Implement AppHeader.
2. Implement AppSidebar.
3. Implement AppLayout.
4. Implement PageHeader.
5. Implement Breadcrumbs.
6. Implement main content container.
7. Implement responsive sidebar behavior.
8. Implement navigation configuration.
9. Implement route protection placeholders.
10. Implement the shared notification system.

### Components

```text
shared/components/
├── PageHeader/
├── Breadcrumbs/
├── StatusBadge/
├── LoadingState/
├── EmptyState/
├── ErrorState/
├── ConfirmDialog/
└── NotificationProvider/

layouts/
├── AppLayout/
├── AppHeader/
├── AppSidebar/
└── PublicLayout/
```

### Acceptance criteria

- [ ] Application shell renders correctly.
- [ ] Sidebar navigation works.
- [ ] Active route is highlighted.
- [ ] Breadcrumbs display correctly.
- [ ] Sidebar collapses responsively.
- [ ] Notification system works.
- [ ] Loading, empty, and error components are reusable.
- [ ] Keyboard navigation works.

**Deliverable:** Reusable application shell.

Suggested commit:

`wasl: implement application shell and navigation`

# Phase 03: Identity and Access Management

**Goal:** Implement the authentication and account-management experience.

### Screens

- SCR-001 Login.
- SCR-002 Registration.
- SCR-003 Password Recovery.
- SCR-028 User Profile.

### Implementation tasks

1. Implement login form.
2. Implement registration form.
3. Implement password recovery.
4. Implement session restoration.
5. Implement logout.
6. Implement authentication state.
7. Implement current-user retrieval.
8. Implement permission-aware navigation.
9. Implement protected routes.
10. Implement unauthorized and forbidden states.
11. Implement profile editing.

### API dependencies

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
POST   /api/v1/auth/password/forgot
POST   /api/v1/auth/password/reset
GET    /api/v1/users/me
PATCH  /api/v1/users/me
```

These are proposed frontend integration contracts and must be reconciled with the finalized backend API specification.

### Acceptance criteria

- [ ] Users can register.
- [ ] Users can log in.
- [ ] Users can log out.
- [ ] Sessions are restored after page refresh.
- [ ] Protected routes require authentication.
- [ ] Permissions control UI visibility.
- [ ] Backend authorization remains authoritative.
- [ ] Session tokens are not stored in local storage.
- [ ] Authentication errors are handled safely.

**Deliverable:** Functional authentication experience.

Suggested commit:

`wasl: implement identity and access management frontend`

# Phase 04: Project Management

**Goal:** Implement project creation and lifecycle management.

### Screens

- SCR-004 Dashboard.
- SCR-005 Project List.
- SCR-006 Create Project.
- SCR-007 Project Overview.

### Implementation tasks

1. Implement dashboard layout.
2. Implement project list.
3. Implement project search.
4. Implement project filtering.
5. Implement pagination.
6. Implement project creation form.
7. Implement project details.
8. Implement project editing.
9. Implement status changes.
10. Implement archive and restore.
11. Implement project context navigation.

### API dependencies

```text
GET    /api/v1/projects
POST   /api/v1/projects
GET    /api/v1/projects/{projectId}
PATCH  /api/v1/projects/{projectId}
POST   /api/v1/projects/{projectId}/archive
POST   /api/v1/projects/{projectId}/restore
```

### Acceptance criteria

- [ ] Users can create projects.
- [ ] Projects display their categories and statuses.
- [ ] Search and filtering work.
- [ ] Pagination works.
- [ ] Project details are accessible.
- [ ] Project lifecycle actions work.
- [ ] Archived projects remain available according to permissions.
- [ ] Project context is preserved when navigating project modules.

**Deliverable:** Functional project management experience.

Suggested commit:

`wasl: implement project management frontend`

# Phase 05: Discovery and Requirements

**Goal:** Capture and manage project requirements.

### Screens

- SCR-008 Business Context.
- SCR-009 Requirements List.
- SCR-010 Requirement Details.
- SCR-011 Requirements Assessment.

### Implementation tasks

1. Implement business context form.
2. Implement business objectives section.
3. Implement stakeholder information.
4. Implement functional requirements list.
5. Implement non-functional requirements list.
6. Implement requirement creation.
7. Implement requirement editing.
8. Implement requirement details.
9. Implement priority management.
10. Implement requirement status management.
11. Implement source references.
12. Implement requirement assessment indicators.

### API dependencies

Proposed resource groups:

```text
GET    /api/v1/projects/{projectId}/business-context
PUT    /api/v1/projects/{projectId}/business-context

GET    /api/v1/projects/{projectId}/requirements
POST   /api/v1/projects/{projectId}/requirements
GET    /api/v1/requirements/{requirementId}
PATCH  /api/v1/requirements/{requirementId}
```

### Acceptance criteria

- [ ] Business context can be captured.
- [ ] Functional requirements can be managed.
- [ ] Non-functional requirements can be managed.
- [ ] Requirements have stable identifiers.
- [ ] Requirement priorities and statuses are visible.
- [ ] Source references can be displayed.
- [ ] Requirement changes are reflected in the UI.
- [ ] Assessment progress is visible.

**Deliverable:** Functional discovery and requirements workflow.

Suggested commit:

`wasl: implement discovery and requirements frontend`

# Phase 06: Architecture Assessment

**Goal:** Evaluate requirements and identify architecture drivers.

### Screen

- SCR-011 Requirements Assessment, including assessment views.

### Implementation tasks

1. Implement assessment summary.
2. Implement architecture quality attributes.
3. Implement requirement completeness indicators.
4. Implement constraints and assumptions.
5. Implement assessment results.
6. Implement missing-information warnings.
7. Implement assessment history where supported.
8. Implement links to relevant requirements.

### Acceptance criteria

- [ ] Assessment results are understandable.
- [ ] Architecture drivers are identifiable.
- [ ] Missing information is highlighted.
- [ ] Requirements can be traced to assessment findings.
- [ ] Assessment changes are reflected correctly.
- [ ] Users can identify what needs attention.

**Deliverable:** Architecture assessment experience.

Suggested commit:

`wasl: implement architecture assessment frontend`

# Phase 07: Architecture Recommendations

**Goal:** Display explainable architecture pattern and technology recommendations.

### Screens

- SCR-013 Pattern Recommendations.
- SCR-014 Technology Recommendations.

### Implementation tasks

1. Implement recommendation overview.
2. Implement pattern recommendation cards.
3. Implement technology recommendation cards.
4. Implement suitability indicators.
5. Implement applied rule explanations.
6. Implement supporting factors.
7. Implement trade-off presentation.
8. Implement assumptions.
9. Implement source requirement references.
10. Implement recommendation comparison.

### Acceptance criteria

- [ ] Recommended options are clearly identified.
- [ ] Supporting factors are visible.
- [ ] Applied rules can be inspected.
- [ ] Trade-offs are explained.
- [ ] Assumptions are visible.
- [ ] Source requirements are traceable.
- [ ] Users can compare alternatives.
- [ ] Recommendations are not presented as unexplained predictions.

**Deliverable:** Explainable architecture recommendation experience.

Suggested commit:

`wasl: implement architecture pattern and technology recommendations`

# Phase 08: Architecture Design

**Goal:** Allow users to organize the proposed architecture and record decisions.

### Screens

- SCR-012 Architecture Overview.
- SCR-015 Architecture Decisions.

### Implementation tasks

1. Implement architecture overview.
2. Implement architecture component summary.
3. Implement architecture pattern selection.
4. Implement architecture decision records.
5. Implement decision creation.
6. Implement decision editing.
7. Implement decision status.
8. Implement decision rationale.
9. Implement decision alternatives.
10. Implement requirement traceability.

### Acceptance criteria

- [ ] Architecture overview is understandable.
- [ ] Architecture decisions can be created.
- [ ] Decision rationale is recorded.
- [ ] Alternatives are visible.
- [ ] Decisions reference relevant requirements.
- [ ] Decision history is preserved according to backend lifecycle rules.

**Deliverable:** Architecture design workspace.

Suggested commit:

`wasl: implement architecture design and decisions`

# Phase 09: Security and Governance

**Goal:** Implement security assessment and compliance workflows.

### Screens

- SCR-016 Security Assessment.
- SCR-017 Governance.

### Implementation tasks

1. Implement security assessment overview.
2. Implement security control list.
3. Implement control status indicators.
4. Implement control details.
5. Implement security gaps.
6. Implement framework selection.
7. Implement compliance assessment.
8. Implement evidence references.
9. Implement governance findings.
10. Implement recommendations and remediation status.

### Acceptance criteria

- [ ] Security controls are visible.
- [ ] Control status is understandable.
- [ ] Frameworks are identifiable.
- [ ] Security gaps are highlighted.
- [ ] Evidence references are accessible.
- [ ] Mandatory controls are distinguished from recommendations.
- [ ] Governance findings are traceable.

**Deliverable:** Security and governance experience.

Suggested commit:

`wasl: implement security and governance frontend`

# Phase 10: Cost Estimation

**Goal:** Display architecture cost estimates and assumptions.

### Screen

- SCR-018 Cost Estimate.

### Implementation tasks

1. Implement cost summary.
2. Implement cost breakdown.
3. Implement infrastructure cost categories.
4. Implement operational cost categories.
5. Implement pricing assumptions.
6. Implement pricing source information.
7. Implement currency and estimate period display.
8. Implement estimate comparison where supported.
9. Implement warnings for incomplete assumptions.

### Acceptance criteria

- [ ] Total estimates are visible.
- [ ] Cost breakdown is understandable.
- [ ] Currency and period are explicit.
- [ ] Assumptions are visible.
- [ ] Pricing source is identified where available.
- [ ] Indicative estimates are not presented as guaranteed quotes.

**Deliverable:** Cost estimation experience.

Suggested commit:

`wasl: implement architecture cost estimation frontend`

# Phase 11: Diagrams and Documents

**Goal:** Generate, view, and edit architecture diagrams and documents.

### Screens

- SCR-019 Diagram Workspace.
- SCR-020 Document List.

### Implementation tasks

1. Implement diagram list.
2. Implement Mermaid editor.
3. Implement Mermaid preview.
4. Implement diagram validation.
5. Implement diagram save operation.
6. Implement diagram export.
7. Implement document list.
8. Implement document preview.
9. Implement document generation actions.
10. Implement document download.

### Acceptance criteria

- [ ] Mermaid source can be edited.
- [ ] Diagram preview renders correctly.
- [ ] Syntax errors are displayed.
- [ ] Invalid source is preserved.
- [ ] Diagrams can be saved.
- [ ] Documents can be generated.
- [ ] Generated documents can be previewed and exported.
- [ ] Diagram alternatives have textual descriptions.

**Deliverable:** Diagram and document workspace.

Suggested commit:

`wasl: implement architecture diagrams and documents frontend`

# Phase 12: Artifact Management

**Goal:** Implement centralized artifact management and version history.

### Screens

- SCR-021 Artifact List.
- SCR-022 Artifact Details.

### Implementation tasks

1. Implement artifact list.
2. Implement artifact filtering.
3. Implement artifact details.
4. Implement artifact metadata.
5. Implement artifact status.
6. Implement artifact version history.
7. Implement source references.
8. Implement dependency information.
9. Implement stale-artifact indicators.
10. Implement artifact editing.
11. Implement version conflict handling.

### Acceptance criteria

- [ ] Artifacts can be listed.
- [ ] Artifact types and statuses are visible.
- [ ] Versions can be inspected.
- [ ] Source references are accessible.
- [ ] Dependencies are identifiable.
- [ ] Stale artifacts are clearly marked.
- [ ] Manual edits are protected.
- [ ] Version conflicts preserve local changes.
- [ ] Previous versions remain accessible.

**Deliverable:** Centralized artifact management.

Suggested commit:

`wasl: implement artifact management and version history`

# Phase 13: Safe Regeneration

**Goal:** Implement safe artifact regeneration.

### Screen

- SCR-023 Regeneration Proposal.

### Implementation tasks

1. Implement regeneration request.
2. Implement proposal details.
3. Implement current and proposed version headers.
4. Implement regeneration reason.
5. Implement source changes summary.
6. Implement structured diff viewer.
7. Implement manual-edit impact warnings.
8. Implement dependency impact information.
9. Implement accept proposal action.
10. Implement reject proposal action.
11. Implement proposal status.
12. Implement regeneration history.

### Acceptance criteria

- [ ] Regeneration creates a proposal.
- [ ] Current and proposed versions are visible.
- [ ] Source changes are explained.
- [ ] Added, modified, and removed content is identifiable.
- [ ] Manual edits at risk are highlighted.
- [ ] Users can inspect the diff.
- [ ] Accept and reject are explicit.
- [ ] Reject preserves the current artifact.
- [ ] Accept creates a new version.
- [ ] Previous versions remain accessible.
- [ ] No silent overwrite is possible.

**Deliverable:** Safe regeneration workflow.

Suggested commit:

`wasl: implement safe artifact regeneration workflow`

# Phase 14: Review and Approval

**Goal:** Implement architecture review and approval.

### Screen

- SCR-024 Review Summary.

### Implementation tasks

1. Implement review summary.
2. Implement artifact completeness indicators.
3. Implement requirement coverage summary.
4. Implement unresolved findings.
5. Implement reviewer information.
6. Implement review comments if supported by the finalized domain model.
7. Implement approval action.
8. Implement rejection or return-for-changes action.
9. Implement approval history.
10. Implement final architecture package status.

### Acceptance criteria

- [ ] Review summary is understandable.
- [ ] Required artifacts are identifiable.
- [ ] Missing items are highlighted.
- [ ] Approval eligibility is clear.
- [ ] Only authorized users can approve.
- [ ] Approval actions are confirmed by the backend.
- [ ] Approval history is accessible.

**Deliverable:** Architecture review and approval experience.

Suggested commit:

`wasl: implement architecture review and approval frontend`

# Phase 15: Administration and Production Readiness

**Goal:** Complete administration interfaces and improve frontend production readiness.

### Screens

- SCR-025 User Administration.
- SCR-026 Rules Management.
- SCR-027 Catalog Management.

### Implementation tasks

1. Implement user administration.
2. Implement user status management.
3. Implement role and permission views.
4. Implement rules list.
5. Implement rule details.
6. Implement rule creation and editing.
7. Implement rule priority and activation.
8. Implement catalog management.
9. Implement architecture pattern catalogs.
10. Implement technology catalogs.
11. Implement framework catalogs.
12. Implement final responsive testing.
13. Implement accessibility verification.
14. Review performance.
15. Review frontend security.
16. Complete frontend documentation.

### Acceptance criteria

- [ ] Authorized administrators can manage users.
- [ ] Rules can be inspected and managed.
- [ ] Rule changes are validated.
- [ ] Catalogs can be managed.
- [ ] Permission restrictions work.
- [ ] Audit-related information is presented where supported.
- [ ] Performance targets are verified.
- [ ] Accessibility checks pass.
- [ ] Responsive checks pass.
- [ ] Production build is successful.

**Deliverable:** Complete Wasl frontend MVP.

Suggested commit:

`wasl: complete administration and frontend production readiness`

---

## 4. Shared Component Implementation Order

Build shared components before feature-specific screens depend on them.

| Order | Component | Used by |
|---:|---|---|
| 1 | AppLayout | Entire application |
| 2 | AppHeader | Entire application |
| 3 | AppSidebar | Entire application |
| 4 | PageHeader | All pages |
| 5 | Breadcrumbs | Project and admin screens |
| 6 | LoadingState | All features |
| 7 | EmptyState | Lists and dashboards |
| 8 | ErrorState | All features |
| 9 | StatusBadge | Projects, requirements, artifacts |
| 10 | ConfirmDialog | Consequential actions |
| 11 | DataTable | Projects, requirements, artifacts, users |
| 12 | SearchInput | Lists and catalogs |
| 13 | FilterBar | Lists and catalogs |
| 14 | FormField | Forms |
| 15 | NotificationProvider | Entire application |
| 16 | SourceReferences | Recommendations and artifacts |
| 17 | RecommendationCard | Architecture recommendations |
| 18 | ArtifactCard | Artifact management |
| 19 | ArtifactVersionList | Artifact management |
| 20 | ArtifactDiffViewer | Safe regeneration |
| 21 | RuleExplanationPanel | Recommendation explanations |
| 22 | MermaidEditor | Diagram workspace |

## 5. Frontend API Integration Strategy

Integrate each feature with its backend API as soon as the corresponding backend contract is stable.

Do not build the entire frontend using hardcoded mock data and postpone integration until the end.

### Integration sequence

1. Authentication.
2. Current user and permissions.
3. Projects.
4. Business context.
5. Requirements.
6. Assessment.
7. Recommendations.
8. Architecture decisions.
9. Security and governance.
10. Cost estimates.
11. Diagrams and documents.
12. Artifacts and versions.
13. Regeneration proposals.
14. Reviews and approvals.
15. Administration.

### API integration rules

- Define typed API contracts.
- Centralize the API client.
- Handle errors consistently.
- Use TanStack Query.
- Validate request and response data where appropriate.
- Follow the backend's versioning and concurrency contracts.
- Avoid feature-specific authentication implementations.
- Keep frontend and backend authorization responsibilities separate.

## 6. Cross-Feature Dependencies

| Feature | Depends on |
|---|---|
| Dashboard | Identity, Projects |
| Project workspace | Identity, Projects |
| Requirements | Projects |
| Assessment | Requirements |
| Pattern recommendations | Assessment, Rules |
| Technology recommendations | Assessment, Rules, Pattern recommendations |
| Architecture design | Recommendations, Requirements |
| Security assessment | Requirements, Architecture design |
| Governance | Security, Requirements |
| Cost estimation | Architecture design, Technology selection |
| Diagrams | Architecture design |
| Documents | Requirements, Architecture, Security, Costing |
| Artifact management | Generated documents and diagrams |
| Safe regeneration | Artifact management, Source traceability |
| Review and approval | Artifacts, Requirements, Governance |
| Administration | Identity, Rules, Catalogs |

## 7. Definition of Done for Each Phase

A phase is complete only when:

- All planned screens and components are implemented.
- Backend integration is completed for the agreed scope.
- Loading, empty, success, and error states are implemented.
- Permissions are respected.
- Responsive layouts are verified.
- Accessibility requirements are checked.
- Relevant unit and component tests pass.
- Critical user journeys have integration or E2E coverage.
- No critical or high-severity defects remain.
- Documentation is updated.
- Changes are committed to Git.

## 8. Recommended Development Workflow

Use the following process for each feature.

```text
1. Review requirements
        |
        v
2. Review screen specification
        |
        v
3. Confirm API contract
        |
        v
4. Identify reusable components
        |
        v
5. Implement feature types and schemas
        |
        v
6. Implement API functions and hooks
        |
        v
7. Implement UI components
        |
        v
8. Implement page and interactions
        |
        v
9. Add tests
        |
        v
10. Perform UX/UI review
        |
        v
11. Validate accessibility and responsiveness
        |
        v
12. Commit changes
```

## 9. Recommended MVP Delivery Priorities

For the first usable MVP, prioritize the following end-to-end workflow:

1. Register and authenticate.
2. Create a project.
3. Capture business context.
4. Define requirements.
5. Assess requirements.
6. Generate architecture recommendations.
7. Record architecture decisions.
8. Generate diagrams and documents.
9. Manage artifacts and versions.
10. Review a regeneration proposal.
11. Accept or reject the proposal.
12. Review and approve the architecture package.

Security assessment, governance, and cost estimation must be implemented according to the agreed MVP scope and their dependencies. They should not be silently omitted from the product requirements.

## 10. Final Implementation Principles

- Build incrementally.
- Integrate APIs early.
- Reuse shared components.
- Keep frontend business logic maintainable.
- Protect user-created content.
- Preserve artifact history.
- Explain recommendations.
- Make every workflow state visible.
- Test accessibility continuously.
- Keep the frontend aligned with the backend domain model.

**Final principle:** Implement Wasl as a sequence of complete, testable user workflows rather than a collection of disconnected screens.
