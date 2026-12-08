# Agent Foundry

**Spec-First, Registry-Driven Agent Engineering Platform**

Design, validate, govern, and generate production-ready AI agents from a single canonical specification (`agent.yaml`).

**Version:** 1.0 (Draft / MVP v1 Specification)  
**Status:** Architecture & Product Specification Suite

---

# Overview

Agent Foundry enables engineering, architecture, and governance teams to build AI agents with the rigor, repeatability, and auditability of modern software engineering—without manually authoring and maintaining complex YAML specifications by hand.

Instead of treating agent definitions as ad-hoc prompts and glue code, Agent Foundry centers every workflow around a canonical specification (`agentfoundry.io/v1`) and a Shared Generator Core used consistently across the web UI, APIs, CLI, and CI/CD pipelines.

---

# Core Principles

- **Spec First:** `agent.yaml` is the single source of truth; visual canvas edits, inspector forms, validation, and code generation stay synchronized with the specification, while canvas layout state is stored separately (ADR-001, ADR-004).
- **Registry Driven:** Modules, schemas, templates, dependencies, and rules are discovered from a central Registry so capabilities extend dynamically (ADR-003).
- **Shared Engine:** Validation and generation logic live in a shared core (*Validate Once, Use Everywhere*) so UI, API, CLI, and CI/CD enforce identical rules (ADR-002).
- **Safe & Governable by Default:** Every design is continuously evaluated for safety, reliability, evaluations, observability, and delivery readiness, blocking generation when critical blockers exist.

---

# Architecture at a Glance

```text
┌─────────────────────────────────────────────────────────────────┐
│                    Agent Foundry Web App                        │
│     React · TypeScript · ReactFlow · Zustand · React Query      │
│             Tailwind CSS · shadcn/ui · WebSockets               │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTPS / WS
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API Platform                            │
│  Auth · Projects & Designs · Registry · Validation · Generation │
└───────────┬───────────────────┼───────────────────┬─────────────┘
            │                   │                   │
            ▼                   ▼                   ▼
     PostgreSQL          Generator Core        Job Runner / Redis
  (Operational &      (Parse → Resolve →     (Async Builds &
   RLS Tenant Data)    Validate → Plan →     Signed Artifacts in
                       Generate → Verify →    Object Storage)
                       Package)
```

---

# Documentation Suite

This repository / specification set contains the design and engineering specifications for Agent Foundry:

| Document | Focus |
|----------|-------|
| [Product Requirements Document (PRD)](product.md) | Vision, goals, non-goals, personas, functional/non-functional requirements, MVP scope, and roadmap |
| [User Journeys](journeys.md) | End-to-end flows across creation, visual editing, readiness review, YAML sync, import, generation, and future capabilities |
| [User Stories](user-stories.md) | Backlog (US-001–US-035) with acceptance criteria and MVP story selection |
| [Information Architecture](information-architecture.md) | Site map, global & workspace navigation, progressive disclosure, and views |
| [Screens](screens.md) | Screen inventory (AUTH-001 through SET-001), layouts, components, and primary MVP flow |
| [Design System](system-design.md) | Design principles, spacing/color/risk tokens, typography, canvas node & review visuals, and component library |
| [Frontend Architecture](frontend-architecture.md) | Feature-based React architecture, state management (Zustand + React Query), routing, realtime, and testing strategy |
| [Canonical Specification](canonical-specification.md) | Authoritative field-level `agentfoundry.io/v1` contract, invariants, tool-to-approval linkage, and Prototype/Standard/Regulated reference examples |
| [Agent Specification Schema](agent-schema.md) | Narrative `agentfoundry.io/v1` schema guide (metadata, profile, agent, architecture, workflow, models, memory, tools, guardrails, approvals, evals, observability, delivery, governance, runtime, extensions) |
| [Registry Specification](registry-spec.md) | Module object model, lifecycle (experimental → retired), JSON schemas, dependencies/conflicts, templates, and profiles |
| [Readiness Rules](readyness-rules.md) | Normalized v1.1 100-point readiness model (Safety 30%, Reliability 25%, Evaluation 20%, Observability 15%, Delivery 10%), deterministic penalties, and profile-scoped severities |
| [System Architecture](architecture.md) | End-to-end platform topology, services, generator-core pipeline, data/job/WebSocket/security architecture, and ADRs |
| [API Specification](api-spec.md) | REST endpoints (`/api/v1`), WebSocket events, error codes, rate limits, and `openapi.yaml` contract goals |
| [OpenAPI 3.1 Contract](openapi.yaml) | Machine-readable API contract for health, projects, designs, registry, validation, generation, reports, and signed artifact downloads |
| [Database Design](database-design.md) | PostgreSQL relational schema, Prisma guidance, object storage split, indexing, backups, and Row-Level Security (RLS) |
| [Threat Model](threat-model.md) | STRIDE + OWASP ASVS + Agentic AI & supply-chain threat analysis (THR-001–THR-028), controls, and security roadmap |
| [Build Plan](build-plan.md) | 12-week MVP execution plan, team tracks, frontend kickoff checklist, generation API/job contract, generated-project layout, and Weeks 1–3 PostgreSQL DDL |
| [Test and Verification Plan](test-plan.md) | Test pyramid/tooling, AgentSpec round-trip, RLS isolation, Playwright E2E flows, and performance/scale gates |

