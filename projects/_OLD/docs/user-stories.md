# ArchFlow — User Stories

**Version:** 1.0  
**Date:** 2026-12-09  
**Status:** Draft  
**Sources:** [`product.md`](./product.md) v1.2, [`functional-requirements.md`](./functional-requirements.md), [`non-functional-requirements.md`](./non-functional-requirements.md)

---

## 1. Purpose and Conventions

This document decomposes the MVP into implementable user stories. Each story is traceable to functional requirements (FR), non-functional requirements (NFR), and PRD journeys.

### Story format

> **As a** [persona] **I want** [capability] **so that** [outcome].

Acceptance criteria use Given/When/Then and describe observable behavior. A story is complete when its criteria pass and the Definition of Done is met.

### Personas

| Persona | Role in stories |
|---|---|
| **Software Architect** (primary) | Owns projects, generates and approves architecture artifacts. |
| **AI Architect** (secondary) | Uses System Design templates with AI-specific sections. |
| **Product Builder** (secondary) | Captures ideas and approves PRDs. |
| **Visitor** | Unauthenticated user; can register and log in. |

The MVP has one account type. "Owner" refers to the authenticated user regardless of persona.

### Priorities and estimates

- **Must** — required for MVP completion (PRD §15).
- **Should** — planned; may be deferred with a recorded decision.
- **Estimate** — relative points (1, 2, 3, 5, 8), not a time commitment.

### Definition of Ready

- Story has a persona, outcome, and testable acceptance criteria.
- Dependencies and traceability are identified.
- UX state (loading, empty, error) is described where relevant.

### Definition of Done

- Acceptance criteria pass with automated tests where feasible.
- Accessibility checks pass (keyboard, labels, contrast) per NFR-A11Y.
- Audit and authorization behavior is verified.
- API contract and docs updated.
- No regression in zero-loss or traceability invariants.

---

## 2. Epic Map

| Epic | Theme | Stories | Primary FRs | PRD journeys |
|---|---|---|---|---|
| **E1** | Account and Session | US-101…106 | FR-001…003, FR-036 | §6.1 |
| **E2** | Projects | US-201…206 | FR-004…007 | §6.2, §6.10 |
| **E3** | Product Discovery | US-301…306 | FR-008…011, FR-032 | §6.3 |
| **E4** | Documentation | US-401…407 | FR-012…015, FR-020, FR-030 | §6.4, §6.7 |
| **E5** | Diagrams | US-501…509 | FR-016…019, FR-021, FR-033 | §6.5, §6.7 |
| **E6** | Generation Platform | US-601…607 | FR-028, FR-029, FR-031, FR-034, FR-035, FR-038 | §6.9 |
| **E7** | Traceability and Regeneration | US-701…710 | FR-022…027, FR-037 | §6.6, §6.8 |
| **E8** | Hardening and Accessibility | US-801…806 | NFR-A11Y, NFR-OBS, NFR-COMP, NFR-SEC-011, NFR-SEC-012 | — |

---

## 3. E1 — Account and Session

### US-101 — Register an account

**As a** visitor **I want** to create an account **so that** I can start a project.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-001, NFR-SEC-002

**Acceptance criteria**

- Given a valid unused email and compliant password, when I submit registration, then an account is created and I am signed in.
- Given an email that already exists, when I submit, then I see a generic conflict message that does not reveal account existence.
- Given invalid input, when I submit, then each field shows a specific error and nothing is created.
- Given repeated rapid attempts, when I keep submitting, then further attempts are rate-limited.

### US-102 — Log in and refresh a session

**As a** registered user **I want** to log in and stay signed in **so that** I can work without re-authenticating constantly.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-002, NFR-SEC-003

**Acceptance criteria**

- Given correct credentials, when I log in, then I receive a session and land on my dashboard.
- Given wrong credentials, when I log in, then I see a generic error and the attempt is rate-limited.
- Given an expired access token, when I make a request, then it is refreshed transparently if the refresh token is valid.
- Given an expired or revoked refresh token, when I make a request, then I am returned to login.

### US-103 — Log out

**As a** user **I want** to log out **so that** my session cannot be reused.

**Priority:** Must · **Estimate:** 1 · **Traceability:** FR-002

**Acceptance criteria**

- Given an active session, when I log out, then the refresh token is revoked and protected routes reject the old session.
- Given I am logged out, when I open a protected URL, then I am redirected to login.

