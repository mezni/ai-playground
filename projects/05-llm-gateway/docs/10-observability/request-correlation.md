# Request Correlation

## 1. Purpose

Define request IDs, trace IDs, and correlation rules across logs, metrics, traces, and responses.

## 2. Two Identifiers

| Identifier | Meaning | Scope |
|---|---|---|
| Request ID | Identifies one gateway request | Single gateway inference or admin request |
| Trace ID | Identifies one distributed execution | Gateway and downstream services |

## 3. Flow

```text
Incoming request
      |
      v
Extract W3C trace context
      |
      v
Create or continue trace
      |
      v
Generate gateway request ID
      |
      v
Attach IDs to structured logs
      |
      v
Propagate trace context downstream
```

## 4. W3C Trace Context

Use the W3C standard:

```text
traceparent: 00-<trace-id>-<parent-id>-01
```

Rules:

1. Validate format before accepting incoming context.
2. Continue a valid trace.
3. Start a new trace when context is absent or invalid.
4. Never trust incoming correlation identifiers as authentication or authorization data.
5. Apply the tracing trust-boundary policy for external callers.

## 5. Response Header

```http
X-Request-ID: req_123456
```

Trace ID is not exposed by default unless an authorized diagnostic mode is enabled.

## 6. ID Generation

| ID | Recommended format |
|---|---|
| Request ID | `req_` plus random 128-bit value encoded compactly |
| Trace ID | W3C 16-byte trace id |
| Span ID | W3C 8-byte span id |

Identifiers are opaque. Clients must not parse them for business meaning.

## 7. Log Enrichment

Every request-scoped log includes:

1. `request_id`.
2. `trace_id` where a trace exists.
3. `span_id` where applicable.
4. `tenant_id` for authorized inference contexts.
5. `event`.

## 8. Async Boundaries

1. Spawned tasks inherit tracing context.
2. Background usage writes carry the originating request id.
3. Outbox events include `correlation_id`.
4. Export queues preserve context where supported.

## 9. Admin Investigation

Operators can search by request ID or trace ID in the admin Observability module. See `admin-dashboard-integration.md`.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | ID format validation |
| Integration | Incoming traceparent continues trace |
| Security | Invalid context cannot become identity |
| Correlation | Logs and spans share IDs |
| API | `X-Request-ID` response header present |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-021-05 | Distributed trace context propagation | Proposed |

## 12. Related Documents

- `distributed-tracing.md`
- `structured-logging.md`
- `admin-dashboard-integration.md`
- `docs/04-api/error-responses.md`
