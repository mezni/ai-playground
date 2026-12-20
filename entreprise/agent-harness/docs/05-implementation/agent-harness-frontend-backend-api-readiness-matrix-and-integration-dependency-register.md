# Agent Harness Frontend Backend API Readiness Matrix & Integration Dependency Register

**Document ID:** DOC-141  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Backend Integration Governance

---

# 1. Purpose

This document defines the backend API capabilities required to implement and integrate the Agent Harness frontend MVP.

It provides a shared reference for frontend and backend engineering teams to:

- Identify frontend API dependencies.
- Define API ownership.
- Track API implementation readiness.
- Validate OpenAPI contract completeness.
- Establish authorization requirements.
- Define integration acceptance criteria.
- Identify blockers before frontend implementation.
- Prevent frontend/backend contract drift.

The frontend must not invent backend behavior or independently define business rules that belong to the platform.

The backend remains authoritative for:

- Authentication.
- Authorization.
- Tenant isolation.
- Agent and workflow validation.
- Execution lifecycle.
- Tool permissions.
- Approval enforcement.
- Artifact access.
- Evaluation results.
- Usage metering.
- Cost calculation.
- Budget enforcement.
- Release promotion.

# 2. API Integration Principles

## 2.1 API-first development

Every frontend feature must have an agreed API contract before production integration begins.

The contract must define:

- Endpoint.
- HTTP method.
- Request schema.
- Response schema.
- Error behavior.
- Authorization requirements.
- Tenant scope.
- Pagination.
- Filtering.
- Sorting.
- Concurrency behavior.
- Idempotency requirements.
- Rate limits where relevant.

## 2.2 OpenAPI as source of truth

The backend OpenAPI specification is the authoritative API contract.

Frontend TypeScript types should be generated from the approved OpenAPI specification.

Manual frontend types must not silently diverge from backend schemas.

## 2.3 API versioning

Recommended approach:

```text
/api/v1/...
```

Breaking changes require an explicit compatibility and migration strategy.

Additive changes should preserve compatibility where possible.

## 2.4 Standard response behavior

Use consistent response conventions.

Successful resource retrieval:

```json
{
  "id": "resource-id",
  "name": "Example resource",
  "created_at": "2026-12-19T15:00:00Z"
}
```

Paginated response:

```json
{
  "items": [],
  "page": 1,
  "page_size": 20,
  "total": 0,
  "has_next": false
}
```

Standard error response should follow RFC 9457 Problem Details or an explicitly documented compatible extension.

# 3. API Domain Inventory

The MVP requires the following API domains:

| API domain | Frontend module | Priority |
|---|---|---|
| Authentication and session | Auth | P0 |
| Tenant and environment | Application shell | P0 |
| Permissions | Shared authorization | P0 |
| Agents | Agent management | P0 |
| Agent versions | Agent management | P0 |
| Workflows | Workflow management | P0 |
| Workflow versions | Workflow management | P0 |
| Workflow validation | Workflow designer | P0 |
| Executions | Execution console | P0 |
| Execution events | Execution console | P0 |
| Traces | Trace explorer | P0 |
| Approvals | Human approval | P0 |
| Artifacts | Artifact management | P1 |
| Evaluations | Evaluation center | P1 |
| Usage and cost | FinOps | P1 |
| Knowledge sources | Knowledge management | P1 |
| Releases | Configuration and release | P2 |

# 4. Authentication and Session APIs

## 4.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| AUTH-001 | GET | `/api/v1/auth/session` | Retrieve current session |
| AUTH-002 | POST | `/api/v1/auth/logout` | End application session |
| AUTH-003 | GET | `/api/v1/auth/permissions` | Retrieve effective permissions |

Login and OIDC callback handling may be owned by the identity provider and BFF rather than implemented as ordinary SPA API endpoints.

## 4.2 Session response

Example:

```json
{
  "authenticated": true,
  "user": {
    "id": "user-123",
    "display_name": "Platform User"
  },
  "session": {
    "expires_at": "2026-12-19T18:00:00Z"
  }
}
```

