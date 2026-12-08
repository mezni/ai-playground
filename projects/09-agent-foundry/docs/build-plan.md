# Agent Foundry — 12-Week MVP Build Plan

**Team:** 2 Frontend, 2 Backend, 1 Platform, 1 UX, 1 PM

This is a rebalanced 12-week MVP build plan for Agent Foundry. It keeps the UI-first progression on the frontend while putting Backend and Platform engineers to work early on the Registry, database/RLS foundation, auth/tenant plumbing, and the 7-stage generator-core. It also aligns MVP scope with read-only Review Mode (WORK-006), while deferring multi-user approval state machines, visual/YAML diffing (WORK-005), and full Define KPI/escalation builders (Epic 10) to v1.1+.

---

# Rebalanced Track Overview (12 Weeks)

| Track | Owners | Core Focus Across 12 Weeks |
|-------|--------|----------------------------|
| Frontend & UX | 2 Frontend + 1 UX | Design tokens & shell → Dashboard/Projects/Wizard → ReactFlow Canvas + Inspector + AgentSpec round-trip → Live Readiness & YAML sync → Generation/Artifacts UI + Auth/RBAC wiring |
| Backend & Generator | 2 Backend | Registry & Template APIs + JSON Schemas → Design persistence & autosave → generator-core (parse, resolve, validator + readiness scoring) → Async generation job worker (plan, generate, verify, package) & reports |
| Platform & Security | 1 Platform (+ Backend) | Local Docker Compose & CI/CD → PostgreSQL schema + `tenant_id` / RLS + Redis queue + Object Storage → Entra ID OIDC/RBAC + audit logging + security/load hardening |

---

# Week-by-Week Parallel Execution Plan

## Weeks 1–3: Foundation, Navigation & Core Catalogs

### Frontend & UX (Weeks 1–3)

- **W1:** Set up React + TypeScript + Vite + Tailwind + shadcn/ui, implement design tokens (with accessible contrast & semantic variables), Auth Layout, Main Layout, and Workspace Layout.
- **W2:** Build sidebar/header navigation, base routes (`/login`, `/dashboard`, `/projects`, `/projects/:id`), and temporary role toggles (Viewer, Reviewer, Builder, Administrator, Registry Maintainer) for UI testing.
- **W3:** Build Dashboard, Projects List (search/filters), and Create Agent Wizard (Template, Blank Agent per US-002, Import Spec per PROJ-003; Prototype, Standard, Regulated profiles; Single Agent, Router, Orchestrator topologies) backed by mock JSON.

### Backend & Generator (Weeks 1–3)

- **W1:** Scaffold generator-core package structure and `agentfoundry.io/v1` + Registry module JSON Schemas.
- **W2–W3:** Implement Registry & Template service/APIs (`GET /api/v1/registry/modules`, `GET /api/v1/registry/modules/{id}`, `GET /api/v1/registry/templates`, `GET /api/v1/registry/rules`) and initial curated module catalog.

### Platform & Security (Weeks 1–3)

- **W1–W2:** Provision local dev environment (Docker Compose with PostgreSQL, Redis, MinIO/Object Storage) and CI lint/test/typecheck pipelines.
- **W3:** Author initial PostgreSQL DDL with `tenant_id UUID NOT NULL` on tenant-scoped tables, `FORCE ROW LEVEL SECURITY` policies, and composite `(id, version)` keys for `registry_modules`.

---

## Weeks 4–6: Design Workspace, Canvas & AgentSpec Round-Trip

### Frontend & UX (Weeks 4–6)

- **W4:** Build Design Workspace shell with Canvas, Validation, YAML, Review (read-only view + overlays), and Generate views; configure Agent node role/goal/constraints/escalation fields (US-009) in the Inspector while keeping heavy KPI/rule builders (Epic 10) scoped to v1.1. Initialize Zustand UI/canvas stores and React Query setup.
- **W5:** Integrate ReactFlow with core node types (Agent, Router/Orchestrator, Model, Tool, Context, Memory, Guardrail, Approval, Eval, Observability, Delivery, Governance, Runtime), drag-and-drop palette, connection validation rules, and node Inspector.
- **W6:** Implement bidirectional Canvas ⇄ AgentSpec (`agent.yaml`) synchronization (FR-007, US-019) keeping layout (ADR-004) separate from specification, plus a read-only/live YAML view and automated round-trip tests.

### Backend & Generator (Weeks 4–6)

