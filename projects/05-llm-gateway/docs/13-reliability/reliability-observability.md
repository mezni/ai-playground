# Reliability Observability

## 1. Purpose

Extend the Step 21 metrics catalog with reliability-specific signals and one standardized failure taxonomy so that failures, retries, isolation, degradation, and recovery are measured consistently.

This document defines what to record. Operational alert routing remains in `docs/18-operations/alerting-strategy.md`.

## 2. Relationship to Step 21

| Step 21 area | Reliability extension |
|---|---|
| HTTP and inference metrics | Add failure family and failure code classification |
| Provider metrics | Add retry, failover, fallback, timeout, and breaker metrics |
| Streaming metrics | Add interruption, cancellation, and recovery measurements |
| Infrastructure metrics | Add dependency outage, config freshness, coordination, and region signals |
| Cardinality rules | Enforce one bounded label vocabulary across all reliability metrics |

Existing metric names remain canonical where already defined in `docs/10-observability/metrics-strategy.md` and `docs/18-operations/metrics-catalog.md`.

## 3. Failure Classification Principles

1. Classify the gateway outcome, not the raw provider response body.
2. Keep operational severity separate from retryability and SLO accounting.
3. Use a small, closed set of families and codes.
4. Record the final logical request outcome and each recovery attempt separately.
5. Never place identifiers or sensitive content in Prometheus labels.
6. Use logs and traces for per-request investigation, with redaction enforced.

```mermaid
flowchart LR
    Signal[Failure signal] --> Classify[GatewayFailure taxonomy]
    Classify --> Metrics[Bounded-label metrics]
    Classify --> Logs[Correlated logs and traces]
    Classify --> SLO[SLO accounting]
```

## 4. GatewayFailure Taxonomy

| Family | Code | Retryable | Counts toward user-facing SLO | Owner |
|---|---|---|---|---|
| `CLIENT` | `INVALID_REQUEST` | No | Excluded | API |
| `CLIENT` | `AUTHENTICATION_FAILED` | No | Excluded | Security |
| `CLIENT` | `AUTHORIZATION_FAILED` | No | Excluded | Security |
| `CLIENT` | `POLICY_REJECTED` | No | Excluded; tracked separately | Policy |
| `CLIENT` | `CLIENT_CANCELLED` | No | Excluded; tracked separately | API |
| `TIMEOUT` | `PROVIDER_TIMEOUT` | Conditionally | Included in end-to-end inference | Provider Integrations |
| `TIMEOUT` | `DEADLINE_EXCEEDED` | No | Included | Runtime |
| `TIMEOUT` | `BACKPRESSURE_TIMEOUT` | Conditionally | Included | Runtime |
| `PROVIDER` | `PROVIDER_UNAVAILABLE` | Conditionally | Included | Provider Integrations |
| `PROVIDER` | `PROVIDER_RATE_LIMITED` | Conditionally | Included | Provider Integrations |
| `PROVIDER` | `PROVIDER_ERROR` | Conditionally | Included | Provider Integrations |
| `BUDGET` | `RETRY_BUDGET_EXHAUSTED` | No | Included | Runtime |
| `BUDGET` | `FAILOVER_EXHAUSTED` | No | Included | Routing |
| `ISOLATION` | `CIRCUIT_OPEN` | No | Included as gateway rejection | Runtime |
| `ISOLATION` | `BULKHEAD_REJECTED` | No | Included as gateway rejection | Runtime |
| `ISOLATION` | `LOAD_SHED` | No | Included as gateway rejection | Runtime |
| `ISOLATION` | `QUEUE_OVERFLOW` | No | Included as gateway rejection | Runtime |
| `STREAM` | `STREAM_INTERRUPTED` | Before first token only | Included | Streaming |
| `IDEMPOTENCY` | `DUPLICATE_SUPPRESSED` | No | Excluded; tracked separately | Runtime |
| `DEPENDENCY` | `DATABASE_UNAVAILABLE` | No | Included | Platform |
| `DEPENDENCY` | `CACHE_UNAVAILABLE` | Under bounded policy | Included when inference fails | Platform |
| `DEPENDENCY` | `SECRET_UNAVAILABLE` | No | Included | Security |
| `DEPENDENCY` | `CONFIG_STALE` | No | Included when security-critical | Configuration |
| `DEPENDENCY` | `COORDINATION_FENCED` | No | Included when work is rejected | Platform |
| `INTERNAL` | `INTERNAL_ERROR` | No | Included | Runtime |
| `INTERNAL` | `UNKNOWN` | No | Included and investigated | Runtime |

