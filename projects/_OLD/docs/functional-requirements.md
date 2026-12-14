# ArchFlow — Functional Requirements

**Version:** 1.0  
**Date:** 2026-12-09  
**Status:** Draft  
**Source:** [`product.md`](./product.md) v1.2 (PRD), [`product-brief.md`](./product-brief.md)

---

## 1. Purpose and Scope

This document elaborates the functional requirements summarized in PRD §7 into testable specifications. It covers the MVP scope defined in PRD §9 and the resolved decisions in PRD §14. Non-functional requirements remain in PRD §8 and are referenced, not repeated.

Every requirement has:

- an **ID** matching PRD §7 (`FR-NNN`);
- a **priority** (`Must` / `Should`) matching the PRD;
- **acceptance criteria** written as observable system behavior.

Cross-cutting rules (CC-n) apply to all requirements unless stated otherwise.

### Actors

| Actor | Description |
|---|---|
| **Owner** | The authenticated user who created a project and is its only authorized user. |
| **Visitor** | An unauthenticated client; may only register and log in. |
| **System** | The ArchFlow API, background worker, and UI. |
| **AI Provider** | The external LLM service called through the provider abstraction. |

### Assumptions

- A1: Email address is the account identifier; passwords are at least 12 characters and hashed with a modern password-hashing algorithm.
- A2: Access tokens are short-lived; refresh tokens are supported. Exact lifetimes are implementation decisions.
- A3: All timestamps are stored in UTC and rendered in the client's locale.
- A4: Lists are paginated; default page size is 20, maximum 100.
- A5: An "artifact" is an idea, document, or diagram (PRD §1.5). A "version" is an immutable snapshot.
- A6: Error responses use a stable machine-readable `code`, a human-readable `message`, and optional `details`.

---

## 2. Cross-Cutting Rules

| ID | Rule |
|---|---|
| **CC-1** | Every endpoint except registration and login requires a valid access token. |
| **CC-2** | Every project resource is scoped to its owner. Requests for resources owned by another user return `404`, never `403`, to avoid resource enumeration. |
| **CC-3** | Artifact versions are immutable after creation. Editing always creates a new version. |
| **CC-4** | Only approved artifact versions may be used as generation sources or referenced by new generated versions. |
| **CC-5** | Every version records the version it was created from (its base). A save or approval based on a no-longer-current version fails with `409 Conflict`. |
| **CC-6** | Generation runs as an asynchronous `GenerationJob`. No endpoint waits synchronously for the AI provider. |
| **CC-7** | A failed, timed-out, or cancelled job never creates a version or proposal. The previous approved version remains current. |
| **CC-8** | Staleness is derived: a version is stale when a referenced approved source has a newer approved version. Staleness is never set manually. |
| **CC-9** | All state-changing operations are transactional and recorded in the audit log (PRD §8.2). |
| **CC-10** | Validation errors return `400`; authentication errors `401`; missing/foreign resources `404`; version conflicts `409`; quota/rate violations `429`. |

---

## 3. Authentication and Account

### FR-001 — Register a user

**Priority:** Must · **Source:** PRD §5.2, §6.1

The system shall let a visitor create an account with an email address and password.

**Acceptance criteria**

- A visitor submits a valid, not-yet-registered email and a password meeting the policy (A1).
- The system creates the account, stores only the password hash, and returns an authenticated session.
- A duplicate email returns `409` with a generic message that does not reveal whether the account exists.
- Invalid input returns `400` with field-level errors.
- Registration is rate-limited; repeated attempts return `429`.

### FR-002 — Authenticate a user

**Priority:** Must · **Source:** PRD §5.2, §6.1

The system shall authenticate a registered user and issue access and refresh tokens.

**Acceptance criteria**

- Correct credentials return an access token and a refresh token.
- Incorrect credentials return `401` with a generic message, without revealing which field was wrong.
- A valid refresh token yields a new access token; an expired or revoked refresh token returns `401`.
- Login attempts are rate-limited.
- Tokens are never logged in plaintext.

