# Event-Driven Architecture & Messaging Standards

**Document ID:** DOC-40  
**Status:** Proposed  
**Category:** Architecture  
**Version:** 1.0

---

## 1. Purpose

This document defines the event-driven architecture and messaging standards for the Agent Harness platform.

The platform executes asynchronous, potentially long-running agent workflows. Components must communicate reliably without introducing tight runtime dependencies.

The messaging architecture must support:

- Asynchronous agent and workflow execution.
- Distributed worker processing.
- Reliable communication between platform services.
- Workflow state transitions and recovery.
- Enterprise integration events.
- Human approval notifications.
- Usage metering and cost attribution.
- Evaluation and governance events.
- Horizontal scalability and backpressure.
- Traceability and auditability.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Asynchronous by default | Long-running work must not block API requests. |
| Loose coupling | Producers must not depend on consumer implementations. |
| At-least-once delivery | Consumers must tolerate duplicate messages. |
| Idempotent processing | Reprocessing must not create unintended side effects. |
| Durable processing | Critical work must survive worker and service failures. |
| Explicit ownership | Each event has an authoritative producing domain. |
| Versioned contracts | Event schemas evolve without breaking consumers. |
| Tenant isolation | Messages must preserve and validate tenant context. |
| Observable execution | Messages carry trace and correlation identifiers. |
| Controlled replay | Reprocessing must respect side-effect and authorization constraints. |

## 3. Messaging Concepts

The platform distinguishes four communication types.

### 3.1 Commands

A command requests that a component perform an operation.

Examples:

- `StartWorkflow`
- `ExecuteAgent`
- `CancelExecution`
- `ExecuteTool`
- `RequestHumanApproval`

Commands express intent and should have one logical handler.

### 3.2 Events

An event records something that has already happened.

Examples:

- `ExecutionStarted`
- `AgentCompleted`
- `ToolExecutionFailed`
- `ApprovalGranted`
- `WorkflowCompleted`

Events may have multiple independent consumers.

### 3.3 Queries

A query requests information and does not change system state.

Examples:

- Get execution status.
- Retrieve workflow history.
- Retrieve agent configuration.

Queries should normally use synchronous APIs or read models rather than the messaging broker.

### 3.4 Notifications

Notifications communicate information to users or external systems.

Examples:

- Approval required.
- Execution failed.
- Budget threshold exceeded.

Notifications may be generated from domain events.

## 4. High-Level Architecture

```mermaid
flowchart TB
    UI["React Frontend"]
    API["FastAPI Control Plane"]
    OUTBOX["Transactional Outbox"]
    BROKER["Message Broker"]

    subgraph WORKERS["Execution Data Plane"]
        WW["Workflow Workers"]
        AW["Agent Workers"]
        IW["Integration Workers"]
        EW["Evaluation Workers"]
    end

    subgraph SERVICES["Platform Services"]
        POLICY["Policy Service"]
        FINOPS["Usage & FinOps"]
        OBS["Observability"]
        AUDIT["Audit Service"]
        NOTIFY["Notification Service"]
    end

    DB[("PostgreSQL")]
    REDIS[("Redis")]
    OBJECT[("Object Storage")]
    EXT["Enterprise Systems"]
    LLM["LLM Gateway"]

    UI --> API
    API --> DB
    API --> OUTBOX
    OUTBOX --> BROKER

    BROKER --> WW
    BROKER --> AW
    BROKER --> IW
    BROKER --> EW

    WW --> DB
    WW --> REDIS
    WW --> OBJECT
    WW --> AW
    AW --> POLICY
    AW --> LLM
    AW --> IW
    IW --> EXT

    BROKER --> FINOPS
    BROKER --> AUDIT
    BROKER --> OBS
    BROKER --> NOTIFY

    WW --> OUTBOX
    AW --> OUTBOX
    IW --> OUTBOX
    EW --> OUTBOX
```

The broker transports commands and events. PostgreSQL remains the authoritative store for platform metadata and durable domain state. Object storage holds large artifacts.

Redis may support caching and transient coordination but must not be the only persistence mechanism for critical workflow state.

## 5. Broker Responsibilities

The message broker provides:

- Message transport.
- Queue and subscription management.
- Consumer distribution.
- Delivery acknowledgement.
- Retry and dead-letter routing.
- Routing and filtering.
- Backpressure support.
- Durable message retention according to broker capabilities.

