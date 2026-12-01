# Benchmarking Strategy

## 1. Purpose

Define Criterion microbenchmarks for isolated `llm-gateway` components and their role in performance regression detection.

Benchmarks measure gateway-owned code in isolation. They do not model provider generation time or full request behavior.

## 2. Criterion Setup

```toml
[dev-dependencies]
criterion = { version = "0.5", features = ["html_reports"] }

[[bench]]
name = "sse_encoding"
harness = false
```

Place benchmarks under `benches/` in the owning crate. Run them with `cargo bench`, saving named baselines for comparison in CI.

## 3. Isolated Components

| Component | Benchmark question | External dependency |
|---|---|---|
| Configuration snapshot lookup | Cost per lookup and invalidation | None, in-memory snapshot |
| SSE frame encoding | Cost per chunk and per large chunk | None |
| Provider event normalization | Cost per provider event shape | Recorded fixture |
| Request classification | Cost of routing and policy decisions | Immutable fixture snapshot |
| Token bucket evaluation | Cost per atomic decision | In-memory harness |
| Usage batch assembly | Cost per record and per batch | In-memory records |
| JSON validation | Cost by payload size | Fixture bytes |

Keep each benchmark focused on one transformation with fixed inputs, no network, no logging, and no background workers. Use fixtures for input data; do not embed request content, credentials, or provider-specific payloads in source.

## 4. Benchmark Shape

```rust
use criterion::{black_box, criterion_group, criterion_main, Criterion};

fn sse_encode(c: &mut Criterion) {
    let event = fixture::normalized_chunk();
    c.bench_function("sse_encode_single_chunk", |b| {
        b.iter(|| encode_sse(black_box(&event)));
    });
}

criterion_group!(benches, sse_encode);
criterion_main!(benches);
```

1. Pin input sizes and document them with the baseline.
2. Measure p50 and p95 where the harness supports distributions; Criterion's mean is not sufficient for tail behavior.
3. Compare changes against a saved baseline on the same machine and toolchain.
4. Treat environment noise as invalid data and rerun rather than tuning thresholds to noise.
5. Keep allocation and throughput measurements separate from latency measurements.

## 5. Baselines and Regression Checks

| Stage | Action |
|---|---|
| Establish | Run benchmarks on a quiet machine and save a named baseline |
| Review | Compare pull-request results against the baseline |
| Alert | Flag changes beyond the documented tolerance |
| Investigate | Profile before accepting or adjusting a regression |
| Refresh | Update baselines only with reviewed, explicit justification |

Thresholds and baseline storage belong to `regression-testing.md`; CI wiring follows `docs/12-deployment/ci-cd-architecture.md`.

## 6. Limits of Microbenchmarks

1. Microbenchmarks do not replace end-to-end load tests; see `load-testing-strategy.md`.
2. Provider generation dominates real inference latency and is intentionally absent here.
3. Network, pool contention, queueing, and streaming cancellation cannot be measured by a single-function benchmark.
4. A faster component does not guarantee higher end-to-end throughput.
5. Use `profiling-and-diagnostics.md` to explain unexpected benchmark changes.

## 7. Acceptance

Benchmarking is accepted when critical gateway-owned components have repeatable baselines, CI compares against those baselines, fixtures avoid sensitive data, and documentation states clearly that microbenchmarks complement rather than substitute for load testing.

## 8. Related Documents

- `docs/10-observability/performance-and-reliability.md`
- `docs/12-deployment/ci-cd-architecture.md`
- `docs/14-performance/README.md`
- `load-testing-strategy.md`
- `profiling-and-diagnostics.md`
- `regression-testing.md`
