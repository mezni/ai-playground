# API Contract Testing

## 1. Purpose

Define contract, compatibility, security, and streaming tests for the public `llm-gateway` API.

Contract testing verifies that the API behaves as documented, not only that internal components work together.

## 2. Test Categories

| Category | Purpose |
|---|---|
| Request/response contract tests | Verify documented shapes and fields |
| Compatibility tests | Verify OpenAI-compatible client behavior |
| Security tests | Verify authentication, authorization, and redaction |
| Streaming tests | Verify SSE protocol and lifecycle behavior |

Use mock provider adapters for deterministic tests. A smaller number of integration tests against real provider sandboxes may be used where appropriate.

## 3. Request/Response Contract Tests

- Valid chat request.
- Missing model.
- Empty messages.
- Invalid parameter types.
- Unsupported request parameters.
- Correct response structure.
- Correct usage representation.
- Models list shape.
- Embeddings request and response shape.

## 4. Compatibility Tests

- OpenAI SDK can call the gateway's Chat Completions endpoint.
- OpenAI SDK can list permitted models.
- Correct authentication behavior.
- Correct error response structure.
- Correct streaming event format.

Test with the SDK versions the gateway claims to support.

## 5. Security Tests

- Missing API key.
- Invalid API key.
- Revoked API key.
- Cross-tenant inference access.
- Unauthorized model access.
- Administrative endpoint access with inference-only credentials.
- No credentials or sensitive content in responses or logs.

See `docs/11-security/foundations/api-key-management.md` and `docs/11-security/foundations/authorization-and-tenant-isolation.md`.

## 6. Streaming Tests

- First chunk arrives without waiting for completion.
- Correct SSE content type.
- Valid JSON in each data payload.
- Correct final completion marker.
- Provider failure during streaming.
- Client cancellation.
- Resource cleanup.

See `docs/04-api/streaming-and-sse.md`.

## 7. OpenAPI Validation

OpenAPI documents the public contract.

- Generate or validate the specification in CI.
- Check request and response schemas against the documented models.
- Detect breaking changes before release.
- Keep `/v1` and future `/v2` specifications separate.

See `docs/04-api/versioning-and-compatibility.md`.

## 8. CI Strategy

- Run fast unit and DTO mapping tests on every change.
- Run API integration tests with mock providers.
- Run SDK compatibility tests for supported versions.
- Run security regression tests.
- Run streaming lifecycle tests.
- Run OpenAPI contract checks.
- Run provider sandbox tests separately where credentials are available.

Never use production credentials in CI.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-14 | Add SDK-based compatibility and contract tests | Proposed |

## 10. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/chat-completions-api.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/04-api/versioning-and-compatibility.md`
- `docs/04-api/error-responses.md`
- `docs/15-testing/api-contract-testing.md`
