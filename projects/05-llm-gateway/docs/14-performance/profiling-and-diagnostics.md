# Profiling and Diagnostics

## 1. Purpose

Provide an evidence-driven procedure for finding CPU, memory, runtime, and dependency bottlenecks in `llm-gateway` before changing performance-sensitive code.

Profile before optimizing. A plausible cause is not a measured cause; optimization without a profile can move cost elsewhere or harm readability for no gain.

## 2. Scope

1. CPU profiling with `cargo flamegraph`, `perf`, and `pprof`.
2. Heap and allocation analysis with `heaptrack` and `valgrind`.
3. Tokio runtime and task diagnosis with `tokio-console`.
4. Lock contention, allocation churn, serialization, cryptography, pool waits, provider waits, and blocking operations.
5. Safe profiling environments and interpretation rules.

## 3. Profiling Discipline

1. Reproduce the bottleneck with a benchmark or controlled load scenario.
2. Use a release build with debug symbols and representative configuration.
3. Warm up caches, pools, and TLS sessions before recording.
4. Record gateway time and provider time separately.
5. Capture one bottleneck per experiment; changed variables make profiles hard to compare.
6. Confirm the finding with a second signal before implementing a fix.
7. Re-run the original workload after the fix and record the delta.

## 4. Tool Selection

| Tool | Best for | Output | Caveat |
|---|---|---|---|
| `cargo flamegraph` | CPU hotspots in Rust call paths | Flame graph SVG | Shows sampled on-CPU time only |
| `perf` | CPU, kernel, scheduling, lock, off-CPU events | Reports and flame graphs | Needs symbols and permissions |
| `heaptrack` | Heap allocations, allocation sites, peak RSS | Allocation traces | Adds overhead; use controlled runs |
| `tokio-console` | Task states, runtime utilization, stalls | Live task view | Requires instrumented runtime subscriber |
| `pprof` | Portable CPU and heap profile artifacts | pprof reports | Interpretation depends on collector integration |
| `valgrind` | Memory errors and detailed heap behavior | memcheck or massif output | Very slow; development only |

## 5. Example Commands

```text
cargo flamegraph --bin llm-gateway -- --config config/local.toml
perf record -F 99 -g -p 1234 -- sleep 60
perf report
perf lock record -p 1234 -- sleep 30
perf lock report
heaptrack ./target/release/llm-gateway
heaptrack_print heaptrack.llm-gateway.1234.zst
tokio-console
go tool pprof -top cpu.pprof
valgrind --tool=memcheck --leak-check=full ./target/debug/llm-gateway
valgrind --tool=massif ./target/debug/llm-gateway
ms_print massif.out.1234
```

Commands are examples only. Record profiles in isolated environments with synthetic traffic and controlled provider stubs.

## 6. Diagnostic Map

| Symptom | First tool | Likely causes | Follow-up |
|---|---|---|---|
| High CPU, low throughput | `cargo flamegraph`, `perf` | Serialization, tokenization, crypto, logging format | Confirm hot function, microbenchmark change |
| High wall time, low CPU | `tokio-console`, `perf` off-CPU | Provider wait, DB pool wait, Redis wait, sleep | Inspect stage metrics and pool gauges |
| Many blocked tasks | `tokio-console` | Blocking I/O, synchronous crypto, long mutex hold | Move CPU or blocking work off worker threads |
| Lock contention | `perf lock`, flame graph | Shared mutable state, coarse mutex, hot cache lock | Reduce lock scope or use ownership/sharding |
| Allocation churn | `heaptrack`, `pprof` heap | JSON parse/build, clones, per-request buffers | Reuse buffers, reduce copies, bound payloads |
| RSS growth | `heaptrack`, `valgrind` massif | Unbounded cache, retained stream state, leaked tasks | Correlate with soak test trends |
| Latency spikes | `tokio-console`, stage histograms | Runtime saturation, GC-like pauses from dependencies, queueing | Inspect queue depth and tail histograms |
| Provider time high, gateway time low | Dashboards and traces | Provider latency or rate limiting | Do not optimize gateway code for this signal |

## 7. Focus Areas

### 7.1 Lock Contention

1. Record with `perf lock` or a CPU flame graph showing mutex or parking operations.
2. Identify whether the lock protects configuration, metrics, caches, pools, or circuit-breaker state.
3. Prefer immutable runtime snapshots from `docs/09-configuration-management/` over locked reads.
4. Shard high-frequency state where correct; verify that fairness and tenant isolation are preserved.

### 7.2 Allocations and Serialization

1. Compare allocation count and bytes per request against request size.
2. Separate JSON serialization, deserialization, copying, and response buffering in the profile.
3. Reuse buffers only with explicit ownership and bounded capacity.
4. Verify that payload limits from `memory-management.md` remain effective.

### 7.3 Cryptography and TLS

1. Confirm whether signing, verification, hashing, or TLS record processing dominates.
2. Check whether synchronous crypto runs on Tokio worker threads.
3. Reuse clients and TLS sessions as described in `http-connection-pooling.md`.
4. Never weaken authentication or tenant isolation to reduce CPU cost.

### 7.4 Pool Waits

1. Correlate stage latency with database, Redis, and provider pool utilization.
2. Distinguish pool acquisition time from query or provider execution time.
3. Validate pool sizes against `database-performance.md`, `redis-performance.md`, and `provider-concurrency.md`.
4. Treat sustained pool waits as capacity or dependency problems, not compiler problems.

### 7.5 Blocking Operations

1. Inspect filesystem access, DNS, logging sinks, compression, and synchronous clients.
2. Use `tokio-console` to find tasks that occupy workers without yielding.
3. Move blocking work to `spawn_blocking` or dedicated pools with bounded concurrency.
4. Confirm that cancellation still releases resources promptly.

## 8. Environment Rules

| Rule | Reason |
|---|---|
| Use production-like release builds | Debug builds distort CPU and allocation results |
| Pin hardware and toolchain | Makes before-and-after comparisons meaningful |
| Use synthetic providers | Avoid real spend and uncontrolled latency |
| Enable metrics and tracing | Correlates profile samples with request stages |
| Record configuration version | Links results to limits and pool sizes |
| Avoid shared runners for final numbers | Noise invalidates tail-latency conclusions |

## 9. Output Template

1. Hypothesis and workload.
2. Tool, build, configuration version, and hardware.
3. Profile artifact location with retention policy.
4. Measured bottleneck and evidence.
5. Change proposed and expected effect.
6. Before-and-after benchmark result.
7. SLO, cost, and reliability checks.
8. Decision and linked regression baseline.

## 10. Related Documents

- `README.md`
- `benchmarking-strategy.md`
- `load-testing-strategy.md`
- `stress-and-soak-testing.md`
- `rust-tokio-performance.md`
- `memory-management.md`
- `provider-concurrency.md`
- `regression-testing.md`
- `../10-observability/distributed-tracing.md`
- `../13-reliability/concurrency-management.md`
- `../18-operations/runbook.md`
