Status: Draft v0.1 | Based on: `product.md` v0.2 and `user-stories.md` v0.2 | Owner: [TBD] | Last reviewed: 2026-12-04
Timing is in **weeks from project start (Week 0)**. No calendar dates yet because the launch date and team size are [TBD]. Estimates are planning placeholders; recalibrate them at the end of M1.

---

## 1. Summary

The plan has seven milestones (M0 to M6) leading to a gradual v1 launch, then a post-v1 plan that brings back what v1 deliberately cut. The ordering follows risk: contracts first, then the engine (hardest to change), then agents, then the editor and approvals, then hardening, then launch.

```
M0 Foundations → M1 Engine → M2 Agents ──────────────┐
                    └──────→ M3 Editor (parallel) ───┼→ M4 Approvals + Ops → M5 Hardening → M6 Launch
```

**Principles**
1. **Contracts before code.** The workflow spec and node interface are frozen enough to build against before the engine starts.
2. **Prove the riskiest thing first.** Durable execution with crash-resume is demonstrated in M1, not discovered in M5.
3. **Vertical slices.** Each milestone ends with something a person can run end to end.
4. **Safety is never the thing we cut.** If time runs short, P1 items go first (see section 8).
5. **Evals from the first agent.** Every agent story ships with golden cases in CI.

## 2. Assumptions

| Assumption | Value | Status |
|---|---|---|
| Team | 4 engineers (2 backend, 1 frontend, 1 full-stack), plus part-time design and security review | [TBD] |
| Durable execution | Temporal (ADR-001, accepted) | Decided |
| Tenancy at launch | Single-tenant, designed for multi-tenant | [TBD] |
| MVP use cases | Support automation and document processing | [TBD] |
| Model access | One internal LLM gateway; at least one primary and one fallback provider approved | [TBD] |
| Launch | Gradual rollout to a small set of users first | Suggested |

If the team is smaller, the schedule stretches roughly in proportion on the engine and editor tracks; the dependencies in section 5 do not change.

## 3. Now / Next / Later

| Horizon | Focus |
|---|---|
| **Now** (Weeks 0 to 2) | Close decisions, write the contracts, set up the repo and CI |
| **Next** (Weeks 2 to 18) | Engine, agents, editor, approvals and operations |
| **Later** (Weeks 18 to 26) | Hardening, launch, then the post-v1 roadmap (section 7) |

## 4. Milestones

Story IDs refer to `user-stories.md`; FR IDs to `product.md`.

### M0: Foundations (Weeks 0 to 2)

**Goal:** everyone builds against the same contracts.

| Deliverable | Notes |
|---|---|
| ADR-001: Temporal durable-execution engine | Accepted; unblocks M1 |
| Decisions closed: tenancy, MVP use cases, providers, sandbox approach (ADR) | See product.md section 17 |
| `workflow-spec.md`, `node-spec.md`, `execution-model.md`, `expression-language.md`, `data-model.md`, `api-spec.md` | The central contracts |
| Workflow spec schema with validation, YAML/JSON import and export | US-B7 (FR-7) |
| Immutable workflow versions in the data model | US-B6 (first part) |
| Repo, CI skeleton, linting, type checks, `.env.example`, walking skeleton deployed to staging | A push reaches staging automatically |
| Threat model and eval plan first drafts | `security-privacy-compliance-spec.md` §1 and `quality-eval-prompts-slo-cost-spec.md` §2; cheap now, costly to retrofit |

**Exit criteria**
- ADR-001 accepted.
- Sample workflows validate against the spec; invalid ones list every error.
- A trivial change goes from commit to staging through CI.

### M1: Engine (Weeks 2 to 7)

**Goal:** a workflow runs reliably from a trigger to a result, and survives crashes.

| Scope | Stories |
|---|---|
| Triggers: webhook (signed, deduplicated), manual, schedule | US-B8, US-S1 |
| Branching, parallel branches, merge, for-each, sub-workflows | US-B25, US-B9, US-B10, US-B11 |
| Wait, retries, timeouts, error handlers, idempotency | US-B26, US-B12, US-B27 |
| HTTP action node | US-B29 (HTTP part) |
| Expressions (runtime evaluation) | US-B3 (engine part) |
| Durable state, resume after crash, cancellation | US-S2, US-O1 |
| API, queue and workers; run status and logs | supports all of the above |

**Exit criteria**
- An example workflow (webhook, classify via a stubbed node, switch, HTTP call) runs end to end.
- **Crash-resume proven:** killing a worker mid-run resumes from the last completed node with no repeated side effects.
- Forged and replayed webhooks are rejected in tests.
- Gate G1 passes (section 6).

### M2: Agents (Weeks 7 to 12)

**Goal:** agent and sequential crew nodes run within enforced limits and are fully traceable.

