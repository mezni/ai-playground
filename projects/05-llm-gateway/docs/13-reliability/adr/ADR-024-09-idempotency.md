# ADR-024-09: Idempotency

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-024-09` from the Step 24 reliability decision list.

## 3. Context

Clients, gateways, and providers can lose acknowledgements after work has started. Retries and failover therefore need a safe way to recognize duplicate requests. Idempotency reduces duplicate effects for duplicate-safe operations, but it cannot make arbitrary provider generation or external side effects exactly once.

## 4. Decision

1. Idempotency keys are caller-supplied, scoped to tenant and operation, and limited to a documented retention window. Keys are treated as opaque identifiers and never contain or log sensitive content.
2. The gateway stores a request fingerprint with the key. Reuse of the same key with a different fingerprint returns a conflict rather than replaying an unrelated result.
3. Records progress through documented states: in flight, completed, failed, or expired. Concurrent duplicates wait only within the request deadline.
4. Completed duplicate-safe requests may replay the recorded response metadata. Failed records follow the retry policy and do not permanently suppress a corrected request.
5. Keys are reused across retries and eligible failover attempts. A new provider attempt does not create a new idempotency identity.
6. Streaming requests can be deduplicated before committed output. After any chunk is emitted, transparent replay is prohibited; the client receives a completion or failure status and may submit a new request.
7. When shared idempotency state is unavailable, behavior follows the explicit Redis degraded mode and distributed coordination decisions. Duplicate risk is bounded and surfaced rather than hidden.
8. The design explicitly does not guarantee exact-once execution. Lost provider acknowledgements, non-idempotent provider side effects, and client retries after partial output remain possible; the guarantee is bounded deduplication for eligible operations.
9. Metrics report dedupe hits, conflicts, expired records, storage failures, and degraded-mode duplicates without recording key values or request content.

## 5. Consequences

### Positive

1. Duplicate client retries are handled consistently.
2. Retries and failover can reuse one logical identity.
3. Conflicting key reuse is detected.
4. The limits of the guarantee are documented for clients.

### Negative

1. Key storage adds request-path state and cleanup work.
2. Retention windows trade deduplication coverage against storage cost.
3. Streams and non-idempotent operations retain residual duplicate risk.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| No idempotency | Retries can duplicate work and visible results |
| Exact-once guarantee for all requests | Cannot be enforced across external providers and lost acknowledgements |
| Unbounded key retention | Creates uncontrolled storage growth and stale replay behavior |
| Keys scoped only globally | Risks cross-tenant collisions and isolation failures |

## 7. Related Documents

- [`../idempotency-and-deduplication.md`](../idempotency-and-deduplication.md)
- [`../retry-policy.md`](../retry-policy.md)
- [`../graceful-degradation.md`](../graceful-degradation.md)
- [`ADR-024-02: Retry Policy`](ADR-024-02-retry-policy.md)
- [`ADR-024-10: Redis Degraded Mode`](ADR-024-10-redis-degraded-mode.md)
- `docs/18-operations/runbook.md`
