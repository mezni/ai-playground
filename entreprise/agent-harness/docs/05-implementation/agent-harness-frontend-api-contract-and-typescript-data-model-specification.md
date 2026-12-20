# Agent Harness Frontend API Contract & TypeScript Data Model Specification

**Document ID:** DOC-132  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / API Contracts

---

# 1. Purpose

This document defines the frontend-facing API contract and TypeScript data model strategy for the Agent Harness platform.

It provides a consistent contract for:

- Agent management.
- Agent versions and publication.
- Workflow management.
- Workflow versions and publication.
- Execution submission and monitoring.
- Execution traces and events.
- Human approvals.
- Tenant and environment context.
- Pagination, filtering, and sorting.
- API errors.
- Optimistic concurrency.
- Idempotent operations.
- Real-time updates.

The objective is to prevent frontend/backend contract drift and ensure that frontend implementation is based on explicit, versioned API specifications.

# 2. Contract Design Principles

## 2.1 API-first development

The backend OpenAPI specification is the authoritative API contract.

Frontend TypeScript models should be generated from the approved OpenAPI document wherever practical.

Do not independently maintain duplicate request and response definitions when generated types can be used.

## 2.2 Explicit resource contracts

Each API resource must have:

- Stable identifier.
- Tenant ownership or tenant-scoped access.
- Creation and update timestamps where relevant.
- Defined lifecycle status.
- Version information where applicable.
- Explicit request and response schemas.

## 2.3 No implicit behavior

API operations must clearly define:

- Whether an operation is synchronous or asynchronous.
- Whether a mutation is idempotent.
- Whether optimistic concurrency is required.
- Whether authorization is required.
- Whether the response represents accepted, completed, or partially completed work.

## 2.4 Security boundaries

The frontend must never be trusted to supply authoritative tenant identity, user identity, permissions, or policy decisions.

The backend derives identity and tenant context from trusted authentication and authorization context.

# 3. API Standards

## 3.1 Base URL

Recommended development base URL:

```text
/api/v1
```

Production should use a same-origin API or an approved gateway configuration.

## 3.2 Resource naming

Use plural resource names:

```text
/agents
/workflows
/executions
/approvals
```

Use nested resources where the relationship is meaningful:

```text
/agents/{agent_id}/versions
/workflows/{workflow_id}/versions
/executions/{execution_id}/events
/executions/{execution_id}/traces
```

Avoid deeply nested URLs that expose internal implementation structure.

## 3.3 HTTP method conventions

| Method | Purpose |
|---|---|
| GET | Retrieve resource |
| POST | Create resource or invoke an explicit action |
| PUT | Replace resource |
| PATCH | Partially update resource |
| DELETE | Delete resource |

Lifecycle transitions should use explicit action endpoints when they represent business operations.

Examples:

```text
POST /agents/{agent_id}/publish
POST /workflows/{workflow_id}/publish
POST /executions/{execution_id}/cancel
POST /approvals/{approval_id}/decisions
```

# 4. Common API Headers

| Header | Purpose |
|---|---|
| Authorization | Authentication where bearer authentication is used |
| Content-Type | Request content type |
| Accept | Expected response format |
| X-Correlation-ID | Request correlation |
| Idempotency-Key | Safe retry of supported mutations |
| If-Match | Optimistic concurrency |
| If-None-Match | Conditional retrieval |
| Last-Event-ID | Event stream resume cursor |

When using a cookie-based BFF architecture, the browser should not manually manage bearer tokens. CSRF protection must be applied to state-changing requests as required by the chosen session architecture.

The backend must validate all security-relevant headers and values.

# 5. Common Data Types

## 5.1 Identifiers

Use opaque string identifiers in frontend contracts.

```typescript
export type TenantId = string;
export type UserId = string;
export type AgentId = string;
export type WorkflowId = string;
export type ExecutionId = string;
export type ApprovalId = string;
export type TraceId = string;
export type SpanId = string;
```

Do not assume that IDs are UUIDs unless the API contract explicitly guarantees that format.

## 5.2 Timestamps

Use ISO 8601 UTC timestamps in API payloads.

```typescript
export type DateTimeString = string;
```

Example:

```json
{
  "created_at": "2026-12-19T20:00:00Z"
}
```

Convert to localized display values only at the presentation layer.

## 5.3 Pagination

```typescript
export interface PageInfo {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  page_info: PageInfo;
}
```

For very large or frequently changing event collections, cursor-based pagination should be preferred.

