# INT-034 — Enterprise Integration Workflow Orchestration, Process Automation & Cross-System Coordination Architecture

**Document ID:** INT-034  
**Domain:** Enterprise Integration  
**Status:** Architecture Baseline — Proposed  
**Version:** 1.0  
**Audience:** Solution Architects, Platform Architects, Backend Engineers, Integration Engineers, Security Engineers, DevOps/SRE

---

## 1. Executive Summary

Enterprise business processes frequently span multiple systems, teams, APIs and operational boundaries.

Examples include:

- Customer onboarding.
- Employee onboarding.
- Purchase order processing.
- Invoice approval.
- Incident management.
- Data pipeline coordination.
- Customer service automation.
- Application provisioning.
- AI-assisted software delivery.

These processes require more than executing individual API calls.

They need a coordination capability that can:

- Define business processes.
- Coordinate activities across enterprise systems.
- Manage conditional decisions.
- Execute parallel operations.
- Handle long-running tasks.
- Integrate human approvals.
- Recover from failures.
- Track execution progress.
- Enforce security and governance.
- Provide end-to-end visibility.

The Enterprise Integration Layer therefore requires a dedicated workflow orchestration capability.

### 1.1 Architectural decisions

| ID | Decision |
|---|---|
| ADR-INT034-001 | Provide workflow orchestration as a dedicated integration capability. |
| ADR-INT034-002 | Separate workflow definitions from workflow execution. |
| ADR-INT034-003 | Use declarative, versioned workflow definitions. |
| ADR-INT034-004 | Support durable asynchronous execution. |
| ADR-INT034-005 | Use orchestration as the primary coordination model for business-critical workflows. |
| ADR-INT034-006 | Execute connector activities through the Integration Runtime. |
| ADR-INT034-007 | Keep workflow state outside worker memory. |
| ADR-INT034-008 | Support human tasks and approval activities. |
| ADR-INT034-009 | Support retries, timeouts, cancellation and controlled recovery. |
| ADR-INT034-010 | Integrate with INT-033 for distributed business transactions and Saga execution. |
| ADR-INT034-011 | Use the platform Policy Engine for authorization and workflow governance. |
| ADR-INT034-012 | Preserve immutable workflow definition version affinity. |
| ADR-INT034-013 | Use durable events and checkpoints for execution recovery. |
| ADR-INT034-014 | Keep AI agent reasoning separate from deterministic workflow control. |
| ADR-INT034-015 | Evaluate Temporal or an equivalent durable workflow engine when operational requirements justify it. |

---

## 2. Objectives and Scope

### 2.1 Objectives

The workflow orchestration capability must:

1. Coordinate multi-step enterprise processes.
2. Integrate heterogeneous systems.
3. Support sequential and parallel activities.
4. Support conditional routing.
5. Support reusable subprocesses.
6. Support long-running processes.
7. Support human tasks and approvals.
8. Provide durable execution and recovery.
9. Enforce workflow-level security policies.
10. Provide execution visibility and auditability.

### 2.2 In scope

- Workflow definition model.
- Workflow lifecycle.
- Workflow execution engine.
- Activity orchestration.
- Conditional routing.
- Parallel execution.
- Human tasks.
- Event-driven triggers.
- Timers and scheduling.
- Error handling.
- Recovery.
- Workflow versioning.
- API contracts.
- Frontend management.
- Monitoring and governance.

### 2.3 Out of scope

| Capability | Related document |
|---|---|
| Connector execution | INT-014 |
| Distributed transaction management | INT-033 |
| Batch processing | INT-032 |
| Webhook and event delivery | INT-029 |
| Data synchronization | INT-030 |
| Integration API security | INT-013 |
| Integration capacity | INT-025 |
| Integration resilience | DOC-74 |
| Platform workflow orchestration | Core Agent Harness architecture |

---

## 3. Workflow Concepts

### 3.1 Workflow

A workflow is a versioned definition of a business or technical process.

It defines:

- Activities.
- Dependencies.
- Conditions.
- Execution order.
- Input and output contracts.
- Error handling.
- Security requirements.
- Completion criteria.

### 3.2 Workflow instance

A workflow instance represents one execution of a workflow definition.

Example:

```text
Workflow Definition:
Customer Onboarding v1.0

Workflow Instance:
Customer Onboarding - Customer 12345
Execution ID: WF-2026-001
```

### 3.3 Activity

An activity is an individual unit of work within a workflow.

Activity types include:

| Type | Description |
|---|---|
| Connector activity | Invoke an enterprise connector |
| Agent activity | Invoke an authorized AI agent |
| HTTP activity | Call an approved HTTP service |
| Script activity | Execute an approved isolated operation |
| Decision activity | Evaluate routing conditions |
| Parallel activity | Execute multiple branches |
| Human task | Request human input or approval |
| Wait activity | Wait for an event or condition |
| Timer activity | Wait for a specified duration |
| Subworkflow activity | Invoke another workflow |
| Compensation activity | Execute a defined recovery operation |