### US-104 — Protect project data

**As a** user **I want** my projects inaccessible to others **so that** my work stays private.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-003, NFR-SEC-005, NFR-SEC-018

**Acceptance criteria**

- Given no valid session, when I request any project endpoint, then I receive 401.
- Given another user's project ID, when I request it, then I receive 404, not 403.
- Given an export or job-status URL, when I request another owner's resource, then I receive 404.
- Given any list endpoint, when I query, then results contain only my resources.

### US-105 — Change password

**As a** user **I want** to change my password **so that** I can secure my account.

**Priority:** Should · **Estimate:** 2 · **Traceability:** FR-036

**Acceptance criteria**

- Given my current password and a compliant new one, when I submit, then the password changes.
- Given a wrong current password, when I submit, then the change is rejected.
- Given a successful change, when other sessions refresh, then their refresh tokens are invalidated.
- Given a weak new password, when I submit, then I see policy guidance.

### US-106 — Delete my account

**As a** user **I want** to delete my account **so that** my data is removed.

**Priority:** Should · **Estimate:** 3 · **Traceability:** FR-036, NFR-SEC-013

**Acceptance criteria**

- Given I request deletion, when I confirm and re-authenticate, then the account and all owned projects, artifacts, versions, jobs, and proposals are permanently removed.
- Given I have not confirmed, when I navigate away, then nothing is deleted.
- Given deletion begins, when it completes, then an audit entry records the deletion before data removal.
- Given deletion completes, when I try to log in, then I am told the account no longer exists.

## 4. E2 — Projects

### US-201 — Create a project

**As an** architect **I want** to create a project **so that** I can organize one product's artifacts.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-004

**Acceptance criteria**

- Given a valid name, when I create a project, then it is created with active status and default sections.
- Given a name over 100 characters, when I submit, then I see a validation error.
- Given more than 10 tags or a tag over 32 characters, when I submit, then I see a validation error.
- Given creation succeeds, when the workspace opens, then Product Discovery, Documentation, Diagrams, and Settings are present.

### US-202 — Browse my projects

**As an** architect **I want** a dashboard of my projects **so that** I can resume work quickly.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-007, NFR-PERF-002

**Acceptance criteria**

- Given I have projects, when I open the dashboard, then I see name, summary, tags, status, and last update.
- Given many projects, when I search or filter by status, then the list updates accordingly.
- Given no projects, when I open the dashboard, then I see a clear create-first-project action.
- Given loading or failure, when the page opens, then I see a loading state or a retryable error.

### US-203 — View recent activity

**As an** architect **I want** recent project activity **so that** I know what changed last.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-007

**Acceptance criteria**

- Given project activity, when I open the overview, then the last 20 events show artifact type, action, and timestamp.
- Given activity from another owner, when I view my project, then it never appears.

### US-204 — Update project details

**As an** architect **I want** to edit project details **so that** metadata stays accurate.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-005

**Acceptance criteria**

- Given an active project, when I save valid changes, then details update and `updatedAt` changes.
- Given an archived project, when I try to update, then the change is blocked.
- Given invalid tags, when I save, then I see field errors.

### US-205 — Archive a project

**As an** architect **I want** to archive a finished project **so that** it is preserved but out of the way.

**Priority:** Should · **Estimate:** 3 · **Traceability:** FR-006, NFR-REL-001

**Acceptance criteria**

- Given an active project, when I archive it, then it becomes read-only and no content is deleted.
- Given an archived project, when I edit or generate, then the action is blocked with a clear message.
- Given an archived project, when I browse the dashboard, then it is clearly marked archived.
- Given an archive action, when it completes, then an audit entry is recorded.

### US-206 — Unarchive a project

**As an** architect **I want** to unarchive a project **so that** I can resume work later.

**Priority:** Should · **Estimate:** 1 · **Traceability:** FR-006

**Acceptance criteria**

- Given an archived project, when I unarchive it, then it becomes active and editable again.
- Given unarchiving, when it completes, then all versions and stale states remain unchanged.

---

## 5. E3 — Product Discovery

### US-301 — Capture an idea with the structured template

**As a** product builder **I want** a structured idea brief **so that** nothing important is missed.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-008, FR-009

**Acceptance criteria**