## 5.4 Sorting and filtering

```typescript
export interface ListQuery {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}
```

Feature-specific filters should extend this contract.

The backend must validate supported filter and sort fields. Do not construct arbitrary database query expressions from client-provided values.

# 6. Common Error Contract

Use RFC 9457 Problem Details.

```typescript
export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;

  code?: string;
  correlation_id?: string;

  errors?: Record<string, string[]>;
}
```

## 6.1 Error categories

| HTTP status | Meaning | Frontend behavior |
|---|---|---|
| 400 | Invalid request | Show request-level error |
| 401 | Unauthenticated | Recover session or redirect |
| 403 | Forbidden | Show access denied |
| 404 | Resource not found | Show not-found state |
| 409 | Conflict | Reconcile resource state |
| 412 | Precondition failed | Reload or resolve concurrency conflict |
| 422 | Validation failure | Show validation details |
| 429 | Rate limited | Apply retry guidance |
| 500 | Internal error | Show safe error |
| 503 | Service unavailable | Show temporary service failure |

The frontend must not display sensitive internal exception details.

# 7. Agent API Contract

## 7.1 Agent resource

```typescript
export type AgentStatus =
  | "draft"
  | "published"
  | "archived";

export interface AgentSummary {
  id: AgentId;
  name: string;
  description: string;
  status: AgentStatus;
  current_version?: string;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

export interface AgentDetail extends AgentSummary {
  role: string;
  instructions: string;
  model_profile_id: string;
  tool_capabilities: string[];
  execution_limits: AgentExecutionLimits;
  input_schema?: Record<string, unknown>;
  output_schema?: Record<string, unknown>;
}
```

## 7.2 Execution limits

```typescript
export interface AgentExecutionLimits {
  max_iterations: number;
  max_tool_calls: number;
  max_duration_seconds: number;
  max_input_tokens?: number;
  max_output_tokens?: number;
  max_cost?: number;
}
```

Limits are validated and enforced by the backend. Frontend validation is supplementary.

## 7.3 Create and update requests

```typescript
export interface CreateAgentRequest {
  name: string;
  description: string;
  role: string;
  instructions: string;
  model_profile_id: string;
  tool_capabilities: string[];
  execution_limits: AgentExecutionLimits;
}

export type UpdateAgentRequest =
  Partial<CreateAgentRequest>;
```

The backend must reject unknown or unauthorized capabilities.

## 7.4 Agent endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/agents` | List agents |
| POST | `/agents` | Create agent |
| GET | `/agents/{id}` | Retrieve agent |
| PATCH | `/agents/{id}` | Update draft |
| DELETE | `/agents/{id}` | Delete eligible draft |
| GET | `/agents/{id}/versions` | List versions |
| GET | `/agents/{id}/versions/{version}` | Retrieve version |
| POST | `/agents/{id}/publish` | Publish version |

Published versions should be immutable. Changes should create a new version or draft according to the backend lifecycle contract.

# 8. Workflow API Contract

## 8.1 Workflow resource

```typescript
export type WorkflowStatus =
  | "draft"
  | "published"
  | "archived";

export interface WorkflowSummary {
  id: WorkflowId;
  name: string;
  description: string;
  status: WorkflowStatus;
  current_version?: string;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}
```

## 8.2 Workflow graph

```typescript
export type WorkflowNodeType =
  | "start"
  | "agent"
  | "condition"
  | "approval"
  | "tool"
  | "end";

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  position: {
    x: number;
    y: number;
  };
  config: Record<string, unknown>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  source_handle?: string;
  target_handle?: string;
  condition?: string;
}

export interface WorkflowGraph {
  schema_version: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowDetail extends WorkflowSummary {
  graph: WorkflowGraph;
}
```

Node configuration must be validated against the schema associated with its node type.

Do not treat arbitrary JSON configuration as trusted executable instructions.

## 8.3 Workflow requests

```typescript
export interface CreateWorkflowRequest {
  name: string;
  description: string;
}

export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  graph?: WorkflowGraph;
}
```

## 8.4 Workflow endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workflows` | List workflows |
| POST | `/workflows` | Create workflow |
| GET | `/workflows/{id}` | Retrieve workflow |
| PATCH | `/workflows/{id}` | Update draft |
| DELETE | `/workflows/{id}` | Delete eligible draft |
| POST | `/workflows/{id}/validate` | Validate graph |
| GET | `/workflows/{id}/versions` | List versions |
| POST | `/workflows/{id}/publish` | Publish version |