The session response must not expose authentication secrets.

## 4.3 Authorization requirements

- Session must be valid.
- User identity must be established by the trusted authentication layer.
- Permissions must be derived by the backend.
- The frontend must not supply arbitrary user identity claims.

## 4.4 Acceptance criteria

- Session state can be retrieved.
- Expired sessions are identified.
- Logout invalidates the application session.
- Permission data is available to the frontend.
- Authentication failures have consistent error behavior.

# 5. Tenant and Environment APIs

## 5.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| TEN-001 | GET | `/api/v1/tenants` | List accessible tenants |
| TEN-002 | GET | `/api/v1/tenants/{tenant_id}` | Retrieve tenant details |
| ENV-001 | GET | `/api/v1/environments` | List accessible environments |
| ENV-002 | GET | `/api/v1/environments/{environment_id}` | Retrieve environment details |

## 5.2 Tenant context

Tenant context must be established through the approved authentication and API gateway mechanism.

A tenant identifier supplied in a URL or header is a requested scope, not proof of authorization.

The backend must validate membership and permissions for every operation.

## 5.3 Acceptance criteria

- Only accessible tenants are returned.
- Environment visibility respects tenant and user permissions.
- Unauthorized tenant identifiers are rejected.
- Tenant switching does not expose previous tenant data.

# 6. Agent Management APIs

## 6.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| AG-001 | GET | `/api/v1/agents` | List agents |
| AG-002 | POST | `/api/v1/agents` | Create agent |
| AG-003 | GET | `/api/v1/agents/{agent_id}` | Get agent |
| AG-004 | PATCH | `/api/v1/agents/{agent_id}` | Update draft |
| AG-005 | DELETE | `/api/v1/agents/{agent_id}` | Delete eligible draft |
| AG-006 | POST | `/api/v1/agents/{agent_id}/validate` | Validate agent |
| AG-007 | POST | `/api/v1/agents/{agent_id}/publish` | Publish agent |
| AG-008 | GET | `/api/v1/agents/{agent_id}/versions` | List versions |
| AG-009 | GET | `/api/v1/agents/{agent_id}/versions/{version_id}` | Get exact version |

## 6.2 Agent list filters

Suggested query parameters:

```text
GET /api/v1/agents
    ?page=1
    &page_size=20
    &search=review
    &status=published
    &project_id=project-123
    &sort=updated_at
    &order=desc
```

## 6.3 Agent validation response

```json
{
  "valid": false,
  "errors": [
    {
      "code": "INVALID_TOOL_REFERENCE",
      "field": "tools",
      "message": "The selected tool is unavailable."
    }
  ],
  "warnings": []
}
```

Validation responses should use stable machine-readable codes.

## 6.4 Publication requirements

Publication must:

- Verify permission.
- Validate the draft.
- Resolve tool and model references.
- Create an immutable version.
- Record publication metadata.
- Return the authoritative published version.

The frontend must not implement publication logic locally.

## 6.5 Acceptance criteria

- CRUD operations follow the approved contract.
- Validation results are structured.
- Published versions are immutable.
- Version history is accessible.
- Concurrency conflicts are reported.
- Publication outcomes can be reconciled.

# 7. Workflow Management APIs

## 7.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| WF-001 | GET | `/api/v1/workflows` | List workflows |
| WF-002 | POST | `/api/v1/workflows` | Create workflow |
| WF-003 | GET | `/api/v1/workflows/{workflow_id}` | Get workflow |
| WF-004 | PATCH | `/api/v1/workflows/{workflow_id}` | Update draft |
| WF-005 | DELETE | `/api/v1/workflows/{workflow_id}` | Delete eligible draft |
| WF-006 | POST | `/api/v1/workflows/{workflow_id}/validate` | Validate workflow |
| WF-007 | POST | `/api/v1/workflows/{workflow_id}/publish` | Publish workflow |
| WF-008 | GET | `/api/v1/workflows/{workflow_id}/versions` | List versions |
| WF-009 | GET | `/api/v1/workflows/{workflow_id}/versions/{version_id}` | Get exact version |