- **W4–W5:** Implement Projects & Designs CRUD + autosave (`GET/POST/PUT/PATCH /api/v1/projects`, `/design`) and automatic immutable `design_versions` snapshots on save/generate (deferring diff viewer UI WORK-005 to v1.1).
- **W6:** Implement generator-core Parse, Resolve (dependency/conflict & version checks), and Validator + Readiness Engine (5 weighted categories: Safety 30%, Reliability 25%, Evaluation 20%, Observability 15%, Delivery 10%, plus GOV-* / RUN-* integration and Blocker vs. Warning rules).

### Platform & Security (Weeks 4–6)

- **W4–W5:** Implement tenant-context middleware (`app.tenant_id`), RBAC authorization helpers, and signed URL generation for Object Storage.
- **W6:** Add secret-pattern detection (THR-010) and graph/payload size bounds (THR-005, THR-014) to validation and API ingestion.

---

## Weeks 7–9: Live Readiness, Registry Wiring & Async Generation Core

### Frontend & UX (Weeks 7–9)

- **W7:** Add live Readiness badge/drawer on Canvas + full Validation view (WORK-003) showing score, category breakdown, Blocker/Warning/Info findings, click-to-focus node (US-016), and YAML sync conflict handling (WORK-004).
- **W8:** Swap mock palette/inspector schemas to live Registry APIs (`GET /api/v1/registry/modules`) with dynamic JSON Schema form rendering and module detail inspection.
- **W9:** Build Generate (GEN-001), live 7-stage Generation Run (GEN-002), and Artifact Download (GEN-003) screens wired to mock/staging run events and React Query/WebSocket hooks.

### Backend & Generator (Weeks 7–9)

- **W7:** Expose `POST /api/v1/projects/{projectId}/validate` and `GET /api/v1/projects/{projectId}/validation` using the shared generator-core validator.
- **W8–W9:** Implement generator-core Plan, Generate, Verify, and Package stages (Parse → Resolve → Validate → Plan → Generate → Verify → Package), producing generated project code, reports (Validation, Readiness, Generation, Verification), and checksummed archives.

### Platform & Security (Weeks 7–9)

- **W7–W8:** Configure Redis job queue, worker concurrency/rate limits (THR-013), and WebSocket event fan-out (`validation.updated`, `generation.stage.changed`, `generation.completed`, `generation.failed`).
- **W9:** Integrate Microsoft Entra ID OIDC authentication (AUTH-001) and baseline `audit_logs` recording.

---

## Weeks 10–12: End-to-End Integration, Hardening & Pilot Readiness

### Frontend & UX (Weeks 10–12)

- **W10–W11:** Connect `POST /api/v1/projects/{projectId}/generate`, `GET /api/v1/runs/{runId}`, reports, and signed artifact downloads end-to-end; refine Review mode overlays (WORK-006) and empty/error states.
- **W12:** Fix UX/accessibility (WCAG 2.1 AA) issues, enforce RBAC UI guards, and run Playwright E2E flows (Create → Design → Validate → Generate → Download).

### Backend & Generator (Weeks 10–12)

- **W10–W11:** Enforce server-side Blocker gating (THR-016) on `POST /generate`, verify `custom/` preservation across re-generation, and tune 500-node / <2s validation performance.
- **W12:** Execute integration/unit test suites, security/SAST/dependency checks, and bug fixes for pilot release.

### Platform & Security (Weeks 10–12)

- **W10–W11:** Configure staging/pilot deployment manifests, TLS/mTLS, secret-reference hygiene (Azure Key Vault / AWS Secrets Manager / HashiCorp Vault), and backup/RPO/RTO verification.
- **W12:** Conduct security review, load/soak testing on generation workers, and pilot release sign-off.

---

# Reconciled MVP vs. v1.1+ Scope Summary

## In MVP (Weeks 1–12)

- Template + Blank (US-002) + YAML Import (PROJ-003)
- Canvas + Palette + Schema Inspector + AgentSpec round-trip
- Continuous validation & readiness scoring
- Read-only Review mode (WORK-006)
- 7-stage generator-core generation, reports & artifact downloads
- Entra ID auth, RBAC, tenant RLS & audit logs

## Deferred to v1.1+

- Multi-user review approval workflows (`POST /reviews` state transitions)
- Versions visual/YAML diff viewer (WORK-005)
- Full standalone Define KPI/escalation builder (Epic 10)
- Git integration
- Real-time multiplayer collaboration
- Marketplace
- Natural-language AI architecture generation

---

# Frontend & UX Kickoff Checklist (Weeks 1–6)

## Kickoff Alignment Notes (Weeks 1–6)

