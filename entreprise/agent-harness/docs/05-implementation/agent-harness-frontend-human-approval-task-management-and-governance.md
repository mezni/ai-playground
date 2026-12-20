# Agent Harness Frontend Human Approval, Task Management & Governance Implementation

**Document ID:** DOC-111  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Human-in-the-Loop Governance

---

# 1. Purpose

This document defines the frontend implementation for Human-in-the-Loop (HITL) capabilities in Agent Harness.

The frontend must allow authorized users to:

- View pending human tasks.
- Review agent-generated approval requests.
- Inspect the operation requiring approval.
- Review associated evidence and artifacts.
- Approve or reject operations.
- Request additional information.
- Assign and reassign tasks.
- Delegate tasks where permitted.
- Escalate overdue tasks.
- Track approval history.
- Inspect approval policies.
- Monitor approval performance.
- Review audit evidence.

The objective is to provide effective human oversight without weakening the platform's authorization, governance, or execution controls.

# 2. Architectural Principles

1. Human approval is a first-class platform capability.
2. Approval decisions are made by authorized human identities.
3. Approval is not equivalent to authorization.
4. Approval applies to an exact operation and resource version.
5. Approval evidence must be retained.
6. Approval policies are evaluated by backend services.
7. The frontend must not independently determine whether an approval is valid.
8. Sensitive actions require clear contextual information.
9. Delegation and reassignment must follow policy.
10. Expired or invalidated approvals must not be executable.
11. Approval decisions must be auditable.
12. Agents must not be able to impersonate human approvers.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/human-tasks/
├── api/
│   ├── human-tasks-api.ts
│   ├── approvals-api.ts
│   └── approval-policies-api.ts
├── components/
│   ├── approval-card.tsx
│   ├── approval-details.tsx
│   ├── approval-decision-panel.tsx
│   ├── approval-evidence-panel.tsx
│   ├── task-assignment-dialog.tsx
│   ├── task-delegation-dialog.tsx
│   ├── task-escalation-panel.tsx
│   ├── approval-history.tsx
│   ├── approval-status-badge.tsx
│   └── approval-policy-summary.tsx
├── hooks/
│   ├── use-human-tasks.ts
│   ├── use-approvals.ts
│   └── use-approval-policies.ts
├── pages/
│   ├── approval-inbox-page.tsx
│   ├── approval-details-page.tsx
│   ├── my-tasks-page.tsx
│   ├── task-management-page.tsx
│   └── approval-history-page.tsx
├── schemas/
├── types/
└── utils/
```

# 4. Main Screens

| Screen | Purpose | Primary users |
|---|---|---|
| Approval Inbox | Review pending approvals | Approvers |
| Approval Details | Inspect an approval request | Approvers, auditors |
| My Tasks | View assigned human tasks | All task assignees |
| Task Management | Manage task assignments | Authorized administrators |
| Approval History | Review past decisions | Auditors, administrators |
| Approval Policies | Inspect configured approval requirements | Governance administrators |

# 5. Approval Inbox

The Approval Inbox is the main entry point for human decisions.

## 5.1 Approval list

Recommended columns:

| Column | Description |
|---|---|
| Request ID | Unique approval identifier |
| Operation | Requested action |
| Resource | Affected resource |
| Initiated by | User, agent, or workflow |
| Risk level | Calculated risk classification |
| Requested at | Submission timestamp |
| Due date | Approval deadline |
| Status | Current approval state |
| Assignment | Assigned approver or group |
| Actions | Review request |

## 5.2 Filters

Support:

- Pending approvals.
- Assigned to me.
- Assigned to my groups.
- High-risk approvals.
- Overdue approvals.
- Expiring approvals.
- Approved.
- Rejected.
- Cancelled.
- Invalidated.

Filters must be applied server-side for large datasets.

## 5.3 Inbox prioritization

Prioritize:

1. Critical-risk operations.
2. High-risk operations.
3. Overdue tasks.
4. Tasks approaching their deadline.
5. Normal pending approvals.

Priority must be derived from backend-provided policy information, not arbitrary frontend assumptions.

# 6. Approval Details

The Approval Details page must give the approver sufficient context to make an informed decision.

## 6.1 Required sections

1. Approval summary.
2. Requested operation.
3. Affected resource.
4. Initiating identity.
5. Agent and workflow information.
6. Risk assessment.
7. Policy requirements.
8. Operation parameters.
9. Evidence and artifacts.
10. Previous decisions.
11. Approval deadline.
12. Decision controls.

## 6.2 Operation summary

Display:

- Operation type.
- Target system.
- Target resource.
- Requested changes.
- Expected impact.
- Current resource version.
- Operation expiration.
- Required approval level.

Example:

```text
Approval Request