The broker is not:

- The authoritative workflow database.
- The system of record for business entities.
- A replacement for the audit repository.
- A replacement for transactional database operations.
- An authorization engine.

### 5.1 Broker selection

The following options remain under evaluation:

| Option | Advantages | Considerations |
|---|---|---|
| RabbitMQ | Mature queues, routing, acknowledgements and dead-letter support | Requires broker operations and availability management |
| Managed cloud broker | Managed infrastructure, cloud integration and operational simplicity | Vendor dependency, pricing and service-specific semantics |
| Kafka-compatible platform | High-throughput event streams and replay capabilities | More operational complexity for ordinary task queues |

**Initial recommendation:** Evaluate RabbitMQ against the managed messaging service available in the target deployment environment. Do not introduce Kafka solely because the platform is event-driven.

Record the final choice in an ADR.

## 6. Event Contract

Every published event must follow a common envelope.

### 6.1 Standard event envelope

```json
{
  "event_id": "evt_01JXYZ",
  "event_type": "agent.execution.completed",
  "schema_version": "1.0",
  "occurred_at": "2026-12-19T12:00:00Z",
  "published_at": "2026-12-19T12:00:01Z",
  "producer": "agent-runtime",
  "tenant_id": "tenant-123",
  "aggregate_type": "execution",
  "aggregate_id": "exec-123",
  "execution_id": "exec-123",
  "workflow_id": "workflow-456",
  "correlation_id": "corr-123",
  "causation_id": "cmd-789",
  "traceparent": "00-...",
  "classification": "internal",
  "payload": {
    "agent_id": "code-reviewer",
    "status": "completed"
  }
}
```

### 6.2 Field definitions

| Field | Purpose |
|---|---|
| `event_id` | Globally unique event identifier |
| `event_type` | Stable event name |
| `schema_version` | Contract version |
| `occurred_at` | Time the domain event occurred |
| `published_at` | Time the event was published |
| `producer` | Producing service |
| `tenant_id` | Tenant context |
| `aggregate_type` | Domain entity type |
| `aggregate_id` | Entity identifier |
| `execution_id` | Related execution |
| `workflow_id` | Related workflow |
| `correlation_id` | End-to-end correlation |
| `causation_id` | Command or event that caused this event |
| `traceparent` | Distributed tracing context |
| `classification` | Data classification |
| `payload` | Domain-specific event data |

Fields that do not apply to a particular event may be omitted where the contract permits.

### 6.3 Event naming

Use domain-oriented, past-tense names.

Examples:

- `execution.created`
- `execution.started`
- `execution.completed`
- `execution.failed`
- `workflow.transitioned`
- `agent.invocation.started`
- `agent.invocation.completed`
- `tool.execution.started`
- `tool.execution.failed`
- `approval.requested`
- `approval.granted`
- `approval.rejected`
- `usage.recorded`
- `evaluation.completed`
- `budget.threshold.exceeded`

Do not use ambiguous names such as `update`, `process`, or `message`.

## 7. Event Domains and Ownership

| Domain | Example events | Owner |
|---|---|---|
| Execution | ExecutionStarted, ExecutionFailed | Execution Service |
| Agent | AgentInvoked, AgentCompleted | Agent Runtime |
| Workflow | WorkflowTransitioned, WorkflowCompleted | Workflow Engine |
| Tool | ToolCallStarted, ToolCallFailed | Tool Execution Gateway |
| Approval | ApprovalRequested, ApprovalGranted | Approval Service |
| Integration | ConnectorOperationCompleted | Integration Layer |
| Audit | SecurityActionRecorded | Audit Service |
| FinOps | UsageRecorded, BudgetExceeded | Cost Management |
| Evaluation | EvaluationCompleted, RegressionDetected | Evaluation Service |
| Governance | PolicyViolationDetected | Governance Service |

Each domain owns its event definitions and publishing responsibilities.

Consumers must not modify another domain's internal state directly. They should use the owning domain's API or command contract.

## 8. Queue and Topic Organization

Organize messaging around bounded contexts and operational responsibilities.

Illustrative topology:

