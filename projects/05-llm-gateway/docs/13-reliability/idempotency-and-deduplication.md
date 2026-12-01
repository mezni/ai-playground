# Idempotency and Deduplication

## 1. Purpose

Define duplicate-request handling for `llm-gateway` operations whose repetition could create additional cost, billing, or externally visible effects.

Gateway deduplication is a gateway-owned control. Provider-specific idempotency is a separate, optional adapter control.

## 2. Key Scope

Idempotency keys are never global. Every key is scoped by tenant and operation before hashing.

| Component | Requirement |
|---|---|
| Tenant | Authenticated tenant identifier from validated context |
| Operation | Endpoint or application operation class, such as inference or embedding |
| Client key | Client-supplied idempotency value |
| Hash | SHA-256 or keyed hash over the canonical tuple |
| Storage key | Tenant partition plus operation partition plus hashed key |
| Raw key | Not used as a primary key, metric label, or log field |

A key that is valid in one tenant or operation must never match a key in another tenant or operation.

```rust
pub struct IdempotencyScope {
    pub tenant_id: TenantId,
    pub operation: Operation,
    pub client_key: String,
}

pub fn derive_key(
    hasher: &KeyedHasher,
    scope: &IdempotencyScope,
) -> KeyHash {
    let canonical = format!(
        "{}|{}|{}",
        scope.tenant_id,
        scope.operation,
        scope.client_key
    );
    hasher.hash(canonical.as_bytes())
}
```

## 3. Request Fingerprint Conflicts

A request fingerprint is a hash of semantically relevant request fields. It excludes transport metadata and incidental ordering while including the operation, model selection, streaming flag, and a hash of content payloads.

| Stored key | Submitted fingerprint | Decision |
|---|---|---|
| Not found | Any | Create idempotency state and execute |
| Found | Same fingerprint | Replay stored outcome or wait for leader |
| Found | Different fingerprint | Reject with `idempotency_key_conflict` |
| Found | Fingerprint cannot be computed | Fail closed with a validation error |

`idempotency_key_conflict` maps to HTTP 409 with a stable gateway-owned code registered in the public taxonomy. Conflict responses include safe messages only; they never include prompt or completion content.

## 4. State Machine

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> InProgress: Insert wins
    Received --> Replay: Duplicate key
    InProgress --> Completed
    InProgress --> Failed
    InProgress --> Cancelled
    Completed --> Replay
    Failed --> Replay
    Cancelled --> Replay
    Replay --> [*]
```

The first request wins the atomic insert and becomes the leader. Duplicate requests never start another provider operation.

## 5. Concurrent Duplicates

1. Insert idempotency state with a database unique constraint or equivalent atomic operation.
2. The winning request executes the operation.
3. Concurrent duplicates wait within their remaining request deadline or return `idempotency_in_progress`.
4. `idempotency_in_progress` may include `Retry-After` when the leader is expected to finish in a bounded window.
5. Duplicates must not retry immediately in a tight loop.
6. The leader records exactly one terminal outcome for all replays.

Lost leadership, cancelled leaders, and crashes are resolved through the stored state and bounded reconciliation, not by allowing a second execution.

## 6. Gateway vs Provider Idempotency

| Aspect | Gateway deduplication | Provider idempotency |
|---|---|---|
| Owner | `llm-gateway` | Provider |
| Scope | Tenant and operation | Provider-specific request semantics |
| Storage | Gateway durable state plus bounded temporary state | Provider-managed |
| Effect | Prevents duplicate gateway execution and replays stored outcome | May prevent duplicate provider-side effect |
| Availability | Required for operations marked idempotent | Optional and adapter-specific |
| Streaming | Controls duplicate stream start; no replay after partial output | May not apply to streams |
| Key handling | Hashed gateway key | Derived opaque provider key only when supported |

Provider idempotency never replaces gateway deduplication. The gateway key is not forwarded as a raw client value.

## 7. Storage and TTL

| State | Storage | Rule |
|---|---|---|
| Active operation | Durable unique record | Created atomically before provider execution |
| Temporary coordination | Redis with bounded TTL | Advisory acceleration only |
| Terminal outcome | Durable record | Replayed until retention expires |
| Expired key | Removed by bounded cleanup | Treated as a new request only after full TTL |

Redis state loss must never make a non-idempotent operation appear new. See `redis-resilience.md`.

## 8. Exact-Once Limitation

The gateway cannot guarantee exactly-once effects across the gateway, provider, and external systems. A crash after a provider call begins but before the outcome is recorded can still cause provider-side cost or side effects.

The gateway provides:

1. At-most-once gateway execution for an active scoped key.
2. Deterministic replay of stored terminal outcomes.
3. Conflict detection for reused keys with different semantics.
4. Optional provider idempotency support to reduce duplicate provider effects.

Exactly-once external side effects require provider support or a transactional boundary that the gateway does not control.

## 9. Public Error Semantics

| Condition | HTTP | Error code |
|---:|---|---|
| Reused key with different fingerprint | 409 | `idempotency_key_conflict` |
| Duplicate request still in progress | 409 | `idempotency_in_progress` |
| Required idempotency state unavailable | 503 | `service_overloaded` or safe server error |
| Invalid key format | 400 | `invalid_request` |

Errors use the standard envelope and stable messages. No raw key, prompt, completion, provider body, or credential appears in a response.

## 10. Observability and Testing

| Metric | Purpose |
|---|---|
| `gateway_idempotency_hits_total` | Replays of stored outcomes |
| `gateway_idempotency_conflicts_total` | Fingerprint conflicts |
| `gateway_idempotency_in_progress_total` | Bounded duplicate waits or 409 responses |
| `gateway_idempotency_store_failures_total` | State backend failures |
| `gateway_idempotency_reconciled_total` | Recovered leaderless records |

| Level | Requirement |
|---|---|
| Unit | Scoped key derivation and hashing |
| Unit | Fingerprint conflict detection |
| Integration | Concurrent duplicate requests execute once |
| Integration | Tenant and operation isolation |
| Integration | Replay of completed, failed, and cancelled outcomes |
| Failure | Redis state loss does not create duplicate execution |
| Failure | Crash before outcome recording is reconciled |
| Security | No raw key or request content in logs or metrics |

## 11. Related Documents

- `docs/04-api/error-responses.md`
- `docs/06-architecture/error-handling.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `graceful-degradation.md`
- `redis-resilience.md`
