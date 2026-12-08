Status: Draft v0.1 | Based on: `runbook.md` v0.1, `observability.md` v0.1, `deployment.md` v0.1, `roadmap.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

on-call.md defines the rotation, severity levels, escalation path, communication expectations, and post-incident process for malga-flow. It is intentionally short enough to use during an incident and specific enough that a new engineer can take a shift without asking who to call.

---

## 1. On-Call Model

| Aspect | v1 Default | Notes |
|---|---|---|
| Coverage | 24×7 for SEV1/SEV2; business hours for SEV3 | Adjust after launch volume is known. |
| Rotation | One primary + one secondary, weekly (Monday handoff) | Follow-the-sun only once there are multiple regions. |
| Paging | Automated alert → primary; no answer in 5 min → secondary; no answer in 10 min → engineering lead | Paging provider and escalation policy are configured in the alerting system. |
| Response | Acknowledge within 5 min (SEV1), 15 min (SEV2), next business day (SEV3) | Acknowledge means "I am looking", not "fixed". |
| Handoff | Written summary at rotation change | Include open incidents, risky changes, expiring certificates/credentials, and known noisy alerts. |
| Compensation/time off | `[TBD]` by organization policy | Out of scope for this document. |

The on-call engineer is responsible for **triage and coordination**, not for knowing every subsystem. Escalate early; a second pair of eyes is cheaper than a long outage.

---

## 2. Rotation and Handoff

### 2.1 Schedule

- The rotation is published at least four weeks ahead and visible to the whole team.
- Swaps are allowed with notice in the on-call channel; the schedule is updated before the swap takes effect.
- New engineers shadow one full rotation before taking primary.
- A person should not be primary during their first week on the project or while on leave.

### 2.2 Handoff Checklist

- [ ] Open incidents and their current status/owner.
- [ ] Ongoing or planned production changes, flags, and migrations.
- [ ] Expiring credentials, certificates, approval signing keys, and webhook secrets.
- [ ] Known provider degradation or quota risk.
- [ ] Noisy/flapping alerts and any temporary suppressions.
- [ ] Capacity trends (queue depth, database, worker pools).
- [ ] Upcoming releases and freezes.
- [ ] Action items from recent incidents.

Record the handoff in the on-call channel; verbal handoff alone is not sufficient.

---

## 3. Severity Levels

| Severity | Definition | Examples | Response | Update Cadence |
|---|---|---|---|---|
| **SEV1** | Critical platform or security impact; data loss/exposure or all runs failing | Cross-tenant data access; credential leak; audit writes failing; all runs stalled; sandbox escape; database corruption | Page immediately; IC assigned; freeze deploys; security/leadership notified | Every 30 min until stable |
| **SEV2** | Major functionality impaired for many users or a key workflow class | Provider outage with no healthy fallback; queue backlog > target; approvals not delivered; 5xx > 2%; database saturation | Page; incident owner; deploy freeze for the affected area | Every 60 min |
| **SEV3** | Degraded but usable; limited or single-workflow impact | One workflow failing; elevated latency; budget soft warning; non-critical integration error | Ticket/chat during business hours; monitor | Daily |
| **SEV4** | Informational, trend, or cosmetic | Capacity trend; noisy alert; documentation gap | Backlog | As scheduled |

Severity can rise or fall during an incident. The IC records each change and why. When in doubt, start higher and downgrade after triage.

### 3.1 Severity Escalation Triggers

Escalate to SEV1 if any of the following is true:

- Confirmed or suspected cross-tenant access, secret exposure, or data loss.
- No runs can start or complete platform-wide.
- Audit log is unavailable or incomplete.
- A sandbox escape or host compromise is suspected.
- A security control (auth, RBAC, tenant isolation, budget enforcement, approval gate) is bypassed.
- Recovery requires a database restore or region failover.

Escalate to SEV2 if a major dependency is down with no workaround, or if the error budget burn rate threatens the SLO.

---

## 4. Escalation Path

```
Alert
  → Primary on-call (0–5 min)
    → Secondary on-call (5 min)
      → Engineering lead / incident commander (10 min)
        → Security on-call (for SEV1 security)
        → Database/Platform owner (for data/dependency)
        → Product/Support lead (for customer communication)
        → Executive sponsor (SEV1, major customer or regulatory impact)
