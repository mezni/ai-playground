# Wasl — Information Architecture

## 1. Purpose

This document defines how Wasl's features, modules, pages, and navigation are organized.

It establishes:
- Application structure.
- Primary and secondary navigation.
- Page hierarchy.
- Route organization.
- Project workspace structure.
- Architecture workflow navigation.
- Cross-module navigation.
- User journeys.
- Navigation behavior and rules.

The objective is to help users navigate complex architecture-design activities without losing context.

## 2. Information Architecture Principles

### 2.1 Project-centered experience

A project is the primary workspace in Wasl.

Requirements, assessments, architecture designs, recommendations, security assessments, cost estimates, diagrams, documents, and reviews belong to a project.

### 2.2 Workflow-oriented navigation

Users should be able to understand where they are in the architecture-design process.

### 2.3 Consistent navigation

The same navigation patterns must be used across all modules.

### 2.4 Context preservation

When navigating between project modules, preserve the active project context.

### 2.5 Progressive disclosure

Show the most important information first. Make detailed technical information available when users need it.

## 3. Application Structure

Wasl has three primary application areas:

1. Public area.
2. Authenticated application.
3. Project workspace.

```mermaid
flowchart TD
    A[Wasl Application] --> B[Public Area]
    A --> C[Authenticated Application]

    B --> D[Login]
    B --> E[Registration]
    B --> F[Password Recovery]

    C --> G[Dashboard]
    C --> H[Projects]
    C --> I[Administration]
    C --> J[User Profile]

    H --> K[Project Workspace]

    K --> L[Overview]
    K --> M[Discovery]
    K --> N[Architecture]
    K --> O[Security and Governance]
    K --> P[Costing]
    K --> Q[Artifacts]
    K --> R[Review and Approval]
```

## 4. Global Application Navigation

### 4.1 Primary sidebar

The authenticated application uses a persistent sidebar.

| Navigation item | Route | Purpose |
|---|---|---|
| Dashboard | `/dashboard` | Overview and recent activity |
| Projects | `/projects` | Manage architecture projects |
| Administration | `/admin` | Manage catalogs and rules |
| Profile | `/profile` | Manage personal account settings |

Administration is visible only to users with the appropriate permissions.

### 4.2 Header

The global header contains:

- Wasl logo.
- Sidebar toggle.
- Breadcrumbs or current location.
- User profile menu.
- Session/account actions.

The header must remain consistent across authenticated pages.

### 4.3 Navigation hierarchy

```text
Wasl
│
├── Dashboard
│
├── Projects
│   ├── Project List
│   ├── Create Project
│   └── Project Workspace
│
├── Administration
│   ├── Architecture Patterns
│   ├── Technology Catalog
│   ├── Security Frameworks
│   ├── Rules Management
│   └── Cost Catalog
│
├── Profile
│   ├── Personal Information
│   └── Account Security
│
└── Authentication
    ├── Login
    ├── Registration
    └── Password Recovery
```

## 5. Dashboard

Route: `/dashboard`

Purpose: Provide an overview of the user's architecture work.

### 5.1 Dashboard sections

| Section | Information |
|---|---|
| Welcome | User greeting and application context |
| Project summary | Total, active, draft, completed projects |
| Recent projects | Recently accessed projects |
| Recent activity | Recent project and artifact activities |
| Pending reviews | Items requiring user attention |
| Quick actions | Create project, open project |

### 5.2 Dashboard actions

- Create a project.
- Open a recent project.
- View all projects.
- Continue recent work.
- Open an item awaiting review.

### 5.3 Dashboard wireframe

```text
+--------------------------------------------------------+
| Header                                                 |
+------------------+-------------------------------------+
| Sidebar          | Dashboard                           |
|                  |                                     |
| Dashboard        | Welcome back                        |
| Projects         |                                     |
| Administration   | +---------+ +---------+ +---------+ |
|                  | | Total   | | Active  | | Draft   | |
|                  | |Projects | |Projects | |Projects | |
|                  | +---------+ +---------+ +---------+ |
|                  |                                     |
|                  | Recent Projects                     |
|                  | +---------------------------------+ |
|                  | | Project | Category | Status     | |
|                  | +---------------------------------+ |
|                  |                                     |
|                  | Pending Reviews                     |
|                  | +---------------------------------+ |
+------------------+-------------------------------------+
```

## 6. Projects

Route: `/projects`

Purpose: Manage architecture projects.

### 6.1 Project list

The project list displays:

