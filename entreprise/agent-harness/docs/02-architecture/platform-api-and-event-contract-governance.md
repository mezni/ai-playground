# Platform API & Event Contract Governance

**Document ID:** DOC-89  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture Governance  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document establishes governance standards for all communication contracts within the Agent Harness.

The platform exposes APIs to its frontend, external applications, enterprise integrations, and internal domains. It also exchanges events and asynchronous messages between independently owned capabilities.

Without consistent contract governance, the platform risks:

- Breaking consumers during deployments.
- Inconsistent API behavior.
- Uncontrolled schema changes.
- Duplicate or ambiguous event definitions.
- Security gaps between services.
- Unreliable retries and duplicate processing.
- Tight coupling between domains.
- Poor traceability and documentation.
- Difficult framework and infrastructure evolution.

This document defines the standards and controls needed to prevent these problems.

## 2. Scope

This architecture applies to:

- Public platform APIs.
- Internal domain APIs.
- Administrative APIs.
- Agent and workflow APIs.
- Integration APIs.
- Webhooks.
- Domain events.
- Commands.
- Asynchronous messages.
- Server-Sent Events (SSE).
- External connector contracts.
- Plugin and extension interfaces.
- Data schemas exchanged across domain boundaries.

It does not replace domain-specific business rules or security policies.

## 3. Contract Governance Principles

1. Every cross-domain interaction must have an explicit contract.
2. Contracts are designed before implementation.
3. Every contract has an owning domain.
4. Every contract has a defined consumer and purpose.
5. APIs and events use consistent naming conventions.
6. Schemas are machine-readable and version-controlled.
7. Breaking changes require an explicit migration strategy.
8. Consumers must tolerate duplicate event delivery.
9. Commands and events must have distinct semantics.
10. Authorization is enforced by the receiving domain.
11. Contracts must not expose internal implementation details unnecessarily.
12. Sensitive information must not be included without a defined need.
13. All important interactions must be traceable.
14. Contract compatibility is validated in CI/CD.
15. Deprecated contracts must have an explicit retirement plan.

## 4. Contract Taxonomy

The platform uses six primary contract categories.

| Contract | Purpose | Interaction |
|---|---|---|
| REST API | Request and response operations | Synchronous |
| Domain Command | Request an operation from an owning domain | Synchronous or asynchronous |
| Domain Event | Announce a fact that has occurred | Asynchronous |
| Integration Webhook | Notify an external system | Asynchronous |
| SSE Event | Deliver live execution updates to the frontend | Streaming |
| Plugin Contract | Expose extension capabilities | Internal, remote, or asynchronous |

### 4.1 Commands Versus Events

A command expresses intent.

Example:

`execution.cancel`

An event expresses an established fact.

Example:

`execution.cancelled`

A command may be rejected. An event must represent an outcome that has already occurred.

A command must not be published as an event merely because a request was received.

## 5. Contract Ownership

Every contract must have a single owning domain.

The owning domain is responsible for:

- Contract definition.
- Schema maintenance.
- Business semantics.
- Validation.
- Documentation.
- Compatibility.
- Deprecation.
- Consumer communication.
- Security requirements.

Consumers may request changes but must not independently redefine the producer's contract.

### 5.1 Contract Registry

The platform should maintain a centralized catalog of contracts.

Each contract entry should include:

| Attribute | Description |
|---|---|
| Contract ID | Unique identifier |
| Name | Human-readable name |
| Type | API, event, command, webhook, SSE, plugin |
| Owner | Owning domain |
| Version | Contract version |
| Status | Lifecycle status |
| Schema location | Source-controlled schema |
| Producer | Publishing service or domain |
| Consumers | Registered consumers |
| Security classification | Data classification |
| Compatibility policy | Supported compatibility |
| Documentation | Contract documentation |
| Deprecation date | If applicable |

At MVP, this registry can be maintained through source-controlled manifests and generated documentation. A dedicated contract registry service is not initially required.

## 6. API Design Standards

### 6.1 API Style

The platform will use REST over HTTPS for its primary HTTP interfaces.

Recommended characteristics:

- Resource-oriented URLs.
- Standard HTTP methods.
- JSON request and response bodies.
- Consistent error responses.
- Explicit pagination.
- Filtering and sorting conventions.
- API versioning.
- OpenAPI documentation.
- Authentication and authorization requirements.

### 6.2 URL Naming

Use lowercase, plural resource names.

Examples:

```text
/api/v1/agents
/api/v1/workflows
/api/v1/executions
/api/v1/integrations
/api/v1/approvals
/api/v1/artifacts
/api/v1/evaluations
/api/v1/tenants
```

Use nested resources only when the relationship is meaningful and the URL remains manageable.

Examples:

```text
/api/v1/agents/{agent_id}/versions
/api/v1/workflows/{workflow_id}/versions
/api/v1/executions/{execution_id}/events
```

Avoid excessively deep nesting.

### 6.3 HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve a resource |
| POST | Create a resource or initiate an operation |
| PUT | Replace a resource |
| PATCH | Partially update a resource |
| DELETE | Delete or request deletion of a resource |

Sensitive mutations must support idempotency where duplicate execution could cause harm.

### 6.4 HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 202 | Accepted for asynchronous processing |
| 204 | Successful operation without response body |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Authenticated but not authorized |
| 404 | Resource not found or intentionally concealed |
| 409 | Conflict with current resource state |
| 412 | Precondition failed |
| 422 | Semantic validation failed |
| 429 | Rate limit exceeded |
| 500 | Internal platform error |
| 502 | Upstream service failure |
| 503 | Service temporarily unavailable |
| 504 | Upstream timeout |

Do not expose internal stack traces or sensitive implementation details in API responses.

## 7. API Versioning

### 7.1 Versioning Strategy

External and frontend-facing REST APIs will use major versioning in the URL:

```text
/api/v1/agents
/api/v2/agents
```

The platform should avoid creating a new API version for every additive change.

Compatible changes should be introduced within the current major version.

### 7.2 Breaking Changes

Breaking changes include:

- Removing a field.
- Renaming a required field.
- Changing a field type.
- Changing required-field semantics.
- Changing endpoint behavior incompatibly.
- Changing authorization semantics.
- Changing error behavior in a way that breaks consumers.

A breaking change requires:

1. Impact assessment.
2. New major contract version.
3. Migration documentation.
4. Consumer notification.
5. Parallel support period where feasible.
6. Compatibility tests.
7. Retirement approval.

### 7.3 API Deprecation

A deprecated API must include:

- Deprecation announcement.
- Replacement API.
- Migration instructions.
- Retirement date or review date.
- Known consumer list.
- Usage monitoring.

Do not remove an API while active consumers still depend on it unless an approved security or operational exception requires immediate retirement.

## 8. Request and Response Standards

### 8.1 Request Metadata

Where applicable, requests should support:

- Correlation ID.
- Idempotency key.
- API version.
- Trace context.
- Conditional request headers.

The authenticated tenant and user context must be derived from trusted authentication, not blindly from request fields.

### 8.2 Response Envelope

Resource APIs should use a consistent response structure.

Example:

```json
{
  "data": {
    "execution_id": "exec-123",
    "status": "RUNNING"
  },
  "meta": {
    "correlation_id": "corr-123",
    "request_id": "req-123"
  }
}
```

