# INT-033 — Enterprise Integration Transaction Management, Saga Orchestration, Compensation & Distributed Business Process Consistency

**Document ID:** INT-033  
**Domain:** Enterprise Integration  
**Status:** Architecture Baseline — Proposed  
**Version:** 1.0  
**Audience:** Solution Architects, Platform Architects, Backend Engineers, Integration Engineers, Security Engineers, DevOps/SRE

---

## 1. Executive Summary

Enterprise business processes frequently require coordinated operations across multiple independent systems.

For example, processing an order may require:

1. Creating an order in an ERP.
2. Reserving inventory.
3. Processing a payment.
4. Creating a shipment.
5. Updating the CRM.
6. Notifying the customer.

These operations cannot normally participate in one shared database transaction.

A failure in the middle of the process can leave systems in inconsistent states.

Agent Harness therefore requires a distributed transaction management capability that coordinates operations, tracks progress, manages failures and executes compensating actions where appropriate.

The recommended approach is the **Saga pattern**, supported by durable orchestration and explicit transaction state management.

### 1.1 Architectural decisions

| ID | Decision |
|---|---|
| ADR-INT033-001 | Use the Saga pattern for multi-system business transactions. |
| ADR-INT033-002 | Use orchestration as the initial Saga coordination model. |
| ADR-INT033-003 | Persist transaction and Saga state in PostgreSQL. |
| ADR-INT033-004 | Execute external operations through the Integration Layer connector runtime. |
| ADR-INT033-005 | Define compensating actions explicitly; never assume automatic rollback. |
| ADR-INT033-006 | Require idempotency and reconciliation for uncertain external outcomes. |
| ADR-INT033-007 | Separate technical transaction completion from business process completion. |
| ADR-INT033-008 | Require human approval for policy-defined high-risk compensation or recovery actions. |
| ADR-INT033-009 | Use transactional outbox and inbox patterns for reliable event coordination. |
| ADR-INT033-010 | Preserve transaction definition and execution version affinity. |
| ADR-INT033-011 | Support forward recovery when compensation is impossible or inappropriate. |
| ADR-INT033-012 | Never claim global ACID guarantees across independent enterprise systems. |

---

## 2. Objectives and Scope

### 2.1 Objectives

The solution must support:

- Multi-system transaction coordination.
- Durable transaction state.
- Saga orchestration.
- Compensating operations.
- Forward recovery.
- Failure detection and classification.
- Idempotent operation execution.
- Unknown-outcome reconciliation.
- Human intervention.
- Transaction audit.
- Business consistency monitoring.
- Multi-tenant isolation.

### 2.2 In scope

- Distributed business transactions.
- Saga definitions and execution.
- Transaction state machine.
- Step execution.
- Compensation management.
- Retry and recovery.
- Consistency policies.
- Transaction APIs.
- Frontend monitoring.
- Security and governance.
- Database design.
- Testing and observability.

### 2.3 Out of scope

| Capability | Related document |
|---|---|
| General integration orchestration | INT-014 |
| Batch execution | INT-032 |
| Data synchronization | INT-030 |
| Event delivery | INT-029 |
| Connector runtime | INT-014 |
| Integration resilience | DOC-74 |
| Security architecture | INT-013 |
| Human approval architecture | Platform Governance and Workflow documents |

---

## 3. Distributed Transaction Fundamentals

### 3.1 Why traditional ACID transactions are insufficient

Traditional database transactions provide:

- Atomicity.
- Consistency.
- Isolation.
- Durability.

However, enterprise integrations commonly involve independent systems with separate transaction managers.

Example:

```text
Agent Harness
    |
    +---- ERP
    |
    +---- CRM
    |
    +---- Payment Gateway
    |
    +---- Inventory System
    |
    +---- Shipping Platform
```

There is no guarantee that all systems support one shared transaction boundary.

A database transaction cannot atomically commit changes across these independent services.

### 3.2 Local transactions

Each enterprise system normally manages its own local transaction.

The integration platform coordinates these local transactions but cannot automatically roll them back.

### 3.3 Distributed business consistency

The objective is not necessarily immediate global consistency.

The objective is to guarantee that:

- Each operation has a defined outcome.
- Transaction progress is durable.
- Failures are detected.
- Recovery is controlled.
- Compensations are traceable.
- Business inconsistencies are visible.
- Unresolved cases are escalated.

---

## 4. Saga Pattern

### 4.1 Definition

A Saga is a sequence of local transactions coordinated to achieve a larger business objective.

Each transaction step may have a corresponding compensating action.

Example:

| Step | Forward action | Compensation |
|---|---|---|
| T1 | Create order | Cancel order |
| T2 | Reserve inventory | Release reservation |
| T3 | Authorize payment | Void authorization |
| T4 | Create shipment | Cancel shipment |
| T5 | Confirm order | Business-specific correction |

