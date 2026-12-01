# API Error Responses

## 1. Purpose

This document defines the public HTTP error contract for the LLM Gateway.

The gateway exposes OpenAI-compatible API endpoints, including:

- `POST /v1/chat/completions`
- `POST /v1/embeddings`
- `GET /v1/models`

All API errors must follow a consistent response structure regardless of the underlying provider.

The gateway must not expose provider-specific error formats directly to clients.

## 2. Design Principles

1. OpenAI-compatible response structure.
2. Provider-independent error codes.
3. Stable public error semantics.
4. Correct HTTP status codes.
5. Safe and actionable error messages.
6. Consistent correlation identifiers.
7. No sensitive information leakage.
8. Consistent behavior across API endpoints.

## 3. Standard Error Response

All API errors use the following structure:

```json
{
  "error": {
    "message": "The selected provider is temporarily unavailable.",
    "type": "server_error",
    "param": null,
    "code": "provider_unavailable"
  }
}
```

### Field Definitions

| Field | Type | Required | Description |
|---|---|---|---|
| error | object | Yes | Error details |
| error.message | string | Yes | Safe human-readable message |
| error.type | string | Yes | Error classification |
| error.param | string/null | Yes | Related request parameter |
| error.code | string/null | Yes | Gateway error code |

The response must preserve the expected structure even when optional values are unavailable.

## 4. HTTP Status Codes

The gateway uses the following status mappings.

| HTTP | Error Code | Error Type |
|---:|---|---|
| 400 | invalid_request | invalid_request_error |
| 401 | authentication_error | authentication_error |
| 403 | permission_denied | permission_error |
| 404 | resource_not_found | not_found_error |
| 429 | rate_limit_exceeded | rate_limit_error |
| 429 | quota_exceeded | rate_limit_error |
| 429 | concurrency_limit_exceeded | rate_limit_error |
| 502 | provider_connection_error | server_error |
| 503 | provider_unavailable | server_error |
| 503 | no_provider_available | server_error |
| 504 | provider_timeout | server_error |
| 500 | invalid_configuration | server_error |
| 500 | internal_error | server_error |

HTTP status selection is based on the gateway's public error semantics, not necessarily the original provider HTTP status.

### Model Availability Failures

Use the existing gateway codes for model-related failures:

| Condition | Public code | HTTP |
|---|---|---:|
| Public model is unknown | `resource_not_found` | 404 |
| Model exists but organization cannot use it | `permission_denied` | 403 |
| Model is enabled but no eligible provider exists | `no_provider_available` | 503 |

Do not introduce a competing `model_not_available` code. Select the existing code that matches the actual failure semantics. This reuses the established taxonomy (DEC-016-11).

### Streaming Failures

| Condition | Public code | HTTP before headers |
|---|---|---:|
| Provider stream failed before first content | `provider_stream_failed` | 502 |
| Stream exceeded idle timeout | `stream_idle_timeout` | 504 |
| Stream exceeded total timeout | `stream_total_timeout` | 504 |

After response headers are sent, the HTTP status cannot be changed. Use the sanitized streaming error event or clean termination defined in `docs/04-api/streaming-and-sse.md`; never emit raw provider error bodies.

## 5. Error Response Examples

### 5.1 Invalid Request

HTTP 400

```json
{
  "error": {
    "message": "The request is missing the required model field.",
    "type": "invalid_request_error",
    "param": "model",
    "code": "invalid_request"
  }
}
```

### 5.2 Authentication Failure

HTTP 401

```json
{
  "error": {
    "message": "Invalid authentication credentials.",
    "type": "authentication_error",
    "param": null,
    "code": "authentication_error"
  }
}
```

### 5.3 Permission Denied

HTTP 403

```json
{
  "error": {
    "message": "You do not have permission to access this model.",
    "type": "permission_error",
    "param": "model",
    "code": "permission_denied"
  }
}
```

### 5.4 Model Not Found

HTTP 404

```json
{
  "error": {
    "message": "The requested model was not found.",
    "type": "not_found_error",
    "param": "model",
    "code": "resource_not_found"
  }
}
```

### 5.5 Rate Limit Exceeded

HTTP 429

```json
{
  "error": {
    "message": "Rate limit exceeded. Please retry later.",
    "type": "rate_limit_error",
    "param": null,
    "code": "rate_limit_exceeded"
  }
}
```

When appropriate, the response may include:

```http
Retry-After: 10
```

The value must reflect a valid gateway retry instruction or provider-supplied delay that the gateway has decided to honor.

### 5.6 Quota Exceeded

HTTP 429

```json
{
  "error": {
    "message": "Your organization has exceeded its usage quota.",
    "type": "rate_limit_error",
    "param": null,
    "code": "quota_exceeded"
  }
}
```

### 5.7 Provider Unavailable

HTTP 503

```json
{
  "error": {
    "message": "The selected provider is temporarily unavailable.",
    "type": "server_error",
    "param": null,
    "code": "provider_unavailable"
  }
}
```

### 5.8 Provider Timeout

HTTP 504

```json
{
  "error": {
    "message": "The provider request timed out.",
    "type": "server_error",
    "param": null,
    "code": "provider_timeout"
  }
}
```

### 5.9 No Provider Available

HTTP 503

```json
{
  "error": {
    "message": "No eligible provider is currently available.",
    "type": "server_error",
    "param": "model",
    "code": "no_provider_available"
  }
}
```

### 5.10 Internal Error

HTTP 500

```json
{
  "error": {
    "message": "An unexpected error occurred.",
    "type": "server_error",
    "param": null,
    "code": "internal_error"
  }
}
```

