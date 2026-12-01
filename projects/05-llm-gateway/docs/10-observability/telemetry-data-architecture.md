# Telemetry Data Architecture

## 1. Purpose

Separate operational telemetry from business usage data while preserving correlation.

## 2. Two Data Domains

```mermaid
flowchart LR
    Gateway[Rust LLM Gateway] --> OTel[OpenTelemetry]
    Gateway --> Usage[Usage and Cost records]
    OTel --> Collector[Collector]
    Collector --> Loki[(Loki)]
    Collector --> Prometheus[(Prometheus)]
    Collector --> Tempo[(Tempo)]
    Usage --> DB[(PostgreSQL)]
    DB --> Analytics[(Analytics store)]
```

## 3. Operational Telemetry

| Type | Store | Purpose |
|---|---|---|
| Logs | Loki | Event investigation |
| Metrics | Prometheus | Aggregation and alerting |
| Traces | Tempo | Latency and dependency analysis |
| Breaker state | Runtime + metrics | Operational state |
| Config apply status | PostgreSQL + metrics | Rollout visibility |

## 4. Business Usage Data

| Data | Store | Purpose |
|---|---|---|
| Usage records | PostgreSQL | Authoritative usage |
| Cost records | PostgreSQL / analytics | Reporting |
| Pricing versions | PostgreSQL | Cost calculation |
| Tenant reports | Analytics store | Aggregated analysis |
| Billing exports | External system | Invoicing input |

## 5. Correlation Fields

Both domains may carry:

1. `request_id`.
2. `trace_id`.
3. `tenant_id`.
4. `provider`.
5. `model`.
6. `configuration_version`.
7. `created_at`.

Neither domain may carry prompts, completions, credentials, or authorization headers by default.

## 6. Sampling Boundary

1. Trace sampling is permitted.
2. Log debug sampling is permitted.
3. Metrics aggregate naturally.
4. Usage records are never sampled.
5. Cost calculations are never approximated from sampled traces.
6. Audit events are never sampled.

## 7. Lifecycle

```text
Gateway event
    |
    ├── telemetry event -> queue -> collector -> telemetry stores
    |
    └── usage event -> outbox -> PostgreSQL -> analytics/reporting
```

A failed telemetry export must not prevent the usage event from being persisted.

## 8. Retention Direction

| Data | Direction |
|---|---|
| Debug logs | Short |
| Info logs | Medium |
| Metrics | Medium to long, downsampled |
| Traces | Short to medium |
| Audit logs | Long, policy-driven |
| Usage records | Long, policy-driven |
| Cost records | Long, policy-driven |

Exact retention periods remain an open policy decision.

## 9. Access Boundaries

| Data | Access |
|---|---|
| Operational telemetry | Platform operators; tenant-filtered views where authorized |
| Usage records | Authorized tenant and billing roles |
| Cost records | Authorized finance, platform, and tenant roles |
| Audit logs | Restricted administrators |
| Secrets | Never in telemetry stores |

## 10. Consistency

1. Usage records are eventually consistent with provider billing exports.
2. Operational metrics may lag request completion.
3. Admin views show data freshness.
4. Reports identify estimated cost values.

## 11. Related Documents

- `token-and-cost-tracking.md`
- `tenant-observability.md`
- `performance-and-reliability.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