| Field | Description |
|---|---|
| Name | Project name |
| Category | Project category |
| Status | Current lifecycle status |
| Owner | Project owner |
| Last updated | Last modification date |
| Actions | Open, edit, archive |

Supported project categories:

- Traditional Solution.
- AI Enhancement.
- AI Solution.
- Agentic AI.

### 6.2 Project list actions

- Create project.
- Search projects.
- Filter by category.
- Filter by status.
- Sort projects.
- Open project.
- Edit project.
- Archive project.

### 6.3 Create project

Route: `/projects/new`

The project creation flow collects:

- Project name.
- Description.
- Project category.

After creation, the user enters the project workspace.

### 6.4 Project details

Route: `/projects/:projectId`

This route opens the project workspace.

## 7. Project Workspace

The project workspace is the primary working environment in Wasl.

It uses a project-specific navigation menu.

### 7.1 Workspace navigation

| Navigation item | Route | Purpose |
|---|---|---|
| Overview | `/overview` | Project summary and progress |
| Discovery | `/discovery` | Business context and requirements |
| Assessment | `/assessment` | Evaluate requirements and constraints |
| Architecture | `/architecture` | Architecture design and recommendations |
| Security | `/security` | Security assessment |
| Governance | `/governance` | Compliance and governance |
| Costing | `/costing` | Cost estimates |
| Diagrams | `/diagrams` | Architecture diagrams |
| Documents | `/documents` | Generated architecture documents |
| Artifacts | `/artifacts` | Artifact inventory and history |
| Reviews | `/reviews` | Review and approval workflow |

### 7.2 Workspace hierarchy

```text
Project Workspace
│
├── Overview
│
├── Discovery
│   ├── Business Context
│   └── Requirements
│
├── Assessment
│   ├── Requirements Assessment
│   └── Architecture Assessment
│
├── Architecture
│   ├── Architecture Overview
│   ├── Pattern Recommendations
│   ├── Technology Recommendations
│   └── Architecture Decisions
│
├── Security
│   ├── Security Assessment
│   └── Security Controls
│
├── Governance
│   ├── Compliance Frameworks
│   └── Governance Findings
│
├── Costing
│   ├── Cost Estimate
│   └── Cost Assumptions
│
├── Diagrams
│   ├── Context Diagram
│   └── Container Diagram
│
├── Documents
│   ├── Architecture Recommendation
│   ├── High-Level Design
│   └── Generated Documents
│
├── Artifacts
│   ├── Artifact List
│   ├── Artifact Details
│   ├── Version History
│   └── Regeneration Proposals
│
└── Reviews
    ├── Review Summary
    ├── Review Findings
    └── Approval
```

## 8. Project Overview

Route: `/projects/:projectId/overview`

Purpose: Show the overall project status and architecture progress.

Sections:

1. Project information.
2. Project category and status.
3. Workflow progress.
4. Requirements summary.
5. Architecture recommendation summary.
6. Security summary.
7. Cost estimate summary.
8. Recent artifacts.
9. Pending actions.

The overview should answer:

- What is the current project status?
- What has been completed?
- What remains to be done?
- Are there blockers?
- Which artifacts require attention?

## 9. Discovery

Route prefix: `/projects/:projectId/discovery`

### 9.1 Business context

Route: `/business-context`

Information:
- Business problem.
- Business objectives.
- Stakeholders.
- Scope.
- Constraints.
- Assumptions.
- Success criteria.

### 9.2 Requirements

Route: `/requirements`

Information:
- Functional requirements.
- Non-functional requirements.
- Business requirements.
- Technical constraints.
- Requirement priorities.
- Requirement sources.
- Requirement status.

Requirement details should be accessible from the requirements list.

## 10. Assessment

Route prefix: `/projects/:projectId/assessment`

### 10.1 Requirements assessment

Evaluate requirements for:
- Completeness.
- Clarity.
- Consistency.
- Priority.
- Dependencies.
- Feasibility.

### 10.2 Architecture assessment

Evaluate project characteristics and constraints to support architecture decisions.

Display:
- Assessment results.
- Identified risks.
- Constraints.
- Missing information.
- Applied assessment rules.
- Recommended next actions.

## 11. Architecture

Route prefix: `/projects/:projectId/architecture`

### 11.1 Architecture overview

Display:
- Selected architecture approach.
- Architecture characteristics.
- Key decisions.
- Architecture components.
- Related recommendations.

### 11.2 Pattern recommendations

Display:
- Recommended architecture patterns.
- Alternative patterns.
- Supporting requirements.
- Applied rules.
- Advantages.
- Disadvantages.
- Trade-offs.

