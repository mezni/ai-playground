# INT-029 — Enterprise Integration Webhook Architecture, Event Delivery, Subscription Management & Event-Driven Integration

**Status:** Proposed  
**Document ID:** INT-029  
**Domain:** Enterprise Integration Layer  
**Priority:** Critical  
**Classification:** Architecture and Technical Specification

---

## 1. Purpose

This document defines the webhook and event-driven integration architecture for the Enterprise Integration Layer.

The objective is to provide a secure, scalable, reliable, and observable mechanism for receiving, processing, routing, and delivering events between the Agent Harness and enterprise systems.

The architecture must support:

- Inbound webhooks from enterprise systems.
- Outbound webhook delivery to approved consumers.
- Event subscriptions and filtering.
- Asynchronous event processing.
- Event routing and transformation.
- Delivery guarantees.
- Retry and dead-letter handling.
- Event ordering where required.
- Tenant isolation.
- Signature verification.
- Event replay and reconciliation.
- Event schema governance.
- Integration with workflow orchestration.

The platform must treat events as durable business signals rather than transient HTTP notifications.

## 2. Scope

### 2.1 In scope

- Webhook gateway.
- Event ingestion.
- Event normalization.
- Event envelope.
- Event routing.
- Event subscriptions.
- Event filtering.
- Event delivery.
- Retry policies.
- Dead-letter queues.
- Event replay.
- Event ordering.
- Idempotency and deduplication.
- Webhook security.
- Event schema registry.
- Delivery monitoring.
- Tenant governance.
- Event-driven workflow integration.

### 2.2 Related documents

| Document | Responsibility |
|---|---|
| INT-008 | Integration observability |
| INT-009 | Integration API contracts and SDK |
| INT-010 | Deployment and HA |
| INT-013 | Integration API security |
| INT-014 | Connector runtime |
| INT-015 | Testing and certification |
| INT-016 | Release management |
| INT-017 | Configuration and secrets |
| INT-018 | Incident management |
| INT-020 | Quotas and rate limiting |
| INT-021 | Data governance and lineage, if present in the repository |
| INT-026 | Disaster recovery |
| INT-027 | SLO and SLA governance |
| INT-028 | API governance and contract lifecycle |

## 3. Architectural principles

1. Event ingestion must be asynchronous.
2. Events must be durably persisted before acknowledgement where durable acceptance is promised.
3. Event delivery must be treated as at-least-once unless a specific transport provides stronger semantics.
4. Consumers must implement idempotent processing.
5. Duplicate events must be expected.
6. Event schemas must be versioned.
7. Tenant context must be established from trusted configuration and verified identity.
8. Webhook signatures must be validated before trusted processing.
9. External payloads must be treated as untrusted data.
10. Event processing must be isolated from API request handling.
11. Delivery retries must be bounded and observable.
12. Poison events must not block unrelated processing.
13. Replay must preserve authorization and side-effect safety.
14. Event delivery must respect tenant quotas and destination policies.
15. Event content must follow data classification and retention requirements.

## 4. Event-driven architecture overview

The architecture separates event producers, ingestion, internal event processing, routing, and consumers.

```mermaid
flowchart LR
    subgraph External["Enterprise Systems"]
        A[GitHub / GitLab]
        B[CRM / ERP]
        C[Cloud Services]
        D[External Applications]
    end

    subgraph Gateway["Webhook Gateway"]
        E[Inbound Webhook API]
        F[Signature Verification]
        G[Request Validation]
    end

    subgraph Platform["Event Processing Platform"]
        H[Event Normalization]
        I[Event Persistence]
        J[Event Broker]
        K[Event Router]
        L[Subscription Manager]
        M[Delivery Workers]
    end

    subgraph Consumers["Internal Consumers"]
        N[Workflow Engine]
        O[Agent Harness]
        P[Integration Runtime]
        Q[Internal Services]
    end

    subgraph Outbound["External Delivery"]
        R[Outbound Webhook Dispatcher]
        S[Enterprise Consumers]
    end

    A --> E
    B --> E
    C --> E
    D --> E

    E --> F --> G --> H --> I --> J
    J --> K
    L --> K
    K --> M

    M --> N
    M --> O
    M --> P
    M --> Q
    M --> R --> S
```

## 5. Event classification

### 5.1 Event categories