### 3.4 Workflow execution versus agent execution

These concepts must remain separate.

| Workflow orchestration | Agent execution |
|---|---|
| Controls process progression | Performs specialized reasoning |
| Manages activity dependencies | Determines an appropriate response |
| Enforces process state | Produces an agent result |
| Controls retries and recovery | Operates within execution limits |
| Manages human tasks | Can request human intervention |
| Defines business completion | Produces structured output |

An agent must not independently bypass workflow transitions.

---

## 4. Workflow Architecture

### 4.1 Logical architecture

```mermaid
flowchart TB
    UI[Workflow Management UI]
    API[Workflow Management API]
    IAM[Identity and Authorization]
    REG[Workflow Registry]
    VALID[Definition Validator]
    ORCH[Workflow Orchestrator]
    POLICY[Policy Engine]
    STATE[(Workflow State Store)]
    BROKER[Message Broker]
    WORKER[Activity Workers]
    CONNECTOR[Integration Runtime]
    AGENT[Agent Runtime]
    HUMAN[Human Task Service]
    EVENT[Event and Timer Service]
    OBS[Observability and Audit]

    UI --> API
    API --> IAM
    API --> REG
    REG --> VALID
    API --> ORCH
    ORCH --> POLICY
    ORCH --> STATE
    ORCH --> BROKER
    BROKER --> WORKER
    WORKER --> CONNECTOR
    WORKER --> AGENT
    ORCH --> HUMAN
    ORCH --> EVENT
    ORCH --> OBS
```

### 4.2 Component responsibilities

| Component | Responsibility |
|---|---|
| Workflow Registry | Store and manage definitions |
| Definition Validator | Validate workflow structure and policies |
| Workflow Orchestrator | Coordinate execution |
| Workflow State Store | Persist workflow state |
| Activity Workers | Execute workflow activities |
| Integration Runtime | Execute connector operations |
| Agent Runtime | Execute authorized agent activities |
| Human Task Service | Manage human interactions |
| Event Service | Receive and correlate events |
| Timer Service | Schedule delayed activities |
| Policy Engine | Authorize workflow actions |
| Observability | Monitor and audit executions |

---

## 5. Workflow Definition Model

### 5.1 Declarative definition

Workflow definitions must be declarative and version-controlled.

Recommended initial format:

- YAML for workflow structure.
- JSON Schema for input/output contracts.
- Markdown for human-readable descriptions.
- References to approved connector and agent capabilities.

### 5.2 Example definition

```yaml
id: customer-onboarding
version: "1.0.0"

name: Customer Onboarding

description: >
  Coordinate customer onboarding across CRM,
  compliance and enterprise account systems.

trigger:
  type: api
  authorization_policy: customer.onboarding.start

input_schema:
  type: object
  required:
    - customer_id
  properties:
    customer_id:
      type: string

execution:
  timeout_seconds: 3600
  max_concurrency: 20

activities:

  - id: validate-customer
    type: connector
    connector: crm
    operation: get_customer
    timeout_seconds: 30

  - id: compliance-check
    type: agent
    agent: compliance-assistant
    depends_on:
      - validate-customer

  - id: approval
    type: human_task
    depends_on:
      - compliance-check
    assignment:
      role: compliance-officer

  - id: create-account
    type: connector
    connector: account-management
    operation: create_account
    depends_on:
      - approval

  - id: notify-customer
    type: connector
    connector: notification
    operation: send_email
    depends_on:
      - create-account

completion:
  condition: all_required_activities_succeeded
```

### 5.3 Definition validation

The validator must check:

- Unique activity IDs.
- Valid dependency references.
- No unintended dependency cycles.
- Valid activity types.
- Connector and operation availability.
- Agent capability authorization.
- Input/output schema compatibility.
- Timeout and retry limits.
- Human approval requirements.
- Tenant and environment scope.
- Data classification.
- Completion criteria.

### 5.4 Immutable workflow versions

Published definitions must be immutable.

Changes create a new version.

Running instances retain their original version unless an explicitly supported migration is performed.

---

## 6. Workflow Execution Model

### 6.1 Execution lifecycle

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> VALIDATING
    VALIDATING --> READY
    VALIDATING --> REJECTED

    READY --> RUNNING
    RUNNING --> WAITING
    WAITING --> RUNNING

    RUNNING --> SUSPENDED
    SUSPENDED --> RUNNING

    RUNNING --> COMPLETED
    RUNNING --> FAILED
    RUNNING --> CANCELLING

    CANCELLING --> CANCELLED
    CANCELLING --> MANUAL_INTERVENTION_REQUIRED

    FAILED --> RECOVERY_PENDING
    RECOVERY_PENDING --> RUNNING
    RECOVERY_PENDING --> MANUAL_INTERVENTION_REQUIRED

    COMPLETED --> [*]
    CANCELLED --> [*]
    REJECTED --> [*]
