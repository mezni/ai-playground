# Provider Integration Architecture

## 1. Purpose

Define how `llm-gateway` communicates with OpenAI, Anthropic, and future providers through one application-owned provider port.

The central rule is:

> Domain and application layers must not depend on provider APIs, SDKs, request formats, response formats, or error types.

Each provider integration is an infrastructure adapter that translates between gateway-owned contracts and a provider's external protocol. The OpenAI-compatible public API does not make OpenAI's format the gateway's internal standard.

## 2. Dependency Direction

```text
API Layer
    OpenAI-compatible HTTP request and response
             |
             v
Application Layer
    Inference use case · LlmProvider port · normalized contracts
             |
             v
Routing and Provider Management
    Select eligible provider · Check capabilities · Resolve configuration
             |
             v
Infrastructure Adapters
    OpenAI adapter · Anthropic adapter · Future adapters
             |
             v
External Provider APIs
    OpenAI · Anthropic · Other providers
```

The application defines `LlmProvider`. Infrastructure implements it. Routing decides which provider to use. The adapter decides how to talk to that provider.

The domain must not import provider SDKs, `reqwest`, provider JSON types, or provider error enums.

## 3. Component Responsibilities

| Component | Responsibility |
|---|---|
| `LlmProvider` port | Defines the application-facing provider contract |
| Provider adapter | Implements communication with one provider |
| Request mapper | Converts normalized input to provider format |
| Response mapper | Converts provider output to normalized output |
| Error mapper | Converts provider failures to `ProviderPortError` |
| Capability mapper | Describes supported provider and model features |
| Credential resolver | Retrieves credentials through `SecretStore` |
| Streaming mapper | Converts provider chunks to application events |

A provider adapter must not make routing decisions, enforce tenant quotas, or implement gateway-level retry and fallback policies.

## 4. Execution Flow

```text
ExecuteInferenceUseCase
        |
        v
ProviderSelector selects provider/model
        |
        v
Application builds ProviderRequest
        |
        v
LlmProvider::execute
        |
        v
Provider adapter maps request and resolves credential
        |
        v
External provider
        |
        v
Adapter normalizes response, usage, and errors
        |
        v
Application continues orchestration
```

The provider call happens outside a database transaction. See `docs/06-architecture/transaction-management.md`.

## 5. OpenAI Adapter

Responsibilities:

- Construct OpenAI-compatible provider requests from `NormalizedRequest`.
- Use the resolved provider model identifier.
- Apply provider authentication through a credential resolved from `SecretStore`.
- Parse messages, tool calls, finish reasons, and usage.
- Convert provider failures into the canonical `ProviderPortError`.
- Convert streaming chunks into normalized provider events.
- Validate provider responses before they enter the application.

The adapter must not become the definition of the gateway's internal request model.

## 6. Anthropic Adapter

Responsibilities:

- Translate normalized messages into Anthropic's message format.
- Handle system instructions according to Anthropic's API contract.
- Map tool definitions, tool results, and content blocks.
- Translate stop reasons and usage.
- Convert streaming events into normalized provider events.
- Apply Anthropic-specific authentication headers and API version requirements.
- Convert provider failures into the canonical `ProviderPortError`.

The two adapters implement the same port but do not need identical internal implementations.

## 7. Credentials

Provider credentials are resolved through `SecretStore`, never stored in domain entities, API requests, committed configuration, logs, public errors, or plaintext database records.

```text
Provider Configuration
        |
        v
SecretReference
        |
        v
SecretStore
        |
        v
Provider Adapter Client
        |
        v
Provider API
```

The adapter keeps the credential in memory only as long as needed and never includes it in `Debug` output. See `docs/11-security/foundations/secrets-management.md`.

## 8. Capabilities, Health, and Eligibility

These are separate concerns:

| Concept | Meaning | Owner |
|---|---|---|
| Capability | What a provider/model can do | Provider Management and Model Catalog |
| Health | Whether the provider is responding reliably | Provider Management |
| Eligibility | Whether a provider may serve this request | Routing |

A healthy provider can still be ineligible for a request if it lacks a required capability.

Capabilities must be explicit and model-aware. A provider-wide boolean can be misleading when support varies by model. See `docs/06-architecture/provider-capabilities.md`.

## 9. Timeouts and Cancellation

Use separate timeout policies:

| Timeout | Purpose |
|---|---|
| Connection timeout | Limit provider connection establishment |
| First-byte timeout | Limit time until the provider starts responding |
| Total request timeout | Limit full generation duration |
| Stream idle timeout | Detect a stream that stops producing events |
| Shutdown timeout | Limit graceful cancellation during shutdown |

Cancellation propagates from the HTTP client through the API, use case, `LlmProvider` port, and provider request or stream. Every termination path must release concurrency permits and clean up resources.

See `docs/06-architecture/provider-streaming.md` and `docs/06-architecture/rate-limiting-and-concurrency.md`.

## 10. SDK versus Direct HTTP

The initial recommendation is `reqwest` behind provider-specific clients unless a mature Rust SDK provides a clear benefit.

| Criterion | Provider SDK | Direct HTTP with `reqwest` |
|---|---|---|
| Initial development | Often faster | More mapping work |
| API control | SDK-dependent | High |
| Feature coverage | SDK-dependent | Direct access |
| Dependency footprint | May be larger | More control |
| Error handling | Must unwrap SDK errors | Explicit response handling |
| Streaming | SDK-dependent | Explicit stream handling |
| API changes | SDK release dependent | Adapter handles changes |

SDK response types, SDK error types, and `reqwest::Response` never leave infrastructure.

## 11. Proposed Crate Structure

```text
crates/
├── application/
│   └── src/
│       └── ports/
│           └── llm_provider.rs
└── infrastructure/
    └── src/
        └── providers/
            ├── mod.rs
            ├── openai/
            │   ├── client.rs
            │   ├── adapter.rs
            │   ├── request_mapper.rs
            │   ├── response_mapper.rs
            │   ├── error_mapper.rs
            │   └── streaming.rs
            └── anthropic/
                ├── client.rs
                ├── adapter.rs
                ├── request_mapper.rs
                ├── response_mapper.rs
                ├── error_mapper.rs
                └── streaming.rs
```

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-02 | Implement providers as infrastructure adapters | Proposed |
| DEC-017-03 | Isolate provider protocols inside adapters | Proposed |
| DEC-017-04 | Use `reqwest` initially for provider HTTP clients | Proposed |
| DEC-017-05 | Allow provider SDKs only when hidden behind adapters | Proposed |
| DEC-017-07 | Keep public model identifiers separate from provider model identifiers | Proposed |
| DEC-017-10 | Keep retry and fallback in routing/application policy | Proposed |
| DEC-017-13 | Let Provider Management own provider health state | Proposed |
| DEC-017-15 | Review provider changes against dependency direction and DDD boundaries | Proposed |

## 13. Related Documents

- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/06-architecture/provider-testing-strategy.md`
- `docs/02-domain-discovery/anti-corruption-layers.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/13-reliability/retry-policy.md`
- `docs/13-reliability/circuit-breaker-architecture.md`
- `docs/13-reliability/provider-failover.md`
- `docs/13-reliability/provider-fallback-policy.md`
- `docs/14-performance/http-connection-pooling.md`
- `docs/14-performance/provider-concurrency.md`
