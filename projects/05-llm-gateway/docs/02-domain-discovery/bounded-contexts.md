# Bounded Context Discovery — llm-gateway

## 1. Purpose

Identify candidate bounded contexts based on domain responsibilities and language.

These boundaries are conceptual and will be refined through context mapping and aggregate design.

## 2. Candidate Bounded Contexts

### BC-001: Identity and Access

Responsibilities:
- User identity
- Roles
- Permissions
- Administrative authorization

Primary concepts:
- User
- Role
- Permission
- Identity

### BC-002: Organization Management

Responsibilities:
- Organization lifecycle
- Project lifecycle
- Organization-level configuration
- Project ownership

Primary concepts:
- Organization
- Project

### BC-003: Provider Management

Responsibilities:
- Provider registration
- Provider configuration
- Provider credential references
- Provider enablement
- Provider health administration

Primary concepts:
- Provider
- ProviderConfiguration
- ProviderCredentialReference
- ProviderHealth

### BC-004: Model Catalog

Responsibilities:
- Model registration
- Public model aliases
- Provider model identifiers
- Model capabilities
- Model availability

Primary concepts:
- Model
- ModelAlias
- ModelCapability

### BC-005: Inference

Responsibilities:
- Receive logical requests
- Coordinate execution
- Track provider attempts
- Normalize responses
- Manage streaming lifecycle

Primary concepts:
- LogicalRequest
- ProviderAttempt
- InferenceResponse

### BC-006: Routing

Responsibilities:
- Evaluate routing policies
- Select providers and models
- Coordinate retry eligibility
- Coordinate fallback eligibility
- Record routing decisions

Primary concepts:
- RoutingPolicy
- RoutingDecision
- RetryPolicy
- FallbackPolicy

### BC-007: Usage and Billing

Responsibilities:
- Capture usage
- Associate usage with requests and attempts
- Manage pricing versions
- Calculate estimated costs
- Aggregate consumption
- Manage budgets

Primary concepts:
- UsageRecord
- PricingVersion
- CostCalculation
- Budget

### BC-008: Observability

Responsibilities:
- Operational metrics
- Logs
- Traces
- Health reporting
- Operational alerts

Primary concepts:
- Metric
- Trace
- HealthStatus

## 3. Context Boundaries

The bounded contexts should own their own business rules and models.

A context may expose an application interface or API to other contexts. Other contexts should not directly manipulate its internal domain objects.

## 4. Important Boundary Decisions

- Provider Management owns provider configuration.
- Model Catalog owns model registration and public aliases.
- Inference owns logical request execution.
- Routing owns routing policy evaluation and routing decisions.
- Usage and Billing owns usage and pricing calculations.
- Identity and Access owns administrative identity and authorization concepts.

## 5. Context Ownership and Data

Each bounded context should have clear ownership of its data.

This does not require a separate database for every context.

A modular monolith with clearly separated modules and explicit interfaces is a reasonable initial implementation approach.

## 6. Open Questions

- Should Organization Management and Identity and Access remain separate?
- Should Rate Limiting be its own context or part of Policy Management?
- Provider Health belongs to Provider Management (DEC-017-13); Observability consumes health events.
- Should budgets belong to Usage and Billing?
- Which contexts need synchronous communication?
- Which interactions can use asynchronous events?