List responses may include pagination metadata:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "page_size": 20,
    "total": 125,
    "correlation_id": "corr-123"
  }
}
```

Avoid unnecessary wrapping for simple endpoints if the platform has adopted another consistent response convention. The important requirement is consistency.

## 9. Error Contract

All APIs should return a standardized error structure.

Example:

```json
{
  "error": {
    "code": "EXECUTION_NOT_CANCELLABLE",
    "message": "The execution cannot be cancelled in its current state.",
    "category": "BUSINESS_RULE",
    "retryable": false,
    "details": {
      "current_status": "COMPLETED"
    }
  },
  "meta": {
    "correlation_id": "corr-123",
    "request_id": "req-123"
  }
}
```

### 9.1 Error Categories

| Category | Description |
|---|---|
| VALIDATION | Invalid input |
| AUTHENTICATION | Invalid or missing identity |
| AUTHORIZATION | Operation not permitted |
| BUSINESS_RULE | Operation conflicts with domain rules |
| NOT_FOUND | Resource unavailable |
| CONFLICT | Concurrent modification or state conflict |
| RATE_LIMIT | Request quota exceeded |
| DEPENDENCY | Upstream dependency failure |
| TIMEOUT | Operation exceeded its deadline |
| INTERNAL | Unexpected platform failure |

### 9.2 Error Requirements

- Use stable machine-readable error codes.
- Do not expose secrets or internal implementation details.
- Identify retryability explicitly where meaningful.
- Include correlation IDs.
- Avoid leaking cross-tenant resource existence.
- Preserve useful validation details without disclosing sensitive data.

## 10. Pagination, Filtering and Sorting

List APIs must define predictable pagination.

For smaller datasets, offset pagination may be sufficient.

For high-volume or frequently changing datasets, cursor pagination is preferred.

Example:

```text
GET /api/v1/executions?limit=50&cursor=abc123
```

Filtering and sorting must use documented field names and allowed operators.

The server must enforce maximum page sizes and query complexity limits.

Pagination must respect tenant and resource authorization.

## 11. Idempotency and Concurrency

### 11.1 Idempotency Keys

Sensitive creation and operation endpoints should support idempotency keys.

Example:

```http
POST /api/v1/executions
Idempotency-Key: 7e5d1c7a-...
```

The server should associate the key with:

- Tenant.
- Authenticated principal.
- Operation.
- Request fingerprint.
- Original result.
- Expiration.

Reusing the same key with a different request body must be rejected.

### 11.2 Optimistic Concurrency

For mutable resources, use resource versions or ETags.

Example:

```http
If-Match: "version-12"
```

If the resource changed since retrieval, return `412 Precondition Failed` or an appropriate conflict response.

This is particularly important for:

- Agent definitions.
- Workflow definitions.
- Policies.
- Integrations.
- Release manifests.
- Approval-bound operations.

## 12. Asynchronous Execution Contracts

Long-running agent and workflow operations must be asynchronous.

Example:

```http
POST /api/v1/executions
```

Response:

```http
HTTP/1.1 202 Accepted
```

```json
{
  "data": {
    "execution_id": "exec-123",
    "status": "QUEUED",
    "status_url": "/api/v1/executions/exec-123",
    "events_url": "/api/v1/executions/exec-123/events"
  }
}
```

The API request accepts the execution request. It does not mean the execution completed successfully.

The execution lifecycle is owned by Execution Management.

The client can retrieve current status and subscribe to authorized execution events.

## 13. Domain Event Standards

### 13.1 Event Naming

Use lowercase dot-separated names.

Examples:

```text
agent.created
agent.version.published
workflow.published
execution.created
execution.started
execution.completed
execution.failed
execution.cancelled
approval.requested
approval.approved
approval.rejected
tool.execution.completed
usage.recorded
artifact.created
evaluation.completed
tenant.suspended
```

Event names describe business facts, not implementation methods.

Avoid names such as:

```text
process_execution
update_agent
run_workflow_function
```

### 13.2 Event Envelope

All domain events should use a standard envelope.

Example:

```json
{
  "event_id": "evt-123",
  "event_type": "execution.completed",
  "schema_version": "1.0",
  "producer": "execution-management",
  "aggregate": {
    "type": "execution",
    "id": "exec-123",
    "version": 8
  },
  "tenant_id": "tenant-123",
  "occurred_at": "2026-12-19T12:00:00Z",
  "published_at": "2026-12-19T12:00:01Z",
  "correlation_id": "corr-123",
  "causation_id": "cmd-456",
  "data_classification": "INTERNAL",
  "data": {
    "status": "COMPLETED",
    "outcome": "SUCCESS"
  }
}
```

The envelope is a platform standard. Domain-specific payloads remain owned by their producer.

### 13.3 Event Payload Rules

Events should:

- Contain only necessary information.
- Include stable identifiers.
- Include tenant context where applicable.
- Include timestamps.
- Include schema version.
- Avoid secrets and credentials.
- Avoid unrestricted prompt and model output capture.
- Avoid large documents and binary content.
- Reference protected resources through authorized identifiers.

Consumers must not assume that an event reference grants access to the referenced resource.

## 14. Event Delivery and Processing

The platform should assume at-least-once event delivery.

Consumers must support:

- Duplicate delivery.
- Retry.
- Out-of-order delivery where possible.
- Poison-message handling.
- Dead-letter queues.
- Replay.
- Idempotent processing.
- Event schema validation.

### 14.1 Delivery Lifecycle

```mermaid
flowchart TD
    A["Domain Transaction"] --> B["Transactional Outbox"]
    B --> C["Event Publisher"]
    C --> D["Message Broker"]
    D --> E["Consumer"]
    E --> F{"Valid Event?"}
    F -->|No| G["Reject or Dead Letter"]
    F -->|Yes| H{"Already Processed?"}
    H -->|Yes| I["Acknowledge Duplicate"]
    H -->|No| J["Process Event"]
    J --> K["Commit Local State"]
    K --> L["Record Inbox Status"]
    L --> M["Acknowledge"]
