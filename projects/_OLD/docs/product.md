# ArchFlow — Product Requirements Document

**Project:** ArchFlow  
**Repository:** `arch-flow`  
**Document:** Product Requirements Document  
**Version:** 1.2  
**Status:** Draft — Core Semantics Resolved  
**Product Type:** AI-powered Product Discovery & Architecture Workspace

## Document History

| Version | Date | Change |
|---|---|---|
| 1.2 | 2026-12-09 | Resolved review findings: approved-only generation sources, stale propagation, generation job and proposal model, MVP scope split, C4 rendering decision, concurrency, quotas, account lifecycle, per-type templates, glossary. |
| 1.1 | 2026-12-09 | Initial product scope defined. |

---

# 1. Product Overview

## 1.1 Vision

ArchFlow is an AI-powered workspace that helps software architects transform raw product ideas into structured product requirements, technical documentation, and visual architecture diagrams.

The platform provides a unified environment to capture ideas, organize requirements, generate technical documentation, visualize system architecture, and manage changes throughout the product design lifecycle.

## 1.2 Mission

Reduce the time and effort required to move from an initial product concept to a shared, structured, and technically aligned product design.

## 1.3 Product Positioning

ArchFlow connects:

- Product discovery.
- Requirements engineering.
- Domain modeling.
- Software architecture.
- Technical documentation.
- Visual modeling.
- AI-assisted engineering.

Unlike standalone AI chat interfaces or diagramming tools, ArchFlow maintains traceability between product ideas, documentation, diagrams, and their respective versions.

## 1.4 Core Value Proposition

ArchFlow allows a software architect to:

1. Capture an initial product idea.
2. Transform it into structured requirements.
3. Generate product and technical documentation.
4. Generate architecture diagrams.
5. Edit and refine generated artifacts.
6. Track changes between versions.
7. Regenerate affected artifacts without losing manual modifications.

**Core product principle:**

Every generated artifact must remain traceable to the exact source versions used to create it.

## 1.5 Glossary

| Term | Definition |
|---|---|
| Artifact | A logical, versioned unit of project content: an idea, a document, or a diagram. |
| Artifact Version | An immutable snapshot of an artifact's content at a point in time. |
| Idea Version | An artifact version of the Product Idea artifact. |
| Source Reference | The exact artifact version IDs, plus generation parameters, used to produce a version. |
| Stale | A derived state where at least one referenced source version has been superseded by a newer approved version of that source. |
| Proposal | A candidate replacement version produced by regeneration, awaiting accept or reject. |
| Generation Job | An asynchronous unit of work that invokes the LLM and produces content or a proposal. |
| Approved | A version explicitly marked by the owner as the reviewed source of truth. |

---

# 2. Problem Statement

## 2.1 Current Problems

Software architects and product builders often work with disconnected tools and documents.

Common challenges include:

1. Product ideas are captured in unstructured notes.
2. Requirements are manually transformed into technical documentation.
3. Architecture diagrams are created separately from documentation.
4. Changes to product requirements do not propagate to related artifacts.
5. Different stakeholders maintain different versions of the same information.
6. AI-generated content is difficult to organize, validate, and maintain.
7. Regenerating AI content can overwrite manual refinements.
8. Manual formatting and documentation consume valuable engineering time.

## 2.2 Problem to Solve

How can we provide a unified workspace that transforms an initial product idea into structured, traceable, and editable product and architecture artifacts with AI assistance?

## 2.3 Proposed Solution

ArchFlow provides a project-centric workspace where users can:

- Create and manage projects.
- Capture and structure product ideas.
- Generate product requirements and technical documentation.
- Generate architecture and workflow diagrams.
- Edit generated artifacts.
- Maintain immutable version history.
- Track relationships between source and generated artifacts.
- Detect outdated artifacts.
- Review regeneration proposals.
- Export project documentation and diagrams.

---

# 3. Target Users

## 3.1 Primary Persona: Software Architect

**Responsibilities:**

- Design software architectures.
- Translate business requirements into technical solutions.
- Define system components and integrations.
- Create technical documentation.
- Communicate architecture decisions.
- Maintain architecture consistency.

**Needs:**

- Generate architecture documentation.
- Create C4 and UML diagrams.
- Maintain domain models.
- Track architectural decisions.
- Keep documentation synchronized with changing requirements.
- Reduce repetitive documentation work.

## 3.2 Secondary Persona: AI Architect

**Responsibilities:**

- Design AI-powered applications.
- Define LLM integration architectures.
- Design RAG and agentic workflows.
- Evaluate AI system components.

**Needs:**

- Document AI system requirements.
- Visualize agent workflows.
- Document LLM providers and integrations.
- Define evaluation, security, and observability requirements.

The System Design template includes optional AI sections (LLM providers, retrieval design, agent workflow, evaluation, guardrails) to serve this persona.

## 3.3 Secondary Persona: Product Builder

**Responsibilities:**

