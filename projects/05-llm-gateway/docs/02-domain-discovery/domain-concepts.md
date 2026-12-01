# Domain Concepts — llm-gateway

## 1. Purpose

Identify the important business concepts discovered from the requirements, use cases, and business processes.

This document is a conceptual inventory. It does not establish final entity, value object, aggregate, or database design.

## 2. Concept Inventory

### A. Organization and Access Management

| Concept | Initial responsibility |
|---|---|
| Organization | Represents a tenant or customer grouping |
| Project | Groups client applications and resources |
| User | Represents an administrative identity |
| Role | Groups permissions |
| Permission | Defines an allowed action |
| GatewayApiKey | Authenticates client applications |
| ApiKeyScope | Defines key access restrictions |

### B. Provider Management

| Concept | Initial responsibility |
|---|---|
| Provider | Represents an external LLM provider |
| ProviderCredential | Represents provider authentication material |
| ProviderConfiguration | Stores provider connection settings |
| ProviderHealth | Represents operational health information |
| ProviderAdapter | Implements provider-specific communication |

### C. Model Management

| Concept | Initial responsibility |
|---|---|
| Model | Represents an available provider model |
| ModelAlias | Identifies a model through the gateway |
| ModelCapability | Describes supported operations |
| ModelPricing | Defines model pricing |
| PricingVersion | Identifies a pricing configuration over time |

### D. Inference Management

| Concept | Initial responsibility |
|---|---|
| LogicalRequest | Represents a client inference request |
| ProviderAttempt | Represents an individual provider invocation |
| RequestContext | Carries resolved identity and policy information |
| RoutingPolicy | Defines provider selection rules |
| RoutingDecision | Represents the result of route evaluation |
| RetryPolicy | Defines retry conditions |
| FallbackPolicy | Defines alternative execution behavior |
| InferenceResponse | Represents the normalized result |

### E. Reliability Management

| Concept | Initial responsibility |
|---|---|
| RateLimitPolicy | Defines request rate restrictions |
| ConcurrencyPolicy | Defines simultaneous execution restrictions |
| QuotaPolicy | Defines consumption limits |
| CircuitBreakerState | Represents provider circuit state |
| TimeoutPolicy | Defines operation deadlines |

### F. Usage and Financial Management

| Concept | Initial responsibility |
|---|---|
| UsageRecord | Records consumption for an attempt |
| CostCalculation | Calculates cost using usage and pricing |
| EstimatedCost | Represents a calculated, unreconciled cost |
| ReconciledCost | Represents cost confirmed against billing data |
| Budget | Defines spending limits |
| UsageSummary | Aggregates consumption for reporting |

### G. Audit and Observability

| Concept | Initial responsibility |
|---|---|
| AuditEvent | Records administrative and security actions |
| RequestLog | Records operational request information |
| Metric | Represents a measured operational value |
| Trace | Represents an execution path across components |

## 3. Important Distinctions

### Gateway API key versus provider credential

These are different concepts with different security boundaries.

### Logical request versus provider attempt

One logical request can result in multiple provider attempts.

### Model versus model alias

A provider model identifier is not necessarily the same as the public gateway model alias.

### Usage versus cost

Usage measures consumption. Cost is derived from usage and pricing.

### Provider enabled status versus provider health

An administrator can enable a provider that is currently unhealthy. These states must not be conflated.

## 4. Modeling Status

All concepts in this document are candidates.

Their final classification as entities, value objects, aggregates, domain services, or policies will be decided during detailed domain modeling.
