Status: Draft v0.1 | Based on: `architecture.md` v0.1, `execution-model.md` v0.1, `api-spec.md` v0.1, `data-model.md` v0.1, `quality-eval-prompts-slo-cost-spec.md` v0.1, `security-privacy-compliance-spec.md` v0.1, `deployment.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

observability.md defines the trace and span conventions, structured logs, metrics catalogue, dashboards, alert rules, and retention rules for malga-flow. The goal is that any run can be reconstructed from telemetry without exposing secrets or unredacted personal data, and that operators are alerted before users notice a problem.

---

## 1. Signals and Principles

| Signal | Purpose | Primary Store |
|---|---|---|
| **Traces** | End-to-end run and node timing, causality, retries, provider calls | OpenTelemetry backend |
| **Metrics** | Rates, errors, duration, saturation, queue depth, spend | Prometheus-compatible store |
| **Logs** | Structured events, diagnostics, audit-adjacent context | Log aggregator |
| **Audit log** | Security and compliance decisions | PostgreSQL `audit_log` (authoritative) |

Principles:

1. **Correlation by identifiers, not payloads.** `tenant_id`, `run_id`, `node_execution_id`, and `request_id` connect signals; secret or customer content does not.
2. **Telemetry is not a data store.** Prompts and outputs belong in `node_execution` records with redaction, not in metrics labels or log bodies.
3. **Low cardinality labels only.** Never put `run_id`, `node_id`, user input, or free-text error messages in metric labels.
4. **Redact before emit.** Secrets, authorization headers, cookies, raw credentials, and unredacted PII never reach a trace, log, or export.
5. **Every alert is actionable.** Each alert links to a runbook section and has an owner; noisy alerts are fixed or deleted.

---

## 2. Resource and Trace Conventions

Use OpenTelemetry semantic conventions where they apply (HTTP, database, messaging). The following attributes are malga-flow-specific.

### 2.1 Required Attributes

| Attribute | Type | Present On | Notes |
|---|---|---|---|
| `malga.tenant_id` | string | All spans and logs | Never omitted; low cardinality is acceptable here. |
| `malga.request_id` | string | API and webhook spans | Echoes `X-Request-ID`. |
| `malga.workflow_id` | string | Run-related spans | `wf_...` |
| `malga.workflow_version` | int | Run-related spans | Pinned version number. |
| `malga.run_id` | string | Run-related spans | `run_...` |
| `malga.node_id` | string | Node spans | Author-defined node ID. |
| `malga.node_type` | string | Node spans | e.g., `ai.agent`, `action.http`. |
| `malga.node_execution_id` | string | Node spans | Unique per attempt. |
| `malga.attempt` | int | Node/retry spans | Starts at 1. |
| `malga.status` | string | Run/node spans | `queued`, `running`, `waiting`, `succeeded`, `failed`, `skipped`, `cancelled`. |
| `malga.error_code` | string | Failed spans | `node-spec.md` §4 code. |
| `malga.model` | string | LLM spans | Primary or fallback model ID. |
| `malga.cost_usd` | double | LLM/tool spans | Actual, not estimated. |
| `malga.tokens.input` / `.output` | int | LLM spans | Provider-reported usage. |
| `malga.approval_request_id` | string | Approval spans | `apr_...` |

### 2.2 Span Hierarchy

```
run (server)
├── trigger.ingress (webhook/schedule/manual/chat)
├── engine.schedule
├── node_execution (one per node attempt)
│   ├── expression.evaluate
│   ├── credential.resolve        (no secret value recorded)
│   ├── action.http / action.db_query / action.slack
│   ├── llm.call
│   ├── agent.step                (one per reasoning/tool iteration)
│   │   ├── llm.call
│   │   └── tool.call
│   ├── sandbox.exec
│   └── approval.wait
└── run.finalize
```

Span names are stable and low-cardinality (for example `node_execution`, `llm.call`, `tool.call`). Node identity is an attribute, never part of the span name.

### 2.3 Events on Spans

| Event | Span | Payload |
|---|---|---|
| `node.queued` | `node_execution` | Scheduling delay. |
| `node.retry` | `node_execution` | Attempt, backoff, error code. |
| `node.token_delta` | `llm.call` | Token count only (never text). |
| `budget.warning` / `budget.exceeded` | run/node | Remaining and cap. |
| `approval.created` / `approval.decided` / `approval.escalated` | `approval.wait` | Approver role or ID, outcome. |
| `sandbox.violation` | `sandbox.exec` | Limit type, exit code. |

---

## 3. Structured Logs

All application logs are JSON with:

```json
{
  "timestamp": "2026-12-04T20:00:00.000Z",
  "level": "info",
  "service": "malga-worker",
  "environment": "production",
  "message": "node execution failed",
  "tenant_id": "ten_...",
  "run_id": "run_...",
  "node_execution_id": "nex_...",
  "request_id": "req_...",
  "error_code": "PROVIDER_ERROR",
  "attempt": 2
}
```

Rules:

- Log levels: `debug` (local only), `info` (lifecycle), `warn` (degraded but handled), `error` (failed operation), `fatal` (process cannot continue).
- Use stable event names/messages; include identifiers as fields rather than interpolating them into prose.
- Never log request bodies, prompts, model outputs, authorization headers, cookies, credential values, or raw webhook payloads.
- Error excerpts for `EXPRESSION_ERROR` are redacted and bounded in `node_execution.context_excerpt`, not dumped to logs.
- Webhook rejection logs include delivery ID hash, reason, and tenant, never the payload.
- Sampling: debug logs are off in production; repetitive dependency errors are deduplicated with a count.

---

## 4. Metrics Catalogue

All metrics use the `malga_` prefix and are exported through the OTLP endpoint configured by `MALGA_OTEL_EXPORTER_OTLP_ENDPOINT` (`deployment.md` §2.2).

### 4.1 API and Ingress

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `malga_http_requests_total` | counter | `route`, `method`, `status_class` | Traffic and error ratio. |
| `malga_http_request_duration_seconds` | histogram | `route`, `method` | p50/p95/p99 latency. |
| `malga_http_in_flight_requests` | gauge | `route` | Saturation. |
| `malga_webhook_requests_total` | counter | `trigger_id`, `outcome` | Accepted, duplicate, rejected. |
| `malga_webhook_rejections_total` | counter | `reason` | Signature, timestamp, rate limit, size, unknown trigger. |
| `malga_rate_limit_hits_total` | counter | `scope` | Tenant, principal, webhook. |

### 4.2 Engine and Runs

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `malga_runs_started_total` | counter | `trigger_type`, `workflow_id` | Demand. |
| `malga_runs_completed_total` | counter | `status`, `workflow_id` | Success/error ratio. |
| `malga_run_duration_seconds` | histogram | `workflow_id`, `terminal_status` | Run latency. |
| `malga_run_active` | gauge | `workflow_id` | In-flight runs. |
| `malga_node_executions_total` | counter | `node_type`, `status`, `error_code` | Failure attribution. |
| `malga_node_scheduling_delay_seconds` | histogram | `node_type` | Must stay < 200 ms p95. |
| `malga_node_retries_total` | counter | `node_type`, `error_code` | Retry pressure. |
| `malga_queue_depth` | gauge | `task_queue`, `priority` | Backlog. |
| `malga_queue_oldest_age_seconds` | gauge | `task_queue` | Stuck work. |
| `malga_worker_heartbeats_total` | counter | `pool` | Worker liveness. |
| `malga_workflow_validation_failures_total` | counter | `stage`, `error_code` | Authoring friction. |

### 4.3 LLM Gateway and Cost

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `malga_llm_calls_total` | counter | `model`, `provider`, `outcome`, `fallback` | Provider health and fallback rate. |
| `malga_llm_latency_seconds` | histogram | `model`, `provider` | Model latency. |
| `malga_llm_tokens_total` | counter | `model`, `direction` | Usage. |
| `malga_llm_cost_usd_total` | counter | `model`, `workflow_id` | Spend attribution. |
| `malga_budget_utilization_ratio` | gauge | `scope`, `scope_id` | 0–1+ spend against cap. |
| `malga_budget_exceeded_total` | counter | `scope`, `workflow_id` | Cap events. |
| `malga_agent_steps_total` | histogram | `node_type` | Step distribution. |

### 4.4 Approvals and Security

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `malga_approvals_pending` | gauge | `workflow_id` | Queue size. |
| `malga_approval_age_seconds` | histogram | `workflow_id` | Time to decision. |
| `malga_approval_timeouts_total` | counter | `on_timeout`, `workflow_id` | Expiry behavior. |
| `malga_approval_escalations_total` | counter | `workflow_id` | Escalation load. |
| `malga_credential_resolutions_total` | counter | `provider`, `outcome` | Auth failures. |
| `malga_sandbox_violations_total` | counter | `limit_type` | Isolation incidents. |
| `malga_auth_failures_total` | counter | `reason` | Attack or misconfiguration signal. |
| `malga_audit_writes_total` | counter | `resource_type` | Audit pipeline health. |

### 4.5 Database and Dependencies

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `malga_db_pool_in_use` | gauge | `role` | Connection saturation. |
| `malga_db_query_duration_seconds` | histogram | `operation` | Slow queries. |
| `malga_db_transaction_retries_total` | counter | `reason` | Contention. |
| `malga_temporal_rpc_failures_total` | counter | `operation` | Engine dependency health. |
| `malga_external_call_duration_seconds` | histogram | `node_type`, `provider` | Integration latency. |

---

## 5. Dashboards

Each dashboard states its owner and the runbook section for every alert panel.

| Dashboard | Audience | Panels |
|---|---|---|
| **Run Health** | Operator, on-call | Runs started/completed by status, success rate, p50/p95 run duration, active runs, failures by error code, replay count. |
| **Engine & Queue** | On-call, engineering | Queue depth, oldest age, scheduling delay, worker heartbeats, retries, Temporal RPC errors, crash-resume drill result. |
| **LLM Gateway & Cost** | On-call, admin | Calls by model/provider, fallback rate, latency, tokens, spend by workflow, budget utilization, exceeded caps, agent step histogram. |
| **Approvals** | Operator, approver lead | Pending count, age histogram, timeouts by behavior, escalations, notification failures. |
| **API & Ingress** | On-call | Request rate, 5xx ratio, latency, webhook acceptance/duplicates/rejections, rate-limit hits. |
| **Security & Audit** | Security, admin | Auth failures, credential resolution failures, sandbox violations, audit write health, secret-scan findings from CI. |
| **Dependencies** | On-call | PostgreSQL pool/queries, Temporal, provider health, external API latency. |

Dashboard queries must not select prompt or output text.

---

## 6. Alert Rules

### 6.1 Severity Mapping

| Severity | Meaning | Response |
|---|---|---|
| **SEV1** | Data loss, credential exposure, cross-tenant access, or all runs failing | Page immediately; incident commander; freeze deploys. |
| **SEV2** | Major feature unavailable or SLO burn with user impact | Page; incident owner; status updates. |
| **SEV3** | Degraded performance or single-workflow impact | Ticket/chat during business hours; monitor. |
| **SEV4** | Informational or capacity trend | Backlog. |

### 6.2 Alert Catalogue

| Alert | Condition | For | Severity | Runbook |
|---|---|---|---|---|
| Run failure spike | `runs_completed{status="failed"}` ratio > 10% and ≥ 5 runs in 10m | 10m | SEV2 | `runbook.md` §4 |
| All runs stalled | `run_active` > 0 and `runs_completed` == 0 for 15m | 15m | SEV1 | `runbook.md` §4 |
| Queue backlog | `queue_depth` > threshold or `queue_oldest_age` > 5m | 10m | SEV2 | `runbook.md` §5 |
| Scheduling latency | `node_scheduling_delay` p95 > 200 ms | 15m | SEV3 | `runbook.md` §5 |
| Worker loss | `worker_heartbeats` drops below pool minimum | 5m | SEV2 | `runbook.md` §5 |
| Provider outage | `llm_calls{outcome="error"}` ratio > 20% for a provider | 5m | SEV2 | `runbook.md` §3 |
| Fallback saturation | `llm_calls{fallback="true"}` ratio > 30% | 15m | SEV3 | `runbook.md` §3 |
| Budget soft warning | `budget_utilization_ratio` ≥ 0.8 | 5m | SEV4 | `runbook.md` §7 |
| Budget hard cap | `budget_exceeded_total` increases | immediate | SEV3 | `runbook.md` §7 |
| Approval backlog | `approvals_pending` > threshold or p95 age > target | 30m | SEV3 | `runbook.md` §8 |
| Approval notification failure | notification send failures > 5% | 10m | SEV3 | `runbook.md` §8 |
| Credential resolution failure | `credential_resolutions{outcome="error"}` > 5% | 10m | SEV2 | `runbook.md` §6 |
| Auth failure spike | `auth_failures_total` > baseline × 3 | 10m | SEV2 | `runbook.md` §10 |
| Sandbox violation | any `sandbox_violations_total` increase | immediate | SEV1 | `runbook.md` §11 |
| Database saturation | pool in use > 85% or query p95 > 1s | 10m | SEV2 | `runbook.md` §9 |
| Temporal unavailable | RPC failure ratio > 10% | 5m | SEV1 | `runbook.md` §9 |
| Audit write failure | audit writes fail or lag > 60s | immediate | SEV1 | `runbook.md` §9 |
| 5xx ratio | `http_requests{status_class="5xx"}` > 2% | 10m | SEV2 | `runbook.md` §4 |
| Disk/backup failure | backup job failed or storage > 80% | immediate | SEV2 | `runbook.md` §9 / `disaster-recovery.md` |

Alert thresholds are starting values; tune them with the error budget and record changes in the alert rule review.

### 6.3 Alert Hygiene

- Every rule has `severity`, `owner`, `runbook_url`, and a short `summary`.
- Group alerts by `tenant_id` + `workflow_id` to avoid storms; suppress duplicates for the same root cause.
- Maintenance windows suppress pages but never suppress audit or security signals.
- Review alerts monthly: delete unused, fix chronically flapping, and add missing coverage after incidents.

---

## 7. SLOs and Error Budgets

| SLO | Target | Window | Burn Alerts |
|---|---|---|---|
| API availability | 99.5% non-5xx | 30 days | 2% budget in 1h (SEV2), 10% in 6h (SEV3) |
| API latency | p95 < 300 ms for core actions | 30 days | 10% budget in 6h |
| Run success | > 98% excluding business rejections | 30 days | 2% budget in 1h |
| Scheduling overhead | p95 < 200 ms | 7 days | 10% budget in 6h |
| Approval notification delivery | > 99% within 1 min | 30 days | failure ratio > 5% for 10m |

When a burn alert fires, the on-call follows `runbook.md`, records the incident, and protects the remaining budget by reducing rollout or disabling non-essential features through flags. Do not raise the SLO to close an incident.

---

## 8. Retention, Sampling, and Access

| Data | Retention | Notes |
|---|---|---|
| Traces | 14 days hot, 30 days sampled archive | Errors and high-latency runs are always retained longer than routine traces. |
| Metrics | 13 months | Downsampled after 30 days. |
| Logs | 30 days | Security-relevant events also live in `audit_log`. |
| Audit log | Per tenant policy (default 1 year) | Authoritative and append-only (`data-model.md` §7). |
| Dashboards/alerts | Versioned in Git | Reviewed like code. |

- Head sampling keeps 100% of errors, `waiting` runs, and sandbox/approval events; tail sampling may drop routine successful traces.
- Telemetry access is role-based and audited. Support access to tenant-specific telemetry requires a ticket and is time-bound.
- Tenant-facing exports exclude internal hostnames, stack traces, and other tenants' identifiers.
- A deletion request covers traces/logs by identifier where the backend supports it; `audit_log` retention follows legal and tenant policy.

---

## 9. Revision Notes (v0.1)

- Initial observability specification covering signal principles, required trace attributes, span hierarchy, span events, structured logs, the metric catalogue, dashboards, alert rules and severity mapping, SLOs/error budgets, and retention/access.
- Aligns with `execution-model.md` run/node states, `node-spec.md` error codes, `quality-eval-prompts-slo-cost-spec.md` §4 targets, and the deployment configuration in `deployment.md`.
- Telemetry never contains secrets, prompts, model outputs, or unredacted personal data; identifiers provide correlation instead.