```

### 6.2 State definitions

| State | Description |
|---|---|
| CREATED | Instance initialized |
| VALIDATING | Input and policy validation |
| READY | Eligible for execution |
| RUNNING | Activities executing |
| WAITING | Waiting for an event, timer or human |
| SUSPENDED | Execution temporarily suspended |
| COMPLETED | Required completion conditions satisfied |
| FAILED | Execution failed |
| CANCELLING | Cancellation requested |
| CANCELLED | Cancellation completed |
| RECOVERY_PENDING | Recovery assessment required |
| MANUAL_INTERVENTION_REQUIRED | Human action required |
| REJECTED | Execution rejected before starting |

### 6.3 Durable execution

The workflow orchestrator must not depend on in-memory worker state.

Persist:

- Workflow instance.
- Current execution state.
- Activity states.
- Completed activity outputs or secure references.
- Pending events.
- Timer schedules.
- Retry counters.
- Execution checkpoints.
- Definition version.
- Correlation identifiers.

Worker restart must not lose workflow progress.

---

## 7. Activity Orchestration

### 7.1 Activity lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> READY
    READY --> SCHEDULED
    SCHEDULED --> RUNNING

    RUNNING --> SUCCEEDED
    RUNNING --> FAILED
    RUNNING --> TIMED_OUT
    RUNNING --> CANCELLED

    FAILED --> RETRY_PENDING
    TIMED_OUT --> RETRY_PENDING

    RETRY_PENDING --> SCHEDULED

    SUCCEEDED --> [*]
    CANCELLED --> [*]
```

### 7.2 Activity execution contract

Each activity should define:

- Activity ID.
- Activity type.
- Input contract.
- Output contract.
- Dependencies.
- Timeout.
- Retry policy.
- Idempotency requirements.
- Authorization policy.
- Data classification.
- Compensation reference, where applicable.

### 7.3 Activity result

Activity results should contain:

```json
{
  "activity_id": "validate-customer",
  "status": "succeeded",
  "started_at": "2026-12-19T10:00:00Z",
  "completed_at": "2026-12-19T10:00:03Z",
  "output_reference": "artifact://workflow-output/123",
  "correlation_id": "correlation-123"
}
```

Sensitive outputs should be stored using secure artifact references rather than exposed in workflow events.

---

## 8. Conditional Routing

Workflows must support deterministic routing based on validated activity outputs.

Example:

```yaml
- id: risk-routing
  type: decision

  conditions:
    - expression: "risk_level == 'low'"
      next: automatic-approval

    - expression: "risk_level == 'medium'"
      next: standard-review

    - expression: "risk_level == 'high'"
      next: senior-review

  default: manual-assessment
```

### 8.1 Expression security

Expressions must use a constrained evaluation engine.

Do not allow:

- Arbitrary Python execution.
- Shell execution.
- Dynamic imports.
- Unrestricted filesystem access.
- Network access.
- Access to secrets.
- Access to unrestricted runtime objects.

Decision inputs must be validated against declared schemas.

### 8.2 Agent-generated decisions

An agent may produce a structured recommendation.

The workflow engine must validate the result and evaluate the relevant routing policy.

The agent must not directly modify workflow state.

---

## 9. Parallel Execution

### 9.1 Parallel activities

Independent activities may execute concurrently.

Example:

```mermaid
flowchart TD
    A[Start]
    A --> B[Validate Customer]
    B --> C[Parallel Execution]

    C --> D[Credit Check]
    C --> E[Compliance Check]
    C --> F[Address Verification]

    D --> G[Join]
    E --> G
    F --> G

    G --> H[Evaluate Results]
    H --> I[Continue Workflow]
```

### 9.2 Parallel execution policies

Support:

- All branches required.
- First successful branch.
- First completed branch.
- Configurable quorum.
- Conditional branch cancellation.
- Partial success.
- Timeout-based aggregation.

### 9.3 Concurrency controls

Apply:

- Workflow-level concurrency limits.
- Activity-level concurrency limits.
- Tenant quotas.
- Connector-specific rate limits.
- Worker pool limits.

Do not create unbounded parallel activity execution.

---

## 10. Human Tasks and Approvals

### 10.1 Human task architecture

Human tasks represent activities requiring human participation.

Examples:

- Approval.
- Review.
- Exception resolution.
- Data correction.
- Business decision.

### 10.2 Human task lifecycle

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> ASSIGNED
    ASSIGNED --> IN_PROGRESS

    IN_PROGRESS --> APPROVED
    IN_PROGRESS --> REJECTED
    IN_PROGRESS --> RETURNED

    RETURNED --> ASSIGNED

    ASSIGNED --> EXPIRED
    IN_PROGRESS --> CANCELLED

    APPROVED --> [*]
    REJECTED --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

### 10.3 Assignment

Support:

- User assignment.
- Role assignment.
- Group assignment.
- Queue assignment.
- Dynamic assignment based on policy.

### 10.4 Approval security

Approval must bind to:

- Workflow instance.
- Workflow version.
- Activity ID.
- Target resource.
- Proposed operation.
- Relevant input hash.
- Approver identity.
- Timestamp.
- Expiration.

Approval must be invalidated when the approved operation changes.

---

## 11. Event-Driven Workflow Triggers

### 11.1 Supported triggers

| Trigger | Description |
|---|---|
| API | Explicit workflow invocation |
| Webhook | External system event |
| Scheduled | Time-based invocation |
| Event | Broker event |
| Manual | Authorized user action |
| Agent | Authorized agent request |
| Subworkflow | Invocation by another workflow |

### 11.2 Event correlation

The workflow engine must correlate incoming events using explicit identifiers.

Example:

```json
{
  "event_id": "evt-123",
  "event_type": "payment.completed",
  "correlation_id": "order-456",
  "tenant_id": "tenant-001",
  "occurred_at": "2026-12-19T10:00:00Z"
}
```

Tenant identity must come from trusted event context or authenticated integration identity, not from an unverified payload field.

### 11.3 Duplicate event handling

Use event deduplication and idempotent workflow transitions.

A duplicate event must not accidentally create duplicate workflow instances or execute a completed activity again.

---

## 12. Timers and Long-Running Workflows

### 12.1 Timer activities

Support:

- Delay.
- Deadline.
- Scheduled execution.
- Timeout.
- Periodic check.
- Business calendar schedule.

### 12.2 Long-running execution

Workflows may remain active for:

- Minutes.
- Hours.
- Days.
- Weeks.
- Longer business-defined periods.

Do not keep a worker process occupied while waiting for an event or human approval.

Persist the waiting state and resume through a durable event or timer mechanism.

### 12.3 Deadline policies

Define:

- Activity deadline.
- Workflow deadline.
- Human task deadline.
- External response deadline.
- Escalation policy.

---

## 13. Error Handling and Recovery

### 13.1 Error categories

| Category | Example | Handling |
|---|---|---|
| Validation | Invalid input | Reject |
| Authorization | Permission denied | Fail closed |
| Transient | Temporary provider outage | Bounded retry |
| Permanent | Invalid business operation | Fail or route |
| Timeout | No response | Reconcile where side effects are possible |
| Dependency | Connector unavailable | Backoff and recovery |
| Business | Approval rejected | Follow business route |
| Internal | Unexpected runtime failure | Controlled retry and investigation |

### 13.2 Recovery strategies

- Retry activity.
- Resume workflow.
- Reconcile external state.
- Invoke compensation through INT-033.
- Route to manual intervention.
- Execute approved forward recovery.
- Cancel workflow where safe.

### 13.3 Recovery rules

A failed workflow must not automatically replay all completed activities.

The orchestrator must determine which activities:

- Are confirmed complete.
- Are safe to retry.
- Have uncertain outcomes.
- Require reconciliation.
- Have compensating actions.
- Require human intervention.

---

## 14. Integration with Distributed Transactions

Workflow orchestration and Saga management are related but distinct.

| Workflow orchestration | Saga management |
|---|---|
| Coordinates business activities | Manages distributed transaction consistency |
| Controls activity progression | Controls local transaction sequence |
| Supports human tasks and timers | Supports compensating operations |
| Supports parallel branches | Supports business recovery |
| Manages process lifecycle | Manages transaction lifecycle |

A workflow may invoke one or more Sagas.

Example:

```mermaid
flowchart TD
    A[Customer Order Workflow]
    A --> B[Validate Order]
    B --> C[Payment Saga]
    C --> D[Inventory Saga]
    D --> E[Shipment Workflow]
    E --> F[Notify Customer]
    F --> G[Complete]
```

The workflow engine must delegate transaction consistency and compensation to the transaction management capability where appropriate.

Avoid duplicating Saga compensation logic inside generic workflow activities.

---

## 15. Workflow Security

### 15.1 Security principles

- Zero Trust.
- Least privilege.
- Default deny.
- Tenant isolation.
- Explicit authorization.
- Separation of duties.
- Auditability.
- Secure execution.
- Untrusted input handling.

### 15.2 Execution authorization

Validate permissions at:

1. Workflow publication.
2. Workflow invocation.
3. Activity scheduling.
4. Connector execution.
5. Agent execution.
6. Human task assignment.
7. Approval.
8. Recovery.
9. Cancellation.

Authorization must be re-evaluated at execution time.

### 15.3 Workflow definition security

Workflow definitions must not be able to:

- Introduce arbitrary connector access.
- Escalate privileges.
- Bypass policy checks.
- Execute unrestricted code.
- Read secrets.
- Change tenant context.
- Disable audit.

### 15.4 AI activity security

AI activities must:

- Use approved agent definitions.
- Receive authorized context only.
- Respect model and data-classification policies.
- Return schema-validated outputs.
- Remain subject to tool authorization.
- Never directly mutate protected workflow state.

---

## 16. API Design