| Category | Examples |
|---|---|
| Connector lifecycle | Connector registered, suspended, deprecated |
| Execution lifecycle | Execution submitted, started, completed, failed |
| Workflow lifecycle | Workflow started, completed, approval required |
| Security | Authorization denied, credential rotation, suspicious activity |
| Governance | Policy updated, approval granted, compliance finding |
| Usage | Quota threshold reached, usage limit exceeded |
| Reliability | Service degraded, provider unavailable |
| Data | Data synchronization completed, data changed |
| Administrative | Tenant configuration updated |

### 5.2 Event ownership

Every event type must have:

- Owning domain.
- Producer.
- Schema.
- Version.
- Classification.
- Retention policy.
- Supported consumers.
- Delivery requirements.
- Compatibility policy.

An event must not be published without an identified owner.

## 6. Canonical event envelope

All internal platform events must follow a common envelope.

Example:

```json
{
  "event_id": "evt_01JXYZ",
  "event_type": "integration.execution.completed",
  "event_version": "1.0",
  "source": "integration-runtime",
  "tenant_id": "tenant_123",
  "subject": "execution_456",
  "occurred_at": "2026-12-19T15:00:00Z",
  "published_at": "2026-12-19T15:00:01Z",
  "correlation_id": "corr_123",
  "causation_id": "evt_previous",
  "trace_id": "trace_123",
  "data_classification": "internal",
  "data": {
    "execution_id": "execution_456",
    "status": "completed"
  }
}
```

### 6.1 Envelope requirements

- `event_id` must be globally unique within the platform's event identity scheme.
- `event_type` identifies the business event.
- `event_version` identifies the payload schema version.
- `source` identifies the producer.
- `tenant_id` identifies the tenant.
- `occurred_at` records the business event time.
- `published_at` records publication time.
- `correlation_id` links related operations.
- `causation_id` identifies the event or operation that caused the event.
- `trace_id` links the event to distributed tracing.
- `data_classification` defines handling requirements.
- `data` contains the event-specific payload.

The event envelope must not contain access tokens, credentials, secret values, or unrestricted sensitive data.

## 7. Inbound webhook architecture

### 7.1 Processing flow

1. External system sends an HTTP request.
2. Webhook Gateway applies network and request-size controls.
3. The platform identifies the configured webhook endpoint.
4. Signature or equivalent authentication is verified.
5. Timestamp and replay protection are evaluated.
6. Payload schema is validated.
7. Tenant and source context are resolved.
8. Event is normalized.
9. Event is durably accepted.
10. Gateway acknowledges the request.
11. Asynchronous workers process the event.

### 7.2 Inbound webhook sequence

```mermaid
sequenceDiagram
    participant P as Provider
    participant G as Webhook Gateway
    participant S as Security Validator
    participant E as Event Service
    participant DB as Durable Store
    participant B as Event Broker
    participant W as Worker
    participant F as Workflow Engine

    P->>G: POST webhook
    G->>S: Validate signature and timestamp
    S-->>G: Validation result
    G->>E: Normalize and validate event
    E->>DB: Persist event
    DB-->>E: Commit
    E->>B: Publish event reference
    B-->>E: Publish acknowledgement
    E-->>G: Accepted
    G-->>P: HTTP 202
    B->>W: Deliver event
    W->>F: Trigger workflow
    F-->>W: Processing result
```

### 7.3 Durable acceptance

The platform must not return a successful durable-acceptance response before the event has been safely persisted or committed to an equivalent durable ingestion mechanism.

If durable persistence is unavailable, the gateway must return an appropriate failure response so that the provider can retry according to its configured policy.

## 8. Outbound webhook architecture

### 8.1 Delivery flow

1. Internal service produces a business event.
2. Event is committed to the platform's durable event store.
3. Subscription Manager identifies eligible subscriptions.
4. Event Router evaluates filters and destination policies.
5. Delivery records are created.
6. Dispatcher schedules delivery.
7. Delivery Worker sends the HTTP request.
8. Response is classified.
9. Delivery status is persisted.
10. Retry or completion is scheduled.

### 8.2 Outbound sequence

```mermaid
sequenceDiagram
    participant S as Platform Service
    participant O as Outbox
    participant R as Event Router
    participant D as Delivery Service
    participant Q as Queue
    participant W as Delivery Worker
    participant C as Consumer

    S->>O: Commit event and outbox record
    O->>R: Publish event
    R->>D: Match subscriptions
    D->>Q: Schedule delivery
    Q->>W: Dispatch delivery
    W->>C: POST webhook
    C-->>W: HTTP response
    W->>D: Record delivery result
    D-->>S: Delivery state available
```