- Validate product ideas.
- Define product capabilities.
- Identify target users.
- Translate ideas into implementable requirements.

**Needs:**

- Capture initial ideas.
- Generate PRDs.
- Define user journeys.
- Collaborate with technical stakeholders.

---

# 4. Product Goals

## 4.1 Primary Goals

1. Provide a centralized workspace for every product project.
2. Simplify product idea capture and organization.
3. Automate the creation of structured documentation.
4. Generate editable visual diagrams from product information.
5. Maintain traceability between source ideas and generated artifacts.
6. Detect stale artifacts when their source changes.
7. Protect manual modifications during regeneration.
8. Reduce repetitive documentation work.
9. Support iterative product and architecture design.

## 4.2 Non-Goals

The initial product will not attempt to:

- Replace complete IDEs or development environments.
- Generate and deploy entire production applications.
- Replace enterprise project management platforms.
- Provide a real-time collaborative whiteboard.
- Automatically approve architectural decisions.
- Guarantee correctness of AI-generated specifications or diagrams.
- Replace formal security, compliance, or architecture reviews.
- Support multiple organizations and complex team administration.
- Synchronize projects with GitHub.
- Upload and process external documents.

---

# 5. Core Product Capabilities

## 5.1 Project Management

Users can create and manage independent project workspaces.

### Capabilities

- Create projects.
- Update project details.
- Archive and unarchive projects.
- Add tags (free-form, up to 10 tags, 32 characters each).
- Open a project workspace.
- View recent project activity.

Ownership transfer is out of scope for the single-user MVP.

### Project Information

| Attribute | Description |
|---|---|
| ID | Unique project identifier |
| Name | Project name |
| Description | Project summary |
| Tags | Project classification |
| Owner ID | Project owner |
| Status | Active or archived |
| Created At | Creation timestamp |
| Updated At | Last update timestamp |

Projects are never permanently deleted in the MVP. Archiving preserves every version; an archived project becomes read-only until it is unarchived. Deleting an account removes the account and all owned projects (§5.2).

### Default Workspace Structure

Every new project initializes:

- Product Discovery
- Documentation
- Diagrams
- Project Settings

## 5.2 Authentication and Access

ArchFlow supports individual user accounts in the MVP.

### Capabilities

- User registration.
- User login.
- Secure password storage.
- Access token management (short-lived access tokens with refresh).
- Logout.
- Change password.
- Delete account (irreversible; removes the account and all owned projects).
- Protected API endpoints.
- Project ownership verification.

### MVP Constraints

- Single-user workspace.
- No team management.
- No organization management.
- No real-time collaboration.
- No enterprise SSO.
- No password reset via email.
- No multi-factor authentication.

Every project must belong to an authenticated user.

Immutable version history applies for the lifetime of a project. Account deletion is the only operation that removes versions; it requires explicit confirmation and permanently deletes the account and all owned project data.

## 5.3 Product Idea Management

Users can capture initial product ideas using free-form text or structured templates.

### Structured Idea Sections

| Section | Description |
|---|---|
| Problem | What problem are we solving? |
| Target Users | Who experiences this problem? |
| Value Proposition | What value does the product provide? |
| Core Capabilities | What should the product do? |
| User Flows | How will users interact with it? |
| Business Rules | What rules govern the product? |
| Constraints | What technical or business limitations exist? |
| Assumptions | What are we assuming? |
| Open Questions | What still needs clarification? |

### Capabilities

- Create an idea brief.
- Edit an idea brief.
- Use structured templates.
- Save idea versions.
- Compare versions.
- Restore previous versions.
- Approve an idea.
- Structure raw notes into idea sections (AI-assisted).

### Idea Lifecycle

An idea follows this lifecycle:

`Draft → Approved`

A draft can be edited and saved multiple times.

An approved idea represents a reviewed source for downstream documentation and diagram generation.

Changes to an approved idea create a new version and require review before that version becomes approved.

Only approved idea versions may be used as sources for documentation and diagram generation. Saving a draft does not affect downstream artifacts until that draft is approved.

Restoring a previous version creates a new immutable version containing the restored content (for example, v4 restored from v1); it never rewrites history. Because source references point at exact version IDs, artifacts that reference v1 remain stale until they are regenerated from a newer approved version.

## 5.4 Documentation Generation

Users can generate structured documentation from an approved product idea.

### Supported Document Types

| Document | Purpose | MVP |
|---|---|---|
| Product Requirements Document | Define product scope and requirements | Yes |
| Functional Specification | Describe expected system behavior | No |
| System Design Document | Describe technical architecture | Yes |
| Domain Model | Define business concepts and relationships | No |
| API Specification | Describe API contracts | No |
| Architecture Decision Record | Document architectural decisions | No |
| Technical Overview | Explain the overall solution | No |

### Document Templates

All documents share common metadata: title, artifact type, source version references, generation metadata, and approval status.

Each document type uses a distinct section template:

