Status: Draft v0.1 | Based on: `observability.md` v0.1, `execution-model.md` v0.1, `deployment.md` v0.1, `disaster-recovery.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `api-spec.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

runbook.md is the operator's first stop during an incident. It covers the immediate actions, diagnosis, mitigation, recovery, and follow-up for the failure modes most likely to affect malga-flow: provider outage, stuck runs, queue backlog, credential leak, runaway cost, approval delivery failure, dependency outage, abuse, and sandbox violation. Severity levels and escalation live in `on-call.md`; recovery from data loss or region loss lives in `disaster-recovery.md`.

---

## 1. How to Use This Runbook

1. Acknowledge the page and open the linked alert/dashboard.
2. Classify severity (`on-call.md` §3) and declare an incident if SEV1 or SEV2.
3. Assign an incident commander (IC) for SEV1/SEV2; the IC coordinates and does not debug alone.
4. Apply the **immediate mitigation** before deep diagnosis when users are affected.
5. Record a timeline in the incident channel: time, observation, action, result.
6. Do not run destructive commands (database restore, mass cancel, secret deletion) without IC approval.
7. After recovery, complete the post-incident template (`on-call.md` §8) within two business days.

### 1.1 First Five Minutes (Any Incident)

| Step | Action |
|---|---|
| Confirm scope | Is it one tenant/workflow, one dependency, or the whole platform? |
| Check change | Was there a deploy, flag change, migration, or credential rotation in the last 2 hours? |
| Check dashboards | Run Health, Engine & Queue, Dependencies, LLM Gateway & Cost (`observability.md` §5). |
| Protect data | Stop writes/rotations that could worsen loss; do not delete evidence. |
| Communicate | Post initial status: impact, start time, IC, next update time. |
| Freeze | Freeze production deploys during SEV1/SEV2 except the fix (`deployment.md` §6.3). |

### 1.2 Useful Controls

| Control | Where | Caution |
|---|---|---|
| Feature flags | Deployment config/flag service | Never bypass security, budgets, or tenant isolation. |
| Pause a worker pool | Orchestrator | Draining is safer than killing; in-flight activities may retry. |
| Disable a trigger | `POST /workflows/{id}/versions/{v}/deactivate` | Stops new runs; does not cancel in-flight runs. |
| Cancel a run | `POST /runs/{run_id}/cancel` | A write-side-effect run may have partially completed; check idempotency. |
| Replay | `POST /runs/{run_id}/replay` | Use after the cause is fixed; never to "retry away" a deterministic bug. |
| Rotate a credential | `POST /credentials/{ref}/rotate` | In-flight authorized calls may finish; new resolutions use the new secret. |
| Revoke a credential | `POST /credentials/{ref}/revoke` | Immediately blocks new executions; expect failures until replaced. |

---

## 2. Incident Roles at a Glance

| Role | Responsibility |
|---|---|
| **Incident Commander (IC)** | Owns severity, priorities, decisions, and external communication. |
| **Operations Lead** | Runs mitigation and recovery actions. |
| **Communications Lead** | Status page, stakeholder updates, support coordination. |
| **Scribe** | Timeline, decisions, links, follow-ups. |
| **Subject-Matter Expert** | Engine, database, security, provider, or frontend specialist. |

For a small team, one person may hold several roles, but the IC never also does deep debugging on a SEV1.

---

## 3. LLM Provider Outage or Degradation

**Symptoms:** `PROVIDER_ERROR` spike, `llm_calls{outcome="error"}` high for one provider/model, fallback rate high, agent runs waiting or failing, provider status page incident.

**Impact:** AI nodes and agents fail or slow; deterministic workflows continue. If fallback is configured and healthy, impact may be quality/latency only.

### Immediate Actions

1. Confirm the provider/model from the LLM Gateway dashboard and provider status page.
2. Check whether fallback models are configured and healthy (`fallback_model` per node).
3. If one provider is down and another is healthy, use the feature flag to route affected models to the approved fallback (do not edit workflow specs in production).
4. If no healthy fallback exists, disable affected triggers or notify tenants that AI steps will fail; do not silently fail runs.
5. If failures are rate-limit driven, reduce concurrency for the affected pool or tenant rather than retrying aggressively.

