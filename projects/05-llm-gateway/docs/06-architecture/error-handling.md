# Error Handling & Propagation Architecture

## 1. Purpose

This document defines how errors are created, translated, propagated, and handled across the LLM Gateway architecture.

The architecture follows:

- Domain-Driven Design (DDD).
- Clean Architecture.
- Hexagonal Architecture.
- Explicit error handling with Rust `Result`.
- Provider-independent error normalization.

The objective is to prevent infrastructure and provider-specific errors from leaking into the domain or public API.

## 2. Architectural Principles

1. The domain must not depend on infrastructure.
2. Application use cases must not depend on HTTP response types.
3. Infrastructure adapters must translate technical failures.
4. Provider adapters must normalize provider-specific failures.
5. Routing owns retry and fallback decisions.
6. The API layer owns HTTP error presentation.
7. Public errors and internal diagnostics must be separate.
8. Errors must propagate explicitly through `Result`.

## 3. Error Propagation Architecture

```mermaid
flowchart TD
    CLIENT["API Client"]
    API["Gateway API"]
    APP["Application Use Case"]
    DOMAIN["Domain Model"]
    PORTS["Application Ports"]
    ROUTING["Routing Service"]
    PROVIDER["Provider Adapter"]
    NORMALIZE["Error Normalization"]
    INFRA["Infrastructure"]
    MAPPER["API Error Mapper"]

    CLIENT --> API
    API --> APP
    APP --> DOMAIN
    APP --> PORTS
    PORTS --> ROUTING
    ROUTING --> PROVIDER
    PROVIDER --> NORMALIZE
    NORMALIZE --> ROUTING
    ROUTING --> APP
    APP --> API
    API --> MAPPER
    MAPPER --> CLIENT

    INFRA --> PORTS

    classDef api fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef app fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef domain fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef infra fill:#f3e8ff,stroke:#9333ea,color:#581c87

    class API,CLIENT,MAPPER api
    class APP,ROUTING,PORTS app
    class DOMAIN domain
    class PROVIDER,NORMALIZE,INFRA infra
```

The diagram illustrates runtime error flow. Compile-time dependency direction remains inward toward domain and application abstractions.

## 4. Error Ownership by Layer

### 4.1 Domain Layer

Responsibilities:

- Validate business invariants.
- Reject invalid domain state transitions.
- Enforce routing and configuration rules.
- Return explicit domain errors.

Example:

```rust
#[derive(Debug, thiserror::Error)]
pub enum DomainError {
    #[error("Invalid routing policy")]
    InvalidRoutingPolicy,

    #[error("Invalid retry policy")]
    InvalidRetryPolicy,

    #[error("Provider is not eligible")]
    ProviderNotEligible,

    #[error("Invalid model configuration")]
    InvalidModelConfiguration,
}
```

Domain errors must not contain:

- HTTP status codes.
- Reqwest errors.
- SQLx errors.
- Provider SDK error types.

### 4.2 Application Layer

Responsibilities:

- Execute application use cases.
- Coordinate domain services.
- Call outbound ports.
- Translate domain and port failures into application errors.
- Return application-level results.

Example:

```rust
#[derive(Debug, thiserror::Error)]
pub enum ApplicationError {
    #[error("Invalid request")]
    InvalidRequest,

    #[error("No provider available")]
    NoProviderAvailable,

    #[error("Quota exceeded")]
    QuotaExceeded,

    #[error("Domain validation failed")]
    Domain(#[from] DomainError),

    #[error("Provider operation failed")]
    Provider(#[from] ProviderPortError),
}
```

`ProviderPortError` is an application-owned abstraction, not a provider SDK error.

### 4.3 Infrastructure Layer

Responsibilities:

- Execute database operations.
- Execute Redis operations.
- Perform network requests.
- Handle serialization and deserialization.
- Translate technical errors into port-level errors.

Example:

```rust
#[derive(Debug, thiserror::Error)]
pub enum InfrastructureError {
    #[error("Database operation failed")]
    Database,

    #[error("Cache operation failed")]
    Cache,

    #[error("Network operation failed")]
    Network,

    #[error("Serialization failed")]
    Serialization,
}
```

The infrastructure layer must not expose raw technical errors to API clients.

### 4.4 Provider Adapter Layer

Responsibilities:

- Communicate with external LLM providers.
- Interpret provider-specific error responses.
- Normalize HTTP and transport failures.
- Preserve safe diagnostic metadata.
- Return provider-neutral errors through application ports.

Provider adapters may use provider-specific internal error types.

Example:

```rust
pub enum ProviderPortError {
    RateLimited {
        retry_after: Option<std::time::Duration>,
    },
    Unavailable,
    Timeout,
    ConnectionFailed,
    AuthenticationFailed,
    ModelUnavailable,
    UnsupportedCapability,
    InvalidRequest {
        code: Option<String>,
    },
    ProtocolError,
    Internal,
}
```

The application port owns this contract (DEC-017-09). Provider adapters translate their internal errors into it. This is the only provider error type exposed through `LlmProvider`; earlier `ModelNotFound` and `Unknown` variants are represented by `ModelUnavailable` and `Internal`.

Mapping to gateway categories, retryability, and public codes is defined in `docs/06-architecture/provider-error-mapping.md`.

### 4.5 API Layer

Responsibilities:

- Receive application errors.
- Map errors to HTTP status codes.
- Produce OpenAI-compatible JSON.
- Attach correlation identifiers.
- Ensure public messages are safe.

The API layer must never serialize internal error objects directly.

## 5. Error Flow

### 5.1 Incoming request validation

