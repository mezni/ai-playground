# OpenAI Compatibility

## 1. Purpose

Define the supported OpenAI-compatible surface of `llm-gateway` and the boundaries of that compatibility.

The gateway accepts familiar client requests and returns familiar response shapes. Provider-native formats remain inside outbound adapters.

## 2. Compatibility Layers

```text
Public API Contract
        |
        v
Internal Inference Model
        |
        v
Provider Adapter Contract
        |
        +----> OpenAI
        |
        +----> Anthropic
```

A provider can change its native request format without requiring a public API version change. The gateway can change its internal domain model without changing the public API.

## 3. Supported Endpoint Matrix

| Endpoint | Compatibility target | Status |
|---|---|---|
| `POST /v1/chat/completions` | OpenAI Chat Completions | Initial P0; streaming planned |
| `GET /v1/models` | OpenAI Models list | Initial P0 |
| `GET /v1/models/{model}` | OpenAI Models retrieve | P1 |
| `POST /v1/embeddings` | OpenAI Embeddings | P1 |

A supported endpoint must have a defined subset of fields. Unsupported parameters must produce a clear validation error or have an explicitly documented compatibility behavior.

## 4. Chat Completions Subset

Potential request fields:

| Field | Type | Purpose |
|---|---|---|
| `model` | string | Public model identifier |
| `messages` | array | Conversation messages |
| `temperature` | number | Sampling parameter |
| `top_p` | number | Nucleus sampling |
| `max_tokens` | integer | Legacy output token limit |
| `max_completion_tokens` | integer | Newer output limit where supported |
| `stream` | boolean | Enable streaming |
| `stop` | string or array | Stop sequences |
| `tools` | array | Tool definitions |
| `tool_choice` | string or object | Tool selection |
| `response_format` | object | Structured output constraints |
| `user` | string | Optional client-supplied user identifier |

Not every field must be supported in the first release. Full request and response details are in `docs/04-api/chat-completions-api.md`.

## 5. Response Compatibility

The gateway returns a stable gateway-owned representation:

```json
{
  "id": "chatcmpl-gateway-example",
  "object": "chat.completion",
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

Do not return raw OpenAI or Anthropic responses directly. Provider-specific execution metadata stays internal or appears through an explicitly documented gateway extension.

## 6. Public Model Identifiers

A public model name does not have to match the provider model name.

```text
Public model: smart-chat
Primary route: OpenAI model A
Fallback route: Anthropic model B
```

The client continues requesting `smart-chat` even if routing selects another provider. Return the public model identifier in the response when that is the established contract.

## 7. Models API

`GET /v1/models` preserves the familiar list shape while filtering by the authenticated organization's permissions.

```json
{
  "object": "list",
  "data": [
    {
      "id": "smart-chat",
      "object": "model",
      "created": 1795891200,
      "owned_by": "llm-gateway"
    }
  ]
}
```

`GET /v1/models/{model}` returns public model metadata. It must not expose internal provider credentials or private routing configuration.

A model appears only if:

- It is enabled.
- The organization is allowed to use it.
- Its availability policy permits access.
- It satisfies applicable organization restrictions.

Never expose a provider's entire model catalog to every client.

## 8. Embeddings API

Embeddings are a separate inference capability with a separate use case and contract.

```json
{
  "model": "text-embedding-3-small",
  "input": ["Clean Architecture", "Domain Driven Design"],
  "encoding_format": "float"
}
```

The gateway must not implement embeddings by pretending an embedding request is a chat completion. It requires its own validation rules, application use case, provider port capability, and usage calculation.

## 9. Error Compatibility

Errors use the established envelope and gateway-owned codes in `docs/04-api/error-responses.md`.

Do not reuse provider error messages verbatim. Do not expose credentials, SQL errors, or stack traces.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-01 | Expose OpenAI-compatible public endpoints | Proposed |
| DEC-016-05 | Implement Models API with organization-level filtering | Proposed |
| DEC-016-06 | Design Embeddings as a separate use case | Proposed |
| DEC-016-07 | Keep public model identifiers independent of provider model identifiers | Proposed |
| DEC-016-08 | Normalize provider responses before API presentation | Proposed |

## 11. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/chat-completions-api.md`
- `docs/04-api/versioning-and-compatibility.md`
- `docs/04-api/api-contract-testing.md`
- `docs/04-api/error-responses.md`
- `docs/03-domain-modeling/inference-domain-model.md`
