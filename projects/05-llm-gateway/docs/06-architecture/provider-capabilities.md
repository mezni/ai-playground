# Provider Capabilities

## 1. Purpose

Define how provider and model capabilities are represented, resolved, and used for routing eligibility.

A gateway must not assume that all providers or all models within a provider support the same features.

## 2. Four Distinct Concepts

| Concept | Question | Owner |
|---|---|---|
| Capability | What can this provider/model do? | Provider Management and Model Catalog |
| Health | Is the provider responding reliably? | Provider Management |
| Eligibility | May this provider serve this request? | Routing |
| Compatibility | Does a candidate satisfy the request's required features? | Routing |

A healthy provider can be ineligible. A capable provider can be unhealthy. Capability declarations must be grounded in provider documentation or verified integration tests, not assumptions.

## 3. Provider-Level Capabilities

Provider-level capabilities describe what an adapter can communicate with the provider protocol.

```rust
pub struct ProviderCapabilities {
    pub provider_id: ProviderId,
    pub chat: bool,
    pub streaming: bool,
    pub embeddings: bool,
}
```

This is an illustrative starting point. `LlmProvider::capabilities()` returns provider-level support only.

## 4. Model-Level Capabilities

Model-level capabilities describe what a specific model supports. These belong to the Model Catalog and are exposed through `ModelDescriptor.capabilities` in `docs/02-domain-discovery/integration-contracts.md`.

```rust
pub struct ModelCapabilities {
    pub model_id: ModelId,
    pub tool_calling: bool,
    pub structured_output: bool,
    pub image_input: bool,
    pub audio_input: bool,
    pub audio_output: bool,
    pub context_window: u32,
    pub max_output_tokens: Option<u32>,
}
```

This extends the existing `ModelCapability` concept without replacing it. The concrete representation should be aligned with the Model Catalog aggregate in `docs/03-domain-modeling/aggregate-design.md`.

## 5. Capability Resolution

```text
Public model identifier
        |
        v
ModelDescriptor with model capabilities
        |
        v
ProviderCapabilities from LlmProvider
        |
        v
ModelCompatibility check
        |
        v
ProviderEligibility check
        |
        v
RoutingCandidate
```

Routing uses both provider-level and model-level capabilities. A request requiring streaming must be rejected if either the provider or selected model cannot support it.

Unsupported capabilities are rejected before provider execution where possible.

## 6. Illustrative Provider Matrix

Verify each entry against the selected provider API and model version.

| Capability | OpenAI | Anthropic |
|---|---|---|
| Chat generation | Yes | Yes |
| Streaming | Yes | Yes |
| Tool calling | Model-dependent | Model-dependent |
| Structured output | Model/API-dependent | Model/API-dependent |
| Embeddings | Available through supported models | Not generally offered as a native first-party embedding API |
| Image input | Model-dependent | Model-dependent |
| Audio input/output | Model/API-dependent | Model/API-dependent |

Provider-wide booleans can be misleading when support varies by model. Capability checks should use the resolved model, not only the provider name.

## 7. Constraints

Capabilities should include operational limits where relevant:

- Context window size.
- Maximum output tokens.
- Supported modalities.
- Supported structured-output modes.
- Tool definition limits.
- Streaming availability.
- Embedding support.

Constraints are part of capability evaluation, not adapter retry behavior.

## 8. Testing Requirements

| Test | Purpose |
|---|---|
| Unit | Capability intersection logic |
| Unit | Unsupported capability rejection |
| Contract | Provider capability declarations against documentation |
| Integration | Routing rejects unsupported requests before provider execution |
| Regression | Model capability changes do not leak into the domain |

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-08 | Represent capabilities explicitly and model-aware | Proposed |

## 10. Related Documents

- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/02-domain-discovery/integration-contracts.md`
- `docs/03-domain-modeling/aggregate-design.md`
