# LLM Gateway & Model Management Architecture

**Document ID:** DOC-42  
**Status:** Proposed  
**Category:** Architecture  
**Version:** 1.0

---

## 1. Purpose

The LLM Gateway provides a centralized, governed interface between the Agent Harness and external or internally hosted language models.

It must support:

- Multiple LLM providers.
- Provider-independent model access.
- Centralized model configuration.
- Model routing and selection.
- Authentication and credential management.
- Token and cost metering.
- Rate limits and quotas.
- Model fallback and resilience.
- Data privacy and provider restrictions.
- Model version governance.
- Request and response observability.
- Evaluation-driven model selection.

The gateway is a platform capability, not an agent or workflow orchestrator.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Centralized model access | All model requests pass through the gateway. |
| Provider abstraction | Agent runtime uses a stable internal contract. |
| Policy-driven routing | Model selection follows approved policies. |
| Least privilege | Agents cannot access provider credentials. |
| Cost transparency | Every model request is attributable to a tenant and execution. |
| Data protection | Sensitive content is governed before provider transmission. |
| Resilience | Provider failures are handled through bounded retry and fallback. |
| Version control | Model configurations and routing policies are versioned. |
| Observability | Requests and responses are traceable without exposing hidden chain-of-thought. |
| Evaluation-driven decisions | Model quality and cost are measured before promotion. |

## 3. High-Level Architecture

```mermaid
flowchart TB
    subgraph HARNESS["Agent Harness"]
        AR["Agent Runtime"]
        WF["Workflow Engine"]
    end

    subgraph GATEWAY["LLM Gateway"]
        API["Gateway API"]
        AUTH["Identity & Authorization"]
        POLICY["Model Policy Engine"]
        ROUTER["Model Router"]
        LIMITS["Quota & Rate Limiting"]
        ADAPTERS["Provider Adapters"]
        METER["Usage Metering"]
        OBS["Observability"]
    end

    subgraph PROVIDERS["Model Providers"]
        OPENAI["OpenAI"]
        AZURE["Azure OpenAI"]
        ANTHROPIC["Anthropic"]
        GOOGLE["Google"]
        LOCAL["Self-hosted Models"]
    end

    subgraph PLATFORM["Platform Services"]
        VAULT["Secrets Manager"]
        FINOPS["FinOps"]
        EVAL["Evaluation Service"]
        AUDIT["Audit Service"]
    end

    AR --> API
    WF --> API
    API --> AUTH
    AUTH --> POLICY
    POLICY --> LIMITS
    LIMITS --> ROUTER
    ROUTER --> ADAPTERS

    ADAPTERS --> OPENAI
    ADAPTERS --> AZURE
    ADAPTERS --> ANTHROPIC
    ADAPTERS --> GOOGLE
    ADAPTERS --> LOCAL

    VAULT --> ADAPTERS
    METER --> FINOPS
    OBS --> PLATFORM
    POLICY --> AUDIT
    EVAL --> POLICY
```

The gateway should be deployable independently from agent workers when traffic, availability, or security requirements justify separation.

## 4. Responsibilities and Boundaries

### 4.1 LLM Gateway responsibilities

- Accept authorized model requests.
- Validate request contracts.
- Apply model access policies.
- Resolve model aliases.
- Select provider and model.
- Apply provider-specific request transformations.
- Retrieve provider credentials securely.
- Enforce token, request, and cost limits.
- Execute provider calls.
- Normalize provider responses.
- Capture usage metadata.
- Publish usage events.
- Record operational telemetry.
- Apply fallback and retry policies.

### 4.2 Responsibilities outside the gateway

| Component | Responsibility |
|---|---|
| Agent Runtime | Agent lifecycle, instructions, tool-call loop |
| Workflow Engine | Workflow routing and durable execution |
| Integration Layer | Enterprise systems and connector access |
| Guardrails | Platform-wide policy decisions and enforcement |
| FinOps | Cost allocation, budgets and reporting |
| Evaluation Service | Quality assessment and candidate evaluation |
| Secrets Manager | Credential storage and rotation |

The gateway may enforce model-specific policies, but it must not become a replacement for the platform-wide governance service.

## 5. Provider Abstraction

The Agent Runtime must use a framework-independent internal interface.

Illustrative contract:

```python
from typing import Protocol

class LLMProvider(Protocol):
    async def generate(
        self,
        request: "LLMRequest",
    ) -> "LLMResponse":
        ...

    async def stream(
        self,
        request: "LLMRequest",
    ):
        ...
```

