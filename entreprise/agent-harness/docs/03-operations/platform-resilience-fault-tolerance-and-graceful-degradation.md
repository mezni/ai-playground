# Platform Resilience, Fault Tolerance & Graceful Degradation Architecture

**Document ID:** DOC-74  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Operations & Reliability  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the resilience and fault-tolerance architecture for the Agent Harness.

The platform depends on multiple services and external systems:

- FastAPI Control Plane.
- Agent Runtime workers.
- Workflow Engine.
- Message broker.
- PostgreSQL.
- Redis.
- Object storage.
- LLM Gateway and model providers.
- Enterprise Integration Layer.
- Tool Execution Gateway.
- Knowledge and retrieval services.
- Evaluation workers.
- Observability infrastructure.

A failure in one dependency must not automatically cause uncontrolled failure across the platform.

The objectives are to:

1. Define resilience principles and failure boundaries.
2. Establish standard fault-tolerance patterns.
3. Prevent cascading failures.
4. Support graceful degradation.
5. Protect workflow and execution consistency.
6. Ensure safe retry and recovery behavior.
7. Define dependency health management.
8. Support controlled failover.
9. Establish resilience testing.
10. Integrate resilience with SRE and disaster recovery.

## 2. Resilience Principles

| Principle | Description |
|---|---|
| Assume failure | Every service and external dependency can fail. |
| Isolate failures | Failure in one component should not propagate unnecessarily. |
| Fail safely | Security and authorization controls remain active during degradation. |
| Preserve state | Critical execution state must survive worker and infrastructure failures. |
| Retry selectively | Only operations with safe retry semantics should be retried automatically. |
| Bound resource usage | Retries, timeouts, queues, and concurrency must have limits. |
| Degrade gracefully | Nonessential capabilities may become unavailable without disabling unrelated functionality. |
| Recover deterministically | Recovery must use durable state and explicit execution rules. |
| Observe continuously | Failure conditions and recovery actions must be measurable. |
| Test resilience | Recovery assumptions must be validated through controlled exercises. |

## 3. Failure Domains

The architecture must identify independent failure domains.

### 3.1 Failure Domain Categories

| Failure Domain | Examples | Potential Impact |
|---|---|---|
| Presentation | React application unavailable | Users cannot interact |
| Control Plane | FastAPI unavailable | Administration and execution submission affected |
| Workflow | Workflow Engine failure | Workflow progression stops |
| Agent Runtime | Worker crash | Active agent execution interrupted |
| Messaging | Broker outage | New work cannot be dispatched |
| Persistence | PostgreSQL outage | Durable state unavailable |
| Cache | Redis outage | Increased latency or reduced throughput |
| Object Storage | Storage outage | Artifacts unavailable |
| LLM Provider | Provider outage | Model calls fail |
| Integration | GitHub or database unavailable | Specific tool operations fail |
| Knowledge | Retrieval service outage | Context retrieval unavailable |
| Observability | Telemetry backend outage | Reduced diagnostic visibility |
| Evaluation | Evaluation worker outage | Evaluation jobs delayed |

### 3.2 Failure Isolation

The platform should use independent worker pools and resource boundaries for:

- Agent execution.
- Workflow activities.
- Enterprise integrations.
- Evaluation.
- Sandbox execution.
- Background processing.

A saturated evaluation workload must not consume all agent execution capacity.

A failed connector must not make unrelated connectors unavailable.

## 4. Resilience Architecture

The recommended model separates failure detection, isolation, recovery, and operational visibility.