`PROVIDER_ERROR` is a normalized category derived from a bounded provider status class. Raw provider error bodies are never stored in labels, alerts, or taxonomy values.

```rust
pub enum GatewayFailure {
    InvalidRequest,
    AuthenticationFailed,
    AuthorizationFailed,
    PolicyRejected,
    ClientCancelled,
    ProviderTimeout,
    DeadlineExceeded,
    BackpressureTimeout,
    ProviderUnavailable,
    ProviderRateLimited,
    ProviderError,
    RetryBudgetExhausted,
    FailoverExhausted,
    CircuitOpen,
    BulkheadRejected,
    LoadShed,
    QueueOverflow,
    StreamInterrupted,
    DuplicateSuppressed,
    DatabaseUnavailable,
    CacheUnavailable,
    SecretUnavailable,
    ConfigStale,
    CoordinationFenced,
    InternalError,
    Unknown,
}
```

## 5. Label Vocabulary

| Label | Allowed values | Notes |
|---|---|---|
| `provider` | Registered provider identifier | Bounded adapter registry |
| `public_model` | Registered public model identifier | Not a raw client-supplied string |
| `operation` | Bounded operation enum | `chat`, `stream`, `admin`, and similar |
| `route_template` | Registered route template | No concrete paths with identifiers |
| `failure_family` | Taxonomy family | Closed enum |
| `failure_code` | Taxonomy code | Closed enum |
| `attempt_class` | `initial`, `retry`, `failover`, `fallback`, `probe` | Bounded enum |
| `outcome` | `success`, `failure`, `suppressed`, `rejected` | Bounded enum |
| `state` | `CLOSED`, `OPEN`, `HALF_OPEN` | Bounded enum |
| `pool` | Registered bulkhead pool | Bounded enum |
| `policy` | Registered policy name | Bounded enum |
| `scope_class` | Configuration class | Bounded enum |
| `region` | Deployed region name | Bounded deployment topology |
| `deployment_group` | Deployment cohort | Bounded topology |
| `lease_kind` | Registered lease type | Bounded enum |

Never use `request_id`, `trace_id`, raw tenant identifiers, user identifiers, API keys, credential references, prompts, completions, or raw provider error bodies as Prometheus labels. Trace IDs belong only in exemplars or correlated logs where access is controlled.

## 6. Failure and Recovery Metrics

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_failure_total` | Counter | `failure_family`, `failure_code`, `operation`, `outcome` |
| `gateway_recovery_duration_seconds` | Histogram | `failure_family`, `operation`, `outcome` |
| `gateway_deadline_exceeded_total` | Counter | `operation`, `stage`, `failure_code` |
| `gateway_retries_total` | Counter | `provider`, `operation`, `attempt_class`, `failure_family`, `outcome` |
| `gateway_retry_budget_exhausted_total` | Counter | `provider`, `deployment_group`, `policy` |
| `gateway_failovers_total` | Counter | `from_provider`, `to_provider`, `operation`, `outcome` |
| `gateway_fallbacks_total` | Counter | `provider`, `public_model`, `operation`, `outcome` |
| `gateway_idempotency_duplicates_total` | Counter | `operation`, `outcome` |

A successful retry increments `gateway_retries_total` but does not increment `gateway_failure_total` for the logical request. Budget exhaustion and failover exhaustion are final outcomes and increment both.

## 7. Isolation and Backpressure Metrics

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_provider_circuit_breaker_state` | Gauge | `provider`, `region`, `deployment_group`, `state` |
| `gateway_circuit_breaker_transitions_total` | Counter | `provider`, `region`, `from_state`, `to_state` |
| `gateway_bulkhead_rejections_total` | Counter | `pool`, `provider`, `tenant_class` |
| `gateway_concurrency_in_use` | Gauge | `pool`, `provider`, `region` |
| `gateway_queue_depth` | Gauge | `queue`, `region` |
| `gateway_load_shed_total` | Counter | `policy`, `operation`, `outcome` |
| `gateway_backpressure_wait_seconds` | Histogram | `pool`, `operation` |
| `gateway_stream_interrupted_total` | Counter | `provider`, `public_model`, `failure_family` |
| `gateway_cancellations_total` | Counter | `operation`, `stage`, `outcome` |