### 16.1 Workflow definition APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/workflow-definitions` | Create draft |
| GET | `/workflow-definitions` | List definitions |
| GET | `/workflow-definitions/{id}` | Get definition |
| PUT | `/workflow-definitions/{id}` | Update draft |
| POST | `/workflow-definitions/{id}/validate` | Validate |
| POST | `/workflow-definitions/{id}/publish` | Publish version |
| GET | `/workflow-definitions/{id}/versions` | List versions |

### 16.2 Workflow execution APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/workflow-executions` | Start workflow |
| GET | `/workflow-executions` | List executions |
| GET | `/workflow-executions/{id}` | Get execution |
| GET | `/workflow-executions/{id}/activities` | Get activity history |
| GET | `/workflow-executions/{id}/events` | Stream execution events |
| POST | `/workflow-executions/{id}/cancel` | Request cancellation |
| POST | `/workflow-executions/{id}/suspend` | Suspend |
| POST | `/workflow-executions/{id}/resume` | Resume |
| POST | `/workflow-executions/{id}/recover` | Recover |

### 16.3 Human task APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/human-tasks` | List tasks |
| GET | `/human-tasks/{id}` | Get task |
| POST | `/human-tasks/{id}/claim` | Claim task |
| POST | `/human-tasks/{id}/complete` | Complete task |
| POST | `/human-tasks/{id}/release` | Release task |

### 16.4 API requirements

All APIs must support:

- Authentication.
- Authorization.
- Tenant context.
- Request validation.
- Idempotency for mutations.
- Correlation IDs.
- Consistent error responses.
- Audit events.
- Pagination.
- Optimistic concurrency where applicable.

---

## 17. Database Design

### 17.1 Core entities

| Entity | Responsibility |
|---|---|
| workflow_definitions | Logical definitions |
| workflow_definition_versions | Immutable versions |
| workflow_instances | Execution instances |
| workflow_activities | Activity execution state |
| workflow_activity_attempts | Activity attempts |
| workflow_checkpoints | Durable progress |
| workflow_events | Execution events |
| workflow_timers | Scheduled activities |
| human_tasks | Human work items |
| workflow_approvals | Approval records |
| workflow_subscriptions | Event subscriptions |
| workflow_outbox | Reliable event publishing |
| workflow_inbox | Event deduplication |

### 17.2 Entity relationships

```mermaid
erDiagram
    TENANTS ||--o{ WORKFLOW_DEFINITIONS : owns
    WORKFLOW_DEFINITIONS ||--o{ WORKFLOW_DEFINITION_VERSIONS : versions
    WORKFLOW_DEFINITION_VERSIONS ||--o{ WORKFLOW_INSTANCES : executes
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_ACTIVITIES : contains
    WORKFLOW_ACTIVITIES ||--o{ WORKFLOW_ACTIVITY_ATTEMPTS : attempts
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_CHECKPOINTS : records
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_EVENTS : emits
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_TIMERS : schedules
    WORKFLOW_INSTANCES ||--o{ HUMAN_TASKS : creates
    HUMAN_TASKS ||--o{ WORKFLOW_APPROVALS : receives
    WORKFLOW_INSTANCES ||--o{ WORKFLOW_OUTBOX : publishes

    WORKFLOW_DEFINITIONS {
        uuid id PK
        uuid tenant_id FK
        string name
        string status
    }

    WORKFLOW_DEFINITION_VERSIONS {
        uuid id PK
        uuid definition_id FK
        string version
        jsonb definition
    }

    WORKFLOW_INSTANCES {
        uuid id PK
        uuid definition_version_id FK
        string status
        string correlation_id
        datetime started_at
        datetime completed_at
    }

    WORKFLOW_ACTIVITIES {
        uuid id PK
        uuid workflow_instance_id FK
        string activity_id
        string status
        int attempt_count
    }

    WORKFLOW_ACTIVITY_ATTEMPTS {
        uuid id PK
        uuid activity_id FK
        int attempt_number
        string status
        datetime started_at
    }

    WORKFLOW_CHECKPOINTS {
        uuid id PK
        uuid workflow_instance_id FK
        string checkpoint_type
        jsonb state_reference
    }

    WORKFLOW_EVENTS {
        uuid id PK
        uuid workflow_instance_id FK
        string event_type
        datetime created_at
    }

    WORKFLOW_TIMERS {
        uuid id PK
        uuid workflow_instance_id FK
        datetime scheduled_at
        string status
    }

    HUMAN_TASKS {
        uuid id PK
        uuid workflow_instance_id FK
        string status
        string assignee
    }

    WORKFLOW_APPROVALS {
        uuid id PK
        uuid human_task_id FK
        string approver_id
        string decision
    }

    WORKFLOW_OUTBOX {
        uuid id PK
        uuid workflow_instance_id FK
        string event_type
        boolean published
    }
```

### 17.3 Persistence requirements

