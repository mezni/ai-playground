# End-to-End Testing

## 1. Purpose

Exercise complete gateway workflows through real HTTP routes using a controlled provider simulator. Ordinary CI must not depend on live commercial LLM services, real credentials, or production tenants.

## 2. Test Environment

| Component | Test implementation | Requirement |
|---|---|---|
| Gateway | Built binary or ephemeral deployment under test | Configured with injected provider endpoint |
| Provider simulator | Local deterministic HTTP service | Scripted completion, error, stream, delay, and disconnect modes |
| Credentials | Fake `SecretStore` with `<synthetic-key>` | No real provider credential is available to the test |
| Tenants | Synthetic tenant A and tenant B fixtures | Opaque IDs; no production identifiers |
| Persistence | Test PostgreSQL and Redis | Durable usage and idempotency checks with clean reset |
| Observability | Captured logs, traces, and metrics | Correlation and redaction assertions |

## 3. Happy-Path Sequence

```mermaid
sequenceDiagram
    participant Client as API Client
    participant API as /v1 API
    participant App as Inference Use Case
    participant Router as Routing
    participant Sim as Provider Simulator
    participant Store as Usage Store

    Client->>API: POST /v1/chat/completions
    API->>App: Authenticate and admit request
    App->>Router: Resolve alias and eligible provider
    Router->>Sim: ProviderRequest with synthetic key
    Sim-->>Router: ProviderResponse
    Router-->>App: Normalized response
    App->>Store: Durable usage record
    API-->>Client: Completion JSON with usage
```

## 4. Scenario Matrix

| Scenario | Simulator setup | Required assertion |
|---|---|---|
| Valid request | Return one valid completion | HTTP 200; public model identifier preserved; usage present; one durable usage record |
| Invalid key | No provider call needed | HTTP 401 `authentication_error`; no inference work started |
| Disabled tenant | No provider call needed | HTTP 403 `permission_denied`; request denied before admission |
| Unknown alias | No provider call needed | HTTP 404 `resource_not_found`; no provider attempt |
| Disabled provider | Mark only candidate provider disabled | HTTP 503 `no_provider_available`; no provider call |
| Timeout | Delay beyond request deadline | HTTP 504 `provider_timeout`; permit released; no late provider effect |
| HTTP 429 | Return rate-limit response | HTTP 429 `rate_limit_exceeded`; `Retry-After` honored when supplied |
| Eligible fallback | Fail first provider before any public output | Second eligible provider succeeds; client sees one coherent completion and one billed attempt path |
| Streaming | Return scripted chunks and completion | `text/event-stream`; ordered chunks; final `[DONE]`; final usage when supplied |
| Client disconnect | Close client connection mid-stream | Provider stream cancelled; permit released; one terminal cancellation outcome |
| Durable usage record | Complete a normal request | Exactly one usage record with tenant scope and correlation ID |
| Idempotency where supported | Replay the same `Idempotency-Key` | Same public result; no second provider call or second usage record |

Fallback is eligible only before the first public chunk. After partial output, the workflow must not silently switch providers or continue with another provider.

## 5. Simulator Contract

| Mode | Output |
|---|---|
| `complete` | Valid response with normalized content, finish reason, and usage |
| `error` | Configured HTTP status and synthetic error body |
| `rate_limited` | HTTP 429 with or without `Retry-After` |
| `delay` | First byte or completion delayed beyond a configured deadline |
| `stream` | Ordered chunks with optional terminal usage |
| `disconnect` | Connection closed before completion |
| `fallback` | Scripted failure for the first candidate and success for the second |

The simulator endpoint is injected into gateway configuration. Tests assert the captured request, not a provider hostname.

## 6. Cross-Layer Assertions

| Layer | Evidence |
|---|---|
| API | Correct status, headers, error envelope, or SSE framing |
| Application | One logical request ID across admission, routing, provider, and usage |
| Provider | Exactly the expected attempts with `<synthetic-key>` and no credential leak |
| Persistence | Durable usage written once and scoped to the authenticated tenant |
| Operations | Structured events and metrics reflect the single terminal outcome |

## 7. CI Gates

| Gate | Tests |
|---|---|
| Pull request | Buffered happy path, auth failures, alias failures, and error mapping |
| Merge check | Full matrix with provider simulator and ephemeral persistence |
| Merge check | Streaming, cancellation, and durable usage assertions |
| Opt-in | Real-provider sandbox smoke tests with separate credentials |

## 8. Acceptance

End-to-end testing is accepted when every scenario in section 4 passes with only synthetic credentials and a controlled simulator, every request has one terminal outcome, and no test requires a live commercial LLM service in ordinary CI.

## 9. Related Documents

- [API Architecture](../04-api/api-architecture.md)
- [Error Responses](../04-api/error-responses.md)
- [Streaming and SSE](../04-api/streaming-and-sse.md)
- [Provider Port Contracts](../06-architecture/provider-port-contracts.md)
- [Provider Testing Strategy](../06-architecture/provider-testing-strategy.md)
- [API Key Management](../11-security/foundations/api-key-management.md)
- [Idempotency and Deduplication](../13-reliability/idempotency-and-deduplication.md)
- [Provider Fallback Policy](../13-reliability/provider-fallback-policy.md)
- [Streaming Resilience](../13-reliability/streaming-resilience.md)
- [LLM Usage and Cost Monitoring](../18-operations/llm-usage-and-cost-monitoring.md)
- [Structured Logging](../18-operations/structured-logging.md)
- [API Contract Testing](./api-contract-testing.md)
- [Provider Adapter Testing](./provider-adapter-testing.md)
- [Streaming and Cancellation Testing](./streaming-and-cancellation-testing.md)