The contract must isolate provider-specific APIs, SDKs, authentication, request formats, and response formats.

### 5.1 Provider adapters

Suggested adapters:

```text
llm_gateway/
├── providers/
│   ├── base.py
│   ├── openai/
│   ├── azure_openai/
│   ├── anthropic/
│   ├── google/
│   └── self_hosted/
```

Each adapter owns:

- Provider authentication.
- Request mapping.
- Response normalization.
- Streaming normalization.
- Usage extraction.
- Provider error mapping.
- Provider capability declarations.

Do not expose provider SDK objects to the Agent Runtime.

### 5.2 Capability abstraction

Models have different capabilities.

The gateway must expose capabilities rather than assuming every model supports the same features.

Examples:

- Text generation.
- Structured output.
- Tool calling.
- Streaming.
- Image input.
- Audio input.
- Audio output.
- Embeddings.
- Reasoning-oriented models.

A routing policy must reject a model that cannot satisfy the requested capability contract.

## 6. Model Registry

The platform requires a centralized model registry.

### 6.1 Model definition

A model entry should contain:

| Attribute | Description |
|---|---|
| Model ID | Internal identifier |
| Provider | Provider name |
| Provider model ID | Actual provider model identifier |
| Display name | User-facing model name |
| Capabilities | Supported features |
| Context window | Maximum supported context |
| Input token limit | Applicable input limit |
| Output token limit | Applicable output limit |
| Status | Active, deprecated, disabled |
| Data classification | Allowed data sensitivity |
| Regions | Approved processing locations |
| Pricing reference | Versioned pricing reference |
| Configuration version | Immutable configuration version |

### 6.2 Model aliases

Agents should reference logical model aliases rather than hardcoding provider model IDs.

Examples:

```text
default
fast
balanced
reasoning
code
embedding
```

The gateway resolves aliases using approved routing policies.

This allows the platform to change providers without modifying every agent definition.

### 6.3 Model configuration versioning

Every model request must be attributable to:

- Model alias.
- Resolved provider.
- Provider model ID.
- Model configuration version.
- Routing policy version.

A running execution should retain the relevant model configuration version or an explicitly approved routing policy for that execution.

## 7. Model Routing

Model routing selects an appropriate model for each request.

### 7.1 Routing inputs

- Tenant policy.
- Agent configuration.
- Requested capability.
- Task category.
- Data classification.
- Quality requirements.
- Latency requirements.
- Token budget.
- Cost budget.
- Provider availability.
- Region restrictions.
- Evaluation results.

### 7.2 Routing strategies

| Strategy | Description |
|---|---|
| Static routing | Fixed model for an agent or task |
| Alias routing | Resolve a logical alias |
| Capability routing | Select a model that supports required features |
| Cost-aware routing | Select among approved models based on cost constraints |
| Quality-aware routing | Select using evaluation evidence |
| Latency-aware routing | Prefer eligible low-latency providers |
| Policy-based routing | Apply tenant and data governance restrictions |
| Fallback routing | Select an approved alternative after failure |

### 7.3 Routing sequence

```mermaid
sequenceDiagram
    participant AR as Agent Runtime
    participant GW as LLM Gateway
    participant P as Policy Engine
    participant R as Model Router
    participant L as Provider
    participant F as FinOps

    AR->>GW: Submit LLM request
    GW->>P: Evaluate request and context
    P-->>GW: Allowed + constraints
    GW->>R: Resolve eligible model
    R-->>GW: Provider and model
    GW->>L: Invoke provider
    L-->>GW: Response and usage
    GW->>F: Publish usage event
    GW-->>AR: Normalized response
```

### 7.4 Routing constraints

Routing must never bypass:

- Tenant model restrictions.
- Data residency requirements.
- Approved provider lists.
- Data classification policies.
- Execution budgets.
- Model capability requirements.
- Regulatory or contractual restrictions.

Cost optimization must not override security or data governance.

## 8. Request and Response Contracts

### 8.1 LLM request

The internal request should include:

```json
{
  "request_id": "llm-req-123",
  "tenant_id": "tenant-123",
  "execution_id": "exec-123",
  "workflow_id": "workflow-456",
  "agent_id": "code-reviewer",
  "agent_version": "1.0",
  "model_alias": "balanced",
  "capability": "text_generation",
  "messages": [],
  "parameters": {
    "temperature": 0.2,
    "max_output_tokens": 2000
  },
  "response_format": "text",
  "data_classification": "internal",
  "budget_reference": "budget-123",
  "trace_id": "trace-123"
}
```