### Diagnosis

- Error codes: `TRANSIENT_NETWORK_ERROR` (429/5xx/timeout) vs `PERMISSION_OR_AUTH_ERROR` (bad/revoked key) vs `OUTPUT_VALIDATION_ERROR` (model responded but invalid schema).
- Confirm the gateway itself is healthy (`/healthz`, gateway logs, credential resolution metrics).
- Check whether the issue is model-specific, region-specific, or affects all providers.
- Check token/latency anomalies that suggest provider throttling rather than outage.

### Recovery

- Re-enable normal routing only after provider error rate and latency are stable for at least 15 minutes.
- Replay failed runs from the failed node (`execution-model.md` §7) after confirming side effects are idempotent.
- Record which model/fallback was used and whether output quality degraded.

### Follow-up

- Confirm fallback model quality on the golden eval set.
- Add or adjust provider health alerts and fallback coverage.
- Review whether pinned model versions or provider redundancy are needed.

---

## 4. Stuck Runs or a Workflow That Does Not Progress

**Symptoms:** Run stays `running` or `waiting` beyond its expected duration; node has no recent heartbeat; live view stops updating; "all runs stalled" alert.

**Impact:** Workflow output is delayed; approvals may expire; budgets may keep accruing only if calls are still happening.

### Immediate Actions

1. Open the run detail and identify the last completed node and the current `node_execution` status.
2. Determine whether it is genuinely waiting (`control.approval`, `logic.wait`), retrying, or wedged.
3. Check Temporal/workflow history for pending activities, timers, or signals.
4. Check worker health and queue depth for the task queue serving that node type.
5. If a dependency (provider, database, external API) is timing out, follow the relevant section.
6. Do **not** cancel a run with a write side effect until you know whether the external call succeeded; use the idempotency key and provider logs to check.

### Diagnosis

| Observation | Likely Cause | Next Step |
|---|---|---|
| `waiting` with an approval request | Awaiting a human | Check `on_timeout`, notify approvers, or escalate per policy. |
| `running`, no worker heartbeat | Worker crash or lost activity | Check worker pool; Temporal should retry; verify no duplicate side effect. |
| Repeated same error with backoff | Non-retryable error misclassified or persistent dependency failure | Inspect error code and retry policy. |
| Timer never fires | Temporal timer/queue issue | Check Temporal health and namespace. |
| Budget check blocks every step | Cap reached or misconfigured | Check budget ledger; adjust policy only with approval. |
| Sub-workflow child stuck | Child run failure or depth/budget inheritance | Open child run and follow its trace. |

### Recovery

- Restart or scale the worker pool if workers are unhealthy; Temporal resumes durable work.
- Fix the dependency/config, then let retries proceed or replay from the failed node.
- For approvals, apply the configured expiry behavior; never approve on the user's behalf without authorization.
- If a run is unrecoverable, cancel it, record why, and create a linked replay if the business outcome is still needed.

### Follow-up

- Add a detection alert for the duration/queue signature.
- Fix misleading retry classification or missing timeouts.
- Add a regression test or eval case for the failure.

---

## 5. Queue Backlog or Scheduling Delay

**Symptoms:** `queue_depth` or `queue_oldest_age` rising, scheduling p95 above 200 ms, runs queued but not started, webhook `202` responses but slow first node, worker pool at capacity.

**Impact:** Increased latency, webhook timeouts/retries, approval delays, SLA risk. Durable state prevents lost runs, but backlog can outlive the incident.

### Immediate Actions