```mermaid id="z5e2q4"
flowchart TB
    API["Control Plane API"]
    WF["Workflow Engine"]
    BROKER["Message Broker"]

    subgraph EXEC["Execution Plane"]
        AGENT["Agent Workers"]
        INTEGRATION["Integration Workers"]
        EVAL["Evaluation Workers"]
        SANDBOX["Sandbox Workers"]
    end

    subgraph DEPENDENCIES["Shared Dependencies"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        OBJECT[("Object Storage")]
        LLM["LLM Gateway"]
        CONNECTORS["Enterprise Connectors"]
    end

    subgraph RESILIENCE["Resilience Controls"]
        TIMEOUT["Timeouts"]
        RETRY["Bounded Retry"]
        CB["Circuit Breakers"]
        BULKHEAD["Bulkheads"]
        LIMIT["Admission Control"]
        RECOVERY["Recovery Manager"]
    end

    API --> WF
    WF --> BROKER
    BROKER --> AGENT
    BROKER --> INTEGRATION
    BROKER --> EVAL
    BROKER --> SANDBOX

    AGENT --> LLM
    INTEGRATION --> CONNECTORS
    AGENT --> DB
    WF --> DB
    AGENT --> OBJECT
    AGENT --> REDIS

    TIMEOUT --> AGENT
    RETRY --> AGENT
    CB --> LLM
    CB --> CONNECTORS
    BULKHEAD --> EXEC
    LIMIT --> WF
    RECOVERY --> DB
    RECOVERY --> BROKER
```

## 5. Timeouts

Every network operation and asynchronous task must have an explicit timeout.

### 5.1 Timeout Categories

| Operation | Timeout Strategy |
|---|---|
| Internal API request | Short bounded timeout |
| Database query | Query-specific timeout |
| Redis operation | Short bounded timeout |
| LLM request | Model and task-specific timeout |
| Connector API call | Connector-specific timeout |
| Tool execution | Capability-specific timeout |
| Agent invocation | Execution budget |
| Workflow activity | Activity-specific deadline |
| Artifact transfer | Transfer and size limits |
| Approval wait | Business-defined expiration |

Timeouts must be configurable by operation type and environment.

### 5.2 Timeout Propagation

The platform should propagate deadlines through:

- API requests.
- Workflow activities.
- Agent invocations.
- LLM calls.
- Tool execution.
- Integration requests.

A child operation must not outlive the parent execution deadline unless explicitly designed as an independent durable activity.

Cancellation must propagate where supported, but timeout does not prove that a remote operation did not complete.

## 6. Retry Strategy

Retries are necessary for transient failures but can amplify outages.

### 6.1 Retry Rules

Retries must use:

- Bounded attempt counts.
- Exponential backoff.
- Randomized jitter.
- Retryable error classification.
- Operation deadlines.
- Circuit-breaker awareness.
- Idempotency protection.

### 6.2 Retry Classification

| Failure | Retry Recommendation |
|---|---|
| Temporary network interruption | Retry if operation semantics permit |
| HTTP 429 | Respect provider retry guidance |
| HTTP 5xx | Retry within configured limits |
| Invalid request | Do not retry unchanged request |
| Authorization denied | Do not retry automatically |
| Policy denied | Do not retry automatically |
| Credential revoked | Suspend and escalate |
| Validation failure | Correct input before retry |
| Timeout with unknown side-effect outcome | Reconcile before retry |
| Resource not found | Retry only if eventual consistency is expected |

### 6.3 Retry Budget

Retries must consume a defined retry budget.

Example initial limits:

- Maximum three attempts for ordinary transient failures.
- Longer backoff for repeated provider failures.
- No unbounded retry loops.
- Per-tenant retry quotas.
- Per-connector retry limits.

These values are starting points and must be tuned using operational evidence.

## 7. Idempotency and Side-Effect Safety

A retry must not cause duplicate external business operations.

### 7.1 Idempotency Requirements

Sensitive operations must support an idempotency mechanism or an explicit reconciliation strategy.

Examples:

- Creating a pull request.
- Sending a notification.
- Creating a cloud resource.
- Updating a database record.
- Triggering a deployment.
- Submitting a payment or financial operation.

### 7.2 Idempotency Record

Maintain:

