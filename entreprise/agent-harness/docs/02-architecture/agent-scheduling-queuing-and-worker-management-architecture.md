# Agent Scheduling, Queuing & Worker Management Architecture

**Document ID:** DOC-52  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for scheduling, queuing, distributing, and managing agent and workflow execution workloads.

The platform must support:

- Asynchronous agent execution.
- Distributed workflow execution.
- Independent worker scaling.
- Workload prioritization.
- Tenant-level quotas.
- Resource-aware scheduling.
- Execution cancellation.
- Retry and recovery.
- Backpressure and overload protection.
- Worker health management.
- Durable execution guarantees.

The design must support a modular initial deployment while allowing horizontal scaling as execution volume grows.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Asynchronous execution | Long-running work must not execute inside API request handlers. |
| Durable scheduling | Accepted executions must be recoverable after service failures. |
| At-least-once delivery | Duplicate message delivery must be expected and handled. |
| Idempotent processing | Workers must safely handle duplicate delivery. |
| Tenant isolation | One tenant must not monopolize shared execution resources. |
| Resource governance | Scheduling must respect quotas, budgets, and execution limits. |
| Independent scaling | Different worker types must scale independently. |
| Controlled prioritization | Priority must not bypass authorization or tenant limits. |
| Observable workloads | Every queued and running execution must be traceable. |
| Graceful degradation | The platform must protect itself during overload or dependency failures. |

## 3. High-Level Architecture

```mermaid
flowchart TB
    UI[React Frontend]
    API[FastAPI Control Plane]

    subgraph SCHED["Scheduling and Dispatch"]
        SUB[Execution Submission Service]
        VALID[Admission Control]
        SCH[Scheduler]
        DISPATCH[Dispatcher]
    end

    subgraph QUEUES["Message Broker"]
        Q1[Interactive Queue]
        Q2[Standard Queue]
        Q3[Background Queue]
        Q4[Evaluation Queue]
        DLQ[Dead Letter Queues]
    end

    subgraph WORKERS["Execution Workers"]
        W1[Interactive Workers]
        W2[Standard Workers]
        W3[Background Workers]
        W4[Evaluation Workers]
    end

    subgraph SERVICES["Platform Services"]
        DB[(PostgreSQL)]
        REDIS[(Redis)]
        POLICY[Policy and Quota Service]
        COST[FinOps Metering]
        OBS[Observability]
    end

    UI --> API
    API --> SUB
    SUB --> VALID
    VALID --> POLICY
    VALID --> DB
    VALID --> SCH
    SCH --> DISPATCH

    DISPATCH --> Q1
    DISPATCH --> Q2
    DISPATCH --> Q3
    DISPATCH --> Q4

    Q1 --> W1
    Q2 --> W2
    Q3 --> W3
    Q4 --> W4

    W1 --> DB
    W2 --> DB
    W3 --> DB
    W4 --> DB

    W1 --> REDIS
    W2 --> REDIS
    W3 --> REDIS
    W4 --> REDIS

    W1 --> COST
    W2 --> COST
    W3 --> COST
    W4 --> COST

    W1 --> OBS
    W2 --> OBS
    W3 --> OBS
    W4 --> OBS

    Q1 --> DLQ
    Q2 --> DLQ
    Q3 --> DLQ
    Q4 --> DLQ
```

## 4. Main Components

### 4.1 Execution Submission Service

Receives execution requests from the Control Plane.

Responsibilities:

- Validate execution requests.
- Resolve agent and workflow versions.
- Create execution records.
- Associate tenant and user identity.
- Request admission control.
- Generate execution identifiers.
- Persist initial execution state.
- Submit scheduling requests.

The service must return an execution identifier without waiting for the workflow to finish.

### 4.2 Admission Control

Determines whether a new execution can be accepted.

Admission checks include:

- User and tenant authorization.
- Agent availability.
- Workflow availability.
- Tenant concurrency quota.
- Platform concurrency quota.
- Agent-specific execution limits.
- Project budget.
- Tenant budget.
- Estimated workload cost.
- Worker capacity.
- Maintenance and operational restrictions.

Admission outcomes:

| Outcome | Meaning |
|---|---|
| Accepted | Execution can enter scheduling. |
| Rejected | Request violates policy or quota. |
| Deferred | Execution is valid but capacity is temporarily unavailable. |
| Requires approval | A governance decision is required before execution. |

A rejected request must include a normalized reason.

