# Structured Logging

## 1. Purpose

Define structured JSON logging for discrete gateway events.

## 2. Log Shape

```json
{
  "timestamp": "2026-11-29T15:00:00Z",
  "level": "INFO",
  "service": "llm-gateway",
  "environment": "production",
  "event": "provider.request.completed",
  "request_id": "req_123",
  "trace_id": "abc123",
  "tenant_id": "tenant_001",
  "provider": "openai",
  "model": "model-a",
  "duration_ms": 1250,
  "status": "success"
}
```

## 3. Required Base Fields

| Field | Rule |
|---|---|
| `timestamp` | RFC 3339 UTC |
| `level` | `ERROR`, `WARN`, `INFO`, `DEBUG`, or `TRACE` |
| `service` | Service name |
| `environment` | Deployment environment |
| `event` | Stable dotted event name |
| `request_id` | Gateway request identity where applicable |
| `trace_id` | W3C trace identity where applicable |
| `status` | Outcome category where applicable |

## 4. Event Naming

Use `<component>.<action>.<outcome>`:

| Category | Events |
|---|---|
| HTTP | `http.request.received`, `http.response.returned` |
| Authentication | `auth.success`, `auth.failed` |
| Authorization | `authz.denied` |
| Rate limiting | `rate_limit.exceeded` |
| Routing | `routing.model_resolved`, `routing.provider_selected`, `routing.fallback_selected` |
| Provider | `provider.request.started`, `provider.request.completed`, `provider.request.failed` |
| Retry | `retry.attempted` |
| Fallback | `fallback.selected` |
| Usage | `usage.recorded` |
| Cost | `cost.calculated` |
| Configuration | `configuration.applied`, `configuration.apply_failed` |
| System | `database.failed`, `redis.failed` |

## 5. Log Levels

| Level | Use |
|---|---|
| `ERROR` | Operation failed |
| `WARN` | Unexpected but recoverable condition |
| `INFO` | Important business or operational event |
| `DEBUG` | Detailed troubleshooting |
| `TRACE` | Very detailed execution information |

Production generally uses `INFO`, `WARN`, and `ERROR`. `DEBUG` and `TRACE` require controlled activation and reduced retention.

## 6. Sensitive Information Policy

Never log:

1. API keys.
2. Provider credentials.
3. Authorization headers.
4. Session tokens.
5. Raw secrets.
6. Unredacted prompts and completions by default.
7. Personally identifiable information without an approved policy.
8. Secret references intended only for internal use.
9. Raw provider error bodies.

Prompt and response capture, if ever required, is an explicitly controlled feature with access, retention, and privacy safeguards.

## 7. Redaction

1. Redaction is deny-by-default for sensitive field names.
2. Redaction happens before the event reaches the subscriber.
3. Collector redaction is additional defense, not the only control.
4. Redacted fields show category markers such as `[REDACTED]`.
5. Tests assert that sensitive values never appear in emitted logs.

## 8. Correlation

Every request-scoped log includes `request_id` and `trace_id`.

1. IDs are attached at HTTP middleware.
2. Child operations inherit IDs through tracing spans.
3. Async tasks preserve correlation context.
4. Errors include error category and public error code where applicable.

## 9. Log Volume

1. Avoid high-frequency per-token logs.
2. Batch token accounting into `usage.recorded`.
3. Use metrics for repetitive counters.
4. Use traces for detailed operation timing.
5. Apply sampling only where policy allows; never sample usage records.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Event names and field presence |
| Integration | JSON output is parseable |
| Security | Secrets absent from logs |
| Correlation | Request and trace IDs present |
| Operational | Debug activation is controlled |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-02 | Structured logging with `tracing` | Proposed |
| ADR-021-06 | Usage records separate from telemetry | Proposed |

## 12. Related Documents

- `observability-architecture.md`
- `request-correlation.md`
- `opentelemetry-rust.md`
- `docs/18-operations/structured-logging.md`