- Idempotency key.
- Tenant.
- Execution ID.
- Tool operation.
- Target resource.
- Request checksum.
- Operation status.
- External reference.
- Result reference.
- Creation timestamp.
- Expiration.

### 7.3 Unknown Outcome Handling

When a timeout occurs after an external request:

1. Mark the operation outcome as unknown.
2. Do not blindly submit the operation again.
3. Query the external system using a stable reference or idempotency key.
4. Reconcile the external state.
5. Determine whether the operation completed.
6. Retry only when safe.
7. Record the reconciliation result.

A timeout is not proof of failure.

## 8. Circuit Breakers

Circuit breakers protect the platform from repeatedly calling unhealthy dependencies.

### 8.1 States

```mermaid id="q1z7mr"
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: Failure threshold reached
    Open --> HalfOpen: Recovery interval elapsed
    HalfOpen --> Closed: Probe succeeds
    HalfOpen --> Open: Probe fails
```

### 8.2 Circuit Breaker Scope

Use independent circuit breakers for:

- Each LLM provider and relevant model endpoint.
- Each enterprise connector instance.
- External API destinations.
- Knowledge retrieval services.
- Optional infrastructure dependencies.

Avoid one global breaker for all providers or connectors.

### 8.3 Behavior

When a circuit is open:

- Stop sending normal traffic.
- Return a structured dependency-unavailable result.
- Queue eligible asynchronous work where appropriate.
- Allow controlled health probes.
- Alert when recovery takes too long.

Circuit breakers must not convert an authorization failure into an alternative permission path.

## 9. Bulkheads and Resource Isolation

Bulkheads prevent resource exhaustion in one workload from affecting others.

### 9.1 Isolation Boundaries

Use separate resource pools for:

- API traffic.
- Workflow orchestration.
- Agent execution.
- Integration execution.
- Evaluation.
- Sandbox execution.
- Background maintenance.

### 9.2 Resource Limits

Apply limits for:

- Worker concurrency.
- CPU.
- Memory.
- Connections.
- Queue capacity.
- External requests.
- Model requests.
- Tenant concurrency.
- Execution duration.

### 9.3 Tenant Fairness

Implement tenant-level scheduling and admission controls.

One tenant must not consume all shared worker capacity through excessive concurrent executions or repeated retries.

## 10. Admission Control and Backpressure

Admission control prevents the platform from accepting more work than it can safely process.

### 10.1 Admission Checks

Before creating an execution, evaluate:

- Tenant status.
- User authorization.
- Agent availability.
- Workflow availability.
- Current queue capacity.
- Worker capacity.
- Tenant concurrency quota.
- Budget availability.
- Dependency health.
- Maintenance or emergency restrictions.

### 10.2 Backpressure

When capacity is insufficient:

- Reject work with a clear retryable response.
- Queue work within configured limits.
- Reduce admission rates.
- Prioritize approved workload classes.
- Prevent unlimited queue growth.

The platform must distinguish between:

- Rejected execution.
- Accepted but queued execution.
- Suspended execution.
- Execution blocked by a dependency.

## 11. Graceful Degradation

The platform should preserve available capabilities when noncritical components fail.

### 11.1 Degradation Matrix

| Failure | Available Behavior | Restricted Behavior |
|---|---|---|
| One LLM provider unavailable | Use an approved alternative if policy permits | Calls requiring unavailable capabilities |
| All LLM providers unavailable | Browse historical executions, administer agents | New model-dependent executions |
| Redis unavailable | Continue using durable PostgreSQL state where possible | Cache-dependent performance |
| Knowledge retrieval unavailable | Run only if workflow permits without retrieved context | Workflows requiring verified knowledge |
| Object storage unavailable | Continue metadata operations | Artifact upload and download |
| Connector unavailable | Use unrelated connectors | Operations requiring failed connector |
| Evaluation service unavailable | Existing approved production agents may continue under policy | Releases requiring evaluation |
| Telemetry backend unavailable | Buffer or locally preserve critical telemetry where supported | Full observability |
| Broker unavailable | Read existing state and administer eligible resources | New asynchronous dispatch |
| PostgreSQL unavailable | No unsafe writes; use approved recovery procedures | Most state-changing operations |