## 8.5 Validation response

```typescript
export interface ValidationIssue {
  code: string;
  message: string;
  severity: "error" | "warning" | "info";
  node_id?: string;
  edge_id?: string;
  path?: string;
}

export interface WorkflowValidationResponse {
  valid: boolean;
  issues: ValidationIssue[];
  validated_at: DateTimeString;
}
```

The frontend can provide immediate local graph feedback, but publication must depend on authoritative backend validation.

# 9. Execution API Contract

## 9.1 Execution lifecycle

```typescript
export type ExecutionStatus =
  | "queued"
  | "running"
  | "waiting_for_approval"
  | "completed"
  | "failed"
  | "cancel_requested"
  | "cancelled"
  | "timed_out";
```

The backend owns valid state transitions.

The frontend must not assume that every status can transition directly to every other status.

## 9.2 Execution resource

```typescript
export interface ExecutionSummary {
  id: ExecutionId;
  workflow_id: WorkflowId;
  workflow_name: string;
  workflow_version: string;
  status: ExecutionStatus;
  started_at?: DateTimeString;
  completed_at?: DateTimeString;
  created_at: DateTimeString;
  duration_ms?: number;
}

export interface ExecutionDetail extends ExecutionSummary {
  input_reference?: string;
  output_reference?: string;
  error?: ExecutionError;
  usage?: ExecutionUsage;
}
```

## 9.3 Execution error

```typescript
export interface ExecutionError {
  code: string;
  message: string;
  retryable: boolean;
  correlation_id?: string;
}
```

## 9.4 Usage

```typescript
export interface ExecutionUsage {
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  tool_calls?: number;
  estimated_cost?: number;
  currency?: string;
}
```

Cost values must distinguish estimated costs from reconciled billing values where both are available.

## 9.5 Execution submission

```typescript
export interface SubmitExecutionRequest {
  workflow_id: WorkflowId;
  workflow_version: string;
  input: Record<string, unknown>;
  environment_id: string;
}
```

The request must use the exact published workflow version selected by the user.

The backend must validate:

- Workflow existence.
- Workflow publication state.
- Version availability.
- Tenant authorization.
- Environment access.
- Input contract.
- Current execution policy.
- Resource and budget limits.

## 9.6 Submission response

```typescript
export interface SubmitExecutionResponse {
  execution_id: ExecutionId;
  status: ExecutionStatus;
  accepted_at: DateTimeString;
  correlation_id: string;
}
```

A successful submission response indicates acceptance, not completion.

## 9.7 Execution endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/executions` | List executions |
| POST | `/executions` | Submit execution |
| GET | `/executions/{id}` | Retrieve execution |
| POST | `/executions/{id}/cancel` | Request cancellation |
| GET | `/executions/{id}/events` | Retrieve event history |
| GET | `/executions/{id}/traces` | Retrieve trace data |

Cancellation is a request to the execution engine. It is not proof that all active external operations have stopped.

# 10. Trace API Contract

## 10.1 Trace operation types

```typescript
export type TraceOperationType =
  | "workflow"
  | "agent"
  | "llm"
  | "tool"
  | "retrieval"
  | "routing"
  | "approval"
  | "checkpoint";
```

## 10.2 Trace span

```typescript
export type TraceStatus =
  | "running"
  | "success"
  | "error"
  | "cancelled";

export interface TraceSpan {
  trace_id: TraceId;
  span_id: SpanId;
  parent_span_id?: SpanId;

  operation_type: TraceOperationType;
  operation_name: string;

  agent_id?: AgentId;
  tool_name?: string;
  provider?: string;
  model?: string;

  status: TraceStatus;

  started_at: DateTimeString;
  ended_at?: DateTimeString;
  duration_ms?: number;

  input_reference?: string;
  output_reference?: string;

  attributes?: Record<string, unknown>;
  error?: ExecutionError;
}
```

## 10.3 Explainability boundary

Trace data should provide:

- Action selected.
- Tool invoked.
- Structured reason codes.
- Evidence references.
- Policy evaluation results.
- Relevant input and output references.
- Execution outcomes.

It must not expose hidden chain-of-thought.

Raw prompts, outputs, and tool arguments must be subject to authorization, redaction, retention, and data-classification controls.

# 11. Approval API Contract

## 11.1 Approval lifecycle

```typescript
export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "expired"
  | "cancelled";
```