Operation:
Merge Pull Request

Repository:
payments-service

Pull Request:
#245

Target Branch:
main

Commit SHA:
abc123...

Risk:
High

Requested By:
Developer Agent

Required Decision:
Authorized Engineering Approver
```

The example is illustrative.

# 7. Approval Evidence

Approvers must be able to inspect supporting evidence.

Possible evidence:

- Agent execution summary.
- Code review findings.
- Test results.
- Security scan results.
- Policy evaluation.
- Artifact references.
- Relevant trace information.
- Resource version and checksum.
- Previous approval decisions.

Evidence must be:

- Associated with the correct execution.
- Authorized for the current user.
- Traceable to its source.
- Versioned where appropriate.
- Protected against unauthorized modification.

The frontend must distinguish between evidence generated by an agent and evidence verified by an authoritative external system.

# 8. Approval Decision Interface

The decision panel must support:

- Approve.
- Reject.
- Request changes.
- Request additional information, where supported.

For high-risk operations, require explicit confirmation.

Where policy requires justification, the frontend must enforce a non-empty reason field before submission.

## 8.1 Approval confirmation

Before approval, show:

- Exact operation.
- Target resource.
- Operation parameters.
- Resource version.
- Commit SHA or checksum, where applicable.
- Approval expiry.
- Applicable risk classification.

The user must explicitly confirm the decision.

## 8.2 Rejection

Rejection should support:

- Rejection reason.
- Optional comments.
- Related evidence.
- Workflow handling instructions, where policy allows.

A rejection must not be interpreted as an automatic retry or a new approval request.

# 9. Approval Integrity

Approval must bind to the exact operation.

The frontend must display a backend-provided approval fingerprint or equivalent operation identity where appropriate.

The backend must verify:

- Approval request identifier.
- Tenant.
- Workflow and execution.
- Resource identity.
- Resource version.
- Operation parameters.
- Operation checksum.
- Policy version.
- Approver identity.
- Approver authority.
- Approval expiration.
- One-time consumption status.

The frontend cannot independently validate this information.

## 9.1 Changed operation

If the operation changes after approval:

- The approval must be invalidated or rejected at execution time.
- The frontend must display the changed operation.
- A new approval must be requested when required.

Example:

A pull request approval references commit `abc123`.

A new commit `def456` is pushed.

The original approval must not authorize merging the new commit.

# 10. Human Task Management

Human tasks are broader than approval requests.

Task types may include:

- Approval.
- Review.
- Clarification.
- Exception handling.
- Manual completion.
- Decision selection.
- Quality review.

The frontend must distinguish task status from approval decision status.

## 10.1 Task lifecycle

```text
CREATED
  |
  v
ASSIGNED
  |
  v
IN_PROGRESS
  |
  +----> WAITING_FOR_INFORMATION
  |
  +----> ESCALATED
  |
  v