### 11.2 Degradation Rules

- Security enforcement must never be bypassed.
- Authorization must remain mandatory.
- High-risk operations must stop if required controls are unavailable.
- Workflows must explicitly declare whether optional dependencies can be skipped.
- Fallback providers must be approved for the same data classification and task.
- Degraded mode must be visible to operators and users.

### 11.3 Fallback Restrictions

An alternative model must not be selected solely because it is available.

The fallback must satisfy:

- Data disclosure policy.
- Model capability requirements.
- Tenant restrictions.
- Security approval.
- Evaluation requirements.
- Cost policy.

## 12. LLM Provider Resilience

LLM providers are external dependencies with variable availability and behavior.

### 12.1 Provider Resilience Controls

- Provider-specific circuit breakers.
- Model-specific timeouts.
- Rate-limit handling.
- Usage quotas.
- Controlled fallback.
- Request correlation.
- Structured error classification.
- Provider health monitoring.
- Cost monitoring.

### 12.2 Model Fallback

Fallback must be defined in an approved model profile.

For example:

```yaml
model_profile:
  name: standard-reasoning
  primary_provider: provider-a
  primary_model: approved-model-a
  fallback:
    enabled: true
    provider: provider-b
    model: approved-model-b
  restrictions:
    require_same_data_classification: true
    require_tenant_approval: true
    require_capability_compatibility: true
```

This is an illustrative configuration, not a production provider selection.

### 12.3 No Silent Model Substitution

Record:

- Requested provider and model.
- Actual provider and model.
- Fallback reason.
- Policy validation.
- Model profile version.
- Execution impact.

If no approved alternative exists, fail safely.

## 13. Enterprise Integration Resilience

Enterprise integrations may be unreliable or rate-limited.

Each connector should have:

- Independent health monitoring.
- Request timeouts.
- Rate limits.
- Circuit breaker.
- Retry policy.
- Idempotency support where available.
- Credential refresh handling.
- Error classification.
- Reconciliation procedures.

### 13.1 Connector Isolation

A failure in one connector must not affect other connectors.

### 13.2 Credential Failures

If credentials expire or are revoked:

- Stop affected operations.
- Do not repeatedly retry authentication failures.
- Alert the connector owner.
- Require authorized credential renewal.
- Resume only after health validation.

### 13.3 External Side Effects

After uncertain outcomes, reconcile before retrying.

Do not automatically repeat deployments, merges, resource creation, or other non-idempotent operations.

## 14. Workflow Resilience and Recovery

Workflow state must be durable and recoverable.

### 14.1 Workflow Recovery

```mermaid id="6d4j2c"
sequenceDiagram
    participant W as Worker
    participant WF as Workflow Engine
    participant DB as PostgreSQL
    participant B as Message Broker
    participant R as Recovery Manager

    W->>WF: Execute activity
    WF->>DB: Persist checkpoint
    WF->>B: Schedule next activity
    W--xWF: Worker crash
    R->>DB: Inspect durable state
    R->>DB: Validate lease and checkpoint
    R->>B: Re-dispatch eligible activity
    B->>W: Deliver activity
    W->>WF: Resume execution
    WF->>DB: Persist new checkpoint
```

### 14.2 Recovery Requirements

- Durable checkpoints.
- Worker leases.
- Fencing tokens.
- Idempotent state transitions.
- Activity status tracking.
- Retry classification.
- External operation reconciliation.
- Version-pinned workflow definitions.
- Recovery audit records.

### 14.3 Workflow Recovery Decisions

Each interrupted activity must be classified as:

- Safe to retry.
- Safe to resume.
- Requires reconciliation.
- Requires human intervention.
- Permanently failed.

