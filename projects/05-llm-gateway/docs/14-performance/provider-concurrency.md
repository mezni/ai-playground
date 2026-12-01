# Provider Concurrency

## 1. Purpose

Define provider-scoped concurrency, account and model restrictions, tenant allocation, streaming slot accounting, and failover headroom for `llm-gateway`.

Provider capacity is independent from gateway capacity. A gateway instance may have spare CPU while a provider account is saturated, or a provider may be ready while gateway permits are exhausted. The two limits are modeled, configured, and observed separately.

## 2. Capacity Domains

| Domain | Scope | Protects | Failure when exhausted |
|---|---|---|---|
| Gateway | Instance | Tokio and memory resources | 503 overload |
| Tenant | Tenant or organization | Fairness and contract isolation | 429 above contract or 503 overload |
| Provider | Provider adapter instance | Provider relationship and throughput | Bounded wait or policy-approved fallback |
| Account | Provider credential or billing account | Per-key provider limits | Select another allowed account or reject |
| Model | Provider model endpoint | Model-specific limits and cost | Bounded wait or alternate route |
| Streaming | Active stream slots | Long-lived connections and buffers | Reject before headers |
| Dependency | Database and Redis pools | Shared state services | Bounded wait then reject |

Acquisition order and permit ownership follow `docs/13-reliability/concurrency-management.md`.

## 3. Limit Model

```rust
pub struct ProviderCapacity {
    pub global_in_flight: usize,
    pub streaming_slots: usize,
    pub accounts: HashMap<AccountId, AccountCapacity>,
    pub models: HashMap<ModelId, usize>,
    pub failover_reserve: usize,
}

pub struct AccountCapacity {
    pub in_flight: usize,
    pub requests_per_minute: usize,
    pub tokens_per_minute: usize,
}
```

```toml
[providers.example.in_flight]
global = 128
streaming_slots = 64
failover_reserve = 16

[providers.example.accounts.primary]
max_in_flight = 80
requests_per_minute = 900
tokens_per_minute = 900000

[providers.example.models]
placeholder-model = 48
```

Values are illustrative; authoritative values are versioned configuration under `docs/09-configuration-management/configuration-schema.md`.

## 4. Account and Model Restrictions

1. Resolve the provider, account, and model from an immutable snapshot; see `docs/06-architecture/provider-capabilities.md`.
2. Enforce capability and allowlist rules before acquiring a provider permit.
3. Keep separate counters where the provider enforces limits per account or per model.
4. Apply weights for expensive operations, long contexts, and large embeddings instead of counting all requests equally.
5. Use token-aware limits where the provider publishes token-based quotas.
6. Remove an account or model from rotation when its health signal or local breaker says it is degraded; see `docs/13-reliability/provider-failover.md`.

## 5. Tenant Allocation

| Rule | Purpose |
|---|---|
| Per-tenant cap from published contract | Prevent one tenant from consuming all provider capacity |
| Reserved pool for administrative and health traffic | Protect control paths during saturation |
| Fair-share queue or weighted scheduler | Avoid starvation across tenants |
| Sum of tenant caps may exceed provider cap | Admission still enforces the provider limit |
| Distributed counters where multiple instances share an account | Keep aggregate in-flight below provider limit |

Tenant throughput decisions never override authentication, authorization, or quota decisions from `docs/04-api/api-architecture.md`.

## 6. Streaming Duration

A streaming permit is held from admission until the terminal outcome, not only until the first token.

```text
concurrent streams = stream arrival rate × mean stream duration
streaming_slots   >= concurrent streams at peak with headroom
```

1. Count active streams against both the provider and streaming limits.
2. Release the slot on completion, failure, idle timeout, total timeout, client disconnect, and shutdown drain.
3. Bound per-stream buffers as described in `streaming-performance.md`.
4. Do not admit a stream when only failover reserve remains.
5. Track streaming and non-streaming capacity separately because duration differs by an order of magnitude.

## 7. Retries and Failover Headroom

1. Retry attempts consume the same provider budget as the original operation.
2. Retry only within the remaining request deadline and retry budget from `docs/13-reliability/retry-budget.md`.
3. Failover to another provider or account is allowed only before the first public stream chunk.
4. Reserve capacity for failover; running provider pools at full utilization leaves no safe target for a failed request.
5. Validate the failover target's account and model limits before selecting it.
6. Provider throttling reduces effective capacity; it never creates an unbounded wait queue.
7. A circuit breaker removes a degraded target until a bounded recovery probe succeeds; see `docs/13-reliability/circuit-breaker-architecture.md`.

## 8. Observability

| Metric | Purpose |
|---|---|
| `gateway_provider_in_flight` | Observe active provider operations by provider and account |
| `gateway_provider_streams_active` | Observe streaming slots by provider and model |
| `gateway_provider_limit_wait_seconds` | Observe time spent waiting for provider capacity |
| `gateway_provider_throttled_total` | Count provider-issued throttles |
| `gateway_provider_failover_total` | Count policy-approved failovers |
| `gateway_provider_reserve_used` | Detect consumption of failover reserve |

Metrics use bounded labels and never include credentials, prompt content, or completion content. See `docs/10-observability/provider-monitoring.md` and `docs/18-operations/metrics-catalog.md`.

## 9. Acceptance

Provider concurrency is accepted when per-provider, per-account, per-model, per-tenant, and streaming limits are enforced simultaneously; failover reserve is preserved; retry attempts consume capacity; and provider saturation is distinguishable from gateway saturation in dashboards.

## 10. Related Documents

- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/09-configuration-management/configuration-schema.md`
- `docs/12-deployment/capacity-planning.md`
- `docs/13-reliability/provider-failover.md`
- `docs/13-reliability/concurrency-management.md`
- `backpressure-and-queues.md`
- `load-testing-strategy.md`