- PostgreSQL is the authoritative metadata and workflow state store for the initial implementation.
- Use durable checkpoints.
- Use optimistic concurrency or equivalent fencing mechanisms.
- Use transactional outbox for state-related events.
- Use inbox deduplication for event consumers.
- Store large outputs in INT-031 object storage.
- Apply tenant isolation and retention policies.

---

## 18. Frontend Architecture

### 18.1 Workflow Management module

Recommended screens:

1. Workflow Dashboard.
2. Workflow Catalog.
3. Workflow Designer.
4. Workflow Definition Details.
5. Workflow Version Management.
6. Execution Monitor.
7. Activity Timeline.
8. Human Task Inbox.
9. Recovery Console.
10. Workflow Analytics.

### 18.2 Workflow Designer

The designer should support:

- Activity palette.
- Visual canvas.
- Activity configuration.
- Dependency management.
- Conditional routing.
- Parallel branches.
- Input/output schemas.
- Validation.
- Version management.
- Publication.

React Flow is a suitable technology for the visual editor.

The visual model must serialize into the canonical declarative workflow format.

The visual designer must not become an independent source of workflow execution semantics.

### 18.3 Execution monitor

Display:

- Workflow ID.
- Business reference.
- Definition version.
- Current status.
- Activity progression.
- Duration.
- Failed activities.
- Waiting activities.
- Human approvals.
- Recovery status.

### 18.4 Human task inbox

Support:

- Assigned tasks.
- Team queues.
- Task priority.
- Deadline.
- Evidence and context.
- Approval/rejection.
- Comments.
- Audit history.

---

## 19. Backend Implementation Structure

```text
backend/
└── src/
    └── agent_harness/
        └── workflow_orchestration/
            ├── domain/
            │   ├── entities/
            │   ├── events/
            │   ├── policies/
            │   └── state_machines/
            │
            ├── application/
            │   ├── commands/
            │   ├── queries/
            │   └── use_cases/
            │
            ├── definitions/
            │   ├── loader.py
            │   ├── validator.py
            │   └── version_manager.py
            │
            ├── orchestration/
            │   ├── engine.py
            │   ├── scheduler.py
            │   ├── dependency_resolver.py
            │   └── state_manager.py
            │
            ├── activities/
            │   ├── activity_executor.py
            │   ├── connector_activity.py
            │   ├── agent_activity.py
            │   ├── decision_activity.py
            │   └── subworkflow_activity.py
            │
            ├── human_tasks/
            │   ├── task_manager.py
            │   └── approval_manager.py
            │
            ├── events/
            │   ├── event_correlator.py
            │   ├── event_processor.py
            │   └── subscription_manager.py
            │
            ├── timers/
            │   └── timer_scheduler.py
            │
            ├── recovery/
            │   ├── recovery_manager.py
            │   └── execution_reconciler.py
            │
            ├── infrastructure/
            │   ├── repositories/
            │   ├── persistence/
            │   └── messaging/
            │
            └── api/
                ├── routes/
                ├── schemas/
                └── dependencies/
```

### 19.1 Dependency rules

The workflow domain must not depend directly on:

- Connector vendor SDKs.
- LLM provider SDKs.
- Specific agent frameworks.
- Broker implementation details.
- Frontend components.

All execution must use stable application-level contracts and adapters.

---

## 20. Technology Strategy

### 20.1 Initial architecture

The platform already uses:

- Python.
- FastAPI.
- PostgreSQL.
- Redis.
- Message broker.
- Object storage.
- LangGraph as the initial agent execution framework.

The workflow engine must be evaluated independently of the agent framework.

### 20.2 Durable workflow engine options

Potential options include:

- Platform-owned orchestration engine.
- Temporal.
- Other durable workflow orchestration engines.

### 20.3 Platform-owned engine

Advantages:

- Maximum control over execution contracts.
- Close integration with platform policies.
- Avoids immediate external engine dependency.

Disadvantages:

- Significant engineering effort.
- Durable timer and recovery complexity.
- Need to implement workflow scheduling and replay semantics correctly.

### 20.4 Temporal

Potential advantages:

- Durable workflow execution.
- Persistent timers.
- Workflow recovery.
- Activity retries.
- Long-running workflow support.

Trade-offs:

- Additional infrastructure.
- Operational learning curve.
- SDK and deployment integration.
- Need to define platform security and tenant boundaries around it.

### 20.5 Recommendation

Do not build a complete durable workflow engine from scratch unless there is a strong platform-specific reason.

Define platform-owned workflow contracts and evaluate Temporal as a durable execution implementation.

The platform must own:

- Workflow definitions.
- Authorization.
- Tenant context.
- Activity contracts.
- Business policies.
- Audit.
- Governance.
- Integration connector access.

The workflow engine must not become the authority for enterprise permissions.

---

## 21. Observability and Operations

### 21.1 Metrics

