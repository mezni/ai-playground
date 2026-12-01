# Integration Contracts — llm-gateway

## 1. Purpose

Define the initial contracts through which bounded contexts exchange information.

These are conceptual contracts. Final Rust types and serialization formats will be designed during application and interface design.

## 2. Contract Design Principles

1. Contracts belong to the producing context.
2. Consumers should depend on stable public contracts, not internal domain objects.
3. Contracts should contain only information needed by consumers.
4. Contracts should be versionable.
5. Contracts should avoid infrastructure-specific types.
6. Sensitive values must never be included unless strictly required.
7. Asynchronous events should be designed for duplicate delivery and replay.

## 3. Contract Inventory

### IC-001: OrganizationContext

Producer: Organization Management

Consumers: Inference and administrative application services.

Purpose:
- Identify the organization.
- Identify the project.
- Communicate applicable tenant scope.

Conceptual fields:
- organization_id
- project_id
- context_version

### IC-002: AuthorizationResult

Producer: Identity & Access

Consumers: Admin API and Inference.

Purpose:
- Communicate whether a requested operation is authorized.

Conceptual fields:
- subject_id
- resource_id
- action
- decision
- policy_version
- evaluated_at

The contract must not contain raw credentials.

### IC-003: ProviderEligibility

Producer: Provider Management

Consumer: Routing.

Purpose:
- Supply provider information required to evaluate route candidates.

Conceptual fields:
- provider_id
- provider_type
- enabled
- operational_status
- configuration_reference

Provider secrets must never be included.

### IC-004: ModelDescriptor

Producer: Model Catalog

Consumer: Routing.

Purpose:
- Describe the model and capabilities available for routing.

Conceptual fields:
- model_id
- public_alias
- provider_id
- provider_model_id
- capabilities
- enabled

### IC-005: RoutingDecision

Producer: Routing

Consumer: Inference.

Purpose:
- Return the selected provider/model candidate.

Conceptual fields:
- decision_id
- logical_request_id
- provider_id
- model_id
- routing_policy_id
- selected_at
- decision_reason_code

### IC-006: InferenceUsageRecorded

Producer: Inference

Consumer: Usage & Billing.

Purpose:
- Communicate execution and usage information.

Conceptual fields:
- event_id
- logical_request_id
- provider_attempt_id
- organization_id
- project_id
- provider_id
- model_id
- input_tokens
- output_tokens
- usage_status
- outcome
- occurred_at

Usage values may be absent when a provider does not report them.

### IC-007: ProviderHealthChanged

Producer: Provider Management

Consumer: Observability.

Purpose:
- Report changes in provider health.

Conceptual fields:
- event_id
- provider_id
- previous_status
- current_status
- observed_at
- reason_code

### IC-008: RequestTelemetryRecorded

Producer: Inference

Consumer: Observability.

Purpose:
- Supply request execution telemetry.

Conceptual fields:
- correlation_id
- logical_request_id
- outcome
- duration
- provider_id
- model_id
- occurred_at

Telemetry should avoid raw prompts, completions, and credentials by default.

### IC-009: BudgetStatus

Producer: Usage & Billing

Consumer: Administrative applications and policy enforcement.

Purpose:
- Communicate budget consumption and status.

Conceptual fields:
- budget_id
- scope_id
- limit
- consumed_amount
- remaining_amount
- currency
- status
- evaluated_at

### Provider Execution Boundary

Provider execution is an application-owned port contract, not another inter-context event. `LlmProvider` accepts a provider identifier, provider model identifier, normalized request, deadline, and correlation identifier. It returns normalized output, optional usage, optional provider request identifier, a stream, or a normalized `ProviderPortError`. See `docs/06-architecture/provider-port-contracts.md`.

Capability and health inputs remain described by IC-003 `ProviderEligibility` and IC-004 `ModelDescriptor`. The provider execution contract must never contain credentials, raw provider JSON, or provider SDK types.

## 4. Event Design

Events should represent facts that have already happened.

Examples:
- `InferenceUsageRecorded`
- `ProviderHealthChanged`
- `ProviderDisabled`
- `ModelRegistered`
- `ApiKeyRevoked`
- `BudgetThresholdReached`

Use commands for requests to perform an action, and events for notifications that an action has occurred.

## 5. Versioning

- Include a contract version where necessary.
- Avoid changing existing event meanings.
- Add optional fields where backward-compatible.
- Use explicit migration strategies for breaking changes.
- Document event ownership and consumers.

## 6. Reliability Requirements

For asynchronous delivery:
- Use durable storage or an appropriate transactional publishing strategy.
- Expect duplicate delivery.
- Make consumers idempotent.
- Provide retry and dead-letter handling.
- Track processing failures.
- Define retention and replay policies.

## 7. Open Questions

- Will the first release use in-process interfaces or a message broker?
- Which events require durable delivery?
- What event schema format should be used?
- How will contract compatibility be tested?

## 8. Related Documents

- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/03-domain-modeling/integration-events.md`
