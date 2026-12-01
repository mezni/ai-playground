# Graceful Shutdown and Stream Draining

## 1. Purpose

Prevent deployments from abruptly terminating active inference requests, especially long-lived streams.

## 2. Shutdown Sequence

```mermaid
flowchart LR
    Signal[SIGTERM] --> Readiness[Fail readiness]
    Readiness --> Stop[Stop accepting new requests]
    Stop --> Drain[Drain active requests]
    Drain --> Deadline{Drain deadline}
    Deadline -- Reached --> Cancel[Cancel remaining work]
    Deadline -- Complete --> Flush[Flush telemetry and close resources]
    Cancel --> Flush
    Flush --> Exit[Exit cleanly]
```

## 3. Required Steps

1. Stop advertising readiness.
2. Stop accepting new requests.
3. Allow active non-streaming requests to finish.
4. Give streaming requests a defined drain period.
5. Cancel remaining work after the deadline.
6. Release database and Redis connections.
7. Flush telemetry within a bounded time.
8. Exit cleanly.

## 4. Provider Cancellation

Cancel outbound provider requests when:

1. The client disconnects.
2. The gateway request is cancelled.
3. The shutdown deadline expires.

This prevents continued provider consumption after request termination.

## 5. Kubernetes Settings

1. Set `terminationGracePeriodSeconds` based on realistic stream duration.
2. Remove the pod from Service endpoints via failed readiness.
3. Allow enough time for drain before forced termination.
4. Do not assume a short fixed window is sufficient.

## 6. Usage Accounting

1. Completed requests emit normal usage records.
2. Cancelled requests emit cancellation metadata where appropriate.
3. Partial streams are not treated as successful completions.
4. Usage writes use durable retry.

## 7. Testing

| Test | Expected |
|---|---|
| Rolling deployment | Active streams receive drain period |
| Client disconnect | Provider request cancelled |
| Deadline expiry | Remaining requests cancelled |
| Telemetry flush | Bounded timeout |
| Usage record | Correct outcome recorded |

## 8. Related Documents

- `health-checks-and-probes.md`
- `deployment-strategies.md`
- `docs/10-observability/llm-observability.md`