| Document | Required Sections |
|---|---|
| Product Requirements Document | Executive summary, problem statement, goals and non-goals, target users, functional requirements, non-functional requirements, user journeys, business rules, assumptions, constraints, risks, open questions |
| System Design Document | Overview, architecture drivers, system components, data model, API and integration touchpoints, deployment, security, observability, risks, open questions. Optional AI sections: LLM providers, retrieval design, agent workflow, evaluation, guardrails |
| Functional Specification | Overview, actors, use cases, functional behavior, edge cases, error handling, acceptance criteria |
| Domain Model | Ubiquitous language, entities, value objects, aggregates, relationships, invariants |
| API Specification | Overview, resources, operations, request and response schemas, error model, authentication, versioning |
| Architecture Decision Record | Status, context, decision, consequences, alternatives considered |
| Technical Overview | Solution summary, key components, technology choices, trade-offs, operational notes |

The MVP implements the Product Requirements Document and System Design templates only. The remaining templates are post-MVP.

### Capabilities

- Generate documents using AI.
- Generate a PRD.
- Generate a system design document.
- Edit generated content.
- Regenerate selected sections.
- Save immutable document versions.
- Compare document revisions.
- Approve documents.
- Export Markdown.

### Document Lifecycle

`Draft → Approved`

AI-generated documents are initially saved as drafts.

Users must review and approve documents before treating them as approved project documentation.

Editing an approved document creates a new draft version while preserving the approved version.

## 5.5 Diagram Generation

Users can generate visual diagrams from product ideas and technical documentation.

### Supported Diagram Types

| Diagram | Purpose | MVP |
|---|---|---|
| Context Diagram | Identify users and external systems | Yes |
| Container Diagram | Show major application components | Yes |
| Component Diagram | Show internal component relationships | Yes |
| Sequence Diagram | Explain interactions over time | Yes |
| Entity Relationship Diagram | Visualize data relationships | Yes |
| Flowchart | Describe business and application workflows | No |

### C4 Rendering Strategy

Context, Container, and Component diagrams follow the C4 model conceptually, but they are rendered with Mermaid `flowchart` definitions and ArchFlow layout conventions in the MVP. Mermaid's experimental `C4Context`, `C4Container`, and `C4Component` grammars are not used, because their rendering and export behavior is not stable enough for versioned artifacts.

### Diagram Source Mapping

| Diagram | Allowed Sources |
|---|---|
| Context | Approved idea, PRD, System Design |
| Container | System Design, PRD |
| Component | System Design, Domain Model † |
| Sequence | Functional Specification †, System Design, approved idea |
| Entity Relationship Diagram | System Design, Domain Model †, API Specification † |
| Flowchart (post-MVP) | Functional Specification †, approved idea |

**† Post-MVP source.** These document types are not implemented in the MVP (§5.4), so in the MVP the only available sources are the approved idea, the PRD, and the System Design. Generation requests that reference an unsupported source are rejected before a Generation Job is created.

### Capabilities

- Generate diagrams from documentation.
- Generate diagrams from approved ideas.
- Edit Mermaid source.
- Render diagram previews.
- Save diagram versions.
- Compare diagram revisions.
- Export SVG and PNG.
- Approve diagram versions.
- Detect stale diagrams.
- Review proposed diagram updates.

### Diagram Editing Scope

MVP supports:

- Mermaid source editing.
- Rendered diagram previews.
- Syntax validation.
- Version history.
- Server-side rendering for export and asynchronous validation using a pinned headless Mermaid renderer (`mermaid-cli`). Browser previews and exported SVG/PNG must use the same Mermaid version.

A full node-based visual diagram editor using React Flow is deferred to a future release.

### Diagram Formats

Mermaid is the canonical diagram source format for the MVP.

Supported Mermaid definitions include:

- `flowchart`
- `sequenceDiagram`
- `erDiagram`

### Diagram Lifecycle

`Draft → Approved`

Generated diagrams are saved as drafts. Users approve a diagram version before treating it as approved project documentation. Editing an approved diagram creates a new draft version while preserving the approved version.

## 5.6 AI Generation

AI is a central capability of ArchFlow.

### Responsibilities

- Analyze product ideas.
- Extract structured requirements.
- Identify missing information.
- Generate product documentation.
- Generate architecture descriptions.
- Generate diagram definitions.
- Suggest improvements.
- Identify inconsistencies.

### AI Generation Principles

- Use structured outputs.
- Validate generated content.
- Preserve source references.
- Track prompt versions.
- Track model information.
- Record generation costs.
- Allow human review and approval.
- Never silently overwrite user modifications.

### LLM Integration

The MVP uses one LLM provider behind a provider-independent abstraction.

Users cannot configure their own API keys in the MVP.

### Generation Sources and Validation

Only approved artifact versions may be used as generation sources.

Generated documents are validated before they are saved: required sections for the document type must be present, source-reference metadata must be attached, output length must fall within configured bounds, and the content must be valid Markdown. Generated diagrams are validated against the Mermaid grammar.

### Generation Limits

