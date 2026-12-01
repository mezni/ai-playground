# Integration Events

## 1. Purpose

Define the event contracts used to communicate committed business facts between `llm-gateway` bounded contexts.

Integration events communicate business facts across context boundaries. They must not expose internal aggregate implementations or infrastructure types.

Domain event concepts, naming, and in-context dispatch are defined in `docs/07-domain/domain-events.md`.

## 2. Design Principles

- The producing bounded context owns the meaning of an event.
- An integration event represents a committed business fact, not a command.
- Published contracts must be versioned.
- Events contain only the information consumers need.
- Consumers maintain their own local representations.
- Consumers must tolerate duplicate delivery.
- Events must not contain secrets or unnecessary sensitive inference content.
- Application and domain code depends on event abstractions, not on a broker client.

Rule: never expose an aggregate's internal domain event structure directly as a public integration contract.

## 3. Initial Event Catalog

| Event | `event_type` | Owner | Candidate consumers | Priority |
|---|---|---|---|---|
| `InferenceRequested` | `inference.requested` | Inference | Analytics, Admission reporting | High |
| `InferenceCompleted` | `inference.completed` | Inference | Usage & Billing, Analytics | High |
| `InferenceFailed` | `inference.failed` | Inference | Analytics, Alerting | High |
| `ProviderAttemptFailed` | `routing.provider_attempt_failed` | Routing | Observability, Provider Management | High |
| `UsageRecorded` | `usage.recorded` | Usage & Billing | Billing, Analytics | High |
| `ProviderHealthChanged` | `provider.health_changed` | Provider Management | Routing, Admin | High |
| `ProviderDisabled` | `provider_management.provider_disabled` | Provider Management | Routing, Audit | Medium |
| `RoutingPolicyUpdated` | `routing.policy_updated` | Routing | Routing cache, Audit | Medium |
| `CostCalculated` | `usage.cost_calculated` | Usage & Billing | Budget Management, Analytics | Medium |
| `BudgetExceeded` | `usage.budget_exceeded` | Usage & Billing | Notifications, Reporting | Medium |

This is a candidate catalog. A context should publish an event only when another context has a real need for it.

`ProviderAttemptStarted` and `ProviderAttemptSucceeded` are initially internal domain events. Observability should receive telemetry directly rather than turning every provider attempt into a distributed integration event.

The conceptual `InferenceUsageRecorded` contract in `docs/02-domain-discovery/integration-contracts.md` is split into `InferenceCompleted` / `InferenceFailed` from Inference and `UsageRecorded` from Usage & Billing.

`ProviderAttempt*` ownership is an open decision: the current aggregate model places `ProviderAttempt` in Inference, while this catalog assigns those facts to Routing. Resolve this before implementation.

## 4. Event Ownership Matrix

| Bounded context | Domain event | Integration event |
|---|---|---|
| Inference | `InferenceAccepted`, `InferenceCompleted`, `InferenceFailed` | `InferenceCompleted`, `InferenceFailed` |
| Routing | `ProviderAttemptStarted`, `ProviderAttemptFailed`, `ProviderAttemptSucceeded` | `ProviderAttemptFailed` |
| Usage & Billing | `UsageCalculated` | `UsageRecorded` |
| Provider Management | `ProviderHealthStatusChanged` | `ProviderHealthChanged` |

The similar names are intentional: the domain event is an internal occurrence; the integration event is an external contract.

Ownership rules:

1. The publishing context owns the event definition.
2. Consumers cannot modify published events.
3. Consumers must not depend on publisher aggregates.
4. Integration events contain only required information.
5. Consumers maintain their own local representations.
6. Cross-context communication uses integration contracts.

## 5. Event Envelope

Every integration event uses one envelope with consistent metadata.

| Field | Purpose |
|---|---|
| `event_id` | Unique event identity |
| `event_type` | Stable event classification |
| `event_version` | Contract version |
| `occurred_at` | Business occurrence timestamp |
| `published_at` | Publication timestamp |
| `producer` | Publishing bounded context |
| `correlation_id` | Connects related operations |
| `causation_id` | Identifies the command or event that caused this event |
| `aggregate_id` | Originating aggregate |
| `aggregate_version` | Aggregate sequence for ordering |
| `tenant_id` | Organization scope, when applicable |
| `data` | Event-specific payload |

Do not add every possible business field to the envelope. Business-specific information belongs in `data`.

Recommended Rust representation:

```rust
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IntegrationEvent<T> {
    pub event_id: Uuid,
    pub event_type: String,
    pub event_version: u32,
    pub occurred_at: DateTime<Utc>,
    pub published_at: Option<DateTime<Utc>>,
    pub producer: String,
    pub correlation_id: String,
    pub causation_id: Option<String>,
    pub aggregate_id: Option<String>,
    pub aggregate_version: Option<u64>,
    pub tenant_id: Option<String>,
    pub data: T,
}
```

The envelope supports:

- Event identification.
- Event versioning.
- Correlation across services.
- Causation tracking.
- Producer identification.
- Aggregate ordering.
- Event delivery diagnostics.

## 6. Example Contract: InferenceCompleted

Event type: `inference.completed`

Version: `1`

