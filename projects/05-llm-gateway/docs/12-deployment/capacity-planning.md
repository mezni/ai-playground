# Capacity Planning

## 1. Purpose

Estimate capacity from workload characteristics and validate with benchmarks.

## 2. Concurrency Estimate

Use Little’s Law:

```text
L = lambda * W
```

Where:

| Symbol | Meaning |
|---|---|
| `L` | Average concurrent requests |
| `lambda` | Average arrival rate |
| `W` | Average request duration |

Example:

```text
Arrival rate: 40 requests/second
Average duration: 5 seconds
L = 40 * 5 = 200 concurrent requests
```

This is an average concurrency estimate, not a replica count.

## 3. Additional Factors

1. Peak-to-average traffic ratio.
2. Streaming duration.
3. Memory per active request.
4. Long prompts and large completions.
5. Provider latency.
6. Retry and fallback behavior.
7. Rate-limit rejection rate.
8. Database and Redis latency.

## 4. Benchmark Scenarios

1. Short non-streaming requests.
2. Long prompts.
3. Large completions.
4. Streaming requests.
5. Mixed tenants.
6. Slow providers.
7. Retry storms.
8. Rate-limit saturation.
9. High concurrency with long-lived streams.

## 5. Metrics to Collect

1. Throughput.
2. p50/p95/p99 latency.
3. Active streams.
4. Memory per replica.
5. CPU per replica.
6. Provider latency.
7. Database pool utilization.
8. Error rate.

## 6. Replica Sizing

Determine capacity per instance from benchmarks, then calculate replicas:

```text
replicas = ceil(peak_concurrency / safe_concurrency_per_replica)
```

Add headroom for failure domains and rolling deployments.

## 7. Related Documents

- `horizontal-scaling.md`
- `deployment-testing.md`
- `high-availability.md`
