# Human-in-the-Loop & Approval Management Architecture

**Document ID:** DOC-61  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for human participation and approval management within the Agent Harness.

The platform enables agents to perform autonomous work while maintaining human control over decisions and operations that require oversight.

Examples include:

- Approving a pull request before merging.
- Approving production deployment.
- Authorizing changes to cloud infrastructure.
- Reviewing sensitive database operations.
- Approving publication of business reports.
- Validating generated architecture decisions.
- Authorizing access to restricted information.
- Reviewing high-risk agent recommendations.
- Resolving agent execution exceptions.

The objectives are to:

1. Introduce a centralized Human-in-the-Loop (HITL) capability.
2. Support approval policies based on risk and business context.
3. Provide human task assignment and management.
4. Enforce separation of duties.
5. Support approval delegation and escalation.
6. Bind approvals to exact operations and resource versions.
7. Support timeout, cancellation, and rejection.
8. Maintain an auditable approval history.
9. Integrate with the Workflow Engine and Tool Execution Gateway.
10. Provide a consistent approval experience through the frontend.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Human accountability | Humans retain responsibility for decisions requiring human authority. |
| Policy-driven approvals | Approval requirements are determined by platform policy. |
| Explicit authorization | Approval does not replace authorization. |
| Exact operation binding | Approval applies only to the operation presented for review. |
| Separation of duties | The requester cannot approve their own operation where policy prohibits it. |
| Least privilege | Approvers can approve only operations within their authority. |
| No implicit approval | Timeout, missing response, or system failure never means approval. |
| Complete auditability | Every approval decision and transition is recorded. |
| Durable tasks | Human tasks survive worker restarts and application outages. |
| Revalidation | Authorization and approval validity are checked immediately before execution. |

## 3. Core Concepts

### 3.1 Human-in-the-Loop

Human-in-the-Loop is the general mechanism through which humans participate in agent workflows.

It includes:

- Review.
- Approval.
- Rejection.
- Clarification.
- Exception handling.
- Data correction.
- Decision selection.
- Manual task completion.

### 3.2 Human Task

A Human Task represents an action assigned to a human.

Examples:

- Review generated architecture.
- Approve deployment.
- Provide missing information.
- Validate a security assessment.
- Select between alternative recommendations.

### 3.3 Approval Request

An Approval Request is a formal authorization request for a specific action.

It contains:

- Requester.
- Target operation.
- Target resource.
- Relevant parameters.
- Resource version.
- Risk classification.
- Approval policy.
- Expiry.
- Supporting evidence.

### 3.4 Approval Decision

An Approval Decision records the human's response:

- Approved.
- Rejected.
- Changes requested.
- Cancelled where permitted.

The decision must identify the approver and the exact request being decided.

### 3.5 Approval Policy

An Approval Policy determines:

- Which operations require approval.
- Who may approve.
- Number of required approvals.
- Separation-of-duties rules.
- Approval expiry.
- Escalation.
- Delegation.
- Conditions for revalidation.

## 4. Human Participation Patterns

The platform should support several interaction patterns.

| Pattern | Description | Example |
|---|---|---|
| Approval gate | Human authorizes an operation | Production deployment |
| Review gate | Human validates generated output | Architecture review |
| Clarification | Agent requests missing information | Unclear requirements |
| Exception handling | Human resolves an execution failure | Connector authorization issue |
| Decision selection | Human chooses an alternative | Select deployment strategy |
| Manual completion | Human performs an external action | Confirm business activity |
| Quality review | Human evaluates agent output | Review generated report |

Not every Human Task requires an authorization decision. Review, clarification, and manual completion tasks have different semantics and must not automatically be treated as approvals.

## 5. High-Level Architecture

