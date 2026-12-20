# Workflow Orchestration Architecture

**Document ID:** DOC-44  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Solution Architecture  
**Related Documents:**
- Architecture Overview
- Component Architecture
- Agent Runtime Architecture
- Event-Driven Architecture & Messaging Standards
- Database Architecture & Persistence Strategy
- API Architecture & Standards
- Identity and Access Management Architecture
- Guardrails Architecture
- Audit Logging & Compliance Architecture
- LLM Gateway & Model Management Architecture

---

## 1. Purpose

This document defines the architecture of the Workflow Orchestration capability within the Agent Harness.

The Workflow Engine coordinates agents, activities, tools, integrations, and human tasks to execute business processes reliably.

It provides:

- Workflow definition and version management.
- Workflow execution and state management.
- Sequential, conditional, and parallel execution.
- Agent invocation and handoffs.
- Human approval and intervention.
- Retry, timeout, cancellation, and recovery.
- Durable checkpoints and execution history.
- Policy enforcement and resource limits.
- Workflow-level observability and explainability.

The Workflow Engine must support long-running, asynchronous, multi-agent processes.

## 2. Architectural Principles

1. **Durability:** workflow progress must survive worker crashes and service restarts.
2. **Framework independence:** workflow contracts must not depend on a particular agent framework.
3. **Explicit state:** workflow transitions must be validated and auditable.
4. **Secure execution:** every agent invocation and external operation must pass through authorized execution boundaries.
5. **Idempotency:** repeated message delivery must not create uncontrolled duplicate side effects.
6. **Human accountability:** sensitive operations must support explicit human approval.
7. **Version consistency:** running executions must remain associated with their original workflow and agent versions.
8. **Observability:** every workflow operation must be traceable.
9. **Resource governance:** workflow execution must respect tenant quotas, budgets, and operational limits.
10. **Controlled extensibility:** new workflow capabilities must be introduced through stable contracts.

## 3. Architectural Boundaries

### 3.1 Workflow Engine

The Workflow Engine owns:

- Workflow definition loading and validation.
- Workflow version selection.
- Workflow execution state.
- Step scheduling and transitions.
- Dependency resolution.
- Agent and activity invocation.
- Parallel execution coordination.
- Human task creation and resumption.
- Retry and timeout policies.
- Checkpoint management.
- Workflow cancellation and recovery.
- Workflow-level execution history.

### 3.2 Agent Runtime

The Agent Runtime owns:

- Agent definition loading.
- Agent instructions and context.
- Model invocation through the LLM Gateway.
- Agent reasoning and execution loop.
- Tool request generation.
- Structured agent output.

The Workflow Engine invokes agents through an `AgentExecutor` contract. It does not implement agent reasoning itself.

### 3.3 Tool Execution Gateway

The Tool Execution Gateway owns:

- Tool registration and discovery.
- Tool argument validation.
- Authorization.
- Policy enforcement.
- Credential resolution.
- External operation execution.
- Tool result normalization.
- Tool execution audit records.

The Workflow Engine must not bypass this gateway.

### 3.4 Message Broker

The message broker transports commands and events.

It does not own workflow state or business decisions.

The Workflow Engine remains responsible for determining which step should execute next.

### 3.5 Integration Layer

The Integration Layer provides controlled connectivity to enterprise systems. Workflow activities access external systems through approved integration contracts.

### 3.6 Separation of Responsibilities

| Component | Responsibility |
|---|---|
| Workflow Engine | Coordinates process execution |
| Agent Runtime | Executes an individual agent |
| LLM Gateway | Provides governed model access |
| Tool Execution Gateway | Enforces tool execution authorization |
| Integration Layer | Connects to external systems |
| Message Broker | Transports commands and events |
| PostgreSQL | Stores durable workflow state |
| Redis | Supports transient coordination and caching |
| OpenTelemetry | Provides execution telemetry |

## 4. High-Level Architecture

