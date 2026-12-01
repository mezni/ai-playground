# Distributed Tracing

## 1. Purpose

Define the span hierarchy, attributes, and trace propagation rules that show where latency and failures occur in `llm-gateway`.

Use OpenTelemetry-compatible instrumentation. Traces answer where time went; logs answer what happened; metrics answer how often.

## 2. Example Trace

```text
HTTP POST /v1/chat/completions
|
+-- Authenticate Client
|
+-- Authorize Tenant
|
+-- Validate Request
|
+-- Resolve Public Model
|
+-- Select Provider
|   |
|   +-- Check Provider Health
|   |
+-- Evaluate Capabilities
|
+-- Execute Inference
|   |
|   +-- Resolve Provider Credentials
|   |
|   +-- Provider HTTP Request
|   |
|   +-- Read Provider Response
|
+-- Normalize Response
|
+-- Record Usage
|
+-- Return HTTP Response
```

## 3. Streaming Traces

For streaming requests, include spans or events for:

- Stream initialization.
- First event received.
- First meaningful token emitted.
- Completion.
- Cancellation or interruption.
- Final usage, when reported late.

Do not create a span or log entry for every generated token.

## 4. Recommended Span Attributes

| Attribute | Example |
|---|---|
| `gateway.operation` | `chat_completion` |
| `gateway.public_model` | `smart-chat` |
| `gateway.provider` | `openai` |
| `gateway.provider_model` | Internal provider model identifier |
| `gateway.stream` | `true` |
| `gateway.retry_attempt` | `1` |
| `gateway.fallback` | `false` |
| `gateway.tenant_ref` | Pseudonymous tenant reference |

Be selective. Avoid prompts, completion text, secrets, authorization headers, and raw provider error bodies in span attributes.

## 5. Propagation

Use W3C Trace Context where applicable:

- `traceparent`
- `tracestate`

Validate incoming trace context before trusting it. Propagate supported context through internal operations and outbound provider requests where appropriate.

Do not assume an external provider preserves or returns the gateway's trace context. Preserve internal correlation independently.

Event `correlation_id` and `causation_id` complement trace context; they do not replace it. See `docs/06-architecture/event-driven-communication.md`.

## 6. Sampling

- Use head sampling for ordinary traffic volume.
- Consider tail sampling for errors and slow requests.
- Always retain traces for critical internal failures where policy permits.
- Document sampling rates per environment.
- Ensure sampling configuration does not weaken security investigations.

## 7. Rules

1. Domain code does not create exporter-specific spans.
2. Application use cases own meaningful use-case spans.
3. Provider adapters own provider request spans.
4. API middleware creates the root request span.
5. Background workers create linked spans for outbox processing.
6. Sensitive values are excluded by default.

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-02 | Use OpenTelemetry for distributed tracing | Proposed |
| DEC-018-09 | Correlate with request ID and W3C Trace Context | Proposed |

## 9. Related Documents

Detailed design: `docs/10-observability/distributed-tracing.md`.

- `docs/10-observability/distributed-tracing.md`
- `docs/18-operations/observability-architecture.md`
- `docs/18-operations/structured-logging.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/04-api/streaming-and-sse.md`