Admission control must not trust tenant IDs, priority values, or quota overrides supplied directly by an untrusted client.

### 4.3 Scheduler

Determines when and where execution workloads should run.

Responsibilities:

- Select eligible workloads.
- Apply priority rules.
- Apply tenant fairness.
- Enforce scheduling quotas.
- Consider worker capacity.
- Assign queue classes.
- Manage delayed execution.
- Avoid starvation.
- Support cancellation before dispatch.

The scheduler does not execute agent logic.

### 4.4 Dispatcher

Publishes eligible workload messages to the message broker.

Responsibilities:

- Publish durable execution messages.
- Preserve execution identifiers.
- Include correlation and trace identifiers.
- Use transactional outbox patterns.
- Avoid duplicate dispatch where possible.
- Handle broker failures.
- Track dispatch attempts.

The database remains the source of truth for execution state.

### 4.5 Worker Manager

Manages worker availability and execution capacity.

Responsibilities:

- Track worker health.
- Track worker capabilities.
- Monitor active execution counts.
- Manage worker lifecycle.
- Support graceful shutdown.
- Apply concurrency limits.
- Route workloads to compatible worker pools.
- Expose capacity metrics.

The Worker Manager must not become a second workflow orchestrator.

## 5. Workload Classification

Not all workloads should share the same queue and worker configuration.

| Workload | Description | Suggested worker pool |
|---|---|---|
| Interactive | User-triggered, latency-sensitive execution | Interactive |
| Standard | Normal agent and workflow execution | Standard |
| Background | Scheduled or non-urgent workloads | Background |
| Evaluation | Regression tests and evaluation jobs | Evaluation |
| Administrative | Platform maintenance tasks | Restricted system workers |

Worker pools may be consolidated initially.

Separate pools should be introduced when workloads require different resource profiles, dependencies, isolation levels, or service objectives.

## 6. Queue Architecture

Queues should represent workload classes and operational characteristics.

Suggested logical queues:

```text
agent.execution.interactive
agent.execution.standard
agent.execution.background
agent.execution.evaluation

workflow.resume
workflow.recovery
workflow.cancellation

integration.execution
evaluation.execution

*.dead-letter
```

The initial implementation should avoid excessive queue fragmentation.

Queue topology should be driven by:

- Priority.
- Execution type.
- Required capabilities.
- Isolation requirements.
- Retry policy.
- Scaling requirements.

### 6.1 Queue Message Contract

Messages should contain references and identifiers rather than large execution payloads.

Example:

```json
{
  "message_id": "msg-123",
  "message_type": "agent.execution.requested",
  "tenant_id": "tenant-123",
  "execution_id": "exec-123",
  "workflow_id": "workflow-123",
  "agent_id": "developer-agent",
  "agent_version": "1.2.0",
  "priority": "standard",
  "attempt": 1,
  "trace_id": "trace-123",
  "correlation_id": "corr-123",
  "created_at": "2026-12-19T12:00:00Z"
}
```

This is an illustrative contract. Production messages must follow the platform's versioned event envelope.

Sensitive data, access tokens, credentials, and raw prompts must not be placed in broker messages.

Workers retrieve authorized execution context from platform services.

## 7. Scheduling and Priority Management

The platform should support controlled priority classes.

Example:

| Priority | Intended usage |
|---|---|
| Critical | Approved platform-critical operations |
| High | Time-sensitive business workflows |
| Standard | Normal execution |
| Low | Background tasks |

Priority must be assigned or validated by trusted platform policy.

A user must not gain higher priority by changing an API request field.

### 7.1 Fair Scheduling

The scheduler should prevent one tenant from consuming all available capacity.

Potential scheduling strategies:

- Weighted fair queuing.
- Per-tenant concurrency limits.
- Per-tenant queue quotas.
- Priority aging.
- Workload reservations.
- Weighted capacity allocation.

Recommended initial strategy:

1. Enforce hard tenant concurrency limits.
2. Apply priority classes.
3. Use fair scheduling between tenants.
4. Apply priority aging to prevent starvation.
5. Reserve capacity for critical platform operations.

Do not implement complex predictive scheduling in the MVP.

## 8. Worker Architecture

Workers consume execution messages and invoke platform services.