## 7.2 Workflow definition

The workflow contract should represent:

- Nodes.
- Edges.
- Node configuration.
- Agent version references.
- Conditional routing.
- Retry policies.
- Timeout policies.
- Approval requirements.
- Input and output schemas.

Example:

```json
{
  "name": "Code Review Workflow",
  "nodes": [
    {
      "id": "start",
      "type": "start",
      "config": {}
    },
    {
      "id": "review",
      "type": "agent",
      "config": {
        "agent_version_id": "agent-version-123"
      }
    },
    {
      "id": "end",
      "type": "end",
      "config": {}
    }
  ],
  "edges": [
    {
      "source": "start",
      "target": "review"
    },
    {
      "source": "review",
      "target": "end"
    }
  ]
}
```

This is a conceptual payload. The final schema must be agreed with the workflow engine adapter and backend domain model.

## 7.3 Acceptance criteria

- Draft graph can be saved and retrieved.
- Graph validation is backend-authoritative.
- Agent references identify exact versions or an approved version policy.
- Unsupported node types are rejected.
- Published workflow versions are immutable.

# 8. Execution APIs

## 8.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| EX-001 | POST | `/api/v1/executions` | Submit execution |
| EX-002 | GET | `/api/v1/executions` | List executions |
| EX-003 | GET | `/api/v1/executions/{execution_id}` | Get execution |
| EX-004 | POST | `/api/v1/executions/{execution_id}/cancel` | Request cancellation |
| EX-005 | GET | `/api/v1/executions/{execution_id}/events` | Subscribe to events |

## 8.2 Execution submission

Example:

```json
{
  "workflow_version_id": "workflow-version-123",
  "environment_id": "environment-123",
  "input": {
    "repository": "example/repository",
    "pull_request": 42
  }
}
```

Submission must use an idempotency key:

```text
Idempotency-Key: <unique-request-key>
```

The backend must define the idempotency scope, retention, and response behavior.

## 8.3 Execution response

```json
{
  "execution_id": "execution-123",
  "status": "QUEUED",
  "workflow_version_id": "workflow-version-123",
  "created_at": "2026-12-19T15:00:00Z"
}
```

## 8.4 Execution lifecycle

The frontend must support the backend-defined lifecycle.

A representative state model:

```text
CREATED
QUEUED
RUNNING
WAITING_FOR_APPROVAL
COMPLETED
FAILED
CANCEL_REQUESTED
CANCELLED
TIMED_OUT
```

The final state machine must be documented by the backend.

The frontend must not invent transitions or infer successful completion from a missing event.

## 8.5 Cancellation

Cancellation is a request to stop execution, not proof that execution has stopped.

The UI must distinguish:

- Cancellation requested.
- Cancellation accepted.
- Cancellation completed.
- Cancellation failed.
- Outcome unknown.

## 8.6 Acceptance criteria

- Submission supports idempotency.
- Execution identifiers are stable.
- Status is authoritative.
- Cancellation is permission-controlled.
- Unknown outcomes can be reconciled.
- Long-running execution does not block the API request.

# 9. Realtime Event API

## 9.1 SSE endpoint

```text
GET /api/v1/executions/{execution_id}/events
```

## 9.2 Event example

```text
id: 105
event: execution.status_changed
data: {
  "execution_id": "execution-123",
  "sequence": 105,
  "status": "RUNNING",
  "occurred_at": "2026-12-19T15:01:00Z"
}
```

## 9.3 Required event categories

- `execution.created`
- `execution.queued`
- `execution.started`
- `execution.status_changed`
- `execution.progress`
- `execution.span.started`
- `execution.span.completed`
- `execution.approval_required`
- `execution.artifact.created`
- `execution.completed`
- `execution.failed`
- `execution.cancelled`

Event names and payloads must be finalized in the shared event contract.

## 9.4 Replay and recovery

The backend should support event replay using SSE `Last-Event-ID` or an equivalent cursor.

