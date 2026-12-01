# Domain Services

## 1. Purpose

Define when business logic belongs in a domain service and how domain services differ from application services.

A domain service contains business logic that does not naturally belong to one aggregate, entity, or value object. It operates on domain concepts and expresses domain rules.

## 2. When to Use a Domain Service

Use a domain service when:

- A rule spans multiple domain objects without belonging to one of them.
- The behavior is a pure domain decision.
- The rule needs to be reused across use cases.
- Placing it inside an aggregate would create inappropriate coupling.

Prefer an aggregate method or value object when the behavior naturally belongs there. Not every operation needs a domain service.

A domain service must not:

- Access repositories.
- Coordinate a use case.
- Call provider APIs.
- Manage transactions.
- Publish integration events.
- Depend on HTTP, database, or broker types.

## 3. Domain Service versus Application Service

| Concern | Domain service | Application service |
|---|---|---|
| Main purpose | Business rules | Use-case orchestration |
| Business knowledge | Yes | Coordinates domain behavior |
| Repository access | Generally no | Through ports |
| External API calls | No | Through ports |
| Transaction coordination | No | Yes |
| Infrastructure dependencies | No | Abstract ports only |
| Example | Provider eligibility | Execute inference |

An application service is not automatically a domain service because it contains business-related code.

## 4. Candidate Domain Services

| Domain service | Owner | Responsibility |
|---|---|---|
| `ProviderSelectionService` | Routing | Evaluate provider eligibility |
| `RoutingPolicyService` | Routing | Apply routing business policies |
| `ModelResolutionService` | Model Catalog | Resolve model compatibility |
| `UsageCalculationService` | Usage & Billing | Calculate billable usage |
| `QuotaPolicyService` | Usage & Billing | Evaluate quota rules |

`ProviderSelectionService` evaluates whether a candidate is eligible. The `ProviderSelector` application port asks the Routing context for a decision. They are not the same thing.

## 5. Rust Examples

Provider eligibility:

```rust
pub struct ProviderSelectionService;

impl ProviderSelectionService {
    pub fn is_eligible(
        provider: &Provider,
        model: &Model,
    ) -> bool {
        provider.is_active() && provider.supports(model)
    }
}
```

Usage calculation:

```rust
pub struct UsageCalculationService;

impl UsageCalculationService {
    pub fn calculate(
        input_tokens: u64,
        output_tokens: u64,
        pricing: &PricingVersion,
    ) -> CalculatedCost {
        pricing.cost_for(input_tokens, output_tokens)
    }
}
```

Pricing rules and financial calculations belong to Usage & Billing, not Model Catalog. See `docs/03-domain-modeling/aggregate-design.md`.

These examples are illustrative. Final signatures depend on the implemented domain model.

## 6. Relationship to Application Services

The application layer loads the required domain objects and calls domain services for business decisions.

```text
Application Use Case
        |
        +--> Load aggregates through repository ports
        |
        +--> Call domain service for a business decision
        |
        +--> Call application ports for external effects
        |
        +--> Persist state and outbox events in a transaction
```

A domain service receives domain values. It does not ask where they came from.

## 7. Ownership Rules

1. Each domain service belongs to one bounded context.
2. It uses that context's language.
3. It must not expose another context's internal model.
4. Cross-context information enters through integration contracts or application ports.
5. Application services coordinate domain services; domain services do not coordinate use cases.

Bounded context ownership is documented in `docs/02-domain-discovery/bounded-contexts.md`.

## 8. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Eligibility rules with different provider and model states |
| Unit | Routing policy decisions |
| Unit | Model compatibility decisions |
| Unit | Usage and cost calculations |
| Unit | Quota policy decisions |
| Architecture | No infrastructure imports in domain services |
| Integration | Application use cases call the correct domain service |

Domain service tests must not need a database, provider API, or application container.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-013-02 | Domain services contain domain rules | Proposed |
| DEC-013-05 | Aggregates protect their own invariants | Proposed |

## 10. Related Documents

- `docs/05-application/application-layer.md`
- `docs/05-application/use-cases.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/07-domain/domain-events.md`
- `docs/03-domain-modeling/aggregate-design.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/03-domain-modeling/inference-domain-model.md`
- `docs/02-domain-discovery/bounded-contexts.md`
