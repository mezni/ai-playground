# Circuit Breaker Monitoring

## 1. Purpose

Define observability for circuit breakers that protect provider calls.

## 2. Breaker States

| State | Meaning | Numeric value |
|---|---|---:|
| `CLOSED` | Requests allowed | 0 |
| `OPEN` | Requests rejected without provider call | 1 |
| `HALF_OPEN` | Limited probe requests allowed | 2 |

## 3. Metric

```text
gateway_provider_circuit_breaker_state{provider="openai"} 2
```

The metric is a gauge and reflects the last observed state.

## 4. Events

| Event | Required fields |
|---|---|
| `circuit_breaker.opened` | provider, failure_count, window, reason |
| `circuit_breaker.half_open_entered` | provider, probe_interval |
| `circuit_breaker.closed` | provider, success_count |
| `circuit_breaker.rejected` | provider, request_id, trace_id |

## 5. Transition Model

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: failure threshold reached
    Open --> HalfOpen: cooldown elapsed
    HalfOpen --> Closed: probe succeeds
    HalfOpen --> Open: probe fails
```

## 6. Runtime State Boundary

Circuit breaker state is runtime operational state.

1. It is not stored in configuration snapshots.
2. A configuration reload does not overwrite live breaker state.
3. Breaker thresholds may come from versioned configuration.
4. Current counters and timers remain owned by the breaker instance.
5. Multi-instance deployments report per-instance state.

## 7. Dashboard Panels

1. Current breaker state by provider and instance.
2. Open transitions over time.
3. Rejected requests due to open breakers.
4. Probe success and failure.
5. Failure threshold and cooldown settings.
6. Correlation with provider latency and errors.

## 8. Alerts

| Alert | Condition |
|---|---|
| Breaker opened | Any provider transitions to open |
| Multiple breakers open | More than one provider open |
| Probe failures | Repeated half-open probe failures |
| Rejected traffic high | Significant requests rejected by breakers |
| Breaker stuck open | Open state exceeds expected recovery window |

## 9. Investigation Steps

1. Identify provider, model, and instance.
2. Review provider error category.
3. Check provider latency and timeout metrics.
4. Check configuration version for thresholds.
5. Inspect traces for recent provider calls.
6. Verify credentials with controlled diagnostic checks.
7. Confirm recovery transition.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | State transitions and metric values |
| Integration | Events emitted for transitions |
| Concurrency | Reload does not reset state |
| Observability | Rejected calls carry trace context |
| Operational | Alerts match documented transitions |

## 11. Related Documents

- `provider-monitoring.md`
- `docs/09-configuration-management/configuration-snapshots.md`
- `docs/06-architecture/provider-integration-architecture.md`