### 11.3 Technology recommendations

Display:
- Recommended technologies.
- Alternative technologies.
- Technology categories.
- Compatibility considerations.
- Supporting rules.
- Assumptions and limitations.

### 11.4 Architecture decisions

Display:
- Decision identifier.
- Decision title.
- Context.
- Options considered.
- Decision outcome.
- Consequences.
- Related requirements.

## 12. Security and Governance

### 12.1 Security

Route: `/projects/:projectId/security`

Sections:
- Security requirements.
- Security assessment.
- Threats and risks.
- Security controls.
- Control implementation status.
- Findings.

### 12.2 Governance

Route: `/projects/:projectId/governance`

Sections:
- Selected frameworks.
- Compliance requirements.
- Control mappings.
- Compliance findings.
- Evidence and traceability.

The interface must distinguish:
- Applicable controls.
- Implemented controls.
- Partially implemented controls.
- Missing controls.
- Not applicable controls.

## 13. Costing

Route: `/projects/:projectId/costing`

Sections:
- Cost estimate summary.
- Cost categories.
- Infrastructure assumptions.
- Pricing sources.
- Monthly estimates.
- Annual estimates.
- Cost breakdown.
- Estimate limitations.

Display the assumptions and pricing source alongside the estimate.

Estimates must be presented as indicative rather than guaranteed prices.

## 14. Diagrams

Route: `/projects/:projectId/diagrams`

Supported MVP diagrams:
- Context Diagram.
- Container Diagram.

Diagram workspace:

```text
+--------------------------------------------------------+
| Diagrams                              [Generate]        |
+--------------------------------------------------------+
| Diagram List       | Diagram Workspace                 |
|                    |                                   |
| Context Diagram    |                                   |
| Container Diagram  |         Diagram Preview           |
|                    |                                   |
|                    |                                   |
|                    +-----------------------------------+
|                    | Mermaid Source                    |
|                    |                                   |
|                    | [Save] [Preview]                  |
+--------------------------------------------------------+
```

Rules:
- Keep the diagram preview and source accessible.
- Support Mermaid source editing.
- Display syntax errors clearly.
- Preserve the previous valid version when an edit fails.
- Do not silently replace manual changes during regeneration.

## 15. Documents

Route: `/projects/:projectId/documents`

MVP documents:
- Architecture Recommendation.
- Security Controls.
- Cost Estimate.
- High-Level Design.

Document list information:
- Document name.
- Document type.
- Version.
- Status.
- Last updated.
- Actions.

Document actions:
- View.
- Edit.
- Generate.
- Regenerate.
- Review.
- Export.

## 16. Artifacts

Route: `/projects/:projectId/artifacts`

Purpose: Provide a centralized inventory of project artifacts.

### 16.1 Artifact list

Display:
- Name.
- Type.
- Version.
- Status.
- Last updated.
- Source references.
- Actions.

### 16.2 Artifact details

Route: `/projects/:projectId/artifacts/:artifactId`

Display:
- Artifact content.
- Metadata.
- Version history.
- Source requirements.
- Source decisions.
- Dependencies.
- Manual edits.
- Regeneration history.

### 16.3 Regeneration proposal

Route: `/projects/:projectId/artifacts/:artifactId/regeneration/:proposalId`

Display:
- Current version.
- Proposed version.
- Added changes.
- Modified changes.
- Removed changes.
- Reasons for changes.
- Source version information.

Actions:
- Accept proposal.
- Reject proposal.

Acceptance must create a new artifact version. Rejection must preserve the current version.

## 17. Reviews and Approval

Route: `/projects/:projectId/reviews`

Sections:
- Review summary.
- Review checklist.
- Review findings.
- Outstanding issues.
- Approval status.
- Review history.

Approval actions must respect backend permissions and artifact lifecycle rules.

## 18. Administration

Route prefix: `/admin`

Administration is restricted by permissions.

### 18.1 Catalog management

| Module | Purpose |
|---|---|
| Architecture patterns | Maintain architecture patterns |
| Technology catalog | Maintain technology options |
| Security frameworks | Maintain security frameworks |
| Cost catalog | Maintain cost assumptions and pricing references |
| Rules management | Manage recommendation rules |

### 18.2 Rules management

Route: `/admin/rules`

Sections:
- Rule list.
- Rule details.
- Rule conditions.
- Rule actions.
- Priority.
- Severity.
- Version history.
- Activation status.

Rules must be versioned and changes must be auditable.