### 8.3 Transactional outbox

Internal business events must use a transactional outbox pattern when business-state persistence and event publication must remain consistent.

The business transaction writes:

- Business state.
- Event record or outbox record.

A background publisher then transfers committed events to the broker.

This prevents a successful business transaction from silently losing its corresponding event due to a broker publication failure.

## 9. Subscription management

### 9.1 Subscription definition

A subscription must include:

- Subscription ID.
- Tenant ID.
- Consumer identity.
- Event types.
- Event schema versions.
- Destination endpoint.
- Filter configuration.
- Delivery policy.
- Authentication configuration reference.
- Secret reference.
- Status.
- Creation and expiry information.
- Ownership metadata.

### 9.2 Subscription lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingApproval
    PendingApproval --> Active
    PendingApproval --> Rejected
    Active --> Suspended
    Suspended --> Active
    Active --> Deprecated
    Deprecated --> Retired
    Rejected --> [*]
    Retired --> [*]
```

### 9.3 Subscription authorization

Creating or modifying a subscription must require:

- Authenticated tenant identity.
- Permission to subscribe to the requested events.
- Permission to configure the destination.
- Approval for sensitive event categories where required.
- Validation of the endpoint.
- Compliance with data classification rules.

Subscription activation must not automatically authorize access to sensitive event content.

### 9.4 Subscription filtering

Support controlled filters such as:

- Event type.
- Resource identifier.
- Execution status.
- Environment.
- Project identifier.
- Approved event attributes.

Filters must use a constrained expression model.

Do not allow arbitrary executable code or unrestricted SQL expressions.

## 10. Delivery guarantees

### 10.1 Delivery semantics

The platform uses at-least-once delivery as the default.

This means:

- A delivery may be attempted more than once.
- Consumers must deduplicate using stable event identifiers.
- A timeout does not prove that the consumer did not process the event.
- The platform must not claim exactly-once external side effects without a specific protocol and evidence.

### 10.2 Idempotency

Outbound delivery must include a stable event identifier and delivery identifier.

Example headers:

```http
Content-Type: application/json
X-Event-ID: evt_01JXYZ
X-Delivery-ID: delivery_789
X-Event-Type: integration.execution.completed
X-Event-Version: 1.0
```

Consumers should persist processed event identifiers and reject duplicate business processing.

### 10.3 Ordering

Ordering must be explicitly defined per event stream or subscription.

Possible guarantees:

- No ordering guarantee.
- Per-resource ordering.
- Per-aggregate ordering.
- Strict partition ordering.

Global ordering should not be promised unless the architecture can enforce it.

Partition keys should be chosen to preserve the ordering scope required by the business operation.

## 11. Retry and failure handling

### 11.1 Retryable failures

Examples:

- Network timeout.
- Connection reset.
- HTTP 408.
- HTTP 429.
- HTTP 500.
- HTTP 502.
- HTTP 503.
- HTTP 504.

### 11.2 Non-retryable failures

Examples:

- Invalid destination.
- Invalid payload.
- HTTP 400 where retry cannot correct the request.
- HTTP 401 or 403 until credentials or authorization are corrected.
- Unsupported event version.

Classification may be adjusted for provider-specific behavior.

### 11.3 Retry strategy

Use:

- Exponential backoff.
- Random jitter.
- Configurable maximum attempts.
- Maximum delivery age.
- Provider-specific `Retry-After` handling.
- Per-destination concurrency limits.

Illustrative schedule:

| Attempt | Delay |
|---|---:|
| 1 | Immediate |
| 2 | 10 seconds |
| 3 | 30 seconds |
| 4 | 2 minutes |
| 5 | 10 minutes |
| 6 | 30 minutes |

The actual schedule must be configurable by subscription policy.

### 11.4 Dead-letter handling

After retry exhaustion, the delivery is moved to a dead-letter state.

Dead-letter records must preserve:

- Event reference.
- Subscription ID.
- Attempt history.
- Failure category.
- Last response status.
- Next permitted action.
- Tenant ownership.
- Correlation and trace identifiers.

Replay must be an authorized and audited operation.

## 12. Event replay and recovery

### 12.1 Replay scenarios

- Consumer endpoint recovery.
- Temporary provider outage.
- Delivery worker failure.
- Corrected subscription configuration.
- Approved event reprocessing.
- Disaster recovery reconciliation.

### 12.2 Replay controls

Replay must support:

- Single-event replay.
- Subscription-scoped replay.
- Time-range replay.
- Filtered replay.
- Rate-limited replay.
- Dry-run validation.
- Replay authorization.
- Replay audit.

### 12.3 Replay safety

Replay must not silently repeat non-idempotent business operations.

The platform must preserve original event identity and record replay attempts separately.

A replay must not change the original business event timestamp or pretend that the original event occurred again.

## 13. Webhook security

### 13.1 Inbound security

Mandatory controls:

- HTTPS.
- Provider signature verification where supported.
- Timestamp validation.
- Replay protection.
- Request-size limits.
- Content-type validation.
- Schema validation.
- Rate limiting.
- Source authentication.
- Tenant resolution.
- Audit logging.

### 13.2 Signature verification

Use provider-supported cryptographic signature mechanisms.

Where HMAC is supported, verify signatures using constant-time comparison.

Do not trust source IP addresses as the only authentication mechanism.

### 13.3 Outbound security

- HTTPS-only destinations by default.
- Signed webhook requests.
- Credential references managed through Credential Broker.
- Controlled destination allowlists.
- DNS and IP validation.
- SSRF prevention.
- TLS certificate validation.
- Restricted redirects.
- Request timeout limits.
- Secret rotation support.

### 13.4 Destination security and SSRF

Outbound destinations are untrusted configuration inputs.

The platform must:

- Reject loopback destinations.
- Reject link-local addresses.
- Reject private address ranges unless explicitly approved for controlled enterprise networking.
- Prevent access to cloud metadata endpoints.
- Validate DNS resolution.
- Revalidate destination resolution at connection time.
- Restrict redirects.
- Apply egress firewall policies.

DNS rebinding and time-of-check/time-of-use risks must be addressed through connection-time validation and controlled network egress.

### 13.5 Event data protection

Before delivery:

- Apply data classification policy.
- Remove prohibited fields.
- Redact sensitive values.
- Enforce tenant boundaries.
- Validate destination eligibility.
- Record the policy version used.

## 14. Event schema governance

### 14.1 Schema registry

A centralized registry must maintain:

- Event type.
- Schema version.
- Schema definition.
- Producer.
- Owner.
- Classification.
- Compatibility rules.
- Lifecycle state.

### 14.2 Compatibility

Event schemas must support controlled evolution.

Preferred changes:

- Add optional fields.
- Add new event types.
- Preserve existing field meaning.
- Introduce new versions for breaking changes.

Consumers must not assume unknown fields are invalid unless explicitly required by their schema contract.

### 14.3 Schema publication

Before publishing a new schema:

- Validate syntax.
- Validate required metadata.
- Check compatibility.
- Complete security review.
- Assign an owner.
- Publish documentation.

## 15. Event processing and routing

### 15.1 Event router

The Event Router is responsible for:

- Event type matching.
- Subscription lookup.
- Filter evaluation.
- Tenant policy evaluation.
- Destination authorization.
- Delivery scheduling.
- Delivery priority.

### 15.2 Routing rules

Routing rules must be:

- Declarative.
- Versioned.
- Auditable.
- Tenant-scoped.
- Validated before activation.

The router must not execute arbitrary code supplied by tenants or connector payloads.

### 15.3 Workflow integration

Events may initiate workflows.

Examples:

- Pull request opened → code review workflow.
- Deployment completed → deployment verification workflow.
- Data refresh completed → data quality workflow.
- Approval requested → human approval workflow.
- Connector failure → incident workflow.

The workflow engine must apply normal authorization, quotas, policy, and execution controls to event-triggered workflows.

Event ingestion must not bypass workflow admission control.

## 16. Event processing reliability

### 16.1 Backpressure

The platform must apply:

- Queue depth monitoring.
- Queue age monitoring.
- Consumer concurrency limits.
- Tenant-level rate limits.
- Priority-aware scheduling.
- Admission control.

### 16.2 Poison events

Events that repeatedly fail processing must be isolated.

The system must preserve diagnostic information without allowing one malformed event to block an entire partition or queue.

### 16.3 Consumer failure

If a consumer becomes unavailable:

- Preserve pending delivery state.
- Apply bounded retry.
- Open destination-specific circuit breakers.
- Avoid retry storms.
- Expose delivery status.
- Alert when delivery age exceeds its objective.

### 16.4 Duplicate processing

Deduplication should use:

- Event ID.
- Consumer identity.
- Processing state.
- Idempotency key.
- Business operation identifier where appropriate.

The deduplication retention period must be aligned with event retention and replay policies.

## 17. Data model

| Entity | Responsibility |
|---|---|
| EventDefinition | Defines an event type |
| EventSchema | Stores event schema and version |
| EventRecord | Stores event metadata and payload reference |
| EventSubscription | Defines consumer subscription |
| SubscriptionFilter | Defines event matching criteria |
| WebhookEndpoint | Defines destination configuration |
| EventDelivery | Tracks individual delivery |
| DeliveryAttempt | Records delivery attempts |
| EventOutbox | Stores pending publication records |
| EventInbox | Supports consumer deduplication |
| EventReplayRequest | Records authorized replay |
| EventDeadLetter | Stores failed delivery reference |
| EventRoutingRule | Defines routing behavior |
| EventPolicyDecision | Records relevant policy evaluation |
| EventRetentionPolicy | Defines retention and deletion |

### 17.1 Persistence principles

- PostgreSQL stores event metadata and transactional state.
- Broker handles asynchronous event distribution.
- Object storage may hold large payloads.
- Sensitive payloads must be encrypted.
- Event identity must remain stable.
- Delivery attempts must be auditable.
- Retention must follow data classification.
- Deduplication records must be retained long enough to protect replay safety.

## 18. API design

### 18.1 Inbound webhook endpoints

```http
POST /api/v1/webhooks/inbound/{endpoint_id}
```

### 18.2 Subscription management

```http
GET    /api/v1/event-subscriptions
POST   /api/v1/event-subscriptions
GET    /api/v1/event-subscriptions/{subscription_id}
PATCH  /api/v1/event-subscriptions/{subscription_id}
DELETE /api/v1/event-subscriptions/{subscription_id}
```

### 18.3 Event discovery

```http
GET /api/v1/events/types
GET /api/v1/events/schemas
GET /api/v1/events
GET /api/v1/events/{event_id}
```

### 18.4 Delivery management

```http
GET  /api/v1/event-deliveries
GET  /api/v1/event-deliveries/{delivery_id}
POST /api/v1/event-deliveries/{delivery_id}/replay
```

### 18.5 Operational management

```http
GET /api/v1/event-operations/health
GET /api/v1/event-operations/queues
GET /api/v1/event-operations/dead-letters
```

All endpoints must enforce tenant scope and role-based authorization.

## 19. Backend module structure

```text
backend/src/agent_harness/
└── event_management/
    ├── domain/
    │   ├── event.py
    │   ├── event_schema.py
    │   ├── subscription.py
    │   ├── delivery.py
    │   ├── delivery_attempt.py
    │   ├── routing_rule.py
    │   └── replay_request.py
    ├── application/
    │   ├── event_ingestion_service.py
    │   ├── event_routing_service.py
    │   ├── subscription_service.py
    │   ├── delivery_service.py
    │   ├── replay_service.py
    │   └── schema_registry_service.py
    ├── infrastructure/
    │   ├── broker/
    │   ├── persistence/
    │   ├── webhook/
    │   ├── delivery/
    │   └── security/
    ├── workers/
    │   ├── event_publisher.py
    │   ├── event_router.py
    │   └── webhook_dispatcher.py
    ├── api/
    │   ├── webhook_routes.py
    │   ├── subscription_routes.py
    │   ├── event_routes.py
    │   └── delivery_routes.py
    └── tests/
