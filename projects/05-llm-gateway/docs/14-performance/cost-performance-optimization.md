# Cost-Performance Optimization

## 1. Purpose

Define how `llm-gateway` balances infrastructure efficiency, supporting-service cost, and external provider inference spend while preserving latency, reliability, and security guarantees.

## 2. Scope

1. Separate cost domains and attribution.
2. Unit economics and measurement boundaries.
3. Trade-off analysis.
4. Guardrails against false savings.
5. Optimization workflow and review cadence.

## 3. Cost Domains

Track these domains separately in every review:

| Domain | Examples | Primary levers |
|---|---|---|
| Gateway infrastructure | Application replicas, CPU, memory, load balancers, egress | Right-sizing, pooling, limits, autoscaling floors |
| Supporting infrastructure | PostgreSQL, Redis, object storage, observability backend, backups | Retention, sampling, query efficiency, cache policy |
| External provider inference | Input tokens, output tokens, model tier, tool calls, provider-specific fees | Routing policy, bounded caching, stream admission, budgets |

Do not collapse provider inference into infrastructure cost. A gateway that is cheap to run can still be the most expensive part of the system if it drives token spend.

## 4. Unit Economics

```text
gateway_cost_per_request = gateway_infra_cost / successful_requests
support_cost_per_request = supporting_infra_cost / successful_requests
provider_cost_per_request = provider_inference_cost / successful_requests
total_cost_per_request = gateway + support + provider cost per request
```

Also track:

| Metric | Use |
|---|---|
| Cost per 1K input tokens | Provider efficiency and prompt growth |
| Cost per 1K output tokens | Completion length and stream duration |
| Cost per active stream-hour | Long-lived stream capacity planning |
| Gateway overhead milliseconds per request | Whether gateway optimization is material |
| Provider share of total cost | Where optimization effort should focus |
| Cost per successful request after retries | Amplification and failure cost |

Use usage records, `gateway_inference_input_tokens_total`, `gateway_inference_output_tokens_total`, and bounded routing labels from `../10-observability/token-and-cost-tracking.md`. Never put prompts, completions, API keys, request IDs, or arbitrary tenant identifiers into metric labels.

## 5. Trade-Off Table

| Change | Gateway effect | Supporting effect | Provider effect | Risk |
|---|---|---|---|---|
| Reduce gateway replica CPU | Lower infra cost | No direct change | Retries and longer streams may raise token cost | False saving |
| Increase gateway replicas | Higher infra cost | More DB and Redis connections | More concurrent provider calls | Quota and cost amplification |
| Reuse HTTP connections | Lower CPU and sockets | No direct change | Fewer connection failures | Stale connections need health handling |
| Bound request and stream buffers | Lower peak memory | Lower persistence load | May reject large work earlier | More explicit rejections |
| Cache with bounded staleness | Slight CPU and memory cost | Redis cost | Fewer provider calls | Staleness policy must be explicit |
| Increase provider concurrency | Higher throughput | No direct change | More rate limits and spend | Breaches quota |
| Tighter timeouts | Faster resource release | Fewer long transactions | Fewer tokens per attempt; more retries | Quality and retry amplification |
| Model fallback to cheaper tier | No gateway saving | No direct change | Lower token cost | Output quality changes |
| Increase log and trace sampling | Higher CPU and storage cost | Higher observability cost | No direct change | Data volume and privacy exposure |
| Reduce observability sampling | Lower support cost | Faster diagnosis loss | No direct change | Longer incident duration |
| Compression | Higher CPU | Lower egress cost | No direct change | Tail latency effect |

## 6. False-Saving Warning

Reducing gateway CPU while provider token cost rises is not an optimization unless total cost per successful request falls and SLOs remain satisfied.

Example:

```text
Before:
gateway cost = 100 units
provider cost = 400 units
total = 500 units

After gateway CPU reduction:
gateway cost = 70 units
provider cost = 470 units
total = 540 units
```

The gateway saved 30 units, but retries, longer streams, or duplicated output added 70 provider units. Treat this as a regression. Review `latency-budgets.md`, `provider-concurrency.md`, and `regression-testing.md` before declaring success.

## 7. Optimization Workflow

```mermaid
flowchart LR
  A[Measure by cost domain] --> B[Identify unit economics]
  B --> C[Profile bottleneck]
  C --> D[Propose bounded change]
  D --> E[Run load and cost test]
  E --> F{SLO and total cost improved?}
  F -->|No| G[Reject or revise]
  F -->|Yes| H[Update baseline]
```

1. Establish baselines with production-like synthetic workloads.
2. Attribute cost to gateway, support, and provider domains.
3. Profile before optimizing, as required by `profiling-and-diagnostics.md`.
4. Change one lever at a time.
5. Validate latency, error rate, reliability, and total cost.
6. Update capacity and autoscaling inputs.
7. Publish the result in the operational cost review.

## 8. Guardrails

1. Never bypass authentication, authorization, budget enforcement, or tenant isolation to save cost.
2. Keep caches bounded and staleness policies explicit.
3. Keep provider budgets and concurrency ceilings active during experiments.
4. Use synthetic traffic for cost experiments unless spend is explicitly approved.
5. Preserve security and reliability telemetry needed for incident response.
6. Do not store sensitive payload content in metrics or cost labels.
7. Record model and provider mix changes as part of every cost comparison.

## 9. Related Documents

- `README.md`
- `performance-requirements.md`
- `latency-budgets.md`
- `capacity-planning.md`
- `autoscaling-strategy.md`
- `profiling-and-diagnostics.md`
- `performance-observability.md`
- `regression-testing.md`
- `../10-observability/token-and-cost-tracking.md`
- `../12-deployment/capacity-planning.md`
- `../18-operations/llm-usage-and-cost-monitoring.md`