| Metric | Description |
|---|---|
| `workflow_instances_total` | Total workflow instances |
| `workflow_instances_active` | Active executions |
| `workflow_instances_failed_total` | Failed executions |
| `workflow_duration_seconds` | End-to-end duration |
| `workflow_activity_duration_seconds` | Activity duration |
| `workflow_activity_retries_total` | Activity retries |
| `workflow_waiting_instances` | Waiting instances |
| `workflow_timer_lag_seconds` | Timer scheduling delay |
| `workflow_human_tasks_pending` | Pending human tasks |
| `workflow_recovery_total` | Recovery attempts |

### 21.2 Distributed tracing

Each workflow execution should have a trace hierarchy:

```text
Workflow Execution
    |
    +-- Activity 1
    |      +-- Connector Execution
    |
    +-- Activity 2
    |      +-- Agent Execution
    |             +-- LLM Call
    |             +-- Tool Call
    |
    +-- Human Task
    |
    +-- Activity 3
           +-- Connector Execution
```

### 21.3 Alerts

- Workflow execution stalled.
- Activity repeatedly failing.
- Timer lag above threshold.
- Human task deadline exceeded.
- Workflow backlog growing.
- Recovery queue growing.
- Connector unavailable.
- Excessive workflow duration.
- Repeated authorization failures.

---

## 22. Testing Strategy

### 22.1 Unit testing

- Workflow definition validation.
- Dependency resolution.
- State transitions.
- Conditional routing.
- Parallel execution.
- Activity contracts.
- Retry policies.
- Timer calculations.
- Approval validation.

### 22.2 Integration testing

- Connector activity execution.
- Agent activity execution.
- Human task integration.
- Event correlation.
- Durable state persistence.
- Timer execution.
- Recovery.
- Outbox/inbox processing.

### 22.3 Failure testing

Simulate:

- Worker crash.
- Broker outage.
- Database outage.
- Duplicate event.
- Late event.
- Connector timeout.
- Activity timeout.
- Timer delay.
- Stale worker.
- Expired approval.
- Workflow cancellation during execution.

### 22.4 End-to-end testing

Validate complete business scenarios involving multiple systems and human activities.

Ensure tests verify both technical execution and final business outcome.

---

## 23. Functional and Non-Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-034-001 | Support declarative workflow definitions. | P0 |
| INT-034-002 | Support immutable workflow versions. | P0 |
| INT-034-003 | Support workflow validation. | P0 |
| INT-034-004 | Support durable workflow instances. | P0 |
| INT-034-005 | Support sequential activities. | P0 |
| INT-034-006 | Support conditional routing. | P0 |
| INT-034-007 | Support parallel execution. | P1 |
| INT-034-008 | Support reusable subprocesses. | P1 |
| INT-034-009 | Support connector activities. | P0 |
| INT-034-010 | Support agent activities. | P0 |
| INT-034-011 | Support human tasks. | P1 |
| INT-034-012 | Support approval activities. | P1 |
| INT-034-013 | Support event-based triggers. | P1 |
| INT-034-014 | Support scheduled triggers. | P1 |
| INT-034-015 | Support durable timers. | P1 |
| INT-034-016 | Support activity timeout policies. | P0 |
| INT-034-017 | Support bounded retries. | P0 |
| INT-034-018 | Support workflow cancellation. | P0 |
| INT-034-019 | Support controlled suspension and resumption. | P1 |
| INT-034-020 | Support durable checkpoints. | P0 |
| INT-034-021 | Support workflow recovery. | P0 |
| INT-034-022 | Support event deduplication. | P0 |
| INT-034-023 | Support tenant-aware execution. | P0 |
| INT-034-024 | Enforce activity-level authorization. | P0 |
| INT-034-025 | Support policy-controlled human approvals. | P0 |
| INT-034-026 | Support integration with INT-033 Saga management. | P0 |
| INT-034-027 | Support workflow execution monitoring. | P1 |
| INT-034-028 | Support distributed tracing. | P1 |
| INT-034-029 | Support execution audit history. | P0 |
| INT-034-030 | Prevent unbounded activity concurrency. | P0 |
| INT-034-031 | Support input and output schema validation. | P0 |
| INT-034-032 | Prevent arbitrary code execution through workflow definitions. | P0 |
| INT-034-033 | Preserve workflow version affinity. | P0 |
| INT-034-034 | Support manual intervention for unresolved failures. | P1 |
| INT-034-035 | Support workflow execution idempotency. | P0 |

---

## 24. Implementation Roadmap

### Phase 1 — Workflow Foundation

- Workflow definition model.
- Definition validation.
- Version management.
- Workflow registry.
- Workflow lifecycle.
- PostgreSQL persistence.

### Phase 2 — Execution Engine

- Sequential activities.
- Activity scheduling.
- Activity workers.
- Durable checkpoints.
- Connector activity integration.
- Activity state tracking.

### Phase 3 — Advanced Orchestration

- Conditional routing.
- Parallel execution.
- Subworkflows.
- Agent activities.
- Event triggers.

### Phase 4 — Human Interaction

- Human task management.
- Approval workflows.
- Assignment.
- Deadlines.
- Escalation.

### Phase 5 — Reliability