```mermaid id="x5k8py"
flowchart TB
    subgraph USERS["Human Participants"]
        REQUESTER["Requester"]
        REVIEWER["Reviewer"]
        APPROVER["Approver"]
        ADMIN["Approval Administrator"]
    end

    subgraph FRONTEND["Frontend"]
        INBOX["My Tasks / Approval Inbox"]
        DETAILS["Approval Details"]
        HISTORY["Approval History"]
        ADMIN_UI["Approval Policies"]
    end

    subgraph CONTROL["Control Plane"]
        API["Human Task API"]
        TASK["Human Task Service"]
        APPROVAL["Approval Service"]
        POLICY["Approval Policy Engine"]
        ASSIGNMENT["Assignment and Escalation"]
        NOTIFY["Notification Service"]
    end

    subgraph EXECUTION["Execution Plane"]
        WORKFLOW["Workflow Engine"]
        TOOL["Tool Execution Gateway"]
        RUNTIME["Agent Runtime"]
    end

    subgraph GOVERNANCE["Platform Services"]
        IAM["IAM"]
        AUTHZ["Authorization / PDP"]
        AUDIT["Audit Service"]
        EVENT["Event Infrastructure"]
    end

    REQUESTER --> RUNTIME
    REVIEWER --> INBOX
    APPROVER --> INBOX
    ADMIN --> ADMIN_UI

    INBOX --> API
    DETAILS --> API
    HISTORY --> API
    ADMIN_UI --> API

    API --> TASK
    API --> APPROVAL
    TASK --> ASSIGNMENT
    TASK --> NOTIFY
    APPROVAL --> POLICY

    WORKFLOW --> TASK
    WORKFLOW --> APPROVAL
    TOOL --> APPROVAL

    APPROVAL --> IAM
    APPROVAL --> AUTHZ
    APPROVAL --> AUDIT
    TASK --> EVENT
    APPROVAL --> EVENT
```

## 6. Component Responsibilities

### 6.1 Human Task Service

Responsible for:

- Creating human tasks.
- Managing task lifecycle.
- Assigning tasks.
- Managing task ownership.
- Handling reassignment.
- Managing due dates.
- Recording task completion.

### 6.2 Approval Service

Responsible for:

- Creating approval requests.
- Resolving approval policies.
- Collecting decisions.
- Validating approver authority.
- Enforcing approval rules.
- Managing approval expiry.
- Recording approval outcomes.

### 6.3 Approval Policy Engine

Responsible for evaluating:

- Operation type.
- Risk classification.
- Resource sensitivity.
- Environment.
- Tenant requirements.
- User authority.
- Number of required approvals.
- Separation-of-duties conditions.

The policy engine may reuse the platform Policy Decision Point, with approval-specific policy definitions and evaluation rules.

### 6.4 Assignment and Escalation Service

Responsible for:

- Resolving eligible approvers.
- Assigning tasks.
- Supporting group-based assignment.
- Managing delegation.
- Escalating overdue tasks.
- Handling reassignment.

### 6.5 Notification Service

Responsible for sending notifications through approved channels.

Examples:

- In-app notifications.
- Email.
- Enterprise messaging integrations.

Notifications are informational. An email link or notification action must still require authenticated authorization through the platform API.

## 7. Human Task Lifecycle

```mermaid id="kqz4wd"
stateDiagram-v2
    [*] --> Created
    Created --> Assigned
    Assigned --> InProgress
    InProgress --> Completed
    InProgress --> WaitingForInformation
    WaitingForInformation --> InProgress
    Assigned --> Reassigned
    Reassigned --> Assigned
    Assigned --> Escalated
    Escalated --> Assigned
    Created --> Cancelled
    Assigned --> Cancelled
    InProgress --> Cancelled
    Completed --> [*]
    Cancelled --> [*]
```

Task states:

- Created.
- Assigned.
- In Progress.
- Waiting for Information.
- Reassigned.
- Escalated.
- Completed.
- Cancelled.

Task completion must record the outcome and any required evidence.

## 8. Approval Lifecycle