If T4 fails, the orchestrator may execute compensations in reverse order.

### 4.2 Saga execution model

```mermaid
flowchart TD
    A[Start Saga] --> B[Create Order]
    B --> C[Reserve Inventory]
    C --> D[Authorize Payment]
    D --> E[Create Shipment]

    E -->|Success| F[Confirm Order]
    F --> G[Completed]

    E -->|Failure| H[Begin Compensation]
    H --> I[Void Payment Authorization]
    I --> J[Release Inventory]
    J --> K[Cancel Order]
    K --> L[Compensated]
```

### 4.3 Compensation is not rollback

A compensation is a new business operation that attempts to counteract a previous operation.

For example:

- A payment authorization can potentially be voided.
- A completed shipment may require a return process.
- An email notification cannot be unsent.
- A bank transfer may require a separate refund transaction.

Therefore:

**Compensation does not guarantee restoration of the exact previous state.**

The platform must represent compensation outcomes explicitly.

---

## 5. Saga Coordination Models

### 5.1 Orchestration

A central orchestrator manages the transaction sequence.

```mermaid
flowchart TD
    O[Saga Orchestrator]
    ERP[ERP Connector]
    INV[Inventory Connector]
    PAY[Payment Connector]
    SHIP[Shipping Connector]

    O --> ERP
    O --> INV
    O --> PAY
    O --> SHIP
```

Advantages:

- Centralized visibility.
- Explicit execution state.
- Easier failure management.
- Centralized compensation logic.
- Easier audit and monitoring.

Disadvantages:

- Orchestrator is a critical component.
- Centralized coordination can become complex.
- Requires durable state and reliable recovery.

**Recommendation:** Use orchestration as the default approach.

### 5.2 Choreography

Participants react to events and independently trigger subsequent operations.

```mermaid
flowchart LR
    A[Order Created]
    B[Inventory Reserved]
    C[Payment Authorized]
    D[Shipment Created]

    A --> B
    B --> C
    C --> D
```

Advantages:

- Reduced central coordination.
- Event-driven integration.
- Useful for loosely coupled processes.

Disadvantages:

- Harder global visibility.
- Distributed business logic.
- More complex failure diagnosis.
- Greater risk of event loops and inconsistent compensation.

### 5.3 Decision

Use orchestration for business-critical multi-system transactions.

Use choreography for simpler event-driven processes where a centrally coordinated transaction lifecycle is not required.

Do not combine the two models without explicitly defining ownership of transaction state and recovery.

---

## 6. Transaction Architecture

### 6.1 Logical architecture

```mermaid
flowchart TB
    CLIENT[Agent or Application]
    API[Integration API]
    IAM[Identity and Authorization]
    SAGA[Saga Management Service]
    ORCH[Transaction Orchestrator]
    POLICY[Policy Engine]
    DB[(PostgreSQL)]
    OUTBOX[Transactional Outbox]
    BROKER[Message Broker]
    WORKER[Transaction Workers]
    CONNECTOR[Connector Runtime]
    ERP[ERP]
    CRM[CRM]
    PAY[Payment System]
    OBS[Observability and Audit]

    CLIENT --> API
    API --> IAM
    API --> SAGA
    SAGA --> DB
    SAGA --> ORCH
    ORCH --> POLICY
    ORCH --> DB
    ORCH --> OUTBOX
    OUTBOX --> BROKER
    BROKER --> WORKER
    WORKER --> CONNECTOR
    CONNECTOR --> ERP
    CONNECTOR --> CRM
    CONNECTOR --> PAY
    ORCH --> OBS
    WORKER --> OBS
```

### 6.2 Component responsibilities

| Component | Responsibility |
|---|---|
| Saga Management Service | Definition and lifecycle management |
| Transaction Orchestrator | Execute Saga steps and transitions |
| Compensation Manager | Execute and track compensating actions |
| Transaction State Manager | Durable transaction state |
| Operation Ledger | Track external side effects |
| Reconciliation Service | Resolve uncertain operation outcomes |
| Policy Engine | Authorize operations and compensation |
| Transaction Workers | Execute integration operations |
| Connector Runtime | Controlled enterprise system access |
| Outbox Publisher | Reliably publish transaction events |
| Observability | Trace and audit transaction execution |

---

## 7. Saga Definition

### 7.1 Definition example

```yaml
id: order-fulfillment
version: "1.0.0"

description: Coordinate order fulfillment across enterprise systems.

execution:
  mode: orchestrated
  timeout_seconds: 1800
  max_retries: 3

steps:
  - id: create-order
    connector: erp
    operation: create_order
    compensation:
      connector: erp
      operation: cancel_order

  - id: reserve-inventory
    connector: inventory
    operation: reserve
    compensation:
      connector: inventory
      operation: release_reservation

  - id: authorize-payment
    connector: payment
    operation: authorize
    compensation:
      connector: payment
      operation: void_authorization

  - id: create-shipment
    connector: shipping
    operation: create_shipment
    compensation:
      connector: shipping
      operation: cancel_shipment

failure_policy:
  compensation_order: reverse
  require_reconciliation_on_unknown_outcome: true
```

