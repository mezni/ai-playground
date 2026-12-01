# BP-004: Routing and Fallback

## 1. Purpose

Define how the gateway selects a provider/model combination and handles provider failures.

## 2. Trigger

An authenticated, validated inference request reaches the routing engine.

## 3. Routing Inputs

- Requested public model alias
- Organization and project
- Routing policy
- Provider availability
- Model capabilities
- Provider health
- Request constraints
- Rate limits and quotas
- Cost or priority preferences

## 4. Main Process

1. Resolve the requested public model alias.
2. Retrieve the applicable routing policy.
3. Identify provider/model candidates.
4. Exclude disabled or unhealthy candidates.
5. Exclude candidates that do not support the requested capabilities.
6. Apply policy constraints and eligibility rules.
7. Select a candidate according to the configured strategy.
8. Create a provider attempt.
9. Execute the request.
10. Evaluate the outcome.
11. If the failure is retryable, evaluate retry eligibility.
12. If retry is exhausted or unsuitable, evaluate fallback eligibility.
13. If an eligible fallback exists, execute another provider attempt.
14. Otherwise, return the appropriate error.

## 5. Process Flow

```mermaid
flowchart TD
    A[Validated Request] --> B[Resolve Model Alias]
    B --> C[Load Routing Policy]
    C --> D[Find Candidate Providers]
    D --> E[Filter Ineligible Candidates]
    E --> F{Candidate Available?}
    F -->|No| G[Return Routing Error]
    F -->|Yes| H[Select Candidate]
    H --> I[Execute Provider Attempt]
    I --> J{Success?}
    J -->|Yes| K[Normalize Response]
    J -->|No| L[Classify Failure]
    L --> M{Retry Eligible?}
    M -->|Yes| N[Check Retry Budget]
    N --> O{Budget Available?}
    O -->|Yes| I
    O -->|No| P[Evaluate Fallback]
    M -->|No| P
    P --> Q{Fallback Eligible?}
    Q -->|Yes| D
    Q -->|No| R[Return Error]
```

## 6. Routing Strategies

Potential strategies include:

- Priority-based routing
- Round-robin routing
- Weighted distribution
- Lowest-cost eligible provider
- Lowest-latency eligible provider
- Organization-specific routing
- Explicit provider selection

These are candidate strategies. The first implementation should use a deliberately limited set.

## 7. Retry Rules

Retries may be considered for:

- Temporary network failures
- Provider timeouts
- Provider rate limiting
- Selected transient server errors

Retries should not normally be performed for:

- Invalid requests
- Authentication failures
- Permission failures
- Unsupported capabilities
- Other permanent errors

Retry policies must respect:

- Maximum attempts
- Request deadline
- Backoff policy
- Provider retry guidance
- Circuit breaker state

## 8. Fallback Rules

Fallback is permitted only when:

1. Fallback is enabled by the applicable policy.
2. The failure is eligible for fallback.
3. An alternative provider is available.
4. The alternative supports the requested capabilities.
5. The alternative satisfies organization and project restrictions.
6. The request can safely be replayed.

For streaming:

- Before any response data has been delivered, fallback may be possible if replay is safe.
- After partial response data has been delivered, transparent fallback is prohibited.

## 9. Business Rules

- A routing decision must be explainable through its policy and candidate selection data.
- Every provider invocation is a separate attempt.
- A logical request must not be confused with its individual attempts.
- Retries must not bypass organization quotas or provider-specific limits.
- Circuit breakers must prevent repeated requests to providers classified as unavailable.
- Fallback must not silently violate security, privacy, or model capability requirements.

## 10. Outputs

- Selected provider/model
- Routing decision metadata
- Provider attempt records
- Retry/fallback events
- Final response or error

## 11. Related Requirements and Use Cases

- Routing and fallback requirements
- Reliability and performance requirements
- UC-005: Route Inference Request
- UC-006: Execute Provider Fallback

## 12. Open Questions

- Which routing strategies belong in the first release?
- Can organizations override platform routing policies?
- Should cost or latency take priority?
- How will the gateway classify provider errors?
- What is the maximum retry budget?
