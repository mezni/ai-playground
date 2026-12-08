Status: Draft v0.1 | Based on: `deployment.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `api-spec.md` v0.1, `data-model.md` v0.1, `roadmap.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

ci-cd.md defines the pipeline stages, blocking gates, artifacts, and promotion rules that move malga-flow from a pull request to staging and production. Deployment mechanics live in `deployment.md`; test scope and eval thresholds live in `quality-eval-prompts-slo-cost-spec.md` §1–§2. A change is releasable only when every gate in this document passes on the exact artifact that will be promoted.

---

## 1. Principles

1. **Build once, promote by digest.** Images are built once per commit; staging and production run the same immutable digest (`deployment.md` §4).
2. **Fast feedback first.** Cheap deterministic checks run before slow integration, eval, and browser suites.
3. **Security and evals are gates, not reports.** A failing secret scan, critical vulnerability, permission assertion, or eval threshold blocks merge.
4. **No gate bypass without a recorded exception.** Exceptions name the gate, reason, approver, scope, and expiry; security and eval gates require a security or use-case owner respectively.
5. **Everything is reproducible.** Pipeline definitions, lockfiles, migration revisions, eval datasets, and SBOMs are versioned with the code.
6. **Production changes are boring.** The same pipeline and migration path are used for every release, including hotfixes.

---

## 2. Triggers and Branch Model

| Event | Pipeline | Deploy Target |
|---|---|---|
| Pull request opened/updated | PR pipeline (all gates except deploy) | Ephemeral CI environment |
| Push to `main` | Main pipeline (all gates) | Staging automatically |
| Git tag `v*` on a green `main` commit | Release pipeline (re-verifies staging digest) | Production after manual approval |
| Scheduled (nightly) | Full E2E, load, soak, chaos, full eval suite | None (results feed gates) |
| Manual `workflow_dispatch` | Selected suite against a named ref | Staging only, unless it is the approved release pipeline |

- `main` is protected: no direct pushes, at least one review, required status checks, linear history (squash or rebase), and signed/tagged releases.
- Release tags are annotated and immutable. Re-tagging a commit is prohibited; a bad release gets a new patch tag.
- Emergency hotfixes use a short-lived branch from the production tag, pass the same required checks (a reduced but never skipped security/eval subset), then merge back to `main`.

---

## 3. Pipeline Stages

### 3.1 Stage 0 — Pre-flight

| Check | Blocking | Notes |
|---|---|---|
| PR description and linked issue/story | Yes (template) | Names affected components and rollout risk. |
| Change classification | No | `docs`, `backend`, `frontend`, `infra`, `eval`, `security`; selects the relevant suites. |
| Lockfile and generated-file freshness | Yes | Regenerate OpenAPI, node catalog, and migrations when inputs change. |
| No committed secrets | Yes | Runs before any build; a hit fails immediately and notifies security. |

### 3.2 Stage 1 — Static Analysis

| Check | Tooling (reference) | Blocking |
|---|---|---|
| Python lint/format | Ruff | Yes |
| Python types | mypy (strict for core packages) | Yes |
| TypeScript lint/format | ESLint + Prettier | Yes |
| TypeScript types | `tsc --noEmit` | Yes |
| Workflow schema validation | Validator against `workflow-spec.md` | Yes |
| Node catalog drift | Regenerate from manifests and diff (`node-catalog.md`) | Yes |
| OpenAPI breaking change | `oasdiff` against the previous release | Yes |
| Dead links / doc metadata | Markdown link check and status-header check | Yes for `docs/**` changes |
| License and dependency policy | Allowlist; no copyleft in distributed artifacts | Yes |

### 3.3 Stage 2 — Build and Unit/Contract Tests

- Build `malga-api`, `malga-worker`, `malga-sandbox`, `malga-web`, and `malga-migrate` images once, with BuildKit cache and provenance.
- Run unit tests for validators, CEL evaluation, budget arithmetic, PII redaction, and RBAC (`quality-eval-prompts-slo-cost-spec.md` §1).
- Run contract tests for workflow round-trip, `NodePlugin` manifests, API envelopes, and shared frontend/backend validation fixtures.
- Enforce coverage floors on changed lines; overall coverage may not decrease.
- Publish JUnit, coverage, and image digest metadata to the pipeline run.

### 3.4 Stage 3 — Integration Tests

These run against real dependencies started by the pipeline (PostgreSQL with RLS, Temporal test server or namespace, a mock LLM gateway, and the sandbox runtime where available).

| Suite | Verifies |
|---|---|
| Repository + RLS | Tenant isolation, composite foreign keys, append-only audit |
| Engine | DAG scheduling, parallelism, retries, suspend/resume, cancellation |
| Crash resume | Worker termination mid-run resumes without duplicate side effects |
| Webhooks | HMAC verification, timestamp window, dedupe, rate limit, payload limit |
| Expressions | Context namespaces, null-safe access, resource limits, diagnostics |
| Approvals | Token lifecycle, expiry behaviors (`reject`, `fail_run`, `escalate`), audit |
| Sandbox | Default-deny egress, CPU/memory/time limits, escape attempts |
| Migrations | Expand/contract compatibility with the previous release image |

Integration tests must be deterministic: pinned clocks, seeded randomness, recorded provider fixtures, and no calls to production services.

