# Agent Harness Worker Architecture & Background Job Processing

**Document ID:** DOC-99  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Backend Engineering / Distributed Execution

---

# 1. Purpose

This document defines the worker architecture and background processing model for the Agent Harness platform.

It covers:

- Worker responsibilities and boundaries.
- Queue architecture.
- Execution scheduling.
- Worker lifecycle.
- Message contracts.
- Execution dispatch.
- Agent and workflow execution.
- Worker concurrency.
- Tenant fairness.
- Retry and failure handling.
- Dead-letter queues.
- Worker leases and execution ownership.
- Checkpoint persistence and recovery.
- Cancellation.
- External side-effect safety.
- Observability and operational monitoring.
- Deployment and scaling.
- Testing strategy.

The objective is to provide reliable, scalable, and recoverable execution of agents and workflows.

# 2. Architecture Principles

The worker architecture must follow these principles:

1. Long-running execution never runs inside FastAPI request handlers.
2. Every accepted execution is durably recorded before dispatch.
3. Workers are stateless wherever possible.
4. Durable execution state is externalized.
5. Message delivery is assumed to be at least once.
6. Every operation that may be retried must have an explicit retry classification.
7. External side effects require idempotency or reconciliation.
8. Workers must enforce tenant context and execution permissions.
9. Worker pools scale independently by workload.
10. Execution ownership must be protected against concurrent workers.
11. Cancellation must be propagated to runtime and tool operations.
12. Resource limits must be enforced independently of agent instructions.
13. Worker failures must not silently lose execution state.
14. Observability must correlate API requests, messages, workers, agents, tools, and workflows.

# 3. High-Level Architecture

```mermaid
flowchart TB
    UI["React Frontend"]
    API["FastAPI Control Plane"]
    DB[("PostgreSQL")]
    OUTBOX["Outbox Publisher"]
    BROKER["Message Broker"]

    subgraph WORKERS["Execution Worker Pools"]
        SCHED["Scheduler Workers"]
        WF["Workflow Workers"]
        AGENT["Agent Runtime Workers"]
        INTEG["Integration Workers"]
        EVAL["Evaluation Workers"]
    end

    RUNTIME["Agent Runtime"]
    ENGINE["Workflow Engine Adapter"]
    GATEWAY["Tool Execution Gateway"]
    LLM["LLM Gateway"]
    EXT["Enterprise Integration Layer"]
    OBJ["Object Storage"]
    REDIS["Redis"]
    OTel["OpenTelemetry"]

    UI --> API
    API --> DB
    DB --> OUTBOX
    OUTBOX --> BROKER

    BROKER --> SCHED
    BROKER --> WF
    BROKER --> AGENT
    BROKER --> INTEG
    BROKER --> EVAL

    SCHED --> DB
    WF --> ENGINE
    AGENT --> RUNTIME
    ENGINE --> RUNTIME
    RUNTIME --> LLM
    RUNTIME --> GATEWAY
    GATEWAY --> INTEG
    INTEG --> EXT

    WF --> DB
    AGENT --> DB
    INTEG --> DB
    EVAL --> DB

    RUNTIME --> OBJ
    RUNTIME --> REDIS

    SCHED --> OTel
    WF --> OTel
    AGENT --> OTel
    INTEG --> OTel
```

# 4. Worker Types and Responsibilities

Use specialized worker pools to isolate workload types.

## 4.1 Scheduler Workers

Responsibilities:

- Process accepted execution commands.
- Evaluate execution eligibility.
- Check tenant quotas and concurrency.
- Check execution admission policies.
- Select the appropriate execution queue.
- Record scheduling decisions.
- Handle delayed execution.
- Enforce queue priority and fairness.

Scheduler workers must not perform agent reasoning or long-running execution.

## 4.2 Workflow Workers

Responsibilities:

- Load workflow definitions.
- Initialize workflow engine adapters.
- Coordinate workflow state.
- Execute workflow nodes.
- Handle branching and parallel activities.
- Coordinate agent handoffs.
- Wait for human approvals.
- Persist checkpoints.
- Resume interrupted workflows.
- Enforce workflow deadlines.

Workflow workers should not own enterprise credentials or bypass the Tool Execution Gateway.

## 4.3 Agent Runtime Workers

Responsibilities:

- Load an immutable agent definition version.
- Resolve the model profile.
- Assemble authorized context.
- Execute the agent runtime.
- Call the LLM Gateway.
- Request authorized tool operations.
- Enforce iteration and token limits.
- Persist execution progress.
- Produce structured outputs.
- Record invocation outcomes.

Agent runtime workers must not directly access unrestricted enterprise systems.

## 4.4 Integration Workers

Responsibilities:

- Execute approved connector operations.
- Manage connector-specific rate limits.
- Use delegated or workload identity.
- Retrieve credentials through the credential broker.
- Apply integration-level authorization.
- Handle external API failures.
- Record external operation references.
- Support idempotency and reconciliation.

Integration workers should be isolated from general agent runtime workers.

## 4.5 Evaluation Workers

Responsibilities:

- Execute evaluation datasets.
- Run regression tests.
- Compare agent and workflow versions.
- Calculate quality and reliability metrics.
- Run security and adversarial tests.
- Generate evaluation evidence.
- Produce candidate release recommendations.

Evaluation workers must use isolated environments and sandboxed tools.

## 4.6 Optional Specialized Workers

Future worker pools may include:

- Knowledge ingestion workers.
- Artifact processing workers.
- Notification workers.
- Report generation workers.
- Sandbox execution workers.
- Webhook processing workers.

Do not create a separate worker pool for every operation at MVP.

# 5. Queue Architecture

## 5.1 Queue design

Use a message broker to decouple API admission from execution.

Recommended logical queues:

```text
execution.admission
execution.scheduled
workflow.execution
agent.execution
integration.operations
evaluation.jobs
knowledge.ingestion
artifact.processing
notifications
execution.dead_letter
integration.dead_letter
evaluation.dead_letter
```

These are logical queue names. The actual RabbitMQ topology should be determined by workload, routing, priority, and operational requirements.

## 5.2 Queue responsibilities

| Queue | Consumer | Purpose |
|---|---|---|
| execution.admission | Scheduler | Validate and schedule execution |
| execution.scheduled | Workflow/agent dispatcher | Dispatch eligible work |
| workflow.execution | Workflow workers | Execute workflow |
| agent.execution | Agent workers | Execute standalone agent |
| integration.operations | Integration workers | Execute connector operation |
| evaluation.jobs | Evaluation workers | Execute evaluation |
| knowledge.ingestion | Knowledge workers | Process knowledge sources |
| artifact.processing | Artifact workers | Validate and process artifacts |
| notifications | Notification workers | Deliver notifications |
| dead-letter queues | Operations/recovery | Inspect terminal failures |

## 5.3 Queue isolation

Separate workload classes to prevent resource contention.

For example:

- A large evaluation job must not block interactive agent executions.
- A slow connector must not block unrelated integrations.
- Artifact scanning must not consume all agent worker capacity.

# 6. Message Contract Standards

Messages are commands or notifications, not the authoritative execution state.

PostgreSQL remains authoritative for execution lifecycle and configuration references.

## 6.1 Common message envelope

```json
{
  "message_id": "uuid",
  "message_type": "execution.requested",
  "message_version": "1.0",
  "tenant_id": "uuid",
  "correlation_id": "uuid",
  "causation_id": "uuid",
  "aggregate_id": "execution-uuid",
  "occurred_at": "2026-12-19T12:00:00Z",
  "trace_context": {
    "traceparent": "..."
  },
  "payload": {}
}
```

Do not include:

- Access tokens.
- Raw credentials.
- Unrestricted secrets.
- Unnecessary personal information.
- Large document contents.
- Unbounded prompts or outputs.

Pass protected references to stored content instead.

## 6.2 Message versioning

Every message contract must include a version.

Consumers must:

- Validate the contract.
- Reject unsupported versions safely.
- Support the defined compatibility window.
- Avoid silently interpreting unknown fields as security permissions.
- Record incompatible messages for operational investigation.

## 6.3 Example execution command

```json
{
  "message_id": "uuid",
  "message_type": "agent.execution.requested",
  "message_version": "1.0",
  "tenant_id": "tenant-uuid",
  "aggregate_id": "execution-uuid",
  "payload": {
    "execution_id": "execution-uuid",
    "agent_version_id": "agent-version-uuid",
    "configuration_snapshot_id": "config-uuid"
  }
}
```

The worker must load the execution record and verify its tenant, status, pinned versions, and current authorization requirements.