### FR-003 — Protect project resources

**Priority:** Must · **Source:** PRD §5.2, §8.2

The system shall enforce authentication and ownership on every project-scoped resource.

**Acceptance criteria**

- Requests without a valid token return `401`.
- Requests for another owner's project or artifact return `404` (CC-2).
- Authorization is enforced server-side on every endpoint, including exports and job status.
- Token expiry during a request returns `401`; the client may refresh and retry.

### FR-036 — Manage account settings

**Priority:** Should · **Source:** PRD §5.2, §9.1

The system shall let an owner change their password and delete their account.

**Acceptance criteria**

- Changing the password requires the current password and invalidates other refresh tokens.
- Account deletion requires explicit confirmation and re-authentication.
- Deleting the account permanently removes the account and all owned projects, artifacts, versions, jobs, and proposals.
- Account deletion is recorded in the audit log before removal completes.
- There is no password reset via email and no multi-factor authentication in the MVP.

---

## 4. Project Management

### FR-004 — Create a project

**Priority:** Must · **Source:** PRD §5.1, §6.2

The system shall create a project owned by the authenticated user and initialize its default workspace.

**Acceptance criteria**

- A project requires a name (1–100 characters); description and tags are optional.
- Tags are free-form: at most 10 tags, each at most 32 characters; duplicates are rejected.
- Creation initializes Product Discovery, Documentation, Diagrams, and Settings sections.
- The response includes the project with `status = active` and timestamps.
- The project is immediately visible on the owner's dashboard.

### FR-005 — Update project information

**Priority:** Must · **Source:** PRD §5.1

The system shall let the owner update a project's name, description, and tags.

**Acceptance criteria**

- Only the owner can update the project.
- Updates are validated with the same rules as creation.
- Updates to an archived project are rejected with `409` until it is unarchived.
- `updatedAt` changes; `createdAt` never does.

### FR-006 — Archive and unarchive a project

**Priority:** Should · **Source:** PRD §5.1, §6.10

The system shall let the owner archive a project, making it read-only, and later unarchive it.

**Acceptance criteria**

- Archiving sets `status = archived` without deleting or modifying any artifact or version.
- While archived, all writes and generation requests for the project return `409`; reads remain available.
- Unarchiving restores `status = active` and write access.
- Archived projects remain visible on the dashboard with a distinct state.
- There is no hard-delete operation for projects.

### FR-007 — Display projects dashboard

**Priority:** Must · **Source:** PRD §5.1

The system shall display the owner's projects and recent activity.

**Acceptance criteria**

- The dashboard lists only the owner's projects with name, summary, tags, status, and `updatedAt`.
- The list can be filtered by status and searched by name.
- The workspace overview shows recent activity (project, artifact type, action, timestamp) for the last 20 events.
- Empty state explains how to create a first project.
- Loading and error states are displayed; the dashboard targets < 2 s (PRD §8.1).

---

## 5. Product Discovery

### FR-008 — Capture product ideas

**Priority:** Must · **Source:** PRD §5.3, §6.3

The system shall let the owner capture a product idea as a structured brief.

**Acceptance criteria**

- The brief supports the sections: Problem, Target Users, Value Proposition, Core Capabilities, User Flows, Business Rules, Constraints, Assumptions, Open Questions.
- Sections may be empty in a draft but are preserved exactly as entered.
- Saving creates a new immutable idea version (FR-010).
- Unsaved edits are not persisted; the client warns before discarding them.
- Content length limits are enforced and reported as `400` field errors.

### FR-009 — Support structured idea templates

**Priority:** Must · **Source:** PRD §5.3

The system shall provide a structured template for idea briefs.

**Acceptance criteria**

- A new idea starts from the structured template with all sections present.
- The owner may also start from raw notes and structure them (FR-032).
- The template definition is versioned so generated content can record the version used.