Recovery must not assume that all interrupted activities can be replayed.

### 14.4 Human Approval Preservation

Recovery must preserve approval integrity.

An approval must be revalidated before the corresponding side effect.

A workflow restart must not create a new approval implicitly or reuse an expired approval.

## 15. Database Resilience

PostgreSQL is the authoritative persistence layer.

### 15.1 Controls

- High availability configuration.
- Connection pooling.
- Query timeouts.
- Transaction management.
- Backup and point-in-time recovery.
- Replication monitoring.
- Migration validation.
- Connection failure handling.

### 15.2 Database Failure

When PostgreSQL is unavailable:

- Do not accept state changes that cannot be durably recorded.
- Do not execute protected external operations without durable operation tracking.
- Stop or suspend affected workflows.
- Preserve safe read-only capabilities only when consistency can be established.
- Recover from the authoritative database state.

Redis must not become the only source of critical workflow or authorization state.

## 16. Message Broker Resilience

The broker is a dispatch mechanism, not the authoritative workflow database.

### 16.1 Controls

- Durable messages and queues where required.
- Publisher confirms or equivalent.
- Consumer acknowledgements.
- Dead-letter queues.
- Retry limits.
- Idempotent consumers.
- Outbox/inbox patterns.
- Queue monitoring.
- Broker health checks.

### 16.2 Broker Failure

When the broker is unavailable:

- Stop or reject new asynchronous dispatch as appropriate.
- Preserve durable execution records.
- Avoid reporting accepted work as successfully dispatched.
- Recover pending work from durable state and outbox records.
- Deduplicate after broker recovery.

## 17. Cache Resilience

Redis improves performance but must remain optional for critical correctness.

If Redis is unavailable:

- Cache-dependent operations may become slower.
- Durable records remain authoritative.
- Critical authorization decisions must not rely solely on stale cached values.
- Revocation-sensitive cache entries must be invalidated or bypassed.
- The platform may reduce throughput to protect PostgreSQL.

Cache fallback must not introduce tenant data leakage.

## 18. Observability Resilience

Observability failures must not cause unbounded resource consumption or remove required audit evidence.

### 18.1 Telemetry Failure

The platform should:

- Buffer critical operational events within bounded limits.
- Retry delivery with backoff.
- Monitor telemetry backlog.
- Alert on telemetry loss.
- Avoid blocking all execution because a noncritical dashboard backend is unavailable.

### 18.2 Audit Protection

Required audit events must follow a separate durability policy.

If an operation requires an audit record for accountability, the system must not silently execute it when the audit boundary cannot safely persist the required record.

### 18.3 Telemetry Backpressure

Apply:

- Bounded buffers.
- Sampling for eligible telemetry.
- Priority handling for critical signals.
- Queue limits.
- Drop policies for noncritical data.
- Explicit loss metrics.

Audit records must not be silently dropped through the telemetry sampling mechanism.

## 19. Failure Handling Contract

All internal components should return standardized failure information.

### 19.1 Error Categories

- ValidationError.
- AuthenticationError.
- AuthorizationError.
- PolicyDenied.
- DependencyUnavailable.
- RateLimited.
- Timeout.
- Conflict.
- ResourceExhausted.
- ExecutionInterrupted.
- OutcomeUnknown.
- PermanentFailure.

### 19.2 Error Metadata

- Error code.
- Category.
- Retryable flag.
- Correlation ID.
- Execution ID.
- Dependency reference.
- Failure timestamp.
- Safe user-facing message.
- Internal diagnostic reference.

Do not expose secrets, credentials, internal stack traces, or sensitive provider responses to end users.

## 20. Resilience Testing

Resilience must be validated before production and continuously afterward.

### 20.1 Test Categories

