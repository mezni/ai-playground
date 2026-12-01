# Conceptual Domain Model — llm-gateway

## 1. Purpose

Visualize the principal domain concepts and their relationships.

This model is not yet a class diagram, database ERD, or aggregate design.

## 2. Conceptual Relationships

```mermaid
classDiagram
    Organization "1" --> "*" Project
    Organization "1" --> "*" User
    Project "1" --> "*" GatewayApiKey

    Provider "1" --> "*" Model
    Provider "1" --> "*" ProviderCredentialReference

    Model "1" --> "*" ModelCapability
    Model "1" --> "*" PricingVersion

    Project "1" --> "*" LogicalRequest
    LogicalRequest "1" --> "*" ProviderAttempt

    LogicalRequest --> RoutingDecision
    RoutingDecision --> RoutingPolicy
    RoutingDecision --> Model
    RoutingDecision --> Provider

    ProviderAttempt --> Provider
    ProviderAttempt --> Model
    ProviderAttempt --> UsageRecord

    UsageRecord --> CostCalculation
    CostCalculation --> PricingVersion

    Project --> Budget
    Budget --> UsageRecord

    User --> Role
    Role --> Permission
```

## 3. Conceptual Explanation

### Organization and Project

An organization contains projects. Projects group application access, API keys, and usage.

### Provider and Model

A provider exposes one or more models. The gateway registers those models and may assign public aliases.

### Logical Request and Provider Attempt

A logical request can have one or more provider attempts. This supports retries and fallback without losing the original client request identity.

### Routing Policy and Routing Decision

A routing policy defines selection rules. A routing decision records how a candidate was selected for a particular request.

### Usage and Cost

Provider attempts can produce usage records. Cost calculations use recorded usage and applicable pricing versions.

### Budget

A budget applies to an explicitly defined scope and period. The exact relationship between budgets, projects, and organizations requires further design.

### Identity and Permissions

Users are assigned roles, and roles group permissions. Client API keys are a separate authentication mechanism.

## 4. Modeling Limitations

This diagram intentionally omits:
- Aggregate boundaries
- Entity identifiers
- Value object internals
- Domain events
- Repository interfaces
- Database relationships
- Transaction boundaries
- Integration contracts

These will be designed in subsequent steps.
