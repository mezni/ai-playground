# ADR-021-05: Isolate Inference from Telemetry Failures

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-08` from the Step 21 decision list. The filename is retained from the requested ADR deliverables.

## 3. Context

Grafana, Loki, Tempo, Prometheus, and the OpenTelemetry Collector may become unavailable. Inference availability must not depend on the observability platform.

## 4. Decision

Telemetry export is asynchronous and failure-isolated:

1. No synchronous remote export on request paths.
2. Bounded queues for telemetry events.
3. Retry with backoff and jitter.
4. Drop low-priority telemetry under backpressure.
5. Bounded flush during shutdown.
6. Critical usage and audit records use durable retry and are never sampled.

## 5. Consequences

### Positive

1. Inference remains available during telemetry outages.
2. Memory growth is bounded.
3. Failure modes are explicit.
4. Business records remain protected.

### Negative

1. Some telemetry may be lost under extreme pressure.
2. Drop metrics and alerts are required.
3. Queue sizing needs operational tuning.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Synchronous export | Couples inference to telemetry availability |
| Unbounded queues | Risk of memory exhaustion |
| Ignore export failures | Poor operability and silent loss |

## 7. Related Documents

- `docs/10-observability/performance-and-reliability.md`
- `docs/10-observability/observability-architecture.md`
- `docs/10-observability/testing-strategy.md`
