# Performance Regression Testing

## 1. Purpose

Detect performance regressions before they reach production by combining deterministic microbenchmarks, baselines, controlled integration load tests, and production trend monitoring.

## 2. Scope

1. Deterministic Criterion microbenchmarks on controlled hardware.
2. Baseline storage and comparison rules.
3. Controlled integration load tests for end-to-end behavior.
4. Production trend monitoring as a detection signal.
5. Example thresholds with variance tolerance.
6. CI/CD integration without unstable hard thresholds on shared runners.

## 3. Test Layers

| Layer | Method | Runs where | Detects |
|---|---|---|---|
| Micro | Criterion benchmarks for critical components | Dedicated controlled runner | Allocation, serialization, routing, crypto regressions |
| Integration | k6 workload against full gateway and synthetic providers | Dedicated staging environment | Pool, streaming, queue, and dependency regressions |
| Targeted stress | Stress or spike variant from `stress-and-soak-testing.md` | Scheduled or release gate | Saturation and overload regressions |
| Production trends | Dashboards from `performance-observability.md` | Continuous | Real-workload drift and capacity shifts |

Production trends are detection signals, not pass/fail gates. Traffic, payload, provider, and model mix change in production in ways that a fixed threshold cannot interpret.

## 4. Deterministic Baselines

1. Pin toolchain, build profile, benchmark parameters, and fixture versions.
2. Use the same isolated hardware or the same reserved runner class for every baseline comparison.
3. Use release builds with symbols for final measurements.
4. Warm up pools, caches, TLS sessions, and allocator state.
5. Keep providers synthetic and deterministic.
6. Record build SHA, configuration version, environment metadata, and raw results.
7. Promote a new baseline only through review, with the reason and expected trade-off documented.

Baselines belong to hardware classes. A baseline from one runner must not be compared with a different runner.

## 5. Example Thresholds

Example tolerances for a controlled runner:

| Metric | Baseline | Tolerance | Action on breach |
|---|---:|---:|---|
| JSON serialization p99 | 1.0 ms | +10% | Investigate allocation and code change |
| Gateway processing p99 overhead | 5.0 ms | +10% | Profile before optimizing |
| Throughput at fixed concurrency | 1000 RPS | -5% | Check runtime, pools, and dependencies |
| Allocations per request | 200 | +10% | Review clones and buffer reuse |
| DB pool wait p99 | 2.0 ms | +20% | Check query plan and pool settings |
| Soak end RSS | 300 MiB | +5% | Run leak analysis |
| Active stream cleanup | 100% released | 0% | Block release |

Tolerances absorb normal run-to-run variance. They do not excuse unbounded growth or correctness failures.

## 6. CI/CD Integration

| Stage | Action | Gate |
|---|---|---|
| Pull request | Fast microbenchmark subset on shared runners | Report only; no hard performance threshold |
| Merge queue | Compare against stored baseline on reserved runner | Toleranced thresholds |
| Nightly | Full microbenchmark and integration load suite | Toleranced thresholds and artifact retention |
| Release candidate | Targeted stress and soak duration appropriate to release risk | Manual review of results |
| Post-deploy | Production trend watch window | Alert and rollback criteria from runbooks |

Do not enforce unstable hard thresholds on shared CI runners. Shared runners have noisy neighbors, variable CPU stepping, and inconsistent filesystem caches; use them for smoke checks and reports, not authoritative performance gates.

## 7. Failure Triage

1. Confirm the same hardware class and configuration version.
2. Re-run the benchmark to rule out noise.
3. Inspect raw distributions, not only the median.
4. Correlate with `profiling-and-diagnostics.md` evidence.
5. Check whether provider or dependency behavior changed.
6. Check cost impact with `cost-performance-optimization.md`.
7. Fix, waive with explicit approval, or promote a new baseline with justification.

## 8. Reporting

Every regression report includes:

1. Benchmark or scenario name.
2. Build SHA and configuration version.
3. Hardware and environment class.
4. Baseline and current values with variance.
5. Latency, throughput, resource, and error results.
6. Cost-domain impact where applicable.
7. Profile artifacts or dashboard links.
8. Decision and owner.

## 9. Related Documents

- `README.md`
- `benchmarking-strategy.md`
- `load-testing-strategy.md`
- `stress-and-soak-testing.md`
- `profiling-and-diagnostics.md`
- `performance-observability.md`
- `capacity-planning.md`
- `autoscaling-strategy.md`
- `cost-performance-optimization.md`
- `../12-deployment/ci-cd-architecture.md`
- `../12-deployment/deployment-testing.md`
- `../13-reliability/fault-injection-testing.md`
- `../18-operations/runbook.md`