```text
agent-harness
│
├── commands
│   ├── workflow.start
│   ├── workflow.cancel
│   ├── agent.execute
│   └── tool.execute
│
├── execution
│   ├── execution.events
│   ├── agent.events
│   └── workflow.events
│
├── integrations
│   ├── integration.commands
│   └── integration.events
│
├── governance
│   ├── approval.events
│   ├── policy.events
│   └── audit.events
│
├── finops
│   └── usage.events
│
└── evaluation
    ├── evaluation.commands
    └── evaluation.events
```

This is a logical organization, not a mandatory one-to-one mapping to physical queues or topics.

Physical topology must be selected based on broker capabilities, tenant isolation, throughput, retention and operational requirements.

## 9. Reliable Message Publishing

### 9.1 The dual-write problem

The following implementation is unsafe:

1. Save execution state in PostgreSQL.
2. Publish an event to the broker.
3. Assume both operations succeeded.

If the database transaction succeeds but publishing fails, the platform has inconsistent state.

### 9.2 Transactional outbox pattern

The platform must use a transactional outbox for critical database-backed state changes.

The application performs two writes in one database transaction:

- Update domain state.
- Insert an outbox record.

A separate publisher reads the outbox and sends messages to the broker.

```mermaid
sequenceDiagram
    participant API
    participant DB as PostgreSQL
    participant O as Outbox Publisher
    participant B as Broker
    participant C as Consumer

    API->>DB: Begin transaction
    API->>DB: Update execution state
    API->>DB: Insert outbox event
    API->>DB: Commit transaction

    O->>DB: Read pending events
    O->>B: Publish event
    B-->>O: Confirm publication
    O->>DB: Mark event published

    B->>C: Deliver event
    C->>C: Process idempotently
    C-->>B: Acknowledge
```

The publisher must tolerate a crash after publishing but before marking the outbox record as published. This can produce a duplicate message, which consumers must handle.

### 9.3 Outbox record

Suggested fields:

- `id`
- `event_id`
- `event_type`
- `schema_version`
- `aggregate_id`
- `tenant_id`
- `payload`
- `created_at`
- `published_at`
- `attempt_count`
- `last_error`

The outbox must be monitored and cleaned up according to retention policies.

## 10. Reliable Message Consumption

### 10.1 At-least-once delivery

The initial delivery guarantee is at-least-once.

This means a consumer may receive the same message more than once.

Consumers must not assume that each event is delivered exactly once.

### 10.2 Idempotent consumers

A consumer must detect previously processed messages.

Suggested inbox table:

```text
processed_messages
├── consumer_name
├── event_id
├── processed_at
└── processing_status
```

Use a unique constraint on:

`(consumer_name, event_id)`

Processing and recording the inbox entry should be transactionally coordinated when both operations use the same database.

For external side effects, use the target system's idempotency mechanism when available. Otherwise, use a durable operation record and reconciliation process.

### 10.3 Acknowledgement

A message must only be acknowledged after the required durable processing succeeds.

Do not acknowledge a message before:

- Validating the contract.
- Validating tenant and authorization context.
- Persisting required state.
- Completing or safely recording the operation.

For long-running work, acknowledge the dispatch message after the worker has durably accepted responsibility and created recoverable execution state. The actual execution then follows its own lifecycle and checkpointing model.

## 11. Retry and Dead-Letter Handling

Not every failure should trigger a retry.

### 11.1 Failure classification

| Failure | Strategy |
|---|---|
| Temporary network failure | Retry |
| Provider rate limit | Retry with backoff |
| Temporary database outage | Retry |
| Invalid message schema | Dead-letter |
| Unauthorized operation | Reject and audit |
| Missing required resource | Usually reject or wait for an explicit recovery condition |
| Permanent business validation failure | Reject |
| Unknown processing failure | Bounded retry, then dead-letter |

### 11.2 Retry policy

Use:

- Exponential backoff.
- Random jitter.
- Maximum attempt count.
- Maximum message age.
- Failure classification.
- Explicit retryable and non-retryable errors.

Example:

```text
Attempt 1: immediate
Attempt 2: 2 seconds
Attempt 3: 5 seconds
Attempt 4: 15 seconds
Attempt 5: 30 seconds
Then: Dead-letter queue
```

These values are illustrative and must be configured per message category.

### 11.3 Dead-letter queue

Messages that cannot be processed after the retry policy must be routed to a dead-letter queue.