### 7.2 Definition requirements

A Saga definition must contain:

- Unique ID.
- Immutable version.
- Description.
- Tenant scope.
- Ordered steps.
- Connector and operation references.
- Input and output contracts.
- Step timeout.
- Retry policy.
- Idempotency strategy.
- Compensation definition.
- Failure policy.
- Approval requirements.
- Data classification.
- Execution constraints.

### 7.3 Validation

Before publication, validate:

- Every step references an authorized connector operation.
- Required input and output schemas exist.
- Compensation definitions are valid.
- Step dependencies are consistent.
- Retry and timeout policies are bounded.
- Security permissions are declared.
- The definition does not contain executable arbitrary code.
- The definition complies with platform policy.

---

## 8. Transaction Lifecycle

### 8.1 Transaction states

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> VALIDATING
    VALIDATING --> READY
    VALIDATING --> REJECTED

    READY --> RUNNING
    RUNNING --> WAITING
    WAITING --> RUNNING

    RUNNING --> COMPENSATING
    RUNNING --> COMPLETED
    RUNNING --> FAILED

    COMPENSATING --> COMPENSATED
    COMPENSATING --> COMPENSATION_FAILED
    COMPENSATING --> MANUAL_INTERVENTION_REQUIRED

    FAILED --> RECOVERY_PENDING
    RECOVERY_PENDING --> RUNNING
    RECOVERY_PENDING --> MANUAL_INTERVENTION_REQUIRED

    MANUAL_INTERVENTION_REQUIRED --> RECOVERING
    RECOVERING --> RUNNING
    RECOVERING --> COMPENSATING
    RECOVERING --> COMPLETED

    COMPLETED --> [*]
    COMPENSATED --> [*]
    REJECTED --> [*]
```

### 8.2 State definitions

| State | Description |
|---|---|
| CREATED | Transaction initialized |
| VALIDATING | Inputs and permissions being validated |
| READY | Eligible for execution |
| RUNNING | Saga steps executing |
| WAITING | Waiting for external operation or approval |
| COMPENSATING | Compensating actions executing |
| COMPLETED | Business transaction completed |
| COMPENSATED | Required compensations completed |
| FAILED | Transaction failed without successful recovery |
| COMPENSATION_FAILED | One or more compensations failed |
| RECOVERY_PENDING | Recovery assessment required |
| MANUAL_INTERVENTION_REQUIRED | Human decision required |
| RECOVERING | Controlled recovery is active |
| REJECTED | Transaction rejected before execution |

### 8.3 Terminal state semantics

A transaction must not be marked `COMPENSATED` merely because compensation was initiated.

All required compensating actions must reach an accepted terminal outcome.

A transaction with unresolved external side effects must remain explicitly unresolved.

---

## 9. Saga Step Execution

### 9.1 Step lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> READY
    READY --> EXECUTING

    EXECUTING --> SUCCEEDED
    EXECUTING --> FAILED
    EXECUTING --> OUTCOME_UNKNOWN

    FAILED --> RETRY_PENDING
    RETRY_PENDING --> EXECUTING

    OUTCOME_UNKNOWN --> RECONCILING
    RECONCILING --> SUCCEEDED
    RECONCILING --> FAILED
    RECONCILING --> MANUAL_REVIEW

    SUCCEEDED --> [*]
    MANUAL_REVIEW --> [*]
```

### 9.2 Step execution contract

Each step should define:

```python
class SagaStep:
    step_id: str
    operation: str
    input_schema: dict
    output_schema: dict
    timeout_seconds: int
    retry_policy: dict
    idempotency_strategy: dict
    compensation: dict | None
```

The actual implementation should use typed domain models rather than treating arbitrary dictionaries as trusted execution contracts.

### 9.3 Step output

Store:

- Step ID.
- Operation reference.
- Start and completion timestamps.
- Execution status.
- External operation ID.
- Sanitized result reference.
- Error category.
- Retry count.
- Correlation ID.

Avoid persisting sensitive raw payloads unnecessarily.

---

## 10. Compensation Architecture

### 10.1 Compensation manager

The Compensation Manager is responsible for:

1. Identifying completed steps requiring compensation.
2. Evaluating compensation eligibility.
3. Determining execution order.
4. Checking authorization.
5. Executing compensation operations.
6. Tracking compensation results.
7. Handling compensation failures.
8. Escalating unresolved outcomes.

### 10.2 Compensation sequence

The default recommendation is reverse execution order.

```text
Forward execution:

T1 -> T2 -> T3 -> T4

Failure at T4:

C3 -> C2 -> C1
```

However, reverse order is not universally correct.