### FR-010 — Maintain immutable idea versions

**Priority:** Must · **Source:** PRD §5.3, §5.8

The system shall store every saved idea as an immutable version.

**Acceptance criteria**

- Each save creates a new version with content, base version ID, author, and timestamp.
- Prior versions cannot be modified or deleted (except by account deletion, FR-036).
- The idea's current version pointer advances on save.
- Restoring a prior version creates a new version with the restored content and a reference to the source version; it does not rewrite history.
- A save based on a stale base returns `409` with the current version (CC-5).

### FR-011 — Approve idea versions

**Priority:** Must · **Source:** PRD §5.3, §5.8

The system shall let the owner approve an idea version as a reviewed source.

**Acceptance criteria**

- Approving an idea version marks it `approved` and makes it eligible as a generation source (CC-4).
- Only the owner may approve.
- Approving a version that is not the current version returns `409`.
- Editing an approved version creates a new draft; the approved version remains approved and immutable.
- Approval updates staleness for dependent artifacts (FR-023).

### FR-032 — Structure raw notes into idea sections

**Priority:** Must · **Source:** PRD §5.3, §6.3

The system shall let the owner use AI to structure raw notes into the idea brief sections.

**Acceptance criteria**

- The owner submits raw notes for a project idea.
- The system creates a Generation Job (job type `idea_structuring`) and returns immediately (CC-6).
- The result is an editable draft, not a saved version.
- Nothing is persisted until the owner saves; saving follows FR-010.
- If a section cannot be inferred, it is returned empty rather than fabricated.
- Failure is reported per FR-034 and PRD §6.9 and never modifies the idea.

---

## 6. Documentation

### FR-012 — Generate product documentation

**Priority:** Must · **Source:** PRD §5.4, §6.4

The system shall generate a Product Requirements Document from an approved idea version.

**Acceptance criteria**

- Generation requires an approved source (CC-4); a draft source is rejected before a job is created.
- The owner chooses document type `PRD` and a source idea version.
- The system creates a Generation Job and returns a job ID.
- On success, the system saves a new draft document version containing the generated content, the exact source version IDs, and generation metadata (FR-028).
- The generated content is validated against the PRD template; invalid output fails the job (CC-7).
- The document remains a draft until approved (FR-030).

### FR-013 — Generate system design documentation

**Priority:** Must · **Source:** PRD §5.4, §6.4

The system shall generate a System Design Document from an approved idea version.

**Acceptance criteria**

- Same source, job, validation, and draft semantics as FR-012.
- The System Design template is applied, including optional AI sections when the idea indicates an AI system.
- Generated content records the template version and prompt version.

### FR-014 — Edit generated documentation

**Priority:** Must · **Source:** PRD §5.4, §5.8

The system shall let the owner edit a generated document without destroying prior versions.

**Acceptance criteria**

- Saving an edit creates a new document version with the editor as author and the prior version as base.
- The source references of the edited-from version are inherited.
- The approved version, if any, is preserved unchanged.
- A conflicting save returns `409` with the current version (CC-5).

### FR-015 — Maintain document versions

**Priority:** Must · **Source:** PRD §5.4, §5.7

The system shall expose document version history and comparison.

**Acceptance criteria**

- The owner can list versions with version number, author, timestamp, approval status, and stale state.
- Any two versions of the same document can be compared (FR-025).
- Restoring a version follows FR-010 semantics.
- History is read-only and retained for the project's lifetime.

### FR-020 — Export Markdown documents

**Priority:** Must · **Source:** PRD §5.4, §6.7

The system shall export a selected document version as Markdown.

**Acceptance criteria**

- The owner selects a version; the export contains exactly that version's content.
- The export includes metadata front matter: artifact ID, version ID, approval status, and source version references.
- Exporting an unapproved version is allowed and is labeled as a draft in the metadata.
- Export is deterministic for the same version.
- Exports are owner-scoped (CC-2) and audited.