```mermaid
flowchart TB
    MQ[Message Broker]

    subgraph WORKER["Agent Execution Worker"]
        CONSUMER[Message Consumer]
        CLAIM[Execution Claim]
        LOAD[Load Execution Context]
        VALIDATE[Validate Execution]
        RUNTIME[Agent Runtime]
        SAVE[Persist State and Result]
        ACK[Acknowledge Message]
    end

    DB[(PostgreSQL)]
    GW[LLM Gateway]
    TG[Tool Execution Gateway]
    OBS[Telemetry]

    MQ --> CONSUMER
    CONSUMER --> CLAIM
    CLAIM --> DB
    CLAIM --> LOAD
    LOAD --> VALIDATE
    VALIDATE --> RUNTIME
    RUNTIME --> GW
    RUNTIME --> TG
    RUNTIME --> SAVE
    SAVE --> DB
    SAVE --> ACK
    RUNTIME --> OBS
```

### 8.1 Worker Responsibilities

- Consume an execution message.
- Claim the execution safely.
- Validate execution state.
- Load trusted execution context.
- Verify current execution authorization and policy.
- Initialize the appropriate runtime adapter.
- Execute the agent or workflow activity.
- Persist checkpoints and state transitions.
- Publish execution events.
- Record usage and cost.
- Acknowledge the message after durable processing.

Workers must not assume that receiving a message means the execution is still valid.

### 8.2 Worker Identity

Every worker must run under a platform workload identity.

Workers must:

- Authenticate to platform services.
- Use least-privilege service permissions.
- Avoid shared static credentials.
- Never expose connector credentials to agent processes.
- Access only authorized tenant execution records.

## 9. Execution Claiming and Concurrency

Multiple workers may receive duplicate messages.

The platform must prevent concurrent processing of the same execution unless explicitly supported.

Execution claiming should use a durable lease.

A lease record may contain:

- Execution ID.
- Worker ID.
- Lease expiration.
- Claim timestamp.
- Lease generation or fencing token.
- Last heartbeat.

A worker must renew its lease while executing.

### 9.1 Fencing Tokens

Lease expiration alone is insufficient.

A worker may continue running after losing its lease because of network partitions or process pauses.

Use monotonically increasing fencing tokens.

Before accepting a state update, the platform verifies that the worker still owns the current fencing token.

This prevents stale workers from overwriting newer execution state.

### 9.2 Lease Expiration

When a lease expires:

1. Mark the worker claim as expired.
2. Determine whether the execution is recoverable.
3. Inspect the last durable checkpoint.
4. Reconcile outstanding external operations.
5. Requeue only when safe.
6. Record the recovery event.

Never assume that an expired lease means no external side effects occurred.

## 10. Worker Lifecycle Management

Worker lifecycle states:

```text
STARTING
READY
BUSY
DRAINING
UNHEALTHY
STOPPING
STOPPED
```

### 10.1 Startup

A worker should:

1. Load configuration.
2. Authenticate using workload identity.
3. Initialize required dependencies.
4. Validate framework compatibility.
5. Register health and capacity.
6. Start consuming eligible queues.

### 10.2 Graceful Shutdown

During shutdown:

1. Stop accepting new messages.
2. Finish executions within the configured grace period.
3. Persist checkpoints.
4. Release or expire leases safely.
5. Acknowledge completed messages.
6. Leave unfinished work recoverable.
7. Terminate cleanly.

Do not acknowledge unfinished execution messages simply to facilitate deployment.

### 10.3 Health Checks

Worker health should include:

- Process health.
- Broker connectivity.
- Database connectivity.
- LLM Gateway connectivity.
- Tool Execution Gateway connectivity.
- Execution capacity.
- Lease renewal status.
- Memory and CPU pressure.

A worker should stop consuming work when it cannot safely execute or persist it.

## 11. Autoscaling

Worker pools should scale independently.

Scaling signals may include:

- Queue depth.
- Queue age.
- Active execution count.
- Worker utilization.
- Execution duration.
- CPU and memory.
- Workload class.
- Tenant demand.
- Estimated execution cost.

### 11.1 Scaling Rules

Scale out when:

- Queue depth exceeds target.
- Oldest message age exceeds service objective.
- Worker utilization remains high.
- Execution backlog grows.

Scale in when:

- Queue depth remains low.
- Workers are idle.
- No active execution requires the worker.
- Minimum capacity requirements are satisfied.

### 11.2 Scaling Constraints

Autoscaling must respect:

- Maximum platform concurrency.
- Tenant quotas.
- Provider rate limits.
- Integration API limits.
- Infrastructure budgets.
- Database connection limits.
- Sandbox capacity.

Increasing worker count must not overwhelm the LLM Gateway, database, or enterprise systems.