Some business processes require:

- Parallel compensation.
- Custom compensation ordering.
- Conditional compensation.
- Manual resolution.
- Forward recovery instead of compensation.

The definition must express the intended behavior.

### 10.3 Compensation contract

Each compensating action must define:

- Target operation.
- Original operation reference.
- Required identifiers.
- Authorization requirements.
- Idempotency strategy.
- Timeout.
- Retry policy.
- Business constraints.
- Expected outcome.
- Manual escalation policy.

### 10.4 Compensation failure

If a compensation fails:

- Persist the failure.
- Determine whether the result is known.
- Reconcile uncertain outcomes.
- Apply bounded retry policy.
- Evaluate alternative compensation.
- Request human intervention where necessary.
- Preserve the original transaction context.

Never silently abandon a failed compensation.

---

## 11. Forward Recovery

Compensation is not always the best recovery strategy.

Consider a transaction where:

- Payment has been captured.
- Shipment creation temporarily fails.
- Refunding the payment is expensive or undesirable.

A business owner may decide to retry shipment creation rather than compensate the payment.

This is forward recovery.

### 11.1 Recovery strategies

| Strategy | Description |
|---|---|
| Retry | Repeat an eligible failed operation |
| Resume | Continue from the last confirmed step |
| Reconcile | Verify uncertain external state |
| Compensate | Execute defined business reversal |
| Forward recovery | Continue toward the original business objective |
| Manual resolution | Require an authorized human decision |

### 11.2 Recovery decision

Recovery must be policy-driven and based on:

- Business impact.
- Operation reversibility.
- Current external state.
- Data consistency.
- Financial exposure.
- Customer impact.
- Authorization.
- Approval requirements.

The platform must not automatically choose compensation simply because a step failed.

---

## 12. Idempotency and External Side Effects

### 12.1 Idempotency

Every externally visible operation should define an idempotency strategy.

A key may be based on:

```text
tenant_id
+ saga_instance_id
+ step_id
+ logical_operation_id
```

The same logical operation must retain the same idempotency key across retries.

### 12.2 Operation ledger

Maintain an operation ledger recording:

- Logical operation ID.
- Saga instance.
- Step ID.
- Connector.
- External operation ID.
- Idempotency key.
- Submission timestamp.
- Known outcome.
- Reconciliation status.

### 12.3 Unknown outcome

Example:

```text
1. Harness submits payment authorization.
2. Payment provider processes the request.
3. Network connection is interrupted.
4. Harness receives no response.
```

The outcome is unknown.

The platform must:

1. Query the provider using an external operation reference.
2. Search by idempotency key if supported.
3. Reconcile the payment state.
4. Persist the verified outcome.
5. Decide whether the Saga can continue or requires recovery.

Do not submit a second authorization simply because the first request timed out.

---

## 13. Distributed Transaction Patterns

### 13.1 Transactional outbox

When local state changes and an event must be published, use a transactional outbox.

The business state and outbox record are committed in the same local PostgreSQL transaction.

A publisher delivers the event to the broker.

```mermaid
sequenceDiagram
    participant S as Saga Service
    participant DB as PostgreSQL
    participant O as Outbox Publisher
    participant B as Broker
    participant C as Consumer

    S->>DB: Update Saga state
    S->>DB: Insert outbox event
    DB-->>S: Commit

    O->>DB: Read unpublished event
    O->>B: Publish event
    B-->>O: Acknowledge
    O->>DB: Mark event published

    B->>C: Deliver event
    C->>DB: Deduplicate and process
```

### 13.2 Transactional inbox

Consumers should use an inbox or equivalent deduplication mechanism.

A consumer must not process the same logical event multiple times.

### 13.3 Two-phase commit

Two-phase commit may be appropriate only when participating systems explicitly support a compatible transaction protocol and the operational trade-offs are acceptable.

It introduces:

- Coordinator dependency.
- Locking and blocking risks.
- Availability trade-offs.
- Operational complexity.
- Limited compatibility with external SaaS APIs.

**Recommendation:** Do not use distributed two-phase commit as the default enterprise integration strategy.

---

## 14. Concurrency and Isolation

### 14.1 Concurrent transactions

Multiple Sagas may operate on the same business resource.

Examples:

- Two orders competing for the same inventory.
- Two agents updating the same customer account.
- Multiple payment operations for one invoice.

### 14.2 Concurrency controls

Use:

- Business-key locks where justified.
- Optimistic concurrency.
- Version checks.
- Resource reservations.
- Idempotency.
- Provider-native concurrency controls.

Avoid holding database locks while waiting for external API calls.

### 14.3 Isolation requirements

Transaction isolation must be defined at the business resource level.

A Saga is not equivalent to a database serializable transaction.

If strict business consistency is required, enforce it through the owning system's authoritative transaction boundary.

---

## 15. Human Intervention and Approval