1. Identify the affected task queue and node types (fast I/O vs heavy agent/crew vs sandbox).
2. Check whether the backlog is demand (traffic spike) or capacity (workers down, stuck activities, poison messages).
3. Scale the appropriate worker pool horizontally; do not scale the database blindly.
4. If a single tenant/workflow is flooding the queue, apply its concurrency limit or temporarily deactivate the trigger.
5. If a poison message repeatedly fails and retries, isolate it (cancel/park the run) so it stops consuming capacity.
6. If sandbox capacity is the bottleneck, queue sandbox work separately and protect interactive runs.

### Diagnosis

- Compare arrivals vs completions per queue; a growing gap confirms capacity shortfall.
- Check worker heartbeats, CPU/memory, and activity timeouts.
- Check provider latency: slow LLM calls hold agent workers even when the queue is shallow.
- Check for retry storms caused by a dependency outage.
- Check whether a recent deploy reduced pool size or changed concurrency.

### Recovery

- Scale workers and confirm completions exceed arrivals until the backlog clears.
- Drain rather than kill workers so in-flight activities can finish.
- Re-enable triggers gradually; keep concurrency caps until the queue is stable.
- Verify no runs were lost and that duplicate deliveries were deduplicated.

### Follow-up

- Tune autoscaling by queue depth and oldest age, not CPU alone.
- Add per-tenant concurrency guardrails and load-test the burst scenario.
- Document the capacity model and update thresholds.

---

## 6. Credential Leak or Suspected Exposure

**Symptoms:** Secret-scan finding, credential pasted in a ticket/chat/log, unexpected provider usage, `PERMISSION_OR_AUTH_ERROR` spike, security alert, or a report from a user/provider.

**Impact:** Potential unauthorized access to external systems, data exposure, cost, or tenant impact. Treat as **SEV1** until proven otherwise.

### Immediate Actions

1. **Do not** copy the secret into the incident channel or a ticket. Reference it by `credential_ref` and location only.
2. Declare a SEV1 and notify security.
3. Revoke the exposed credential (`POST /credentials/{ref}/revoke`) or rotate it (`POST /credentials/{ref}/rotate`) at the provider and in the vault.
4. If the secret is a webhook HMAC key, rotate it and coordinate with the producer; old signatures fail closed.
5. If the secret is an approval signing key, rotate it, invalidate outstanding links, and verify no unauthorized decisions occurred.
6. If it is a database or infrastructure credential, rotate it and review access logs for the exposure window.
7. Search logs/traces/exports for the value and remove or restrict affected artifacts; never delete audit evidence.

### Diagnosis

- Determine the secret type, scope, tenant, and how long it was exposed.
- Review provider and audit logs for use from unexpected IPs, times, or volumes.
- Check `credential.usage` and `audit_log` for workflows/runs that resolved it.
- Check CI artifacts, build logs, and container images for the value.

### Recovery

- Confirm the old credential is rejected by the provider.
- Confirm all dependent workflows use the new `credential_ref`/secret and pass a test run.
- Monitor for anomalous usage for at least 24 hours.
- If data was accessed, follow the privacy/breach process in `security-privacy-compliance-spec.md` §4–§5 and any legal notification requirements.

### Follow-up

- Root-cause the leak (committed file, log line, screenshot, over-broad access).
- Add a secret-scan rule, redaction test, or access restriction.
- Review rotation age and least-privilege scope for similar credentials.

---

## 7. Runaway Cost or Budget Breach

**Symptoms:** `budget_exceeded_total` rising, `budget_utilization_ratio` above 80%/100%, unexpected spend by workflow/model, a loop or agent burning steps, provider bill anomaly.

**Impact:** Financial loss and possible tenant impact. Budget enforcement bounds overshoot to one call, but a runaway loop at scale can still be expensive.

### Immediate Actions

1. Identify the tenant, workflow, run, model, and node type driving spend.
2. If a single run is responsible, cancel it (`POST /runs/{run_id}/cancel`) after checking side effects.
3. If a workflow is responsible, deactivate its trigger and/or lower the applicable budget policy.
4. If a model/provider is mispriced or misrouted, switch to the approved fallback via flag.
5. Confirm the hard cap is enforced; if enforcement is bypassed, treat as a SEV1 correctness bug.
6. Notify the tenant/admin per contract if spend exceeded an agreed cap.