The message itself must never be treated as proof of authorization.

# 7. Execution Submission and Dispatch

The execution submission flow must be durable.

```mermaid
sequenceDiagram
    participant UI
    participant API
    participant DB as PostgreSQL
    participant OUT as Outbox Publisher
    participant MQ as Message Broker
    participant S as Scheduler
    participant W as Worker

    UI->>API: POST /executions
    API->>API: Authenticate and authorize
    API->>API: Validate request and quota
    API->>DB: Begin transaction
    API->>DB: Create execution
    API->>DB: Create outbox event
    API->>DB: Commit
    API-->>UI: 202 Accepted + execution ID

    OUT->>DB: Read unpublished events
    OUT->>MQ: Publish execution command
    MQ-->>OUT: Publisher confirmation
    OUT->>DB: Mark outbox event published

    MQ->>S: Deliver command
    S->>DB: Reload and validate execution
    S->>DB: Record scheduling decision
    S->>MQ: Dispatch execution
    MQ->>W: Deliver work
    W->>DB: Claim execution
    W->>W: Execute
    W->>DB: Persist result and state
```

## 7.1 API response

Use HTTP `202 Accepted`.

Example:

```json
{
  "execution_id": "uuid",
  "status": "QUEUED",
  "status_url": "/api/v1/executions/uuid",
  "events_url": "/api/v1/executions/uuid/events"
}
```

The API must not wait for the agent to finish.

## 7.2 Admission control

Before scheduling, evaluate:

- Tenant status.
- User authorization.
- Agent availability.
- Agent version.
- Workflow version.
- Model availability.
- Tool permissions.
- Tenant execution quota.
- Concurrency limits.
- Budget limits.
- Policy restrictions.
- Execution deadline.

Admission control should reject requests that cannot safely be accepted.

# 8. Worker Lifecycle

Every worker follows a controlled lifecycle.

```mermaid
stateDiagram-v2
    [*] --> Starting
    Starting --> Initializing
    Initializing --> Ready
    Ready --> Consuming
    Consuming --> Processing
    Processing --> Persisting
    Persisting --> Consuming
    Processing --> Failed
    Failed --> Recovering
    Recovering --> Ready
    Ready --> Draining
    Consuming --> Draining
    Draining --> Stopped
    Ready --> Unhealthy
    Unhealthy --> Stopped
    Stopped --> [*]
```

## 8.1 Startup

Workers must:

1. Load configuration.
2. Validate dependencies.
3. Establish database connectivity.
4. Initialize telemetry.
5. Initialize runtime adapters.
6. Validate required credentials and service access.
7. Register health status.
8. Begin consuming messages.

A worker must not advertise readiness before required dependencies are available.

## 8.2 Graceful shutdown

During shutdown:

- Stop accepting new work.
- Finish or safely suspend current work within the shutdown deadline.
- Persist progress.
- Release execution leases.
- Acknowledge completed messages.
- Allow unfinished messages to be redelivered.
- Close database and broker connections.

Do not acknowledge a message before durable processing completion.

# 9. Execution Ownership and Worker Leases

A single execution must not be actively owned by multiple workers unless the workflow explicitly supports parallel activities.

## 9.1 Lease model

Maintain an execution lease record.

Suggested fields:

| Field | Description |
|---|---|
| execution_id | Execution identifier |
| worker_id | Current worker |
| lease_token | Unique fencing token |
| lease_expires_at | Lease expiration |
| heartbeat_at | Last heartbeat |
| acquired_at | Acquisition time |

## 9.2 Claim process

A worker claims an execution through an atomic database operation.

Conceptual sequence:

1. Verify execution is eligible.
2. Verify no valid lease exists.
3. Acquire the lease.
4. Generate a new fencing token.
5. Record worker ownership.
6. Start heartbeat.

Use database locking or atomic conditional updates.

A lease timeout does not prove that the old worker has stopped.

## 9.3 Fencing tokens

Every ownership acquisition must produce a monotonically increasing fencing token or equivalent generation.

State updates must verify the current token.

This prevents a worker that resumes after a long pause from overwriting newer execution state.

A lease without fencing is insufficient protection against stale owners.

# 10. Worker Concurrency and Capacity

## 10.1 Concurrency controls

Enforce limits at several levels:

- Platform.
- Tenant.
- Project.
- Agent.
- Workflow.
- Worker pool.
- Model provider.
- Integration connector.

