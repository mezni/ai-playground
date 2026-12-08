# Test and Verification Plan

**Version:** 1.0.0  
**Status:** Pre-build / MVP verification baseline

This plan establishes concrete test suites, pass/fail thresholds, and verification gates across the critical path before and during the 12-week MVP build.

---

## 1. Test Pyramid & Tooling Matrix

| Layer | Tools | Primary Scope | Gate Timing |
|-------|-------|---------------|-------------|
| Unit & Schema Tests | Vitest, pytest | AgentSpec (`agentfoundry.io/v1`) parsing/serialization, readiness scoring math, secret-pattern rules (THR-010), graph cycle checks (THR-015) | Every PR / commit |
| API & Integration Tests | pytest / HTTP client + Docker Compose (PostgreSQL, Redis, MinIO) | REST routes (`/api/v1/*`), 422 blocker gating (THR-016), PUT vs. PATCH design persistence, 7-stage generator-core runs, signed artifact redirects | Every PR + nightly |
| Database & Isolation Tests | pytest / SQL test runner against PostgreSQL | `tenant_id` enforcement, `FORCE ROW LEVEL SECURITY` cross-tenant leak checks (THR-012), composite `(id, version)` module lookups, index/query plans | Every schema migration & PR |
| Component & E2E Tests | React Testing Library, Playwright | Canvas palette/inspector/connection rules, YAML sync conflict handling (WORK-004), full Create → Design → Validate → Generate → Download journey | Pre-merge / staging & Week 12 release gate |
| Performance & Load Tests | Playwright timing + load runner (k6 or locust) | 500+ node graph rendering/interaction, <2s validation latency, concurrent generation queue throughput (THR-013) | Weekly from Week 6+ & pre-pilot |

---

## 2. AgentSpec (`agentfoundry.io/v1`) Round-Trip & Sync Tests

Round-trip fidelity (FR-007, US-019) and layout separation (ADR-004) are critical-path invariants.

- **Canonical Round-Trip (Canvas → Spec → Canvas):**
  - Load reference specs for prototype, standard, and regulated across single-agent, router, and orchestrator topologies.
  - Serialize canvas state to AgentSpec, deserialize back to canvas + layout, and assert structural equality of semantic fields and deterministic `specHash` values.
- **Layout Independence (ADR-004):**
  - Drag nodes, pan/zoom the viewport, or collapse canvas groups, then assert that specification and `specHash` remain unchanged while layout updates cleanly via `PATCH /projects/{projectId}/design`.
- **Tool-to-Approval Linkage (SAF-001):**
  - Verify that a tool marked `permission: irreversible` without a valid `approvalRef` (or with `approvals.enabled: false`) triggers a Blocker finding, while a properly linked rule passes.
- **Malformed & Out-of-Sync YAML Handling (WORK-004):**
  - Test syntax errors, unknown registry module IDs, and literal secret strings (`apiKeyRef` containing raw keys): confirm the UI flags Out of Sync, preserves the last valid canvas state, and blocks Generate.

---

## 3. PostgreSQL RLS & Multi-Tenant Isolation Tests

Every tenant-scoped table (`users`, `teams`, `team_members`, `projects`, `designs`, `design_versions`, `validation_results`, `validation_findings`, `generation_runs`, `generation_stages`, `artifacts`, `reviews`, `review_approvers`, `governance`, `audit_logs`, `notifications`) must pass negative isolation tests:

- **Cross-Tenant Read/Write Rejection (THR-008, THR-012):**
  - Seed Tenant A and Tenant B records. Execute queries and API calls with `SET LOCAL app.tenant_id = '<tenant_a_uuid>'` and assert zero rows returned or updated for Tenant B entities (`projects`, `designs`, `generation_runs`, `artifacts`, `audit_logs`).
- **Unset or Null Tenant Session Guard:**
  - Run queries when `app.tenant_id` is unset or empty and assert no tenant rows leak.
- **Force RLS on Table Owner / Connection Pool Reuse:**
  - Verify `FORCE ROW LEVEL SECURITY` prevents accidental bypass and confirm connection pooling resets `app.tenant_id` across transactions so pooled connections never bleed tenant context.
- **Registry Versioning & Lifecycle:**
  - Verify `registry_modules` supports `(id, version)` coexistence (e.g., `1.0.0` and `2.0.0`) and flags retired modules during resolve.

---

## 4. Playwright End-to-End (E2E) Flows

Automate these core journeys against mocked/stubbed APIs in early UI sprints and against the full stack from Week 10–11 onward:

- **Create & Initialize Project (PROJ-001–PROJ-003):**
  - Log in, open the Create Agent Wizard, select standard profile and router pattern (or import valid `agent.yaml`), submit, and verify redirect to `/projects/:projectId` with working design loaded.
- **Visual Design, Inspector & Continuous Readiness (WORK-002 / WORK-003):**
  - Drag a module from the palette onto the ReactFlow canvas, configure properties in the inspector, verify edge connection rules/mandatory-node guards, and confirm live readiness score and findings update.
- **Server-Side Blocker Gate (THR-016):**
  - Attempt `POST /api/v1/projects/{projectId}/generate` on a specification containing a Blocker (e.g., unapproved irreversible tool) and assert `422 VALIDATION_FAILED` with no queued generation run.
- **7-Stage Generation, Reports & Artifact Download (GEN-001–GEN-003):**
  - Trigger generation on a valid design, observe stage progression across `parse`, `resolve`, `validate`, `plan`, `generate`, `verify`, and `package`, open the Run Report (validation, generation, verification), and verify the artifact download endpoint issues an authorized redirect and records an audit event.
- **Re-Generation & `custom/` Hook Preservation:**
  - Modify a file under `custom/` in a generated project workspace, re-run generation after a spec tweak, and verify `custom/` edits remain intact while managed `src/` files update.

---

## 5. Performance & Scale Targets

| Metric | Target | Verification Method |
|--------|--------|---------------------|
| Time to first design | Less than 5 minutes | Timed E2E / usability walkthrough from login to first valid design |
| Canvas responsiveness | Less than 100 ms interaction feedback | Playwright / browser performance trace on a 500+ node graph |
| Validation latency | Less than 2 seconds | API/engine benchmark (`POST /validate`) on representative 500+ node specs |
| Generation success rate | Greater than 80% across valid test runs | Batch E2E / worker test suite across prototype, standard, and regulated templates |
| Queue burst & rate limits (THR-013) | Controlled queueing with 429 on quota breach | Load test simulating concurrent generation requests without worker crash |
