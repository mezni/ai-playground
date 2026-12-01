# Chat Completions API

## 1. Purpose

Define the `POST /v1/chat/completions` request and response contract, validation rules, and error behavior.

This is the most important endpoint for the initial gateway release.

## 2. Request

```http
POST /v1/chat/completions
Authorization: Bearer <gateway-api-key>
Content-Type: application/json
```

```json
{
  "model": "smart-chat",
  "messages": [
    {
      "role": "system",
      "content": "You are a technical assistant."
    },
    {
      "role": "user",
      "content": "Explain clean architecture."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 1000,
  "stream": false
}
```

The initial contract supports a defined subset of the OpenAI Chat Completions request format. The full field candidate list is in `docs/04-api/openai-compatibility.md`.

## 3. Response

```json
{
  "id": "chatcmpl-gateway-example",
  "object": "chat.completion",
  "created": 1795891200,
  "model": "smart-chat",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Clean Architecture separates business rules from infrastructure."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 15,
    "total_tokens": 35
  }
}
```

`id` is the gateway-owned public completion identifier. Internally this request corresponds to the `LogicalRequest` aggregate.

The response uses the public model identifier even if routing selected another provider model.

## 4. API DTOs

The API layer owns request and response DTOs.

```rust
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct ChatCompletionRequest {
    pub model: String,
    pub messages: Vec<ChatMessageDto>,
    pub temperature: Option<f32>,
    pub top_p: Option<f32>,
    pub max_tokens: Option<u32>,
    pub max_completion_tokens: Option<u32>,
    pub stream: Option<bool>,
}

#[derive(Debug, Deserialize)]
pub struct ChatMessageDto {
    pub role: String,
    pub content: Option<serde_json::Value>,
}
```

This is a simplified starting point. A complete contract needs typed support for text, multimodal content parts, tool calls, tool results, and supported message variants.

Do not expose the domain aggregate as the HTTP contract.

```text
ChatCompletionRequest -> ExecuteInferenceCommand
ExecuteInferenceResult -> ChatCompletionResponse
```

## 5. Validation

```rust
pub fn validate_chat_request(
    request: &ChatCompletionRequest,
) -> Result<(), ApiValidationError> {
    if request.model.trim().is_empty() {
        return Err(ApiValidationError::MissingModel);
    }

    if request.messages.is_empty() {
        return Err(ApiValidationError::EmptyMessages);
    }

    if let Some(temperature) = request.temperature {
        if !(0.0..=2.0).contains(&temperature) {
            return Err(ApiValidationError::InvalidTemperature);
        }
    }

    Ok(())
}
```

The temperature range is an example policy. Actual constraints should come from the public API contract and model capability metadata, not an assumption that every model behaves identically.

Validation layers:

| Layer | Responsibility |
|---|---|
| HTTP parsing | Valid JSON and content type |
| DTO validation | Required fields and data types |
| Application validation | Permissions, quotas, model availability |
| Domain validation | Business invariants |
| Provider adapter | Provider-specific request constraints |

The unknown-field policy is defined in `docs/04-api/versioning-and-compatibility.md`.

## 6. Errors

Errors use the OpenAI-compatible envelope in `docs/04-api/error-responses.md`.

Common failures:

| Condition | Public code | HTTP |
|---|---|---:|
| Missing model | `invalid_request` | 400 |
| Empty messages | `invalid_request` | 400 |
| Invalid parameter | `invalid_request` | 400 |
| Missing or invalid API key | `authentication_error` | 401 |
| Model access denied | `permission_denied` | 403 |
| Public model unknown | `resource_not_found` | 404 |
| Rate limit exceeded | `rate_limit_exceeded` | 429 |
| No eligible provider | `no_provider_available` | 503 |

Do not introduce a competing model-unavailable code. Select the existing code that matches the actual meaning: unknown model, permission denial, or no eligible provider.

## 7. Streaming

When `stream` is `true`, the endpoint returns an SSE stream instead of a single JSON response. See `docs/04-api/streaming-and-sse.md`.

The gateway must validate, authenticate, authorize, and admit the request before starting the stream.

## 8. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | DTO deserialization |
| Unit | Request validation rules |
| Unit | Command and response mapping |
| API integration | Valid chat request |
| API integration | Missing model and empty messages |
| API integration | Invalid parameter types |
| Contract | OpenAI SDK can call the endpoint |
| Security | No credential or prompt leakage in errors |
| Compatibility | Stable response envelope |

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-04 | Implement Chat Completions as initial inference endpoint | Proposed |
| DEC-016-12 | Validate requests at API, application, and domain boundaries | Proposed |

## 10. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/04-api/versioning-and-compatibility.md`
- `docs/04-api/api-contract-testing.md`
- `docs/04-api/error-responses.md`
- `docs/05-application/use-cases.md`