The example is illustrative. The actual request contract must validate fields, lengths, token limits, and allowed parameter combinations.

The gateway must derive or validate tenant and execution context from trusted authentication and platform state. A caller must not be allowed to impersonate another tenant by supplying a different `tenant_id`.

### 8.2 LLM response

```json
{
  "request_id": "llm-req-123",
  "provider": "provider-name",
  "model": "approved-model",
  "model_config_version": "3",
  "content": "Normalized response",
  "finish_reason": "stop",
  "usage": {
    "input_tokens": 1500,
    "output_tokens": 450,
    "cached_input_tokens": 0
  },
  "latency_ms": 1200,
  "status": "completed"
}
```

The gateway should normalize provider-specific metadata while preserving necessary diagnostic information.

## 9. Credential and Authentication Management

Provider credentials must never appear in:

- Agent definitions.
- Prompts.
- Workflow definitions.
- Frontend configuration.
- Application logs.
- Execution artifacts.
- Tool arguments.

The gateway retrieves credentials from the enterprise secrets manager.

Required controls:

- Workload identity where supported.
- Secret references rather than embedded credentials.
- Credential rotation.
- Provider-specific access restrictions.
- Environment separation.
- Least-privilege provider credentials.
- Secret access auditing.
- Emergency credential revocation.

Agents must not have direct access to provider API keys.

## 10. Usage Metering and FinOps Integration

Every model request must produce attributable usage information.

### 10.1 Usage dimensions

- Tenant.
- User or initiating identity.
- Project.
- Agent.
- Workflow.
- Execution.
- Provider.
- Model.
- Model configuration version.
- Input tokens.
- Output tokens.
- Cached tokens.
- Request count.
- Latency.
- Retry count.
- Estimated cost.
- Currency.
- Pricing version.

### 10.2 Cost calculation

For token-based pricing:

\[
C =
\frac{T_{in} \times P_{in} + T_{out} \times P_{out}}{1,000,000}
\]

Where:

- \(T_{in}\): input tokens.
- \(T_{out}\): output tokens.
- \(P_{in}\): price per million input tokens.
- \(P_{out}\): price per million output tokens.

Cached tokens and other provider-specific billing categories must be calculated separately where applicable.

The gateway should emit raw usage events. The FinOps service owns cost calculation, allocation, budget reporting, and reconciliation.

### 10.3 Budget enforcement

The gateway must support:

- Request-level token limits.
- Agent-level limits.
- Execution-level limits.
- Workflow-level budgets.
- Tenant-level budgets.
- Platform-level quotas.

The gateway must check available budget before starting expensive operations where feasible.

For concurrent requests, use budget reservations or another concurrency-safe mechanism to prevent multiple requests from exceeding the same remaining budget.

## 11. Rate Limiting and Quotas

Rate limits should be applied at multiple levels:

- Tenant.
- Agent.
- Execution.
- Provider.
- Model.
- API credential.
- Global platform.

Controls include:

- Requests per minute.
- Tokens per minute.
- Concurrent requests.
- Maximum input tokens.
- Maximum output tokens.
- Maximum request duration.
- Maximum retry attempts.

Use distributed coordination where gateway replicas enforce shared limits.

When limits are exceeded, return a normalized rate-limit response and record the event.

## 12. Reliability and Provider Resilience

The gateway must handle provider instability without creating uncontrolled retries.

### 12.1 Failure classification

| Failure | Strategy |
|---|---|
| Network timeout | Bounded retry |
| Rate limit | Retry after provider guidance |
| Temporary provider outage | Circuit breaker and eligible fallback |
| Invalid request | Reject without retry |
| Authentication failure | Alert and fail; do not repeatedly retry |
| Context limit exceeded | Return validation error or use approved context reduction |
| Budget exhausted | Reject or suspend according to policy |
| Safety or policy rejection | Do not bypass through fallback |

### 12.2 Circuit breaker

Each provider adapter should support circuit-breaker behavior.

Typical states:

- Closed: requests flow normally.
- Open: requests are rejected or routed elsewhere.
- Half-open: a limited number of test requests are allowed.

Thresholds must be configurable and monitored.

### 12.3 Fallback