### Diagnosis

- Compare pre-flight estimate vs actual cost per call; look for missing `max_tokens_per_call`.
- Check agent `max_steps`, crew task count, retries, and fallback loops.
- Check `logic.for_each` iteration caps and sub-workflow depth/budget inheritance.
- Check whether a prompt/schema change caused repeated repair retries.
- Check for duplicate runs from webhook replay or API retries (idempotency failures).

### Recovery

- Stop the spend source, then verify no new runs start.
- Reconcile the budget ledger and record the overshoot amount and cause.
- Restore service with a lower cap or stricter step limit.
- Replay only the necessary runs, not the entire batch.

### Follow-up

- Add the failing pattern to evals and load tests.
- Tighten defaults (step caps, per-call tokens, loop limits) and alert at 80%.
- Review whether budget changes require stronger approval.

---

## 8. Approval Notification or Decision Failure

**Symptoms:** Approvers do not receive email/Slack, pending approvals age out, links return `410`, decisions return `409`, escalation does not occur.

**Impact:** Runs wait unnecessarily, expire, or escalate; business SLA and trust suffer.

### Immediate Actions

1. Confirm the request exists and its `status`, `expires_at`, assignees, and `on_timeout`.
2. Check notification provider health and delivery metrics; resend if supported (`POST /approvals/{id}/resend`).
3. Verify approver identity/role/group membership; an approver only sees requests assigned to them.
4. If links fail, check signing-key rotation, token expiry, and single-use state; reissue via resend or in-app inbox.
5. If a decision returns `409`, another approver already decided or the request expired; do not force a second decision.
6. If escalation is configured, confirm `escalation_approvers` is non-empty and the new expiry window started.

### Diagnosis

- Distinguish delivery failure (no notification) from authorization failure (cannot decide) from expiry (too late).
- Check email/Slack credentials and rate limits.
- Check clock skew for token/timestamp validation.
- Confirm the decision endpoint is audited and the run resumed.

### Recovery

- Restore notifications, reissue links, or direct approvers to the in-app inbox.
- Apply the configured expiry behavior; do not auto-approve.
- If a run expired incorrectly, fix the cause and replay after confirming the business decision.

### Follow-up

- Add a delivery test and an approval-age alert.
- Review escalation targets and notification redundancy.
- Document the manual fallback for provider outages.

---

## 9. Database, Temporal, Audit, or Backup Failure

**Symptoms:** 5xx spike, `UNAVAILABLE`, connection-pool saturation, Temporal RPC errors, audit writes failing, backup job failure, disk pressure.

**Impact:** Potentially platform-wide; durable state and audit integrity are at risk.

### Immediate Actions

1. Identify the dependency: PostgreSQL primary, connection pooler, Temporal, object storage, or KMS.
2. Protect data: stop writes that could worsen corruption; do not restart a database with unexplained disk errors.
3. If audit writes fail, treat as SEV1; do not continue high-risk actions without an audit trail.
4. If Temporal is unavailable, stop accepting new runs (deactivate triggers) and preserve in-flight state.
5. If backups fail, open a ticket and verify the last successful restore point; escalate if the RPO is at risk.
6. For data loss or region loss, switch to `disaster-recovery.md`.

### Diagnosis

- Check provider status, connection counts, long-running queries, locks, and replication lag.
- Check migration state and recent schema changes.
- Check Temporal namespace health, task queue processing, and history size.
- Check disk, IOPS, and storage growth.
- Verify the audit writer and outbox/queue are not silently dropping events.

### Recovery

- Fail over to a replica or restore per `disaster-recovery.md` with IC approval.
- Restart pooled connections only after the cause is understood.
- Re-enable triggers gradually and verify no lost runs.
- Reconcile audit entries and document any gap.

### Follow-up

- Add capacity/backup alerts and a restore drill.
- Fix the single point of failure or connection leak.
- Review the migration/rollback that triggered the issue.

---