```mermaid
flowchart TB
    UI["React Frontend"]
    API["FastAPI Control Plane"]
    AUTH["IAM and Policy Services"]

    subgraph ORCH["Workflow Orchestration"]
        REG["Workflow Registry"]
        VALID["Definition Validator"]
        ENGINE["Workflow Engine"]
        STATE["State Manager"]
        SCHED["Step Scheduler"]
        HUMAN["Human Task Manager"]
    end

    BROKER["Message Broker"]
    WORKERS["Workflow Workers"]
    RUNTIME["Agent Runtime"]
    TOOL["Tool Execution Gateway"]
    INT["Enterprise Integration Layer"]
    LLM["LLM Gateway"]

    DB[("PostgreSQL")]
    REDIS[("Redis")]
    OBJ[("Object Storage")]
    OBS["Observability and Audit"]

    UI --> API
    API --> AUTH
    API --> REG
    API --> ENGINE

    REG --> VALID
    ENGINE --> STATE
    ENGINE --> SCHED
    ENGINE --> HUMAN

    SCHED --> BROKER
    BROKER --> WORKERS
    WORKERS --> ENGINE

    ENGINE --> RUNTIME
    RUNTIME --> LLM
    RUNTIME --> TOOL
    TOOL --> INT

    ENGINE --> AUTH
    TOOL --> AUTH

    STATE --> DB
    ENGINE --> REDIS
    ENGINE --> OBJ

    ENGINE --> OBS
    RUNTIME --> OBS
    TOOL --> OBS
```

The diagram represents logical responsibilities. Production deployment may distribute these components across separate services and worker pools.

## 5. Workflow Definition Model

Workflow definitions describe the process to execute.

They are declarative, versioned, validated, and immutable after publication.

A definition describes:

- Workflow identity.
- Name and description.
- Version.
- Input and output contracts.
- Execution steps.
- Step dependencies.
- Routing conditions.
- Retry and timeout policies.
- Approval requirements.
- Resource limits.
- Required capabilities.
- Error-handling behavior.

### 5.1 Definition Format

YAML or JSON can be used for workflow definitions.

Example:

```yaml
id: software-delivery
name: Software Delivery Workflow
version: "1.0.0"

description: >
  Implements a change, reviews it, and requests
  human approval before merging.

input:
  schema:
    type: object
    required:
      - repository
      - requirement

steps:
  - id: implementation
    type: agent
    agent: developer-agent
    agent_version: "1.0.0"

  - id: review
    type: agent
    agent: code-review-agent
    agent_version: "1.0.0"
    depends_on:
      - implementation

  - id: approval
    type: human_approval
    depends_on:
      - review

  - id: merge
    type: activity
    activity: repository.merge
    depends_on:
      - approval
    requires_approval: true

limits:
  max_duration_seconds: 3600
  max_parallel_steps: 3
  max_retries: 3
```

This example is illustrative. The final schema must define supported step types, expressions, validation rules, and policy semantics.

Definitions must not contain arbitrary Python code, shell commands, or executable scripts.

### 5.2 Definition Validation

Before publication, the platform validates:

- Schema correctness.
- Unique step identifiers.
- Valid dependency references.
- No invalid dependency cycles.
- Supported step types.
- Agent and activity references.
- Version compatibility.
- Input and output contracts.
- Retry and timeout configuration.
- Required permissions.
- Resource limits.
- Approval requirements.

Invalid definitions cannot be published.

### 5.3 Version Management

Workflow definitions use immutable versions.

For example:

- `software-delivery:1.0.0`
- `software-delivery:1.1.0`
- `software-delivery:2.0.0`

Each execution records:

- Workflow definition ID and version.
- Workflow engine implementation and version.
- Agent definition versions.
- Relevant policy versions.
- Tool and integration contract versions.
- Model configuration references.

Publishing a new workflow version must not silently change existing executions.

## 6. Workflow Execution Contracts

The implementation should expose framework-independent domain contracts.

### 6.1 WorkflowDefinition

Represents a published workflow specification.

Important fields:

- `id`
- `name`
- `version`
- `input_schema`
- `output_schema`
- `steps`
- `policies`
- `limits`
- `created_at`
- `published_at`

### 6.2 WorkflowExecution

Represents one execution instance.

Important fields:

- `id`
- `tenant_id`
- `workflow_id`
- `workflow_version`
- `status`
- `initiated_by`
- `input_reference`
- `output_reference`
- `engine_version`
- `policy_version`
- `started_at`
- `completed_at`
- `correlation_id`

### 6.3 WorkflowStep

Represents an individual step.

Important fields:

- `id`
- `execution_id`
- `step_definition_id`
- `step_type`
- `status`
- `attempt`
- `input_reference`
- `output_reference`
- `started_at`
- `completed_at`
- `error_code`

### 6.4 Activity

An activity represents a unit of work executed by an external or internal worker.

Examples:

- Agent invocation.
- Repository operation.
- Data retrieval.
- Document generation.
- Notification.
- External API request.

Activities must have explicit input and output contracts.

### 6.5 HumanTask

Represents a task requiring human intervention.

Examples:

- Approve a repository merge.
- Review generated architecture.
- Confirm a high-impact business decision.
- Resolve an execution exception.

### 6.6 Compensation

Represents a corrective action associated with a completed activity.

Compensation is used where a business operation can be meaningfully reversed or counteracted.

Not every operation is reversible.

## 7. Workflow State Machine

The Workflow Engine must maintain explicit, validated execution states.

### 7.1 Workflow-Level States

| State | Meaning |
|---|---|
| CREATED | Execution record created |
| VALIDATING | Input and execution requirements being validated |
| QUEUED | Accepted and awaiting execution |
| RUNNING | Workflow is actively progressing |
| WAITING_FOR_AGENT | Waiting for an agent activity |
| WAITING_FOR_TOOL | Waiting for a tool or integration activity |
| WAITING_FOR_APPROVAL | Waiting for a human decision |
| RETRYING | Waiting for a permitted retry |
| CANCELLING | Cancellation is being coordinated |
| COMPLETED | Workflow completed successfully |
| FAILED | Workflow failed |
| CANCELLED | Workflow cancellation completed |
| TIMED_OUT | Execution exceeded its permitted duration |

### 7.2 State Transition Rules

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> VALIDATING
    VALIDATING --> QUEUED
    VALIDATING --> FAILED

    QUEUED --> RUNNING
    RUNNING --> WAITING_FOR_AGENT
    WAITING_FOR_AGENT --> RUNNING

    RUNNING --> WAITING_FOR_TOOL
    WAITING_FOR_TOOL --> RUNNING

    RUNNING --> WAITING_FOR_APPROVAL
    WAITING_FOR_APPROVAL --> RUNNING

    RUNNING --> RETRYING
    RETRYING --> QUEUED
    RETRYING --> FAILED

    RUNNING --> COMPLETED
    RUNNING --> FAILED

    CREATED --> CANCELLING
    QUEUED --> CANCELLING
    RUNNING --> CANCELLING
    WAITING_FOR_AGENT --> CANCELLING
    WAITING_FOR_TOOL --> CANCELLING
    WAITING_FOR_APPROVAL --> CANCELLING

    CANCELLING --> CANCELLED

    RUNNING --> TIMED_OUT
    WAITING_FOR_AGENT --> TIMED_OUT
    WAITING_FOR_TOOL --> TIMED_OUT
    WAITING_FOR_APPROVAL --> TIMED_OUT

    COMPLETED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
    TIMED_OUT --> [*]
```

The state machine is illustrative. The implementation must define every permitted transition, including cancellation and timeout behavior for each active state.

Terminal states must not be changed by ordinary worker processing.

A separate administrative recovery operation may be provided with explicit authorization and audit history.

### 7.3 Step-Level States

Step states are distinct from workflow states.

Recommended step states:

- PENDING
- READY
- RUNNING
- WAITING
- RETRYING
- COMPLETED
- FAILED
- SKIPPED
- CANCELLED
- COMPENSATING
- COMPENSATED

The workflow status is derived from the state of its steps, pending human tasks, and outstanding operations.

## 8. Workflow Execution Patterns

The Workflow Engine should support the following patterns.

### 8.1 Sequential Execution

Steps execute in dependency order.

Example:

```text
Requirements Analysis
        |
        v
Architecture Design
        |
        v
Implementation
        |
        v
Code Review
```

### 8.2 Conditional Execution

A transition depends on a validated condition.

Example:

```text
Code Review
     |
     v
Review Result
   /    \
Pass    Fail
 |       |
 v       v
Approval Revision
```

Conditions should use a restricted, deterministic expression language.

They must not execute arbitrary code.

### 8.3 Parallel Execution

Independent activities execute concurrently.

Example:

```text
          Start
            |
      +-----+-----+
      |     |     |
      v     v     v
   Security Cost  Quality
   Review  Review Review
      |     |     |
      +-----+-----+
            |
            v
        Aggregation
