# ArchFlow — Product Brief

**Version:** 1.0  
**Date:** 2026-12-09  
**Status:** Draft  
**Source:** Derived from [`product.md`](./product.md) v1.2 (Product Requirements Document)

---

## One-liner

ArchFlow is an AI-powered workspace that turns a raw product idea into traceable, editable product requirements, technical documentation, and architecture diagrams — without silently losing manual work.

## Problem

Software architects and product builders work across disconnected tools. Ideas live in notes, requirements are rewritten by hand into documentation, and diagrams are drawn separately from the documents they describe. When requirements change, related artifacts drift out of date, stakeholders hold different versions of the truth, and AI-generated content is hard to validate and maintain. Regenerating AI content often overwrites manual refinements.

## Target Users

| Persona | Primary need |
|---|---|
| **Software Architect** (primary) | Generate and maintain architecture documentation, C4/UML diagrams, and domain models that stay in sync with requirements. |
| **AI Architect** (secondary) | Document LLM, RAG, and agentic systems, including evaluation, security, and observability. |
| **Product Builder** (secondary) | Validate ideas and turn them into implementable PRDs and user journeys. |

## Value Proposition

- **One workspace, one flow:** idea → requirements → documentation → diagrams.
- **Traceable by construction:** every generated artifact records the exact source versions used to create it.
- **Safe regeneration:** changed sources mark dependents stale; regeneration produces reviewable proposals, never silent overwrites.
- **Editable by design:** generated content is always a starting point, never a locked black box.
- **Provider-independent AI:** one LLM provider in the MVP behind an abstraction, so business logic stays portable.

**Core principle:** Every generated artifact must remain traceable to the exact source versions used to create it.

## Core Capabilities

1. **Project workspaces** — create, update, tag, archive, and reopen projects.
2. **Product discovery** — capture an idea in structured sections, optionally structuring raw notes with AI.
3. **Documentation generation** — AI-generated PRD and system design from an approved idea.
4. **Diagram generation** — context, container, component, sequence, and ER diagrams as editable Mermaid.
5. **Versioning** — immutable versions for ideas, documents, and diagrams; compare and restore.
6. **Traceability and stale detection** — track source references and flag outdated artifacts.
7. **Regeneration proposals** — diff, accept, or reject updates atomically while preserving manual edits.
8. **Export** — Markdown for documents; SVG and PNG for diagrams.
9. **Generation history** — job status, model, prompt version, cost, and produced artifact.

## How It Works

1. Capture a product idea and approve it.
2. Generate a PRD (or system design) from the approved idea.
3. Refine and approve the document.
4. Generate diagrams from approved sources.
5. Edit sources when things change; dependents become stale.
6. Review regeneration proposals, then accept or reject each one.

## MVP Scope

**In:**

- Single-user accounts with registration, login, password change, and account deletion.
- Project management with archive/unarchive.
- Structured idea briefs with AI-assisted note structuring.
- PRD and System Design generation, editing, validation, approval, and Markdown export.
- Context, container, component, sequence, and ER diagrams in Mermaid with previews, approval, and SVG/PNG export.
- Immutable versions, source references, derived staleness, proposals, and atomic accept/reject.
- Asynchronous generation jobs with polling, cancellation, quotas, and history.

**Out:**

- Real-time collaboration, teams, organizations, SSO.
- Multiple LLM providers and user-managed API keys.
- React Flow visual diagram editor.
- Application code generation, file uploads, GitHub sync.
- Three-way merging, PDF/HTML export, billing, localization, offline, native mobile.

## Key Product Decisions

| Decision | Choice |
|---|---|
| Generation sources | Approved artifact versions only |
| Stale detection | Derived; propagates one hop per regenerated source |
| Regeneration | Explicit, atomic accept/reject; no partial merge |
| C4 diagrams | Emulated with Mermaid `flowchart` conventions |
| Diagram approval | Required, same `Draft → Approved` lifecycle as documents |
| Concurrent editing | Optimistic concurrency; conflicting saves rejected |
| Status delivery | Polling (initially every 2 s) |
| Limits and quotas | Operator environment configuration, no admin UI |
| Storage | PostgreSQL for artifacts and versions |

## Success Metrics

| Metric | Initial target |
|---|---|
| Artifact version traceability | 100% |
| Manual changes lost during regeneration | 0 (enforced invariant) |
| Documentation generation success | ≥ 95% |
| Diagram generation success | ≥ 95% |
| Generated documents with source references | 100% |
| Raw idea → approved PRD | ≤ 15 minutes |
| PRD / diagram generation time | ≤ 60 s / ≤ 30 s |
| Manual documentation effort | Reduced by 50% vs. baseline |

## Assumptions and Constraints

- One active user per project, up to 50 artifacts and 100 versions per artifact.
- One LLM provider; costs are tracked for observability, not billed to users.
- Documents are Markdown; diagrams are Mermaid (no experimental C4 grammar).
- AI output is validated but not assumed correct; users approve all artifacts.
- Desktop-first: minimum viewport 1280×720, usable at 1024 px.

## Risks

| Risk | Mitigation |
|---|---|
| AI output quality varies | Templates, structural validation, human approval, evaluation dataset. |
| Stale/dependency logic becomes complex | Derived staleness with explicit one-hop propagation rules. |
| Manual edits lost on regeneration | Atomic proposals plus an automated zero-loss invariant. |
| Mermaid rendering differences | Pin one Mermaid version for previews and server-side export. |
| Cost and abuse of generation | Per-user quotas, rate limits, and per-job cost tracking. |
| Traceability gaps under concurrency | Base-version references and rejection of conflicting saves. |

## Open Questions

1. Which LLM provider and models are used for the MVP evaluation?
2. What is the initial generation quota and cost ceiling per user?
3. Does the evaluation dataset measure diagram correctness by rendering, syntax, or human review?
4. When are post-MVP document types (functional spec, domain model, ADR, API spec) promoted?
5. What is the launch criterion beyond the `product.md` §15 definition of MVP completion?

## Next Steps

1. Domain modeling: `Project`, `Artifact`, `ArtifactVersion`, `SourceReference`, `GenerationJob`, `Proposal`.
2. System design and OpenAPI contract.
3. Implementation phases per the roadmap, starting with Foundation and Authentication.