- Durable timers.
- Retry policies.
- Cancellation.
- Recovery.
- Reconciliation.
- Outbox/inbox.

### Phase 6 — Enterprise Governance

- Advanced policy enforcement.
- Workflow audit.
- Operational dashboards.
- Performance testing.
- Workflow analytics.
- Production readiness.

---

## 25. Definition of Done

### Architecture

- [ ] Workflow model documented.
- [ ] Workflow execution architecture defined.
- [ ] Activity contracts defined.
- [ ] Workflow state machine defined.
- [ ] Workflow and Saga responsibilities separated.

### Execution

- [ ] Definitions are versioned.
- [ ] Workflow instances are durable.
- [ ] Sequential activities execute correctly.
- [ ] Conditional routing works.
- [ ] Connector activities use the Integration Runtime.
- [ ] Agent activities use authorized agent capabilities.

### Reliability

- [ ] Durable state is persisted.
- [ ] Worker restart recovery is supported.
- [ ] Retries are bounded.
- [ ] Unknown external outcomes are reconciled.
- [ ] Cancellation is controlled.
- [ ] Event deduplication is implemented.

### Security

- [ ] Workflow-level authorization is enforced.
- [ ] Activity-level authorization is enforced.
- [ ] Tenant isolation is tested.
- [ ] Human approval is securely bound.
- [ ] Workflow definitions cannot execute unrestricted code.

### Operations

- [ ] Execution monitoring is available.
- [ ] Distributed tracing is implemented.
- [ ] Alerts are defined.
- [ ] Recovery procedures are documented.
- [ ] Failure scenarios are tested.

---

## 26. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Workflow engine becomes too complex | High development and maintenance cost | Adopt durable engine where justified |
| Workflow definitions become executable code | Security compromise | Declarative constrained definitions |
| Duplicate activity execution | Duplicate business operations | Idempotency and operation ledger |
| Worker failure | Interrupted execution | Durable checkpoints |
| Stale workflow version | Inconsistent behavior | Immutable version affinity |
| Unbounded parallelism | Resource exhaustion | Concurrency governance |
| Agent bypasses workflow rules | Unauthorized operations | Centralized state and policy enforcement |
| Timer loss | Missed deadlines | Durable scheduling |
| Event duplication | Repeated workflow transitions | Inbox deduplication |
| Workflow and Saga logic overlap | Inconsistent recovery | Clear domain boundaries |

---

## 27. Architecture Decisions Requiring Validation

| ID | Decision | Recommendation |
|---|---|---|
| AD-034-01 | Workflow definition format | YAML + JSON Schema |
| AD-034-02 | Visual workflow designer | React Flow |
| AD-034-03 | Execution model | Durable asynchronous orchestration |
| AD-034-04 | State persistence | PostgreSQL initially |
| AD-034-05 | Workflow engine | Evaluate Temporal |
| AD-034-06 | Activity execution | Dedicated workers |
| AD-034-07 | Event delivery | Existing integration event infrastructure |
| AD-034-08 | Human tasks | Dedicated Human Task Service |
| AD-034-09 | AI activities | Agent Runtime adapter |
| AD-034-10 | Transaction management | INT-033 Saga capability |
| AD-034-11 | Workflow migration | Explicitly versioned migration process |
| AD-034-12 | Multi-tenancy | Platform-controlled tenant context |

---

## 28. Dependencies and Traceability

| Related document | Relationship |
|---|---|
| INT-009 | Connector SDK and contracts |
| INT-013 | Security and authorization |
| INT-014 | Connector execution runtime |
| INT-015 | Integration testing |
| INT-018 | Incident management |
| INT-020 | Usage governance |
| INT-024 | Cost management |
| INT-025 | Capacity planning |
| INT-026 | Disaster recovery |
| INT-029 | Event-driven integration |
| INT-030 | Data synchronization |
| INT-031 | File transfer |
| INT-032 | Batch processing |
| INT-033 | Distributed transaction management |
| DOC-74 | Platform resilience |
| DOC-75 | Capacity and scalability |

---

## 29. Final Architecture Recommendation

Implement workflow orchestration as a dedicated Enterprise Integration capability.

The architecture should provide:

1. Declarative workflow definitions.
2. Immutable workflow versions.
3. Durable workflow execution.
4. Sequential and parallel activity coordination.
5. Conditional routing.
6. Connector and agent activities.
7. Human tasks and approvals.
8. Event and timer integration.
9. Controlled failure recovery.
10. End-to-end observability.

Adopt platform-owned contracts and evaluate Temporal as the durable execution engine rather than automatically building a complete workflow engine internally.

Maintain strict separation between:

- Workflow orchestration.
- Agent reasoning.
- Connector execution.
- Distributed transaction management.
- Security authorization.

**Core principle: The workflow engine controls the business process, the agent performs authorized reasoning, the Integration Runtime executes enterprise operations, and the Policy Engine determines what is permitted.**

**Document status:** Architecture baseline proposed.