## 11.2 Approval resource

```typescript
export interface ApprovalSummary {
  id: ApprovalId;
  execution_id: ExecutionId;
  workflow_id: WorkflowId;
  title: string;
  status: ApprovalStatus;
  requested_at: DateTimeString;
  expires_at: DateTimeString;
}

export interface ApprovalDetail extends ApprovalSummary {
  requested_by: UserId;
  operation_type: string;
  resource_reference: string;
  operation_summary: string;
  operation_digest: string;
  policy_version: string;
}
```

## 11.3 Approval decision

```typescript
export type ApprovalDecision =
  | "approve"
  | "reject";

export interface SubmitApprovalDecisionRequest {
  decision: ApprovalDecision;
  comment?: string;
}
```

## 11.4 Approval endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/approvals` | List approval requests |
| GET | `/approvals/{id}` | Retrieve approval |
| POST | `/approvals/{id}/decisions` | Submit decision |

## 11.5 Approval security contract

An approval must bind to the exact operation being authorized.

At minimum, the backend must validate:

- Approval identity.
- Approver identity.
- Tenant and project scope.
- Exact resource.
- Exact operation.
- Operation digest or equivalent immutable binding.
- Policy version.
- Expiry.
- Current authorization.
- Approval status and consumption state.

Approval does not replace authorization.

The backend must revalidate all relevant conditions immediately before executing the protected operation.

If the operation changes, the original approval must not authorize the modified operation.

# 12. Tenant and Environment Context

```typescript
export interface TenantSummary {
  id: TenantId;
  name: string;
}

export interface EnvironmentSummary {
  id: string;
  name: string;
  type: "development" | "staging" | "production";
}
```

The frontend may retrieve accessible tenant and environment options.

The backend must derive tenant identity from the authenticated context and validate access to the selected environment.

Do not trust a tenant ID supplied in an arbitrary request body as proof of tenant authorization.

Tenant switching must invalidate tenant-scoped queries and subscriptions.

# 13. Real-Time Event Contract

## 13.1 Event envelope

```typescript
export interface ExecutionEvent<T = unknown> {
  event_id: string;
  execution_id: ExecutionId;
  sequence: number;

  event_type: ExecutionEventType;
  occurred_at: DateTimeString;

  correlation_id: string;
  payload: T;
}

export type ExecutionEventType =
  | "execution.queued"
  | "execution.started"
  | "execution.completed"
  | "execution.failed"
  | "execution.cancel_requested"
  | "execution.cancelled"
  | "agent.started"
  | "agent.completed"
  | "tool.started"
  | "tool.completed"
  | "tool.failed"
  | "approval.requested"
  | "approval.decided"
  | "workflow.checkpoint";
```

## 13.2 Event processing rules

The frontend must:

1. Validate the event envelope.
2. Verify execution identity.
3. Detect duplicate event IDs.
4. Track sequence numbers.
5. Detect missing sequence ranges.
6. Apply supported event updates.
7. Reconcile against the authoritative execution API when necessary.

Do not assume events will always arrive exactly once or in perfect order.

## 13.3 Reconnection

Use a server-supported resume cursor where available.

On reconnect:

- Resume from the last acknowledged event.
- Handle expired or unavailable event history.
- Fetch the current execution snapshot.
- Reconcile the UI.
- Continue consuming new events.

The backend must document cursor retention and replay behavior.

# 14. OpenAPI and TypeScript Generation

## 14.1 Source of truth

The backend OpenAPI document is the authoritative API specification.

Recommended process:

```text
FastAPI Routes and Schemas
          |
          v
OpenAPI Document
          |
          v
Contract Validation
          |
          v
TypeScript Type Generation
          |
          v
Frontend Build
```

## 14.2 Generated types

Generated types should be placed in a dedicated directory:

```text
src/
└── lib/
    └── api/
        └── generated/
            ├── schema.ts
            └── index.ts
```

Do not manually edit generated files.

## 14.3 Feature-specific models

Feature-specific view models may be created where the UI needs a different representation.

Keep a clear distinction between:

- API request/response types.
- Domain types.
- UI view models.

Do not silently redefine the meaning of an API field in a UI model.

## 14.4 Contract checks

CI should verify:

- OpenAPI schema validity.
- Generated type consistency.
- Breaking API changes.
- Required contract tests.
- Frontend build compatibility.

# 15. Concurrency and Idempotency

## 15.1 Optimistic concurrency