The contract must define:

- Event retention.
- Replay availability.
- Cursor semantics.
- Ordering guarantees.
- Duplicate delivery behavior.
- Snapshot reconciliation endpoint.

The frontend must handle duplicate events and sequence gaps.

# 10. Trace and Observability APIs

## 10.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| TR-001 | GET | `/api/v1/executions/{execution_id}/trace` | Retrieve execution trace |
| TR-002 | GET | `/api/v1/traces/{trace_id}` | Retrieve trace |
| TR-003 | GET | `/api/v1/traces/{trace_id}/spans` | Retrieve spans |
| TR-004 | GET | `/api/v1/traces/{trace_id}/spans/{span_id}` | Retrieve span details |

## 10.2 Trace information

The API should expose, subject to permissions:

- Trace ID.
- Span ID.
- Parent span ID.
- Operation type.
- Operation name.
- Start time.
- End time.
- Duration.
- Status.
- Agent identity.
- Model/provider metadata.
- Tool metadata.
- Structured decision explanation.
- Reason codes.
- Evidence references.
- Token usage.
- Cost references.
- Retry information.
- Error metadata.

## 10.3 Data protection

The backend must apply authorization and redaction before returning trace content.

Raw prompts and outputs should be subject to separate access controls and retention policies.

The API must not expose hidden chain-of-thought.

## 10.4 Acceptance criteria

- Trace hierarchy is reconstructable.
- Large trace retrieval is bounded.
- Sensitive data is redacted.
- Trace access is tenant-scoped.
- Missing telemetry is represented accurately.

# 11. Human Approval APIs

## 11.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| AP-001 | GET | `/api/v1/approvals` | List approval requests |
| AP-002 | GET | `/api/v1/approvals/{approval_id}` | Get approval details |
| AP-003 | POST | `/api/v1/approvals/{approval_id}/approve` | Approve operation |
| AP-004 | POST | `/api/v1/approvals/{approval_id}/reject` | Reject operation |

## 11.2 Approval request data

The API must provide:

- Approval ID.
- Tenant ID.
- Execution ID.
- Workflow version.
- Operation type.
- Target resource.
- Operation digest.
- Resource version.
- Policy version.
- Requested by.
- Expiry.
- Status.
- Supporting evidence references.

## 11.3 Approval decision

Example:

```json
{
  "comment": "Reviewed and approved."
}
```

The backend must independently validate:

- Approver identity.
- Approver permission.
- Approval status.
- Expiry.
- Operation digest.
- Resource version.
- Policy validity.
- Separation-of-duties rules where applicable.

## 11.4 Acceptance criteria

- Approval requests are tenant-scoped.
- Exact operation is identifiable.
- Expired requests cannot be approved.
- Decisions are idempotent.
- Decisions are auditable.
- Approval does not directly trigger an unrestricted frontend operation.

# 12. Artifact APIs

## 12.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| ART-001 | GET | `/api/v1/artifacts` | List artifacts |
| ART-002 | GET | `/api/v1/artifacts/{artifact_id}` | Get artifact |
| ART-003 | GET | `/api/v1/artifacts/{artifact_id}/download` | Authorized download |

## 12.2 Artifact metadata

The API should provide:

- Artifact ID.
- Name.
- Media type.
- Size.
- Creation timestamp.
- Execution ID.
- Producer agent or workflow.
- Version.
- Classification.
- Retention information.
- Download availability.

## 12.3 Acceptance criteria

- Artifact metadata is tenant-scoped.
- Download is authorized.
- Preview support is explicitly defined.
- Download URLs are short-lived if signed URLs are used.
- Sensitive artifacts are protected.

# 13. Evaluation APIs

**Priority:** P1

## 13.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| EV-001 | GET | `/api/v1/evaluations` | List evaluation runs |
| EV-002 | GET | `/api/v1/evaluations/{evaluation_id}` | Get evaluation |
| EV-003 | GET | `/api/v1/evaluations/{evaluation_id}/results` | Retrieve results |
| EV-004 | GET | `/api/v1/evaluations/{evaluation_id}/comparison` | Compare results |