| Test | Objective |
|---|---|
| Unit tests | Validate retry and error classification |
| Integration tests | Validate dependency failure behavior |
| Worker crash tests | Validate durable recovery |
| Broker interruption | Validate dispatch recovery |
| Database failover | Validate state consistency |
| Provider outage simulation | Validate LLM degradation |
| Connector outage simulation | Validate integration isolation |
| Load and stress tests | Validate resource limits |
| Soak tests | Identify long-running instability |
| Fault injection | Validate failure boundaries |
| Disaster recovery tests | Validate recovery objectives |

### 20.2 Fault Injection Scenarios

- Kill an agent worker during execution.
- Interrupt broker connectivity.
- Introduce PostgreSQL connection failures.
- Simulate LLM rate limiting.
- Simulate provider timeout after request submission.
- Revoke connector credentials.
- Make object storage unavailable.
- Saturate evaluation workers.
- Delay event delivery.
- Simulate telemetry backend outage.

### 20.3 Safety Assertions

Tests must prove that:

- No duplicate external operation is created.
- No unauthorized fallback occurs.
- No approval is bypassed.
- No tenant context is lost.
- No workflow state is silently discarded.
- No unbounded retry loop occurs.
- No critical audit event is silently lost.
- No recovery uses an incompatible execution definition.

## 21. Operational Resilience Metrics

Proposed metrics:

| Metric | Purpose |
|---|---|
| Dependency availability | Dependency health |
| Circuit breaker state | Failure isolation |
| Retry rate | Transient failure frequency |
| Retry exhaustion | Recovery failure |
| Queue age | Dispatch backlog |
| Queue depth | Workload pressure |
| Worker restart rate | Runtime stability |
| Recovery duration | Workflow restoration |
| Unknown operation outcomes | Side-effect uncertainty |
| Duplicate operation rate | Idempotency effectiveness |
| Provider fallback rate | LLM dependency resilience |
| Connector failure rate | Integration reliability |
| Admission rejection rate | Capacity pressure |
| Telemetry delivery lag | Observability health |
| Audit delivery failure | Accountability risk |

Targets should be defined through SLOs and validated through testing and production measurements.

## 22. Frontend Resilience Capabilities

The operations console should provide:

### Dependency Health

- Service availability.
- Provider status.
- Connector status.
- Database health.
- Broker health.
- Object storage status.

### Execution Recovery

- Interrupted executions.
- Recovery status.
- Retry eligibility.
- Unknown external operation outcomes.
- Manual reconciliation tasks.

### Resilience Operations

- Circuit breaker state.
- Queue saturation.
- Worker availability.
- Backpressure status.
- Degraded service indicators.

### Incident Context

- Affected tenants.
- Affected workflows.
- Related trace IDs.
- Failure reason.
- Recovery actions.
- Audit references.

Operational users must only see and execute actions within their assigned permissions.

## 23. Backend Structure

Proposed module:

```text
backend/src/agent_harness/
└── resilience/
    ├── domain/
    │   ├── failure.py
    │   ├── dependency_health.py
    │   └── recovery_state.py
    ├── timeouts/
    │   └── deadline_manager.py
    ├── retries/
    │   ├── retry_policy.py
    │   └── retry_budget.py
    ├── circuit_breakers/
    │   └── circuit_breaker.py
    ├── bulkheads/
    │   └── resource_isolation.py
    ├── admission/
    │   └── admission_controller.py
    ├── recovery/
    │   ├── recovery_manager.py
    │   └── reconciliation_service.py
    ├── health/
    │   └── dependency_health_service.py
    └── monitoring/
        └── resilience_metrics.py
```

This module provides shared resilience abstractions. Individual domains remain responsible for their own business-state transitions and recovery semantics.

## 24. Resilience Requirements