COMPLETED
```

Additional terminal states may include cancelled and expired.

The backend owns the canonical task state machine.

## 10.2 My Tasks

Display:

- Task title.
- Task type.
- Related execution.
- Related workflow.
- Assigned date.
- Due date.
- Priority.
- Current status.
- Available actions.

# 11. Task Assignment

Authorized users may assign tasks to:

- Individual users.
- Groups.
- Roles.
- Approval teams.

The assignment dialog must display only eligible targets returned by the backend.

The backend must validate:

- Tenant membership.
- Assignee eligibility.
- Required role.
- Separation-of-duties constraints.
- Assignment policy.

# 12. Delegation

Delegation allows an authorized user to transfer a task to another eligible person.

The frontend must display:

- Current assignee.
- Proposed delegate.
- Delegation scope.
- Delegation expiry.
- Reason.
- Whether the original assignee retains visibility.

The backend must enforce delegation policy.

Delegation must not allow an approver to bypass separation-of-duties requirements or delegate to an unauthorized identity.

# 13. Escalation

Tasks may be escalated because of:

- Missed deadlines.
- Unavailability of the assignee.
- High-risk operation requirements.
- Policy-defined escalation conditions.

The frontend must display:

- Escalation reason.
- Escalation level.
- Previous assignee.
- Current assignee.
- Escalation timestamp.
- Next expected action.

The frontend must not automatically approve tasks when an approval deadline expires.

**Timeout is not approval.**

# 14. Approval Policies

The frontend must provide authorized governance users with visibility into approval policies.

Policy examples:

| Risk | Approval requirement |
|---|---|
| Low | No additional approval or single approval |
| Medium | Single authorized approver |
| High | Senior approver or multiple approvals |
| Critical | Multiple approvals and separation of duties |

These are illustrative defaults. The actual policy must be configured and evaluated by the backend.

The frontend may display:

- Policy name.
- Policy version.
- Applicable operation types.
- Risk classification.
- Required approver roles.
- Approval count.
- Quorum requirements.
- Expiration rules.
- Escalation rules.
- Status.

Policy modification and activation must follow Configuration and Release Management governance.

# 15. Multiple Approval Patterns

The frontend should support different approval models.

## 15.1 Single approval

One eligible approver makes the decision.

## 15.2 Sequential approval

Approvers must decide in a defined order.

## 15.3 Parallel approval

Multiple approvers may decide independently.

## 15.4 Quorum approval

A required number of eligible approvers must approve.

## 15.5 Group approval

An authorized member of a configured group may decide.

The frontend must show:

- Required number of approvals.
- Completed approvals.
- Pending approvers, where permitted.
- Rejections.
- Current approval progress.

# 16. Real-Time Updates

Use the centralized SSE mechanism defined in DOC-106.

Events may include:

- New approval request.
- Task assignment.
- Task reassignment.
- Approval submitted.
- Approval rejected.
- Approval expired.
- Approval invalidated.
- Task escalated.
- Task completed.

The frontend must reconcile event updates against authoritative backend state.

Duplicate or delayed events must not create duplicate approval actions.

# 17. Notifications

The frontend should provide:

- In-app notifications.
- Approval reminders.
- Task assignment notifications.
- Escalation notifications.
- Approval result notifications.

External notifications such as email or enterprise messaging are delivered through backend notification services.

The frontend must not be responsible for reliable notification delivery.

# 18. API Integration

The frontend should use dedicated APIs.

Illustrative endpoints:

```http
GET    /api/v1/approvals
GET    /api/v1/approvals/{approval_id}
POST   /api/v1/approvals/{approval_id}/approve
POST   /api/v1/approvals/{approval_id}/reject

GET    /api/v1/human-tasks
GET    /api/v1/human-tasks/{task_id}
POST   /api/v1/human-tasks/{task_id}/assign
POST   /api/v1/human-tasks/{task_id}/delegate
POST   /api/v1/human-tasks/{task_id}/escalate
POST   /api/v1/human-tasks/{task_id}/complete