- Given a new idea, when I open it, then the template contains Problem, Target Users, Value Proposition, Core Capabilities, User Flows, Business Rules, Constraints, Assumptions, and Open Questions.
- Given I fill sections, when I save, then the content is preserved exactly.
- Given empty optional sections, when I save a draft, then the save succeeds.
- Given unsaved changes, when I navigate away, then I am warned before discarding.

### US-302 — Save an immutable idea version

**As an** architect **I want** every save to create a version **so that** history is trustworthy.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-010, NFR-REL-001

**Acceptance criteria**

- Given an idea, when I save, then a new immutable version is created with author and timestamp.
- Given prior versions, when I save again, then earlier versions are unchanged.
- Given a save based on an outdated version, when I submit, then I get a conflict and see the current version.
- Given the idea, when I view history, then the current version is identified.

### US-303 — Compare idea versions

**As an** architect **I want** to compare idea versions **so that** I can see what changed.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-025 (shared compare), FR-010

**Acceptance criteria**

- Given at least two versions, when I compare them, then a line-level diff is shown.
- Given a comparison, when I inspect it, then each side's author, timestamp, and approval state are visible.
- Given comparison mode, when I edit, then it is disabled; comparison is read-only.

### US-304 — Restore an idea version

**As an** architect **I want** to restore an earlier version **so that** I can undo regressions.

**Priority:** Should · **Estimate:** 2 · **Traceability:** FR-010

**Acceptance criteria**

- Given a prior version, when I restore it, then a new version is created containing that content.
- Given a restore, when I view history, then the original version is still present.
- Given dependents of the old version, when I restore, then stale state is recalculated, not reset.

### US-305 — Approve an idea

**As a** product builder **I want** to approve an idea **so that** it becomes a trusted generation source.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-011, FR-023

**Acceptance criteria**

- Given a draft idea version, when I approve it, then it becomes the approved source.
- Given a non-current version, when I try to approve it, then I get a conflict.
- Given an approved version, when I edit it, then a new draft is created and the approved version stays approved.
- Given dependents, when I approve a newer idea, then stale detection updates for them.

### US-306 — Structure raw notes with AI

**As a** product builder **I want** raw notes structured into sections **so that** I can start faster.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-032

**Acceptance criteria**

- Given raw notes, when I request structuring, then a job is created and I can keep working.
- Given success, when the result arrives, then it is an editable draft, not a saved version.
- Given a section cannot be inferred, when I review, then it is empty rather than invented.
- Given I discard the result, when I leave, then the idea is unchanged.

---

## 6. E4 — Documentation

### US-401 — Generate a PRD

**As an** architect **I want** a PRD generated from an approved idea **so that** I start from a complete draft.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-012, FR-028, NFR-PERF-005

**Acceptance criteria**

- Given an approved idea, when I generate a PRD, then a job is queued and I see its status.
- Given success, when generation completes, then a draft PRD version is saved with source references.
- Given a draft idea as source, when I request generation, then it is rejected before a job is created.
- Given output missing required sections, when validation runs, then the job fails with a readable reason.

### US-402 — Generate a system design document

**As an** architect **I want** a system design generated **so that** the technical architecture is documented.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-013

**Acceptance criteria**

- Given an approved idea, when I generate a system design, then a draft version is created with source references.
- Given an AI-oriented idea, when generated, then optional AI sections (providers, retrieval, evaluation, guardrails) are included.
- Given generation, when it completes, then the template and prompt versions are recorded.

### US-403 — See generation progress and failures

**As an** architect **I want** live job status **so that** I know whether to wait or act.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-034, FR-035, NFR-PERF-008

**Acceptance criteria**

- Given a queued job, when I view the artifact, then I see queued/running state.
- Given a failure, when I open the job, then I see the failing stage and a readable error.
- Given a retryable failure, when I choose retry, then a new attempt is started.
- Given success, when the job completes, then the new draft appears without a manual refresh.

### US-404 — Edit a generated document

**As an** architect **I want** to edit generated content **so that** it matches reality.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-014, FR-027

**Acceptance criteria**

- Given a draft document, when I save edits, then a new version is created with the prior as base.
- Given an approved document, when I edit, then a new draft is created and the approved version is preserved.
- Given a conflicting save, when I submit, then I get a conflict and can review the current version.
- Given edits, when I view source references, then they are inherited from the base version.

### US-405 — Review document history and compare

