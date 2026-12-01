# ADR-023-09: Graceful Shutdown and Stream Draining

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-09` from the Step 23 deployment decision list.

## 3. Context

Inference requests can be long-running, especially SSE streams. Abrupt pod termination creates client errors, unfinished usage records, and continued provider consumption after client disconnect.

## 4. Decision

Implement bounded graceful shutdown:

1. Fail readiness on `SIGTERM`.
2. Stop accepting new requests.
3. Drain active requests and streams.
4. Cancel provider work after a configured drain deadline.
5. Flush telemetry within a bounded timeout.
6. Close resources and exit cleanly.
7. Set Kubernetes termination grace period based on realistic stream duration.

## 5. Consequences

### Positive

1. Fewer client-visible deployment errors.
2. Correct usage outcomes.
3. Provider work is cancelled when no longer needed.
4. Safer rolling deployments.

### Negative

1. Deployments can take longer.
2. Drain windows require tuning.
3. Long streams may still be cancelled at deadline.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Immediate termination | Breaks active streams |
| Infinite drain | Deployments can hang indefinitely |
| Ignore client disconnect | Continued provider cost and unsafe accounting |
| Very short fixed grace period | Unsuitable for long inference streams |

## 7. Related Documents

- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/12-deployment/health-checks-and-probes.md`
- `docs/10-observability/llm-observability.md`