```

The engine must support:

- Bounded parallelism.
- Independent task tracking.
- Fan-out and fan-in.
- Partial failure handling.
- Cancellation of unnecessary outstanding work.

### 8.4 Subworkflows

A workflow can invoke another published workflow.

The subworkflow must have:

- Explicit input and output contracts.
- Its own execution ID.
- A parent execution reference.
- Independent state and history.
- Defined cancellation and failure propagation.

### 8.5 Loops

Loops are permitted only with explicit limits.

Examples:

- Retry implementation after review feedback.
- Repeat validation after corrections.
- Iterate over a bounded collection of repositories.

Every loop must define termination conditions and maximum iterations.

### 8.6 Human-in-the-Loop

Human tasks pause workflow progression until an authorized action is received.

The platform must support:

- Approval.
- Rejection.
- Request for changes.
- Assignment and reassignment.
- Escalation.
- Expiration.
- Cancellation.

## 9. Agent Invocation and Handoffs

An agent invocation is a workflow activity.

The Workflow Engine must invoke agents through the `AgentExecutor` interface.

It must not directly import framework-specific agent implementations into workflow definitions.

### 9.1 Agent Invocation Contract

A conceptual contract:

```python
class AgentExecutor(Protocol):

    async def execute(
        self,
        request: AgentExecutionRequest,
    ) -> AgentExecutionResult:
        ...
```

The request should include:

- Execution ID.
- Workflow ID.
- Step ID.
- Agent ID and pinned version.
- Tenant context.
- Initiating user context.
- Authorized capabilities.
- Input references.
- Resource limits.
- Correlation and trace identifiers.

The result should include:

- Execution status.
- Structured output.
- Artifact references.
- Usage information.
- Error information.
- Trace reference.

### 9.2 Handoff Rules

When one agent hands work to another:

1. The current agent completes its assigned responsibility.
2. The output is validated against its contract.
3. The Workflow Engine evaluates the next transition.
4. The next agent is invoked with explicitly authorized context.
5. The new agent receives only the information required for its task.

Agents must not share unrestricted mutable memory.

### 9.3 Context Propagation

Context may include:

- Business requirements.
- Approved artifacts.
- Execution metadata.
- Relevant previous results.
- Resource and policy references.

Large artifacts should be stored in object storage and passed by reference.

Sensitive data must be minimized and governed by data classification and access policy.

## 10. Durable Execution and Recovery

Durability is a core requirement.

A workflow must not depend on the memory of a particular worker process.

### 10.1 Persistence

Persist:

- Workflow execution state.
- Step execution state.
- Checkpoints.
- Pending activities.
- Retry metadata.
- Human tasks.
- Timers and deadlines.
- Event history.
- External operation references.

PostgreSQL is the durable system of record.

Redis may be used for transient coordination, caching, and short-lived locks, but not as the only storage for critical workflow state.

### 10.2 Worker Failure

If a worker crashes:

1. Its execution lease expires.
2. A recovery process identifies unfinished work.
3. The engine determines whether the activity is safe to retry.
4. The step is rescheduled or moved to a failure state.
5. State transitions and recovery actions are recorded.

Use leases with fencing tokens or equivalent ownership controls to prevent stale workers from committing state after ownership has changed.

### 10.3 Checkpoints

Checkpoints must capture enough durable state to resume safely.

A checkpoint should include:

- Workflow execution ID.
- Workflow and engine versions.
- Step states.
- Completed activity references.
- Pending activity references.
- Required context references.
- State revision.
- Timestamp.

Checkpoints must not contain unprotected credentials or unrestricted sensitive content.

### 10.4 At-Least-Once Delivery

The messaging infrastructure may deliver an event more than once.

Therefore:

- Every activity must have an idempotency key.
- Consumers must deduplicate messages.
- State updates must use optimistic concurrency or equivalent protection.
- External operations must be reconciled before retrying when their outcome is uncertain.

Never assume that receiving a timeout means the external operation did not succeed.

### 10.5 Transactional Outbox

Use a transactional outbox when a workflow state transition must reliably publish an event.

The workflow state change and outbox record should be committed in the same database transaction.

A dispatcher publishes pending records to the broker.

Consumers should use inbox or equivalent deduplication mechanisms.

## 11. Retry, Timeout, and Error Handling

### 11.1 Retry Policy

Retry policies must be explicit and bounded.

Supported options:

- Maximum attempts.
- Exponential backoff.
- Maximum backoff.
- Retryable error categories.
- Jitter.
- Overall deadline.

Do not retry every failure.

Examples:

| Failure | Suggested behavior |
|---|---|
| Temporary provider outage | Retry with backoff |
| Rate limit | Retry according to provider guidance |
| Invalid input | Fail without retry |
| Authorization denied | Fail and audit |
| Tool argument validation failure | Fail or request correction |
| Human rejection | Follow rejection transition |
| Unknown external operation outcome | Reconcile before retry |
| Worker crash | Recover using durable state |

### 11.2 Timeout Types

Support separate timeouts for:

- Workflow execution.
- Individual step.
- Agent invocation.
- LLM request.
- Tool execution.
- Human approval.
- External integration.

Timeout behavior must be defined per operation.

### 11.3 Error Classification

Recommended categories:

- VALIDATION_ERROR
- AUTHORIZATION_ERROR
- POLICY_VIOLATION
- RESOURCE_LIMIT_EXCEEDED
- PROVIDER_ERROR
- INTEGRATION_ERROR
- AGENT_EXECUTION_ERROR
- WORKER_FAILURE
- TIMEOUT
- HUMAN_REJECTION
- INTERNAL_ERROR

Error responses should not expose credentials, raw secrets, internal stack traces, or sensitive provider details to unauthorized users.

## 12. Cancellation

Cancellation is a coordinated process, not simply a database status update.

The engine must:

1. Verify cancellation authorization.
2. Mark the execution as CANCELLING.
3. Prevent new steps from being scheduled.
4. Signal active workers.
5. Cancel cancellable activities.
6. Reconcile non-cancellable external operations.
7. Persist final step states.
8. Mark the workflow CANCELLED when safe.

Some external operations may already have completed.

Cancellation cannot guarantee rollback of an external side effect.

The execution history must distinguish cancellation requested, cancellation acknowledged, and final cancellation outcome.

## 13. Human Approval Architecture

Human approval is a first-class workflow capability.

### 13.1 Approval Requirements

An approval request must define:

- Requested action.
- Target resource.
- Relevant operation parameters.
- Requesting user or agent.
- Workflow and execution IDs.
- Required approver role.
- Expiration.
- Evidence and artifact references.

### 13.2 Approval Binding

Approval must be bound to the exact operation being authorized.

For example, repository merge approval should reference:

- Tenant.
- Repository.
- Pull request.
- Exact commit SHA.
- Requested operation.
- Approval decision.
- Approver identity.
- Timestamp.
- Expiration.

If the commit changes after approval, the approval is invalidated and review must be repeated.

### 13.3 Separation of Duties

An agent must not approve its own sensitive operation.

Where required by organizational policy, the requester and approver must be different identities.

Approval does not bypass enterprise controls such as repository branch protection.

### 13.4 Approval Flow

```mermaid
sequenceDiagram
    participant W as Workflow Engine
    participant P as Policy Engine
    participant H as Human Task Service
    participant U as Approver
    participant T as Tool Gateway
    participant E as Enterprise System

    W->>P: Evaluate approval requirement
    P-->>W: Approval required
    W->>H: Create approval task
    W->>W: Suspend workflow
    U->>H: Submit decision
    H->>P: Validate approver authority
    P-->>H: Decision permitted
    H->>W: Approval result
    W->>P: Revalidate operation and policy
    P-->>W: Authorization decision
    W->>T: Execute approved operation
    T->>E: Perform operation
    E-->>T: Operation result
    T-->>W: Activity result
    W->>W: Persist completion
