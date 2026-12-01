# Error Taxonomy

## 1. Purpose

This document defines the error taxonomy for the LLM Gateway.

The gateway integrates multiple LLM providers, including OpenAI, Anthropic, and other future providers. Each provider has its own error formats, error codes, HTTP statuses, and failure semantics.

The gateway must normalize these differences into a consistent, provider-independent error model.

The error taxonomy establishes:

- Error categories.
- Domain and business errors.
- Application-level failures.
- Provider and infrastructure failures.
- Gateway error codes.
- Retryability classifications.
- Error severity.
- Public versus internal error information.

## 2. Design Principles

The error model follows these principles:

1. Provider independence: clients must not depend on provider-specific error formats.
2. Explicit classification: every known failure must have a defined category.
3. Stable contracts: public error codes must remain backward compatible.
4. Separation of concerns: business errors, application errors, and infrastructure errors must remain distinct.
5. Safe error reporting: internal implementation details must never leak through public responses.
6. Actionable diagnostics: internal errors must contain sufficient context for troubleshooting.
7. Type safety: Rust enums and Result must represent expected failures explicitly.

## 3. Error Classification

The gateway recognizes the following error categories.

| Category | Description | Examples |
|---|---|---|
| validation | Invalid input or request parameters | Missing model, malformed messages |
| authentication | Authentication failure | Invalid client API key |
| permission | Authorization failure | Model access denied |
| not_found | Requested resource does not exist | Unknown model |
| rate_limit | Request rate exceeded | Too many requests |
| quota | Usage allowance exhausted | Organization quota exceeded |
| routing | Provider or model selection failure | No eligible provider |
| configuration | Invalid gateway configuration | Missing provider credentials |
| provider | Provider-side failure | Provider internal error |
| timeout | Operation exceeded its deadline | Provider timeout |
| connection | Network connectivity failure | Connection refused |
| concurrency | Concurrency limit exceeded | Maximum in-flight requests |
| internal | Unexpected gateway failure | Unhandled internal exception |

## 4. Error Ownership

Errors are classified according to the architectural boundary responsible for detecting or translating them.

### 4.1 Domain Errors

Domain errors represent violations of business rules and domain invariants.

Examples:

- Invalid routing policy.
- Invalid retry policy.
- Invalid fallback configuration.
- Provider is not eligible for a model.
- Invalid model configuration.
- Invalid provider configuration.

Domain errors must not depend on HTTP frameworks, database libraries, or provider SDKs.

### 4.2 Application Errors

Application errors represent failures during use-case execution.

Examples:

- No provider available.
- No eligible model found.
- Organization quota exceeded.
- Request not authorized for a resource.
- Inference execution could not be completed.

Application errors coordinate domain and port failures without exposing infrastructure implementation details.

### 4.3 Infrastructure Errors

Infrastructure errors represent technical failures.

Examples:

- Database unavailable.
- Redis unavailable.
- Provider connection failure.
- Provider request timeout.
- Serialization failure.
- Unexpected provider response.

Infrastructure adapters translate technical failures into provider-neutral or application-facing errors.

### 4.4 API Errors

API errors represent the public HTTP-facing representation of an internal failure.

They contain:

- HTTP status.
- Public error type.
- Public error code.
- Safe error message.
- Optional request parameter.
- Correlation identifier where supported.

API errors must not expose internal exception structures.

## 5. Gateway Error Codes

The following codes constitute the initial public error vocabulary.

| Code | Category | HTTP Status | Description |
|---|---|---:|---|
| invalid_request | validation | 400 | Request is invalid |
| authentication_error | authentication | 401 | Authentication failed |
| permission_denied | permission | 403 | Access is not permitted |
| resource_not_found | not_found | 404 | Requested resource does not exist |
| rate_limit_exceeded | rate_limit | 429 | Request rate limit exceeded |
| quota_exceeded | quota | 429 | Usage quota exceeded |
| concurrency_limit_exceeded | concurrency | 429 | Concurrency limit exceeded |
| no_provider_available | routing | 503 | No eligible provider is available |
| provider_unavailable | provider | 503 | Provider is temporarily unavailable |
| provider_timeout | timeout | 504 | Provider request timed out |
| provider_connection_error | connection | 502 | Provider connection failed |
| invalid_configuration | configuration | 500 | Gateway configuration is invalid |
| internal_error | internal | 500 | Unexpected internal failure |

These codes are gateway-owned identifiers, not provider error codes.

Additional internal diagnostic codes may be introduced without changing the public API.

## 6. Error Severity

Severity describes operational impact and is primarily used by observability and alerting.