## 10.2 Resource controls

Examples:

| Resource | Control |
|---|---|
| Concurrent executions | Tenant and platform quota |
| LLM requests | Provider rate limit |
| Tool calls | Per-execution limit |
| Worker processes | Pool capacity |
| Memory | Worker memory limit |
| CPU | Container CPU limit |
| Execution duration | Deadline |
| Token consumption | Token budget |
| Financial usage | Execution budget |

These values must be configurable and measured rather than hardcoded.

## 10.3 Tenant fairness

Implement fair scheduling to prevent noisy-neighbor behavior.

Possible strategies:

- Weighted fair queuing.
- Per-tenant concurrency limits.
- Priority classes.
- Reserved capacity.
- Queue-age-based scheduling.

Do not allow a tenant to monopolize the entire worker fleet.

# 11. Retry Strategy

Retries must be explicit and operation-specific.

## 11.1 Failure classification

| Failure | Retry |
|---|---|
| Temporary network failure | Usually |
| Provider rate limit | After provider delay |
| Temporary database outage | Bounded retry |
| Invalid agent definition | No |
| Invalid tool arguments | No |
| Authorization denied | No |
| Budget exceeded | No |
| Expired approval | No |
| External operation unknown | Reconcile first |
| Worker crash | Recover according to checkpoint and operation state |

## 11.2 Backoff

Use exponential backoff with jitter.

Conceptual formula:

\[
delay_n = \min(maxDelay, baseDelay \times 2^n) + jitter
\]

Respect provider `Retry-After` instructions where applicable.

Apply:

- Maximum attempts.
- Maximum retry duration.
- Retry budget.
- Deadlines.
- Per-provider retry policies.

Avoid retry storms during dependency outages.

## 11.3 Retry ownership

The application should define retry semantics.

The broker handles message redelivery, but it must not become the only mechanism for application-level execution recovery.

Track:

- Delivery count.
- Execution attempt.
- Operation attempt.
- Retry reason.
- Next eligible time.

These represent different concepts and should not be collapsed into one counter.

# 12. Dead-Letter Queue Management

Messages should enter a dead-letter queue after defined terminal delivery failures.

Reasons may include:

- Unsupported message version.
- Invalid message contract.
- Repeated transient failures.
- Missing required execution record.
- Permanently rejected operation.
- Processing failure beyond retry budget.

Dead-letter processing must support:

- Inspection.
- Root-cause classification.
- Tenant-aware visibility.
- Controlled replay.
- Message correction where allowed.
- Audit records.

Replay must not bypass current authorization, policy, quota, approval, or idempotency checks.

A dead-letter replay is a new operational action and must be audited.

# 13. Checkpointing and Recovery

Long-running agent and workflow execution must persist recoverable state.

## 13.1 Checkpoint content

Depending on execution framework and privacy classification, checkpoints may contain:

- Workflow node.
- Execution state.
- Completed activity references.
- Pending activity.
- Retry state.
- Approval wait reference.
- Runtime version.
- Agent and workflow version references.
- Context references.
- Framework-specific state.

Do not store unrestricted sensitive data in checkpoints without classification and retention controls.

## 13.2 Checkpoint strategy

Persist checkpoints:

- After meaningful workflow transitions.
- Before and after sensitive external operations.
- Before waiting for human approval.
- At safe interruption boundaries.
- At configured recovery intervals.

Avoid excessive persistence of large intermediate model outputs.

## 13.3 Recovery process

```mermaid
sequenceDiagram
    participant MON as Recovery Monitor
    participant DB as PostgreSQL
    participant SCH as Scheduler
    participant MQ as Message Broker
    participant W as Recovery Worker
    participant EXT as External System

    MON->>DB: Find expired execution leases
    MON->>DB: Inspect execution and operation state
    MON->>DB: Mark recovery eligible
    SCH->>DB: Claim execution with new fencing token
    SCH->>MQ: Dispatch recovery command
    MQ->>W: Deliver command
    W->>DB: Load latest checkpoint
    W->>DB: Inspect unfinished operations
    W->>EXT: Reconcile uncertain side effects if required
    W->>DB: Persist recovery decision
    W->>W: Resume safe execution
```

Never assume that a missing worker heartbeat means no external operation occurred.

Before resuming, inspect external operation status and idempotency records.

# 14. External Side-Effect Safety