## 13.2 Evaluation data

Include:

- Evaluated agent/workflow version.
- Dataset version.
- Evaluator version.
- Environment.
- Execution timestamp.
- Quality metrics.
- Reliability metrics.
- Security results.
- Cost and performance results.
- Failed case references.

## 13.3 Acceptance criteria

- Evaluation versions are traceable.
- Metrics have clear definitions.
- Security failures are separate from aggregate quality scores.
- Comparison compatibility is explicit.

# 14. FinOps APIs

**Priority:** P1

## 14.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| FIN-001 | GET | `/api/v1/finops/summary` | Summary |
| FIN-002 | GET | `/api/v1/finops/usage` | Usage records or aggregation |
| FIN-003 | GET | `/api/v1/finops/costs` | Cost records |
| FIN-004 | GET | `/api/v1/finops/budgets` | Budget overview |
| FIN-005 | GET | `/api/v1/finops/executions/{execution_id}` | Execution cost details |

## 14.2 FinOps requirements

The API must distinguish:

- Raw usage.
- Estimated cost.
- Reconciled provider cost.
- Infrastructure allocation.
- Currency.
- Pricing version.
- Cost period.

Budget status must be calculated by the backend.

## 14.3 Acceptance criteria

- Cost records can be filtered by supported dimensions.
- Currency is explicit.
- Estimated and reconciled values are distinguishable.
- Budget visibility respects permissions.

# 15. Knowledge APIs

**Priority:** P1

## 15.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| KN-001 | GET | `/api/v1/knowledge/sources` | List sources |
| KN-002 | POST | `/api/v1/knowledge/sources` | Register source |
| KN-003 | GET | `/api/v1/knowledge/sources/{source_id}` | Source details |
| KN-004 | PATCH | `/api/v1/knowledge/sources/{source_id}` | Update configuration |
| KN-005 | POST | `/api/v1/knowledge/sources/{source_id}/ingestions` | Start ingestion |
| KN-006 | GET | `/api/v1/knowledge/ingestions/{ingestion_id}` | Ingestion status |

## 15.2 Security requirements

- Credentials must be handled through backend-managed secret references.
- Source access must be tenant-scoped.
- Ingestion actions must be authorized.
- External content must be treated as untrusted data.
- Retrieval configuration must be versioned where applicable.

## 15.3 Acceptance criteria

- Source metadata is available.
- Ingestion status is visible.
- Credentials are not returned to the frontend.
- Failed ingestion details are safely presented.

# 16. Configuration and Release APIs

**Priority:** P2

## 16.1 Required endpoints

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| REL-001 | GET | `/api/v1/configurations` | List configurations |
| REL-002 | GET | `/api/v1/configurations/{configuration_id}/versions` | List versions |
| REL-003 | GET | `/api/v1/releases` | List releases |
| REL-004 | POST | `/api/v1/releases` | Create release |
| REL-005 | GET | `/api/v1/releases/{release_id}` | Get release |
| REL-006 | POST | `/api/v1/releases/{release_id}/validate` | Validate release |
| REL-007 | POST | `/api/v1/releases/{release_id}/promote` | Promote release |
| REL-008 | POST | `/api/v1/releases/{release_id}/rollback` | Request rollback |

## 16.2 Acceptance criteria

- Release contents reference immutable versions.
- Promotion requires authorization.
- Rollback is explicit and auditable.
- Unknown promotion outcomes are reconciled.
- Secrets are not included in release payloads.

# 17. Shared API Contract Requirements

## 17.1 Pagination

Use a consistent pagination model.

The initial MVP can use page-based pagination, provided the backend defines stable ordering.

For high-volume and frequently changing collections, cursor pagination may be preferable.

## 17.2 Filtering and sorting

The API must define:

- Supported filters.
- Supported sort fields.
- Sort direction.
- Default ordering.
- Invalid filter behavior.

The frontend must not assume arbitrary fields are sortable.