Rust payload:

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InferenceCompletedV1 {
    pub logical_request_id: String,
    pub organization_id: String,
    pub model_id: String,
    pub provider_id: String,
    pub input_tokens: u64,
    pub output_tokens: u64,
    pub duration_ms: u64,
}
```

Serialized event:

```json
{
  "event_id": "evt_123456",
  "event_type": "inference.completed",
  "event_version": 1,
  "occurred_at": "2026-11-28T20:00:00Z",
  "published_at": null,
  "producer": "inference",
  "correlation_id": "req_123456",
  "causation_id": "evt_123455",
  "aggregate_id": "req_123456",
  "aggregate_version": 3,
  "tenant_id": "org_123",
  "data": {
    "logical_request_id": "req_123456",
    "organization_id": "org_123",
    "model_id": "gpt-4.1",
    "provider_id": "openai",
    "input_tokens": 1200,
    "output_tokens": 450,
    "duration_ms": 2400
  }
}
```

`logical_request_id` is the gateway's canonical identifier for one inference request. Timestamps and identifiers in this example are illustrative; the contract is proposed, not implemented.

The payload deliberately excludes:

- Prompts and completion contents.
- Provider API keys and authorization headers.
- Raw provider error bodies.
- Internal database records.
- Broker or transport metadata.

## 7. Example Contract: ProviderAttemptFailed

Event type: `routing.provider_attempt_failed`

Version: `1`

Example payload:

```json
{
  "logical_request_id": "req_123",
  "provider_attempt_id": "attempt_001",
  "provider_id": "provider_openai",
  "failure_category": "rate_limited",
  "retryable": true,
  "attempt_number": 1
}
```

Failure categories must use the gateway-owned vocabulary in `docs/07-domain/error-taxonomy.md`. Consumers should use stable identifiers to retrieve authorized details when necessary.

## 8. Example Contract: ProviderDisabled

Event type: `provider_management.provider_disabled`

Version: `1`

Example payload:

```json
{
  "provider_id": "provider_openai",
  "reason_code": "administrator_disabled"
}
```

Routing can consume this event to refresh its provider eligibility view. The event does not instruct Routing to change provider configuration. Provider Management remains the owner of that configuration.

## 9. Example Contract: UsageRecorded

Event type: `usage.recorded`

Version: `1`

Example payload:

```json
{
  "logical_request_id": "req_123",
  "provider_attempt_id": "attempt_002",
  "organization_id": "org_123",
  "tenant_id": "tenant_123",
  "provider_id": "provider_anthropic",
  "model_id": "model_456",
  "input_tokens": 120,
  "output_tokens": 340,
  "usage_source": "provider_reported"
}
```

Usage ownership and token semantics must be documented. Distinguish provider-reported values from estimates.

## 10. Versioning Strategy

Use explicit integer versions in the envelope. Event type names remain stable across versions.

```json
{
  "event_type": "inference.completed",
  "event_version": 1
}
```

Examples of versioned contracts:

- `InferenceCompletedV1`, `InferenceCompletedV2`.
- `UsageRecordedV1`.
- `ProviderHealthChangedV1`.

### 10.1 Compatibility Rules

| Change | Compatibility |
|---|---|
| Add optional field | Usually backward compatible |
| Add required field | Potentially breaking |
| Remove field | Breaking |
| Rename field | Breaking |
| Change field type | Breaking |
| Change event meaning | Breaking |
| Add new event type | Usually compatible |

### 10.2 Versioning Rules

1. Never silently change the meaning of an existing event.
2. Prefer additive changes.
3. Preserve existing consumers during migrations.
4. Introduce a new version for breaking changes.
5. Document migration requirements.
6. Validate event schemas automatically in CI.
7. Define a deprecation period for old versions.
8. Retain old schema support for as long as old events may be replayed.

Do not change V1 in place if existing consumers depend on its original contract.

## 11. Security and Privacy

- Never publish raw gateway or provider credentials.
- Avoid sending prompts and model responses through general-purpose event streams.
- Include tenant identifiers for tenant-scoped events.
- Enforce authorization at consumer access boundaries.
- Apply retention and access controls to event storage.
- Avoid exposing sensitive internal provider errors to unrelated consumers.
- Validate payloads at consumer boundaries before use.

## 12. Initial Implementation Strategy

Begin with in-process event mapping inside the modular monolith.

Introduce a durable outbox for events that must survive process restarts and be delivered asynchronously.

Start with PostgreSQL as the outbox and initial event storage. A dedicated message broker is an infrastructure decision, not a domain requirement, and should be introduced only when scale, throughput, independent consumer scaling, or operational requirements justify it.

## 13. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Event naming and ownership |
| Unit | Envelope construction |
| Unit | Serialization and deserialization of each contract version |
| Integration | Version compatibility |
| Integration | Cross-context delivery |
| Integration | Unsupported event version handling |
| Integration | Outbox publication |
| Security | Sensitive payload protection |

## 14. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-012-05 | Use an event envelope | Proposed |
| DEC-012-09 | Version integration contracts | Proposed |
| DEC-012-12 | Resolve `ProviderAttempt*` ownership between Inference and Routing | Open |

## 15. Related Documents

- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/02-domain-discovery/integration-contracts.md`
- `docs/02-domain-discovery/bounded-contexts.md`
- `docs/07-domain/error-taxonomy.md`
