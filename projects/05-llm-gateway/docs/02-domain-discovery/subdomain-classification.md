# Subdomain Classification — llm-gateway

## 1. Purpose

Classify the business capabilities of `llm-gateway` into core, supporting, and generic subdomains.

## 2. Core Domain

### Inference Orchestration

Responsibilities:
- Coordinate inference execution.
- Resolve the requested model.
- Select an eligible provider.
- Coordinate retries and fallback.
- Normalize provider results.
- Maintain the logical request lifecycle.

Reason for classification:

Inference orchestration is the primary capability that makes the gateway valuable.

### Intelligent Routing

Responsibilities:
- Evaluate routing policies.
- Select provider/model candidates.
- Consider health, capabilities, and restrictions.
- Apply routing strategies.
- Explain routing decisions.

Reason for classification:

Routing can become a major product differentiator through reliability, performance, and cost optimization.

## 3. Supporting Subdomains

### Provider Management
Manages provider configurations, credentials references, and operational status.

### Model Catalog
Manages public model aliases, provider model identifiers, and capabilities.

### Usage and Cost Management
Captures usage and calculates cost estimates.

### Rate Limiting and Concurrency
Enforces request and resource limits.

### Budget Management
Tracks configured spending limits and consumption.

## 4. Generic Subdomains

### Authentication
Validates user and client identities.

### Authorization and RBAC
Determines which operations identities can perform.

### Secret Management
Protects sensitive credentials.

### Audit Logging
Records security-relevant and administrative actions.

### Observability
Provides logs, metrics, traces, and health information.

## 5. Classification Summary

| Subdomain | Classification | Priority |
|---|---|---|
| Inference Orchestration | Core | Highest |
| Intelligent Routing | Core | Highest |
| Provider Management | Supporting | High |
| Model Catalog | Supporting | High |
| Usage and Cost Management | Supporting | High |
| Rate Limiting and Concurrency | Supporting | High |
| Budget Management | Supporting | Medium |
| Authentication | Generic | High |
| RBAC | Generic | High |
| Secret Management | Generic | High |
| Audit Logging | Generic | Medium |
| Observability | Generic | High |

## 6. Strategic Implications

- Invest the most domain-design effort in inference orchestration and routing.
- Keep provider-specific implementation details behind provider adapter boundaries.
- Prefer established solutions for generic infrastructure capabilities where appropriate.
- Do not create complex domain models for functionality that is fundamentally infrastructure.

## 7. Validation

This classification is a working hypothesis for the portfolio project. Revisit it when product strategy and actual user needs are better understood.
