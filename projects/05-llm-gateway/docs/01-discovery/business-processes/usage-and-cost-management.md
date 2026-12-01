# BP-006: Usage and Cost Management

## 1. Purpose

Define how the gateway captures inference usage, associates it with organizations and projects, and calculates estimated or actual costs.

## 2. Main Process

1. An inference request is executed.
2. The gateway captures the provider response and usage metadata.
3. The gateway associates usage with the logical request and provider attempt.
4. The system identifies the provider and model.
5. The system retrieves the applicable pricing version.
6. The system calculates cost when sufficient information is available.
7. The system stores usage and cost information.
8. Analytics aggregates usage by organization, project, model, provider, and time period.
9. Administrators and authorized users view usage reports.

## 3. Process Flow

```mermaid
flowchart TD
    A[Inference Attempt Completed] --> B[Capture Provider Usage]
    B --> C{Usage Available?}
    C -->|No| D[Mark Usage Unavailable]
    C -->|Yes| E[Identify Model and Provider]
    E --> F[Resolve Pricing Version]
    F --> G{Pricing Available?}
    G -->|No| H[Store Usage Without Cost]
    G -->|Yes| I[Calculate Estimated Cost]
    I --> J[Persist Usage and Cost]
    H --> J
    D --> K[Persist Usage Status]
    J --> L[Update Analytics]
    K --> L
    L --> M[Display Reports]
```

## 4. Usage Dimensions

Potential usage fields:

- Logical request ID
- Provider attempt ID
- Organization ID
- Project ID
- Gateway model alias
- Provider model ID
- Provider ID
- Input tokens
- Output tokens
- Cached input tokens, if applicable
- Total tokens
- Request duration
- Provider latency
- Completion status
- Usage capture status
- Timestamp

## 5. Cost Calculation

A simplified token-based model is:

Cost = (Input Tokens × Input Price) + (Output Tokens × Output Price)

The actual calculation may require additional dimensions, such as cached tokens, image tokens, audio usage, or provider-specific billing units.

Pricing metadata should identify:

- Provider
- Provider model identifier
- Pricing unit
- Input price
- Output price
- Effective start date
- Effective end date, when applicable
- Currency
- Pricing version

## 6. Actual Versus Estimated Cost

The gateway's calculated cost should initially be treated as an estimate unless reconciled against authoritative provider billing data.

Use explicit cost status values, for example:

- `estimated`
- `reconciled`
- `unavailable`

Never present estimated cost as confirmed provider-invoiced cost.

## 7. Logical Requests and Provider Attempts

One logical request may create multiple provider attempts because of retries or fallback.

Example:

| Logical request | Attempt | Outcome |
|---|---|---|
| req-100 | attempt-1 | Timeout |
| req-100 | attempt-2 | Success |

The accounting model must distinguish:

- Logical request count
- Provider attempt count
- Usage from each attempt
- Usage that is billable according to provider reporting
- Final client-facing request outcome

Do not assume one logical request always produces one billable provider invocation.

Use unique identifiers and idempotent persistence operations where appropriate to reduce duplicate accounting. Do not claim exactly-once processing unless the implementation can guarantee it.

## 8. Business Rules

- Provider-reported usage is the preferred source of token consumption.
- Missing usage must be explicitly represented.
- Pricing must be versioned or time-bounded.
- Usage records must retain the model and provider identifiers used at execution time.
- Retried attempts must not be silently merged into a single attempt.
- Estimated cost must be distinguishable from reconciled cost.
- Access to usage data must respect organization and project boundaries.
- Usage retention must follow the approved data-retention policy.

## 9. Outputs

- Request usage records
- Provider attempt usage records
- Cost estimates
- Reconciliation status
- Aggregated analytics
- Budget-related usage information

## 10. Related Requirements and Use Cases

- Usage tracking and analytics requirements
- Budget requirements
- UC-007: Track Request Usage
- UC-017: View Usage Analytics
- UC-018: Manage Budgets

## 11. Open Questions

- Should usage capture be synchronous or asynchronous?
- Which provider billing APIs will be integrated?
- How frequently should cost reconciliation run?
- How should missing usage be handled?
- Should budget enforcement be hard or soft?
- What is the required usage retention period?
