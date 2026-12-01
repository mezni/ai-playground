# API Architecture

## 1. Purpose

Define the public API boundaries of `llm-gateway` and how the API layer translates HTTP requests into application commands and application results into HTTP responses.

OpenAI compatibility is a public API contract. It does not mean the internal domain model copies OpenAI's data structures.

## 2. API Layer Role

The API layer is an inbound adapter in Hexagonal Architecture.

```text
External clients
    OpenAI SDK · Python · JavaScript · cURL
             |
             v
HTTP API layer
    Routes · Middleware · DTOs · Validation · SSE
             |
             v
Application layer
    Use cases · Commands · Queries · Orchestration
             |
             v
Domain layer
    Inference · Routing · Model · Usage

Outbound adapters: OpenAI adapter · Anthropic adapter
```

The API layer must not:

- Call provider SDKs directly.
- Contain routing business rules.
- Serialize domain aggregates directly.
- Own persistence or transaction boundaries.

## 3. Public Inference Endpoints

| Method | Endpoint | Purpose | Priority |
|---|---|---|---|
| `POST` | `/v1/chat/completions` | Chat inference | P0 |
| `POST` | `/v1/embeddings` | Generate embeddings | P1 |
| `GET` | `/v1/models` | List available models | P0 |
| `GET` | `/v1/models/{model}` | Retrieve model information | P1 |

These contracts are detailed in `docs/04-api/openai-compatibility.md`, `docs/04-api/chat-completions-api.md`, and `docs/04-api/streaming-and-sse.md`.

## 4. Gateway Administration Endpoints

These are gateway-owned management APIs, not part of the OpenAI-compatible inference surface.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/admin/v1/providers` | Register provider |
| `GET` | `/admin/v1/providers` | List providers |
| `PATCH` | `/admin/v1/providers/{id}` | Update provider |
| `POST` | `/admin/v1/api-keys` | Create client API key |
| `POST` | `/admin/v1/api-keys/{id}/revoke` | Revoke client API key |
| `GET` | `/admin/v1/usage` | Retrieve usage |
| `GET` | `/admin/v1/routing-rules` | List routing rules |
| `PUT` | `/admin/v1/routing-rules/{id}` | Update routing rule |

Administrative APIs use the authorization model in `docs/11-security/foundations/authorization-and-tenant-isolation.md`. Do not expose administrative operations through client inference credentials. The complete `/admin/v1` management contract is defined in `docs/08-admin-control-plane/management-api-specification.md`; `/admin/v1` is canonical and the earlier `/api/admin/v1` draft form is not used.

## 5. Operational Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/health/live` | Process liveness | Internal |
| `GET` | `/health/ready` | Dependency readiness | Internal |
| `GET` | `/metrics` | Prometheus metrics | Restricted |
| `GET` | `/openapi.json` | API specification | Configurable |

Health endpoints must not expose secrets, internal topology, or detailed dependency errors publicly.

`GET /metrics` is a restricted Prometheus endpoint. Metric names, types, and bounded labels are defined in `docs/18-operations/metrics-catalog.md`.

## 6. DTO Mapping Flow

```text
ChatCompletionRequest
        |
        v
Request validation and mapping
        |
        v
ExecuteInferenceCommand
        |
        v
ExecuteInferenceUseCase
        |
        v
ExecuteInferenceResult
        |
        v
ChatCompletionResponse
```

Public DTOs are owned by the API layer. Application commands and results are owned by the application layer. Domain aggregates are never used as HTTP request or response bodies.

## 7. Middleware Pipeline

```text
Incoming Request
      |
      v
Request ID / Correlation ID
      |
      v
Request Size and Content-Type Limits
      |
      v
Authentication
      |
      v
Authorization
      |
      v
Tenant Context
      |
      v
Rate Limiting
      |
      v
Request Validation
      |
      v
Application Use Case
      |
      v
Response Mapping
```

Request ID and trace context are established in API middleware and propagated through application, routing, provider, and worker instrumentation. See `docs/18-operations/structured-logging.md` and `docs/18-operations/distributed-tracing.md`.

Coarse abuse protection may run before authentication, while organization-specific quotas require an authenticated principal.

For streaming, middleware must not buffer the complete response.

Security controls are detailed in `docs/11-security/foundations/security-architecture.md` and `docs/06-architecture/rate-limiting-and-concurrency.md`.

## 8. Proposed API Crate Structure

```text
crates/api/src/
├── lib.rs
├── routes/
│   ├── chat_completions.rs
│   ├── embeddings.rs
│   ├── models.rs
│   └── admin/
├── dto/
│   ├── requests/
│   └── responses/
├── mapping/
├── middleware/
├── streaming/
├── validation/
└── openapi/
```

This is a logical target structure. The API crate must depend on application interfaces, not on provider implementations.

## 9. Technology Direction

| Component | Recommendation |
|---|---|
| HTTP framework | Axum |
| Async runtime | Tokio |
| JSON serialization | Serde |
| Validation | Explicit validation or `validator` |
| Streaming | Axum streaming responses and Tokio streams |
| API specification | OpenAPI |
| Error handling | `thiserror` and application error mapping |
| Observability | `tracing` and OpenTelemetry |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-01 | Expose OpenAI-compatible public endpoints | Proposed |
| DEC-016-02 | Use `/v1` URL-based versioning | Proposed |
| DEC-016-03 | Separate public DTOs from domain models | Proposed |
| DEC-016-05 | Implement Models API with organization-level filtering | Proposed |
| DEC-016-15 | Keep administrative APIs separate from inference APIs | Proposed |

## 11. Related Documents

Security design: `docs/11-security/security-architecture.md`.

- `docs/11-security/security-architecture.md`
- `docs/11-security/trust-boundaries.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/chat-completions-api.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/structured-logging.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/04-api/streaming-and-sse.md`
- `docs/04-api/versioning-and-compatibility.md`
- `docs/04-api/api-contract-testing.md`
- `docs/04-api/error-responses.md`
- `docs/05-application/application-layer.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/08-admin-control-plane/README.md`
- `docs/13-reliability/README.md`
- `docs/13-reliability/failure-domain-analysis.md`
- `docs/13-reliability/reliability-observability.md`
- `docs/08-admin-control-plane/management-api-specification.md`
