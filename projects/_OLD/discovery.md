# ArchFlow Documentation Discovery

**Date:** 2026-12-09
**Scope:** Analysis of all project documentation (5 files, ~2,800 lines)

---

## 1. Core Architectural Pattern: Traceability-by-Construction

### Discovery
Every generated artifact explicitly records its source versions. This is not an afterthought but a **mandatory MVP capability** (PRD §5.8, FR-022, NFR-REL-002).

### Evidence across docs
- **PRD §5.8 (Version Traceability and Safe Regeneration):** 8 core rules governing immutability, source references, stale detection, regeneration proposals, and approved sources only
- **FR-022 (Track source-to-artifact relationships):** Generated versions store ordered source artifact version IDs; hand-written versions store empty source list and can never become stale
- **FR-023 (Detect stale artifacts):** Derived state — a version is stale when any referenced approved source has a newer approved version (one-hop propagation)
- **NFR-REL-002 (Traceability completeness):** 100% of generated versions must have at least one source reference or explicit "manual" marker
- **Core product principle:** "Every generated artifact must remain traceable to the exact source versions used to create it" (product-brief.md)

### Implication
The system is designed around **version-centric workflows** rather than document-centric ones. Every action (save, approve, edit, regenerate) goes through version boundaries with explicit source tracking.

---

## 2. Regeneration Workflow: Proposals Overwrite vs. Proposals-Preserve

### Discovery
Regeneration **never overwrites** — it creates proposals that users must explicitly accept or reject. Manual edits are preserved through a zero-loss invariant.

### Evidence
- **FR-024 (Generate regeneration proposals):** "Creating a proposal does not modify any artifact version"
- **FR-026 (Accept or reject proposals):** "Acceptance creates a new immutable artifact version... Rejection closes the proposal as rejected and leaves the artifact unchanged"
- **FR-027 (Preserve manual refinements):** "Acceptance blocked when it would discard edits made after proposal was created"; "zero-loss invariant"
- **NFR-REL-003 (Zero silent loss):** "No level of regeneration, retry, or failure discards a user edit; enforced as a property test"
- **US-710 (Zero-loss safeguard):** "Acceptance blocked when it would discard edits"; explicit discard required before acceptance

### Regeneration Lifecycle (PRD §5.8)
```
Current → Stale → Proposed → Accepted / Rejected
```

### Implication
The system deliberately separates **content generation** from **content acceptance**. Users always review before changes become permanent. This is a design choice, not a limitation.

---

## 3. Approved-Sources-Only Discipline

### Discovery
Generation **only** reads approved artifact versions. Draft versions are never valid sources. This is enforced server-side, not just UI guidance.

### Evidence
- **FR-012 (Generate product documentation):** "Generation requires an approved source (CC-4); a draft source is rejected before a job is created"
- **FR-016 (Generate Mermaid diagrams):** "Supported types and sources are exactly those in PRD §5.5"; "request using unsupported source/type pairing is rejected before a job is created"
- **FR-022 (Track source-to-artifact relationships):** "Hand-written versions store an empty source list and can never become stale"
- **Rule 7 (PRD §5.8):** "Only approved artifact versions can be used as generation sources. Generation requests that reference a draft version are rejected."
- **FR-037 (Reject conflicting concurrent saves):** "Every save and approval includes the base version ID. If the base is no longer current, the request returns 409"

### Implication
This is a **strong constraint** that simplifies traceability but requires users to explicitly approve versions before using them as generation sources. It prevents accidental generation from draft/unreviewed content.

---

## 4. Staleness: Derived, Not Manual

### Discovery
Staleness is **computed** from source references and current approved versions. It cannot be set manually and propagates one hop at a time.

### Evidence
- **CC-8 (Cross-cutting rule):** "Staleness is derived: a version is stale when a referenced approved source has a newer approved version. Staleness is never set manually."
- **FR-023 (Detect stale artifacts):** "A version is stale when any referenced approved source has a newer approved version (CC-8)"; "Saving a draft source does not make dependents stale"; "Multi-source artifacts are stale if any one source advanced"; "Propagation is one hop"
- **NFR-REL-002:** "Traceability completeness — 100% of generated versions have at least one source reference or explicit 'manual' marker"
- **FR-037:** "If the base is no longer current, the request returns 409 with the current version in details"