```

### 14.2 Dead-Letter Queues

A dead-letter queue must retain enough metadata for diagnosis.

Required metadata:

- Original event ID.
- Original event type.
- Producer.
- Consumer.
- Tenant ID where applicable.
- Failure category.
- Attempt count.
- First and last failure timestamps.
- Correlation ID.

Replaying a message must preserve its original identity and audit history.

## 15. Command Contracts

Commands must have explicit ownership and validation.

Example:

```json
{
  "command_id": "cmd-123",
  "command_type": "approval.request",
  "schema_version": "1.0",
  "requested_by": "user-123",
  "tenant_id": "tenant-456",
  "correlation_id": "corr-123",
  "data": {
    "execution_id": "exec-789",
    "approval_type": "HIGH_RISK_TOOL_OPERATION"
  }
}
```

The receiving domain must:

- Authenticate the caller.
- Authorize the requested operation.
- Validate tenant scope.
- Validate business state.
- Enforce idempotency.
- Record the result.
- Publish resulting domain events where appropriate.

Commands must not be treated as trusted simply because they originate from an internal service.

## 16. Webhook Contracts

Incoming webhooks are untrusted external input.

Controls must include:

- Signature validation.
- Timestamp validation.
- Replay protection.
- Event deduplication.
- Payload schema validation.
- Tenant and integration binding.
- Rate limiting.
- Asynchronous processing.
- Audit logging.

Outgoing webhooks should include:

- Stable event ID.
- Event type.
- Schema version.
- Delivery timestamp.
- Signature.
- Correlation ID.

Delivery should support bounded retries and a dead-letter mechanism.

Webhook consumers must not be given unrestricted access to internal platform APIs.

## 17. Server-Sent Events Contracts

SSE is the initial frontend mechanism for live execution updates.

Example event:

```text
id: evt-123
event: execution.status.changed
data: {"execution_id":"exec-123","status":"RUNNING"}
```

SSE contracts must define:

- Event name.
- Event ID.
- Payload schema.
- Tenant scope.
- Resource authorization.
- Ordering expectations.
- Reconnection behavior.
- Replay or last-event behavior.
- Heartbeat behavior.
- Event retention limits.

The server must revalidate authorization for protected streams and ensure that event subscriptions cannot expose another tenant's execution data.

SSE is a delivery mechanism, not an authoritative execution state store.

## 18. Plugin and Extension Contracts

Plugin contracts must define:

- Extension identity.
- Contract version.
- Supported platform versions.
- Declared capabilities.
- Input and output schemas.
- Permission requirements.
- Execution limits.
- Error behavior.
- Timeout behavior.
- Compatibility requirements.

An extension's manifest does not grant authorization.

The platform must independently approve and enforce its permissions.

Third-party extensions must not bypass the Tool Execution Gateway or domain authorization boundaries.

## 19. Security Requirements

All contracts must follow the platform security architecture.

### 19.1 Identity

- Authenticate every external request.
- Use workload identity for service-to-service communication.
- Use scoped credentials.
- Avoid shared unrestricted service accounts.

### 19.2 Authorization

- Enforce authorization in the receiving domain.
- Apply RBAC and ABAC where appropriate.
- Validate resource ownership.
- Validate tenant context.
- Apply current policies to protected operations.

### 19.3 Data Protection

- Classify contract data.
- Minimize payload contents.
- Redact sensitive information.
- Avoid credentials and access tokens in messages.
- Encrypt sensitive transport and storage.
- Apply retention policies.

### 19.4 Abuse Protection

- Rate limiting.
- Payload size limits.
- Request validation.
- Schema validation.
- Replay protection.
- Resource quotas.
- Timeout and concurrency limits.

## 20. Observability and Traceability

All important API and asynchronous interactions should propagate trace context.

Recommended correlation attributes:

- Trace ID.
- Span ID.
- Request ID.
- Correlation ID.
- Causation ID.
- Tenant ID.
- Producer domain.
- Consumer domain.
- Contract ID.
- Contract version.
- Execution ID where applicable.

Sensitive payloads should not be copied into telemetry automatically.

Audit events must remain separate from sampled operational traces.

## 21. Contract Testing Strategy

Contract governance must be enforced through automated testing.

### 21.1 API Tests

- OpenAPI schema validation.
- Request validation.
- Response schema validation.
- Authentication tests.
- Authorization tests.
- Error contract tests.
- Pagination tests.
- Idempotency tests.
- Concurrency tests.

### 21.2 Event Tests

- Event envelope validation.
- Payload schema validation.
- Producer-consumer compatibility.
- Duplicate delivery.
- Out-of-order delivery.
- Replay.
- Dead-letter behavior.
- Consumer recovery.

### 21.3 Compatibility Tests

CI/CD must detect:

- Removed fields.
- Changed field types.
- New required fields.
- Incompatible semantics where testable.
- Unsupported schema versions.
- Consumer incompatibility.

### 21.4 Security Tests

- Cross-tenant data access.
- Unauthorized commands.
- Invalid webhook signatures.
- Replay attacks.
- Malformed payloads.
- Oversized messages.
- Sensitive-data leakage.

## 22. CI/CD Contract Governance

Contract validation must be part of the development pipeline.

Recommended stages:

1. Contract linting.
2. Schema validation.
3. API documentation generation.
4. Backward compatibility checks.
5. Consumer contract tests.
6. Security tests.
7. Contract registry validation.
8. Release approval.

A breaking change must fail CI unless an approved migration or exception is recorded.

The pipeline should produce versioned contract artifacts alongside application release artifacts.

## 23. Documentation and Developer Experience

Every contract must have documentation covering:

- Purpose.
- Owner.
- Producer.
- Consumers.
- Authentication.
- Authorization.
- Request and response schemas.
- Event schema.
- Error behavior.
- Idempotency.
- Retry behavior.
- Version compatibility.
- Examples.
- Deprecation status.

The platform should generate API documentation from OpenAPI specifications and publish event schema documentation from source-controlled definitions.

## 24. Recommended Repository Structure

```text
agent-harness/
├── contracts/
│   ├── api/
│   │   ├── openapi/
│   │   └── schemas/
│   ├── events/
│   │   ├── agent/
│   │   ├── execution/
│   │   ├── workflow/
│   │   ├── approval/
│   │   └── finops/
│   ├── commands/
│   ├── webhooks/
│   ├── sse/
│   ├── plugins/
│   ├── common/
│   └── README.md
│
├── backend/
│   └── src/
│       └── agent_harness/
│
├── frontend/
│
└── docs/
    └── 02-architecture/