```

The Tool Execution Gateway must independently enforce authorization at execution time.

## 14. Compensation and Saga Pattern

Some workflows involve multiple external side effects.

A failure after partial completion may require compensation.

Example:

```text
Create Cloud Resource
        |
        v
Configure Resource
        |
        v
Register Resource
        |
        v
Validation Fails
        |
        v
Compensate Registration
        |
        v
Delete Resource
```

Each compensatable activity may define a compensation operation.

Important rules:

- Compensation is not equivalent to a database rollback.
- Compensation can fail.
- Some actions cannot be reversed.
- Compensation requires authorization.
- Compensation must be auditable.
- Compensation must be idempotent where possible.
- Human intervention may be required.

The workflow must record both original and compensating operations.

## 15. Workflow Security and Guardrails

The Workflow Engine is a policy enforcement consumer.

It must not assume that an agent will follow its instructions.

### 15.1 Execution Authorization

Before scheduling an activity, validate:

- Tenant access.
- User permissions.
- Workflow permissions.
- Agent permissions.
- Activity permissions.
- Resource-level authorization.
- Required approval.
- Current policy version.

The Tool Execution Gateway must independently authorize actual tool operations.

### 15.2 Resource Limits

Every workflow must have enforceable limits.

Examples:

| Limit | Example |
|---|---:|
| Maximum duration | 60 minutes |
| Maximum parallel steps | 5 |
| Maximum loop iterations | 10 |
| Maximum retry attempts | 3 |
| Maximum agent invocations | 20 |
| Maximum tool calls | 50 |
| Maximum workflow cost | $10 |

These are illustrative defaults, not approved production quotas.

Tenant and platform policies may override defaults within centrally governed boundaries.

### 15.3 Other Controls

- Default-deny execution.
- Tenant isolation.
- Bounded delegation.
- Restricted subworkflow depth.
- Approval gates for sensitive operations.
- Trusted tenant context.
- Secure artifact access.
- Policy version recording.
- Audit of state transitions.
- Fail-closed behavior for protected actions when required policy services are unavailable.

## 16. Workflow Events and API Integration

Workflow events support monitoring, external integrations, and frontend updates.

### 16.1 Lifecycle Events

Recommended events:

- `workflow.execution.created`
- `workflow.execution.queued`
- `workflow.execution.started`
- `workflow.step.started`
- `workflow.step.completed`
- `workflow.step.failed`
- `workflow.approval.required`
- `workflow.approval.completed`
- `workflow.execution.retrying`
- `workflow.execution.cancelled`
- `workflow.execution.completed`
- `workflow.execution.failed`

Events must use the common event envelope defined in the Event-Driven Architecture document.

### 16.2 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/workflows` | Create workflow draft |
| GET | `/api/v1/workflows` | List workflows |
| GET | `/api/v1/workflows/{id}` | Get workflow |
| POST | `/api/v1/workflows/{id}/versions` | Create new version |
| POST | `/api/v1/workflows/{id}/publish` | Publish workflow |
| POST | `/api/v1/executions` | Start execution |
| GET | `/api/v1/executions/{id}` | Get execution |
| GET | `/api/v1/executions/{id}/steps` | List steps |
| POST | `/api/v1/executions/{id}/cancel` | Request cancellation |
| GET | `/api/v1/executions/{id}/events` | Stream execution events |