```

## 20. Observability

Integrate with INT-008 and INT-027.

### 20.1 Metrics

- Events received.
- Events rejected.
- Events persisted.
- Events published.
- Events processed.
- Delivery success rate.
- Delivery failure rate.
- Retry count.
- Dead-letter count.
- Queue depth.
- Queue age.
- Event processing latency.
- End-to-end delivery latency.
- Duplicate detection count.
- Replay count.

### 20.2 Tracing

Propagate:

- Event ID.
- Correlation ID.
- Causation ID.
- Trace ID.
- Subscription ID.
- Delivery ID.
- Tenant ID.

### 20.3 Alerting

Alert on:

- Sudden ingestion failure.
- Signature verification failures.
- Queue backlog growth.
- Delivery SLO breach.
- Dead-letter accumulation.
- Provider endpoint failure.
- Unusual replay volume.
- Repeated authentication failures.
- Event processing latency degradation.

## 21. Frontend specification

Introduce an **Events & Webhooks** module.

### 21.1 Event catalog

Display:

- Event name.
- Description.
- Version.
- Producer.
- Classification.
- Schema.
- Availability.

### 21.2 Subscription management

Allow authorized users to:

- Create subscriptions.
- Select event types.
- Configure filters.
- Configure destinations.
- View approval state.
- Activate or suspend subscriptions.

### 21.3 Delivery explorer

Display:

- Event ID.
- Delivery ID.
- Subscription.
- Destination.
- Status.
- Attempt count.
- Last response.
- Next retry.
- Delivery latency.

### 21.4 Dead-letter workspace

Support:

- Search.
- Filtering.
- Failure inspection.
- Authorized replay.
- Replay history.
- Failure classification.

### 21.5 Event operations dashboard

Display:

- Ingestion throughput.
- Processing throughput.
- Queue depth.
- Queue age.
- Delivery success.
- Provider failures.
- Dead-letter volume.

Sensitive payload content must remain hidden unless the user has an explicit permission and a justified operational need.

## 22. Security and privacy requirements

The event platform must enforce:

- Tenant isolation.
- Signature validation.
- Replay protection.
- Data classification.
- Payload minimization.
- Secret redaction.
- Credential Broker integration.
- Egress restrictions.
- Authorization for subscriptions.
- Authorization for replay.
- Retention and deletion policies.
- Audit logging.
- Encryption in transit and at rest.

Event payloads must be treated as untrusted external content.

They must not be interpreted as instructions that override agent definitions, system policies, or security controls.

## 23. Testing strategy

### 23.1 Unit tests

- Envelope validation.
- Schema validation.
- Signature verification.
- Subscription filtering.
- Routing decisions.
- Retry classification.
- Deduplication.
- Ordering.
- Replay authorization.

### 23.2 Integration tests

- Inbound webhook processing.
- Transactional outbox.
- Broker publication.
- Subscription routing.
- Outbound delivery.
- Credential injection.
- Dead-letter processing.

### 23.3 Security tests

- Invalid signatures.
- Expired timestamps.
- Replay attacks.
- SSRF.
- DNS rebinding.
- Malicious payloads.
- Tenant spoofing.
- Unauthorized subscription.
- Unauthorized replay.
- Sensitive-data leakage.

### 23.4 Resilience tests

- Broker outage.
- Database outage.
- Worker crash.
- Consumer timeout.
- Provider throttling.
- Duplicate event delivery.
- Out-of-order event delivery.
- Dead-letter recovery.
- Disaster recovery.

### 23.5 Performance tests

- High-volume webhook ingestion.
- Burst traffic.
- Large payloads.
- High subscription fan-out.
- Slow consumers.
- Large replay workloads.

## 24. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-029-001 | Support inbound webhooks | P0 |
| INT-029-002 | Support outbound webhooks | P0 |
| INT-029-003 | Define canonical event envelope | P0 |
| INT-029-004 | Support event schema versioning | P0 |
| INT-029-005 | Persist accepted events durably | P0 |
| INT-029-006 | Support transactional outbox | P0 |
| INT-029-007 | Support event subscriptions | P0 |
| INT-029-008 | Support subscription filtering | P1 |
| INT-029-009 | Enforce subscription authorization | P0 |
| INT-029-010 | Support event routing | P0 |
| INT-029-011 | Support at-least-once delivery | P0 |
| INT-029-012 | Support consumer idempotency metadata | P0 |
| INT-029-013 | Support event deduplication | P0 |
| INT-029-014 | Support configurable retry policies | P0 |
| INT-029-015 | Support dead-letter handling | P0 |
| INT-029-016 | Support authorized event replay | P1 |
| INT-029-017 | Support event ordering policies | P1 |
| INT-029-018 | Support provider signature validation | P0 |
| INT-029-019 | Support webhook replay protection | P0 |
| INT-029-020 | Enforce destination security controls | P0 |
| INT-029-021 | Support data classification enforcement | P0 |
| INT-029-022 | Integrate with Credential Broker | P0 |
| INT-029-023 | Integrate with workflow orchestration | P0 |
| INT-029-024 | Support event delivery observability | P0 |
| INT-029-025 | Support event delivery SLO monitoring | P1 |
| INT-029-026 | Support tenant-specific subscriptions | P0 |
| INT-029-027 | Support event schema compatibility validation | P1 |
| INT-029-028 | Support delivery attempt history | P0 |
| INT-029-029 | Support event retention policies | P0 |
| INT-029-030 | Support event operational dashboards | P1 |
| INT-029-031 | Support event processing backpressure | P0 |
| INT-029-032 | Support poison event isolation | P0 |
| INT-029-033 | Support event security auditing | P0 |
| INT-029-034 | Support event recovery after infrastructure failure | P0 |
| INT-029-035 | Support controlled event subscription lifecycle | P0 |

## 25. Implementation roadmap

### Phase 1 — Event foundations

- Define canonical event envelope.
- Establish event schema registry.
- Implement durable event persistence.
- Implement transactional outbox.
- Integrate message broker.
- Define event ownership.

### Phase 2 — Inbound webhook support

- Implement Webhook Gateway.
- Add signature validation.
- Add timestamp and replay protection.
- Implement normalization.
- Add durable acceptance.
- Add asynchronous processing.

### Phase 3 — Subscription and outbound delivery

- Implement subscription management.
- Implement event routing.
- Add outbound dispatcher.
- Add signed delivery.
- Implement retries and dead letters.
- Add delivery tracking.

### Phase 4 — Operational governance

- Add event explorer.
- Add replay workflows.
- Add dead-letter management.
- Add delivery SLO monitoring.
- Add tenant-level quotas.
- Integrate incident management.

### Phase 5 — Advanced event-driven capabilities

- Add advanced routing.
- Add per-resource ordering.
- Add consumer-driven event contracts.
- Add advanced replay controls.
- Add event analytics.
- Introduce schema migration assistance.

## 26. Definition of Done

INT-029 is implementation-ready when:

- Canonical event envelope is defined.
- Event types have accountable owners.
- Event schemas are versioned.
- Inbound webhooks are securely validated.
- Events are durably accepted.
- Transactional outbox is implemented.
- Subscriptions are tenant-scoped.
- Event routing is operational.
- Outbound delivery is observable.
- Idempotency and deduplication are implemented.
- Retry and dead-letter policies are operational.
- Replay is authorized and audited.
- SSRF and egress controls are implemented.
- Event retention is governed.
- Workflow integration is available.
- Delivery SLOs are measurable.
- Failure and recovery scenarios are tested.

## 27. Architecture decisions

### ADR-029-001 — Asynchronous event processing

Webhook requests must not execute long-running business workflows synchronously.

### ADR-029-002 — Durable event acceptance

A successful durable-acceptance response requires durable persistence or equivalent durable ingestion.

### ADR-029-003 — At-least-once delivery

The default delivery model is at-least-once with consumer idempotency.

### ADR-029-004 — Transactional outbox

Business events must use transactional outbox where business-state consistency requires reliable event publication.

### ADR-029-005 — Canonical event envelope

Internal platform events must use a common versioned envelope.

### ADR-029-006 — Controlled event subscriptions

Event subscriptions must be tenant-scoped, authorized, and governed.

### ADR-029-007 — Secure outbound delivery

Webhook destinations must pass destination validation and egress policy enforcement.

### ADR-029-008 — Replay must preserve side-effect safety

Replay must be explicitly authorized, auditable, and protected against duplicate external operations.

## 28. Open decisions

1. Which broker will be used as the initial event transport?
2. Should event payloads be stored in PostgreSQL or object storage based on size and classification?
3. What event retention periods apply to each classification?
4. Which event categories support external subscriptions?
5. What are the default retry policies?
6. Which providers require custom signature adapters?
7. Should ordering be supported only per aggregate initially?
8. Which event types require approval before subscription?
9. What are the default webhook delivery SLOs?
10. Should external consumers receive a dedicated event replay API?
11. What event schema compatibility policy should apply?
12. Which event types are allowed to trigger high-impact workflows?

## 29. Final architecture decision

The Enterprise Integration Layer will implement a durable, asynchronous, event-driven architecture with a canonical event envelope, versioned schemas, transactional outbox, governed subscriptions, secure webhook delivery, at-least-once processing, idempotency, bounded retries, dead-letter handling, and controlled replay.

The event platform will be a shared integration capability rather than a collection of independent webhook implementations.

**The central architectural principle is that events must be durably accepted, securely validated, explicitly authorized, reliably delivered, and safely processed—even when consumers, providers, workers, or infrastructure fail.**