```mermaid id="q7c3ap"
stateDiagram-v2
    [*] --> Pending
    Pending --> InReview
    InReview --> Approved
    InReview --> Rejected
    InReview --> ChangesRequested
    ChangesRequested --> Pending
    Pending --> Expired
    InReview --> Expired
    Pending --> Cancelled
    InReview --> Cancelled
    Approved --> Consumed
    Approved --> Invalidated
    Rejected --> [*]
    Expired --> [*]
    Cancelled --> [*]
    Consumed --> [*]
    Invalidated --> [*]
```

Approval states:

- Pending.
- In Review.
- Approved.
- Rejected.
- Changes Requested.
- Expired.
- Cancelled.
- Consumed.
- Invalidated.

`Consumed` means the approved operation was successfully authorized for execution under the approval contract. The actual external operation result must be recorded separately.

An approved request must not be reusable for a different operation.

## 9. Approval Policy Model

Approval requirements must be policy-driven.

Example:

| Operation | Risk | Approval Requirement |
|---|---|---|
| Read public repository | Low | No additional approval |
| Comment on pull request | Medium | Policy-dependent |
| Merge protected pull request | High | Authorized human approval |
| Deploy to production | High | Required approval |
| Delete production database | Critical | Multiple approvals or prohibited |
| Modify security policies | Critical | Restricted administrative approval |

These are examples, not universal policy decisions.

### 9.1 Policy Attributes

Approval policies may evaluate:

- Tenant.
- Project.
- User.
- Agent.
- Workflow.
- Tool.
- Operation.
- Resource.
- Environment.
- Data classification.
- Risk level.
- Business unit.
- Time window.

### 9.2 Approval Cardinality

Support:

- Single approver.
- Multiple independent approvers.
- Quorum-based approval.
- Sequential approval.
- Group approval.

For example, production deployment might require:

1. Technical owner approval.
2. Operations approval.

Both decisions must satisfy the configured policy.

### 9.3 Policy Precedence

The platform should support organization, tenant, project, and operation-specific policies.

Security requirements must follow a restrictive precedence model.

A tenant or project configuration must not weaken mandatory platform security controls.

## 10. Approval Binding and Integrity

This is one of the most important security controls.

An approval must be bound to an immutable operation description.

### 10.1 Approval Binding Contract

The approval request should include:

- Approval ID.
- Tenant ID.
- Workflow ID.
- Execution ID.
- Requester identity.
- Agent identity.
- Tool ID and version.
- Operation identifier.
- Target resource identifier.
- Canonical operation parameters or protected parameter reference.
- Resource version or revision.
- Risk classification.
- Policy version.
- Expiry timestamp.
- Request checksum.

The checksum should be calculated over a canonical representation of the operation and its security-relevant attributes.

Sensitive parameters should be encrypted or referenced securely, not copied into broadly visible approval screens.

### 10.2 Exact Operation Binding

Consider a workflow that requests approval to merge pull request 42 at commit `abc123`.

The approval is valid only for the exact approved context.

If the pull request changes to commit `def456`, the previous approval is invalid.

Likewise, changing the target repository, deployment environment, or operation parameters must invalidate the approval.

### 10.3 Revalidation Before Execution

```mermaid id="h8n4bf"
sequenceDiagram
    participant W as Workflow Engine
    participant A as Approval Service
    participant I as IAM
    participant P as Policy Engine
    participant G as Tool Execution Gateway
    participant S as Enterprise System

    W->>A: Create approval request
    A->>P: Resolve approval requirements
    P-->>A: Approval policy
    A-->>W: Pending approval

    Note over A: Human reviews exact operation

    W->>A: Retrieve approval outcome
    A-->>W: Approved request and checksum

    W->>G: Submit exact approved operation
    G->>A: Validate approval binding
    A-->>G: Binding validation result

    G->>I: Verify current authorization
    I-->>G: Authorization context

    G->>P: Re-evaluate current policy
    P-->>G: Final authorization decision

    alt All checks pass
        G->>S: Execute operation
        S-->>G: Operation result
        G-->>W: Result
    else Any check fails
        G-->>W: Reject execution
    end
```