---

# MVP Scope (v1)

## Included in MVP

- **Creation & Import:** Create from template (Prototype, Standard, Regulated across Single Agent, Router, Orchestrator patterns) and import existing `agent.yaml` specifications.
- **Design Workspace:** Visual ReactFlow canvas with palette, schema-driven inspector, continuous validation/readiness scoring, read-only architecture review mode, and bidirectional YAML synchronization.
- **Project Generation:** Asynchronous 7-stage pipeline (Parse → Resolve → Validate → Plan → Generate → Verify → Package) with live progress updates, reports, and downloadable project/artifact packages.
- **Security & Multi-Tenancy:** SSO/OIDC authentication, RBAC, audit logging, and tenant isolation.

## Out of Scope for MVP (Planned for v1.1+)

- Real-time multi-user collaboration, comments, or presence
- Public/community module marketplace
- Managed runtime hosting or live trace replay
- Direct Git repository integration and multi-user approval state workflows
- Natural-language AI architecture generation

---

# Specification Resolutions (Pre-Implementation)

Before locking implementation schemas and code generation templates across teams, the specification set reconciled the following ambiguities:

- **MVP Scope Boundaries:** Read-only Review Mode (WORK-006) and automatic version snapshots are in MVP; multi-user approval workflows, the Versions screen (WORK-005), and visual/YAML diff viewers are deferred to v1.1. Blank canvas creation (US-002) is in MVP.
- **Generator Pipeline & Events:** The pipeline is the canonical 7 stages (Parse → Resolve → Validate → Plan → Generate → Verify → Package), with readiness scoring inside Validate and dot-cased WebSocket events (`generation.stage.changed`, `generation.completed`, `generation.failed`).
- **Registry Categories & Canvas Nodes:** Categories are unified to 12 canonical modules (`agent`, `model`, `tool`, `context`, `memory`, `guardrail`, `approval`, `evaluation`, `observability`, `delivery`, `governance`, `runtime`); `context` and `memory` remain distinct, and topology nodes (Router, Orchestrator) are structural rather than module categories.
- **agent.yaml & Readiness Rules Alignment:** Readiness triggers (SAF-*, REL-*, EVA-*, OBS-*, DEL-*, GOV-*, RUN-*) bind to exact `agentfoundry.io/v1` paths, tool-to-approval linking uses `tools[].approvalRef` ↔ `approvals.rules[].id` / `appliesToToolIds`, and scoring uses deterministic deduction math with profile-specific severities.
- **API & Database Hardening:** Template routes are consolidated under `/registry/templates`, search is expressed as collection query filters, pagination and HTTP status codes are specified, and the SQL DDL includes explicit `tenant_id`, `FORCE ROW LEVEL SECURITY`, and a composite `(id, version)` key for `registry_modules`.