## 17.3 Concurrency

Use ETags or an equivalent version mechanism for mutable resources.

Example:

```text
If-Match: "resource-version-7"
```

A conflict must return a consistent response, typically HTTP 412 or an explicitly documented 409 contract.

## 17.4 Idempotency

Idempotency is mandatory for sensitive or duplicate-prone operations, including:

- Execution submission.
- Approval decisions.
- Release promotion.
- Release rollback.
- Other externally visible side effects.

The backend must define key scope, retention, payload matching, and duplicate response semantics.

## 17.5 Time and dates

- Use ISO 8601 timestamps.
- Prefer UTC for API timestamps.
- Include timezone information.
- Distinguish event occurrence time from ingestion time.
- Define display timezone behavior.

# 18. API Authorization Matrix

| API domain | Read permission | Write permission | Sensitive action |
|---|---|---|---|
| Agents | `agent.read` | `agent.create`, `agent.update` | `agent.publish` |
| Workflows | `workflow.read` | `workflow.create`, `workflow.update` | `workflow.publish` |
| Executions | `execution.read` | `execution.create` | `execution.cancel` |
| Traces | `trace.read` | N/A | Restricted payload access |
| Approvals | `approval.read` | N/A | `approval.decide` |
| Artifacts | `artifact.read` | N/A | `artifact.download` |
| Evaluations | `evaluation.read` | `evaluation.run` | Candidate release gate |
| FinOps | `finops.read` | N/A | `budget.manage` |
| Knowledge | `knowledge.read` | `knowledge.manage` | Ingestion actions |
| Releases | `release.read` | `release.create` | `release.promote`, `release.rollback` |

Permissions are illustrative. The final model must be aligned with IAM and policy documentation.

# 19. Integration Dependency Register

The following register is the initial baseline. Its readiness status must be updated by the engineering teams as implementation progresses.

| Dependency ID | Capability | Owner | Priority | Readiness |
|---|---|---|---|---|
| DEP-001 | Session API | IAM Backend | P0 | To validate |
| DEP-002 | Tenant discovery | IAM Backend | P0 | To validate |
| DEP-003 | Environment discovery | Control Plane | P0 | To validate |
| DEP-004 | Permission API | IAM Backend | P0 | To validate |
| DEP-005 | Agent APIs | Agent Domain | P0 | To validate |
| DEP-006 | Agent validation | Agent Domain | P0 | To validate |
| DEP-007 | Agent publication | Agent Domain | P0 | To validate |
| DEP-008 | Workflow APIs | Workflow Domain | P0 | To validate |
| DEP-009 | Workflow validation | Workflow Domain | P0 | To validate |
| DEP-010 | Workflow publication | Workflow Domain | P0 | To validate |
| DEP-011 | Execution APIs | Execution Domain | P0 | To validate |
| DEP-012 | Execution event stream | Execution Domain | P0 | To validate |
| DEP-013 | Trace APIs | Observability Domain | P0 | To validate |
| DEP-014 | Approval APIs | Governance Domain | P0 | To validate |
| DEP-015 | Artifact APIs | Artifact Domain | P1 | To validate |
| DEP-016 | Evaluation APIs | Evaluation Domain | P1 | To validate |
| DEP-017 | FinOps APIs | FinOps Domain | P1 | To validate |
| DEP-018 | Knowledge APIs | Knowledge Domain | P1 | To validate |
| DEP-019 | Release APIs | Release Domain | P2 | To validate |

# 20. API Readiness Status Model

Each API dependency must have one of these statuses:

| Status | Meaning |
|---|---|
| Not Started | No implementation work has started |
| Contract Drafted | Proposed schema exists |
| Contract Approved | Backend and frontend agree on contract |
| In Development | Backend implementation is ongoing |
| Available in Development | Endpoint is available in development environment |
| Contract Tested | Contract tests pass |
| Integration Verified | Frontend integration has passed |
| Production Ready | Security, reliability, and operational criteria pass |

An API is not production-ready merely because an endpoint returns HTTP 200.

