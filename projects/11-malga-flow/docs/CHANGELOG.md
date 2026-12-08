# Changelog

All notable changes to malga-flow are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project adheres to the versioning and deprecation rules in [`release-process.md`](release-process.md). The repository is currently a specification baseline: the entries below describe documentation and contracts, not a running product.

## [Unreleased]

### Added

- Operations documentation set: `deployment.md`, `ci-cd.md`, `observability.md`, `runbook.md`, `on-call.md`, `disaster-recovery.md`, and `release-process.md`.
- Guides set: root `../README.md`, `../CONTRIBUTING.md`, `../CODE_OF_CONDUCT.md`, and `getting-started.md`, `user-guide.md`, `agent-building-guide.md`, `integration-guide.md`, and `template-library.md`.

## [0.1.0] — 2026-12-04

### Added

- Product definition (`product.md` v0.2): goals, non-goals, personas, MVP scope, functional requirements, non-functional targets, risks, build-versus-adopt decisions, and release plan.
- User stories (`user-stories.md` v0.2) and roadmap (`roadmap.md` v0.1) covering milestones M0–M6 and post-v1 releases.
- Core contracts:
  - `workflow-spec.md` — canonical YAML/JSON workflow schema, node/agent/crew/edge contracts, validation, and immutable versioning.
  - `node-spec.md` — `NodePlugin` protocol, port typing, config schema rules, error semantics, and the one-module extension contract.
  - `node-catalog.md` — catalog of trigger, action, logic, AI, and control nodes with side effects and failure modes.
  - `execution-model.md` — Temporal-based durable run and `node_execution` state machines, retries, suspend/resume, idempotency, crash recovery, and replay.
  - `agent-and-crew-spec.md` — bounded agent and sequential crew schemas, tools, budgets, tracing, and memory scope.
  - `expression-language.md` — CEL-based `{{ ... }}` syntax, context namespaces, types, allowlisted functions, limits, and diagnostics.
  - `api-spec.md` — REST/SSE/WebSocket contracts, auth/RBAC, error envelope, idempotency, workflows, triggers, runs, approvals, credentials, budgets, audit, and evals.
  - `data-model.md` — PostgreSQL schema, ERDs, invariants, RLS/tenant isolation, indexes, partitioning, retention, erasure, and migrations.
  - `ui-spec.md` — editor canvas, inspector, live run view, approvals inbox, empty/error states, and accessibility.
- Architecture and decisions:
  - `architecture.md` — system topology, trust boundaries, execution flows, deployment topology, and scaling.
  - ADR-001 durable execution engine (Temporal, accepted).
  - ADR-002 PostgreSQL and tenant isolation.
  - ADR-003 sandbox execution technology (proposed; confirm in M0).
  - ADR-004 expression engine (CEL).
- Security and quality:
  - `security-privacy-compliance-spec.md` — consolidated threat model, security policy, credential management, privacy/data policy, compliance notes, and tenancy/isolation.
  - `quality-eval-prompts-slo-cost-spec.md` — consolidated test strategy, eval plan, prompt guide, performance/SLOs, and cost model.
- `glossary.md` — canonical domain terms and naming rules.

### Changed

- Adopted Temporal as the durable-execution engine throughout the specifications (ADR-001); removed undecided Temporal/Inngest wording.
- Aligned approval expiry behavior to `reject`, `fail_run`, and `escalate`, including `escalation_approvers` and the `escalated` state.
- Aligned node categories so `action.sub_workflow` and `action.vector_query` are actions.
- Clarified that sandboxing with gVisor is the ADR-003 target pending M0 confirmation.
- Replaced references to nonexistent standalone security/quality documents with section references in the consolidated specs.

### Fixed

- Corrected broken document links, ADR filenames, table names, and metadata review dates.
- Corrected the tenant-relative webhook path convention and the idempotency key format.
- Removed stale risks and next-step text from the roadmap and user stories.

### Documentation

- Marked intentionally unassigned fields as `Owner: [TBD]` and documented remaining business decisions in `product.md` §17.

[Unreleased]: https://github.com/mezni/malga-flow/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/mezni/malga-flow/releases/tag/v0.1.0