Initial engineering targets:

| Constraint | Target |
|---|---|
| PRD generation | ≤ 60 seconds |
| Diagram generation | ≤ 30 seconds |
| Input size | Configurable, initially 20,000 tokens |
| Concurrent jobs per user | 2 |
| Per-user generation quota | 50 jobs per day |
| Generation cost | Track every generation |

These are initial targets, not guaranteed service levels. Operational limits (timeout, retries, rate limits, quotas) are configured by the operator through environment configuration; the MVP has no admin UI. Performance limits are specified in §8.1 and reliability behavior in §8.3.

Cost tracking supports operator observability and product evaluation. There is no user-facing billing in the MVP.

Long-running generation executes asynchronously as a Generation Job (§5.9). Clients receive status by polling; generation requests never block on a synchronous response.

## 5.7 Artifact Management

Ideas, documents, and diagrams are managed as project artifacts.

### Artifact Families

- Ideas (product idea briefs).
- Documents (PRD, system design, functional specification, domain model, API specification, architecture decision record, technical overview).
- Diagrams (context, container, component, sequence, entity relationship, flowchart).

### Capabilities

- List project artifacts.
- Organize artifacts by type.
- Open and edit artifacts.
- Track artifact versions.
- View artifact history.
- Compare revisions.
- Restore a previous version (creates a new version).
- Export artifacts.
- Maintain source relationships.

### Artifact and Version Model

Every artifact has a stable identity, an owning project, a type, a current version pointer, and an ordered list of immutable versions.

Every version records its content, the version it was created from, its source references, its generation metadata (when applicable), and its approval status.

An artifact represents a logical document, idea, or diagram.

An artifact version represents an immutable snapshot of that artifact.

For example:

- Artifact: System Design
- Artifact Version: System Design v1
- Artifact Version: System Design v2

A manually created version has no source references and can never become stale. Every generated version retains its own source references. Editing an approved version creates a new draft version that inherits the source references of the version it was created from.

## 5.8 Version Traceability and Safe Regeneration

This is a core differentiator of ArchFlow and a mandatory MVP capability.

### Problem

When a source idea changes, related documents and diagrams may no longer reflect the current requirements.

Regenerating them directly could destroy manual modifications.

### Solution

ArchFlow uses version-based source tracking and explicit regeneration proposals.

### Core Rules

**Rule 1: Immutable Versions**

Every artifact version is immutable after creation.

Editing creates a new version.

**Rule 2: Source References**

Every generated artifact version records the exact source artifact version IDs used during generation.

**Rule 3: Stale Detection**

An artifact version is stale when at least one approved source version referenced by it has been superseded by a newer approved version of that source. Staleness is derived from recorded source references and current approved versions; it is not an independently editable state.

Saving a new draft of a source does not make dependents stale. Multi-source artifacts are stale if any one referenced source has advanced. Staleness propagates one hop at a time: an artifact that depends on a stale artifact becomes stale only after that intermediate artifact is regenerated and approved. Archived projects retain stale state but cannot be regenerated until unarchived.

**Rule 4: Regeneration Proposals**

Regeneration creates a proposal containing:

- Previous artifact content.
- Newly generated content.
- Source version changes.
- Content differences.
- Generation metadata.

**Rule 5: Explicit Approval**

Users can accept or reject a regeneration proposal as a whole.

There is no automatic merge in the MVP.

**Rule 6: Manual Refinements**

Accepting a proposal creates a new immutable artifact version.

Rejecting a proposal preserves the existing artifact and its manual modifications.

**Rule 7: Approved Sources Only**

Only approved artifact versions can be used as generation sources. Generation requests that reference a draft version are rejected.

**Rule 8: Immutable Base References**

Every version records the version it was created from. Saves that target a version that is no longer current are rejected as conflicts, and the user is shown the newer version before retrying.

### Regeneration Lifecycle

`Current → Stale → Proposed → Accepted / Rejected`

An accepted proposal creates a new current artifact version.

A rejected proposal leaves the previous artifact version unchanged.

### Example

1. User approves Idea v1.
2. User generates PRD v1 from Idea v1.
3. User manually refines PRD v1.
4. User generates Diagram v1.
5. User updates the idea and approves Idea v2.
6. PRD v1 and Diagram v1 become stale.
7. User requests regeneration.
8. ArchFlow creates new proposals.
9. User reviews the differences.
10. User accepts or rejects each proposal.
11. Accepted proposals become new artifact versions.

This mechanism protects user modifications without requiring complex three-way merging.

## 5.9 Generation Jobs, Proposals, and History

### Generation Job

A Generation Job is an asynchronous unit of work that invokes the LLM.