```text
Client
  |
  v
Gateway API
  |
  v
Request Validation
  |
  +-- Invalid --> HTTP 400
  |
  v
Application Use Case
```

Request syntax and structural validation belong at the API boundary.

Business invariants remain the responsibility of the domain.

### 5.2 Provider failure

```text
Inference Use Case
  |
  v
Routing Service
  |
  v
Provider Port
  |
  v
Provider Adapter
  |
  v
External Provider
  |
  v
Provider Failure
  |
  v
Normalize Provider Error
  |
  v
Routing Decision
  |
  +-- Retry
  |
  +-- Fallback
  |
  +-- Stop
```

The routing service evaluates retryability, remaining attempts, deadlines, and fallback eligibility.

### 5.3 Final failure

If no retry or fallback succeeds:

```text
Routing Service
  |
  v
Application Error
  |
  v
Gateway API
  |
  v
HTTP Error Mapper
  |
  v
OpenAI-Compatible Response
```

## 6. Rust Result Conventions

Use explicit result types at architectural boundaries.

```rust
pub type DomainResult<T> =
    Result<T, DomainError>;

pub type ApplicationResult<T> =
    Result<T, ApplicationError>;
```

Application ports should define their own errors.

```rust
pub trait LlmProvider {
    async fn execute(
        &self,
        request: ProviderRequest,
    ) -> Result<ProviderExecution, ProviderPortError>;
}
```

Use `thiserror` for defining error types.

Use `?` for propagating errors where the conversion is intentional and semantically correct.

Avoid converting every error into a generic internal error too early.

## 7. Error Translation Boundaries

| Source | Translation destination | Owner |
|---|---|---|
| Domain invariant violation | Application error | Application |
| Provider SDK error | Provider port error | Provider adapter |
| Reqwest timeout | Provider timeout | Provider adapter |
| SQLx failure | Repository port error | Persistence adapter |
| Redis failure | Cache port error | Cache adapter |
| Application error | HTTP response | API mapper |

Translation must preserve meaningful distinctions.

For example, a provider authentication failure must not automatically be represented as a client authentication failure.

The former concerns gateway-to-provider credentials; the latter concerns client-to-gateway credentials.

## 8. Retry and Fallback Integration

Retry and fallback decisions belong to the Routing bounded context (DEC-017-10). Provider adapters only classify failures.

The error model provides:

- Failure classification.
- Retryability.
- Retry-after information.
- Provider identity.
- Attempt context.

The routing service evaluates:

- Maximum retry attempts.
- Maximum elapsed time.
- Request deadline.
- Exponential backoff.
- Retry budget.
- Idempotency.
- Provider health.
- Fallback eligibility.

The routing service must avoid retrying invalid requests and permanent authentication or permission failures.

## 9. Error Context and Observability

Every request should have a correlation identifier.

Recommended diagnostic fields:

| Field | Description |
|---|---|
| correlation_id | End-to-end request identifier |
| request_id | Gateway request identifier |
| attempt_id | Individual provider attempt |
| provider_id | Selected provider |
| provider_request_id | External provider request identifier |
| error_code | Normalized gateway code |
| error_category | Normalized category |
| retryability | Retry classification |
| http_status | External or gateway status |
| duration_ms | Operation duration |

Sensitive request content and credentials must not be included by default. These fields feed structured logs and traces, not high-cardinality metric labels. See `docs/18-operations/structured-logging.md`, `docs/18-operations/distributed-tracing.md`, and `docs/18-operations/metrics-catalog.md`.

## 10. Error Handling Rules

- Expected business failures use explicit domain errors.
- Use-case failures use application errors.
- Technical failures are translated by infrastructure adapters.
- Provider errors are normalized at provider adapter boundaries.
- Retry and fallback are controlled by routing.
- HTTP status mapping is controlled by the API layer.
- Unexpected failures are safely converted into internal errors.
- Panics are not used for expected failure handling.
- Error diagnostics must be sanitized.

## 11. Testing Strategy

### Unit Tests

- Domain invariant errors.
- Application error conversions.
- Provider error normalization.
- Infrastructure error translation.
- HTTP error mapping.

### Integration Tests

- Provider timeout propagation.
- Provider rate limit and retry.
- Provider failure and fallback.
- Database failure propagation.
- Redis failure propagation.
- Final error response generation.

### Security Tests

- API keys are never exposed.
- Database credentials are never exposed.
- Internal stack traces are not returned.
- Raw provider response bodies are not exposed.
- Diagnostic logs are sanitized.

## 12. Acceptance Criteria

- Error dependencies follow Clean Architecture.
- Domain errors are independent of infrastructure.
- Application ports own their error contracts.
- Provider adapters normalize external failures.
- Routing owns retry and fallback decisions.
- API errors follow the documented public contract.
- All error propagation paths have automated tests.
- Sensitive information is protected.

## 13. Related Documents

- `docs/07-domain/error-taxonomy.md`
- `docs/04-api/error-responses.md`
- `docs/02-domain-discovery/bounded-contexts.md`
- `docs/02-domain-discovery/anti-corruption-layers.md`
- `docs/02-domain-discovery/communication-strategy.md`
- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/03-domain-modeling/aggregate-invariants.md`
- `docs/03-domain-modeling/integration-events.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/05-application/application-layer.md`
- `docs/05-application/use-cases.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/18-operations/structured-logging.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/13-reliability/reliability-observability.md`
- `docs/13-reliability/timeout-and-deadline-management.md`
- `docs/13-reliability/retry-policy.md`
- `docs/13-reliability/circuit-breaker-architecture.md`