Human approval APIs should be defined in the Human Task and Approval domain.

### 16.3 Frontend Integration

The frontend should provide:

- Workflow catalog.
- Workflow definition editor.
- Version history.
- Workflow execution view.
- Execution timeline.
- Step-level details.
- Human approval inbox.
- Failure and retry information.
- Execution cancellation.
- Trace and artifact navigation.

Use Server-Sent Events for live execution updates initially.

The frontend must use platform APIs rather than directly accessing workers, brokers, or orchestration frameworks.

## 17. Observability and Explainability

Each workflow execution must have a traceable history.

Record:

- Workflow state transitions.
- Step scheduling decisions.
- Agent invocations.
- Tool execution references.
- Policy decisions.
- Approval requests and decisions.
- Retry attempts.
- Checkpoints.
- Compensation operations.
- Cancellation requests.
- Final execution outcome.

Use a shared trace ID across workflow, agent, LLM, and tool operations.

Explainability should provide structured information about:

- Why a step was selected.
- Which condition caused a route to be taken.
- Why an approval was required.
- Which policy permitted or denied an operation.
- Why a retry or recovery action occurred.

Do not attempt to capture or expose hidden model chain-of-thought.

Store structured decision explanations, reason codes, policy outcomes, and evidence references instead.

## 18. Persistence Model

Recommended logical entities:

| Entity | Purpose |
|---|---|
| workflow_definitions | Workflow identity and metadata |
| workflow_versions | Immutable published definitions |
| workflow_executions | Execution instances |
| workflow_steps | Individual step instances |
| workflow_transitions | State transition history |
| workflow_checkpoints | Durable execution checkpoints |
| workflow_activities | Activity execution records |
| workflow_timers | Durable timeout and scheduling records |
| workflow_handoffs | Agent handoff references |
| human_tasks | Human intervention tasks |
| workflow_compensations | Compensation history |
| workflow_events | Durable workflow event history |
| workflow_artifacts | Artifact references |

All tenant-owned records must have appropriate tenant identifiers and access controls.

Large artifacts should be stored in object storage, not embedded directly in workflow records.

## 19. Framework Independence

The Workflow Engine must expose a stable contract independent of orchestration and agent frameworks.

Conceptual interface:

```python
class WorkflowEngine(Protocol):

    async def start(
        self,
        request: WorkflowStartRequest,
    ) -> WorkflowExecutionResult:
        ...

    async def get_execution(
        self,
        execution_id: str,
    ) -> WorkflowExecution:
        ...

    async def cancel(
        self,
        execution_id: str,
        reason: str,
    ) -> None:
        ...

    async def resume(
        self,
        execution_id: str,
        event: WorkflowResumeEvent,
    ) -> None:
        ...
```

The implementation must separate:

- Workflow orchestration contracts.
- Agent execution contracts.
- Persistence contracts.
- Messaging contracts.
- Policy enforcement contracts.