**As an** architect **I want** to review document versions **so that** I can audit changes.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-015, FR-025

**Acceptance criteria**

- Given a document, when I open history, then versions show number, author, time, approval, and stale state.
- Given two versions, when I compare, then a line-level diff and each side's sources are shown.
- Given a proposal, when I compare, then the proposed content is one side of the diff.

### US-406 — Approve a document

**As an** architect **I want** to approve a document version **so that** it becomes official.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-030

**Acceptance criteria**

- Given a draft, when I approve it, then the artifact's approved pointer advances.
- Given a stale document, when I approve it, then approval succeeds and the stale state remains visible.
- Given an approved version, when I try to edit it directly, then I am redirected to create a new draft.
- Given approval, when it completes, then it is audit-logged.

### US-407 — Export a document as Markdown

**As an** architect **I want** to export Markdown **so that** docs can live in my repository.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-020, NFR-PERF-012

**Acceptance criteria**

- Given a selected version, when I export, then the file contains exactly that version's content.
- Given an export, when I open the file, then metadata includes artifact, version, approval status, and source versions.
- Given a draft export, when I open it, then it is labeled as a draft.
- Given the same version, when I export twice, then the content is identical.

---

## 7. E5 — Diagrams

### US-501 — Generate a context diagram

**As an** architect **I want** a C4 context diagram **so that** I can show users and external systems.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-016

**Acceptance criteria**

- Given an approved idea, PRD, or system design, when I generate a context diagram, then a job is created and a draft Mermaid diagram is produced.
- Given an unsupported source, when I request it, then the request is rejected before a job is created.
- Given success, when I open the diagram, then it renders with my project's users and external systems.

### US-502 — Generate container and component diagrams

**As an** architect **I want** container and component diagrams **so that** I can describe system structure.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-016

**Acceptance criteria**

- Given a system design or PRD, when I generate a container diagram, then a `flowchart`-based draft is produced.
- Given a system design or domain model, when I generate a component diagram, then a draft is produced.
- Given generation, when it completes, then the source references and diagram type are recorded.

### US-503 — Generate a sequence diagram

**As an** architect **I want** a sequence diagram **so that** I can explain interactions.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-016

**Acceptance criteria**

- Given a functional spec, system design, or approved idea, when I generate, then a `sequenceDiagram` draft is produced.
- Given success, when I preview, then participants and message order are visible.
- Given a generation failure, when I check the job, then no diagram version is created.

### US-504 — Generate an ER diagram

**As an** architect **I want** an ER diagram **so that** I can visualize data relationships.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-016

**Acceptance criteria**

- Given a system design (data model section), domain model, or API spec, when I generate an ERD, then an `erDiagram` draft is produced.
- Given an idea, when I request an ERD, then it is rejected because an approved idea is not a valid ERD source (PRD §5.5).
- Given success, when I preview, then entities and relationships render.

### US-505 — Preview and validate a diagram

**As an** architect **I want** a rendered preview **so that** I can check the result.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-017

**Acceptance criteria**

- Given a saved diagram version, when I open it, then the preview renders the saved Mermaid source.
- Given invalid syntax, when I save or preview, then I see the failing line and a readable message.
- Given the same version, when previewed and exported, then the same Mermaid renderer version is used.

### US-506 — Edit Mermaid source

**As an** architect **I want** to edit Mermaid source **so that** I can fix generated diagrams.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-018

**Acceptance criteria**

- Given a diagram, when I edit and save valid source, then a new immutable version is created.
- Given invalid source, when I save, then the save is blocked with line-level errors.
- Given an approved diagram, when I edit, then a new draft is created and the approved version is preserved.

### US-507 — Review diagram history and compare

**As an** architect **I want** to compare diagram versions **so that** I can audit source changes.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-019, FR-025

**Acceptance criteria**

- Given a diagram, when I open history, then versions show number, author, time, approval, validation, and stale state.
- Given two versions, when I compare, then a source-level diff of Mermaid definitions is shown.

### US-508 — Approve a diagram

**As an** architect **I want** to approve a diagram version **so that** it becomes official.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-033

**Acceptance criteria**

- Given a valid draft, when I approve it, then the approved pointer advances.
- Given an invalid or non-current version, when I approve, then it is blocked with a clear reason.
- Given approval, when it completes, then it is audit-logged.

### US-509 — Export SVG and PNG

