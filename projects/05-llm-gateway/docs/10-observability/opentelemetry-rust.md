# OpenTelemetry in Rust

## 1. Purpose

Define the Rust crates and instrumentation approach used to implement the observability architecture.

## 2. Crate Roles

| Crate | Role |
|---|---|
| `tracing` | Instrumentation API |
| `tracing-subscriber` | Subscriber layers and filters |
| `tracing-opentelemetry` | Bridge spans to OpenTelemetry |
| `opentelemetry` | API types |
| `opentelemetry_sdk` | SDK implementation |
| `opentelemetry-otlp` | OTLP exporters |
| `opentelemetry-prometheus` | Prometheus exporter where applicable |
| `prometheus-client` | Native metric definitions if required |
| `opentelemetry-semantic-conventions` | Conventional attribute names |

## 3. Dependencies

```bash
cargo add tracing tracing-subscriber tracing-opentelemetry opentelemetry opentelemetry_sdk opentelemetry-otlp opentelemetry-semantic-conventions prometheus-client
```

## 4. Initialization Concept

```rust
let tracer = opentelemetry_otlp::new_pipeline()
    .tracing()
    .with_exporter(build_otlp_exporter()?)
    .install_batch(opentelemetry_sdk::runtime::Tokio)?;

tracing_subscriber::registry()
    .with(tracing_opentelemetry::layer().with_tracer(tracer))
    .with(tracing_subscriber::fmt::layer().json())
    .with(tracing_subscriber::EnvFilter::from_default_env())
    .init();
```

## 5. Instrumentation Pattern

```rust
#[instrument(
    name = "provider.request",
    skip_all,
    fields(provider = %provider, model = %model)
)]
async fn call_provider(provider: &Provider, model: &Model) -> Result<Response, ProviderPortError> {
    provider.complete(model).await
}
```

1. Use meaningful span names.
2. Keep sensitive parameters out of `fields`.
3. Use `skip_all` and explicitly select safe fields.
4. Attach errors as categories, not raw bodies.
5. Instrument at meaningful boundaries.

## 6. Metrics Approach

1. Define metrics once in a registry.
2. Update counters and histograms from infrastructure code.
3. Expose a Prometheus-compatible endpoint.
4. Let the OpenTelemetry Collector scrape or receive metrics consistently.
5. Avoid duplicate metric registration during startup.

## 7. Export Configuration

| Setting | Requirement |
|---|---|
| OTLP endpoint | Configurable |
| Protocol | gRPC or HTTP |
| Timeout | Bounded |
| Retry | Backoff with jitter |
| Queue | Bounded |
| Batch | Enabled |
| Shutdown | Bounded flush |

## 8. Layer Separation

```text
Domain layer
    ^
Application layer
    ^
Infrastructure layer: tracing, exporters, HTTP endpoints
```

Domain code may use `tracing` events through abstractions where useful but must not depend on OpenTelemetry SDK types.

## 9. Shutdown

1. Stop accepting new requests.
2. Drain in-flight inference requests.
3. Close telemetry batches.
4. Flush with a bounded timeout.
5. Exit even if a remote endpoint remains unavailable.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Instrumentation does not alter business behavior |
| Integration | Spans visible in test collector |
| Metrics | Registry exposes expected metrics |
| Security | Sensitive fields absent |
| Shutdown | Flush completes or times out |

## 11. Related Documents

- `observability-architecture.md`
- `structured-logging.md`
- `distributed-tracing.md`
- `performance-and-reliability.md`