| Attribute | Description |
|---|---|
| ID | Unique job identifier |
| Project ID | Owning project |
| Artifact ID | Target artifact |
| Job Type | Documentation, diagram, proposal regeneration, idea structuring |
| Status | `queued`, `running`, `succeeded`, `failed`, `cancelled` |
| Input Source Versions | Exact artifact version IDs used |
| Prompt Version | Prompt template version |
| Model | Provider and model identifier |
| Token Usage | Input and output tokens |
| Cost | Recorded generation cost |
| Error | Failure reason and whether retry is available |
| Cancellation | Who cancelled and when |
| Timestamps | Queued, started, finished |

Jobs are idempotent by an idempotency key. Limited automatic retries apply to transient provider failures (§8.3). Users may cancel a queued or running job. A failed, timed-out, or cancelled job produces no artifact version and no proposal.

### Proposal

A Proposal is a candidate replacement artifact version produced by regeneration.

| Attribute | Description |
|---|---|
| ID | Unique proposal identifier |
| Artifact ID | Artifact to be replaced |
| Base Version ID | Version the proposal is generated against |
| Proposed Content | Newly generated content |
| Source Changes | Sources that advanced since the base version |
| Diff | Content differences between base and proposed |
| Generation Job ID | Job that produced the proposal |
| Status | `open`, `accepted`, `rejected` |

Accepting a proposal creates a new immutable artifact version containing the proposed content and closes the proposal. Rejecting a proposal closes it and leaves the base version unchanged. Proposals are accepted or rejected atomically; there is no partial merge. Section-level regeneration modifies the proposed content before acceptance.

### Generation Status

Clients receive job status by polling a per-job status endpoint, initially every 2 seconds. Failures return a user-readable message, the failing stage, and whether a retry is available. The UI must never block on a synchronous generation request.

### Generation History

Each project exposes a Generation History listing its jobs with job type, status, model, prompt version, duration, token usage, cost, and links to the produced version or proposal. History is retained for the lifetime of the project and is visible to the project owner only.

---

# 6. Main User Journeys

## 6.1 Register and Authenticate

1. User opens ArchFlow.
2. User selects Register.
3. User enters account information.
4. System validates the registration.
5. System creates the account.
6. User authenticates.
7. System provides an authenticated session.
8. User accesses the projects dashboard.

**Expected result:** An authenticated user with access to their own projects.

## 6.2 Create a Project

1. User opens the projects dashboard.
2. User selects New Project.
3. User enters the project name.
4. User adds a summary.
5. User optionally adds tags.
6. User submits the form.
7. System creates the project.
8. System initializes the default workspace.
9. User is redirected to the new project.

**Expected result:** A new project workspace.

## 6.3 Capture a Product Idea

1. User opens a project.
2. User navigates to Product Discovery.
3. User enters raw notes or selects a template.
4. User optionally structures the raw notes into sections with AI; the structured result is returned as an editable draft.
5. User completes the relevant sections.
6. User saves the idea.
7. System creates an immutable idea version.
8. User reviews the idea.
9. User approves the idea.

**Expected result:** An approved and versioned product idea.

## 6.4 Generate Documentation

1. User opens an approved idea.
2. User selects Generate Documentation.
3. User chooses a document type.
4. System creates a Generation Job and returns immediately.
5. System analyzes the idea and the AI generates structured documentation asynchronously.
6. System validates the output against the document template.
7. If validation fails, the job fails with a readable error and the user may retry.
8. System saves a new draft artifact version and records source references and generation metadata.
9. User reviews and edits the result.
10. User approves the document.

**Expected result:** An editable, versioned document with source references.

## 6.5 Generate Diagrams

1. User opens an approved idea or document.
2. User selects Generate Diagrams.
3. User selects one or more diagram types allowed by the source mapping (§5.5).
4. System creates a Generation Job and returns immediately.
5. System extracts relevant entities and relationships.
6. AI generates Mermaid definitions.
7. System validates the syntax.
8. System renders a visual preview using the pinned headless renderer.
9. User edits the Mermaid source.
10. System saves a new diagram version as a draft.
11. User approves the diagram version.

**Expected result:** Editable Mermaid source with a rendered preview.

## 6.6 Iterate and Regenerate

1. User edits an idea or document.
2. System creates a new source version.
3. User approves the new source version where required.
4. System identifies dependent artifacts.
5. Affected artifacts are marked stale.
6. User requests regeneration.
7. System generates new proposals.
8. System displays differences.
9. User accepts or rejects each proposal.
10. System creates new artifact versions for accepted proposals.

**Expected result:** Traceable updates without silently losing manual modifications.

## 6.7 Export Artifacts

1. User opens a document or diagram.
2. User selects Export.
3. User chooses a supported format.
4. System generates the export.
5. User downloads the artifact.

**Expected result:** A portable representation of the selected artifact version.

## 6.8 Compare Artifact Versions

1. User opens an artifact's version history.
2. User selects two versions, or a base version and an open proposal.
3. System displays a line-level diff for documents and a source-level diff for diagrams.
4. System displays the source versions used by each side.
5. User closes the comparison, or opens the selected version or proposal.

**Expected result:** A clear, read-only comparison of content and sources.

## 6.9 Handle a Failed Generation