- **Design Tokens First (UX + FE Pair):** Lock semantic CSS custom properties (`--bg-surface`, `--text-primary`, `--border-subtle`, plus accessible status and risk tokens) in Week 1 so neither light/dark readiness nor WCAG 2.1 AA contrast requires retrofitting later.
- **Layout vs. Spec (ADR-004):** Keep ReactFlow node coordinates, viewport state, and collapsed group state strictly in layout/canvas state—never mutating domain semantics (AgentSpec) on pan/zoom.
- **Continuous Validation on Canvas:** Reserve a persistent Readiness indicator/drawer spot in the Workspace shell and Canvas view from Week 4–5 so live findings (US-013) don't force tab switching.

## Week 1: Foundation & Tokens

- [ ] Scaffold React + TypeScript + Vite + Tailwind CSS + React Router project.
  - Set up path aliases, ESLint/formatting, and base folder tree (`app`, `layouts`, `features`, `pages`, `stores`, `services`, `types`).
- [ ] Install and configure shadcn/ui + Lucide React primitives.
  - Initialize Button, Input, Select, Card, Dialog, Tabs, Badge, and Toast components.
- [ ] Define semantic CSS custom properties and Tailwind theme tokens.
  - Map spacing, radii, shadows, Inter/JetBrains Mono fonts, semantic status colors, and risk palette; verify WCAG 2.1 AA contrast.
- [ ] Build Auth Layout, Main Layout, and Workspace Layout shells.
  - Implement 64px top header, 240px left sidebar, and responsive workspace container.

## Week 2: Shell, Routes & Roles

- [ ] Implement global sidebar navigation and top header controls.
  - Include logo, active project indicator, search trigger, and user menu.
- [ ] Configure public and protected application routes.
  - Wire `/login`, `/dashboard`, `/projects`, and `/projects/:projectId` with route guards.
- [ ] Add temporary mock role switcher (Viewer, Reviewer, Builder, Administrator, Registry Maintainer).
  - Verify read-only vs. editable UI states and navigation visibility before SSO integration.

## Week 3: Dashboard, Projects & Wizard

- [ ] Build Dashboard screen (DASH-001) with mock JSON data.
  - Include Quick Actions, Recent Projects, Recent Runs, and empty states for zero-data views.
- [ ] Build Projects List screen (PROJ-001) with search and filters.
  - Support filtering by profile/owner/status/risk and row actions (Open, Duplicate, Archive, Delete).
- [ ] Build Create Agent Wizard (PROJ-002) and Import Spec flow (PROJ-003).
  - Cover creation method, profile (Prototype, Standard, Regulated), architecture (Single Agent, Router, Orchestrator), and review step.

## Week 4: Workspace & State Stores

- [ ] Create Design Workspace tab shell and view routing.
  - Set up Canvas, Validation, YAML, Review (read-only), and Generate views plus Agent role/goal/constraint/escalation fields (US-009).
- [ ] Initialize Zustand client stores and React Query provider.
  - Separate UI/panel/selection/viewport state in Zustand from server/async state in React Query.
- [ ] Build centralized API client service wrapper.
  - Prohibit raw `fetch()` calls inside components; prepare typed service modules for mock-to-real swap.

## Week 5: ReactFlow Canvas & Nodes

- [ ] Integrate ReactFlow canvas with 280px Palette and 360px Inspector.
  - Add drag-and-drop node creation, selection state, zoom/pan controls, and keyboard focus support.
- [ ] Implement custom ReactFlow node components and status badges.
  - Build Agent, Router/Orchestrator, Model, Tool, Context, Memory, Guardrail, Approval, Eval, Observability, Delivery, Governance, and Runtime nodes with healthy/warning/error/locked states.
- [ ] Enforce edge connection rules and node deletion guards.
  - Block invalid connections with explanatory tooltips and prevent deletion of mandatory nodes (US-006, US-007).

## Week 6: AgentSpec Round-Trip & YAML

- [ ] Define TypeScript AgentSpec (`agentfoundry.io/v1`) and Layout types.
  - Keep specification fields and layout coordinates distinct so visual moves never corrupt spec semantics.
- [ ] Implement bidirectional Canvas to AgentSpec and Spec to Canvas serializers.
  - Verify round-trip fidelity across templates, added/removed nodes, and edited inspector properties.
- [ ] Build YAML view (WORK-004) with sync status indicator and error handling.
  - Display Canvas Synced vs. Out of Sync status and preserve last valid canvas state on parse/schema errors.

---

# API and Job Contract (Weeks 8–11)

Bridging the frontend Generation screens (GEN-001 Generate, GEN-002 Run Progress, GEN-003 Artifact Download), the backend REST/WebSocket API platform, and the 7-stage generator-core pipeline.

## 1. Canonical 7-Stage Pipeline & WebSocket Event Contract