`tenant_class` is a bounded class such as `standard`, `priority`, or `internal`; it is not a tenant identifier.

## 8. Recovery and Coordination Metrics

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_config_snapshot_applied_total` | Counter | `scope_class`, `outcome` |
| `gateway_config_snapshot_rejections_total` | Counter | `scope_class`, `failure_category` |
| `gateway_config_snapshot_age_seconds` | Gauge | `scope_class`, `region` |
| `gateway_config_reconciliations_total` | Counter | `scope_class`, `outcome` |
| `gateway_config_stale_instances` | Gauge | `scope_class`, `region` |
| `gateway_lock_acquisitions_total` | Counter | `lease_kind`, `region`, `outcome` |
| `gateway_lease_renewal_failures_total` | Counter | `lease_kind`, `region` |
| `gateway_fence_rejections_total` | Counter | `lease_kind`, `region`, `outcome` |

## 9. Region and Durability Metrics

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_db_replica_lag_seconds` | Gauge | `region`, `replica_role` |
| `gateway_outbox_oldest_event_age_seconds` | Gauge | `region`, `workflow` |
| `gateway_usage_reconciliation_lag_seconds` | Gauge | `region`, `workflow` |
| `gateway_region_failover_total` | Counter | `from_region`, `to_region`, `outcome` |
| `gateway_global_quota_adjustments_total` | Counter | `policy`, `outcome` |
| `gateway_residency_denials_total` | Counter | `policy`, `region`, `outcome` |

Canonical outbox metric names from `docs/18-operations/metrics-catalog.md` remain authoritative; this table adds reliability-specific age and reconciliation views.

## 10. Accounting Rules

1. Authentication, authorization, validation, and policy rejections are excluded from gateway-failure SLOs but remain observable.
2. Provider failures count when the gateway cannot complete the logical request.
3. Retry and failover attempts are separate observations; only the final outcome counts once.
4. Load shedding, bulkhead rejection, and queue overflow count as gateway rejections.
5. Duplicate suppression is not a failure.
6. Client cancellation is excluded; stream interruption is tracked separately.
7. Declared experiments are tagged in logs and traces and reported separately, never silently hidden from SLO accounting.
8. Each `failure_code` has one owner from the taxonomy table.

## 11. Security and Cardinality Controls

| Control | Requirement |
|---|---|
| Label admission | Validate labels against the closed vocabulary at instrumentation time |
| Redaction | Strip sensitive content before error classification |
| Error mapping | Map provider responses to normalized codes and status classes |
| Logs and traces | Correlate by request identifier with restricted access and retention |
| Alert payloads | Include only taxonomy fields and bounded labels |
| Dashboards | Aggregate by family, code, provider, operation, region, and policy |

No alert, dashboard, or metric may contain prompts, completions, API keys, credentials, raw tenant identifiers, or raw provider error bodies.

## 12. Testing

| Level | Requirement |
|---|---|
| Unit | Every `GatewayFailure` maps to one family, code, and owner |
| Unit | Label validator rejects forbidden and unbounded labels |
| Integration | Retry success does not increment logical failure count |
| Integration | Budget exhaustion increments final failure count |
| Security | Redaction removes sensitive content from taxonomy output |
| Operational | Dashboards use documented metric and label names |
| Operational | Alert payloads contain no sensitive fields |

## 13. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-03 | Prometheus-compatible metrics | Proposed |
| DEC-024-01 | Failure taxonomy | Proposed |
| ADR-024-13 | Chaos engineering | Proposed |

## 14. Related Documents

- `docs/10-observability/metrics-strategy.md`
- `docs/10-observability/slis-slos-error-budgets.md`
- `docs/11-security/README.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/alerting-strategy.md`
- `configuration-recovery.md`
- `distributed-coordination.md`
- `multi-region-reliability.md`
- `reliability-sli-slo.md`
