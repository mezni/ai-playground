# Provider Adapter Testing

## 1. Purpose

Verify one provider attempt at the canonical `LlmProvider` boundary: canonical request -> adapter -> auth headers/endpoint/request transform/response transform/error normalization/streaming conversion. Adapters return `ProviderPortError`; they do not choose providers, retry, enforce quotas, or write domain state.

## 2. Canonical Pipeline

```text
ProviderRequest
        |
        v
LlmProvider adapter
        |
        +--> endpoint and auth headers
        +--> request transform
        +--> response transform
        +--> ProviderPortError normalization
        +--> streaming conversion
```

| Step | Required assertion |
|---|---|
| Canonical request | `ProviderRequest` carries a provider-native `provider_model`, `NormalizedRequest`, and `ExecutionContext` with correlation ID, deadline, and cancellation token |
| Endpoint | Adapter calls the injected test endpoint only; no provider URL is hard-coded in adapter or test configuration |
| Auth headers | Header is built through a fake `SecretStore` and equals `Bearer <synthetic-key>`; no real credential is present |
| Request transform | Messages, parameters, tools, and response format map to the provider-native body; public aliases are resolved before the port call |
| Response transform | Native body becomes `NormalizedResponse`, `FinishReason`, optional `TokenUsage`, and optional provider request ID |
| Error normalization | Every failure becomes a `ProviderPortError` variant; no raw provider body reaches the port |
| Streaming conversion | Native chunks become normalized provider events and then application stream events before any SSE mapping |

## 3. Mock Server Harness

Use WireMock or MockServer as a local HTTP double. The endpoint is injected from the server instance, never read from a checked-in provider URL.

```java
WireMockServer provider = new WireMockServer(options().dynamicPort());
provider.start();

ProviderConfig config = ProviderConfig.builder()
    .endpoint(provider.baseUrl())
    .credential("<synthetic-key>")
    .build();

LlmProvider adapter = adapterFactory.create(config);
```

```java
provider.stubFor(post(urlMatching(".*"))
    .willReturn(aResponse()
        .withStatus(200)
        .withHeader("Content-Type", "application/json")
        .withBody(providerFixture.validCompletionBody())));

ProviderExecution execution = adapter.execute(providerFixture.canonicalRequest()).await();

provider.verify(postRequestedFor(urlEqualTo(providerFixture.endpointPath()))
    .withHeader("Authorization", equalTo("Bearer <synthetic-key>")));
```

| Tool | Endpoint source | Required behavior |
|---|---|---|
| WireMock | `wireMockServer.baseUrl()` | Dynamic port, stubbed responses, captured request verification |
| MockServer | `clientAndServer.getLocalEndpoint()` | Dynamic port, expectation builder, captured request verification |

## 4. Response and Failure Matrix

| Simulated condition | Adapter expectation | Canonical result | Public code if surfaced |
|---|---|---|---|
| HTTP 200 with valid body | Parse and normalize | `Ok(ProviderExecution::Complete(...))` | Not applicable |
| HTTP 400 | Classify provider validation failure | `ProviderPortError::InvalidRequest` | `invalid_request` |
| HTTP 401 | Classify credential failure | `ProviderPortError::AuthenticationFailed` | `invalid_configuration` |
| HTTP 403 | Classify provider permission failure | `ProviderPortError::AuthenticationFailed` | `invalid_configuration` |
| HTTP 429 | Preserve safe `retry_after` | `ProviderPortError::RateLimited` | `rate_limit_exceeded` |
| HTTP 500 | Classify provider overload or failure | `ProviderPortError::Unavailable` | `provider_unavailable` |
| Connection refused | Normalize transport failure | `ProviderPortError::ConnectionFailed` | `provider_connection_error` |
| Timeout | Normalize deadline expiry | `ProviderPortError::Timeout` | `provider_timeout` |
| Invalid JSON | Fail closed on parse | `ProviderPortError::ProtocolError` | `provider_unavailable` |
| Missing required field | Fail closed on schema validation | `ProviderPortError::ProtocolError` | `provider_unavailable` |
| Unknown error shape | Classify without exposing detail | `ProviderPortError::Internal` | `internal_error` |
| Stream interrupted | Emit a failed stream event and stop consuming | `Failed(ConnectionFailed)` or `Failed(ProtocolError)` | `provider_stream_failed` after headers |

HTTP status selection is an API-presentation concern. The adapter records the failure class only; routing owns retry, failover, and fallback decisions.

## 5. Streaming Conversion

| Provider behavior | Adapter output | Required assertion |
|---|---|---|
| Message started | `MessageStarted` -> `Started` | Correlation ID preserved; provider event name dropped |
| Text delta | `TextDelta` -> `TextDelta` | Ordering and exact content preserved |
| Tool-call fragments | `ToolCallDelta` -> `ToolCallDelta` | Argument fragments accumulated by index |
| Late usage | `Usage` attached to completion | Usage recorded once before finalization |
| Completion | `MessageCompleted` -> `Completed` | Exactly one terminal success event |
| Interruption | `Failed` with `ProviderPortError` | No second completion; resources closed |
| Unknown event | Ignored or `ProtocolError` | Forward-compatible rule documented and deterministic |

## 6. Security Assertions

| Location | Forbidden | Test assertion |
|---|---|---|
| `ProviderPortError` | Credentials, stack traces, raw provider bodies | Error contains only class and safe metadata such as `retry_after` |
| Structured logs | Authorization headers, secret values, raw bodies | Redaction checked after every matrix case |
| Public API | Provider-native error text | Response uses the gateway-owned envelope from [Error Responses](../04-api/error-responses.md) |
| SSE stream | Raw provider error detail | Sanitized streaming error event or clean termination only |
| Debug output | Decrypted secret value | Diagnostic formatting contains no secret material |

## 7. CI Placement

| Gate | Tests |
|---|---|
| Every change | Mapping unit tests and adapter tests with WireMock or MockServer |
| Every change | Streaming conversion and security regression tests |
| Release candidate | Supported-SDK compatibility through the public API |
| Opt-in | Provider sandbox tests with separate credentials outside ordinary CI |

## 8. Acceptance

The adapter suite is accepted when every matrix case produces the documented `ProviderPortError`, every captured outbound request uses only the injected endpoint and `<synthetic-key>`, every stream has one normalized terminal path, and no credential, stack trace, or raw provider body appears in a port error, log, event, or public response.

## 9. Related Documents

- [Error Responses](../04-api/error-responses.md)
- [Streaming and SSE](../04-api/streaming-and-sse.md)
- [Provider Port Contracts](../06-architecture/provider-port-contracts.md)
- [Provider Error Mapping](../06-architecture/provider-error-mapping.md)
- [Provider Streaming](../06-architecture/provider-streaming.md)
- [Secrets Management](../11-security/foundations/secrets-management.md)
- [Data Protection and Audit](../11-security/foundations/data-protection-and-audit.md)
- [Streaming Resilience](../13-reliability/streaming-resilience.md)
- [Structured Logging](../18-operations/structured-logging.md)
- [End-to-End Testing](./end-to-end-testing.md)
- [Streaming and Cancellation Testing](./streaming-and-cancellation-testing.md)