### FR-030 — Approve generated documents

**Priority:** Must · **Source:** PRD §5.4

The system shall let the owner approve a generated document version.

**Acceptance criteria**

- Only a draft version can be approved; approving sets the artifact's approved version pointer.
- Approval requires the version to be current (CC-5).
- An approved version cannot be edited; editing creates a new draft.
- Approval of a dependent artifact is independent of its sources' staleness; a stale document may still be approved, with the stale state preserved.
- Approval is audited.

---

## 7. Diagrams

### FR-016 — Generate Mermaid diagrams

**Priority:** Must · **Source:** PRD §5.5, §6.5

The system shall generate Mermaid diagram definitions from approved sources.

**Acceptance criteria**

- Supported types and sources are exactly those in PRD §5.5 (context, container, component, sequence, ERD). Flowchart is post-MVP.
- A request using an unsupported source/type pairing is rejected before a job is created.
- The system creates a Generation Job and returns immediately.
- On success, a draft diagram version is saved with the Mermaid source, source version IDs, and generation metadata.
- The Mermaid source uses only the pinned Mermaid version's supported grammar.

### FR-017 — Render diagram previews

**Priority:** Must · **Source:** PRD §5.5

The system shall render a diagram preview for a diagram version.

**Acceptance criteria**

- The preview renders the persisted Mermaid source, not unsaved editor content.
- Previews and exports use the same pinned Mermaid renderer version.
- Syntax errors return a readable message with the failing line for editor display.
- A stale diagram displays a stale badge alongside its preview.
- Preview failures do not modify the stored version.

### FR-018 — Edit Mermaid source

**Priority:** Must · **Source:** PRD §5.5

The system shall let the owner edit a diagram's Mermaid source.

**Acceptance criteria**

- Saving validates the source with the pinned Mermaid parser before persisting.
- Invalid syntax blocks the save and returns field-level errors.
- A valid save creates a new immutable diagram version with the prior version as base (CC-3, CC-5).
- Editing an approved diagram creates a new draft and preserves the approved version.

### FR-019 — Maintain diagram versions

**Priority:** Must · **Source:** PRD §5.5, §5.7

The system shall expose diagram version history and comparison.

**Acceptance criteria**

- Versions list number, author, timestamp, approval status, stale state, and validation status.
- Comparison displays a source-level diff of Mermaid definitions (FR-025).
- Prior versions and approvals are immutable.
- Version history is retained for the project's lifetime.

### FR-021 — Export SVG and PNG diagrams

**Priority:** Must · **Source:** PRD §5.5, §6.7

The system shall export a selected diagram version as SVG and PNG.

**Acceptance criteria**

- Rendering occurs server-side with the pinned Mermaid renderer.
- The export corresponds to exactly the selected version's stored source.
- Both SVG and PNG are offered for every valid version.
- Export of a version with invalid source fails with a readable error and does not create a file.
- Exports are owner-scoped and audited.

### FR-033 — Approve diagram versions

**Priority:** Must · **Source:** PRD §5.5

The system shall let the owner approve a diagram version.

**Acceptance criteria**

- Only a valid, draft diagram version can be approved.
- Approval sets the artifact's approved version pointer and requires the version to be current.
- Editing an approved diagram creates a new draft.
- Approval is audited and updates dependent staleness where applicable.

---

## 8. AI Generation Jobs and History

### FR-028 — Track generation metadata

**Priority:** Must · **Source:** PRD §5.6, §5.9

The system shall record metadata for every generated version and its job.

**Acceptance criteria**

- Each job records: job type, status, source version IDs, prompt version, provider/model, parameters, token usage, cost, timings, and error (if any).
- Each generated version links to the job that produced it.
- Metadata is immutable after the job completes.
- Metadata is retrievable through the API and visible in generation history (FR-034).

### FR-029 — Track generation costs

**Priority:** Should · **Source:** PRD §5.6, §9.6