### 19.1 Initial Technology Strategy

Use the selected LangGraph ecosystem initially where it provides value, but keep the platform's workflow domain contracts independent.

Important distinction:

- The Agent Runtime adapter handles framework-specific agent execution.
- The Workflow Engine adapter handles framework-specific workflow orchestration, if a framework is used for that purpose.
- These are separate integration points even if the same framework provides capabilities for both.

Do not make the core domain dependent on LangGraph APIs.

### 19.2 Durable Orchestration Decision

Evaluate whether the initial implementation requires a dedicated durable workflow engine such as Temporal.

Decision criteria:

- Long-running workflow support.
- Durable timers.
- Recovery guarantees.
- Human task support.
- Operational complexity.
- Developer experience.
- Deployment and licensing.
- Integration with the chosen agent runtime.

Avoid implementing overlapping orchestration engines without a clear boundary.

## 20. Backend Module Structure

Suggested structure:

```text
backend/src/agent_harness/
├── workflow_orchestration/
│   ├── domain/
│   │   ├── workflow_definition.py
│   │   ├── workflow_execution.py
│   │   ├── workflow_step.py
│   │   ├── workflow_transition.py
│   │   ├── workflow_activity.py
│   │   ├── workflow_event.py
│   │   └── workflow_status.py
│   │
│   ├── application/
│   │   ├── start_workflow.py
│   │   ├── cancel_workflow.py
│   │   ├── resume_workflow.py
│   │   ├── schedule_step.py
│   │   ├── recover_execution.py
│   │   └── handle_activity_result.py
│   │
│   ├── engine/
│   │   ├── workflow_engine.py
│   │   ├── state_machine.py
│   │   ├── dependency_resolver.py
│   │   ├── execution_scheduler.py
│   │   ├── retry_manager.py
│   │   └── checkpoint_manager.py
│   │
│   ├── definitions/
│   │   ├── loader.py
│   │   ├── validator.py
│   │   ├── version_manager.py
│   │   └── schema/
│   │
│   ├── activities/
│   │   ├── activity_executor.py
│   │   ├── agent_activity.py
│   │   └── integration_activity.py
│   │
│   ├── human_tasks/
│   │   ├── task_manager.py
│   │   └── approval_handler.py
│   │
│   ├── persistence/
│   │   ├── repositories.py
│   │   └── models.py
│   │
│   ├── messaging/
│   │   ├── publisher.py
│   │   ├── consumer.py
│   │   └── outbox_dispatcher.py
│   │
│   ├── adapters/
│   │   └── orchestration/
│   │
│   └── api/
│       ├── routes.py
│       └── schemas.py
```

The structure is a logical starting point. It should be aligned with the broader backend bounded-context structure before implementation.

## 21. Testing Strategy

### 21.1 Unit Tests

Test:

- Workflow definition validation.
- State transition rules.
- Dependency resolution.
- Conditional routing.
- Retry decisions.
- Timeout behavior.
- Cancellation.
- Compensation eligibility.
- Resource limit enforcement.

### 21.2 Integration Tests

Test:

- PostgreSQL persistence.
- Broker publishing and consumption.
- Transactional outbox.
- Agent Runtime integration.
- Tool Gateway integration.
- Human task creation and resumption.
- Checkpoint persistence.
- Worker lease and recovery behavior.

### 21.3 Resilience Tests

Simulate:

- Worker crashes.
- Duplicate message delivery.
- Broker outage.
- Database outage.
- LLM provider timeout.
- Integration service timeout.
- Stale worker ownership.
- Interrupted human approval.
- Partial external operation completion.

### 21.4 Security Tests

Validate:

- Cross-tenant execution access.
- Unauthorized workflow starts.
- Unauthorized cancellation.
- Agent privilege escalation attempts.
- Approval bypass attempts.
- Reuse of expired approvals.
- Approval invalidation after resource changes.
- Policy service failure behavior.
- Unauthorized artifact access.

### 21.5 End-to-End Tests

Build representative workflows:

1. Simple sequential agent workflow.
2. Conditional workflow.
3. Parallel agent workflow.
4. Human approval workflow.
5. Retry and recovery workflow.
6. Multi-agent handoff workflow.
7. External side-effect workflow with compensation.

