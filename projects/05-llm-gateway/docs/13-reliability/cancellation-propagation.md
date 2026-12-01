# Cancellation Propagation

## 1. Purpose

Define how cancellation moves from clients, deadlines, shutdown, and control-plane actions into application work and provider operations.

Cancellation stops work that is no longer useful. It is not a retry signal and does not bypass accounting or security controls.

## 2. Cancellation Sources

| Source | Trigger | Gateway behavior |
|---|---|---|
| Client disconnect | Client closes the HTTP connection | Cancel the request and provider stream |
| Request deadline | Parent deadline expires | Cancel remaining work with a timeout outcome |
| Stream timeout | Idle or total stream limit reached | Terminate the stream and release permits |
| Shutdown | Drain deadline expires | Cancel remaining requests and streams |
| Configuration change | Tenant, model, or provider disabled | Stop new work; cancel eligible in-flight work |
| Operator action | Explicit administrative stop | Cancel scoped work and record the reason |

A provider failure is a failure, not cancellation. It uses the documented retry, fallback, or terminal error path.

## 3. Propagation Path

```mermaid
sequenceDiagram
    participant Client as Client
    participant API as HTTP API
    participant UseCase as Use Case
    participant Provider as Provider Adapter
    participant Store as Durable Store

    Client-->>API: Connection closed
    API->>UseCase: Cancel request token
    UseCase->>Provider: Abort outbound request
    Provider-->>UseCase: Cancellation confirmed
    UseCase->>Store: Finalize outcome and usage
    UseCase-->>API: Terminal outcome
```

Cancellation tokens flow with the request context. Provider adapters must receive them; they must not be recreated at the adapter boundary.

## 4. Cooperative Cancellation

```rust
use std::future::Future;
use tokio_util::sync::CancellationToken;

#[derive(Debug)]
pub enum OperationError {
    Cancelled,
}

pub async fn run_with_cancellation<F, T>(
    cancel: CancellationToken,
    work: F,
) -> Result<T, OperationError>
where
    F: Future<Output = Result<T, OperationError>>,
{
    tokio::select! {
        result = work => result,
        _ = cancel.cancelled() => Err(OperationError::Cancelled),
    }
}
```

Cancellation is cooperative at safe points. Detached tasks are not permitted unless they have their own deadline, owner, and terminal outcome.

## 5. Cleanup Checklist

Every cancellation path must:

1. Stop consuming provider events.
2. Abort the outbound provider request or stream where supported.
3. Close the client-visible stream without emitting a success completion.
4. Release all request, provider, and stream permits.
5. Cancel or finish child tasks with their own bounded deadline.
6. Record the terminal outcome exactly once.
7. Record partial usage according to the accounting policy.
8. Flush telemetry within a bounded timeout.

Late provider events received after cancellation are ignored.

## 6. Durable Write Safety

1. A database transaction is committed or rolled back; it is not left half-open.
2. Critical accounting writes use a short separate deadline after cancellation.
3. Outbox-backed usage and audit records remain retryable without blind transaction replay.
4. If commit outcome is unknown, reconciliation determines the final state.
5. Idempotency state is finalized as cancelled or failed, never as a successful completion.
6. Cancellation never skips hard budget or tenant-isolation checks.

## 7. Provider Adapter Requirements

| Requirement | Behavior |
|---|---|
| Outbound abort | Cancel the provider HTTP request or stream |
| Error mapping | Map cancellation to gateway cancellation, not a retryable provider failure |
| Fallback | Do not start a fallback after partial output |
| Credential safety | Never expose abort details containing credentials or raw provider bodies |
| Observability | Record bounded cancellation reason and attempt identifier |

A successful abort must not be reported as a provider failure that triggers another attempt.

## 8. Streaming Cancellation

After response headers are sent, the gateway cannot change the HTTP status. A cancelled stream ends with a cancellation terminal outcome, no success completion marker, and a structured cancellation event. Client disconnect must not leave provider generation running.

## 9. Control-Plane Coordination

Configuration and coordination notifications are advisory. Local deadlines and cancellation tokens remain authoritative for each instance. When Redis coordination is unavailable, the documented Redis policy applies; the gateway must not assume a missed cancellation signal means work should continue indefinitely.

See `docs/09-configuration-management/failure-recovery.md`.

## 10. Observability

| Metric | Purpose |
|---|---|
| `gateway_cancellations_total` | Count cancellations by bounded source |
| `gateway_provider_aborts_total` | Count outbound provider aborts |
| `gateway_cleanup_duration_seconds` | Observe cancellation cleanup time |
| `gateway_permits_released_on_cancel_total` | Verify permit release behavior |
| `gateway_cancellation_finalize_failures_total` | Count failed outcome finalization |

Record cancellation reasons and correlation identifiers. Do not record request content or provider error bodies.

## 11. Testing and Acceptance

| Level | Requirement |
|---|---|
| Unit | Cancellation token propagation through the use case |
| Adapter | Outbound request aborts on cancellation |
| Integration | Permits release on client disconnect |
| Integration | Stream has no success marker after cancellation |
| Integration | Durable usage is recorded once |
| Failure | Late provider events are ignored |
| Failure | Shutdown cancels work at the drain deadline |
| Security | No credentials or raw provider detail in cancellation logs |

Cancellation propagation is accepted when no canceled request retains a permit, provider connection, stream, or unfinished logical outcome.

## 12. Related Documents

- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/09-configuration-management/failure-recovery.md`
- `docs/10-observability/request-correlation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/18-operations/runbook.md`
- `streaming-resilience.md`