# 21. API Readiness Checklist

For each endpoint, verify:

## Contract

- [ ] OpenAPI operation exists.
- [ ] Request schema is defined.
- [ ] Response schema is defined.
- [ ] Error responses are documented.
- [ ] Pagination is documented where relevant.
- [ ] Filtering and sorting are documented where relevant.
- [ ] Timestamp behavior is defined.

## Security

- [ ] Authentication requirement is defined.
- [ ] Authorization permission is defined.
- [ ] Tenant scope is defined.
- [ ] Sensitive data classification is documented.
- [ ] Audit requirements are defined.
- [ ] Rate limits are defined where needed.

## Reliability

- [ ] Timeout behavior is defined.
- [ ] Retry behavior is defined.
- [ ] Idempotency is defined where required.
- [ ] Concurrency behavior is defined.
- [ ] Unknown outcome recovery is defined.
- [ ] Operational monitoring exists.

## Testing

- [ ] Contract tests pass.
- [ ] Authorization tests pass.
- [ ] Tenant isolation tests pass.
- [ ] Error behavior is tested.
- [ ] Integration environment is available.
- [ ] Representative test fixtures exist.

# 22. Recommended API Development Sequence

## Phase 1 — Shared foundation

Implement:

1. Authentication/session.
2. Tenant context.
3. Environment context.
4. Permission discovery.
5. Shared error contract.
6. OpenAPI publication.

## Phase 2 — Configuration lifecycle

Implement:

1. Agent catalogue.
2. Agent draft creation and update.
3. Agent validation.
4. Agent publication.
5. Workflow catalogue.
6. Workflow draft creation and update.
7. Workflow validation.
8. Workflow publication.

## Phase 3 — Execution lifecycle

Implement:

1. Execution submission.
2. Execution retrieval.
3. Execution listing.
4. Cancellation.
5. SSE events.
6. Reconciliation.

## Phase 4 — Observability and governance

Implement:

1. Trace retrieval.
2. Span details.
3. Approval inbox.
4. Approval details.
5. Approval decision.
6. Audit history.

## Phase 5 — Supporting modules

Implement:

1. Artifact APIs.
2. Evaluation APIs.
3. FinOps APIs.
4. Knowledge APIs.
5. Release APIs.

# 23. Frontend Integration Acceptance Gates

A feature can move from mock to integrated only when:

1. The API contract is approved.
2. OpenAPI types are available.
3. Authentication behavior is verified.
4. Authorization behavior is verified.
5. Tenant scoping is verified.
6. Error behavior is verified.
7. Loading and empty states are implemented.
8. Relevant integration tests pass.
9. Relevant E2E tests pass.
10. Observability and correlation are available.

# 24. Contract Governance

## 24.1 Change management

Every breaking API change must:

- Identify affected frontend modules.
- Document migration requirements.
- Update OpenAPI.
- Update generated types.
- Update contract fixtures.
- Update integration tests.
- Be reviewed by API owners.

## 24.2 Ownership

Each API domain must have a named backend owner and a frontend integration owner.

Ownership must include:

- Contract quality.
- Compatibility.
- Documentation.
- Test coverage.
- Deprecation management.
- Operational readiness.

## 24.3 Contract review

Contract reviews should consider:

- Domain correctness.
- Security.
- Tenant boundaries.
- Pagination.
- Idempotency.
- Concurrency.
- Observability.
- Performance.
- Error semantics.

# 25. Final Architecture Decision

The Agent Harness frontend will integrate with the backend through versioned, documented, and tested platform APIs.

OpenAPI is the authoritative contract. TypeScript types are generated from those contracts. Shared frontend infrastructure handles authentication context, API requests, errors, idempotency, concurrency, caching, and realtime event recovery.

Each API domain has an explicit owner, priority, readiness status, and integration acceptance criteria.

The frontend must not bypass backend authorization or reproduce backend business rules as an independent source of truth.

**An API is considered ready only when its contract, security, error semantics, reliability behavior, and integration tests are all verified.**