**As an** architect **I want** SVG and PNG exports **so that** I can share diagrams.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-021, NFR-PERF-007

**Acceptance criteria**

- Given a valid version, when I export SVG or PNG, then the file renders the selected version's source.
- Given invalid stored source, when I export, then I get a readable error and no file.
- Given an export, when it is generated, then it uses server-side rendering with the pinned renderer.

---

## 8. E6 — Generation Platform

### US-601 — Async job processing

**As a** user **I want** generation to run in the background **so that** the app stays responsive.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-034, NFR-PERF-009, NFR-SCALE-003

**Acceptance criteria**

- Given any generation request, when I submit, then a job ID is returned immediately and the UI remains usable.
- Given a queued job, when a worker picks it up, then status transitions `queued → running → succeeded|failed`.
- Given a worker crash, when recovery runs, then the job is re-queued or failed, never lost.
- Given a duplicate submission with the same idempotency key, when processed, then only one job is created.

### US-602 — Cancel a job

**As an** architect **I want** to cancel a mistaken generation **so that** it does not consume quota or overwrite work.

**Priority:** Should · **Estimate:** 3 · **Traceability:** FR-035

**Acceptance criteria**

- Given a queued job, when I cancel it, then it never starts.
- Given a running job, when I cancel it, then it is marked cancelled once acknowledged.
- Given cancellation, when it completes, then no version or proposal is created and late results are discarded.
- Given a finished job, when I cancel, then I receive a conflict.

### US-603 — Browse generation history

**As an** architect **I want** to review past generation **so that** I can audit outputs and costs.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-034, FR-028

**Acceptance criteria**

- Given a project, when I open Generation History, then jobs show type, status, model, prompt version, duration, tokens, and cost.
- Given a successful job, when I open it, then I can navigate to the produced version or proposal.
- Given a failed job, when I open it, then I see the stage and error.
- Given many jobs, when I filter or paginate, then results update accordingly.

### US-604 — See generation metadata on a version

**As an** architect **I want** to know how a version was produced **so that** I can trust it.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-028

**Acceptance criteria**

- Given a generated version, when I open details, then I see model, prompt version, parameters, and source versions.
- Given a manual version, when I open details, then it is marked manual with no sources.
- Given a completed job, when I inspect metadata, then it cannot be edited.

### US-605 — Review cost per generation

**As an** operator **I want** cost recorded per job **so that** I can manage spend.

**Priority:** Should · **Estimate:** 2 · **Traceability:** FR-029

**Acceptance criteria**

- Given a completed job, when I inspect it, then token usage and cost are recorded.
- Given unknown pricing, when cost is computed, then it is null and flagged, not fabricated.
- Given a project, when I view aggregates, then cost is summed per job type.

### US-606 — Enforce quotas and rate limits

**As an** operator **I want** limits enforced **so that** abuse and runaway cost are prevented.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-038, NFR-SEC-015

**Acceptance criteria**

- Given the daily quota is exhausted, when I request generation, then I receive 429 with reset time and no job is created.
- Given the per-user concurrency limit, when I submit more, then extra jobs queue rather than fail.
- Given authentication attempts above the limit, when I keep trying, then I am rate-limited.

### US-607 — Configure generation limits

**As an** operator **I want** to set timeouts, retries, concurrency, and quotas **so that** cost and reliability stay bounded.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-031, FR-038, NFR-PERF-011

**Acceptance criteria**

- Given configuration values, when the service starts, then limits are applied without code changes.
- Given input above the token limit, when I submit generation, then it is rejected before a job is created.
- Given a job over the timeout, when it runs, then it fails cleanly with a readable reason.
- Given no admin UI, when limits change, then the operator updates configuration and reloads/restarts.

---

## 9. E7 — Traceability and Regeneration

### US-701 — See source references on artifacts

**As an** architect **I want** to see what a version came from **so that** I can verify provenance.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-022, NFR-REL-002

**Acceptance criteria**

- Given a generated version, when I open it, then each source artifact version is listed and linked.
- Given a manual version, when I open it, then it shows no sources.
- Given an edited version, when I open it, then it inherits the base version's sources.
- Given an export, when I inspect metadata, then source references are included.

### US-702 — See stale artifacts

**As an** architect **I want** stale artifacts flagged **so that** I know what is out of date.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-023, NFR-REL-002

**Acceptance criteria**