The system shall record the cost of every generation.

**Acceptance criteria**

- Cost is recorded per job from provider usage and configured pricing.
- Unknown pricing yields `null` rather than a fabricated value, and is flagged.
- Costs are aggregated per project for operator observation.
- Cost data is not shown as user-facing billing in the MVP.

### FR-031 — Configure generation limits

**Priority:** Must · **Source:** PRD §5.6

The system shall enforce operator-configured operational limits.

**Acceptance criteria**

- Input token limit, timeout, retry policy, concurrency, and per-user quota are read from configuration at startup.
- There is no admin UI; changes require an operator configuration update and restart or reload.
- Requests exceeding input limits are rejected before a job is created, with a readable error.
- Jobs exceeding the timeout are failed and reported (CC-7).

### FR-034 — Display generation history

**Priority:** Must · **Source:** PRD §5.9

The system shall display a project's generation history.

**Acceptance criteria**

- History lists jobs with type, status, model, prompt version, duration, token usage, cost, and links to the produced version or proposal.
- Entries can be filtered by status and type and are paginated (A4).
- Failed and cancelled jobs include the failure stage and error message.
- History is owner-scoped, read-only, and retained for the project's lifetime.
- In-progress jobs update as their status changes (FR-035).

### FR-035 — Cancel a generation job

**Priority:** Should · **Source:** PRD §5.9

The system shall let the owner cancel a queued or running job.

**Acceptance criteria**

- Cancelling a queued job prevents it from starting.
- Cancelling a running job requests cancellation; the job is marked `cancelled` when the worker acknowledges.
- A cancelled job never creates a version or proposal; any late provider result is discarded (CC-7).
- Status transitions are limited to `queued → running → succeeded | failed | cancelled`.
- Cancel requests for finished jobs return `409`.

---

## 9. Traceability, Versioning, and Regeneration

### FR-022 — Track source-to-artifact relationships

**Priority:** Must · **Source:** PRD §5.8

The system shall record the exact source versions used by every generated artifact version.

**Acceptance criteria**

- Generated versions store the ordered list of source artifact version IDs and their artifact types.
- Hand-written versions store an empty source list and can never become stale.
- Edited versions inherit the source references of the version they were created from.
- Source references are exposed in the API, version history UI, and exports.
- Source references are immutable.

### FR-023 — Detect stale artifacts

**Priority:** Must · **Source:** PRD §5.8, Rule 3

The system shall mark artifacts stale when their approved sources advance.

**Acceptance criteria**

- A version is stale when any referenced approved source has a newer approved version (CC-8).
- Saving a draft source does not make dependents stale.
- Multi-source artifacts are stale if any one source advanced.
- Propagation is one hop: an artifact becomes stale only after its immediate source is regenerated and approved.
- Stale state is derived and recomputed on read or on source approval; it is never manually set.
- Archived projects retain stale state and cannot regenerate until unarchived.

### FR-024 — Generate regeneration proposals

**Priority:** Must · **Source:** PRD §5.8, §5.9

The system shall generate a regeneration proposal instead of overwriting an artifact.

**Acceptance criteria**

- A proposal is generated against the artifact's current base version.
- The proposal contains the new content, the base content, source changes since the base, a diff, and generation metadata.
- Creating a proposal does not modify any artifact version.
- Only stale artifacts or artifacts whose sources have advanced can be regenerated into a proposal.
- Proposal generation is asynchronous and recorded in generation history.
- Proposals are owner-scoped and audited.

### FR-025 — Compare artifact versions

**Priority:** Must · **Source:** PRD §6.8

The system shall compare artifact versions and open proposals.

**Acceptance criteria**

- Documents render a line-level text diff; diagrams render a source-level diff of Mermaid definitions.
- Comparison shows the source version references used by each side.
- Comparison is read-only and never mutates the compared versions.
- A comparison can be opened from version history or from an open proposal.
- The comparison identifies which side is approved, draft, stale, or proposed.