All UI progress bars, backend `generation_runs` / `generation_stages` records, and generator-core workers use the exact same 7 lowercase stages:

```text
parse ──▶ resolve ──▶ validate ──▶ plan ──▶ generate ──▶ verify ──▶ package
```

### WebSocket Events (`/api/v1/ws`)

Clients subscribe by `projectId` or `runId` (authenticated via bearer token/session and scoped to the caller's `tenant_id`).

#### Stage Transition

```json
{
  "type": "generation.stage.changed",
  "timestamp": "2026-12-02T15:46:00Z",
  "tenantId": "ten_001",
  "projectId": "proj_001",
  "runId": "run_001",
  "stage": "generate",
  "stageStatus": "running",
  "progressPercent": 65
}
```

#### Run Completed

```json
{
  "type": "generation.completed",
  "timestamp": "2026-12-02T15:46:18Z",
  "tenantId": "ten_001",
  "projectId": "proj_001",
  "runId": "run_001",
  "status": "completed",
  "artifactIds": ["art_001", "art_002"]
}
```

#### Run Failed

```json
{
  "type": "generation.failed",
  "timestamp": "2026-12-02T15:46:05Z",
  "tenantId": "ten_001",
  "projectId": "proj_001",
  "runId": "run_001",
  "stage": "validate",
  "errorCode": "VALIDATION_FAILED",
  "message": "Readiness blockers prevent generation.",
  "blockers": ["SAF-001"]
}
```

## 2. REST API Contract (GEN-001 – GEN-003)

### Start Generation (GEN-001)

```http
POST /api/v1/projects/{projectId}/generate
```

**Request Body:**

```json
{
  "targetLanguage": "python",
  "framework": "langgraph",
  "targetEnvironment": "kubernetes",
  "specHash": "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  "allowWarnings": true
}
```

**Server-Side Gate (202 Accepted vs. 422 Unprocessable Entity):**

- Backend re-runs parse → resolve → validate server-side against authoritative registry metadata and readiness rules (THR-016)—never trusting client-submitted readiness scores.
- If any Blocker exists, return `422` with error code `VALIDATION_FAILED` and the blocker list without queuing a job.
- Otherwise persist `generation_runs` (`status: "queued"`), seed `generation_stages` rows for all 7 stages, enqueue the job in Redis, and return:

```json
{
  "runId": "run_001",
  "projectId": "proj_001",
  "specHash": "sha256:9f86d081...",
  "status": "queued",
  "currentStage": "parse",
  "createdAt": "2026-12-02T15:45:59Z"
}
```

### Poll / Hydrate Run State (GEN-002)

```http
GET /api/v1/runs/{runId}
```

Used on initial load/reconnect or polling fallback when WebSockets are unavailable:

```json
{
  "id": "run_001",
  "projectId": "proj_001",
  "specHash": "sha256:9f86d081...",
  "generatorVersion": "1.0.0",
  "targetLanguage": "python",
  "framework": "langgraph",
  "targetEnvironment": "kubernetes",
  "status": "running",
  "currentStage": "verify",
  "stages": [
    { "stage": "parse", "status": "completed", "startedAt": "...", "completedAt": "..." },
    { "stage": "resolve", "status": "completed", "startedAt": "...", "completedAt": "..." },
    { "stage": "validate", "status": "completed", "startedAt": "...", "completedAt": "..." },
    { "stage": "plan", "status": "completed", "startedAt": "...", "completedAt": "..." },
    { "stage": "generate", "status": "completed", "startedAt": "...", "completedAt": "..." },
    { "stage": "verify", "status": "running", "startedAt": "...", "completedAt": null },
    { "stage": "package", "status": "pending", "startedAt": null, "completedAt": null }
  ],
  "startedAt": "2026-12-02T15:45:59Z",
  "completedAt": null
}
```

### Reports & Artifact Downloads (GEN-003)

- **Get Run Reports:** `GET /api/v1/runs/{runId}/report` → returns structured validation (readiness score + findings), generation (manifest/file summary), and verification (lint/static/schema check results) payloads plus links to raw report files in Object Storage.
- **List Artifacts:** `GET /api/v1/runs/{runId}/artifacts` → returns artifact IDs, file names (`project.zip`, `reports-bundle.json`, `sbom-or-manifest.json`), byte sizes, content types, and SHA-256 checksums.
- **Download Artifact:** `GET /api/v1/artifacts/{artifactId}/download` → verifies `tenant_id` and RBAC (Viewer+ for read/download), writes an audit log entry (`ARTIFACT_DOWNLOADED`), and responds with `302 Found` to a short-lived signed Object Storage URL (e.g., 5-minute TTL).

## 3. Queue Job Payload & 7-Stage Pipeline Contract

### Redis Queue Job Envelope

```json
{
  "jobId": "job_001",
  "runId": "run_001",
  "tenantId": "ten_001",
  "projectId": "proj_001",
  "designId": "des_001",
  "specHash": "sha256:9f86d081...",
  "generatorVersion": "1.0.0",
  "targets": {
    "language": "python",
    "framework": "langgraph",
    "environment": "kubernetes"
  },
  "attempt": 1,
  "maxAttempts": 3
}
```

### Stage-by-Stage Pipeline Contract

| Stage | Input | Output / Side Effects | Failure Modes & Gate Behavior |
|-------|-------|-----------------------|-------------------------------|
| 1. parse | Raw `agent.yaml` / JSON spec + `specHash` | Normalized `ParsedSpec` AST (`agentfoundry.io/v1`), verified `specHash`, secret-pattern scan (THR-010) | Malformed YAML/JSON, schema violation, graph size overflow (THR-014), or literal secret detected → fail run (`PARSE_ERROR` / `SECRET_DETECTED`) |
| 2. resolve | `ParsedSpec` + Registry snapshot (modules, templates, rules, profiles) | `ResolvedGraph` with pinned module versions, expanded required dependencies, and checked conflicts/lifecycle | Missing module (`MODULE_NOT_FOUND`), retired module, unresolved conflict, or dependency cycle (THR-015) → fail run |
| 3. validate | `ResolvedGraph` + Readiness Rule catalog & profile policy | `ValidationReport` (score, category breakdown, blockers, warnings, infos) persisted to `validation_results` | Any Blocker rule triggered (SAF-*, required profile controls, etc.) → abort generation with `VALIDATION_FAILED` |
| 4. plan | `ResolvedGraph` + `ValidationReport` + target (language, framework, environment) | Deterministic `GenerationPlan` (file manifest, module template bindings, `custom/` merge/preserve list) | Unsupported target combination or plan conflict → fail run (`PLAN_ERROR`) |
| 5. generate | `GenerationPlan` + module templates in staging workspace | Rendered project tree (`src/`, `evals/`, `tests/`, `docs/`, `deployment/`, `observability/`, `agent.yaml`, `custom/` hooks) | Template render error or missing template asset → fail run (`GENERATION_FAILED`) |
| 6. verify | Generated project workspace + `GenerationPlan` | `VerificationReport` (syntax/AST parse check, required security/observability hooks check, forbidden pattern check) | Verification failure on generated code/config → fail run (`VERIFICATION_FAILED`) |
| 7. package | Verified workspace + `ValidationReport` + `VerificationReport` | Archive (`project.zip`) and JSON reports uploaded to Object Storage (`tenants/{tenantId}/runs/{runId}/...`), artifacts rows with SHA-256 checksums, `generation_runs.status = "completed"` | Storage upload/checksum error → retryable worker error up to `maxAttempts`, then mark failed |

## 4. Weeks 8–11 Execution Sequence

- **Week 8:** Backend locks `POST /generate`, `GET /runs/{runId}`, `GET /runs/{runId}/artifacts`, and `GET /artifacts/{artifactId}/download` schemas; Platform sets up Redis worker queue + WebSocket fan-out.
- **Week 9:** Backend implements parse, resolve, and validate (with readiness scoring & secret scan) and persists `generation_runs` + `generation_stages` rows.
- **Week 10:** Backend implements plan, generate, verify, and package with Object Storage upload + SHA-256 checksums; Frontend builds GEN-001, GEN-002, and GEN-003 against mock/staging payloads.
- **Week 11:** End-to-end integration of live generator-core execution, WebSocket stage streaming + polling fallback, server-side blocker enforcement (THR-016), and report/artifact downloads.

---

# Generated Project Layout and File-Preservation / Re-Generation Merge Rules

This builds directly on the `agentfoundry.io/v1` specification, the generator-core plan → generate → verify → package pipeline, and the `custom/` directory in the System Architecture.

## 1. Exact Generated Project Directory Layout

Every generated archive (`project.zip`) unpacks into a deterministic top-level project root (e.g., `<metadata.name>-v<metadata.version>/` or root-level files):

```text
<project-root>/
├── agent.yaml                    # Canonical normalized specification (agentfoundry.io/v1)
├── foundry.lock.json             # Generator version, resolved registry module versions, specHash, and file manifest
├── README.md                     # Generated runbook, setup instructions, environment variables, and architecture summary
├── .env.example                  # Required secret/config reference names only (no secret values)
├── pyproject.toml                # Python/LangGraph dependency manifest with pinned versions (or package.json for TS)
├── src/
│   ├── __init__.py
│   ├── main.py                   # Entrypoint wiring graph, guardrails, approvals, observability, and runtime limits
│   ├── config.py                 # Typed environment/secret-reference loader (Vault / Env / Key Vault)
│   ├── graph/
│   │   ├── __init__.py
│   │   ├── state.py              # Typed agent/workflow state schema
│   │   ├── topology.py           # Single-agent, router, or orchestrator graph assembly
│   │   └── approvals.py          # Human-in-the-loop gate hooks for write/irreversible actions
│   ├── tools/
│   │   ├── __init__.py
│   │   └── <module_id>.py        # Generated tool wrappers from registry modules (e.g., customer_lookup.py)
│   ├── guardrails/
│   │   ├── __init__.py
│   │   └── <guardrail_id>.py     # Input, output, and retrieval (prompt-injection / PII) guardrail bindings
│   ├── memory/
│   │   ├── __init__.py
│   │   └── stores.py             # Session, task, long-term, and retrieval source adapters
│   └── observability/
│       ├── __init__.py
│       └── telemetry.py          # Tracing, metrics, structured logging, kill-switch, and budget hooks
├── custom/                       # Developer-owned extension points (preserved across re-generation)
│   ├── __init__.py
│   ├── hooks.py                  # Pre/post node, tool, guardrail, and fallback lifecycle hook stubs
│   ├── tools/                    # Custom/org-specific tool implementations not overwritten by generator
│   └── policies/                 # Custom routing, redaction, or escalation helper functions
├── evals/
│   ├── runner.py                 # Evaluation harness wired to configured datasets and thresholds
│   └── datasets/                 # Seed or referenced evaluation scenario definitions
├── tests/
│   ├── test_graph_wiring.py      # Structural & policy unit tests
│   └── test_guardrails.py        # Guardrail & approval-gate verification tests
├── deployment/
│   ├── Dockerfile                # Container image definition with non-root user and healthcheck
│   └── k8s/                      # Target deployment manifests (when targetEnvironment = kubernetes)
│       ├── deployment.yaml
│       ├── service.yaml
│       └── configmap.yaml
└── reports/
    ├── validation-report.json    # Readiness score, category breakdown, blockers/warnings/infos
    ├── generation-report.json    # Stage timings, resolved module versions, and generated file list
    └── verification-report.json  # Static/AST/security/policy verification checks from stage 6 (`verify`)
```

## 2. File-Preservation & Re-Generation Policy

When a user generates a project again (e.g., after editing `agent.yaml`, updating a module version, or changing target parameters), the plan stage classifies every path into one of three ownership classes:

| Ownership Class | Paths Covered | Re-Generation Behavior |
|-----------------|---------------|------------------------|
| Managed (Overwrite) | `src/graph/**`, `src/tools/**`, `src/guardrails/**`, `src/memory/**`, `src/observability/**`, `src/main.py`, `src/config.py`, `deployment/**`, `reports/**`, `agent.yaml`, `foundry.lock.json` | Replaced deterministically from `agent.yaml` and resolved registry templates so generated code never drifts from the specification. |
| Protected User Code (`custom/`) | `custom/**` (and `evals/datasets/**` when user-curated) | Never overwritten or deleted during re-generation. New hook stubs or sample files are only created if the target file does not yet exist. |
| Scaffolded / Config | `README.md`, `.env.example`, `pyproject.toml`, `tests/**` | Overwritten if unmodified (matching checksum in `foundry.lock.json`), or preserved with a `.foundry.new` / conflict note in `generation-report.json` if locally edited. |

## 3. How `custom/` Hooks Work Across Re-Generations

- **Explicit Hook Points in Generated Code:** Generated modules in `src/` import well-known hook interfaces from `custom/hooks.py` (for example `before_tool_call`, `after_tool_call`, `on_guardrail_trigger`, `on_approval_required`, and `on_fallback`), passing typed context and returning modified state/metadata without altering core spec-driven topology.
- **Contract Stability:** `custom/hooks.py` defines stable function signatures and default pass-through implementations on initial generation. If a re-generation adds a new hook point, generator-core appends only missing function stubs at the end of `custom/hooks.py` rather than clobbering existing implementations.
- **Breakage Detection in `verify` Stage:** During pipeline stage 6 (`verify`), the generator imports/lints `custom/` against the newly generated `src/` contracts. If a developer renamed a hook or changed a return type in a way that breaks the generated graph wiring, `verify` records a Warning or Blocker (depending on profile/policy) in `verification-report.json` and surfaces it in the UI Run Report (GEN-003).
- **No Secrets in `custom/` or Generated Files:** Secret values are never embedded in `agent.yaml`, `custom/`, `.env.example`, or `reports/`; `src/config.py` reads environment variables or secret-manager references (Azure Key Vault, AWS Secrets Manager, HashiCorp Vault).

---

# Weeks 1–3 PostgreSQL DDL

## 1. Conventions & Session Context

- **Session Tenant Variable:** Every connection/transaction sets `app.tenant_id` (via `SET LOCAL app.tenant_id = '<uuid>';` in transaction-scoped middleware) so `current_setting('app.tenant_id', true)::uuid` evaluates safely without throwing on unset sessions.
- **Force RLS:** All tenant-scoped tables enable both `ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` so table owners/migration roles cannot accidentally bypass isolation unless explicitly granted a non-RLS bypass role for background maintenance.
- **Timestamps:** `TIMESTAMPTZ` is used across all audit and lifecycle columns.

## 2. Core Identity, Tenancy & Project Tables (Weeks 1–2)

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tenants (top-level isolation boundary)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Users (tenant-scoped profiles)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('viewer', 'builder', 'reviewer', 'administrator', 'registry_maintainer')),
    provider TEXT NOT NULL CHECK (provider IN ('entra_id')),
    external_subject TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, email)
);

