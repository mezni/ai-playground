# Provider Error Mapping

## 1. Purpose

Define how provider-specific failures become the canonical `ProviderPortError` and how that error maps to gateway classifications.

Provider adapters classify failures. Routing or the application decides whether to retry, fall back, or stop. Adapters do not make retry and fallback decisions.

## 2. Canonical Port Error

`ProviderPortError` is application-owned and defined in `docs/06-architecture/error-handling.md`. It is the only provider error contract exposed through `LlmProvider`.

```rust
pub enum ProviderPortError {
    RateLimited {
        retry_after: Option<std::time::Duration>,
    },
    Unavailable,
    Timeout,
    ConnectionFailed,
    AuthenticationFailed,
    ModelUnavailable,
    UnsupportedCapability,
    InvalidRequest {
        code: Option<String>,
    },
    ProtocolError,
    Internal,
}
```

This expands earlier drafts that used only `ModelNotFound` or `Unknown`. Those concepts are represented by `ModelUnavailable` and `Internal`.

## 3. Mapping Table

| Provider failure | `ProviderPortError` | Category | Retryability | Public code |
|---|---|---|---|---|
| Invalid provider credentials | `AuthenticationFailed` | authentication | NonRetryable | `invalid_configuration` |
| Invalid provider request | `InvalidRequest` | validation | NonRetryable | `invalid_request` |
| Provider rate limit | `RateLimited` | rate_limit | Conditional | `rate_limit_exceeded` |
| Provider overloaded | `Unavailable` | provider | Usually retryable | `provider_unavailable` |
| Provider timeout | `Timeout` | timeout | Conditional | `provider_timeout` |
| Network connection failure | `ConnectionFailed` | connection | Usually retryable | `provider_connection_error` |
| Unsupported model | `ModelUnavailable` | routing/configuration | NonRetryable | `no_provider_available` |
| Unsupported capability | `UnsupportedCapability` | validation | NonRetryable | `invalid_request` |
| Malformed provider response | `ProtocolError` | provider | Usually non-retryable | `provider_unavailable` |
| Unknown provider failure | `Internal` | internal | Conditional | `internal_error` |

Category names align with `docs/07-domain/error-taxonomy.md`. Public codes align with `docs/04-api/error-responses.md`.

## 4. Preserving Meaning

The adapter must preserve safe diagnostic metadata:

- `retry_after` when the provider supplies it.
- Provider request identifier when available.
- Normalized failure category.
- Attempt identifier and correlation identifier.
- Provider identity.

The adapter must not preserve provider error bodies, authorization headers, credentials, or raw prompt content in port errors, logs, events, or public responses.

## 5. Retry and Fallback Boundary

```text
Provider adapter
    classifies failure into ProviderPortError
        |
        v
Application / Routing
    decides retry, fallback, or stop
        |
        v
API
    presents a safe public error
```

Do not blindly retry every HTTP 5xx or every timeout. Consider:

- Whether the request may already have been processed.
- Whether a retry could create duplicate cost or side effects.
- Remaining request deadline.
- Retry budget and maximum attempts.
- Provider health.
- Fallback eligibility.
- Partial response delivery.

Routing owns retry and fallback policy. See `docs/03-domain-modeling/routing-domain-model.md` and `docs/06-architecture/error-handling.md`.

## 6. Streaming Failures

Failures after the public SSE stream has started cannot be replaced with a normal JSON error response. They follow the streaming error contract in `docs/04-api/streaming-and-sse.md` and `docs/06-architecture/provider-streaming.md`.

## 7. Testing Requirements

| Level | What to verify |
|---|---|
| Unit | Provider status code to `ProviderPortError` mapping |
| Unit | `retry_after` preservation |
| Adapter | Mock provider error responses |
| Security | No raw provider error body in logs or public errors |
| Integration | Routing retry and fallback decisions |
| Streaming | Failure during stream termination |

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-09 | Normalize provider errors through the existing `ProviderPortError` contract | Proposed |
| DEC-017-10 | Keep retry and fallback in routing/application policy | Proposed |

## 9. Related Documents

- `docs/06-architecture/error-handling.md`
- `docs/07-domain/error-taxonomy.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/03-domain-modeling/routing-domain-model.md`