| Scope | Stories |
|---|---|
| LLM call, classifier, extractor with structured output | US-B28 |
| Agent node with bounded tool loop; tools with permissions | US-B13, US-B14 |
| Sequential crew | US-B15 |
| Vector query node over an existing index | US-B16 |
| Fallback model and retries | US-B17 |
| Per-run agent state | US-B31 |
| Budgets and enforcement with bounded overshoot | US-D1, US-S3 |
| Tracing for every model and tool call | US-O3 (agent part) |
| Eval runner with golden cases in CI | US-B22 |
| Remaining action nodes: database, email, Slack | US-B29 |

**Exit criteria**
- Agent golden set meets the pass threshold (initial target 90%, [TBD] per use case).
- Step and cost limits are enforced; the overshoot test suite passes.
- Provider outage drill: the fallback model takes over and the trace shows it.
- Gate G2 passes.

### M3: Editor (Weeks 8 to 14, parallel with M2)

**Goal:** a new builder completes the first-workflow journey without help.

The frontend track starts around Week 8, once the spec is stable and the engine exposes run events; before that it builds against the spec with mock data.

| Scope | Stories |
|---|---|
| Canvas, palette, edges | US-B1 |
| Schema-driven inspector | US-B2 |
| Expression autocomplete | US-B3 (editor part) |
| Edge compatibility checks, shared validator | US-B4 |
| Single-node test with pinned data, dry-run for side effects | US-B5 |
| Version list in the UI | US-B6 |
| Live run view with streaming output | US-B21 |
| Guided first workflow | US-B24 |

**Exit criteria**
- 8 of 10 new builders finish the first-workflow journey in 30 minutes or less (usability test).
- Editor and backend validators agree on a shared corpus of valid and invalid workflows.
- Core screens meet WCAG 2.1 AA checks.

### M4: Approvals and operations (Weeks 14 to 18)

**Goal:** risky actions get a human decision, and operators can find and fix failures quickly.

| Scope | Stories |
|---|---|
| Approval node, expiry behavior, signed single-use links | US-B19, US-B20, US-A2 |
| Approvals inbox and decision audit | US-A1, US-A4 |
| Run history and node-by-node inspection | US-O2, US-O3 |
| Replay from a failed node (pinned to the original version) | US-O4 |
| Approver payload edits (P1) | US-A3 |
| Alerts (P1) | US-O5 |

**Exit criteria**
- The approval journey passes end to end, including expiry, replay of a used link, and an unverified external approver.
- An operator finds the root cause of a seeded failure in under 10 minutes (median over several tries).
- The support-automation use case runs end to end with a human approval.

### M5: Hardening (Weeks 18 to 23)

**Goal:** the system is safe to expose to real users and data.

| Scope | Stories |
|---|---|
| Credential vault integration, rotation, usage restrictions | US-D2 |
| Role-based access control, audit log | US-D3, US-D4 |
| Sandbox for code nodes and tools; code node | US-S4, US-B30 |
| Tenant isolation tests (if multi-tenant) | US-D5 |
| PII redaction rules (P1) | US-B18 |
| Concurrency limits (P1) | US-D6 |
| Dashboards (P1) | US-O6 |
| Failure-to-eval-case flow (P1) | US-B23 |
| Load and failure testing: provider outage, slow tools, queue backlog, malformed output | NFR targets |
| Threat-model fixes, dependency and container scanning, penetration test | security review |

**Exit criteria**
- Top risks in the threat model are mitigated and tested.
- No secrets appear in logs, traces or exports (automated scan).
- Load test meets the agreed throughput and latency targets.
- Gate G3 passes.

### M6: Launch (Weeks 23 to 26)

**Goal:** a controlled release with a rehearsed way back.

| Scope | Notes |
|---|---|
| Runbook, on-call rotation, severity levels, post-incident template | Operations docs to be created in M6 |
| Feature flags and gradual rollout (small cohort, then wider) | |
| Rollback rehearsal and backup restore test | Deployment and disaster-recovery docs to be created in M6 |
| Dashboards and alerts live; SLOs monitored | |
| User docs: getting started, user guide, agent-building guide | |

**Exit criteria**
- Rollback rehearsed in staging and in production.
- Alerts fire correctly in a drill.
- First cohort runs real workflows for two weeks within the success metrics (section 9).

## 5. Dependencies and critical path

```
ADR-001 → spec contracts (M0) → engine (M1) → agents (M2) ┐
                                    │                      ├→ approvals + ops (M4) → hardening (M5) → launch (M6)
                                    └→ editor (M3) ────────┘
```

| Dependency | Why it matters |
|---|---|
| ADR-001 before any engine work | The engine choice shapes state, retries, timers and suspend/resume |
| Spec and node interface before editor work | The editor's forms and validators are generated from schemas |
| Crash-resume (M1) before approvals (M4) | Approvals rely on a run that can pause for days and survive restarts |
| Budget enforcement (M2) before real agent traffic | Cost caps must exist before agents run on real data |
| Sandbox (M5) before enabling code nodes for users | Code execution is not exposed without isolation |
| Credentials vault before real integrations | Early milestones use test credentials only |

