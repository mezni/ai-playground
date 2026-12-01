# Provider and Model Management

## 1. Purpose

Define how administrators register providers, manage provider credentials, maintain the model catalog, and expose public model aliases to inference clients.

## 2. Concepts

| Concept | Definition |
|---|---|
| Provider | External service such as OpenAI, Anthropic, or Google |
| Provider credential | Authentication material referenced through a secrets manager |
| Model | A model offered by a provider |
| Model alias | Logical public name resolved by routing to one or more provider models |

Separate these concepts in the domain. Do not store provider credentials on provider records.

```text
Provider: OpenAI
├── Status: Active
├── Credentials
│   ├── Production Credential
│   └── Backup Credential
└── Models
    ├── Model A
    ├── Model B
    └── Model C
```

## 3. Provider Management Capabilities

1. Provider registration.
2. Provider activation and deactivation.
3. Multiple credentials per provider.
4. Connection testing.
5. Model discovery or manual registration.
6. Provider-specific model configuration.
7. Timeout and retry policy configuration.
8. Provider health status exposure.

Connection tests are controlled probes and do not replace telemetry-based health evaluation.

## 4. Model Catalog Capabilities

1. Register provider models.
2. Activate and deactivate models.
3. Define public model aliases.
4. Attach capability metadata.
5. Set provider-specific model parameters.
6. Maintain configuration versions.
7. Publish changes through the controlled configuration path.

Pricing metadata remains owned by Usage & Billing, not by Model Catalog.

## 5. Capability Metadata

Model-aware capabilities are canonical per `docs/06-architecture/provider-capabilities.md`.

| Capability | Example |
|---|---|
| Chat completions | `chat_completions` |
| Embeddings | `embeddings` |
| Streaming | `streaming` |
| Tool calling | `tool_calling` |
| Vision | `vision` |
| Max context tokens | `128000` |
| Max output tokens | `8192` |

Administrators may declare capabilities manually, but adapters remain the authority for protocol support.

## 6. Alias Example

```yaml
alias: fast-chat
strategy: priority
candidates:
  - provider: openai
    model: model-a
    priority: 1
  - provider: anthropic
    model: model-b
    priority: 2
fallback:
  enabled: true
```

A client requests `fast-chat`; routing resolves the alias to configured provider models.

## 7. API Mapping

| Operation | Endpoint |
|---|---|
| List providers | `GET /admin/v1/providers` |
| Register provider | `POST /admin/v1/providers` |
| Update provider | `PATCH /admin/v1/providers/{id}` |
| Test provider connection | `POST /admin/v1/providers/{id}/test` |
| List models | `GET /admin/v1/models` |
| Register model | `POST /admin/v1/models` |
| Update model | `PATCH /admin/v1/models/{id}` |
| Activate model | `POST /admin/v1/models/{id}/activate` |
| Deactivate model | `POST /admin/v1/models/{id}/deactivate` |
| List aliases | `GET /admin/v1/model-aliases` |
| Create alias | `POST /admin/v1/model-aliases` |
| Update alias | `PATCH /admin/v1/model-aliases/{id}` |

## 8. Lifecycle States

| Resource | States |
|---|---|
| Provider | `draft`, `active`, `inactive` |
| Model | `draft`, `active`, `inactive` |
| Model alias | `draft`, `active`, `inactive` |

Activation publishes a new configuration version. Activation does not mutate in-memory routing state directly.

## 9. Health Ownership

Provider Health is owned by Provider Management per `DEC-017-13`. Observability consumes health events and telemetry. Admin views must distinguish:

| Status | Meaning |
|---|---|
| `healthy` | Recent checks and inference telemetry indicate availability |
| `degraded` | Partial failures or elevated latency |
| `unavailable` | Provider is failing or disabled |
| `unknown` | Insufficient data |

Enabled state and health state are separate fields.

## 10. Audit Events

| Action | Resource type |
|---|---|
| `provider.created` | `provider` |
| `provider.updated` | `provider` |
| `provider.connection_tested` | `provider` |
| `model.created` | `model` |
| `model.status_changed` | `model` |
| `model_alias.created` | `model_alias` |
| `model_alias.updated` | `model_alias` |

Audit metadata contains identifiers and versions only.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Provider/model invariant validation |
| Contract | Provider adapter capability consistency |
| Integration | CRUD, activation, publication |
| Security | Credential values absent from provider/model responses |
| Operational | Health status from telemetry and controlled probes |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-13 | Provider Health owned by Provider Management | Proposed |
| DEC-016-05 | Organization-level model visibility | Proposed |
| ADR-019-09 | Versioned configuration | Proposed |

## 13. Related Documents

- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `credential-management.md`
- `routing-management.md`
