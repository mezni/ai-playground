# Domain Class Diagram — llm-gateway

## 1. Purpose

Visualize the main candidate entities, value objects, and domain relationships for Inference and Routing.

## 2. Conceptual Class Diagram

```mermaid
classDiagram
    class LogicalRequest {
        +RequestId id
        +RequestStatus status
        +ModelAlias requested_model
        +start()
        +complete()
        +fail()
        +cancel()
    }

    class ProviderAttempt {
        +ProviderAttemptId id
        +AttemptStatus status
        +ProviderId provider_id
        +ModelId model_id
        +start()
        +succeed()
        +fail()
        +cancel()
    }

    class RoutingPolicy {
        +RoutingPolicyId id
        +RoutingStrategy strategy
        +evaluate()
    }

    class RoutingDecision {
        +RoutingDecisionId id
        +ProviderId selected_provider
        +ModelId selected_model
        +reason_code
    }

    class ModelAlias {
        <<Value Object>>
        +String value
    }

    class RetryPolicy {
        <<Value Object>>
        +maximum_attempts
        +backoff_strategy
    }

    class FallbackPolicy {
        <<Value Object>>
        +enabled
        +fallback_limit
    }

    class RoutingCandidate {
        <<Value Object>>
        +ProviderId provider_id
        +ModelId model_id
    }

    LogicalRequest "1" --> "*" ProviderAttempt
    LogicalRequest --> ModelAlias
    LogicalRequest --> RoutingDecision
    RoutingPolicy --> RetryPolicy
    RoutingPolicy --> FallbackPolicy
    RoutingDecision --> RoutingCandidate
```

## 3. Notes

- The diagram represents candidate domain structures.
- It does not establish final aggregate boundaries.
- RoutingDecision may be an immutable value object rather than an entity.
- RoutingPolicy may contain nested value objects.
- ProviderAttempt and LogicalRequest require further aggregate consistency analysis.

## 4. Next Modeling Activities

- Define aggregates and aggregate roots.
- Identify invariants requiring transactional consistency.
- Define repository interfaces.
- Identify domain events.
- Define domain errors.
- Implement domain tests.