## 6. HTTP Response Headers

Recommended headers:

| Header | Purpose |
|---|---|
| Content-Type | Response content type |
| X-Request-ID | Gateway request identifier |
| Retry-After | Suggested retry delay when applicable |
| Cache-Control | Prevent inappropriate error caching |

Example:

```http
HTTP/1.1 503 Service Unavailable
Content-Type: application/json
X-Request-ID: req_abc123
Cache-Control: no-store
Retry-After: 5
```

The gateway must generate its own request identifier rather than blindly trusting an incoming client-provided identifier.

## 7. Rust API Response Model

The HTTP presentation layer owns the response structures.

```rust
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct ApiErrorResponse {
    pub error: ApiErrorDetail,
}

#[derive(Debug, Serialize)]
pub struct ApiErrorDetail {
    pub message: String,

    #[serde(rename = "type")]
    pub error_type: String,

    pub param: Option<String>,

    pub code: Option<String>,
}
```

Example HTTP mapping:

```rust
use axum::http::StatusCode;

pub struct HttpErrorMapping {
    pub status: StatusCode,
    pub response: ApiErrorResponse,
}
```

The API mapper translates application errors into this presentation model.

It must not accept arbitrary internal error messages as public messages.

## 8. Error Mapping Responsibilities

| Responsibility | Owner |
|---|---|
| Error classification | Domain/application contracts |
| Provider error normalization | Provider adapters |
| Retry and fallback decisions | Routing |
| Public error message | API presentation |
| HTTP status mapping | API presentation |
| Response serialization | API presentation |
| Request ID generation | API middleware |
| Diagnostic logging | Observability |

## 9. Correlation and Request Identification

Every gateway request should receive a unique request identifier.

Example:

```http
X-Request-ID: req_abc123
```

The same identifier should be included in the gateway's structured logs and traces.

A provider attempt may have a separate attempt identifier.

Do not confuse:

- Gateway request ID.
- Provider request ID.
- Provider attempt ID.
- Distributed trace ID.

These identifiers serve different purposes.

The public API may expose the gateway request ID in a response header without exposing internal provider identifiers.

## 10. Rate Limiting and Retry Headers

For rate-limited responses, the gateway may return:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 10
```

The gateway must distinguish:

- Client rate limiting.
- Organization quota exhaustion.
- Provider rate limiting.
- Concurrency limits.

The public error code should identify the actual failure.

The gateway should not instruct clients to retry quota exhaustion indefinitely.

## 11. Security Requirements

Public responses must never contain:

- API keys.
- Provider credentials.
- Authorization headers.
- Database connection strings.
- Internal service addresses.
- Stack traces.
- Raw provider responses.
- Internal exception details.
- Sensitive prompt or completion content.

Messages must be generated from safe gateway-owned templates.

Internal diagnostics must be stored separately.

### Authentication and Authorization Semantics

| Internal condition | Public response |
|---|---|
| Missing API key | 401 Unauthorized |
| Invalid API key | 401 Unauthorized |
| Revoked API key | 401 Unauthorized |
| Expired API key | 401 Unauthorized |
| Insufficient permission | 403 Forbidden |
| Resource inaccessible within tenant | 404 or 403, according to disclosure policy |
| Rate limit exceeded | 429 Too Many Requests |

Do not disclose whether a particular API key exists, which organization owns it, or why credential verification failed.

Authentication and authorization are separate controls. See `docs/11-security/foundations/security-architecture.md` and `docs/11-security/foundations/authorization-and-tenant-isolation.md`.

## 12. API Compatibility Requirements

The gateway aims to maintain compatibility with OpenAI-compatible clients.

Compatibility requirements include:

- Standard JSON error envelope.
- Expected error field names.
- Correct HTTP status codes.
- Stable error codes.
- Consistent error types.
- Appropriate retry headers.
- Consistent behavior across supported endpoints.

Compatibility must be verified using the actual SDK versions and client libraries supported by the gateway.

## 13. Testing Requirements

### Unit Tests

- Error code mapping.
- Error category mapping.
- HTTP status mapping.
- Public message mapping.
- Optional parameter serialization.

### API Integration Tests

- HTTP 400 response.
- HTTP 401 response.
- HTTP 403 response.
- HTTP 404 response.
- HTTP 429 response.
- HTTP 502 response.
- HTTP 503 response.
- HTTP 504 response.
- HTTP 500 response.

### Compatibility Tests

Verify that representative OpenAI-compatible SDK clients correctly interpret the error envelope.

### Security Tests

Verify that:

- Provider credentials never appear in responses.
- Internal stack traces are not returned.
- Database errors are sanitized.
- Raw provider error bodies are not exposed.
- Request identifiers are consistently generated and propagated.

## 14. Acceptance Criteria

- All gateway endpoints use a consistent error envelope.
- Every public error has a stable gateway-owned code.
- HTTP statuses follow the documented mapping.
- Provider-specific errors are never exposed directly.
- Safe messages are generated by the API presentation layer.
- Correlation identifiers are available for troubleshooting.
- Retry headers are only included when appropriate.
- Error responses pass automated compatibility and security tests.

## 15. Related Documents

- `docs/07-domain/error-taxonomy.md`
- `docs/06-architecture/error-handling.md`
- `docs/02-domain-discovery/integration-contracts.md`
- `docs/02-domain-discovery/anti-corruption-layers.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/04-api/api-architecture.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/chat-completions-api.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/04-api/versioning-and-compatibility.md`
- `docs/04-api/api-contract-testing.md`