-- Teams (ownership groups)
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, name)
);

CREATE TABLE team_members (
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('member', 'lead', 'admin')),
    PRIMARY KEY (team_id, user_id)
);

-- Projects (top-level business containers)
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    profile TEXT NOT NULL CHECK (profile IN ('prototype', 'standard', 'regulated')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'archived')),
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    owner_team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    readiness_score INTEGER CHECK (readiness_score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Working Design (1:1 with project; layout stored separately from specification)
CREATE TABLE designs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    project_id UUID NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
    current_version INTEGER NOT NULL DEFAULT 1 CHECK (current_version >= 1),
    specification JSONB NOT NULL DEFAULT '{}'::jsonb,
    layout JSONB NOT NULL DEFAULT '{"nodes":[],"edges":[],"viewport":{}}'::jsonb,
    spec_hash TEXT,
    readiness_score INTEGER CHECK (readiness_score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Immutable Design Versions
CREATE TABLE design_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL CHECK (version_number >= 1),
    specification JSONB NOT NULL,
    layout JSONB NOT NULL,
    spec_hash TEXT NOT NULL,
    registry_version TEXT NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (design_id, version_number)
);
```

## 3. Validation, Generation Runs, Governance & Audit Tables (Week 2)

```sql
CREATE TABLE validation_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    design_version_id UUID REFERENCES design_versions(id) ON DELETE SET NULL,
    spec_hash TEXT NOT NULL,
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    status TEXT NOT NULL CHECK (status IN ('passed', 'warning', 'blocked')),
    blockers INTEGER NOT NULL DEFAULT 0 CHECK (blockers >= 0),
    warnings INTEGER NOT NULL DEFAULT 0 CHECK (warnings >= 0),
    infos INTEGER NOT NULL DEFAULT 0 CHECK (infos >= 0),
    is_latest BOOLEAN NOT NULL DEFAULT TRUE,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    validated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE validation_findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    validation_id UUID NOT NULL REFERENCES validation_results(id) ON DELETE CASCADE,
    rule_id TEXT NOT NULL,
    category TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('blocker', 'warning', 'info')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    recommendation TEXT,
    node_id TEXT,
    spec_path TEXT
);

