# Zero-Downtime Configuration Updates

## 1. Purpose

Define how inference traffic continues during normal configuration changes.

## 2. Request Timeline

```text
Time ------------------------------------------------>

Request A:  [--------- Version 5 ---------]
Request B:       [--------- Version 5 ---------]
Configuration:             Switch to v6
Request C:                         [---- Version 6 ----]
Request D:                              [--- Version 6 ---]
```

Behavior:

1. Existing requests continue with their original snapshot.
2. New requests use the new snapshot after application.
3. No request sees a partially updated configuration.
4. Failed updates leave the previous snapshot active.

## 3. Snapshot Lifetime

A request obtains an immutable snapshot at the start of execution.

```rust
let config = config_manager.snapshot();
```

The snapshot remains valid until the request completes, even if a newer version is applied in the meantime.

## 4. Swap Safety

1. Fetch complete snapshot.
2. Validate all configuration.
3. Resolve dependencies.
4. Build new runtime configuration.
5. Prepare resources.
6. Atomically replace active snapshot.
7. Report success.

Any failure before the swap leaves the current snapshot active.

## 5. External Resource Coordination

A snapshot swap cannot guarantee that external dependencies remain healthy.

Coordinate:

1. Provider credential revocation.
2. Provider endpoint changes.
3. Model deactivation.
4. Routing target unavailability.
5. Health checks and circuit breakers.
6. Fallback policy activation.

## 6. Staged Rollout

For high-risk changes:

```text
Draft
  |
  v
Validated
  |
  v
Canary instance or group
  |
  v
Observe metrics
  |
  v
Full publication
```

Example: publish a routing change to one gateway instance first, observe error rate and latency, then expand to remaining instances.

Staged rollout requires explicit deployment groups and rollout orchestration. Do not assume it from Redis Pub/Sub alone.

## 7. Observability

During rollout, monitor:

1. Error rate by version.
2. Latency by version.
3. Provider failure rate.
4. Streaming interruptions.
5. Applied version per instance.
6. Publication and reconciliation failures.

## 8. Rollback Trigger

Roll back when the new version causes elevated errors, latency, or provider failures. Rollback creates a new version and follows normal publication.

## 9. Testing

| Level | Requirement |
|---|---|
| Concurrency | Requests keep original snapshot during swap |
| Failure | Failed preparation preserves old snapshot |
| Performance | Swap under load does not stall requests |
| Staged | Canary group receives version before full group |
| Reliability | Full rollout waits for required acknowledgements |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-06 | `ArcSwap` runtime configuration | Proposed |
| ADR-020-07 | Eventual consistency | Proposed |
| ADR-020-10 | Staged configuration rollout | Proposed |

## 11. Related Documents

- `dynamic-reloading.md`
- `configuration-consistency.md`
- `configuration-rollback.md`
- `docs/18-operations/alerting-strategy.md`