The platform must provide:

- Dead-letter reason.
- Original message ID.
- Original routing information.
- Failure count.
- Last error.
- First and last failure timestamps.
- Tenant and correlation context.
- Controlled inspection and replay.

Replay must require appropriate authorization and must preserve the original event identity or explicitly create a new replay operation with a reference to the original event.

Do not blindly replay messages that may trigger non-idempotent external side effects.

## 12. Ordering and Concurrency

Global message ordering is not required.

Where ordering matters, define it explicitly.

Examples:

- Workflow state transitions.
- Execution lifecycle events.
- Approval decisions.
- Changes to a specific agent configuration.

Use a routing or partition key based on the relevant aggregate identifier, such as `workflow_id` or `execution_id`, where supported by the broker.

Consumers must still validate expected state transitions because message delivery and processing can be delayed or duplicated.

Use optimistic concurrency, version numbers, or fencing tokens to prevent stale workers from overwriting newer state.

## 13. Event Schema Evolution

Event contracts must be versioned.

### 13.1 Compatibility rules

Prefer additive changes:

- Add optional fields.
- Preserve existing field meanings.
- Avoid renaming required fields.
- Avoid changing data types.
- Do not remove fields while supported consumers still depend on them.

Breaking changes require a new schema version and a controlled migration plan.

### 13.2 Contract governance

Each event must have:

- An owner.
- A documented purpose.
- A schema.
- A version.
- Classification.
- Retention expectations.
- Consumer expectations.
- Compatibility rules.

A schema registry may be introduced if the number of event contracts and consumers justifies it.

## 14. Workflow Execution and Messaging

Messaging must support durable workflow execution.

A workflow worker should:

1. Receive a workflow command.
2. Validate the command and execution context.
3. Load the durable workflow state.
4. Acquire execution ownership or a lease.
5. Resume from a valid checkpoint.
6. Execute the next workflow activity.
7. Persist state transitions and checkpoints.
8. Publish resulting events through the outbox.
9. Release or renew execution ownership.

### 14.1 Worker failure

If a worker crashes:

- Its lease must expire or be safely revoked.
- Another worker may recover the execution.
- The workflow must resume from a durable checkpoint.
- Already completed side effects must be reconciled.
- Stale workers must be prevented from committing state.

The workflow engine remains responsible for orchestration semantics. The broker only transports commands and events.

### 14.2 Cancellation

Cancellation is a command, not merely a notification.

The execution service must persist the cancellation request and propagate it to the active workflow and agent runtime.

Workers must check cancellation at defined execution boundaries, including before sensitive tool operations.

Cancellation cannot guarantee that an already completed external operation is reversed.

## 15. Audit Events

Audit events are security and compliance evidence.

They must not be treated as ordinary best-effort telemetry.

For sensitive operations, the platform may require durable audit persistence before allowing the operation to proceed.

Examples:

- Privileged tool execution.
- Authorization decisions.
- Approval decisions.
- Permission changes.
- Secret access.
- Data export.
- Administrative actions.

Audit events must include actor identity, tenant, action, resource, decision, timestamp, correlation context and outcome.

Audit storage must have separate access controls, retention and integrity protections.

A broker event alone does not prove that an audit record was durably stored.

## 16. Integration Events and Webhooks

Enterprise integration operations must use the Integration Layer.

The layer may publish events for:

- Connector operation started.
- Connector operation completed.
- Connector operation failed.
- External webhook received.
- External resource changed.

Webhook handling must include:

- Signature verification.
- Timestamp validation.
- Replay protection.
- Deduplication.
- Schema validation.
- Tenant mapping.
- Rate limiting.
- Asynchronous processing.

Never trust a webhook payload's tenant identifier without validating it against the authenticated integration configuration.

## 17. Frontend Event Delivery

The React frontend must not connect directly to the internal broker.

The frontend receives execution updates through the platform API.

Initial recommendation: Server-Sent Events (SSE).

```mermaid
sequenceDiagram
    participant UI as React UI
    participant API as FastAPI
    participant DB as PostgreSQL
    participant B as Broker
    participant W as Worker

    UI->>API: POST /executions
    API->>DB: Persist execution and outbox
    API-->>UI: 202 Accepted + execution_id

    B->>W: Deliver execution command
    W->>DB: Persist state transition

    UI->>API: GET /executions/{id}/events
    API->>DB: Load event history
    API-->>UI: SSE event stream

    W->>B: Publish execution event
    API-->>UI: Stream execution update
```

