# BP-003: Model Management

## 1. Purpose

Define how the platform registers and manages models exposed through the gateway.

A model is associated with a provider, but the public model name presented to clients should be decoupled from the provider's internal model identifier.

## 2. Example

| Field | Example |
|---|---|
| Public alias | fast-chat |
| Provider | OpenAI |
| Provider model ID | gpt-example-model |
| Enabled | Yes |
| Streaming supported | Yes |
| Input pricing | Configured separately |
| Output pricing | Configured separately |

The example provider model identifier is illustrative, not a current product recommendation.

## 3. Main Process

1. Administrator opens model management.
2. Administrator selects a registered provider.
3. Administrator enters the provider's model identifier.
4. Administrator defines a gateway-facing model alias.
5. Administrator configures supported capabilities.
6. Administrator supplies or selects pricing metadata.
7. The system validates the provider-model association.
8. The system saves the model configuration.
9. Administrator enables the model.
10. The routing engine can select the model when policy permits.

## 4. Process Flow

```mermaid
flowchart TD
    A[Administrator] --> B[Select Provider]
    B --> C[Enter Provider Model ID]
    C --> D[Define Public Alias]
    D --> E[Configure Capabilities]
    E --> F[Configure Pricing Metadata]
    F --> G[Validate Model Configuration]
    G --> H{Valid?}
    H -->|No| I[Return Validation Errors]
    H -->|Yes| J[Save Model]
    J --> K[Enable Model]
    K --> L[Available to Routing Engine]
```

## 5. Model Capabilities

Potential capabilities include:

- Chat completion
- Streaming
- Tool calling
- Structured output
- Image input
- Audio input
- Context window
- Maximum output tokens

Capabilities must be based on verified provider/model support, not assumptions.

## 6. Business Rules

- A model must reference an existing provider.
- A disabled provider must not be selected for new requests.
- Public aliases must be unique within the applicable namespace.
- Provider model IDs must be stored separately from public aliases.
- Capabilities must be explicitly represented.
- Pricing must have an identifiable version or effective period.
- Removing or disabling a model must not silently change the meaning of historical usage records.

## 7. Outputs

- Model configuration
- Public model alias
- Provider-model association
- Capability metadata
- Pricing reference
- Audit event

## 8. Related Requirements and Use Cases

- Model catalog and provider requirements
- UC-009: Manage Models
- UC-005: Route Inference Request

## 9. Open Questions

- Are public model aliases global or organization-specific?
- Can multiple providers implement the same public alias?
- Who is authorized to modify pricing metadata?
- How will model capability information be verified and refreshed?
