# Latency Budgets

## 1. Purpose

Define stage boundaries, attribution rules, and illustrative latency budgets for `llm-gateway`.

The gateway must separate gateway processing latency from provider execution latency. Provider execution is measured separately and is never included in gateway overhead SLOs, although it is included in end-to-end duration.

The stage budgets below are illustrative engineering hypotheses, not formal SLOs. The external API latency SLO is p95 under 300 ms in `../18-operations/slo-sli-error-budget.md`; the internal gateway overhead hypothesis is p95 under 50 ms in `../01-discovery/requirements/non-functional-requirements.md`.

## 2. Stage Attribution

| Stage | Owner | Included | Excluded |
|---|---|---|---|
| Authentication | Gateway | Credential validation and tenant context resolution | Provider work |
| Rate limit | Gateway | Quota check, policy evaluation, counter interaction | Provider work |
| Routing | Gateway | Snapshot selection, model or provider route choice | Provider generation |
| Queue wait | Gateway | Waiting for gateway, tenant, or provider permit | Permit-held execution |
| Dispatch | Gateway | Request construction, header injection from env-backed references, adapter handoff | Provider response wait |
| Provider execution | Provider adapter | Provider connection, provider queue, generation, stream transfer | Gateway auth, routing, and finalization |
| TTFT | Shared boundary | Gateway stages plus provider first event | Later stream chunks |
| Inter-token latency | Shared boundary | Gateway forwarding plus provider pacing between chunks | First-event latency |
| Usage finalization | Gateway | Token accounting, persistence, telemetry emission | Provider generation |
| End-to-end duration | Gateway | All stages from admission to terminal response | Work after terminal response |

## 3. Request Timeline

```mermaid
sequenceDiagram
  participant C as Client
  participant G as Gateway
  participant P as Provider
  C->>G: Request
  G->>G: Authenticate
  G->>G: Rate limit
  G->>G: Route
  G->>G: Queue wait
  G->>P: Dispatch
  P-->>G: Provider execution
  G->>G: Usage finalization
  G-->>C: Terminal response
```

## 4. Non-Streaming Budget

All budgets below are illustrative hypotheses to validate with `benchmarking-strategy.md` and `load-testing-strategy.md`. They are not guarantees.

| Stage | P95 hypothesis | Cumulative hypothesis | Measurement |
|---|---:|---:|---|
| Authentication | 1 ms | 1 ms | `gateway.auth.duration` |
| Rate limit | 2 ms | 3 ms | `gateway.rate_limit.duration` |
| Routing | 1 ms | 4 ms | `gateway.routing.duration` |
| Queue wait | 2 ms | 6 ms | `gateway.queue_wait.duration` |
| Dispatch | 2 ms | 8 ms | `gateway.dispatch.duration` |
| Provider execution | Route-specific | Not added to gateway overhead | `provider.execution.duration` |
| Usage finalization | 3 ms | 11 ms gateway-only | `gateway.usage_finalization.duration` |
| End-to-end duration | Provider plus gateway | Reported separately | `request.end_to_end.duration` |

Queue wait is reported before dispatch so admission delay is not misattributed to provider latency. If the remaining deadline is smaller than the queue budget, the request is shed according to `../13-reliability/load-shedding.md`.

## 5. Streaming Budget

| Stage | P95 hypothesis | Boundary |
|---|---:|---|
| Gateway pre-provider work | 8 ms | Admission through dispatch |
| Provider TTFT | Route-specific observation | Dispatch to first provider event |
| TTFT gateway portion | 2 ms | First provider event to first public chunk |
| Provider inter-token latency | Route-specific observation | Consecutive provider events |
| Inter-token gateway portion | 1 ms | Provider event to outbound chunk |
| Usage finalization | 5 ms | Terminal provider outcome to recorded usage |
| End-to-end stream duration | `TTFT + chunk_count × inter_token + finalization` | Admission to terminal outcome |

TTFT and inter-token latency are reported as combined user-observed values plus gateway-only portions. This preserves the separation between gateway processing latency and provider execution latency.

## 6. Embeddings and Tool Calling

| Workload | Budget treatment |
|---|---|
| Embeddings | No TTFT or inter-token budget; provider execution and gateway serialization are separate |
| Tool calling | Budget is the sum of bounded attempts plus gateway orchestration between attempts |
| Tool rounds | Each round inherits the parent deadline and has its own provider execution span |
| Retry and fallback | Time is attributed to the attempt that consumed it, with retry overhead reported separately |

Attempt count is bounded by policy in `../13-reliability/retry-budget.md`; unbounded tool loops are a workload-model defect.

## 7. Usage and Finalization

1. Usage finalization starts after the terminal provider outcome or terminal gateway failure.
2. Streaming streams record partial usage according to `../10-observability/token-and-cost-tracking.md`.
3. Finalization must not block response completion beyond its budget; persistence follows the bounded outbox policy in `../06-architecture/event-driven-communication.md`.
4. Late provider events after a terminal outcome are ignored.
5. Finalization latency is measured separately from provider execution latency and end-to-end duration.

## 8. Instrumentation Requirements

| Requirement | Rule |
|---|---|
| Span boundaries | One span per stage in the attribution table |
| Percentiles | P50, p95, and p99 from reviewed histograms |
| Labels | Bounded enums only; no identifiers, payloads, or secret values |
| Streaming flag | Separate non-streaming and streaming distributions |
| Provider dimension | Provider family and route class, not raw endpoint variants |
| Error dimension | Bounded error category from `../06-architecture/error-handling.md` |

Follow `../10-observability/metrics-strategy.md` and `performance-observability.md` for metric naming and cardinality.

## 9. Validation

1. Use Criterion component benchmarks for gateway-owned stages.
2. Use k6 scenarios from `workload-modeling.md` for end-to-end behavior.
3. Hold provider execution constant when testing gateway regressions.
4. Raise provider latency independently to verify gateway SLOs remain stable.
5. Review budgets after workload, route, or provider mix changes.

## 10. Related Documents

- `README.md`
- `performance-requirements.md`
- `workload-modeling.md`
- `streaming-performance.md`
- `performance-observability.md`
- `benchmarking-strategy.md`
- `load-testing-strategy.md`
- `../04-api/streaming-and-sse.md`
- `../06-architecture/provider-integration-architecture.md`
- `../10-observability/performance-and-reliability.md`
- `../13-reliability/timeout-and-deadline-management.md`
- `../18-operations/slo-sli-error-budget.md`