**Critical path:** ADR-001, spec contracts, engine, agents, approvals, hardening, launch. The editor (M3) has some slack but is needed by M4's usability exit criteria.

## 6. Decision gates

| Gate | When | Decision | Evidence |
|---|---|---|---|
| **G0** | End of M0 | Start the engine build | ADR-001 accepted, tenancy and MVP use cases decided |
| **G1** | End of M1 | Keep the chosen durable engine, or switch | Crash-resume demo; scheduling overhead under 200 ms; team comfort with the engine |
| **G2** | End of M2 | Continue to approvals, or fix agent quality first | Eval pass rate, cost per run, overshoot tests |
| **G3** | End of M5 | Allow a real-user launch | Security review, load and failure drills, no open critical findings |
| **G4** | Mid-M6 | Widen the rollout | Cohort success metrics met for two weeks |

## 7. After v1

| Release | Theme | Candidate scope | Trigger to start |
|---|---|---|---|
| **v1.1** (about 4 to 6 weeks after launch) | Close the P1 gaps and early feedback | Version diff and rollback (FR-8); any P1 items cut from v1; usability fixes; more integrations from real demand | Launch stable; feedback collected |
| **v1.2** | Richer agents | Hierarchical crews; parallel crew process | Builders ask for delegation patterns and evals show reliable sequential crews |
| **v1.3** | Knowledge | Built-in RAG ingestion and indexing; long-term agent memory | Several workflows depend on external index pipelines |
| **v2** | Scale and collaboration | Template library; event/queue triggers; SSO/SAML; collaborative editing; dev-to-prod promotion in the UI; scheduled production evals and drift alerts; more integrations | Adoption beyond the first teams |

Order within a release is decided by usage data: which workflows exist, where runs fail, and what builders ask for.

## 8. Scope flexibility

If the schedule slips, cut in this order. Safety and correctness items are never on the list.

| Order | Candidate to defer | Effect |
|---|---|---|
| 1 | Alerts and dashboards (US-O5, US-O6), keeping basic run history | Operators check manually at first |
| 2 | Approver payload edits (US-A3), failure-to-eval flow (US-B23) | Slower improvement loop |
| 3 | PII redaction rules (US-B18) if no regulated data is in scope | Needs a data review first |
| 4 | Concurrency limits (US-D6) for a single-tenant launch | Rely on worker pool limits |
| 5 | Email and Slack action nodes beyond what the MVP use cases need | Smaller integration set |
| 6 | Version diff and rollback (FR-8) | Already P1 |

**Never cut:** durable state, idempotency, budget enforcement, approval security, credential handling, sandboxing, tenant isolation (if multi-tenant), the audit log, webhook verification.

## 9. Checkpoints against success metrics

| Metric (product.md section 12) | First checked | Target at launch |
|---|---|---|
| Time to first working workflow | M3 usability test | 30 minutes or less |
| Run success rate | M1 onwards in staging | Above 98% |
| Agent task success | M2 eval runs, then every change | At least 90% [TBD per use case] |
| Cost predictability | M2 overshoot tests | Zero runs over budget by more than one bounded call |
| Recovery | M1 drills | Above 90% of failed runs resumed or replayed |
| Debuggability | M4 | Median root-cause time under 10 minutes |
| Approval latency | M4 onwards | Tracked; target [TBD] |

## 10. Schedule risks

| Risk | Milestones affected | Mitigation |
|---|---|---|
| Remaining M0 decisions (tenancy, MVP use cases, providers) slip | M0, then everything | Timebox each decision; run a one-week spike on the leading option |
| Chosen durable engine fits worse than expected | M1 | Gate G1; keep the node interface independent of the engine |
| Editor work starts before the spec settles | M3 | Start with mock data; freeze the node schema format early |
| Agent quality below target | M2 | Gate G2; adjust prompts and tools, tighten scope, keep evals honest |
| Security findings late in M5 | M5, M6 | Threat model from M0; security review at the end of M2 and M4, not only M5 |
| Approvals depend on a late identity or notification choice | M4 | Decide the notification channels and identity model by the end of M2 |
| Team smaller than assumed | All | Cut per section 8; extend M3 and M5 first |
| Scope creep from hierarchical crews or RAG requests | All | Point to section 7 and the v1 non-goals |

## 11. Open items

1. Assign an owner and a start date, so Week 0 becomes a calendar date.
2. Confirm team size; the schedule above assumes four engineers.
3. Confirm the remaining M0 decisions (tenancy, MVP use cases, providers); ADR-001 is accepted.
4. Decide the launch cohort and rollout plan for M6.
5. Agree who performs the security review and when.
6. Recalibrate every estimate at the end of M1, when real velocity is known.