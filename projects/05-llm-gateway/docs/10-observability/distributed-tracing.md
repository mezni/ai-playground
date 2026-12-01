# Distributed Tracing

## 1. Purpose

Define distributed traces that cover the complete inference lifecycle.

## 2. Inference Lifecycle

```text
1. Receive HTTP request
2. Authenticate API key
3. Resolve tenant
4. Check rate limits
5. Resolve model alias
6. Execute routing policy
7. Select provider
8. Call provider
9. Process response
10. Calculate usage and cost
11. Return response
```

## 3. Trace Shape

```mermaid
flowchart LR
    HTTP[HTTP request] --> Auth[Authentication]
    Auth --> Tenant[Tenant resolution]
    Tenant --> Rate[Rate limit check]
    Rate --> Model[Model resolution]
    Model --> Routing[Routing decision]
    Routing --> Provider[Provider selection]
    Provider --> Call[Provider HTTP request]
    Call --> Process[Response processing]
    Process --> Usage[Usage and cost]
    Usage --> Response[HTTP response]
```

## 4. Span Structure

```text
Trace: trace_abc123
└── gateway.request
    ├── auth.authenticate
    ├── tenant.resolve
    ├── rate_limit.check
    ├── model.resolve
    ├── routing.execute
    ├── provider.request
    ├── usage.calculate
    └── response.serialize
```

## 5. Retry and Fallback

```text
gateway.request
├── routing.execute
├── provider.request [OpenAI]
│   └── ERROR: timeout
├── retry.execute
├── fallback.execute
└── provider.request [Anthropic]
    └── SUCCESS
```

Retries and fallbacks must appear as distinct spans with decision attributes.

## 6. Span Fields

| Field | Requirement |
|---|---|
| Operation name | Stable and meaningful |
| Start and end time | Required |
| Duration | Derived |
| Trace ID | Required |
| Parent span ID | Required except root |
| Status | `ok`, `error`, or `unset` |
| Attributes | Non-sensitive metadata only |

## 7. Safe Attributes

Allowed examples:

| Attribute | Example |
|---|---|
| `request_id` | `req_123` |
| `tenant_id` | `tenant_001` |
| `model_alias` | `fast-chat` |
| `provider` | `openai` |
| `resolved_model` | `model-a` |
| `error_category` | `timeout` |
| `retry_attempt` | `1` |
| `config_version` | `6` |

Do not record prompts, completions, API keys, credentials, authorization headers, or raw provider bodies.

## 8. Instrumentation Granularity

1. Instrument meaningful boundaries and expensive operations.
2. Do not create a span for every tiny internal function.
3. Provider calls always get spans.
4. Retry and fallback decisions get spans.
5. Usage calculation gets a span but usage records are emitted independently.

## 9. Error Semantics

1. Set span status to `error` on failures.
2. Record sanitized error category.
3. Record whether failure was gateway-side or provider-side.
4. Record retry and fallback outcome.
5. Do not attach raw exception bodies containing secrets.

## 10. Propagation

Use W3C Trace Context across supported downstream services. Outbound provider requests propagate context where the provider supports it and policy allows it.

## 11. Sampling

Trace sampling strategy is defined in `performance-and-reliability.md`. Metrics and usage accounting are independent of sampling.

## 12. Testing

| Level | Requirement |
|---|---|
| Unit | Span naming and status |
| Integration | Trace exported to Tempo or test collector |
| Contract | Parent-child relationships valid |
| Security | Sensitive attributes absent |
| Reliability | Retry and fallback spans present |

## 13. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-05 | Distributed trace context propagation | Proposed |
| ADR-021-07 | Trace sampling strategy | Proposed |

## 14. Related Documents

- `request-correlation.md`
- `opentelemetry-rust.md`
- `llm-observability.md`
- `docs/18-operations/distributed-tracing.md`