GET    /api/v1/approval-policies
GET    /api/v1/approval-policies/{policy_id}
```

These endpoints are illustrative and must be aligned with DOC-100.

Every decision request must use the backend's idempotency and concurrency contract.

# 19. State Management

Use TanStack Query for:

- Approval lists.
- Approval details.
- Task lists.
- Task details.
- Approval policies.
- Approval history.

Use Zustand for local interface state:

- Selected inbox filters.
- Selected task.
- Expanded evidence sections.
- Local decision form state.

After a decision:

1. Wait for backend confirmation.
2. Invalidate relevant approval and task queries.
3. Refresh the authoritative state.
4. Display the confirmed result.

Do not optimistically mark an approval as approved.

# 20. Security and Privacy

The frontend must enforce presentation-level access controls for:

- Viewing approvals.
- Viewing evidence.
- Making decisions.
- Assigning tasks.
- Delegating tasks.
- Escalating tasks.
- Viewing approval policies.
- Viewing audit history.

Additional requirements:

- Sensitive operation details must be permission-controlled.
- Evidence links must use authorized access mechanisms.
- Approval decisions must be associated with authenticated human identities.
- Agents must not impersonate approvers.
- Session expiration must interrupt sensitive operations.
- Tenant isolation applies to all task and approval data.
- Approval decisions must not be cached inappropriately.
- Sensitive approval information must not be exposed through browser logs or telemetry.

Backend services must revalidate current authorization immediately before executing the approved operation.

# 21. Accessibility

Approval screens must support:

- Keyboard navigation.
- Accessible form labels.
- Clear decision descriptions.
- Focus management.
- Screen-reader announcements.
- Visible status indicators.
- Accessible evidence navigation.
- Confirmation dialogs for sensitive actions.

Do not rely exclusively on color to communicate approval status or risk.

# 22. Frontend Requirements

| ID | Requirement |
|---|---|
| HITL-FE-001 | Provide an Approval Inbox |
| HITL-FE-002 | Display approval details |
| HITL-FE-003 | Display requested operation and resource |
| HITL-FE-004 | Display supporting evidence |
| HITL-FE-005 | Support approval decisions |
| HITL-FE-006 | Support rejection decisions |
| HITL-FE-007 | Support request-for-information actions |
| HITL-FE-008 | Display approval integrity information |
| HITL-FE-009 | Support approval history |
| HITL-FE-010 | Provide My Tasks |
| HITL-FE-011 | Support task assignment |
| HITL-FE-012 | Support task reassignment |
| HITL-FE-013 | Support controlled delegation |
| HITL-FE-014 | Display escalation information |
| HITL-FE-015 | Support approval policy visibility |
| HITL-FE-016 | Display multiple approval progress |
| HITL-FE-017 | Support real-time task updates |
| HITL-FE-018 | Reconcile approval state with backend |
| HITL-FE-019 | Enforce permission-aware UI behavior |
| HITL-FE-020 | Enforce tenant-scoped data access |
| HITL-FE-021 | Protect sensitive evidence |
| HITL-FE-022 | Prevent duplicate decision submissions |
| HITL-FE-023 | Handle approval expiration |
| HITL-FE-024 | Meet accessibility requirements |

# 23. Testing Strategy

## Unit tests

- Approval status mapping.
- Task status mapping.
- Decision form validation.
- Policy presentation.
- Approval progress calculations.

## Component tests

- Approval card.
- Approval details.
- Decision panel.
- Evidence panel.
- Assignment dialog.
- Delegation dialog.
- Escalation panel.
- Approval history.

## Integration tests

- Approval list API.
- Approval detail API.
- Approve API.
- Reject API.
- Task assignment API.
- Delegation API.
- Escalation API.
- Approval policy API.
- SSE updates.

## End-to-end tests

- Approver opens inbox.
- Approver reviews operation evidence.
- Approver approves a valid request.
- Approver rejects a request with justification.
- Task is reassigned.
- Task is escalated.
- Approval expires.
- Operation changes after approval.
- Approval is invalidated.
- Unauthorized user attempts a decision.
- User switches tenants while viewing an approval.

## Security tests

- Approval replay.
- Duplicate decision submission.
- Expired approval.
- Unauthorized approver.
- Separation-of-duties violation.
- Cross-tenant approval access.
- Modified operation after approval.
- Unauthorized evidence access.

# 24. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| HITL-FE-01 | Approval Inbox | Approval list |
| HITL-FE-02 | Approval details | Request detail page |
| HITL-FE-03 | Evidence | Evidence inspection |
| HITL-FE-04 | Decision interface | Approve and reject |
| HITL-FE-05 | Approval integrity | Operation fingerprint display |
| HITL-FE-06 | Task management | My Tasks |
| HITL-FE-07 | Assignment | Assignment interface |
| HITL-FE-08 | Delegation | Delegation interface |
| HITL-FE-09 | Escalation | Escalation visibility and actions |
| HITL-FE-10 | Policy visibility | Approval policy interface |
| HITL-FE-11 | Multi-approval | Quorum and progress visualization |
| HITL-FE-12 | Real-time | SSE integration |
| HITL-FE-13 | Audit | Approval history |
| HITL-FE-14 | Security | Authorization and isolation tests |
| HITL-FE-15 | Accessibility | Accessibility validation |

# 25. Definition of Done

The implementation is complete when:

- Approval Inbox is available.
- Approval details are accessible.
- Operation details are clearly presented.
- Evidence can be inspected securely.
- Approve and reject actions work.
- Duplicate decisions are prevented.
- Approval expiration is handled.
- Operation changes invalidate approval.
- My Tasks is available.
- Assignment and delegation follow backend policy.
- Escalation is visible.
- Multiple approval patterns are supported where configured.
- Real-time updates work.
- Approval history is accessible to authorized users.
- Tenant isolation is verified.
- Accessibility and security tests pass.

# 26. Architecture Decisions to Confirm

1. **ADR-HITL-FE-01:** Approval Inbox interaction model.
2. **ADR-HITL-FE-02:** Evidence visualization and access.
3. **ADR-HITL-FE-03:** Approval fingerprint presentation.
4. **ADR-HITL-FE-04:** Delegation and reassignment UX.
5. **ADR-HITL-FE-05:** Approval notification integration.
6. **ADR-HITL-FE-06:** Real-time approval update strategy.

# 27. Final Architecture Decision

Agent Harness will provide a dedicated Human Task and Approval Management frontend module.

Users will be able to inspect requested operations, review evidence, make authorized decisions, manage assigned tasks, and track approval history.

The frontend will display approval context and provide a clear decision interface, while the backend remains responsible for approval policy evaluation, authorization, integrity verification, expiration, and one-time consumption.

Approval decisions must be bound to exact operation parameters and resource versions.

**No human approval may authorize an operation that differs from the operation the approver actually reviewed.**