### 15.1 Intervention scenarios

Require human intervention when:

- External state cannot be determined.
- Compensation repeatedly fails.
- A financial operation is uncertain.
- Business data conflicts.
- A destructive operation is requested.
- Recovery has material business impact.
- An exception requires business judgment.

### 15.2 Intervention workflow

```mermaid
flowchart TD
    A[Transaction Exception] --> B[Create Intervention Case]
    B --> C[Collect Evidence]
    C --> D[Evaluate Available Actions]
    D --> E[Authorized Reviewer]

    E --> F{Decision}
    F -->|Resume| G[Forward Recovery]
    F -->|Compensate| H[Compensation]
    F -->|Retry| I[Controlled Retry]
    F -->|Reject| J[Terminate with Recorded Outcome]

    G --> K[Record Decision]
    H --> K
    I --> K
    J --> K
```

### 15.3 Approval binding

An approval must be bound to:

- Tenant.
- Saga instance.
- Transaction version.
- Step or compensation.
- Target resource.
- Proposed operation.
- Relevant input or payload hash.
- Approver identity.
- Approval timestamp.
- Expiration.

A change to the approved operation or target invalidates the approval.

---

## 16. Security and Governance

### 16.1 Authorization

Evaluate permissions at:

- Saga creation.
- Saga execution.
- Individual step execution.
- Compensation execution.
- Recovery.
- Manual intervention.
- Transaction inspection.
- Sensitive artifact access.

### 16.2 Agent restrictions

Agents may initiate authorized business transactions but must not independently:

- Grant themselves connector permissions.
- Bypass compensation approval.
- Override tenant quotas.
- Disable audit.
- Modify transaction definitions in production.
- Execute unrestricted financial reversals.

### 16.3 Data protection

Transaction state may contain sensitive business data.

Apply:

- Data classification.
- Encryption at rest and in transit.
- Payload minimization.
- Secure artifact references.
- Tenant isolation.
- Retention controls.
- Access logging.
- Redaction in telemetry.

### 16.4 Audit requirements

Record:

- Transaction creation.
- Definition version.
- Step execution.
- Connector operation.
- Compensation execution.
- Recovery decision.
- Approval.
- Manual intervention.
- Final business outcome.

Audit records should be tamper-evident and access-controlled.

---

## 17. API Design

### 17.1 Saga definition APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/saga-definitions` | Create definition |
| GET | `/saga-definitions` | List definitions |
| GET | `/saga-definitions/{id}` | Get definition |
| PUT | `/saga-definitions/{id}` | Update draft |
| POST | `/saga-definitions/{id}/publish` | Publish immutable version |
| POST | `/saga-definitions/{id}/validate` | Validate definition |

### 17.2 Transaction APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/transactions` | Start transaction |
| GET | `/transactions` | List transactions |
| GET | `/transactions/{id}` | Get transaction |
| GET | `/transactions/{id}/steps` | Get step history |
| POST | `/transactions/{id}/cancel` | Request cancellation |
| POST | `/transactions/{id}/recover` | Request recovery |
| POST | `/transactions/{id}/compensate` | Request compensation |
| POST | `/transactions/{id}/reconcile` | Reconcile external outcomes |
| GET | `/transactions/{id}/events` | Stream transaction events |

### 17.3 Intervention APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/transaction-interventions` | List intervention cases |
| GET | `/transaction-interventions/{id}` | Get case details |
| POST | `/transaction-interventions/{id}/decisions` | Record authorized decision |

All mutation APIs must enforce authorization and idempotency.

---

## 18. Database Design

### 18.1 Core entities

| Entity | Purpose |
|---|---|
| saga_definitions | Logical Saga definitions |
| saga_definition_versions | Immutable versions |
| saga_instances | Individual transaction executions |
| saga_steps | Step execution state |
| saga_compensations | Compensation execution state |
| transaction_operation_ledger | External operation tracking |
| transaction_checkpoints | Durable progress |
| transaction_interventions | Human intervention cases |
| transaction_approvals | Approval records |
| transaction_events | Business lifecycle events |
| transaction_outbox | Reliable event publication |
| transaction_inbox | Consumer deduplication |

### 18.2 Entity relationship diagram