1. User starts a generation job.
2. The job fails or times out.
3. System shows the failing stage and a readable error.
4. System states whether a retry is available.
5. User retries, cancels, or changes the source.

**Expected result:** No partial artifact version is created, and the previous approved version remains current.

## 6.10 Archive a Project

1. Owner opens project settings.
2. Owner selects Archive.
3. System marks the project archived and read-only.
4. Owner may unarchive it later from the dashboard.

**Expected result:** Project history is preserved, and no editing or generation occurs while archived.

---

# 7. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | Register a user | Must |
| FR-002 | Authenticate a user | Must |
| FR-003 | Protect project resources | Must |
| FR-004 | Create a project | Must |
| FR-005 | Update project information | Must |
| FR-006 | Archive and unarchive a project | Should |
| FR-007 | Display projects dashboard | Must |
| FR-008 | Capture product ideas | Must |
| FR-009 | Support structured idea templates | Must |
| FR-010 | Maintain immutable idea versions | Must |
| FR-011 | Approve idea versions | Must |
| FR-012 | Generate product documentation | Must |
| FR-013 | Generate system design documentation | Must |
| FR-014 | Edit generated documentation | Must |
| FR-015 | Maintain document versions | Must |
| FR-016 | Generate Mermaid diagrams | Must |
| FR-017 | Render diagram previews | Must |
| FR-018 | Edit Mermaid source | Must |
| FR-019 | Maintain diagram versions | Must |
| FR-020 | Export Markdown documents | Must |
| FR-021 | Export SVG and PNG diagrams | Must |
| FR-022 | Track source-to-artifact relationships | Must |
| FR-023 | Detect stale artifacts | Must |
| FR-024 | Generate regeneration proposals | Must |
| FR-025 | Compare artifact versions | Must |
| FR-026 | Accept or reject proposals | Must |
| FR-027 | Preserve manual refinements | Must |
| FR-028 | Track generation metadata | Must |
| FR-029 | Track generation costs | Should |
| FR-030 | Approve generated documents | Must |
| FR-031 | Configure generation limits | Must |
| FR-032 | Structure raw notes into idea sections | Must |
| FR-033 | Approve diagram versions | Must |
| FR-034 | Display generation history | Must |
| FR-035 | Cancel a generation job | Should |
| FR-036 | Manage account settings | Should |
| FR-037 | Reject conflicting concurrent saves | Must |
| FR-038 | Enforce generation rate limits and quotas | Must |

---

# 8. Non-Functional Requirements

## 8.1 Performance

- Baseline assumption: one active user per project, up to 50 artifacts per project, and up to 100 versions per artifact.
- Normal API requests should target less than 500 ms at the 95th percentile, excluding external AI processing.
- Dashboard loading should target less than 2 seconds under normal conditions (desktop, broadband).
- PRD generation should target less than 60 seconds.
- Diagram generation should target less than 30 seconds.
- Server-side diagram export should target less than 5 seconds per diagram.
- Long-running AI generation must execute asynchronously. Generation status changes should be observable within 2 seconds.
- Users must receive generation status and error information.

## 8.2 Security

- Secure authentication with short-lived access tokens and refresh.
- Secure password hashing.
- Project ownership authorization.
- Input validation on every endpoint.
- Rate limiting on authentication and generation endpoints, plus per-user generation quotas.
- Prompt injection protection: untrusted input is delimited, model output is schema- and template-constrained, and generated content is never executed as instructions or tool calls.
- Secure secret management; user-supplied LLM keys are not accepted.
- Protection of sensitive project information.
- Audit logging for authentication, generation, approval, proposal, and deletion operations; logs are retained for 90 days.
- Account deletion removes account data and owned projects after explicit confirmation.

## 8.3 Reliability

- Database transactions for critical operations.
- Retry handling for transient AI provider failures, using a bounded policy.
- Idempotent generation job handling through an idempotency key.
- Optimistic concurrency: every saved version records its base version, and conflicting saves are rejected rather than overwritten.
- A failed, timed-out, or cancelled job never creates a partial artifact version or proposal.
- No silent loss of user modifications.
- Immutable artifact version history.
- Recovery from failed generation jobs.

## 8.4 Scalability

- Modular backend architecture.
- Independent scaling of background workers.
- Provider-independent AI integration.
- Efficient database indexing.
- PostgreSQL-based artifact persistence.

## 8.5 Maintainability

- Domain-driven design.
- Clean Architecture.
- Type-safe frontend.
- Automated testing.
- API documentation through OpenAPI.
- Structured logging.
- CI/CD pipelines.

## 8.6 Accessibility and Usability

- Target WCAG 2.1 AA for the workspace.
- Full keyboard access to navigation, forms, version comparison, and approval actions.
- Diagrams expose a text description alongside the rendered preview.
- Minimum supported viewport: 1280×720; layouts remain usable at 1024 px width.

## 8.7 Observability and Analytics