Approval alone does not guarantee execution.

The gateway must verify:

1. The approval is valid and unexpired.
2. The operation checksum matches.
3. The target resource version is unchanged.
4. The approver had authority when the decision was made.
5. The approval policy is still satisfied.
6. Current authorization remains valid.
7. The operation has not already been consumed.

## 11. Separation of Duties

The platform must support separation-of-duties rules.

Examples:

- A user cannot approve their own request.
- An agent cannot approve its own proposed action.
- A workflow owner may be prohibited from approving production changes.
- A developer may approve a code review but not a production deployment.
- A security administrator may be required for sensitive security changes.

Approver eligibility must be checked against current IAM and authorization data.

Where policy requires, approval should also record the approver's role and authority context at decision time.

## 12. Delegation and Reassignment

The platform should support controlled delegation.

Possible cases:

- Approver delegates during absence.
- Manager reassigns an overdue task.
- Approval group membership changes.
- Administrator reassigns a task after organizational change.

Controls:

- Delegation must be authorized.
- Delegation must have a defined scope.
- Delegation must have an expiry.
- Delegation must be audited.
- Delegated authority cannot exceed the delegator's authority.
- Self-approval restrictions still apply.

Delegation of a task does not automatically transfer the original approver's identity or decision authority.

## 13. Timeout and Escalation

Every approval policy should define timeout behavior.

Possible outcomes:

- Expire the request.
- Escalate to a manager.
- Reassign to an authorized group.
- Pause the workflow.
- Cancel the workflow.
- Request an alternative approver.

Timeout must never automatically approve an operation.

### 13.1 Escalation Example

```mermaid id="m5w3kc"
flowchart TD
    A["Approval Request Created"] --> B["Assign Primary Approver"]
    B --> C{"Decision Before Deadline?"}
    C -->|Approved| D["Continue Workflow"]
    C -->|Rejected| E["Stop or Handle Rejection"]
    C -->|No Response| F["Escalate"]
    F --> G["Assign Authorized Secondary Approver"]
    G --> H{"Decision Before Final Deadline?"}
    H -->|Approved| D
    H -->|Rejected| E
    H -->|No Response| I["Expire or Cancel Workflow"]
```

## 14. Human Approval and Workflow Orchestration

The Workflow Engine owns the execution state and coordinates waiting for human decisions.

The Approval Service owns approval request and decision records.

The Human Task Service owns assigned human work.

These are separate responsibilities.

Example workflow:

1. Agent prepares a change.
2. Agent validates the change.
3. Workflow Engine requests approval.
4. Approval Service evaluates policy.
5. Human Task Service creates the review task.
6. Approver receives a notification.
7. Approver reviews the operation.
8. Approval Service records the decision.
9. Workflow Engine resumes.
10. Tool Execution Gateway revalidates approval and authorization.
11. Integration Layer executes the approved operation.
12. Workflow records the outcome.

The Workflow Engine must not treat a frontend response as authoritative approval without retrieving and validating the server-side approval record.

## 15. Approval Evidence

An approval request should provide sufficient information for a responsible decision.

Evidence may include:

- Agent-generated recommendation.
- Operation description.
- Target resource.
- Before-and-after values.
- Proposed changes.
- Risk assessment.
- Policy findings.
- Test results.
- Security scan results.
- Relevant execution trace.
- Source documents.
- Impact analysis.

Evidence must have source references and version information where applicable.

The platform must distinguish generated claims from verified evidence.

## 16. Human Approval Frontend

The frontend should provide a dedicated Human Tasks and Approvals module.

### 16.1 Approval Inbox

Display:

- Request title.
- Request type.
- Requester.
- Agent.
- Project.
- Risk level.
- Due date.
- Status.
- Required approval count.

Support filters for:

- Pending.
- Assigned to me.
- Overdue.
- High risk.
- Project.
- Request type.

### 16.2 Approval Details

Display:

- Full operation summary.
- Target resource.
- Exact operation parameters where safe.
- Resource version.
- Risk assessment.
- Required approvals.
- Evidence and supporting artifacts.
- Related execution trace.
- Previous decisions.
- Approval expiry.

### 16.3 Decision Actions

Support:

- Approve.
- Reject.
- Request changes.
- Add comments.

The frontend must submit decisions through authenticated APIs. It must not make direct calls to enterprise systems.

### 16.4 Human Task Dashboard

Display:

- Assigned tasks.
- Pending reviews.
- Completed tasks.
- Overdue tasks.
- Escalated tasks.
- Workload by team or group.

### 16.5 Administrative Interface

Authorized administrators can:

- Configure approval policies.
- Manage approver groups.
- Configure escalation rules.
- Review approval history.
- Investigate expired or invalidated approvals.

## 17. APIs

Suggested endpoints:

```http
GET    /api/v1/human-tasks
POST   /api/v1/human-tasks
GET    /api/v1/human-tasks/{task_id}
POST   /api/v1/human-tasks/{task_id}/claim
POST   /api/v1/human-tasks/{task_id}/complete
POST   /api/v1/human-tasks/{task_id}/reassign
POST   /api/v1/human-tasks/{task_id}/delegate

GET    /api/v1/approvals
POST   /api/v1/approvals
GET    /api/v1/approvals/{approval_id}
POST   /api/v1/approvals/{approval_id}/approve
POST   /api/v1/approvals/{approval_id}/reject
POST   /api/v1/approvals/{approval_id}/request-changes
POST   /api/v1/approvals/{approval_id}/cancel

GET    /api/v1/approval-policies
POST   /api/v1/approval-policies
PATCH  /api/v1/approval-policies/{policy_id}

GET    /api/v1/approval-history
```

All decisions must enforce current user authorization, request state, separation-of-duties rules, and tenant scope.

## 18. Data Model

### Human Task

- Task ID.
- Tenant ID.
- Workflow ID.
- Execution ID.
- Task type.
- Title.
- Description.
- Assigned user or group.
- Status.
- Due date.
- Created timestamp.
- Completed timestamp.

### Approval Request

- Approval ID.
- Tenant ID.
- Workflow ID.
- Execution ID.
- Requester ID.
- Operation reference.
- Operation checksum.
- Resource version.
- Policy version.
- Risk classification.
- Status.
- Expiry.
- Created timestamp.

### Approval Decision

- Decision ID.
- Approval ID.
- Approver ID.
- Decision.
- Comments.
- Authority context.
- Timestamp.

### Approval Policy

- Policy ID.
- Tenant scope.
- Operation type.
- Conditions.
- Required approver groups.
- Approval cardinality.
- Separation-of-duties rules.
- Expiry and escalation configuration.
- Version.
- Status.

### Approval Evidence

- Evidence ID.
- Approval ID.
- Evidence type.
- Artifact reference.
- Source reference.
- Version.
- Classification.

### Approval Event

- Event ID.
- Approval ID.
- Previous state.
- New state.
- Actor.
- Timestamp.
- Correlation ID.

## 19. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── human_oversight/
    ├── domain/
    │   ├── human_task.py
    │   ├── approval_request.py
    │   ├── approval_decision.py
    │   ├── approval_policy.py
    │   └── approval_evidence.py
    ├── tasks/
    │   ├── task_service.py
    │   ├── assignment_service.py
    │   └── escalation_service.py
    ├── approvals/
    │   ├── approval_service.py
    │   ├── approval_validator.py
    │   ├── approval_binding.py
    │   └── decision_service.py
    ├── policies/
    │   └── approval_policy_service.py
    ├── notifications/
    │   └── notification_service.py
    ├── audit/
    │   └── approval_audit.py
    └── api/
        └── routes.py