```

| Situation | Escalate To | When |
|---|---|---|
| Suspected credential leak, cross-tenant access, sandbox escape | Security on-call | Immediately, do not investigate alone |
| Database corruption, restore, region failover | Database/platform owner + IC | Before any destructive action |
| Provider outage with no fallback | Engineering lead + product/support | After confirming provider status |
| Customer-visible outage | Communications lead | At declaration |
| Legal/regulatory or breach notification | Security + legal/privacy owner | Immediately for SEV1 |
| Runbook step is wrong or missing | Engineering lead | During or after the incident |

Contact details live in the paging system and are intentionally not duplicated here. If a page is not acknowledged, use the secondary and then the engineering lead; never wait silently.

---

## 5. Incident Commander Duties

The IC:

1. Declares severity and opens the incident channel/bridge.
2. Assigns operations, communications, and scribe roles.
3. Keeps the team focused on mitigation before root cause.
4. Approves destructive or risky actions (restore, mass cancel, credential revocation, trigger deactivation).
5. Owns the update cadence and stakeholder communication.
6. Decides when the incident is mitigated and when it is resolved.
7. Ensures the post-incident review and action items happen.

The IC does not debug unless the team is tiny and no one else is available; even then, the IC states that they are switching roles.

---

## 6. Communication

### 6.1 Internal

- Use one incident channel per incident; pin the severity, IC, start time, impact, and current action.
- Post updates on the cadence in §3, even when there is no change ("still investigating, no new impact").
- Keep speculation out of updates; label hypotheses as hypotheses.
- Record decisions and timestamps in the timeline.

### 6.2 External / Customer

- Communications lead owns status page and customer updates.
- State impact, affected workflows/tenants, start time, current mitigation, and next update.
- Do not disclose other tenants, internal hostnames, stack traces, or unpatched vulnerabilities.
- For security or privacy incidents, use approved legal/privacy language; do not improvise breach notification.
- Publish a resolution update and, for material incidents, a post-incident summary.

### 6.3 Update Template

```
[SEVn] <short title>
Status: investigating | identified | mitigating | monitoring | resolved
Impact: <who/what is affected, since when>
Current action: <what we are doing>
Next update: <time>
Owner: <IC>
```

---

## 7. Paging Hygiene and Alert Quality

- Every page must be actionable; if an alert fires without a clear action, fix or delete it.
- Route tickets for SEV3/SEV4 instead of paging.
- Group related alerts and suppress duplicates; never suppress security or audit signals.
- Review the top noisy alerts monthly and after every incident.
- Test paging and escalation quarterly, including the "primary does not answer" path.
- Do not silence an alert permanently; use a time-bound maintenance window with a reason.

---

## 8. Post-Incident Template

Copy this into the incident record. Keep it blameless and focused on systems, not individuals.

```markdown
# Post-Incident Review: <title>

- Incident ID:
- Severity:
- Date/time (UTC):
- Duration to mitigate / resolve:
- Incident commander:
- Services/tenants affected:
- Customer impact:

## Summary
<2–4 sentences a new engineer can understand.>

## Timeline (UTC)
| Time | Event / decision | Owner |
|---|---|---|
| | | |

## Detection
- How was it detected (alert, customer, internal)?
- Time to acknowledge and time to mitigate.
- Did existing alerts work? If not, why?

## Impact
- Runs failed/delayed, approvals missed, data/secret exposure, cost.
- Scope: tenants, workflows, regions.

## Contributing Causes
<Technical and process causes. Ask "why" until the system cause is clear.>

## What Went Well
<Detection, tooling, communication, runbook steps that helped.>

## What Did Not
<Missing alerts, unclear ownership, slow escalation, manual toil.>

## Action Items
| Action | Owner | Due | Type (prevent/detect/mitigate) | Status |
|---|---|---|---|---|
| | | | | |

## Lessons / Runbook Updates
- Runbook sections changed:
- Alerts added/removed:
- Tests/evals added:
- Follow-up review date:
```

### 8.1 Review Rules

- SEV1: review within 2 business days; security and engineering leadership attend.
- SEV2: review within 5 business days.
- SEV3: lightweight review at the next team sync.
- Action items have owners and dates; unresolved items are reviewed weekly until closed.
- The review is blameless: the goal is to fix the system that allowed the error, not to assign blame.

---

## 9. Revision Notes (v0.1)

- Initial on-call specification covering coverage, rotation, handoff, severity levels, escalation path, IC duties, communication, paging hygiene, and the post-incident template.
- Severity definitions align with alert severities in `observability.md` §6 and procedures in `runbook.md`.
- Security and privacy escalation aligns with `security-privacy-compliance-spec.md`; destructive recovery requires IC approval and follows `disaster-recovery.md`.