This is a critical requirement.

A worker may crash after an external system accepts an operation but before the platform records success.

This creates an uncertain outcome.

## 14.1 Operation lifecycle

Use an explicit operation state model:

```text
CREATED
AUTHORIZED
DISPATCHED
CONFIRMED
FAILED
UNKNOWN
RECONCILIATION_REQUIRED
RECONCILED
CANCELLED
```

## 14.2 Idempotency

Where supported, pass stable idempotency keys to external systems.

The key should identify the logical operation, not a transient message delivery.

## 14.3 Reconciliation

For operations without native idempotency:

1. Persist operation intent.
2. Dispatch operation.
3. Record external request reference.
4. If the outcome is uncertain, mark it UNKNOWN.
5. Query the external system.
6. Reconcile the outcome.
7. Retry only when safe.

Examples include:

- Creating a pull request.
- Sending a notification.
- Updating a ticket.
- Deploying infrastructure.
- Creating cloud resources.
- Submitting financial transactions.

Never blindly repeat non-idempotent operations.

# 15. Cancellation

Cancellation is a durable execution command.

Suggested lifecycle:

```text
RUNNING
CANCELLATION_REQUESTED
CANCELLING
CANCELLED
```

The API should:

1. Authenticate the requester.
2. Authorize cancellation.
3. Persist cancellation intent.
4. Publish a cancellation event.
5. Return the current cancellation status.

Workers should check cancellation:

- Before starting an activity.
- Between workflow nodes.
- Before an LLM call.
- Before a tool operation.
- After long-running operations.
- Before retrying.

Cancellation cannot guarantee reversal of an external side effect already completed.

If an operation is in progress, the platform must determine whether the connector supports safe cancellation.

# 16. Execution Deadlines and Timeouts

Each execution should have a deadline.

Propagate the remaining time to:

- Workflow engine.
- Agent runtime.
- LLM Gateway.
- Tool Execution Gateway.
- Integration Layer.

Do not allow a nested operation to exceed the overall execution deadline unintentionally.

Distinguish:

- Connection timeout.
- Request timeout.
- Activity timeout.
- Worker shutdown timeout.
- Execution deadline.
- Approval expiration.

A timeout does not prove that a remote operation failed.

# 17. Worker Security

Workers execute with narrowly scoped workload identities.

Mandatory controls:

- Workload authentication.
- Tenant context validation.
- Execution ownership validation.
- Resource-level authorization.
- Tool policy enforcement.
- Secrets retrieved just in time.
- No hardcoded credentials.
- Restricted network egress.
- Container resource limits.
- Worker pool isolation.
- No privileged containers by default.
- Sensitive payload redaction.
- Audit logging of privileged operations.

Workers must not trust tenant identifiers or permissions from message payloads without validating them against authoritative records and trusted identity context.

# 18. Observability

Every worker operation should emit structured telemetry.

Recommended metrics:

| Metric | Purpose |
|---|---|
| worker_active_count | Active workers |
| worker_busy_count | Busy workers |
| queue_depth | Pending work |
| queue_oldest_message_age | Queue delay |
| execution_start_latency | Dispatch delay |
| execution_duration | Execution time |
| execution_success_rate | Reliability |
| execution_failure_rate | Failure monitoring |
| worker_crash_count | Worker stability |
| retry_count | Retry activity |
| dlq_count | Terminal delivery failures |
| lease_expiration_count | Ownership failures |
| recovery_count | Recovery activity |
| cancellation_latency | Cancellation responsiveness |

Use trace propagation through message headers.

Do not use unbounded tenant or execution identifiers as metric labels. Use traces and structured logs for high-cardinality details.

# 19. Deployment Architecture

Recommended deployments:

```text
deployments/
├── api/
├── scheduler-worker/
├── workflow-worker/
├── agent-worker/
├── integration-worker/
├── evaluation-worker/
├── recovery-worker/
└── outbox-publisher/
```

At MVP, some worker roles may share one deployment if their resource profiles and security boundaries are compatible.

Separate them when independent scaling, reliability, or security isolation requires it.

Kubernetes is optional. Docker Compose can support local development and early integration testing.

# 20. Worker Configuration

Example configuration:

```yaml
worker:
  pool: agent
  concurrency: 5
  heartbeat_interval_seconds: 15
  lease_duration_seconds: 60
  graceful_shutdown_seconds: 30
  max_message_attempts: 5
  max_execution_duration_seconds: 600
```