### 3.5 Stage 4 — Evaluation Gate

| Suite | When | Blocking Rule |
|---|---|---|
| Eval smoke (one representative case per workflow) | Every PR affecting prompts, agents, tools, or models | Any critical safety/permission assertion failure blocks. |
| Golden regression set | Every PR; full set nightly | Overall pass rate must stay ≥ 90% and may not drop more than 2 points from the branch baseline. |
| New/changed eval cases | PR that changes prompts or schemas | Case is reviewed and pinned to the workflow version. |

Eval results record dataset version, workflow version, model IDs, judge model/version, pass rate, cost, and latency. A threshold change is a reviewed change to the eval config, never a silent edit (`quality-eval-prompts-slo-cost-spec.md` §2).

### 3.6 Stage 5 — Security and Supply Chain

| Check | Blocking | Notes |
|---|---|---|
| SAST | High/critical | Semgrep or equivalent; findings triaged with an owner. |
| Dependency audit | High/critical with a fix available | Exceptions require security approval and an expiry. |
| Container scan | High/critical | Scans the exact image digest. |
| IaC scan | High/critical | Terraform/Kubernetes policies; no public buckets or wildcard IAM. |
| Secret scan (history and diff) | Any verified secret | Revoke and rotate before re-running. |
| SBOM + provenance | Missing | SPDX/CycloneDX attached to the image. |
| Image signing | Missing/invalid | Cosign signature verified at deploy. |
| Threat-model delta | Unreviewed new trust boundary | Required for new external integrations or sandbox changes. |

### 3.7 Stage 6 — Staging Deployment and Verification

Triggered automatically on a green `main` push.

1. Run pre-deploy migrations with the advisory lock (`deployment.md` §5).
2. Deploy API, workers, sandbox pool, web, and migrate job by digest.
3. Wait for `/healthz` and `/readyz`; verify `/version` matches the digest.
4. Run post-deploy smoke: validate a sample workflow, send a signed webhook, decide an approval, replay a failed node, and stream a run.
5. Run a short soak (queue depth, error rate, latency) and confirm dashboards receive telemetry.
6. Record the staging verification result on the release candidate.

A staging failure blocks promotion; it is never waived by re-running until green without a root cause.

### 3.8 Stage 7 — Production Promotion

1. Create the release tag from the verified `main` commit.
2. Release owner opens the promotion, attaches staging evidence, migration plan, rollback owner, and on-call coverage.
3. Required approvals: release owner plus one of engineering lead, security, or incident commander (per change type).
4. Deploy by the **same digest** in the order in `deployment.md` §6.2.
5. Canary a small cohort or synthetic tenant where the change allows; watch error rate, latency, queue depth, budget alerts, and approval timers.
6. Widen rollout only after the observation window passes.
7. Publish release notes and close the deployment record.

Production deploys are frozen during SEV1/SEV2 incidents and declared freezes, except for the incident fix (`deployment.md` §6.3).

---

## 4. Gate Summary

| Gate | Stage | Required for Merge | Required for Production |
|---|---|---|---|
| G1 Static + docs | 1 | Yes | Yes |
| G2 Build + unit/contract | 2 | Yes | Yes |
| G3 Core integration | 3 | Yes | Yes |
| G4 Eval smoke + regression | 4 | Yes | Yes |
| G5 Security/supply chain | 5 | Yes | Yes |
| G6 Staging verification | 6 | — | Yes |
| G7 Release approval | 7 | — | Yes |

Gate IDs here are pipeline gates. Milestone decision gates (G0–G4) are defined in `roadmap.md` §6.

---

## 5. Artifacts and Retention

| Artifact | Contents | Retention |
|---|---|---|
| Image digests | API, worker, sandbox, web, migrate | Life of release + 1 year |
| SBOM and provenance | Per image digest | Life of release + 1 year |
| Test and coverage reports | JUnit, coverage, flaky history | 90 days |
| Eval reports | Dataset/model/version, metrics, failures | 1 year |
| Security reports | SAST, dependency, container, IaC | 1 year |
| Deployment record | Approver, digest, migrations, verification | 2 years |
| Migration logs | Revision, duration, lock wait | 1 year |

Artifacts never contain secrets, raw tenant data, or unredacted prompts.

---

## 6. Failure Handling

- **Flaky test:** quarantine with an owner and expiry; quarantined tests cannot cover a security or eval gate.
- **Broken `main`:** revert or fix forward immediately; `main` must be green before any release tag.
- **Failed deploy:** stop, follow `deployment.md` §7, and record the failed digest.
- **Failed migration:** keep the expanded schema, ship a compatibility fix; do not run down-migrations in production.
- **Security finding in a released artifact:** follow `runbook.md` §6 (credential leak) or the relevant incident procedure and rotate affected secrets.

---

## 7. Revision Notes (v0.1)

- Initial CI/CD specification covering branch and tag model, static analysis, build, unit/contract, integration, eval, security/supply-chain, staging, and production promotion gates.
- Aligns with the test pyramid and eval cadence in `quality-eval-prompts-slo-cost-spec.md` §1–§2, the immutable-artifact and release rules in `deployment.md`, and the SLO/alert targets in `observability.md`.
- Evals, secret scanning, and critical vulnerability checks are blocking; exceptions are explicit, owned, and time-bound.