### Implication
The system automatically tracks dependency chains. When an approved source advances, all dependent artifacts become stale. This happens transparently — users don't need to manually flag stale content.

---

## 5. MVP Scope: Narrow but Complete Journey

### Discovery
The MVP covers the **full product journey** from raw idea to approved, versioned artifacts with exports — but deliberately excludes many common AI tool features.

### Evidence (product-brief.md §9.8, product.md §15)
**Included:**
- Single-user accounts with registration, login, password change, account deletion
- Project management with archive/unarchive
- Structured idea briefs with AI-assisted note structuring
- PRD and system design generation, editing, validation, approval, Markdown export
- Context, container, component, sequence, and ER diagrams in Mermaid with previews, approval, SVG/PNG export
- Immutable versions, source references, derived staleness, proposals, atomic accept/reject
- Asynchronous generation jobs with polling, cancellation, quotas, and history

**Excluded:**
- Real-time collaboration, teams, organizations, SSO
- Multiple LLM providers and user-managed API keys
- React Flow visual diagram editor
- Application code generation, file uploads, GitHub sync
- Three-way merging, PDF/HTML export, billing, localization, offline mode, native mobile
- Password reset via email and multi-factor authentication
- Purpose-built admin UI
- Partial proposal merging

### Implication
The MVP is **narrow in features but complete in workflow**. Every user journey step from the PRD §6.x is implementable within the stated exclusions. The constraints (one LLM provider, PostgreSQL only, no user API keys) are deliberate design choices.

---

## 6. Generation: Asynchronous by Default

### Discovery
All AI generation is **asynchronous** — the API never waits for the LLM. Clients poll for status.

### Evidence
- **CC-6 (Cross-cutting rule):** "Generation runs as an asynchronous GenerationJob. No endpoint waits synchronously for the AI provider."
- **CC-7:** "A failed, timed-out, or cancelled job never creates a version or proposal. The previous approved version remains current."
- **FR-034 (Display generation history):** "History lists jobs with type, status, model, prompt version, duration, token usage, cost, and links to the produced version or proposal"
- **FR-035 (Cancel a generation job):** "Cancelling a queued job prevents it from starting; cancelling a running job requests cancellation"
- **NFR-PERF-008:** "Generation status freshness — status change visible to the client within 2 s (2 s polling interval)"
- **User journeys §6.4–6.9:** All generation steps describe job creation + immediate return + status polling

### Implication
The system must build **job infrastructure** (queues, workers, status endpoints) before any generation UI can work. This is a prerequisite dependency (user-stories.md: "Job infrastructure (US-601) is a prerequisite for all generation stories").

---

## 7. Concurrency: Optimistic, Not Pessimistic

### Discovery
Conflicting saves are rejected (409) rather than merged. The system records base version IDs and compares against current state.

### Evidence
- **CC-5:** "Every version records the version it was created from. A save or approval based on a no-longer-current version fails with 409 Conflict."
- **FR-037 (Reject conflicting concurrent saves):** "Every save and approval includes the base version ID. If the base is no longer current, the request returns 409 with the current version in details. The rejected request changes no state."
- **NFR-REL-009 (Optimistic concurrency):** "Conflicting saves return 409 with the current version; no lost update"
- **FR-015 (Maintain document versions):** "A conflicting save returns 409 with the current version"
- **FR-019 (Maintain diagram versions):** "Editing an approved diagram creates a new draft and preserves the approved version"

### Implication
The system uses **optimistic concurrency control** — it assumes conflicts are rare and resolves them by rejection + display of current state, rather than locking or three-way merging.

---

## 8. Open Items & Unresolved Decisions

### Discovery
Several significant decisions are still open or proposed, not final:

### Evidence
From non-functional-requirements.md §11 Open Items:
1. **Confirm availability (NFR-REL-011) and backup targets (NFR-REL-012)** — proposed, not yet product decisions
2. **Confirm exact browser support matrix and minimum OS versions**
3. **Define LLM provider's data-retention and training terms** — needs mirroring in NFR-SEC-008
4. **Set daily quota reset boundary** (fixed UTC vs. rolling 24-hour window) — aligns with FR-038
5. **Choose concrete load-test tooling and publish profile** for PERF measurements