These values are illustrative starting points.

Production values must be derived from workload testing, provider limits, recovery requirements, and operational objectives.

# 21. Testing Strategy

## 21.1 Unit tests

Test:

- Worker handlers.
- Message validation.
- Retry classification.
- Scheduling decisions.
- Cancellation logic.
- Deadline propagation.
- State transitions.

## 21.2 Integration tests

Test:

- Broker delivery.
- Outbox publishing.
- Duplicate message delivery.
- Worker lease acquisition.
- Fencing token validation.
- Database transaction failures.
- Dead-letter routing.

## 21.3 Resilience tests

Simulate:

- Worker process termination.
- Database outage.
- Broker outage.
- LLM timeout.
- Connector timeout.
- Worker heartbeat loss.
- Duplicate messages.
- Delayed message delivery.
- Network partition.
- Unknown external operation outcome.

## 21.4 Critical recovery scenarios

Validate:

1. Worker crashes before starting execution.
2. Worker crashes after acquiring a lease.
3. Worker crashes during an LLM call.
4. Worker crashes after an external operation succeeds.
5. Worker crashes after checkpoint persistence.
6. Worker resumes with an expired fencing token.
7. Cancellation arrives during an operation.
8. Duplicate execution messages arrive concurrently.

The expected result must be deterministic, auditable, and safe.

# 22. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| WK-01 | Worker foundation | Worker process bootstrap |
| WK-02 | Messaging | Broker connection and topology |
| WK-03 | Message contracts | Versioned envelopes |
| WK-04 | Outbox publisher | Reliable message dispatch |
| WK-05 | Execution scheduler | Admission and queue routing |
| WK-06 | Worker ownership | Lease and fencing |
| WK-07 | Agent workers | Agent execution processing |
| WK-08 | Workflow workers | Workflow orchestration |
| WK-09 | Integration workers | Controlled connector execution |
| WK-10 | Retry management | Retry policies and classification |
| WK-11 | Recovery | Checkpoint and recovery process |
| WK-12 | Cancellation | Durable cancellation flow |
| WK-13 | Dead-letter handling | Inspection and replay |
| WK-14 | Observability | Metrics, traces and dashboards |
| WK-15 | Production hardening | Load and resilience validation |

# 23. Definition of Done

The worker architecture is ready when:

- Worker processes are separate from FastAPI.
- Queue contracts are versioned.
- Accepted executions are durably dispatched.
- Duplicate delivery is handled safely.
- Worker leases and fencing tokens are implemented.
- Execution state is durable.
- Checkpoints support recovery.
- Retry behavior is explicit.
- Dead-letter queues are operational.
- Cancellation is supported.
- Tenant fairness and concurrency limits are enforced.
- External side effects are idempotent or reconcilable.
- Workers use workload identities.
- Telemetry is correlated across services.
- Crash and recovery scenarios are tested.

# 24. Open Architecture Decisions

The following decisions must be confirmed during implementation:

| Decision | Initial Recommendation |
|---|---|
| Message broker | RabbitMQ for initial deployment |
| Worker framework | Explicit worker service with broker consumer abstraction |
| Workflow engine | LangGraph adapter initially |
| Durable orchestration | Evaluate Temporal if recovery and scheduling complexity grows |
| Lease persistence | PostgreSQL |
| Checkpoint storage | PostgreSQL or object storage according to size |
| Scheduler | Dedicated logical scheduler worker |
| Recovery monitor | Dedicated scheduled recovery process |
| Queue priority | Limited priority classes |
| Worker isolation | Separate pools for runtime and integrations |

Avoid introducing Celery, Temporal, and another scheduler simultaneously without a clearly defined responsibility for each.

# 25. Final Architecture Decision

The Agent Harness will use a distributed, asynchronous worker architecture.

FastAPI is responsible for admission, API access, and control-plane operations. Dedicated workers execute agents, workflows, integrations, and evaluations.

PostgreSQL provides authoritative execution state, while the message broker provides asynchronous dispatch.

Worker ownership is protected through leases and fencing tokens. Checkpoints support recovery. At-least-once delivery is assumed, and external side effects are protected through idempotency and reconciliation.

**Execution durability, tenant isolation, and side-effect safety take priority over automatic retry or maximum throughput.**
