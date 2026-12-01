# Provider Fallback Policy

## 1. Purpose

Define when the gateway may serve a request with a different capability level, model tier, or degraded response mode instead of failing.

Fallback is an explicit, configured degradation of capability. It is distinct from retry (`retry-policy.md`) and failover (`provider-failover.md`), which attempt equivalent capacity for the same logical request.

## 2. Fallback Classes

| Class | Example | Default posture |
|---|---|---|
| Equivalent provider/model | Same capabilities, different provider | Failover, not fallback |
| Lower-cost model | Same capability class, different quality tier | Allowed only with explicit config permission |
| Reduced context window | Smaller supported input window | Allowed only when request fits and tenant permits |
| Non-streaming equivalent | Same model delivered as complete response | Allowed only before stream start and if client accepts |
| Reduced tool capability | Tools unavailable in fallback model | Deny by default; explicit opt-in only |
| Cached or queued response | Previously computed or deferred output | Deny unless a separately documented policy allows it |
| Reject request | No safe fallback available | Default outcome |

Every fallback must preserve the public API contract in `docs/04-api/`.

## 3. Eligibility Gates

Fallback requires all failover gates plus capability-specific gates.

| Gate | Requirement |
|---|---|
| Explicit config permission | Fallback chain enabled for this model and operation |
| Tenant authorization | Tenant permitted to use the fallback model/provider |
| Capability compatibility | Required features supported after downgrade |
| Streaming mode | Fallback supports the mode and no output has been emitted |
| Data residency | Fallback processing location is permitted |
| Budget and quota | Fallback cost fits remaining budget/quota |
| Capacity | Fallback domain has available bulkhead capacity |
| Quality-tier acceptance | Tenant/config permits the lower tier |
| Idempotency | Work is safe to repeat or protected by idempotency key |
| Deadline and retry budget | Remaining time and credits allow another attempt |

A failed gate denies fallback. Denial never relaxes security, residency, budget, or tenant policy.

## 4. Configuration

```yaml
fallback:
  enabled: false
  chains:
    smart-chat:
      - target_model: standard-chat
        allow_quality_downgrade: true
        streaming: allowed_before_first_chunk
        residency: same_region_only
        max_fallback_depth: 1
      - target_model: legacy-chat
        allow_quality_downgrade: false
        enabled: false
  tenant_opt_out: honored
```

Values are illustrative. Configuration is immutable and versioned through `docs/09-configuration-management/`; fallback decisions use the snapshot active at admission.

## 5. Decision Flow

```mermaid
flowchart TD
    A[Primary attempt failed] --> B{Failover eligible}
    B -->|yes| C[Failover per provider-failover policy]
    B -->|no| D{Fallback explicitly enabled}
    D -->|no| E[Standardized error]
    D -->|yes| F[Apply all fallback gates]
    F -->|denied| E
    F -->|allowed| G{Stream already started}
    G -->|yes| H[Stream error; no switch]
    G -->|no| I[Attempt fallback model]
    I --> J[Report served model and usage]
```

Fallback is evaluated after failover eligibility, never before authorization and compatibility checks.

## 6. Transparency

1. The public response identifies the model actually served using existing API contract fields.
2. Fallback usage is recorded in telemetry with bounded identifiers.
3. If the API contract exposes a fallback indicator, it must be truthful and must not expose internal provider credentials or raw error data.
4. Usage and cost are attributed to the fallback model actually used.
5. A fallback response is never presented as the originally requested model.

## 7. Streaming Constraints

| Stage | Rule |
|---|---|
| Before first chunk | Fallback may be selected after all gates pass |
| After first chunk | No switch, downgrade, or re-generation under the same stream |
| Fallback model cannot stream | Deny fallback for streaming requests |
| Mid-stream failure | Emit stream error event and close per `docs/04-api/streaming-and-sse.md` |
| Client-initiated new request | Treated as a new request with new policy checks |

No silent switch after the first public chunk is permitted. This matches `provider-failover.md` and the streaming contract in `docs/06-architecture/provider-streaming.md`.

## 8. Security and Policy Invariants

1. Fallback never bypasses authentication, authorization, tenant isolation, data residency, quotas, or budgets.
2. A lower-residency or lower-security target is never selected as fallback.
3. Tenant opt-out and administrative disables are honored immediately for new requests.
4. Fallback cannot be used to evade unsupported-capability validation.
5. Prompt, completion, credential, and raw provider error body data are not logged or exposed in fallback metadata.

## 9. Observability

Record fallback attempt, selected model, gate denials, quality downgrade flag, and final outcome. Use `docs/10-observability/` for correlation, `docs/18-operations/metrics-catalog.md` for metrics, and `docs/18-operations/alerting-strategy.md` for alerts on unexpected fallback rates.

## 10. Verification

| Level | What to verify |
|---|---|
| Unit | Chain parsing and gate evaluation |
| Unit | Quality downgrade and streaming restrictions |
| Integration | Budget, residency, and authorization denials |
| Streaming | No fallback after first chunk |
| Security | Tenant opt-out and policy invariants |
| Load | Fallback does not create unbounded attempt chains |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-05 | Fallback is explicit, bounded, and evaluated after failover eligibility | Proposed |
| ADR-024-08 | Streaming fallback is allowed only before the first chunk | Proposed |

## 12. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/18-operations/runbook.md`
- `provider-failover.md`