- Given a newer approved source, when I view a dependent, then it is marked stale.
- Given a saved draft source, when I view dependents, then they are not stale.
- Given multiple sources, when any one advances, then the dependent is stale.
- Given an archived project, when I view it, then stale state is preserved but regeneration is blocked.

### US-703 — Understand why an artifact is stale

**As an** architect **I want** a stale explanation **so that** I know what changed.

**Priority:** Should · **Estimate:** 2 · **Traceability:** FR-023, FR-025

**Acceptance criteria**

- Given a stale artifact, when I open the stale details, then I see which source advanced and from which version to which.
- Given the explanation, when I select a source, then I can open it or compare its versions.

### US-704 — Request regeneration as a proposal

**As an** architect **I want** regeneration to produce a proposal **so that** my edits are protected.

**Priority:** Must · **Estimate:** 5 · **Traceability:** FR-024, NFR-REL-003

**Acceptance criteria**

- Given a stale artifact, when I request regeneration, then a job is created and a proposal is produced on success.
- Given proposal creation, when it completes, then no artifact version is modified.
- Given a non-stale artifact, when I request regeneration, then the action is blocked.
- Given proposal creation, when it fails, then no proposal and no partial version exist.

### US-705 — Compare a proposal with the current version

**As an** architect **I want** a diff for proposals **so that** I can review changes before accepting.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-025

**Acceptance criteria**

- Given an open proposal, when I open it, then I see the base content, proposed content, and diff.
- Given source changes, when I review, then I see which sources advanced.
- Given generation metadata, when I review, then model, prompt version, and cost are visible.

### US-706 — Accept a proposal

**As an** architect **I want** to accept a proposal **so that** the artifact becomes current and traceable.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-026, NFR-REL-008

**Acceptance criteria**

- Given an open proposal, when I accept it, then a new immutable version is created in one transaction and the proposal closes.
- Given acceptance, when I view the artifact, then the new version is current and its sources reference the new source versions.
- Given a proposal based on an outdated version, when I accept, then I get a conflict.
- Given acceptance, when it completes, then the action is audit-logged.

### US-707 — Reject a proposal

**As an** architect **I want** to reject a proposal **so that** my current version is preserved.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-026

**Acceptance criteria**

- Given an open proposal, when I reject it, then the proposal closes and the artifact is unchanged.
- Given rejection, when I return later, then I can request a new proposal.
- Given a closed proposal, when I act on it again, then I get a conflict.

### US-708 — Regenerate a single section

**As an** architect **I want** to regenerate one section **so that** I can fix a weak part without redoing everything.

**Priority:** Should · **Estimate:** 5 · **Traceability:** FR-024, FR-026

**Acceptance criteria**

- Given an open proposal or draft, when I select a section and regenerate, then only that section's proposed content changes.
- Given section regeneration, when it completes, then acceptance remains atomic for the whole proposal.
- Given a failed section regeneration, when it fails, then the previous proposed content is preserved.

### US-709 — Handle a conflicting save

**As an** architect **I want** a clear conflict state **so that** I never overwrite newer work unknowingly.

**Priority:** Must · **Estimate:** 2 · **Traceability:** FR-037, NFR-REL-009

**Acceptance criteria**

- Given I edit an outdated version, when I save, then I receive 409 and see the current version.
- Given the conflict, when I compare and retry, then the save succeeds against the current base.
- Given a conflict, when it occurs, then no state changed and my draft content is preserved client-side.

### US-710 — Zero-loss safeguard

**As an** architect **I want** acceptance blocked when it would discard edits **so that** I cannot lose work accidentally.

**Priority:** Must · **Estimate:** 3 · **Traceability:** FR-027, NFR-REL-003

**Acceptance criteria**

- Given edits made after a proposal was created, when I try to accept, then acceptance is blocked with an explanation.
- Given the block, when I compare the edits and proposed content, then I can choose to save my edits or discard them explicitly.
- Given explicit discard, when I accept, then the action is audit-logged.

---

## 10. E8 — Hardening and Accessibility

### US-801 — Keyboard and screen-reader access

**As an** architect **I want** to operate ArchFlow with a keyboard **so that** I can work without a mouse.

**Priority:** Must · **Estimate:** 5 · **Traceability:** NFR-A11Y-001…006

**Acceptance criteria**