| ID | Requirement | Priority |
|---|---|---|
| RES-001 | Define explicit failure domains. | Must |
| RES-002 | Configure operation-specific timeouts. | Must |
| RES-003 | Propagate execution deadlines. | Must |
| RES-004 | Support bounded retries with jitter. | Must |
| RES-005 | Classify retryable and permanent failures. | Must |
| RES-006 | Enforce retry budgets. | Must |
| RES-007 | Support idempotency for sensitive operations. | Must |
| RES-008 | Reconcile unknown external operation outcomes. | Must |
| RES-009 | Implement dependency-specific circuit breakers. | Must |
| RES-010 | Isolate independent workloads. | Must |
| RES-011 | Support tenant-level admission control. | Must |
| RES-012 | Implement bounded queue capacity and backpressure. | Must |
| RES-013 | Support approved LLM provider fallback. | Must |
| RES-014 | Prevent silent model substitution. | Must |
| RES-015 | Isolate connector failures. | Must |
| RES-016 | Preserve durable workflow state. | Must |
| RES-017 | Support worker leases and fencing. | Must |
| RES-018 | Support controlled workflow recovery. | Must |
| RES-019 | Prevent unsafe replay of external side effects. | Must |
| RES-020 | Preserve approval integrity during recovery. | Must |
| RES-021 | Define safe database failure behavior. | Must |
| RES-022 | Define broker failure and recovery behavior. | Must |
| RES-023 | Prevent cache failure from compromising correctness. | Must |
| RES-024 | Protect critical audit delivery. | Must |
| RES-025 | Support resilience testing and fault injection. | Must |
| RES-026 | Expose dependency and recovery health. | Should |
| RES-027 | Monitor retry, recovery, and fallback behavior. | Must |
| RES-028 | Support controlled degraded operation. | Must |

## 25. Implementation Roadmap

### Phase 1 — Foundation

- Define standardized error contracts.
- Establish timeout policies.
- Implement retry classification.
- Introduce idempotency standards.
- Add dependency health checks.

### Phase 2 — Failure Isolation

- Implement circuit breakers.
- Introduce worker bulkheads.
- Implement admission control.
- Add backpressure.
- Establish tenant fairness.

### Phase 3 — Durable Recovery

- Implement worker leases and fencing.
- Add workflow recovery.
- Add external operation reconciliation.
- Implement safe broker recovery.
- Validate database recovery behavior.

### Phase 4 — Graceful Degradation

- Define service degradation matrix.
- Implement provider fallback.
- Add connector isolation.
- Add degraded-mode visibility.
- Define audit delivery behavior.

### Phase 5 — Resilience Validation

- Introduce fault injection.
- Run failure scenario tests.
- Validate recovery objectives.
- Perform controlled resilience exercises.
- Establish operational dashboards and runbooks.

## 26. Definition of Done

The platform resilience architecture is production-ready when:

- Failure domains are documented.
- All external calls have explicit timeouts.
- Retries are bounded and classified.
- Sensitive operations have idempotency or reconciliation.
- Circuit breakers are operational.
- Worker pools are isolated.
- Admission control and backpressure are active.
- Workflow state is durable.
- Recovery does not blindly replay external operations.
- LLM fallback is policy-controlled.
- Connector failures are isolated.
- Audit requirements remain protected during degradation.
- Resilience scenarios are tested.
- Operators can inspect dependency health and recovery status.

## 27. Open Decisions

| Decision | Status |
|---|---|
| Initial retry defaults | To validate |
| Circuit breaker implementation | To select |
| Bulkhead isolation technology | To define |
| Dependency health model | To define |
| Broker recovery mechanism | To validate |
| Worker fencing implementation | To define |
| LLM fallback policy | Per tenant and model profile |
| Recovery automation boundaries | To approve |
| Fault injection tooling | To select |
| Production resilience exercise frequency | To define |

---

**Architecture decision:** The Agent Harness will implement resilience as a shared platform capability using bounded retries, timeouts, circuit breakers, bulkheads, admission control, backpressure, durable workflow recovery, and controlled degradation. Security and authorization remain mandatory during all failure conditions. External side effects must be reconciled before uncertain operations are retried.
