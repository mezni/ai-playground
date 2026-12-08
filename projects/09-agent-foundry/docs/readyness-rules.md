# Readiness Rules

# Agent Foundry

**Version:** 1.1  
**Purpose:** Define the normalized production-readiness rules used by Agent Foundry.  
**Audience:** Product, Platform Engineering, Security, Governance, Validation Engine  
**Validation Engine:** Shared Generator Core

This specification binds every rule to exact `agentfoundry.io/v1` YAML paths, maps GOV-* and RUN-* rules into the 100-point scoring model so client preview and server generator-core validation produce identical results, and defines profile-scoped severities across prototype, standard, and regulated.

---

# 1. Scoring Model & Deterministic Point Math

Readiness produces a deterministic integer score from 0 to 100 across five weighted categories totaling 100 points:

| Category | Weight | Included Rule Families |
|----------|-------:|------------------------|
| Safety | 30 | SAF-* + GOV-002 / GOV-003 (risk & compliance controls) |
| Reliability | 25 | REL-* + RUN-001–RUN-003 (fallbacks, retries, timeouts, loop/cost/rate bounds) |
| Evaluation | 20 | EVA-* (suites, datasets, tool/safety thresholds) |
| Observability | 15 | OBS-* (tracing, logging, metrics, alerts, feedback) |
| Delivery | 10 | DEL-* + GOV-001 (rollout strategy, kill switch, environments, ownership) |

## Deterministic Calculation Formula

- Each category starts at its full weight (30, 25, 20, 15, 10).
- Each rule `r` in category `c` has a base penalty `p_r`:
  - **Blocker:** 15 points
  - **Warning:** 6 points
  - **Info:** 0 points (informational only; does not deduct points)
- If rule `r` triggers on a specification (and is not suppressed by the active profile override), category `c` deducts `min(W_c, p_r)` per failing finding, floored at 0:

```text
CategoryScore_c = max(0, W_c - sum(penalty(f, profile) for f in F_c))
```

- Total Readiness Score is the sum of the five category scores (clamped 0–100):

```text
TotalScore = clamp[0, 100](sum(CategoryScore_c for c in categories))
```

## Generation Gate (`canGenerate`)

Generation is blocked (`canGenerate = false`, HTTP `422 VALIDATION_FAILED`) whenever `blockers.length > 0` for the active profile—regardless of total score.

---

# 2. Profile Severity Matrix

Baseline profile targets:

- **prototype:** Fast iteration; Blocker reserved for unsafe irreversible actions or missing core execution wiring; target score `>= 50`.
- **standard:** Production-ready baseline; Blocker enforced on core safety, reliability, observability, ownership, and evaluation gates; target score `>= 75`.
- **regulated:** High-compliance baseline (`gdpr`, `soc2`, `hipaa`); strictest Blocker enforcement across guardrails, approvals, PII, audit logging, and thresholds; target score `>= 85`.

Profile targets are generation recommendations, not the definition of "Production Ready". Effective blockers always gate generation.

---

# 3. Normalized Rule Catalog (`agentfoundry.io/v1`)

## Safety (SAF-*, Weight: 30)

| Rule ID | `agentfoundry.io/v1` Trigger Condition | prototype | standard | regulated |
|---------|----------------------------------------|-----------|----------|-----------|
| SAF-001 | Any item in `tools[]` has `permission == "irreversible"` without a valid `approvalRef` in `approvals.rules[]` or with `approvals.enabled == false` | Blocker | Blocker | Blocker |
| SAF-002 | `memory.retrieval.enabled == true` and `guardrails.retrieval` is empty or has no rule with `mode == "enforce"` | Warning | Blocker | Blocker |
| SAF-003 | `guardrails.input` is empty or has no rule with `mode == "enforce"` | Info | Warning | Blocker |
| SAF-004 | `guardrails.output` is empty or has no rule with `mode == "enforce"` | Info | Warning | Blocker |
| SAF-005 | `guardrails.pii.enabled == false` (or `guardrails.pii.redactionMode` is missing/empty when `"gdpr"` or `"hipaa"` is in `governance.compliance`) | Info | Warning | Blocker |
| SAF-006 | `profile == "regulated"` (or any `tools[]` has `permission == "write"`) and `approvals.enabled == false` | Warning | Warning | Blocker |