- Structured logs for API requests, jobs, and LLM calls with correlation IDs.
- Metrics for job duration, success rate, token usage, and cost per project.
- Product events sufficient to compute the §10 success metrics (project creation, idea approval, generation start and finish, proposal accept or reject, export).
- Dashboards and alerts for error rate, job failure rate, and provider latency.

---

# 9. MVP Scope

The MVP must demonstrate the complete product journey while keeping implementation manageable.

## 9.1 Authentication

- Registration.
- Login.
- Logout.
- Change password.
- Delete account.
- Protected API endpoints.
- Project ownership verification.

## 9.2 Project Management

- Create project.
- List projects.
- View project workspace.
- View recent project activity.
- Update project details.
- Archive and unarchive projects.

## 9.3 Product Discovery

- Create idea brief.
- Edit idea brief.
- Support structured sections.
- Structure raw notes into sections with AI.
- Save immutable versions.
- Compare versions and restore a version.
- Approve ideas.

## 9.4 Documentation

- Generate PRD.
- Generate system design draft.
- Validate documents against their type template.
- Edit generated documents.
- Save immutable versions.
- Compare versions.
- Approve documents.
- Export Markdown.

## 9.5 Diagrams

- Generate context diagrams.
- Generate container diagrams.
- Generate component diagrams.
- Generate sequence diagrams.
- Generate ER diagrams.
- Enforce diagram source mappings (§5.5).
- Edit Mermaid source.
- Render previews.
- Save immutable versions.
- Approve diagram versions.
- Export SVG and PNG using server-side rendering.

## 9.6 AI Integration

- Integrate one LLM provider.
- Implement provider abstraction.
- Generate structured outputs.
- Validate generated content.
- Execute generation asynchronously as Generation Jobs.
- Expose job status by polling.
- Allow job cancellation.
- Enforce rate limits and per-user quotas.
- Display generation history.
- Track prompt and model versions.
- Track generation cost.

## 9.7 Version Management

- Store source version references.
- Restrict generation sources to approved versions.
- Track artifact dependencies.
- Detect stale artifacts as derived state.
- Generate regeneration proposals.
- Compare proposed and existing content, and compare historical versions.
- Accept or reject proposals atomically.
- Reject conflicting concurrent saves.
- Preserve manual modifications.

## 9.8 MVP Exclusions

- Real-time collaboration.
- Team and organization management.
- Enterprise SSO.
- Multiple LLM providers.
- User-managed LLM API keys.
- Full React Flow visual editor.
- Automated application code generation.
- File uploads.
- GitHub synchronization.
- Automated three-way merging.
- Advanced billing and subscriptions.
- Password reset via email and multi-factor authentication.
- Purpose-built admin UI.
- PDF and HTML export.
- Mermaid experimental C4 grammars.
- Partial proposal merging.
- Localization.
- Offline mode.
- Native mobile applications.
- Configurable data retention windows.
- Bulk import.

---

# 10. Success Metrics

## 10.1 Functional Quality

| Metric | Initial Target |
|---|---|
| Project creation success | ≥ 99% |
| Idea save success | ≥ 99.9% |
| Documentation generation success | ≥ 95% |
| Diagram generation success | ≥ 95% |
| Artifact version traceability | 100% |
| Manual changes lost during regeneration | 0 |
| Export success | ≥ 99% |

## 10.2 AI Output Quality

| Metric | Initial Target |
|---|---|
| Generated PRD sections retained with minor edits | ≥ 70% |
| Generated diagrams requiring only minor corrections | ≥ 70% |
| Generated documents with source references | 100% |
| Generated outputs passing structural validation | ≥ 95% |

"Minor edits" means the reviewer changes no more than 10% of lines or replaces no more than one required section. Metrics are evaluated on a fixed evaluation dataset of at least 20 ideas.

## 10.3 Productivity

| Metric | Initial Target |
|---|---|
| Time from raw idea to approved PRD | ≤ 15 minutes |
| PRD generation time | ≤ 60 seconds |
| Diagram generation time | ≤ 30 seconds |
| Manual documentation effort | Reduce by 50% |

"Reduce manual documentation effort by 50%" is measured against a baseline capture of architects producing a comparable PRD and system design without ArchFlow (at least 5 participants, same-scope projects).

"Manual changes lost during regeneration" is enforced as an automated invariant: an accepted proposal must preserve every user edit recorded since the base version, or the acceptance is blocked.

These targets are initial hypotheses and should be validated through actual MVP usage and evaluation datasets.

---

# 11. Product Navigation

```text
ArchFlow
│
├── Dashboard
│
├── Projects
│   └── Project Workspace
│       │
│       ├── Overview
│       │
│       ├── Product Discovery
│       │   ├── Idea Brief
│       │   └── Idea Versions
│       │
│       ├── Documentation
│       │   ├── PRD
│       │   ├── System Design
│       │   ├── Functional Specification †
│       │   ├── Domain Model †
│       │   ├── API Specification †
│       │   ├── ADRs †
│       │   └── Technical Overview †
│       │
│       ├── Diagrams
│       │   ├── Context
│       │   ├── Container
│       │   ├── Component
│       │   ├── Sequence
│       │   ├── ERD
│       │   └── Flowchart †
│       │
│       ├── Generation History
│       │
│       └── Settings
│
└── Account Settings
```