```

The module should integrate with existing IAM, Policy Engine, Workflow Engine, Notification Service, and Tool Execution Gateway.

## 20. Reliability and Operational Requirements

The approval system must be durable.

Requirements:

- Persist tasks and decisions in PostgreSQL.
- Do not rely on worker memory.
- Use transactional state transitions.
- Use the transactional outbox for approval events.
- Support idempotent decision submission.
- Prevent duplicate approvals from concurrent requests.
- Use optimistic concurrency or explicit state-version checks.
- Persist deadlines and escalation state.
- Recover pending approvals after service restart.
- Ensure expired requests cannot be approved through stale UI sessions.

Notifications may be retried independently without duplicating approval decisions.

A notification delivery failure must not silently change the approval state.

## 21. Security and Privacy

Required controls:

- OIDC authentication.
- RBAC and ABAC authorization.
- Tenant isolation.
- Approver authority validation.
- Separation of duties.
- Approval binding integrity.
- Secure evidence access.
- Protection against replay.
- Audit logging.
- Encryption at rest and in transit.
- Sensitive data redaction.
- Session and CSRF protection where applicable.

### 21.1 Approval Replay Protection

An approval must be consumed at most once for the bound operation, unless a specific policy defines a safe retry for the same idempotent operation.

### 21.2 Approval Revocation

An approval may become invalid because of:

- Expiry.
- Resource changes.
- Operation changes.
- Policy changes.
- Approver authority revocation.
- Request cancellation.
- Agent or tool suspension.
- Security incident.

The execution gateway must reject invalidated approvals.

### 21.3 High-Risk Operations

For critical operations, the platform should consider:

- Multiple independent approvers.
- Stronger authentication.
- Time-bound approval.
- Explicit operation summaries.
- Additional evidence.
- Restricted approver groups.
- Out-of-band notification.

## 22. Observability and Audit

The platform should emit events such as:

- human_task.created
- human_task.assigned
- human_task.claimed
- human_task.completed
- human_task.escalated
- approval.requested
- approval.approved
- approval.rejected
- approval.expired
- approval.invalidated
- approval.consumed

Every approval must be correlated with:

- Tenant.
- User.
- Agent.
- Workflow.
- Execution.
- Tool.
- Target resource.
- Operation checksum.
- Policy version.
- Trace ID.

Approval decisions are business and security audit records. They must not be lost because operational telemetry is sampled.

## 23. Testing Strategy

### Unit Tests

- Approval policy evaluation.
- Approver eligibility.
- Approval lifecycle transitions.
- Separation-of-duties checks.
- Operation checksum generation.
- Expiry handling.
- Delegation rules.

### Integration Tests

- Workflow suspension and resumption.
- Task assignment.
- Notification delivery.
- Approval persistence.
- Gateway approval verification.
- Policy re-evaluation.

### Security Tests

- Self-approval attempts.
- Unauthorized approver attempts.
- Cross-tenant approval access.
- Approval replay.
- Modified operation parameters.
- Changed resource version.
- Expired approval.
- Revoked approver permissions.
- Stale frontend submission.
- Duplicate concurrent decisions.

### End-to-End Tests

1. Start a workflow that requires approval.
2. Verify an approval request is created.
3. Verify an authorized approver receives a task.
4. Open the approval details.
5. Approve the exact operation.
6. Verify the workflow resumes.
7. Verify the gateway validates the approval.
8. Verify the external operation executes.
9. Verify the approval becomes consumed.
10. Modify the target resource and verify an old approval cannot authorize the changed operation.
11. Test rejection and timeout paths.

## 24. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| HITL-001 | Support human task creation. | Must |
| HITL-002 | Support task assignment to users and groups. | Must |
| HITL-003 | Support task claiming and completion. | Must |
| HITL-004 | Support approval request creation. | Must |
| HITL-005 | Support policy-driven approval requirements. | Must |
| HITL-006 | Support multiple approval patterns. | Should |
| HITL-007 | Support separation-of-duties rules. | Must |
| HITL-008 | Bind approval to exact operation parameters. | Must |
| HITL-009 | Bind approval to resource version. | Must |
| HITL-010 | Validate approval before execution. | Must |
| HITL-011 | Support approval expiry. | Must |
| HITL-012 | Support rejection and change requests. | Must |
| HITL-013 | Support delegation and reassignment. | Should |
| HITL-014 | Support escalation. | Should |
| HITL-015 | Support approval evidence. | Must |
| HITL-016 | Support approval history. | Must |
| HITL-017 | Support task and approval notifications. | Should |
| HITL-018 | Support approval invalidation. | Must |
| HITL-019 | Prevent approval replay. | Must |
| HITL-020 | Support tenant isolation. | Must |
| HITL-021 | Integrate with Workflow Engine. | Must |
| HITL-022 | Integrate with Tool Execution Gateway. | Must |
| HITL-023 | Provide approval inbox and detail screens. | Must |
| HITL-024 | Audit all approval decisions. | Must |
| HITL-025 | Recover pending tasks and approvals after restart. | Must |

## 25. Implementation Roadmap

### Phase 1 — Human Task Foundation

- Define task and approval domain models.
- Implement task APIs.
- Implement assignment.
- Implement approval lifecycle.
- Persist approval decisions.

### Phase 2 — Workflow Integration

- Add workflow wait states.
- Implement approval creation from workflow steps.
- Implement workflow resumption.
- Integrate Tool Execution Gateway.
- Implement approval binding and revalidation.

### Phase 3 — Frontend

- Build Approval Inbox.
- Build Human Task Dashboard.
- Build Approval Details.
- Implement decision actions.
- Add approval history.

### Phase 4 — Governance

- Implement policy-driven approvals.
- Add separation of duties.
- Add multiple approvers.
- Add delegation and escalation.
- Add approval evidence.

### Phase 5 — Advanced Capabilities

- Enterprise messaging integrations.
- Advanced approval analytics.
- Risk-based approval recommendations.
- Advanced approval policy administration.
- Approval process optimization.

## 26. Definition of Done

The Human-in-the-Loop capability is ready when:

- Human tasks can be created and assigned.
- Approval requests can be generated by workflows.
- Approval policies determine eligible approvers.
- Unauthorized users cannot approve operations.
- Self-approval restrictions are enforced.
- Approvals are bound to exact operation parameters and resource versions.
- Changed operations invalidate previous approvals.
- The Tool Execution Gateway validates approvals before execution.
- Approval replay is prevented.
- Expiry and escalation are supported.
- Decisions are durably stored and audited.
- Pending approvals survive service restarts.
- The frontend provides a usable approval inbox and review experience.

## 27. Open Architecture Decisions

| Decision | Status |
|---|---|
| Approval policy engine implementation | Reuse platform PDP; approval policy model to define |
| Approval group source | Enterprise IAM integration to finalize |
| Notification providers | To select |
| Strong authentication for critical approvals | To define |
| Multiple-approver semantics | To define |
| Delegation constraints | To define |
| Approval retention periods | To define |
| Evidence storage and classification | Reuse artifact storage and data governance |
| Approval expiry defaults | To define |
| Approval revocation propagation | To define |

---

**Architecture decision:** The Agent Harness will implement a centralized Human Task and Approval Management capability integrated with the Workflow Engine, IAM, Policy Engine, and Tool Execution Gateway. Human decisions must be authenticated, authorized, auditable, and bound to exact operations and resource versions. An approval is never a substitute for current authorization, and no timeout or missing response may be interpreted as approval.
