# Routing Domain Model

## 1. Purpose

Define the initial domain model for the Routing bounded context.

Routing evaluates policies and selects an eligible provider/model combination for an inference request.

## 2. Responsibilities

- Manage routing policies.
- Evaluate candidate providers.
- Select eligible model/provider combinations.
- Apply retry policies.
- Apply fallback policies.
- Explain routing decisions.
- Respect provider and model restrictions.

## 3. Candidate Entities

### RoutingPolicy

Represents the rules used to select providers and models.

Candidate attributes:
- routing_policy_id
- name
- tenant_id
- strategy
- enabled
- priority

Responsibilities:
- Define candidate selection rules.
- Define applicable scope.
- Maintain policy lifecycle.

### RoutingDecision

Represents the result of evaluating a routing policy for a logical request.

Candidate attributes:
- decision_id
- request_id
- selected_provider_id
- selected_model_id
- policy_id
- reason_code
- selected_at

A routing decision may be modeled as an immutable result rather than a mutable entity. This depends on its persistence and audit requirements.

## 4. Candidate Value Objects

### RoutingStrategy

Potential values:
- PriorityBased
- RoundRobin
- Weighted
- LowestCost
- LowestLatency

### RetryPolicy

Candidate properties:
- maximum_attempts
- backoff_strategy
- retryable_error_categories
- maximum_elapsed_time

### FallbackPolicy

Candidate properties:
- enabled
- eligible_error_categories
- alternative_candidates
- fallback_limit

### RoutingCandidate

Represents a provider/model combination considered during routing.

### ProviderEligibility

Represents the eligibility of a provider for a particular request.

### ModelCompatibility

Represents whether a model supports the requested capabilities.

## 5. Routing Process

1. Resolve the public model alias.
2. Load applicable routing policy.
3. Retrieve candidate providers and models.
4. Evaluate eligibility.
5. Apply routing strategy.
6. Select a candidate.
7. Produce a routing decision.
8. Return the decision to Inference.

## 6. Domain Invariants

- A selected candidate must satisfy the applicable policy.
- A disabled provider cannot be selected.
- A disabled model cannot be selected.
- A model must support required request capabilities.
- Retry limits must be respected.
- Fallback must be explicitly permitted.
- Routing must not expose provider credentials.
- Routing must respect organization and project restrictions.

## 7. Domain Services

Potential services:
- RoutingPolicyEvaluator
- CandidateSelectionService
- RetryEligibilityPolicy
- FallbackEligibilityPolicy

These are conceptual candidates. Some may become methods on domain objects or application services. See `docs/07-domain/domain-services.md`.

## 8. Domain Events

Candidate events:
- RoutingPolicyCreated
- RoutingPolicyUpdated
- RoutingDecisionMade
- ProviderFallbackSelected
- RoutingFailed

Canonical event naming and ownership are defined in `docs/07-domain/domain-events.md`. The assignment of `ProviderAttempt*` events to Routing is an open decision recorded as DEC-012-12.

## 9. Important Design Boundaries

Routing does not:
- Execute provider HTTP requests.
- Manage provider credentials.
- Persist inference responses.
- Calculate provider invoices.
- Implement provider-specific request mappings.

Inference executes requests. Provider Management owns provider configuration. Model Catalog owns model registration. Usage & Billing owns cost calculation.

## 10. Capabilities, Health, and Eligibility

Routing consumes provider and model capability information to evaluate `ProviderEligibility` and `ModelCompatibility`. Capabilities must be explicit and model-aware (DEC-017-08). A request requiring an unsupported capability is rejected before provider execution.

Provider health is maintained by Provider Management and consumed as health evidence (DEC-017-13). Health is distinct from capability and eligibility: a healthy provider can be ineligible for a specific request.

```text
ModelDescriptor capabilities
        +
ProviderCapabilities
        +
Provider health
        v
ProviderEligibility / ModelCompatibility
        v
RoutingCandidate
```

Routing does not implement provider request mappings, hold credentials, or retry/fallback inside provider adapters. Retry and fallback remain routing/application policy (DEC-017-10). See `docs/06-architecture/provider-capabilities.md` and `docs/06-architecture/provider-error-mapping.md`.

## 11. Open Questions

- Should routing policies be organization-specific, project-specific, or both?
- How are conflicting policies resolved?
- Should provider health be queried live or consumed from a maintained state?
- How should routing decisions be explained and audited?
- Which routing strategies belong in the first release?
