# Performance and Reliability

## 1. Purpose

Define how observability remains useful without compromising inference reliability.

## 2. Requirements

| Requirement | Target |
|---|---|
| Telemetry must not block inference | Required |
| Remote export must be asynchronous | Required |
| Telemetry queues must be bounded | Required |
| Backpressure must be explicit | Required |
| Shutdown flush must be bounded | Required |
| Usage records must be durable | Required |
| Sensitive data must not leak | Required |
| Metrics must remain available during trace sampling | Required |

## 3. Request Path Rule

```text
Inference request -> business operation -> response
                         |
                         +-> enqueue telemetry (non-blocking, bounded)
```

No request waits for Loki, Tempo, Grafana, or an OTLP endpoint acknowledgement.

## 4. Export Failure Behavior

| Failure | Behavior |
|---|---|
| Collector unavailable | Queue, retry with backoff, drop lowest-priority telemetry if bounded queue fills |
| Loki unavailable | Log export fails; inference continues |
| Tempo unavailable | Trace export fails; inference continues |
| Prometheus scrape fails | Gateway continues exposing metrics |
| Database usage write fails | Retry/durable outbox; request outcome remains correct |
| Shutdown flush timeout | Exit after bounded wait |

## 5. Priority Classes

| Priority | Data | Drop policy |
|---|---|---|
| Critical | Usage records, audit events | Never drop; durable retry |
| High | Error logs, error traces | Drop last under extreme pressure |
| Medium | Info logs, sampled success traces | Drop before high priority |
| Low | Debug logs | Drop first |

## 6. Queue Limits

1. Bounded queues prevent unbounded memory growth.
2. Queue size is configuration-driven.
3. Queue depth is exposed as a metric.
4. Dropped telemetry is counted.
5. Sustained drops trigger alerts.

## 7. Sampling

1. Head sampling reduces trace volume.
2. Tail sampling keeps traces with errors or high latency.
3. Sampling decisions never affect metrics or usage records.
4. Sampling configuration changes through versioned configuration.
5. Tenant-specific sampling requires authorization and fairness controls.

## 8. Overhead Budget

| Operation | Target |
|---|---|
| Structured log emission | Minimal, asynchronous formatting where possible |
| Metric update | Constant-time operation |
| Span creation | Bounded per request |
| Telemetry serialization | Off request-critical path where possible |
| Collector communication | Batched |

Targets should be validated with load testing before production rollout.

## 9. Backpressure

1. Prefer dropping low-priority telemetry to slowing inference.
2. Never block request handling on an export queue.
3. Record telemetry drop reasons in collector metrics.
4. Alert on sustained backpressure.
5. Preserve critical business records through durable outbox retry.

## 10. Multi-Instance Considerations

1. Each instance exports its own telemetry.
2. Metrics include instance identity where supported.
3. Circuit breaker state is per instance.
4. Admin views aggregate across instances.
5. Correlation IDs remain globally unique.

## 11. Testing

| Level | Requirement |
|---|---|
| Load | Telemetry overhead measured |
| Chaos | Collector failure does not stop inference |
| Memory | Bounded queues under sustained load |
| Shutdown | Flush timeout honored |
| Data | Usage records survive telemetry failure |

## 12. Related Documents

- `observability-architecture.md`
- `performance-and-reliability.md`
- `telemetry-data-architecture.md`
- `docs/09-configuration-management/dynamic-reloading.md`
