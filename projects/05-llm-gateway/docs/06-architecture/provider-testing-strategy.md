# Provider Testing Strategy

## 1. Purpose

Define how provider integrations are tested without making real provider APIs a requirement for ordinary development and CI.

Provider integration needs unit, adapter, contract, streaming, failure, security, and sandbox tests.

## 2. Test Levels

| Level | What to verify |
|---|---|
| Unit | Request, response, capability, and error mapping |
| Adapter | Port behavior using a mock HTTP server |
| Contract | Provider API request and response expectations |
| Streaming | Chunk parsing, event ordering, and termination |
| Failure | Timeouts, malformed responses, and rate limits |
| Security | Credentials absent from logs, errors, and events |
| Sandbox | Selected real-provider behavior |

Use deterministic mock responses for ordinary CI tests. Real provider sandbox tests are separately configured and are not required for every local test run.

## 3. Essential Scenarios

1. Valid chat request to OpenAI.
2. Valid chat request to Anthropic.
3. Provider-specific model identifier is mapped correctly.
4. Provider credentials are resolved through `SecretStore`.
5. Provider authentication failure is normalized.
6. Rate-limit response preserves `retry_after` when available.
7. Malformed provider response is handled safely.
8. Streaming text chunks are normalized correctly.
9. Partial tool-call arguments are reconstructed correctly.
10. Client cancellation propagates upstream.
11. Timeout releases concurrency resources.
12. Unsupported capabilities are rejected before provider execution.
13. Provider-specific errors never leak sensitive response content.
14. Adding another provider does not require changing the domain model.

## 4. Mock HTTP Server

Adapter tests should use a local mock HTTP server that can return:

- Valid provider responses.
- Provider error bodies.
- HTTP 429 with and without `Retry-After`.
- HTTP 503 and provider-specific overload statuses.
- Malformed JSON.
- Streaming chunks.
- Mid-stream connection drops.
- Delayed first byte and delayed chunks.

The adapter under test must be configured with generated test credentials resolved through a fake `SecretStore`.

Never use real provider credentials in automated tests.

## 5. Contract Tests

Contract tests verify that mapper output matches documented provider formats and that provider responses are parsed correctly.

| Provider | Verify |
|---|---|
| OpenAI | Message mapping, model identifier, tool definitions, usage |
| Anthropic | System handling, content blocks, tool use, stop reason, usage |
| Both | Authentication header construction through redacted test doubles |

Record provider API version assumptions in the adapter tests.

## 6. Streaming Tests

- First chunk arrives without waiting for completion.
- Text deltas map to normalized events.
- Tool-call argument fragments are accumulated.
- Usage is handled when reported late.
- Completion event terminates the stream cleanly.
- Provider stream interruption becomes a normalized failure.
- Client cancellation propagates upstream.
- Concurrency permits are released on every path.

See `docs/06-architecture/provider-streaming.md`.

## 7. Security Tests

- Provider credentials are resolved only through `SecretStore`.
- Decrypted credentials never appear in `Debug` output.
- Authorization headers are absent from logs and errors.
- Raw provider error bodies are not exposed publicly.
- Raw prompts and completions are not logged by default.
- Outbox and integration events contain no secrets.

See `docs/11-security/foundations/secrets-management.md` and `docs/11-security/foundations/data-protection-and-audit.md`.

## 8. CI Strategy

| Stage | Tests |
|---|---|
| Every change | Unit and mapping tests |
| Every change | Adapter tests with mock HTTP server |
| Every change | Streaming lifecycle tests |
| Every change | Security regression tests |
| Release candidate | SDK-based public API contract tests |
| Scheduled or opt-in | Provider sandbox tests |
| Provider API update | Provider contract review |

Sandbox tests require separate credentials and must never be part of the default local test run.

## 9. Adding a New Provider

A new provider should require:

1. A new infrastructure adapter.
2. Request, response, error, and streaming mappers.
3. Capability declarations grounded in provider documentation or tests.
4. Adapter and contract tests.
5. Provider configuration and credential reference.

It must not require changes to the domain model.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-017-14 | Use mock HTTP servers plus contract tests for provider integrations | Proposed |

## 11. Related Documents

- `docs/04-api/api-contract-testing.md`
- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-capabilities.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