For mutable resources, use ETags or explicit resource versions.

Example:

```http
PATCH /api/v1/workflows/wf_123
If-Match: "workflow-version-12"
Content-Type: application/json
```

If the server returns `412 Precondition Failed`, the frontend must preserve the user's draft and present a conflict resolution path.

## 15.2 Idempotency

For supported mutations:

```http
POST /api/v1/executions
Idempotency-Key: <unique-operation-key>
```

The key must remain stable when retrying the same logical operation.

A new user-initiated operation should receive a new key.

The backend must define:

- Key scope.
- Retention period.
- Duplicate response behavior.
- Payload mismatch behavior.
- Concurrent request behavior.

The frontend must not invent idempotency guarantees for endpoints that do not support them.

# 16. API Contract Versioning

Use a versioned API base path.

Example:

```text
/api/v1
```

Breaking changes require an explicit versioning and migration strategy.

Additive changes should remain backward-compatible.

The frontend should not depend on undocumented fields or behavior.

# 17. Security and Privacy Requirements

API responses must follow least-privilege principles.

The backend must:

- Return only authorized fields.
- Enforce tenant isolation.
- Validate all request data.
- Apply object-level authorization.
- Redact sensitive values.
- Protect sensitive artifacts.
- Audit privileged operations.
- Enforce policy independently of frontend behavior.

The frontend must:

- Avoid logging sensitive payloads.
- Avoid storing credentials.
- Validate untrusted event data.
- Handle unauthorized access safely.
- Avoid rendering untrusted HTML.
- Avoid exposing restricted trace content.

# 18. API Contract Testing

Required tests include:

## 18.1 Schema tests

Validate requests and responses against OpenAPI.

## 18.2 Type generation tests

Ensure generated TypeScript types match the current OpenAPI document.

## 18.3 Integration tests

Test:

- Agent CRUD and publication.
- Workflow CRUD and publication.
- Execution submission.
- Execution cancellation.
- Trace retrieval.
- Approval decisions.
- Tenant isolation.
- Concurrency conflicts.
- Idempotency behavior.

## 18.4 Realtime tests

Test:

- Event ordering.
- Duplicate events.
- Sequence gaps.
- Reconnection.
- Cursor expiration.
- Reconciliation.
- Unauthorized subscriptions.

# 19. Implementation Roadmap

| Phase | Deliverable |
|---|---|
| API-01 | Establish OpenAPI contract ownership |
| API-02 | Define common resource and error schemas |
| API-03 | Define agent API |
| API-04 | Define workflow API |
| API-05 | Define execution API |
| API-06 | Define trace API |
| API-07 | Define approval API |
| API-08 | Define realtime event contract |
| API-09 | Generate TypeScript types |
| API-10 | Implement feature API adapters |
| API-11 | Add contract and integration tests |
| API-12 | Add compatibility checks to CI |

# 20. Definition of Done

This document is considered implemented when:

- OpenAPI is the authoritative API contract.
- All MVP resources have documented schemas.
- API errors follow a consistent structure.
- Pagination and filtering conventions are established.
- Idempotency requirements are documented for supported mutations.
- Concurrency requirements are documented for mutable resources.
- Realtime event envelope and replay behavior are defined.
- TypeScript types are generated and validated.
- Frontend adapters use the approved contracts.
- Tenant and object-level authorization are enforced by the backend.
- Contract and integration tests run in CI.

# 21. Open Decisions

The following decisions require confirmation during backend contract implementation:

1. Whether the platform will use a same-origin BFF or direct browser-to-API session architecture.
2. Whether list endpoints will use offset or cursor pagination by default.
3. The exact event broker-to-SSE delivery architecture.
4. Event replay and cursor retention duration.
5. The canonical representation of agent and workflow version identifiers.
6. Whether ETags or explicit version fields will be used consistently.
7. Which resource fields are available to each permission level.
8. Whether trace data is returned inline or through separately authorized artifact references.

# 22. Final Architecture Decision

The Agent Harness frontend will consume versioned backend APIs defined through OpenAPI.

TypeScript contracts will be generated from that specification. Feature API adapters will isolate endpoint details from React components.

All sensitive operations will use explicit contracts for authorization, idempotency, concurrency, and auditability.

Execution events will provide real-time visibility, while authoritative backend resource retrieval will provide reconciliation and recovery.

This establishes a stable frontend/backend boundary and reduces the risk of contract drift as the Agent Harness platform evolves.