## 10. Webhook Abuse, Auth Failure Spike, or Cross-Tenant Probe

**Symptoms:** Signature failures, 401/403/404 spikes, rate-limit hits, unusual delivery volume, repeated unknown paths, cross-tenant ID probing.

**Impact:** Possible attack, misconfiguration, or a broken producer. Cross-tenant access is SEV1.

### Immediate Actions

1. Distinguish attack from misconfiguration by source, tenant, path, and error pattern.
2. Rate-limit or block abusive sources at the edge; keep legitimate producers working.
3. Rotate the webhook secret if forgery or leakage is suspected.
4. If cross-tenant access is suspected, treat as SEV1, preserve logs, and notify security immediately.
5. Do not reveal whether a resource exists; confirm the API returns `404` for cross-tenant IDs.

### Diagnosis

- Check HMAC failures vs timestamp-window failures vs unknown trigger.
- Check delivery-ID duplicates and replay-window behavior.
- Check auth issuer/audience configuration and clock skew.
- Review RLS and tenant-scoping tests for regressions.

### Recovery

- Restore legitimate traffic and confirm accepted/rejected counts normalize.
- Re-enable any disabled trigger after the producer fixes signing.
- If data access occurred, follow the breach process.

### Follow-up

- Tighten rate limits, add WAF rules, and rotate secrets.
- Add a cross-tenant isolation regression test.
- Update producer documentation and alert thresholds.

---

## 11. Sandbox Violation or Code Execution Incident

**Symptoms:** `SANDBOX_VIOLATION`, `sandbox_violations_total` increase, OOM/CPU/time limit hits, filesystem or network escape attempt, unexpected egress, host anomaly.

**Impact:** Potential host compromise or data exfiltration. Treat any suspected escape as **SEV1**.

### Immediate Actions

1. Isolate the sandbox node/pool; stop scheduling new sandbox work.
2. Preserve logs and the offending code/spec version; do not delete the run.
3. If escape is suspected, isolate the host/node, rotate credentials reachable from it, and notify security.
4. Disable the affected code/tool node type via flag if isolation is uncertain.
5. Verify default-deny egress and that no host mounts or cloud metadata endpoints are reachable.

### Diagnosis

- Identify the limit hit: CPU, memory, wall clock, filesystem, process count, network.
- Review the sandbox image, runtime version, seccomp/AppArmor profile, and gVisor configuration (ADR-003).
- Check whether the code was user-supplied, a tool, or a dependency.
- Check for repeated attempts from the same tenant/workflow.

### Recovery

- Rebuild/restart the sandbox pool from a known-good image.
- Confirm isolation with an escape test before re-enabling.
- Re-run only trusted workflows; require review for the offending code.

### Follow-up

- Add the exploit pattern to the sandbox test suite.
- Tighten limits, image allowlists, and egress policy.
- Review tenant permissions for code nodes.

---

## 12. Post-Incident

Within two business days:

1. Complete the post-incident template (`on-call.md` §8).
2. Attach the timeline, dashboards, traces, and decisions.
3. Identify contributing causes, not just the trigger.
4. Create owned action items with due dates and a severity-appropriate review.
5. Add or update alerts, runbook steps, tests, and evals.
6. Share a blameless summary with stakeholders; keep sensitive details restricted.

An incident is not closed until action items have owners and the runbook reflects what was learned.

---

## 13. Revision Notes (v0.1)

- Initial runbook covering first actions, roles, and procedures for provider outage, stuck runs, queue backlog, credential leak, runaway cost, approval delivery failure, dependency/audit/backup failure, webhook/auth abuse, and sandbox violation.
- Each procedure follows the same shape: symptoms, impact, immediate actions, diagnosis, recovery, follow-up.
- Aligns with alert names in `observability.md` §6, severity/escalation in `on-call.md`, deployment controls in `deployment.md`, and recovery procedures in `disaster-recovery.md`.
- Approval expiry and escalation behavior follows `workflow-spec.md` and `execution-model.md`; there is no auto-approval path.