**† Post-MVP.** The MVP implements only unmarked screens. Project `Settings` covers project name, description, tags, and archive state. `Account Settings` covers password change and account deletion.

---

# 12. Core Product Principles

1. **Project-centric:** All product information belongs to a project.
2. **AI-assisted, human-controlled:** AI generates proposals; users remain in control.
3. **Version everything:** Ideas, documents, and diagrams have immutable versions.
4. **Source of truth:** Every generated artifact references its exact input versions.
5. **Editable by design:** Generated content is never locked.
6. **Incremental regeneration:** Regeneration creates proposals instead of replacing existing content.
7. **No silent overwrites:** User modifications must be preserved.
8. **Provider independence:** Avoid coupling business logic to a single LLM provider.
9. **Architecture first:** Maintain clear separation of concerns and modularity.
10. **Approved sources only:** Generation reads approved versions, never drafts.
11. **Derived staleness:** Staleness is computed from source references, not toggled by hand.
12. **Atomic proposals:** A proposal is accepted or rejected as a whole.

---

# 13. Product Roadmap

| Phase | Milestone | Outcome |
|---|---|---|
| 1 | Foundation | Working backend and frontend |
| 2 | Authentication | User registration and authentication |
| 3 | Project Management | Project workspace and ownership |
| 4 | Product Discovery | Versioned ideas, approved-only source references |
| 5 | Documentation Engine | AI-generated PRD and system design with async generation jobs |
| 6 | Diagram Engine | Mermaid generation and rendering |
| 7 | Version Management | Stale detection and safe regeneration |
| 8 | Export | Markdown, SVG, PNG exports |
| 9 | Production Readiness | Security, testing, monitoring, deployment |

**Important architectural dependency:** Source version references must be implemented during Phase 4, not postponed until Phase 7. Phase 7 builds on that foundation.

---

# 14. Product Decisions and Constraints

The following decisions are accepted for the MVP.

| Decision | MVP Choice |
|---|---|
| Primary user | Software Architect |
| Secondary users | AI Architect, Product Builder |
| Workspace model | Individual user |
| Real-time collaboration | Not supported |
| Authentication | Included |
| LLM provider | One provider |
| LLM abstraction | Required |
| User-managed API keys | Not supported |
| Document format | Markdown |
| Diagram format | Mermaid |
| Database | PostgreSQL |
| Artifact storage | PostgreSQL |
| Background processing | Required for AI generation |
| External document uploads | Deferred |
| GitHub integration | Deferred |
| Diagram visual editor | Deferred |
| AI approval workflow | Required |
| Regeneration merging | Explicit accept/reject only |
| Generation sources | Approved artifact versions only |
| Stale detection | Derived; propagates one hop per regenerated source |
| C4 diagrams | Emulated with Mermaid `flowchart` conventions |
| Diagram approval | Required |
| Concurrent editing | Optimistic concurrency; conflicting saves rejected |
| Generation status delivery | Polling |
| Generation limits configuration | Operator environment configuration |
| Per-user generation quota | Included |
| Account deletion | Hard delete of account and owned projects |
| Accessibility | WCAG 2.1 AA target |
| Analytics | Product event tracking included |
| Password reset and MFA | Deferred |

---

# 15. Definition of MVP Completion

The MVP is considered complete when an authenticated user can:

1. Register and log in.
2. Change the password and delete the account.
3. Create a project.
4. Open the project workspace.
5. Archive and unarchive a project.
6. Capture and save a product idea.
7. Structure raw notes into idea sections.
8. View previous idea versions and compare them.
9. Approve an idea.
10. Generate a PRD from an approved idea.
11. Observe generation status and handle a failed or cancelled job.
12. Edit, validate, and approve the PRD.
13. Generate architecture diagrams from approved sources.
14. Edit, preview, and approve Mermaid diagrams.
15. Export Markdown documentation.
16. Export SVG and PNG diagrams.
17. Maintain artifact version history.
18. Track exact source versions used by generated artifacts.
19. Detect stale artifacts after approved source changes.
20. Generate regeneration proposals.
21. Review differences between versions and proposals.
22. Accept or reject proposals atomically.
23. Preserve manual changes during regeneration.
24. Review generation history, model, prompt version, and cost.

**Final Product Outcome**

A software architect can start with an unstructured product idea and finish with an organized, versioned, editable collection of approved product requirements, technical documentation, and architecture diagrams.

All generated artifacts maintain traceability to their source versions, and changes can be safely reviewed and applied without silently losing manual refinements.

---

**Document Status:** Draft — Core Semantics Resolved  
**Version:** 1.2  
**Next Step:** Domain Modeling and System Design (core semantics resolved)