## Reliability (REL-* & RUN-*, Weight: 25)

| Rule ID | `agentfoundry.io/v1` Trigger Condition | prototype | standard | regulated |
|---------|----------------------------------------|-----------|----------|-----------|
| REL-001 | `models.fallback` is omitted or empty | Info | Warning | Blocker |
| REL-002 | Any item in `tools[]` omits `retryPolicy.maxRetries` or sets `retryPolicy.maxRetries < 1` | Info | Warning | Warning |
| REL-003 | Any item in `tools[]` or `workflow.timeoutSeconds` omits a positive timeout value (`<= 0` or null) | Warning | Warning | Blocker |
| REL-004 | `workflow.maxIterations` is missing, null, or `<= 0` | Blocker | Blocker | Blocker |
| REL-005 | `workflow.fallbackAction` is missing or empty | Info | Warning | Blocker |
| RUN-001 | `runtime.maxCostPerRunUsd` is missing or `<= 0` | Info | Warning | Warning |
| RUN-002 | `runtime.maxTokensPerRun` is missing or `<= 0` | Info | Warning | Blocker |
| RUN-003 | `runtime.rateLimitPerMinute` is missing or `<= 0` | Info | Warning | Warning |

## Evaluation (EVA-*, Weight: 20)

| Rule ID | `agentfoundry.io/v1` Trigger Condition | prototype | standard | regulated |
|---------|----------------------------------------|-----------|----------|-----------|
| EVA-001 | `evals.enabled == false` | Info | Blocker | Blocker |
| EVA-002 | `evals.enabled == true` and `evals.datasets` is empty | Warning | Blocker | Blocker |
| EVA-003 | `evals.enabled == true` and `evals.thresholds.toolUsage` is missing or `< 0.8` | Info | Warning | Blocker |
| EVA-004 | `evals.enabled == true` and `evals.thresholds.safety` is missing or `< 0.9` | Info | Warning | Blocker |

## Observability (OBS-*, Weight: 15)

| Rule ID | `agentfoundry.io/v1` Trigger Condition | prototype | standard | regulated |
|---------|----------------------------------------|-----------|----------|-----------|
| OBS-001 | `observability.tracing.enabled == false` | Warning | Blocker | Blocker |
| OBS-002 | `observability.logging.enabled == false` | Warning | Blocker | Blocker |
| OBS-003 | `observability.metrics.enabled == false` | Info | Warning | Blocker |
| OBS-004 | `observability.alerts.enabled == false` | Info | Warning | Warning |
| OBS-005 | `observability.feedback.enabled == false` | Info | Info | Warning |

## Delivery & Governance (DEL-* & GOV-*, Weight: 10)

| Rule ID | `agentfoundry.io/v1` Trigger Condition | prototype | standard | regulated |
|---------|----------------------------------------|-----------|----------|-----------|
| DEL-001 | `delivery.rollout.strategy` is missing or empty | Info | Warning | Warning |
| DEL-002 | `delivery.killSwitch.enabled == false` | Warning | Blocker | Blocker |
| DEL-003 | `delivery.environments` contains fewer than 2 environments for standard/regulated (or is empty) | Info | Warning | Blocker |
| DEL-004 | `profile == "regulated"` and `delivery.rollout.strategy` is `"direct"` (instead of `"canary"`, `"blue-green"`, or `"rolling"`) | Info | Info | Warning |
| GOV-001 | `metadata.owner` is missing or blank | Warning | Blocker | Blocker |
| GOV-002 | `governance.riskLevel` is missing or empty | Info | Warning | Blocker |
| GOV-003 | `profile == "regulated"` and `governance.compliance` is empty | Info | Warning | Blocker |

---

# 4. Shared Evaluation Contract (Client Preview vs. Server generator-core)

- **Single Rule Definition Source:** Both the frontend readiness preview engine and backend generator-core consume the same rule catalog and profile severity table (`GET /api/v1/registry/rules` / shared package).
- **Authoritative Server Re-Check:** Client-side scoring provides sub-second feedback while editing on the canvas, while `POST /projects/{projectId}/validate` and `POST /projects/{projectId}/generate` compute the authoritative score and blockers list on the server (THR-016).