## 22. Non-Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| WFL-001 | Workflow execution must be asynchronous | Must |
| WFL-002 | Workflow state must be durable | Must |
| WFL-003 | Workflow definitions must be versioned | Must |
| WFL-004 | Running executions must remain pinned to versions | Must |
| WFL-005 | Workflow state transitions must be validated | Must |
| WFL-006 | Sequential execution must be supported | Must |
| WFL-007 | Conditional routing must be supported | Must |
| WFL-008 | Bounded parallel execution must be supported | Must |
| WFL-009 | Agent invocation must use the Agent Runtime contract | Must |
| WFL-010 | Human approval gates must be supported | Must |
| WFL-011 | Retries must be bounded and configurable | Must |
| WFL-012 | Workflow and step timeouts must be supported | Must |
| WFL-013 | Workflow cancellation must be supported | Must |
| WFL-014 | Worker failure recovery must be supported | Must |
| WFL-015 | Duplicate message delivery must be handled safely | Must |
| WFL-016 | Activity execution must support idempotency | Must |
| WFL-017 | Workflow execution must be observable | Must |
| WFL-018 | Workflow authorization must be enforced | Must |
| WFL-019 | Workflow resource limits must be enforced | Must |
| WFL-020 | Tenant isolation must be enforced | Must |
| WFL-021 | Subworkflows should be supported | Should |
| WFL-022 | Compensation should be supported where applicable | Should |
| WFL-023 | Workflow execution must support structured explainability | Must |
| WFL-024 | Workflow contracts must remain framework-independent | Must |
| WFL-025 | Workflow state changes must be auditable | Must |

## 23. Implementation Roadmap

### Phase 1 — Workflow Foundation

- Define workflow domain contracts.
- Implement definition schema and validation.
- Implement immutable workflow versions.
- Implement execution and step persistence.
- Implement basic state machine.
- Implement sequential execution.

### Phase 2 — Agent Orchestration

- Integrate Agent Runtime.
- Add agent activities.
- Add explicit input/output contracts.
- Implement agent handoffs.
- Add workflow-level tracing.

### Phase 3 — Reliability

- Integrate message broker.
- Implement durable scheduling.
- Add retries and timeouts.
- Implement idempotency.
- Add checkpoint and recovery mechanisms.
- Add cancellation.

### Phase 4 — Advanced Orchestration

- Add conditional routing.
- Add bounded parallel execution.
- Add subworkflows.
- Add bounded loops.
- Add compensation support.

### Phase 5 — Human Governance

- Implement human tasks.
- Add approval inbox.
- Bind approvals to exact operations.
- Implement expiration and invalidation.
- Add separation-of-duties enforcement.

### Phase 6 — Production Hardening

- Complete tenant isolation.
- Add workflow quotas and budgets.
- Complete resilience and security testing.
- Add operational dashboards.
- Validate backup and disaster recovery.
- Perform load and failure-injection testing.

## 24. Definition of Done

The Workflow Orchestration capability is ready for production consideration when:

- Workflow definitions are schema-validated and versioned.
- Published versions are immutable.
- Executions and steps have durable state.
- State transitions are validated.
- Long-running workflows do not depend on API process memory.
- Agent execution uses the Agent Runtime contract.
- Tool execution uses the Tool Execution Gateway.
- Retries and timeouts are bounded.
- Duplicate messages are safely handled.
- Worker crashes can be recovered safely.
- Cancellation behavior is defined and tested.
- Human approvals are bound to exact operations.
- Sensitive actions are independently authorized.
- Workflow activity and state transitions are auditable.
- Workflow execution is traceable end to end.
- Tenant quotas and resource limits are enforced.
- Recovery, security, and end-to-end tests pass.

## 25. Open Architecture Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-WFL-001 | Select durable orchestration implementation | Open |
| ADR-WFL-002 | Define workflow definition schema | Open |
| ADR-WFL-003 | Select conditional expression language | Open |
| ADR-WFL-004 | Define checkpoint storage strategy | Open |
| ADR-WFL-005 | Define workflow timer implementation | Open |
| ADR-WFL-006 | Define compensation contract | Open |
| ADR-WFL-007 | Define parallel execution limits | Open |
| ADR-WFL-008 | Define workflow event retention | Open |

## 26. Final Architecture Decision

The Workflow Engine is a core platform capability responsible for durable business-process orchestration.

It must coordinate agents, tools, integrations, and human tasks through explicit contracts and controlled execution boundaries.

The platform will initially prioritize a small, reliable set of workflow capabilities: sequential execution, agent invocation, explicit state management, human approval, bounded retries, and durable recovery.

Advanced orchestration patterns will be introduced incrementally.

**The key architectural rule is that agents perform specialized work, while the Workflow Engine controls the process, state, permissions, and progression of that work.**
