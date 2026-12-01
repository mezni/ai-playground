# Provider Port Contracts

## 1. Purpose

Define the application-owned provider port and the normalized contracts used between the inference use case and provider adapters.

`LlmProvider` is the canonical application port name. Earlier drafts used `ProviderGateway` and `LlmProviderPort`; they refer to the same boundary and should be migrated to `LlmProvider`.

## 2. Port Ownership

```text
Application owns:
    LlmProvider
    ProviderRequest
    ProviderExecution
    ProviderResponse
    NormalizedRequest
    NormalizedResponse
    ProviderPortError

Infrastructure owns:
    OpenAI client and mapper types
    Anthropic client and mapper types
    Provider SDK errors
    reqwest responses
    Provider JSON schemas
```

Application code depends only on the left side. Infrastructure implements the trait and translates the right side into it.

## 3. Provider Port

```rust
#[async_trait::async_trait]
pub trait LlmProvider: Send + Sync {
    async fn execute(
        &self,
        request: ProviderRequest,
    ) -> Result<ProviderExecution, ProviderPortError>;

    fn capabilities(&self) -> ProviderCapabilities;
}
```

`execute` handles one provider attempt. It does not choose the provider, retry failures, enforce quotas, or write domain state.

`capabilities` reports provider-level support. Model-level capabilities come from the Model Catalog. See `docs/06-architecture/provider-capabilities.md`.

## 4. Provider Request

```rust
pub struct ProviderRequest {
    pub provider_id: ProviderId,
    pub provider_model: String,
    pub input: NormalizedRequest,
    pub execution: ExecutionContext,
}

pub struct ExecutionContext {
    pub correlation_id: String,
    pub deadline: RequestDeadline,
    pub cancellation: CancellationToken,
}
```

`provider_model` is the provider-native model identifier, not the public model identifier. Routing resolves the public model alias into a provider/model candidate before this request is built.

`ExecutionContext` carries application-owned deadline and cancellation data. It must not expose Tokio, `reqwest`, or SDK-specific types through the port.

## 5. Provider Execution and Response

```rust
pub enum ProviderExecution {
    Complete(ProviderResponse),
    Streaming(ProviderStream),
}

pub struct ProviderResponse {
    pub output: NormalizedResponse,
    pub usage: Option<TokenUsage>,
    pub provider_request_id: Option<String>,
}
```

`usage` is optional because a provider may omit usage data or report it late in a stream.

`ProviderStream` is an application-owned abstraction. Its concrete implementation lives in infrastructure. See `docs/06-architecture/provider-streaming.md`.

## 6. Normalized Request and Response

```rust
pub struct NormalizedRequest {
    pub messages: Vec<NormalizedMessage>,
    pub parameters: InferenceParameters,
    pub tools: Vec<ToolDefinition>,
    pub response_format: Option<ResponseFormat>,
}

pub struct NormalizedResponse {
    pub message: AssistantMessage,
    pub finish_reason: FinishReason,
}

pub struct TokenUsage {
    pub input_tokens: u64,
    pub output_tokens: u64,
    pub total_tokens: u64,
}
```

Normalized contracts preserve gateway semantics such as messages, tool calls, finish reasons, refusals, structured output, and usage. They do not contain raw provider JSON.

Provider-specific features require explicit capability-aware extension fields or typed representations with documented validation rules.

## 7. Model Identifier Resolution

```text
Public model identifier (smart-chat)
        |
        v
Model Catalog resolves descriptor
        |
        v
Routing selects provider/model candidate
        |
        v
ProviderRequest.provider_model = provider-native identifier
```

The client continues using the public identifier even when routing selects a different provider or provider model. The API mapper converts the application result into the documented public response.

## 8. Error Contract

Provider adapters return the canonical `ProviderPortError` defined in `docs/06-architecture/error-handling.md` and mapped in `docs/06-architecture/provider-error-mapping.md`.

The adapter classifies the failure. Routing or the application decides whether to retry, fall back, or stop.

## 9. Port Rules

1. Define the port from use-case needs, not from an SDK API.
2. Keep provider-native types inside infrastructure.
3. Do not expose `reqwest::Response`, SDK responses, or provider error enums.
4. Do not put routing policy in the adapter.
5. Do not execute provider calls inside a database transaction.
6. Make failure cases explicit in `ProviderPortError`.
7. Keep streaming contracts normalized before they reach the API layer.
8. Test use cases with fake `LlmProvider` implementations.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-01 | Use an application-owned `LlmProvider` port | Proposed |
| DEC-017-06 | Use a provider-neutral normalized request and response model | Proposed |
| DEC-017-07 | Keep public model identifiers separate from provider model identifiers | Proposed |

## 11. Related Documents

- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/05-application/use-cases.md`
- `docs/15-testing/provider-adapter-testing.md`
- `docs/03-domain-modeling/inference-domain-model.md`