```mermaid
erDiagram
    TENANTS ||--o{ SAGA_DEFINITIONS : owns
    SAGA_DEFINITIONS ||--o{ SAGA_DEFINITION_VERSIONS : versions
    SAGA_DEFINITION_VERSIONS ||--o{ SAGA_INSTANCES : executes
    SAGA_INSTANCES ||--o{ SAGA_STEPS : contains
    SAGA_STEPS ||--o{ SAGA_COMPENSATIONS : compensates
    SAGA_INSTANCES ||--o{ TRANSACTION_CHECKPOINTS : records
    SAGA_INSTANCES ||--o{ TRANSACTION_OPERATION_LEDGER : tracks
    SAGA_INSTANCES ||--o{ TRANSACTION_INTERVENTIONS : requires
    TRANSACTION_INTERVENTIONS ||--o{ TRANSACTION_APPROVALS : receives
    SAGA_INSTANCES ||--o{ TRANSACTION_EVENTS : emits
    SAGA_INSTANCES ||--o{ TRANSACTION_OUTBOX : publishes

    SAGA_DEFINITIONS {
        uuid id PK
        uuid tenant_id FK
        string name
        string status
    }

    SAGA_DEFINITION_VERSIONS {
        uuid id PK
        uuid definition_id FK
        string version
        jsonb configuration
    }

    SAGA_INSTANCES {
        uuid id PK
        uuid definition_version_id FK
        string status
        string correlation_id
        datetime started_at
        datetime completed_at
    }

    SAGA_STEPS {
        uuid id PK
        uuid saga_instance_id FK
        string step_id
        string status
        int attempt_count
    }

    SAGA_COMPENSATIONS {
        uuid id PK
        uuid saga_step_id FK
        string status
        int attempt_count
    }

    TRANSACTION_OPERATION_LEDGER {
        uuid id PK
        uuid saga_instance_id FK
        string idempotency_key
        string external_operation_id
        string outcome
    }

    TRANSACTION_CHECKPOINTS {
        uuid id PK
        uuid saga_instance_id FK
        string checkpoint_type
        jsonb checkpoint_value
    }

    TRANSACTION_INTERVENTIONS {
        uuid id PK
        uuid saga_instance_id FK
        string status
        string reason
    }

    TRANSACTION_APPROVALS {
        uuid id PK
        uuid intervention_id FK
        string approver_id
        string decision
    }

    TRANSACTION_EVENTS {
        uuid id PK
        uuid saga_instance_id FK
        string event_type
        datetime created_at
    }

    TRANSACTION_OUTBOX {
        uuid id PK
        uuid saga_instance_id FK
        string event_type
        boolean published
    }
```

### 18.3 Persistence rules

- PostgreSQL is the authoritative transaction state store.
- External operation references must be persisted.
- Step and compensation histories must be retained according to policy.
- Outbox records must be transactionally persisted.
- Inbox records must support duplicate detection.
- Tenant isolation must be enforced.
- Large business payloads must use INT-031 storage facilities.
- Avoid storing raw credentials or secrets.

---

## 19. Frontend Architecture

### 19.1 Transaction Management module

Recommended screens:

1. Transaction Overview.
2. Saga Definition Catalog.
3. Saga Definition Editor.
4. Transaction Execution Details.
5. Step Execution Timeline.
6. Compensation Monitor.
7. Recovery Management.
8. Human Intervention Queue.
9. Transaction Audit.
10. Transaction Analytics.

### 19.2 Transaction detail view

Display:

- Transaction ID.
- Business reference.
- Saga definition and version.
- Tenant.
- Initiator.
- Current status.
- Start and completion times.
- Executed steps.
- Compensation history.
- External operation references.
- Recovery history.
- Current intervention requirements.

### 19.3 Execution timeline

The frontend should visually distinguish:

- Successful operations.
- Failed operations.
- Unknown outcomes.
- Compensations.
- Recovery attempts.
- Human decisions.

### 19.4 Compensation monitor

Show:

- Original operation.
- Compensation operation.
- Current status.
- Attempt count.
- Error details.
- Reconciliation status.
- Required human action.

### 19.5 User interaction restrictions

The UI must not expose unrestricted retry or compensation controls.

Every privileged action must be:

- Authorized.
- Policy-validated.
- Audited.
- Idempotent where applicable.
- Explicitly confirmed when required.

---

## 20. Backend Implementation Structure

```text
backend/
└── src/
    └── agent_harness/
        └── transaction_management/
            ├── domain/
            │   ├── entities/
            │   ├── enums/
            │   ├── events/
            │   ├── policies/
            │   └── exceptions/
            │
            ├── application/
            │   ├── commands/
            │   ├── queries/
            │   ├── services/
            │   └── use_cases/
            │
            ├── saga/
            │   ├── definition_loader.py
            │   ├── orchestrator.py
            │   ├── step_executor.py
            │   └── state_manager.py
            │
            ├── compensation/
            │   ├── compensation_manager.py
            │   ├── compensation_executor.py
            │   └── compensation_policy.py
            │
            ├── recovery/
            │   ├── recovery_manager.py
            │   ├── outcome_reconciler.py
            │   └── intervention_manager.py
            │
            ├── idempotency/
            │   ├── operation_ledger.py
            │   └── idempotency_manager.py
            │
            ├── messaging/
            │   ├── outbox_publisher.py
            │   └── inbox_processor.py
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

### 20.1 Design constraints

The transaction domain must not directly depend on:

- Specific connector implementations.
- Specific LLM providers.
- Specific broker implementations.
- Specific workflow framework APIs.

External operations must use stable connector contracts.

Framework-specific orchestration implementations must remain behind platform interfaces.

---

## 21. Observability and Operations

### 21.1 Metrics

| Metric | Description |
|---|---|
| `saga_instances_total` | Total transaction instances |
| `saga_instances_active` | Active transactions |
| `saga_instances_failed_total` | Failed transactions |
| `saga_compensations_total` | Compensation attempts |
| `saga_compensations_failed_total` | Failed compensations |
| `saga_step_duration_seconds` | Step execution duration |
| `saga_recovery_total` | Recovery attempts |
| `saga_unknown_outcomes` | Unresolved external outcomes |
| `saga_manual_interventions` | Open intervention cases |

### 21.2 Tracing

Trace hierarchy:

```text
Transaction
  |
  +-- Saga Orchestrator
  |
  +-- Step 1
  |     +-- Connector Call
  |
  +-- Step 2
  |     +-- Connector Call
  |
  +-- Step 3
  |     +-- Connector Call
  |
  +-- Compensation
  |     +-- Compensation Operation
  |
  +-- Recovery
