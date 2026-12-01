# Chaos Engineering

## 1. Purpose

Define controlled experiments that validate reliability behavior under real failure conditions.

Experiments test documented hypotheses. They never weaken authentication, authorization, budget enforcement, tenant isolation, or data-residency policy.

## 2. Principles

1. Start with a hypothesis tied to an SLI or FMEA scenario.
2. Prefer staging; production requires explicit approval and narrow blast radius.
3. Bound traffic, duration, providers, deployment groups, and regions.
4. Automate abort and restore before the experiment starts.
5. Observe through reliability metrics, logs, traces, and SLO burn.
6. Record evidence and follow up every unexpected result.
7. Never use uncontrolled production experiments.

## 3. Levels

| Level | Environment | Tools | Purpose | Production use |
|---|---|---|---|---|
| L0 | Design review | FMEA and diagrams | Identify expected behavior and stop conditions | None |
| L1 | Unit test | In-process fault injection | Validate classification, timeout, retry, and breaker decisions | None |
| L2 | Integration | Testcontainers and Toxiproxy | Inject latency, resets, and dependency outages | None |
| L3 | Staging cluster | Chaos Mesh or Litmus, k6 or Locust | Pod failure, resource pressure, partitions, and load | None by default |
| L4 | Controlled production | Same tools with guardrails | Validate rare failure paths with real traffic | Approval required |

L4 is optional and exceptional. It requires a named owner, approved plan, bounded cohort, and automatic abort.

## 4. Tools

| Tool | Use | Typical faults |
|---|---|---|
| Toxiproxy | Provider and dependency network simulation | Latency, bandwidth limits, connection reset, upstream closure |
| Testcontainers | Ephemeral PostgreSQL, Redis, and support services | Restart, delayed readiness, unavailable dependency |
| Chaos Mesh or Litmus | Kubernetes-level faults | Pod kill, network partition, CPU and memory pressure |
| k6 or Locust | Load and traffic shaping | Burst traffic, sustained concurrency, stream load |
| Provider sandbox or stub | Deterministic provider behavior | Normalized status classes and timeouts without real provider impact |
| Configuration and secret test harness | Control-plane faults | Missed notification, invalid snapshot, stale version, secret unavailability |

Never inject real credentials, prompts, completions, or raw provider error bodies into tools or experiment artifacts.

## 5. Scenario Matrix

| Scenario | Level | Signal | Expected behavior | Stop condition |
|---|---|---|---|---|
| Provider latency spike | L2-L3 | Provider duration and TTFT rise | Deadline enforced, retry budget bounded, breaker may open | SLO burn exceeds abort threshold |
| Provider errors or rate limiting | L2-L3 | Normalized provider failures | Retry policy applies; failover or fallback respects eligibility | Fallback exhaustion or policy bypass observed |
| Provider connection reset mid-stream | L2-L3 | `STREAM_INTERRUPTED` | Stream fails cleanly; no provider switch after partial output | Partial output inconsistency |
| PostgreSQL failover or outage | L2-L3 | Connection failures and pool saturation | Durable writes fail closed; outbox resumes after recovery | Usage loss or authorization degradation |
| Redis latency or outage | L2-L3 | Cache and shared-counter failures | Degraded mode follows bounded policy | Security or quota bypass |
| Secrets manager unavailable | L2-L3 | `SECRET_UNAVAILABLE` | No invented credentials; resolution fails closed after cache TTL | Credential value exposure or stale-use violation |
| Config publication outage | L2-L3 | Target version ahead of applied version | Last valid snapshot used within freshness policy | Security-class snapshot exceeds maximum age |
| Missed notification | L2-L3 | Instance lag | Reconciliation fetches authoritative snapshot | Instance remains stale beyond threshold |
| Invalid snapshot | L2 | `CONFIG_STALE` or rejection category | Active snapshot preserved | Invalid snapshot becomes active |
| Pod kill or OOM | L3 | Readiness failures and restarts | Traffic drains; replicas absorb load | Capacity breach or stream loss above threshold |
| CPU or memory pressure | L3 | Runtime saturation | Backpressure and load shedding engage | Unbounded queues or latency breach |
| Network partition from control plane | L3 | Fence and lease signals | Exclusive work stops; authoritative writes fenced | Split-brain write accepted |
| Outbox backlog | L2-L3 | Oldest event age rises | Publication resumes and deduplicates | Usage reconciliation SLO breach |
| Region loss | L3-L4 | Region health and failover metric | Quorum promotion, fence old primary, reconcile usage | Promotion without fence or config verification |
| Global quota counter lag | L3 | Quota adjustments and overshoot | Allocated local shares bound overshoot | Hard quota exceeded |

## 6. Experiment Lifecycle

```mermaid
flowchart LR
    Hypothesis --> Scope --> Guardrails --> Execute --> Verify --> Restore --> Report
```

1. Hypothesis: state the expected behavior and measurement.
2. Scope: name systems, regions, cohorts, traffic share, and time window.
3. Guardrails: define abort thresholds, kill switch, approvers, and rollback.
4. Execute: start with the smallest blast radius and increase only after evidence.
5. Verify: compare metrics against SLOs and expected failure taxonomy.
6. Restore: remove faults, confirm dependency health, and drain queues.
7. Report: record findings, surprises, owners, and follow-up work.

## 7. Safeguards

1. Written plan with named owner, approver, start time, and end time.
2. Explicit blast radius by provider, tenant class, deployment group, and region.
3. Traffic cap and maximum experiment duration.
4. Automatic abort on critical SLO burn, auth or policy bypass, usage loss, or data-residency violation.
5. Tested kill switch and rollback path before execution.
6. No experiments during active incidents, freezes, or peak traffic windows.
7. No experiment writes real secrets, prompts, completions, or raw provider error bodies.
8. Production experiments require L4 approval and post-experiment review.
9. Stop immediately if an experiment cannot be observed or reversed.

## 8. Success Criteria

| Criterion | Requirement |
|---|---|
| Failure taxonomy | Expected `GatewayFailure` codes observed |
| Bounded metrics | Metrics update with documented labels only |
| SLO impact | Within declared experiment budget |
| Security | No authentication, authorization, quota, residency, or tenant-isolation bypass |
| Durability | No lost usage records or unrecoverable outbox state |
| Recovery | Service returns to baseline after fault removal |
| Evidence | Dashboard snapshots, timeline, and follow-up owners recorded |

Unexpected user-visible impact is treated as an incident, not as a successful experiment.

## 9. Cadence

| Cadence | Activity |
|---|---|
| Per release | review new fault modes and add L1 or L2 tests |
| Monthly | run L3 staging experiments |
| Quarterly | conduct an L4 game day where justified |
| After incident | verify the corrective control with a targeted experiment |
| After major topology change | repeat failover and reconciliation scenarios |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-13 | Chaos engineering | Proposed |

## 11. Related Documents

- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `fault-injection-testing.md`
- `reliability-observability.md`
- `reliability-sli-slo.md`
