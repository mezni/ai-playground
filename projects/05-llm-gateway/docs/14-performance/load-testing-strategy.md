# Load Testing Strategy

## 1. Purpose

Define realistic k6 workload simulation for `llm-gateway` using a controlled provider, representative fixtures, and clear attribution of gateway overhead.

Load tests validate end-to-end behavior that Criterion cannot: admission, queues, pools, streaming duration, backpressure, and resource limits.

## 2. Scenario Model

| Scenario | Shape | Purpose |
|---|---|---|
| Baseline | Steady expected RPS, mixed workloads | Confirm steady-state SLOs |
| Peak | Contracted peak RPS and concurrency | Validate limits and headroom |
| Streaming-heavy | High stream ratio with long durations | Validate slot and buffer behavior |
| Overload | Arrival above admitted capacity | Validate 429 and 503 behavior |
| Spike | Short burst above peak | Validate bounded queues |
| Soak | Long duration at moderate load | Detect leaks and drift |

Stress, spike, and soak details are in `stress-and-soak-testing.md`. All scenarios derive traffic dimensions from `workload-modeling.md`.

## 3. Controlled Provider

1. Use a controlled mock provider endpoint for reproducible latency, pacing, and failure injection.
2. Never use real provider credentials or billable accounts for load tests.
3. Configure first-event latency, inter-token delay, error rate, and throttling signals explicitly.

```toml
[mock_provider]
first_event_ms = 120
inter_token_ms = 25
error_rate = 0.01
throttle_rate = 0.005
```

4. Record mock start and end timestamps for every operation.
5. Confirm the mock does not become the bottleneck before interpreting gateway results.
6. Run a separate set of tests against a real provider only as an explicitly approved capacity exercise.

## 4. Representative Payloads

| Dimension | Examples |
|---|---|
| Request size | Small chat, long context, tool-calling, embeddings |
| Response shape | Short answer, long generation, tool calls, usage-only |
| Stream ratio | Non-streaming and streaming variants |
| Tenants | Multiple tenants with distinct contracts |
| Identity | Dedicated test identities supplied through environment variables |
| Idempotency | Unique key per logical iteration |

Store payloads as fixtures and reference them through environment variables. Never embed credentials, prompt text, or completion text in test source.

## 5. k6 Scenario

```javascript
import http from "k6/http";
import { check } from "k6";

const BASE_URL = __ENV.GATEWAY_BASE_URL;
const TOKEN = __ENV.GATEWAY_ACCESS_TOKEN;
const PAYLOAD = JSON.parse(open(__ENV.PAYLOAD_FIXTURE || "./fixtures/chat.json"));
const STREAM = __ENV.STREAM === "true";

export const options = {
  scenarios: {
    normal: {
      executor: "constant-arrival-rate",
      rate: Number(__ENV.TARGET_RPS || 10),
      timeUnit: "1s",
      duration: __ENV.TEST_DURATION || "5m",
      preAllocatedVUs: Number(__ENV.VUS || 20),
      maxVUs: Number(__ENV.MAX_VUS || 100),
    },
  },
};

export default function () {
  const body = Object.assign({}, PAYLOAD, { stream: STREAM });
  const response = http.post(`${BASE_URL}/v1/chat/completions`, JSON.stringify(body), {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
  });
  check(response, { "2xx response": (r) => r.status >= 200 && r.status < 300 });
}
```

For streaming scenarios, pair this arrival model with an SSE-aware client or extension that timestamps the first and subsequent `data:` events. Gateway-side `gateway_stream_time_to_first_token_seconds` and `gateway_stream_inter_token_seconds` from `streaming-performance.md` remain the primary source for attribution.

## 6. Attributing Latency

```text
observed_client_latency = queue wait + gateway processing + provider latency + network
gateway_overhead        = observed_latency - mock_provider_latency - estimated_network
```

1. Prefer stage-level telemetry from `docs/10-observability/distributed-tracing.md` over subtraction alone.
2. Compare TTFT separately from total stream duration.
3. Compare streaming and non-streaming runs with identical payloads and arrival rates.
4. Attribute 429 and 503 responses to their owning limit using the metrics in `backpressure-and-queues.md`.
5. Report p50, p95, and p99; include active streams, buffered bytes, pool waits, and queue depth.
6. Correlate test windows with gateway metrics using `docs/18-operations/metrics-catalog.md`.

## 7. Quota Measurement Mistakes

1. Do not treat 429 or 503 responses as successful throughput.
2. Do not reuse one test credential across all VUs if per-key limits are active; it measures the key limit, not gateway capacity.
3. Do not run against shared quotas or production billing accounts.
4. Do not carry counters between runs; use isolated tenants and a documented scoped reset procedure.
5. Do not reuse a fixed idempotency key across iterations; it suppresses real work.
6. Do not assume a mock provider's configured latency equals its observed latency under load.
7. Do not report provider throughput as gateway throughput.
8. Do not ignore rate-limit windows that outlive the test duration.

## 8. Acceptance

Load testing is accepted when scenarios cover streaming and non-streaming traffic, a controlled provider supplies reproducible latency, payloads are representative, gateway overhead is separated from provider latency, and quota effects are explicitly excluded from capacity conclusions.

## 9. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/10-observability/performance-and-reliability.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/13-reliability/load-shedding.md`
- `docs/15-testing/testing-strategy.md`
- `docs/15-testing/coverage-and-quality-metrics.md`
- `benchmarking-strategy.md`
- `capacity-planning.md`
- `provider-concurrency.md`
- `stress-and-soak-testing.md`