Frontend requirements:

- Reconnection support.
- `Last-Event-ID` support.
- Durable event history.
- Tenant-scoped authorization.
- Event filtering.
- No exposure of internal credentials or unrestricted tool payloads.
- Graceful handling of disconnected clients.

SSE is a delivery mechanism for the UI, not the authoritative execution event store.

## 18. Backpressure and Resource Protection

The platform must prevent message accumulation from overwhelming workers or downstream services.

Controls include:

- Maximum queue depth.
- Consumer concurrency limits.
- Per-tenant quotas.
- Per-connector rate limits.
- Per-provider request limits.
- Bounded execution pools.
- Admission control.
- Queue age thresholds.
- Priority queues where justified.
- Graceful degradation.

When capacity is exhausted, the platform should reject or defer new work rather than accepting unlimited work that cannot be processed.

## 19. Security Requirements

Messaging infrastructure is part of the platform's trusted execution boundary.

Mandatory controls:

1. Authenticate publishers and consumers using service identities.
2. Apply least-privilege broker permissions.
3. Encrypt messages in transit.
4. Encrypt persistent broker storage where supported.
5. Validate event schemas before processing.
6. Validate tenant context against trusted service identity and execution state.
7. Reject malformed or unauthorized messages.
8. Prevent cross-tenant queue access.
9. Avoid secrets and unnecessary sensitive data in event payloads.
10. Apply retention and deletion policies.
11. Audit administrative broker operations.
12. Restrict dead-letter inspection and replay.
13. Protect against message flooding and replay attacks.

A message containing `tenant_id` is not automatically trustworthy. The consumer must establish that the publisher and message context are authorized.

## 20. Observability

Every message-processing operation should expose:

- Event ID.
- Message type.
- Producer.
- Consumer.
- Tenant ID.
- Execution and workflow IDs where applicable.
- Correlation ID.
- Trace ID.
- Queue or topic.
- Processing duration.
- Retry count.
- Processing status.
- Dead-letter status.

### 20.1 Metrics

| Metric | Purpose |
|---|---|
| Queue depth | Detect message accumulation |
| Oldest message age | Detect processing delays |
| Publish rate | Understand message production |
| Consumption rate | Understand processing capacity |
| Processing latency | Measure consumer performance |
| Retry count | Detect transient failures |
| Dead-letter count | Detect persistent failures |
| Outbox backlog | Detect publishing problems |
| Consumer error rate | Detect processing instability |
| Duplicate event rate | Monitor delivery behavior |

Do not include raw prompts, credentials, access tokens or sensitive payloads in ordinary logs or metric labels.

## 21. Backend Module Structure

Suggested structure:

```text
backend/src/agent_harness/
├── messaging/
│   ├── domain/
│   │   ├── event.py
│   │   ├── command.py
│   │   └── message_envelope.py
│   ├── contracts/
│   │   ├── schemas/
│   │   └── registry.py
│   ├── publishing/
│   │   ├── publisher.py
│   │   └── outbox_publisher.py
│   ├── consuming/
│   │   ├── consumer.py
│   │   ├── inbox.py
│   │   └── dispatcher.py
│   ├── reliability/
│   │   ├── retry_policy.py
│   │   ├── dead_letter.py
│   │   └── idempotency.py
│   ├── broker/
│   │   ├── interface.py
│   │   └── adapters/
│   └── observability/
│       └── messaging_instrumentation.py
│
├── executions/
├── workflows/
├── integrations/
├── audit/
└── cost_management/
```

The broker adapter must implement a framework-independent interface.

Domain services must not depend directly on a specific broker SDK.

## 22. Testing Strategy

### Unit tests

- Event serialization and validation.
- Schema compatibility.
- Retry classification.
- Idempotency logic.
- Event routing.
- Tenant validation.

### Integration tests

- Broker publishing and consumption.
- Outbox publishing.
- Inbox deduplication.
- Dead-letter routing.
- Retry behavior.
- Consumer recovery.
- Event ordering where required.

### Failure-injection tests

