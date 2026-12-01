# Performance Observability

## 1. Purpose

Define dashboards and bounded performance metrics that make gateway throughput, latency, streaming behavior, infrastructure health, and capacity headroom visible without leaking sensitive data or creating unbounded Prometheus cardinality.

## 2. Scope

1. Dashboard groups for gateway, provider, streaming, infrastructure, and capacity.
2. Metric boundaries between gateway overhead and provider execution time.
3. Label cardinality rules.
4. Symptom-based alerts and runbook linkage.
5. Validation of performance telemetry under load.

Telemetry standards are owned by `docs/10-observability/`; this document defines the performance view of those standards.

## 3. Principles

1. Measure gateway processing latency separately from provider latency.
2. Report p50, p95, and p99 from histograms with reviewed buckets.
3. Count active work with gauges, not reconstructed from logs.
4. Use bounded enum labels only.
5. Keep streaming metrics separate from non-streaming request metrics.
6. Keep capacity signals visible before they become incidents.
7. Link dashboards to `docs/18-operations/` runbooks.

## 4. Dashboard Groups

### 4.1 Gateway

| Panel | Signals | Purpose |
|---|---|---|
| Traffic | `gateway_http_requests_total` by `route`, `method`, `status_class` | Demand and error mix |
| Latency | `gateway_http_request_duration_seconds` p50, p95, p99 | End-to-end user-visible behavior |
| Overhead | Gateway processing stage histogram | Separates gateway cost from provider time |
| Concurrency | `gateway_http_requests_in_flight` | Admission and saturation state |
| Shedding | Rejection and timeout counters by bounded error category | Overload behavior |
| Configuration | Active snapshot version as a bounded gauge label value | Explains behavior changes |

### 4.2 Provider

| Panel | Signals | Purpose |
|---|---|---|
| Volume | `gateway_provider_requests_total` by `provider`, `model_family` | Provider demand and mix |
| Latency | `gateway_provider_duration_seconds` p50, p95, p99 | Provider performance |
| Errors | `gateway_provider_errors_total` by `error_code` | Failure taxonomy |
| Breakers | `gateway_provider_circuit_breaker_state` | Isolation state |
| Retries | `gateway_provider_retries_total`, `gateway_provider_fallbacks_total` | Amplification and failover visibility |
| Tokens and cost | `gateway_inference_input_tokens_total`, `gateway_inference_output_tokens_total`, usage records | Attribution and unit economics |

Provider dashboards must make it clear that autoscaling gateway replicas does not increase provider quota.

### 4.3 Streaming

| Panel | Signals | Purpose |
|---|---|---|
| Active streams | Gauge by bounded stream class | Occupancy and drain planning |
| Time to first token | Histogram with streaming flag | User-perceived start latency |
| Inter-token latency | Histogram with streaming flag | Generation smoothness |
| Stream duration | Histogram | Capacity modeling input |
| Buffer pressure | Queue depth and dropped or throttled events | Backpressure verification |
| Cancellations | Counter by bounded reason category | Client disconnect and cleanup |

Streaming metrics use a bounded `streaming` label such as `true` or `false`; they never carry per-stream identifiers.

### 4.4 Infrastructure

| Panel | Signals | Purpose |
|---|---|---|
| Compute | CPU utilization, steal time, load | Runtime and scheduler pressure |
| Memory | RSS, heap, allocation rate | Leak and limit detection |
| Tokio | Worker utilization, queue depth, blocking-pool depth | Runtime saturation |
| Network | Bytes in/out, connection count, fd usage | Socket and bandwidth limits |
| Database | Pool in-use, pool wait, query latency | Dependency saturation |
| Redis | Availability, latency, cache hit ratio | Degraded-mode triggers |
| Storage | Outbox depth and publication failures | Asynchronous persistence health |

### 4.5 Capacity

| Panel | Signals | Purpose |
|---|---|---|
| Headroom | Active requests and streams versus configured limits | Admission margin |
| Queues | Queue depth and wait-time histogram | Overload lead indicator |
| Provider concurrency | Permits held and waits by provider | Quota pressure |
| Pool saturation | DB, Redis, and HTTP pool utilization | Shared bottleneck detection |
| Scaling signals | Multi-signal autoscaling inputs | Explains replica changes |
| Cost rate | Infrastructure and provider spend rate by bounded category | Cost-performance review |

Capacity dashboards are the primary bridge between `capacity-planning.md`, `autoscaling-strategy.md`, and `cost-performance-optimization.md`.

## 5. Cardinality Policy

Never put these in Prometheus labels:

1. Request IDs, trace IDs, or stream IDs.
2. API keys, credentials, tokens, or secrets.
3. Prompts, completions, tool arguments, or payload excerpts.
4. Arbitrary tenant IDs, user IDs, or account identifiers.
5. URLs with query strings, raw model names with unbounded variants, or free-form error messages.

Allowed labels are bounded enums such as `method`, `route`, `status_class`, `provider`, `model_family`, `error_category`, `streaming`, `stage`, `pool`, and `outcome`.

```text
Accepted:
gateway_http_requests_total{route="chat_completions",method="POST",status_class="2xx"}

Rejected:
gateway_http_requests_total{request_id="...",api_key="...",prompt="...",tenant_id="..."}
```

Use traces, sampled logs, and access-controlled analytical storage for per-request investigation. Exemplars must not leak sensitive attributes. See `../10-observability/metrics-strategy.md` and `../18-operations/observability-security.md` where applicable.

## 6. Alerting

| Alert condition | Window | Response |
|---|---|---|
| Gateway p99 overhead above budget | Sustained | Check profile, runtime, and dependency waits |
| Active streams near configured limit | Sustained | Check capacity headroom and drain policy |
| Queue wait above SLO | Sustained | Check admission, pools, and provider concurrency |
| Provider error rate above threshold | Sustained | Check breaker, failover, and provider status |
| RSS grows monotonically during steady load | Soak window | Trigger leak investigation |
| Provider cost rate above budget | Rolling period | Review traffic, model mix, and policy |

Alert on symptoms and sustained windows, not single samples. Link each alert to an operational runbook in `../18-operations/`.

## 7. Data Flow

```mermaid
flowchart LR
  A[Instrumented gateway] --> B[Prometheus scraping]
  B --> C[Performance dashboards]
  B --> D[Alert rules]
  C --> E[Capacity review]
  D --> F[Runbooks]
  A --> G[Traces and logs]
  G --> H[Per-request investigation]
```

## 8. Validation

| Check | Requirement |
|---|---|
| Metric names | Match `../10-observability/metrics-strategy.md` |
| Label set | Bounded, documented, and sensitive-value free |
| Histograms | Buckets reviewed against workload latency |
| Dashboards | Render during simulated peak, overload, and provider failure |
| Alerts | Fire in controlled tests and remain quiet during normal variance |
| Overhead | Metric recording cost remains within benchmark tolerance |

## 9. Related Documents

- `README.md`
- `latency-budgets.md`
- `stress-and-soak-testing.md`
- `profiling-and-diagnostics.md`
- `capacity-planning.md`
- `autoscaling-strategy.md`
- `cost-performance-optimization.md`
- `../10-observability/README.md`
- `../10-observability/performance-and-reliability.md`
- `../13-reliability/reliability-observability.md`
- `../18-operations/metrics-catalog.md`