```

Use shared transaction, execution and correlation identifiers.

### 21.3 Alerts

- Saga execution stalled.
- Transaction duration exceeded.
- Compensation failure.
- Unknown outcome backlog.
- Repeated recovery failures.
- Intervention queue growing.
- Duplicate operation detection.
- Provider inconsistency.
- Transaction state reconciliation failure.

---

## 22. Testing Strategy

### 22.1 Unit tests

- Saga definition validation.
- State transitions.
- Step ordering.
- Compensation ordering.
- Retry policy.
- Idempotency.
- Recovery decisions.
- Approval binding.

### 22.2 Integration tests

- Connector operations.
- Saga orchestration.
- Database persistence.
- Outbox publishing.
- Inbox deduplication.
- Compensation execution.
- Reconciliation.

### 22.3 Failure injection tests

Simulate:

- Connector timeout.
- Provider outage.
- Worker crash.
- Broker duplicate delivery.
- Database failure.
- Compensation timeout.
- Unknown operation outcome.
- Concurrent transaction conflict.
- Approval expiration.
- Stale worker resumption.

### 22.4 Business consistency tests

Verify:

- No unintended duplicate payment.
- No unauthorized compensation.
- Correct transaction status.
- Correct external operation references.
- Correct compensation order.
- Unresolved operations remain visible.
- Recovery preserves business invariants.

---

## 23. Functional and Non-Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-033-001 | Support versioned Saga definitions. | P0 |
| INT-033-002 | Support durable Saga instances. | P0 |
| INT-033-003 | Support orchestrated transaction execution. | P0 |
| INT-033-004 | Support explicit transaction state transitions. | P0 |
| INT-033-005 | Support individual step execution tracking. | P0 |
| INT-033-006 | Support configurable step timeouts. | P0 |
| INT-033-007 | Support bounded retries. | P0 |
| INT-033-008 | Support explicit compensating operations. | P0 |
| INT-033-009 | Support configurable compensation ordering. | P1 |
| INT-033-010 | Support compensation failure handling. | P0 |
| INT-033-011 | Support forward recovery. | P1 |
| INT-033-012 | Support external operation reconciliation. | P0 |
| INT-033-013 | Support operation-level idempotency. | P0 |
| INT-033-014 | Support durable operation ledger. | P0 |
| INT-033-015 | Support unknown external outcome states. | P0 |
| INT-033-016 | Support human intervention cases. | P1 |
| INT-033-017 | Support transaction approval binding. | P0 |
| INT-033-018 | Support transactional outbox. | P0 |
| INT-033-019 | Support consumer deduplication. | P0 |
| INT-033-020 | Support transaction event history. | P1 |
| INT-033-021 | Support tenant-aware transaction management. | P0 |
| INT-033-022 | Support connector authorization at execution time. | P0 |
| INT-033-023 | Support audit of all privileged transaction actions. | P0 |
| INT-033-024 | Support transaction monitoring and tracing. | P1 |
| INT-033-025 | Support controlled cancellation and recovery. | P0 |
| INT-033-026 | Prevent stale workers from modifying current transaction state. | P0 |
| INT-033-027 | Preserve Saga definition version affinity. | P0 |
| INT-033-028 | Support business-level completion criteria. | P0 |
| INT-033-029 | Protect sensitive transaction data. | P0 |
| INT-033-030 | Support controlled transaction replay. | P0 |

---

## 24. Implementation Roadmap

### Phase 1 — Transaction Foundation

- Saga definitions.
- Definition versioning.
- Transaction instances.
- Step lifecycle.
- PostgreSQL persistence.
- Transaction APIs.

### Phase 2 — Orchestration

- Saga orchestrator.
- Step execution.
- Connector runtime integration.
- Durable state transitions.
- Transaction event history.

### Phase 3 — Compensation

- Compensation definitions.
- Compensation manager.
- Compensation execution.
- Compensation retry.
- Compensation failure management.

### Phase 4 — Reliability

- Operation ledger.
- Idempotency.
- Unknown-outcome reconciliation.
- Transactional outbox.
- Consumer deduplication.
- Recovery management.

### Phase 5 — Governance

- Authorization.
- Human intervention.
- Approval binding.
- High-risk compensation policies.
- Audit and monitoring.

### Phase 6 — Enterprise Operations

- Transaction dashboards.
- Advanced recovery workflows.
- Failure injection.
- Performance testing.
- Operational runbooks.

---

## 25. Definition of Done

### Architecture

- [ ] Saga architecture is documented.
- [ ] Orchestration model is defined.
- [ ] Transaction states are defined.
- [ ] Compensation contracts are defined.
- [ ] Recovery policies are explicit.

### Execution

- [ ] Saga definitions are versioned.
- [ ] Transaction state is durable.
- [ ] Steps execute through authorized connectors.
- [ ] Compensation operations are tracked.
- [ ] Unknown outcomes are represented explicitly.

### Reliability

- [ ] Idempotency is enforced.
- [ ] Operation ledger is implemented.
- [ ] Reconciliation is available.
- [ ] Outbox and inbox patterns are implemented.
- [ ] Stale workers cannot modify current state.

### Governance

- [ ] All operations are authorized.
- [ ] High-risk operations require appropriate approval.
- [ ] Compensation is audited.
- [ ] Manual intervention is supported.
- [ ] Tenant isolation is enforced.

### Operations

- [ ] Transaction monitoring is available.
- [ ] Compensation monitoring is available.
- [ ] Alerts are configured.
- [ ] Recovery runbooks exist.
- [ ] Failure scenarios are tested.

---

## 26. Architecture Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Compensation is not possible | Business inconsistency | Forward recovery and manual intervention |
| Duplicate external operations | Financial or business impact | Idempotency and operation ledger |
| Unknown operation outcome | Incorrect recovery | Reconciliation before replay |
| Orchestrator failure | Stalled transactions | Durable state and worker recovery |
| Compensation failure | Incomplete recovery | Explicit compensation state and escalation |
| Concurrent transactions | Business conflicts | Resource-level concurrency controls |
| Stale transaction definition | Inconsistent execution | Immutable version affinity |
| Approval mismatch | Unauthorized action | Approval bound to exact operation |
| Event duplication | Repeated processing | Inbox deduplication |
| Excessive compensation retries | Operational instability | Bounded retries and escalation |

---

## 27. Architecture Decisions Requiring Validation

| ID | Decision | Recommendation |
|---|---|---|
| AD-033-01 | Coordination model | Orchestration initially |
| AD-033-02 | Saga engine | Platform-owned contract with framework adapter |
| AD-033-03 | State persistence | PostgreSQL |
| AD-033-04 | Compensation ordering | Reverse by default, configurable |
| AD-033-05 | Retry strategy | Bounded and operation-aware |
| AD-033-06 | Unknown outcome handling | Mandatory reconciliation |
| AD-033-07 | Human intervention | Policy-driven |
| AD-033-08 | Event reliability | Transactional outbox and inbox |
| AD-033-09 | Transaction timeout | Definition-specific |
| AD-033-10 | Two-phase commit | Not the default |
| AD-033-11 | Long-running Saga orchestration | Evaluate durable workflow engine when justified |

---

## 28. Dependencies and Traceability

| Related document | Relationship |
|---|---|
| INT-009 | Connector contracts |
| INT-013 | Security and authorization |
| INT-014 | Connector execution |
| INT-018 | Incident management |
| INT-020 | Usage governance |
| INT-024 | Cost management |
| INT-026 | Disaster recovery |
| INT-029 | Event delivery |
| INT-030 | Data synchronization |
| INT-031 | File transfer |
| INT-032 | Batch processing |
| DOC-74 | Resilience |
| DOC-75 | Capacity and scalability |

---

## 29. Final Architecture Recommendation

Implement distributed transaction management as a dedicated capability within the Enterprise Integration Layer.

Use an orchestrated Saga model as the initial implementation.

The platform must provide:

1. Durable transaction state.
2. Explicit Saga definitions.
3. Controlled step execution.
4. Compensation management.
5. Forward recovery.
6. Idempotency.
7. External outcome reconciliation.
8. Human intervention.
9. Reliable event delivery.
10. Complete transaction auditability.

The most important architectural principle is:

**A distributed transaction is not successful merely because its orchestration completed. It is successful only when the required business outcome has been verified or its unresolved state has been explicitly recorded and escalated.**

Never represent compensation as an automatic rollback, and never blindly replay an uncertain external side effect.

**Document status:** Architecture baseline proposed.
