# Structured Logging

## 1. Purpose

Define logging standards that make gateway behavior diagnosable while preventing accidental exposure of sensitive customer data.

Use structured logs, not arbitrary strings. `tracing` is the recommended Rust instrumentation facade.

## 2. Instrumentation Example

```rust
use tracing::{info, instrument};

#[instrument(
    skip(request),
    fields(
        request_id = %request.request_id,
        tenant_ref = %request.tenant_ref
    )
)]
pub async fn execute_inference(
    request: InferenceRequest,
) -> Result<InferenceResponse, ApplicationError> {
    info!(model = %request.model_id, "Starting inference execution");

    let response = run_inference(request).await?;

    Ok(response)
}
```

This is an instrumentation illustration, not a complete implementation.

## 3. Recommended Fields

| Field | Purpose |
|---|---|
| `timestamp` | Event time |
| `level` | Severity |
| `service` | Service name |
| `environment` | Development, staging, or production |
| `request_id` | Request correlation |
| `trace_id` | Distributed trace correlation |
| `tenant_ref` | Pseudonymous tenant-scoped investigation |
| `provider_id` | Provider investigation |
| `model_id` | Public model identifier |
| `operation` | Operation being performed |
| `duration_ms` | Execution duration |
| `error_code` | Normalized gateway error code |

Use pseudonymous or internal references where possible. Do not use a raw tenant name or user identifier as a routine log field.

## 4. Field Rules

1. Use stable snake_case field names.
2. Use normalized gateway error codes, not provider error text.
3. Use public model identifiers in logs; keep provider model identifiers internal where possible.
4. Carry `request_id`, `trace_id`, and `correlation_id` consistently.
5. Include `provider_attempt_id` for provider-level diagnostics.
6. Do not put high-cardinality identifiers in metric labels; put them in logs and traces.
7. Do not log every generated token.

## 5. Log Levels

| Level | Use |
|---|---|
| ERROR | Request failed unexpectedly or dependency failure requires attention |
| WARN | Recoverable failure such as retry, rate limit, or degraded provider |
| INFO | Normal lifecycle events and successful completion |
| DEBUG | Detailed development diagnostics with redaction enforced |
| TRACE | Very detailed diagnostics; disabled by default in production |

Severity is not retryability. See `docs/07-domain/error-taxonomy.md`.

## 6. Redaction

Never log:

- Client API keys.
- Provider credentials.
- Authorization headers.
- Raw prompts or completions by default.
- Unredacted provider error bodies.
- Full request or response JSON.

The canonical rules are in `docs/11-security/foundations/data-protection-and-audit.md` and `docs/18-operations/observability-security.md`.

## 7. Correlation

Request correlation starts in API middleware and follows the request through application, routing, provider adapters, and background work.

For external trace propagation, use W3C Trace Context. See `docs/18-operations/distributed-tracing.md` and `docs/04-api/error-responses.md`.

## 8. Testing

| Level | What to verify |
|---|---|
| Unit | Structured field names |
| Unit | Redaction of sensitive values |
| Integration | Correlation fields appear across layers |
| Security | Credentials never appear in logs |
| Security | Prompts and completions absent by default |
| Observability | Error codes are gateway-owned |

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-01 | Use structured `tracing` logs | Proposed |
| DEC-018-10 | Redact sensitive observability content by default | Proposed |

## 10. Related Documents

Detailed design: `docs/10-observability/structured-logging.md`.

- `docs/10-observability/structured-logging.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/observability-security.md`
- `docs/06-architecture/error-handling.md`
- `docs/04-api/error-responses.md`