CREATE TABLE generation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    design_version_id UUID REFERENCES design_versions(id) ON DELETE SET NULL,
    spec_hash TEXT NOT NULL,
    generator_version TEXT NOT NULL,
    target_language TEXT NOT NULL DEFAULT 'python',
    framework TEXT NOT NULL DEFAULT 'langgraph',
    target_environment TEXT NOT NULL DEFAULT 'kubernetes',
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
    current_stage TEXT CHECK (current_stage IN ('parse', 'resolve', 'validate', 'plan', 'generate', 'verify', 'package')),
    error_code TEXT,
    error_message TEXT,
    started_by UUID REFERENCES users(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE generation_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    run_id UUID NOT NULL REFERENCES generation_runs(id) ON DELETE CASCADE,
    stage TEXT NOT NULL CHECK (stage IN ('parse', 'resolve', 'validate', 'plan', 'generate', 'verify', 'package')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'skipped')),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    UNIQUE (run_id, stage)
);

CREATE TABLE artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    run_id UUID NOT NULL REFERENCES generation_runs(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    content_type TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
    checksum_sha256 TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reviews tables are provisioned in MVP but their state-transition workflow is v1.1+.
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE review_approvers (
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    decision TEXT CHECK (decision IN ('approved', 'rejected', 'changes_requested')),
    comments TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (review_id, user_id)
);

CREATE TABLE governance (
    design_id UUID PRIMARY KEY REFERENCES designs(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    owner_team TEXT,
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    compliance JSONB NOT NULL DEFAULT '[]'::jsonb,
    approved BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## 4. Registry Catalog Tables with Composite Primary Key (Week 3)

`registry_modules` uses `(id, version)` as its composite primary key so multiple versions of a module can exist simultaneously (`1.0.0`, `2.1.0`) while tracking lifecycle (experimental → retired) and dependencies/conflicts.

```sql
CREATE TABLE registry_modules (
    id TEXT NOT NULL,
    version TEXT NOT NULL,
    category TEXT NOT NULL CHECK (
        category IN (
            'agent', 'model', 'tool', 'context', 'memory',
            'guardrail', 'approval', 'evaluation', 'observability',
            'delivery', 'governance', 'runtime'
        )
    ),
    lifecycle TEXT NOT NULL DEFAULT 'stable' CHECK (
        lifecycle IN ('experimental', 'preview', 'stable', 'deprecated', 'retired')
    ),
    risk_level TEXT NOT NULL DEFAULT 'low' CHECK (
        risk_level IN ('low', 'medium', 'high', 'critical')
    ),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    defaults JSONB NOT NULL DEFAULT '{}'::jsonb,
    capabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
    dependencies JSONB NOT NULL DEFAULT '{"required":[],"optional":[]}'::jsonb,
    conflicts JSONB NOT NULL DEFAULT '[]'::jsonb,
    generation JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (id, version)
);

CREATE TABLE registry_templates (
    id TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '1.0.0',
    name TEXT NOT NULL,
    profile TEXT NOT NULL CHECK (profile IN ('prototype', 'standard', 'regulated')),
    architecture TEXT NOT NULL CHECK (architecture IN ('single-agent', 'router', 'orchestrator')),
    template_spec JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (id, version)
);

CREATE TABLE registry_rules (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL CHECK (
        category IN ('safety', 'reliability', 'evaluation', 'observability', 'delivery', 'governance', 'runtime')
    ),
    severity TEXT NOT NULL CHECK (severity IN ('blocker', 'warning', 'info')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    recommendation TEXT,
    rule_spec JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

> `interface` is intentionally absent from `registry_modules.category`. The canonical taxonomy is the 12 categories above; `interface` is only available through an explicit schema-version extension.

## 5. Row-Level Security (ENABLE + FORCE) & Policies (Week 3)

```sql
DO $$
DECLARE
    tbl TEXT;
    tenant_tables TEXT[] := ARRAY[
        'users', 'teams', 'team_members', 'projects', 'designs',
        'design_versions', 'validation_results', 'validation_findings',
        'generation_runs', 'generation_stages', 'artifacts',
        'reviews', 'review_approvers', 'governance', 'audit_logs', 'notifications'
    ];
BEGIN
    FOREACH tbl IN ARRAY tenant_tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format(
            'DROP POLICY IF EXISTS %I_tenant_isolation ON %I;',
            tbl, tbl
        );
        EXECUTE format(
            'CREATE POLICY %I_tenant_isolation ON %I
             USING (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)
             WITH CHECK (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid);',
            tbl, tbl
        );
    END LOOP;
END $$;
```

## 6. Indexes (Week 3)

```sql
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_projects_tenant_owner ON projects(tenant_id, owner_id);
CREATE INDEX idx_projects_tenant_status ON projects(tenant_id, status);
CREATE INDEX idx_designs_tenant_project ON designs(tenant_id, project_id);
CREATE INDEX idx_versions_design ON design_versions(design_id, version_number DESC);
CREATE INDEX idx_validation_results_design_latest ON validation_results(design_id, is_latest, validated_at DESC);
CREATE INDEX idx_validation_findings_validation ON validation_findings(validation_id, severity);
CREATE INDEX idx_generation_runs_tenant_status ON generation_runs(tenant_id, status, created_at DESC);
CREATE INDEX idx_generation_runs_queue ON generation_runs(status, created_at ASC) WHERE status = 'queued';
CREATE INDEX idx_generation_stages_run ON generation_stages(run_id);
CREATE INDEX idx_artifacts_run ON artifacts(run_id);
CREATE INDEX idx_audit_tenant_entity ON audit_logs(tenant_id, entity_type, entity_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, read, created_at DESC);
CREATE INDEX idx_registry_modules_category_lifecycle ON registry_modules(category, lifecycle);
```
