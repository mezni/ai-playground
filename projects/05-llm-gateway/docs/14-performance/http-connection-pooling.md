# HTTP Connection Pooling

## 1. Purpose

Define provider HTTP transport ownership, reuse, and bounded pool settings for `llm-gateway`.

Clients are shared process-wide per provider failure domain and built once from an immutable configuration snapshot. Provider execution latency is measured inside the adapter and separately from gateway processing latency.

## 2. Ownership Boundaries

```mermaid
flowchart LR
  D[Domain provider port] --> A[Provider adapter]
  A --> C[Shared reqwest client]
  C --> F[Provider failure domain]
```

The domain layer defines provider ports and domain types. It must not depend on `reqwest`. Only the provider adapter owns `reqwest::Client`, transport errors, headers, and response streaming details.

```rust
pub trait ProviderPort: Send + Sync {
    async fn complete(
        &self,
        request: CompletionRequest,
    ) -> Result<CompletionResponse, ProviderError>;
}
```

```rust
#[derive(Clone)]
pub struct HttpProviderAdapter {
    client: reqwest::Client,
    endpoint: reqwest::Url,
}
```

`CompletionRequest`, `CompletionResponse`, and `ProviderError` are gateway-owned types with no adapter-specific fields.

## 3. Failure Domain Definition

| Key component | Reason |
|---|---|
| Provider identity | Different quotas, contracts, and error behavior |
| Endpoint family | Separate hosts, regions, or data-residency paths |
| Credential scope | Prevents identity mixing across tenants or deployments |
| Proxy and TLS posture | Different route and trust settings require separate clients |
| Protocol mode | HTTP/2 and HTTP/1.1 pools have different behavior |

A client belongs to exactly one failure domain. Tenant isolation and authorization are enforced before adapter selection; connection reuse never bypasses policy.

## 4. Connect, Idle, and Timeout Settings

Settings are versioned configuration per failure domain. Values below are illustrative hypotheses to validate with load, stress, and soak tests; they are not guarantees.

| Setting | Purpose | Hypothesis |
|---|---|---|
| `connect_timeout` | Bound TCP connection setup | 2 s |
| `pool_idle_timeout` | Retain reusable idle connections without indefinite retention | 60 s |
| `pool_max_idle_per_host` | Bound idle sockets per host | 20 |
| `request_timeout` | Bound a single provider attempt | Route-specific deadline |
| `tcp_keepalive` | Detect dead connections during long-lived reuse | 30 s |
| `http2_keep_alive_interval` | Maintain HTTP/2 connection health | 30 s |
| `pool_acquire_timeout` | Fail fast when no connection is available | Remaining request deadline |

Timeout hierarchy follows `../13-reliability/timeout-and-deadline-management.md`. A wait for a pooled connection is gateway processing latency; provider response duration remains a separate metric.

## 5. Client Construction

```rust
impl HttpProviderAdapter {
    pub fn new(settings: &ProviderHttpSettings) -> Result<Self, ProviderBuildError> {
        let client = reqwest::Client::builder()
            .connect_timeout(settings.connect_timeout)
            .pool_idle_timeout(settings.pool_idle_timeout)
            .pool_max_idle_per_host(settings.pool_max_idle_per_host)
            .timeout(settings.request_timeout)
            .tcp_keepalive(settings.tcp_keepalive)
            .build()?;

        Ok(Self {
            client,
            endpoint: settings.endpoint.clone(),
        })
    }
}
```

1. Construct clients at startup and after validated configuration reloads.
2. Clone client handles into adapters; cloning a `reqwest::Client` reuses the same pool.
3. Never construct a client per request.
4. Drain old clients gracefully after in-flight requests finish.
5. Rebuild affected clients only for the changed failure domain.

## 6. Authentication and Header Injection

Authorization values are injected from environment-backed secret references such as `PROVIDER_AUTH_HEADER_FROM_ENV`. No literal scheme, token value, or credential is stored in code, configuration files, traces, or metrics.

```rust
let request = self
    .client
    .post(self.endpoint.clone())
    .header(self.auth.header_name(), self.auth.header_value_from_env()?)
    .json(&payload);
```

Header construction is gateway dispatch time. Provider response wait is provider execution time.

## 7. Streaming and Reuse

1. Streaming and non-streaming requests use the same failure-domain client.
2. A streaming response holds its adapter resources only until terminal outcome or cancellation.
3. Response bodies are decoded incrementally with bounded buffers from `memory-management.md`.
4. Client disconnect cancels the upstream stream through `../13-reliability/cancellation-propagation.md`.
5. Stale idle connections are evicted by pool settings and provider health checks.

## 8. Failure and Health Interaction

| Condition | Response |
|---|---|
| Connect timeout | Typed gateway dispatch error, not provider generation latency |
| Pool acquire timeout | Load-shedding or timeout response under remaining deadline |
| Idle connection failure | Retry only within the retry budget and only if safe |
| Provider error rate | Circuit breaker state from `../13-reliability/circuit-breaker-architecture.md` |
| Configuration reload | New client for the affected failure domain, graceful drain of old client |

Do not raise pool limits reactively. Use `capacity-planning.md` and bounded provider concurrency from `provider-concurrency.md`.

## 9. Observability

| Metric | Purpose |
|---|---|
| `provider_pool_active_connections` | Detect saturation and connection leaks |
| `provider_pool_idle_connections` | Verify idle reuse and eviction behavior |
| `provider_pool_acquire_seconds` | Isolate gateway wait from provider execution |
| `provider_connect_errors_total` | Detect DNS, TCP, and TLS problems |
| `provider_connection_reused_total` | Verify keep-alive effectiveness |
| `provider_response_duration_seconds` | Measure provider execution separately |

Use bounded labels such as provider family and failure domain class. Never label by raw endpoint, tenant identifier, or secret reference value.

## 10. Validation

1. Criterion compares client construction with reuse and measures request construction.
2. k6 tests keep-alive reuse under normal and peak traffic.
3. Stress tests verify bounded connections and predictable shedding.
4. Soak tests detect stale connections, descriptor growth, and idle pool drift.
5. Regression checks compare connection reuse and acquisition latency baselines.

## 11. Related Documents

- `README.md`
- `latency-budgets.md`
- `rust-tokio-performance.md`
- `database-performance.md`
- `redis-performance.md`
- `provider-concurrency.md`
- `memory-management.md`
- `benchmarking-strategy.md`
- `../06-architecture/dependency-inversion-and-ports.md`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/configuration-snapshots.md`
- `../10-observability/provider-monitoring.md`
- `../13-reliability/circuit-breaker-architecture.md`
- `../16-infrastructure/database-migrations-and-testing.md`