## 12. Retry and Failure Management

The platform must distinguish between transient and permanent failures.

| Failure | Recommended behavior |
|---|---|
| Temporary broker failure | Retry dispatch. |
| Temporary provider failure | Bounded retry with backoff. |
| Rate limit | Respect provider retry guidance. |
| Authorization rejection | Do not retry automatically. |
| Invalid agent definition | Reject or mark failed. |
| Invalid tool arguments | Return controlled validation failure. |
| Worker crash | Recover from durable checkpoint where safe. |
| Database unavailable | Stop processing; do not acknowledge unfinished work. |
| Budget exceeded | Stop or require authorized intervention. |
| Non-recoverable framework error | Mark execution failed. |

### 12.1 Retry Policy

Retry policy should define:

- Maximum attempts.
- Initial delay.
- Backoff multiplier.
- Maximum delay.
- Jitter.
- Retryable error categories.
- Deadline.
- Dead-letter behavior.

Retries must be bounded.

A retry must not bypass a policy rejection or human approval requirement.

### 12.2 Dead Letter Queues

Messages that cannot be processed safely should enter a dead-letter workflow.

Dead-letter management must include:

- Original message reference.
- Failure reason.
- Attempt history.
- Execution state.
- Trace reference.
- Tenant ownership.
- Administrative actions.

Manual replay must revalidate authorization, budgets, execution state, and external side effects.

## 13. Cancellation and Timeouts

The platform must support cancellation at multiple levels:

- Workflow execution.
- Agent execution.
- Individual activity.
- Pending queue message.
- Worker operation where supported.

Cancellation sequence:

```mermaid
sequenceDiagram
    participant U as User
    participant API as Control Plane
    participant DB as Execution Store
    participant S as Scheduler
    participant W as Worker

    U->>API: Cancel execution
    API->>DB: Record cancellation request
    API->>S: Cancel pending workload
    S-->>API: Scheduling cancellation result
    API->>W: Signal active worker
    W->>W: Stop safely and checkpoint
    W->>DB: Persist terminal state
    W-->>API: Cancellation confirmed
    API-->>U: Return execution status
```

Cancellation is a request, not proof that every external operation has been reversed.

The platform must distinguish:

- Cancellation requested.
- Cancellation acknowledged.
- Execution stopped.
- External side effects reconciled.

Timeouts should exist at:

- Queue wait.
- Worker startup.
- Agent execution.
- Tool call.
- Model call.
- Workflow execution.
- Overall business deadline.

## 14. Backpressure and Overload Protection

The platform must avoid accepting unlimited workloads.

Backpressure mechanisms include:

- Queue capacity limits.
- Admission control.
- Tenant quotas.
- Worker concurrency limits.
- Provider rate limits.
- Database connection limits.
- Integration throttling.
- Execution deadlines.
- Circuit breakers.

When capacity is exhausted, the platform should defer or reject new work with a clear reason.

It must not silently drop accepted execution requests.

## 15. Tenant Resource Governance

The scheduler must integrate with Cost Management and FinOps.

Example quotas:

| Resource | Scope |
|---|---|
| Concurrent executions | Tenant |
| Concurrent agent invocations | Tenant/project |
| Queue backlog | Tenant |
| Maximum execution duration | Agent/workflow |
| LLM tokens | Execution/project |
| Tool calls | Execution/agent |
| Integration requests | Connector/tenant |
| Worker resources | Platform/workload class |
| Monthly cost | Tenant/project |

Quota values must be configurable.

Critical operations must not bypass governance simply because a worker has available capacity.

## 16. Scheduling Data Model

Suggested entities:

### Execution Queue Item

- Queue item ID.
- Execution ID.
- Tenant ID.
- Workload type.
- Priority.
- Queue status.
- Scheduled timestamp.
- Dispatch timestamp.
- Attempt count.
- Deadline.
- Correlation ID.

### Worker Instance

- Worker ID.
- Worker pool.
- Supported capabilities.
- Deployment version.
- Status.
- Capacity.
- Last heartbeat.
- Registered timestamp.

### Execution Lease

- Lease ID.
- Execution ID.
- Worker ID.
- Fencing token.
- Lease expiration.
- Last renewal.
- Lease status.

### Scheduling Policy

- Policy ID.
- Scope.
- Priority rules.
- Quotas.
- Concurrency limits.
- Capacity allocation.
- Effective version.

## 17. API Design