```

The exact directory layout may evolve, but contract definitions should be discoverable and independently testable.

## 25. Requirements

| ID | Requirement | Priority |
|---|---|---|
| CNG-001 | Every cross-domain interaction must have a defined contract. | Must |
| CNG-002 | Every contract must have an owning domain. | Must |
| CNG-003 | Maintain a contract catalog. | Must |
| CNG-004 | Use consistent REST API naming. | Must |
| CNG-005 | Publish OpenAPI specifications. | Must |
| CNG-006 | Standardize API error responses. | Must |
| CNG-007 | Standardize pagination and filtering. | Must |
| CNG-008 | Define API versioning rules. | Must |
| CNG-009 | Define breaking-change procedures. | Must |
| CNG-010 | Support idempotency for sensitive operations. | Must |
| CNG-011 | Support optimistic concurrency where required. | Should |
| CNG-012 | Define asynchronous execution contracts. | Must |
| CNG-013 | Standardize domain event envelopes. | Must |
| CNG-014 | Distinguish commands from events. | Must |
| CNG-015 | Version event schemas. | Must |
| CNG-016 | Support transactional outbox publishing. | Must |
| CNG-017 | Support idempotent event consumers. | Must |
| CNG-018 | Support dead-letter handling. | Must |
| CNG-019 | Define event replay procedures. | Must |
| CNG-020 | Define webhook security contracts. | Must |
| CNG-021 | Define SSE event contracts. | Must |
| CNG-022 | Define plugin compatibility contracts. | Must |
| CNG-023 | Enforce authorization at receiving domains. | Must |
| CNG-024 | Enforce tenant isolation. | Must |
| CNG-025 | Prevent sensitive data leakage through contracts. | Must |
| CNG-026 | Propagate correlation and trace context. | Must |
| CNG-027 | Automate schema and compatibility testing. | Must |
| CNG-028 | Integrate contract validation into CI/CD. | Must |
| CNG-029 | Maintain deprecation and retirement procedures. | Must |
| CNG-030 | Document all externally consumable contracts. | Must |

## 26. Implementation Roadmap

### Phase 1 — Contract Foundations

- Establish contract ownership.
- Create contract repository structure.
- Define API conventions.
- Define error response format.
- Define common event envelope.
- Publish initial OpenAPI specifications.

### Phase 2 — Event Governance

- Define domain event naming.
- Implement schema validation.
- Implement transactional outbox.
- Implement consumer inbox and deduplication.
- Establish dead-letter handling.

### Phase 3 — Compatibility and Security

- Add automated breaking-change detection.
- Add consumer contract tests.
- Implement API idempotency.
- Implement webhook verification.
- Validate tenant and authorization boundaries.

### Phase 4 — Contract Registry and Developer Experience

- Generate contract documentation.
- Publish contract catalog.
- Track consumers.
- Add deprecation visibility.
- Add release compatibility reports.

### Phase 5 — Advanced Governance

- Evaluate dedicated schema registry.
- Introduce automated consumer impact analysis.
- Introduce contract usage analytics.
- Automate retirement readiness checks.

## 27. Definition of Done

Contract governance is ready when:

- Every domain publishes its owned contracts.
- API and event conventions are documented.
- OpenAPI specifications are version-controlled.
- Event schemas are versioned.
- Commands and events have distinct semantics.
- API error responses are standardized.
- Idempotency is implemented for sensitive operations.
- Event consumers handle duplicates.
- Breaking changes are detected by CI.
- Webhook signatures and replay protection are enforced.
- SSE subscriptions enforce authorization.
- Contract documentation is discoverable.
- Deprecated contracts have migration plans.
- Contract ownership is included in release governance.

## 28. Open Decisions

| Decision | Status |
|---|---|
| OpenAPI specification version | To finalize |
| Event schema format: JSON Schema or Avro | To finalize |
| Event broker technology | Infrastructure decision |
| Dedicated schema registry | Future decision |
| API gateway technology | Infrastructure decision |
| Contract test framework | To finalize |
| Event retention periods | Governance decision |
| SSE replay retention | To finalize |
| External API support policy | Product decision |
| Contract deprecation period | Governance decision |

---

## 29. Architecture Decision

The Agent Harness will adopt contract-first development and centralized contract governance.

REST APIs will use OpenAPI specifications. Domain events and commands will use versioned schemas and a standard event envelope. Contract ownership remains with the producing domain.

The platform will implement compatibility validation, idempotency, event deduplication, secure webhook handling, and automated contract testing in CI/CD.

A dedicated schema registry and advanced contract-management service may be introduced later when the number of independent producers and consumers justifies the operational overhead.

**No domain may introduce an undocumented cross-domain contract or make an incompatible change without an approved migration strategy.**