- Given any core flow, when I use only the keyboard, then I can complete it.
- Given a modal, when it opens, then focus is trapped and restored on close.
- Given a diagram, when I use a screen reader, then a text description is announced.

### US-802 — Announced async updates

**As a** screen-reader user **I want** job status announced **so that** I know when generation finishes.

**Priority:** Must · **Estimate:** 2 · **Traceability:** NFR-A11Y-004

**Acceptance criteria**

- Given a running job, when status changes, then the change is announced in a live region.
- Given a failure, when it arrives, then the error is announced and reachable by keyboard.

### US-803 — Clear empty and error states

**As a** user **I want** helpful empty and error states **so that** I am never stuck.

**Priority:** Must · **Estimate:** 3 · **Traceability:** NFR-A11Y-008

**Acceptance criteria**

- Given an empty dashboard or artifact list, when I open it, then I see a next step.
- Given a failed request, when it surfaces, then I see a readable message and a retry action.
- Given a blocked action, when I try it, then I am told why and what to do next.

### US-804 — Responsive workspace

**As an** architect **I want** a usable workspace on smaller laptops **so that** I can work on the go.

**Priority:** Must · **Estimate:** 3 · **Traceability:** NFR-A11Y-007, NFR-COMP-001

**Acceptance criteria**

- Given a 1280×720 viewport, when I open the workspace, then all core flows are usable.
- Given 1024 px width, when I open the workspace, then core flows remain usable without horizontal scrolling.
- Given supported browsers, when I run the smoke suite, then core flows pass.

### US-805 — Audit important actions

**As an** operator **I want** security-relevant actions logged **so that** incidents can be investigated.

**Priority:** Must · **Estimate:** 3 · **Traceability:** NFR-SEC-011, NFR-SEC-012

**Acceptance criteria**

- Given login, generation, approval, proposal, export, or deletion, when it occurs, then an audit entry records actor, action, resource, and time.
- Given an audit entry, when a user tries to edit or delete it, then the operation is rejected.
- Given the retention window, when 90 days pass, then entries are purged per policy.

### US-806 — Operator visibility

**As an** operator **I want** metrics and alerts **so that** I can detect failures and cost spikes.

**Priority:** Must · **Estimate:** 3 · **Traceability:** NFR-OBS-001…006

**Acceptance criteria**

- Given traffic, when requests or jobs run, then latency, error rate, queue depth, tokens, and cost metrics are emitted.
- Given a failure-rate or latency threshold breach, when it persists, then an alert fires.
- Given a log line, when I inspect it, then it carries a correlation ID and no sensitive content.

---

## 11. Release Slices

| Slice | Goal | Stories |
|---|---|---|
| **MVP-1 Foundation** | Account, session, project shell | US-101…104, US-201, US-202, US-607 |
| **MVP-2 Discovery** | Ideas become versioned, approved sources | US-301…306, US-203…206, US-601 |
| **MVP-3 Documentation and Diagrams** | Generate, edit, approve, export | US-401…407, US-501…509, US-403, US-602, US-603 |
| **MVP-4 Traceability** | Source refs, staleness, proposals | US-701…710, US-604…606 |
| **MVP-5 Hardening** | Accessibility, audit, observability | US-105, US-106, US-801…806 |

**Dependencies to respect**

- Source references (US-701) must ship with generation (US-401), not after it.
- Job infrastructure (US-601) is a prerequisite for all generation stories.
- Approving sources (US-305) is a prerequisite for documentation and diagram generation.
- Conflict handling (US-709) and zero-loss (US-710) must ship with proposals.
- US-607 (generation limits) lands as configuration in MVP-1, but it can only be exercised end to end once the job infrastructure (US-601) exists.

## 12. Out of Scope

Stories for real-time collaboration, teams and organizations, SSO, multiple providers, user API keys, the React Flow editor, code generation, file uploads, GitHub sync, three-way merging, PDF/HTML export, billing, localization, offline, native mobile, and retention configuration are excluded per PRD §9.8.

## 13. Open Items

1. Split or merge E5 diagram stories once the Mermaid template library is designed.
2. Decide whether US-507 (diagram version compare) is Must or Should for the first release.
3. Confirm whether US-607 is exposed only through configuration or also a restricted operator UI.
4. Define the UX for US-708 section-level regeneration before commitment.
5. Confirm the estimate scale and team capacity to map slices to dates.