The Control Plane should expose execution APIs, not direct queue manipulation.

Suggested endpoints:

```http
POST   /api/v1/executions
GET    /api/v1/executions/{execution_id}
POST   /api/v1/executions/{execution_id}/cancel

GET    /api/v1/executions/{execution_id}/events

GET    /api/v1/admin/workers
GET    /api/v1/admin/workers/{worker_id}

GET    /api/v1/admin/queues
GET    /api/v1/admin/scheduling/policies
```

Administrative APIs require dedicated permissions.

Users must not be able to directly publish arbitrary execution messages.

## 18. Observability and Monitoring

The platform must monitor:

### Queue Metrics
- Queue depth.
- Oldest message age.
- Message throughput.
- Dispatch latency.
- Retry count.
- Dead-letter count.

### Worker Metrics
- Active workers.
- Healthy workers.
- Worker utilization.
- Execution concurrency.
- CPU and memory.
- Worker startup time.
- Lease expiration count.

### Execution Metrics
- Queue wait time.
- Execution duration.
- Success/failure rate.
- Cancellation rate.
- Recovery count.
- Duplicate delivery count.

### Governance Metrics
- Tenant quota utilization.
- Budget rejection count.
- Admission rejection count.
- Provider throttling.
- Capacity exhaustion.

All telemetry must carry tenant, execution, workflow, and trace identifiers where applicable, with sensitive data excluded or redacted.

## 19. Security Requirements

The scheduling architecture must enforce:

- Authenticated worker identities.
- Tenant isolation.
- Authorization before execution.
- Trusted priority assignment.
- Protected queue access.
- Broker encryption in transit.
- Broker authentication and authorization.
- No credentials in messages.
- Restricted worker network access.
- Secure worker images.
- Resource isolation.
- Audit of administrative scheduling changes.
- Protection against message spoofing and replay.
- Fencing against stale workers.

Queue access is not equivalent to execution authorization.

Every worker must revalidate execution eligibility before performing protected operations.

## 20. Technology Strategy

Initial technology decisions:

| Capability | Proposed technology |
|---|---|
| API and admission control | FastAPI |
| Durable metadata and leases | PostgreSQL |
| Broker | RabbitMQ or managed messaging service |
| Cache and transient coordination | Redis |
| Worker execution | Python workers |
| Dependency management | uv |
| Runtime execution | Agent Runtime |
| Orchestration | Workflow Engine |
| Observability | OpenTelemetry |
| Deployment | Docker initially; Kubernetes when justified |

### 20.1 Broker Selection

The broker decision remains open.

Evaluate RabbitMQ against managed messaging options using:

- Durability.
- Delivery guarantees.
- Delayed delivery.
- Dead-letter support.
- Throughput.
- Operational complexity.
- Security.
- Cost.
- Cloud deployment constraints.

Kafka should be considered when high-volume event streaming, replay, and multiple independent event consumers justify its operational complexity. It should not be selected merely because the platform is event-driven.

### 20.2 Scheduling Technology

Start with a platform-owned scheduler and broker integration.

Consider a dedicated durable orchestration or scheduling system if the platform requires advanced timers, long-running business processes, durable retries, or complex recovery beyond the initial design.

Avoid overlapping responsibilities between the Workflow Engine, scheduler, broker, and any future orchestration service.

## 21. Failure Scenarios

| Scenario | Expected behavior |
|---|---|
| API crashes after request | Recover from transactional persistence/outbox. |
| Broker unavailable | Retain accepted work and retry dispatch. |
| Worker crashes | Lease expires; recover from durable checkpoint when safe. |
| Duplicate message | Idempotent claim prevents duplicate execution. |
| Stale worker resumes | Fencing token rejects stale state writes. |
| Database unavailable | Stop consuming or processing new work. |
| LLM provider unavailable | Apply bounded retry or approved fallback. |
| Tenant quota exceeded | Defer or reject admission. |
| Queue overload | Apply backpressure. |
| Worker deployment | Graceful drain and recover unfinished work. |
| External operation outcome unknown | Reconcile before replay. |