- Broker unavailable.
- Database unavailable.
- Publisher crash after broker confirmation.
- Consumer crash before acknowledgement.
- Duplicate delivery.
- Delayed delivery.
- Worker termination during execution.
- Expired execution lease.
- Invalid tenant context.
- Poison messages.

### End-to-end tests

- Execution creation through completion.
- Workflow cancellation.
- Approval lifecycle.
- Integration operation failure and recovery.
- FinOps event collection.
- Frontend SSE reconnection.

## 23. Operational Requirements

The operations team must have:

- Broker health dashboards.
- Queue depth and age alerts.
- Outbox backlog alerts.
- Dead-letter inspection tools.
- Authorized replay procedures.
- Consumer scaling controls.
- Broker backup and recovery procedures.
- Capacity and throughput planning.
- Incident runbooks.
- Retention and cleanup jobs.

Dead-letter replay must be auditable and must not bypass current authorization policies.

## 24. Requirements

| ID | Requirement | Priority |
|---|---|---|
| EVT-001 | Support asynchronous command and event processing | Must |
| EVT-002 | Define a standard message envelope | Must |
| EVT-003 | Support versioned event schemas | Must |
| EVT-004 | Implement transactional outbox for critical state changes | Must |
| EVT-005 | Implement idempotent message consumers | Must |
| EVT-006 | Support bounded retries and backoff | Must |
| EVT-007 | Support dead-letter routing | Must |
| EVT-008 | Preserve trace and correlation identifiers | Must |
| EVT-009 | Enforce tenant isolation | Must |
| EVT-010 | Authenticate publishers and consumers | Must |
| EVT-011 | Support durable workflow recovery | Must |
| EVT-012 | Support cancellation commands | Must |
| EVT-013 | Support controlled message replay | Must |
| EVT-014 | Support queue and consumer monitoring | Must |
| EVT-015 | Prevent uncontrolled queue growth | Must |
| EVT-016 | Support event contract compatibility testing | Must |
| EVT-017 | Support audit event persistence | Must |
| EVT-018 | Support frontend event delivery through APIs | Must |
| EVT-019 | Support webhook deduplication and validation | Must |
| EVT-020 | Support broker abstraction | Should |
| EVT-021 | Support priority-based processing where justified | Could |
| EVT-022 | Support schema registry integration | Could |

## 25. Implementation Roadmap

### Phase 1 — Messaging Foundation

- Select broker.
- Define message envelope.
- Implement broker abstraction.
- Implement command and event contracts.
- Implement outbox publishing.
- Implement idempotent consumers.
- Implement retries and dead-letter queues.

### Phase 2 — Workflow Integration

- Integrate workflow commands.
- Implement durable execution dispatch.
- Publish lifecycle events.
- Implement cancellation.
- Add worker recovery and lease management.

### Phase 3 — Platform Integration

- Integrate audit events.
- Integrate usage and FinOps events.
- Integrate evaluation events.
- Integrate notification events.
- Add webhook processing.

### Phase 4 — Enterprise Hardening

- Add advanced tenant isolation.
- Add backpressure and admission controls.
- Add replay administration.
- Add operational dashboards.
- Perform failure-injection and recovery testing.

## 26. Definition of Done

The messaging foundation is ready for production when:

- Commands and events have documented contracts.
- Critical publishing uses a transactional outbox.
- Consumers are idempotent.
- Retry and dead-letter behavior is tested.
- Tenant isolation is enforced.
- Publisher and consumer identities are secured.
- Workflow recovery does not blindly repeat external side effects.
- Trace context is propagated.
- Queue and outbox health are monitored.
- Replay is authorized and audited.
- Broker failure scenarios have documented recovery procedures.

## 27. Open Architecture Decisions

The following decisions require validation:

1. RabbitMQ versus a managed cloud messaging service.
2. Queue and topic topology.
3. Broker persistence and replication configuration.
4. Event retention and replay windows.
5. Whether a schema registry is required.
6. Tenant isolation model at broker level.
7. Outbox polling versus change-data-capture publishing.
8. Whether high-volume event streaming will eventually justify Kafka.
9. Whether workflow orchestration requires a dedicated durable orchestration platform.

These decisions should be recorded as ADRs before production implementation.

---

**Architecture principle:** The broker transports work; domain services own state; the outbox protects publication; idempotent consumers protect processing; and the workflow engine owns execution semantics.
