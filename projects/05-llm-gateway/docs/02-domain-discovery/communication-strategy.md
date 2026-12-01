# Communication Strategy — llm-gateway

## 1. Purpose

Define how bounded contexts communicate within the initial `llm-gateway` architecture.

## 2. Initial Architecture Recommendation

Use a modular monolith with explicit in-process interfaces.

This avoids premature distributed-system complexity while preserving the option to extract services later.

## 3. Synchronous Communication

Use synchronous communication when a decision is required before the current operation can continue.

Examples:
- API key authentication
- Authorization
- Organization/project resolution
- Model resolution
- Routing evaluation
- Budget admission checks
- Provider inference

Synchronous calls must have:
- Defined timeouts
- Clear error contracts
- Appropriate failure handling
- Controlled dependency direction

## 4. Asynchronous Communication

Use asynchronous processing when work can continue after the immediate operation.

Examples:
- Usage aggregation
- Cost calculation
- Analytics updates
- Operational telemetry
- Non-blocking reporting
- Some audit processing, subject to durability requirements

## 5. Initial Communication Matrix

| Producer | Consumer | Communication |
|---|---|---|
| Identity & Access | Inference | Synchronous interface |
| Organization Management | Inference | Synchronous interface |
| Model Catalog | Routing | Synchronous interface |
| Provider Management | Routing | Synchronous interface |
| Routing | Inference | Synchronous interface |
| Inference | Usage & Billing | Durable asynchronous event candidate |
| Inference | Observability | Asynchronous telemetry |
| Provider Management | Observability | Asynchronous event candidate |
| Usage & Billing | Admin API | Synchronous query interface |

## 6. Reliability Considerations

### Synchronous Operations

- Set explicit timeouts.
- Avoid unbounded retries.
- Propagate correlation identifiers.
- Use circuit breakers for external dependencies.
- Return normalized errors.

### Asynchronous Operations

- Make consumers idempotent.
- Handle duplicate events.
- Retry transient failures.
- Preserve failed messages for investigation.
- Monitor processing lag.
- Define retention and replay behavior.

## 7. Distributed Deployment Strategy

Do not introduce a message broker or microservices solely because the architecture has multiple bounded contexts.

Extract a context into a separate service when there is a demonstrated need for:
- Independent scaling
- Independent availability
- Separate deployment lifecycle
- Strong security isolation
- Independent ownership and release cadence

## 8. Future Options

Potential infrastructure:
- PostgreSQL for persistent domain data.
- Redis for distributed rate limiting or short-lived coordination.
- A message broker for durable event delivery when required.
- OpenTelemetry-compatible instrumentation for traces and metrics.

These are candidate technologies, not final architecture decisions.