### 18.3 User administration

Route: `/admin/users`

Actions:
- List users.
- View user.
- Assign roles.
- Change account status.

All actions must enforce backend authorization.

## 19. Profile

Route: `/profile`

Sections:
- Personal information.
- Email.
- Account security.
- Password change.
- Session management, if exposed by the product.

## 20. Route Structure

Recommended frontend route hierarchy:

```text
/
├── login
├── register
├── forgot-password
│
├── dashboard
│
├── projects
│   ├── new
│   └── :projectId
│       ├── overview
│       ├── discovery
│       │   ├── business-context
│       │   └── requirements
│       ├── assessment
│       ├── architecture
│       │   ├── overview
│       │   ├── patterns
│       │   ├── technologies
│       │   └── decisions
│       ├── security
│       ├── governance
│       ├── costing
│       ├── diagrams
│       ├── documents
│       ├── artifacts
│       │   └── :artifactId
│       │       └── regeneration
│       │           └── :proposalId
│       └── reviews
│
├── admin
│   ├── users
│   ├── patterns
│   ├── technologies
│   ├── frameworks
│   ├── costs
│   └── rules
│
└── profile
```

Routes are conceptual page identifiers. The frontend implementation should define and validate the final route configuration.

## 21. Navigation and Interaction Rules

### 21.1 Active navigation

- Highlight the current primary navigation item.
- Highlight the current project workspace section.
- Keep expanded navigation groups consistent.
- Do not highlight unrelated navigation items.

### 21.2 Breadcrumbs

Example:

```text
Projects > Customer Platform > Architecture > Pattern Recommendations
```

Rules:
- Show the current navigation hierarchy.
- Allow navigation to valid parent pages.
- Keep the active project context visible.

### 21.3 Unsaved changes

- Detect unsaved changes in editable forms and diagram source.
- Warn users before navigating away.
- Provide an option to remain on the page.
- Do not discard changes without explicit user action.

### 21.4 Permissions

- Hide or disable unavailable actions according to the UI authorization policy.
- Display a clear explanation when an action is unavailable.
- Always enforce permissions on the backend.

### 21.5 Deep links

- Support direct navigation to authorized project pages.
- Validate project access before loading project content.
- Handle deleted, unavailable, and unauthorized resources appropriately.

## 22. Primary User Journeys

### Journey A: Create a project

```mermaid
flowchart TD
    A[Dashboard] --> B[Projects]
    B --> C[Create Project]
    C --> D[Enter Project Details]
    D --> E[Save Project]
    E --> F[Project Workspace]
    F --> G[Project Overview]
```

### Journey B: Design an architecture

```mermaid
flowchart TD
    A[Project Overview] --> B[Discovery]
    B --> C[Business Context]
    C --> D[Requirements]
    D --> E[Assessment]
    E --> F[Architecture]
    F --> G[Pattern Recommendations]
    G --> H[Technology Recommendations]
    H --> I[Architecture Decisions]
    I --> J[Diagrams]
    J --> K[Documents]
```

### Journey C: Review security and cost

```mermaid
flowchart TD
    A[Project Overview] --> B[Security Assessment]
    B --> C[Security Controls]
    C --> D[Governance]
    D --> E[Costing]
    E --> F[Review Results]
```

### Journey D: Regenerate an artifact

```mermaid
flowchart TD
    A[Artifact Details] --> B[Request Regeneration]
    B --> C[Generate Proposal]
    C --> D[Review Differences]
    D --> E{User Decision}
    E -->|Accept| F[Create New Version]
    E -->|Reject| G[Preserve Current Version]
    F --> H[Update Artifact History]
    G --> H
```

## 23. Navigation Acceptance Criteria

- [ ] Public and authenticated routes are separated.
- [ ] Authenticated application shell is implemented.
- [ ] Primary navigation is implemented.
- [ ] Project list and creation routes are implemented.
- [ ] Project workspace navigation is implemented.
- [ ] Project context is preserved.
- [ ] Breadcrumbs reflect the current location.
- [ ] Administration routes enforce permissions.
- [ ] Direct routes validate resource access.
- [ ] Unsaved changes are handled.
- [ ] Loading, error, and not-found states exist.
- [ ] Critical user journeys are covered by end-to-end tests.

## 24. Governance

This document is the source of truth for Wasl's frontend information architecture.

Any change to the navigation structure must:
1. Have a clear product requirement.
2. Be consistent with the product specification.
3. Preserve project context.
4. Be reviewed for usability.
5. Update this document and affected route definitions.