### FR-026 — Accept or reject proposals

**Priority:** Must · **Source:** PRD §5.8, Rule 5

The system shall let the owner atomically accept or reject a proposal.

**Acceptance criteria**

- Acceptance creates a new immutable artifact version containing the proposed content and closes the proposal as `accepted`.
- Rejection closes the proposal as `rejected` and leaves the artifact unchanged.
- Acceptance and rejection are transactional and audit-logged (CC-9).
- A proposal can only be acted on while `open`; otherwise `409`.
- There is no partial merge.
- Section-level regeneration modifies the proposed content before acceptance; acceptance remains atomic.

### FR-027 — Preserve manual refinements

**Priority:** Must · **Source:** PRD §5.8, Rule 6

The system shall never silently discard user edits during regeneration.

**Acceptance criteria**

- A user edit is never modified by proposal creation or rejection.
- Accepting a proposal creates a new version rather than mutating the edited version.
- If accepting would discard edits made after the proposal was created, acceptance is blocked with a conflict until the owner reviews (zero-loss invariant).
- The zero-loss behavior is covered by automated tests.
- Manual edits remain visible in version history.

### FR-037 — Reject conflicting concurrent saves

**Priority:** Must · **Source:** PRD §5.8, Rule 8

The system shall detect and reject saves based on outdated versions.

**Acceptance criteria**

- Every save and approval includes the base version ID.
- If the base is no longer current, the request returns `409` with the current version in `details`.
- The rejected request changes no state.
- The client can open the current version or its comparison before retrying.
- The same rule applies to idea, document, and diagram saves.

### FR-038 — Enforce generation rate limits and quotas

**Priority:** Must · **Source:** PRD §5.6, §8.2

The system shall enforce per-user rate limits and generation quotas.

**Acceptance criteria**

- Requests above the configured rate limit return `429` with `Retry-After`.
- Exceeding the per-user daily quota returns `429` with the quota reset time and does not create a job.
- Authentication endpoints are rate-limited independently.
- Limits are configured by the operator and surfaced in the API error details.
- Concurrency above the configured per-user limit queues the job rather than failing it.

---

## 10. Traceability Matrix

| Functional area | Requirements | PRD sections | Journeys |
|---|---|---|---|
| Authentication and account | FR-001, FR-002, FR-003, FR-036 | §5.2, §8.2, §9.1 | §6.1 |
| Project management | FR-004, FR-005, FR-006, FR-007 | §5.1, §9.2 | §6.2, §6.10 |
| Product discovery | FR-008, FR-009, FR-010, FR-011, FR-032 | §5.3, §9.3 | §6.3 |
| Documentation | FR-012, FR-013, FR-014, FR-015, FR-020, FR-030 | §5.4, §9.4 | §6.4, §6.7 |
| Diagrams | FR-016, FR-017, FR-018, FR-019, FR-021, FR-033 | §5.5, §9.5 | §6.5, §6.7 |
| AI generation and jobs | FR-028, FR-029, FR-031, FR-034, FR-035, FR-038 | §5.6, §5.9, §9.6 | §6.4, §6.9 |
| Traceability and regeneration | FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-037 | §5.8, §9.7 | §6.6, §6.8 |

## 11. Out of Scope

Real-time collaboration, teams and organizations, SSO, multiple LLM providers, user-managed API keys, the React Flow editor, code generation, file uploads, GitHub sync, automated three-way merging, PDF/HTML export, billing, localization, offline mode, native mobile, and configurable retention windows are excluded per PRD §9.8.

## 12. Open Items

1. Exact password policy and token lifetimes (A1, A2) require a security decision.
2. Pricing source for FR-029 cost calculation.
3. Whether the daily quota resets on a fixed UTC boundary or a rolling 24-hour window.
4. Evaluation dataset and rubric for diagram correctness (PRD §10.2).
5. Error `code` taxonomy should be finalized alongside the OpenAPI contract.