From product-brief.md Open Questions:
1. Which LLM provider and models for MVP evaluation?
2. Initial generation quota and cost ceiling per user?
3. Evaluation dataset measurement criteria for diagram correctness?
4. When are post-MVP document types promoted?
5. Launch criterion beyond PRD §15 MVP completion definition

From product.md §12 Open Items:
1. Exact password policy and token lifetimes (security decision needed)
2. Pricing source for cost calculation (FR-029)
3. Daily quota reset boundary
4. Evaluation dataset and rubric for diagram correctness
5. Error code taxonomy

### Implication
The documentation represents a **resolved core semantics** (PRD v1.2 status: "Draft — Core Semantics Resolved") but several operational details remain to be decided. These are likely implementation-time decisions.

---

## 9. Dependency Chain: Phased Implementation

### Discovery
The roadmap enforces strict ordering — source references must be implemented before proposals, and job infrastructure before generation.

### Evidence (product.md §13 Roadmap, user-stories.md §11 Release Slices)
```
Phase 1: Foundation — Working backend and frontend
Phase 2: Authentication — User registration and authentication
Phase 3: Project Management — Project workspace and ownership
Phase 4: Product Discovery — Versioned ideas, approved-only source references
   ↳ Source references must ship with generation (US-701), not postponed until Phase 7
Phase 5: Documentation Engine — AI-generated PRD and system design with async jobs
Phase 6: Diagram Engine — Mermaid generation and rendering
Phase 7: Version Management — Stale detection and safe regeneration
   ↳ Builds on Phase 4 foundation
Phase 8: Export — Markdown, SVG, PNG exports
Phase 9: Production Readiness — Security, testing, monitoring, deployment
```

Release Slices (user-stories.md §11):
- **MVP-1:** Account, session, project shell
- **MVP-2:** Ideas become versioned, approved sources
- **MVP-3:** Generate, edit, approve, export
- **MVP-4:** Source refs, staleness, proposals
- **MVP-5:** Accessibility, audit, observability

### Implication
Development must follow the phased approach. Skipping Phase 4 (source references) breaks later phases.

---

## 10. Summary of Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **Generation sources** | Approved artifact versions only | Ensures traceability; prevents generation from unreviewed content |
| **Stale detection** | Derived; one-hop propagation | Automatic, consistent; no manual flagging needed |
| **Regeneration** | Explicit accept/reject proposals | Protects manual edits; avoids complex three-way merging |
| **Concurrent saves** | Optimistic rejection (409) | Simpler than locking; users resolve conflicts consciously |
| **Generation** | Asynchronous jobs + polling | Never blocks UI; consistent status experience |
| **LLM provider** | One provider, abstraction layer | MVP scope; keeps business logic portable |
| **User API keys** | Not supported in MVP | Security/compliance simplification |
| **Database** | PostgreSQL | Single-source persistence; JSON for flexible artifact schemas |
| **Diagram format** | Mermaid (no C4 grammars) | Stable rendering; experimental C4 grammars deferred |
| **Export** | Markdown (docs), SVG/PNG (diagrams) | Deterministic; no PDF/HTML in MVP |
| **Quotas** | Operator-configured env vars | No admin UI; changes require restart/reload |
| **Password policy** | Decision pending (A1, A2) | Security tradeoff needing consideration |
| **Quota reset** | Fixed UTC vs. rolling window | Affects user experience; needs alignment with FR-038 |

---

## Key Takeaways

1. **Traceability is the central design motif** — every feature circles back to source version tracking and propagation
2. **The system says "no" often** — draft sources rejected, conflicting saves rejected, unapproved generation blocked, partial merges rejected
3. **Async is foundational** — generation jobs, status polling, and cancellation are built into the core, not added later
4. **MVP is narrow but complete** — all 24 MVP completion criteria from PRD §15 are achievable within the exclusions
5. **Several operational decisions are pending** — password policy, quota reset boundary, LLM provider selection, load-test tooling

**Next steps for implementation:** Resolve open items (items 1-5 from §8), implement source references in Phase 4 (prerequisite for all generation), build job infrastructure (US-601 prerequisite for all generation stories), and establish the pagination/stale-detection query patterns.