## 22. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
├── scheduling/
│   ├── domain/
│   │   ├── queue_item.py
│   │   ├── scheduling_policy.py
│   │   └── worker_lease.py
│   ├── services/
│   │   ├── scheduler.py
│   │   ├── admission_control.py
│   │   ├── dispatcher.py
│   │   └── capacity_manager.py
│   ├── strategies/
│   │   ├── priority.py
│   │   └── fair_scheduling.py
│   └── repositories/
│
├── workers/
│   ├── consumer.py
│   ├── worker_manager.py
│   ├── worker_registry.py
│   ├── health.py
│   ├── lifecycle.py
│   └── execution_claim.py
│
├── messaging/
│   ├── broker.py
│   ├── publisher.py
│   ├── consumer.py
│   ├── outbox.py
│   └── dead_letter.py
```

Keep scheduling policy independent of the broker implementation.

## 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| SWM-001 | Submit executions asynchronously. | Must |
| SWM-002 | Persist accepted execution requests durably. | Must |
| SWM-003 | Implement admission control. | Must |
| SWM-004 | Support workload classification. | Must |
| SWM-005 | Support configurable priority classes. | Must |
| SWM-006 | Enforce tenant concurrency quotas. | Must |
| SWM-007 | Dispatch workloads through a message broker. | Must |
| SWM-008 | Support independently scalable worker pools. | Must |
| SWM-009 | Prevent concurrent execution claims. | Must |
| SWM-010 | Support worker leases and fencing tokens. | Must |
| SWM-011 | Support worker health and lifecycle management. | Must |
| SWM-012 | Support graceful worker shutdown. | Must |
| SWM-013 | Implement bounded retry policies. | Must |
| SWM-014 | Support dead-letter handling. | Must |
| SWM-015 | Support cancellation and timeouts. | Must |
| SWM-016 | Support queue backpressure. | Must |
| SWM-017 | Integrate with FinOps budgets and quotas. | Must |
| SWM-018 | Support worker autoscaling signals. | Should |
| SWM-019 | Expose administrative workload monitoring. | Should |
| SWM-020 | Support fair scheduling across tenants. | Must |
| SWM-021 | Support workload recovery after worker failure. | Must |
| SWM-022 | Record scheduling and dispatch telemetry. | Must |
| SWM-023 | Prevent arbitrary client queue publishing. | Must |
| SWM-024 | Support controlled administrative replay. | Should |

## 24. Implementation Roadmap

### Phase 1 — Basic Asynchronous Execution
- Create execution records.
- Add transactional outbox.
- Integrate the selected broker.
- Implement a standard worker.
- Add execution claiming.
- Persist execution results.

### Phase 2 — Reliability
- Implement leases and fencing tokens.
- Add checkpoint-aware recovery.
- Add bounded retries.
- Add dead-letter handling.
- Add idempotency controls.
- Implement cancellation.

### Phase 3 — Governance
- Add admission control.
- Add tenant concurrency quotas.
- Add priority classes.
- Add queue capacity limits.
- Integrate FinOps budget enforcement.

### Phase 4 — Scaling
- Separate worker pools.
- Add capacity monitoring.
- Implement autoscaling signals.
- Add fair scheduling.
- Introduce operational dashboards.

### Phase 5 — Advanced Scheduling
- Add workload-aware placement.
- Add resource reservations.
- Add advanced scheduling policies.
- Evaluate dedicated orchestration technology if required.

## 25. Definition of Done

The architecture is implemented when:

- Execution requests are durable and asynchronous.
- The API does not run long workflows directly.
- Messages are processed safely under at-least-once delivery.
- Duplicate delivery does not cause duplicate execution.
- Workers use leases and fencing tokens.
- Worker failure recovery is checkpoint-aware.
- Tenant concurrency and budget controls are enforced.
- Cancellation and timeout behavior is defined.
- Backpressure prevents uncontrolled workload growth.
- Worker pools can scale independently.
- Scheduling operations are observable and auditable.
- External side effects are reconciled before unsafe replay.

## 26. Open Architecture Decisions

| Decision | Status |
|---|---|
| RabbitMQ vs managed broker | Open |
| Initial worker deployment model | Open |
| Scheduler persistence strategy | To finalize |
| Lease duration and heartbeat interval | To validate |
| Initial priority classes | To define |
| Fair scheduling algorithm | To select |
| Autoscaling platform | To evaluate |
| Worker isolation profiles | Defined in DOC-50; deployment details to finalize |
| Dedicated workflow orchestration technology | Open |
| Queue retention and DLQ retention | To define |

---

**Architecture decision:** The platform will use durable asynchronous execution, a dedicated scheduling and dispatch layer, and independently scalable workers. PostgreSQL remains the source of truth for execution state. The broker provides delivery, while leases, fencing tokens, idempotency, and checkpoint-aware recovery protect execution correctness.