Fallback is permitted only when:

- The alternative model is approved.
- It supports the required capability.
- It meets data classification and residency requirements.
- It respects the tenant's provider restrictions.
- Its cost is within the execution budget.
- Its behavior is compatible with the workflow.

Do not automatically retry or fallback to a different model after an ambiguous tool-calling response if doing so could repeat a non-idempotent tool operation.

### 12.4 Streaming

The gateway may support streaming responses.

Streaming requirements:

- Normalize provider stream events.
- Support cancellation.
- Apply timeouts.
- Preserve trace context.
- Avoid logging full sensitive content.
- Handle partial output and interrupted streams.
- Record final usage when available.

## 13. Data Privacy and Security

The gateway is a critical data egress boundary.

### 13.1 Data controls

Before sending data to a provider:

1. Identify data classification.
2. Validate provider eligibility.
3. Apply data minimization.
4. Apply required redaction or filtering.
5. Validate region and residency constraints.
6. Enforce tenant policy.
7. Record the decision.

### 13.2 Provider governance

The platform must maintain approved provider configurations covering:

- Data processing terms.
- Retention behavior.
- Training-use restrictions.
- Geographic processing.
- Encryption.
- Compliance requirements.
- Subprocessors where relevant.
- Enterprise contractual requirements.

Provider capabilities and terms must be verified for the actual account and deployment configuration, not inferred from a provider's general marketing claims.

### 13.3 Response controls

Responses must be subject to applicable:

- Output validation.
- Sensitive-data detection.
- Content policy.
- Structured-output validation.
- Evidence and grounding checks.

The LLM Gateway does not replace the broader Guardrails Architecture.

## 14. Model Governance and Lifecycle

Models must follow a controlled lifecycle.

```mermaid
flowchart TD
    A["Model Proposed"] --> B["Technical Assessment"]
    B --> C["Security and Privacy Review"]
    C --> D["Evaluation"]
    D --> E{"Approved?"}
    E -->|No| F["Rejected or Remediated"]
    E -->|Yes| G["Register Model"]
    G --> H["Staging Validation"]
    H --> I["Controlled Production Release"]
    I --> J["Monitor Quality, Cost and Reliability"]
    J --> K{"Degradation or Policy Change?"}
    K -->|No| J
    K -->|Yes| L["Restrict, Roll Back or Deprecate"]
```

Model lifecycle states:

- Proposed.
- Under evaluation.
- Approved.
- Active.
- Restricted.
- Deprecated.
- Disabled.

Model promotion must consider:

- Quality.
- Reliability.
- Latency.
- Cost.
- Security.
- Privacy.
- Data residency.
- Capability compatibility.

The evaluation service supplies evidence. The authorized governance process approves production changes.

## 15. Explainability and Observability

Each LLM request should produce a traceable record.

Required metadata:

- Request ID.
- Trace ID.
- Tenant and execution references.
- Agent ID and version.
- Model alias.
- Resolved provider and model.
- Routing policy version.
- Model configuration version.
- Start time and duration.
- Token usage.
- Cost reference.
- Retry and fallback information.
- Outcome and normalized error category.

The platform may capture sanitized prompts and outputs when policy permits.

It must not expose or claim to capture hidden model chain-of-thought. Explainability should use observable request metadata, structured decisions, routing reasons, policy outcomes, and evidence references.

## 16. Backend Module Structure

Suggested structure:

```text
backend/src/agent_harness/
├── llm_gateway/
│   ├── domain/
│   │   ├── request.py
│   │   ├── response.py
│   │   ├── model.py
│   │   └── provider.py
│   ├── api/
│   ├── registry/
│   │   ├── model_registry.py
│   │   └── capability_registry.py
│   ├── routing/
│   │   ├── model_router.py
│   │   └── routing_policy.py
│   ├── providers/
│   │   ├── base.py
│   │   ├── openai/
│   │   ├── azure_openai/
│   │   ├── anthropic/
│   │   ├── google/
│   │   └── self_hosted/
│   ├── security/
│   │   ├── credential_manager.py
│   │   ├── data_policy.py
│   │   └── authorization.py
│   ├── reliability/
│   │   ├── retry.py
│   │   └── circuit_breaker.py
│   ├── metering/
│   │   └── usage_collector.py
│   └── observability/
│       └── instrumentation.py
```

Provider adapters must depend on internal gateway contracts, not the reverse.

## 17. Testing Strategy

### Unit tests