| Severity | Meaning | Example |
|---|---|---|
| INFO | Expected client-side failure | Invalid request |
| WARN | Recoverable or temporary issue | Provider rate limit |
| ERROR | Request execution failure | Provider unavailable |
| CRITICAL | Major gateway infrastructure failure | Database outage affecting all requests |

Severity must not be confused with retryability.

A warning can be non-retryable, and an error can be retryable.

## 7. Retryability Classification

Every normalized operational failure must be classified as one of:

- Retryable
- NonRetryable
- Conditional

### 7.1 Retryable

A transient failure that may succeed on a subsequent attempt.

Examples:

- Temporary connection failure.
- Provider service unavailable.
- Provider rate limit, after the permitted delay.

### 7.2 NonRetryable

A failure that cannot be resolved by repeating the same operation under the same conditions.

Examples:

- Invalid request.
- Authentication failure.
- Permission denied.
- Invalid configuration.
- Unsupported model.

### 7.3 Conditional

A failure whose retryability depends on execution context.

Examples:

- Timeout.
- Provider internal error.
- Temporary database failure.
- Quota-related failure.

Conditional decisions consider:

- Request deadline.
- Idempotency.
- Maximum attempts.
- Provider health.
- Retry budget.
- Remaining quota.

## 8. Retry and Fallback Are Different

Retry means executing another attempt against a provider or operation.

Fallback means selecting an alternative provider or model.

A retryable error does not automatically authorize fallback.

The Routing bounded context is responsible for deciding:

- Whether to retry the current provider.
- Whether to select another provider.
- Whether to stop execution.
- Whether the request can safely be repeated.

## 9. Provider Error Normalization

Provider adapters must translate provider-specific failures into gateway-owned classifications.

Example:

| Provider | Provider response | Gateway classification |
|---|---|---|
| OpenAI | HTTP 429 | rate_limit_exceeded |
| Anthropic | HTTP 429 | rate_limit_exceeded |
| OpenAI | HTTP 503 | provider_unavailable |
| Anthropic | HTTP 529 | provider_unavailable |
| Any provider | Connection timeout | provider_timeout |
| Any provider | Connection refused | provider_connection_error |

Mappings must consider the provider's actual response semantics, not HTTP status alone.

Provider-specific error codes and request identifiers may be preserved internally for diagnostics.

## 10. Rust Error Representation

Recommended shared primitives:

```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ErrorCategory {
    Validation,
    Authentication,
    Permission,
    NotFound,
    RateLimit,
    Quota,
    Routing,
    Configuration,
    Provider,
    Timeout,
    Connection,
    Concurrency,
    Internal,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Retryability {
    Retryable,
    NonRetryable,
    Conditional,
}
```

Gateway-owned codes:

```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum GatewayErrorCode {
    InvalidRequest,
    AuthenticationError,
    PermissionDenied,
    ResourceNotFound,
    RateLimitExceeded,
    QuotaExceeded,
    ConcurrencyLimitExceeded,
    NoProviderAvailable,
    ProviderUnavailable,
    ProviderTimeout,
    ProviderConnectionError,
    InvalidConfiguration,
    InternalError,
}
```

Use `Result<T, E>` for operations that can fail.

Expected failures should be modeled explicitly. Unexpected panics must not be used as normal application error handling.

## 11. Public and Internal Information

Public error information:

- Gateway error code.
- Safe error message.
- HTTP status.
- Public error type.
- Optional correlation identifier.

Internal diagnostic information:

- Provider identifier.
- Provider request identifier.
- Provider HTTP status.
- Original provider error code.
- Attempt identifier.
- Correlation identifier.
- Sanitized technical details.

Never expose:

- API keys.
- Authorization headers.
- Database credentials.
- Internal hostnames.
- Stack traces.
- Unredacted provider responses.
- Sensitive prompts or completion content.

## 12. Ownership

| Concern | Owner |
|---|---|
| Domain invariant errors | Domain |
| Use-case failures | Application |
| Provider normalization | Provider adapters |
| Infrastructure failure translation | Infrastructure adapters |
| Retry and fallback decisions | Routing |
| Public error contract | API |
| Diagnostic collection | Observability |

## 13. Acceptance Criteria

- Every known gateway error has a stable classification.
- Domain errors do not depend on infrastructure libraries.
- Provider errors are normalized at the adapter boundary.
- Retryability is explicit.
- Retry and fallback decisions belong to routing.
- Public error codes are provider-independent.
- Internal diagnostic information is separated from public responses.
- Sensitive information is never exposed to clients.

## 14. Related Documents

- `docs/06-architecture/error-handling.md`
- `docs/04-api/error-responses.md`
- `docs/02-domain-discovery/bounded-contexts.md`
- `docs/03-domain-modeling/aggregate-invariants.md`
- `docs/03-domain-modeling/routing-domain-model.md`