- Provider request mapping.
- Response normalization.
- Model alias resolution.
- Capability matching.
- Pricing metadata extraction.
- Routing policies.
- Retry classification.
- Circuit-breaker behavior.

### Integration tests

- Provider adapter integration.
- Credential retrieval.
- Usage event publishing.
- Model registry persistence.
- Rate limiting.
- Budget enforcement.
- Streaming cancellation.

### Security tests

- Unauthorized provider access.
- Cross-tenant model access.
- Credential leakage.
- Data classification enforcement.
- Provider region restrictions.
- Prompt and output redaction.
- Malicious provider responses.

### Evaluation tests

- Model quality comparison.
- Structured-output reliability.
- Tool-call accuracy.
- Cost per successful task.
- Latency comparison.
- Fallback behavior.
- Regression detection.

Use mocks and provider sandboxes where possible. Production credentials must not be required for routine automated tests.

## 18. Requirements

| ID | Requirement | Priority |
|---|---|---|
| LLM-001 | Centralize all model access through the LLM Gateway | Must |
| LLM-002 | Provide provider-independent internal contracts | Must |
| LLM-003 | Support multiple provider adapters | Must |
| LLM-004 | Maintain a versioned model registry | Must |
| LLM-005 | Support logical model aliases | Must |
| LLM-006 | Enforce tenant and agent model access policies | Must |
| LLM-007 | Retrieve credentials from a secrets manager | Must |
| LLM-008 | Support capability-aware routing | Must |
| LLM-009 | Enforce request and token limits | Must |
| LLM-010 | Publish attributable usage events | Must |
| LLM-011 | Support execution and tenant budgets | Must |
| LLM-012 | Support provider-specific rate limits | Must |
| LLM-013 | Implement bounded retries and circuit breakers | Must |
| LLM-014 | Support approved fallback models | Should |
| LLM-015 | Support normalized streaming responses | Should |
| LLM-016 | Enforce data classification and provider restrictions | Must |
| LLM-017 | Propagate distributed trace context | Must |
| LLM-018 | Preserve model and routing versions per execution | Must |
| LLM-019 | Support model evaluation and controlled promotion | Must |
| LLM-020 | Support model deprecation and emergency disablement | Must |
| LLM-021 | Support self-hosted model adapters | Could |
| LLM-022 | Support advanced quality- and cost-aware routing | Should |

## 19. Implementation Roadmap

### Phase 1 — Gateway Foundation

- Define LLM request and response contracts.
- Implement provider abstraction.
- Implement initial provider adapter.
- Create model registry.
- Integrate secrets management.
- Add request validation.
- Add tracing.

### Phase 2 — Governance and Metering

- Implement model policies.
- Integrate data classification.
- Implement usage metering.
- Integrate FinOps events.
- Implement quotas and rate limits.
- Add provider credential rotation.

### Phase 3 — Reliability

- Add circuit breakers.
- Add bounded retries.
- Implement approved fallback.
- Add streaming.
- Add provider health monitoring.

### Phase 4 — Advanced Model Management

- Add multiple providers.
- Implement capability-aware routing.
- Integrate evaluation results.
- Add model lifecycle management.
- Implement cost- and quality-aware routing.

## 20. Definition of Done

The gateway is production-ready when:

- Agents cannot directly access provider credentials.
- All model requests pass through the gateway.
- Provider adapters use stable internal contracts.
- Model versions and routing decisions are recorded.
- Tenant and data policies are enforced.
- Usage is attributed to executions and tenants.
- Budgets and rate limits are enforced.
- Provider failures are handled safely.
- Sensitive content is protected.
- Model changes follow governance and evaluation gates.
- Gateway behavior is observable and auditable.

## 21. Open Architecture Decisions

1. Initial LLM provider and deployment model.
2. Provider SDK versus HTTP adapter conventions.
3. Gateway deployment topology.
4. Model registry implementation.
5. Secrets manager integration.
6. Data redaction and classification implementation.
7. Budget reservation mechanism.
8. Provider fallback policy.
9. Streaming transport strategy.
10. Model pricing update and reconciliation process.
11. Whether an existing gateway product should be evaluated before building custom infrastructure.

These decisions must be validated against the deployment environment and captured in ADRs.

---

**Architecture principle:** The LLM Gateway is the only authorized path between agent execution and language models. It centralizes provider access, policy enforcement, model governance, resilience, usage attribution, and cost control.
