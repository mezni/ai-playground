# Aggregate Design

## 1. Purpose

This document defines aggregate boundaries for the `llm-gateway` domain model.

The purpose is to protect business invariants, establish transaction boundaries, reduce coupling, and provide a foundation for implementing the domain in Rust.

## 2. Aggregate Definition

An aggregate is a cluster of domain objects treated as one consistency boundary.

An aggregate contains:
- One aggregate root.
- Zero or more internal entities.
- Zero or more value objects.
- Business rules and invariants governing its state.

The aggregate root is the only object through which external application code can modify the aggregate.

An aggregate is not simply a group of related classes. Its boundaries should be determined by business invariants and consistency requirements.

## 3. Aggregate Design Principles

1. Protect invariants inside the aggregate boundary.
2. Allow external code to modify state only through the aggregate root.
3. Reference other aggregates using identifiers.
4. Keep aggregates small and focused.
5. Avoid loading entire object graphs to perform one operation.
6. Use one local transaction to persist an aggregate's state changes.
7. Coordinate cross-aggregate operations through application services.
8. Use domain events to communicate meaningful state changes.
9. Use optimistic concurrency where concurrent updates are possible.
10. Never let infrastructure dependencies enter the domain model.

## 4. Proposed Aggregate Boundaries

### 4.1 LogicalRequest Aggregate

**Bounded Context:** Inference

**Aggregate Root:** `LogicalRequest`

**Responsibility:** Represents one logical request received from a gateway client.

Candidate attributes:

- `id: LogicalRequestId`
- `tenant_id: TenantId`
- `requested_model: ModelAlias`
- `status: RequestStatus`
- `outcome: Option<RequestOutcome>`
- `created_at: Timestamp`
- `completed_at: Option<Timestamp>`
- `version: Version`

The aggregate protects request-level lifecycle rules.

It does not contain an unbounded collection of provider attempts.

### 4.2 ProviderAttempt Aggregate

**Bounded Context:** Inference

**Aggregate Root:** `ProviderAttempt`

**Responsibility:** Represents one invocation of a provider.

Candidate attributes:

- `id: ProviderAttemptId`
- `logical_request_id: LogicalRequestId`
- `provider_id: ProviderId`
- `model_id: ModelId`
- `attempt_number: AttemptNumber`
- `status: ProviderAttemptStatus`
- `started_at: Option<Timestamp>`
- `completed_at: Option<Timestamp>`
- `version: Version`

Each retry or fallback invocation creates a new attempt.

A provider attempt belongs to exactly one logical request.

### 4.3 RoutingPolicy Aggregate

**Bounded Context:** Routing

**Aggregate Root:** `RoutingPolicy`

**Responsibility:** Defines rules for selecting eligible provider/model candidates.

Candidate attributes:

- `id: RoutingPolicyId`
- `name: RoutingPolicyName`
- `scope: RoutingPolicyScope`
- `strategy: RoutingStrategy`
- `rules: Vec<RoutingRule>`
- `status: RoutingPolicyStatus`
- `version: Version`

The policy contains its rules as internal value objects.

The routing decision generated for an inference request is a separate immutable result. It should record enough information to explain why a candidate was selected.

Changing a routing policy must not retroactively change a decision already made for an in-flight request.

### 4.4 Organization Aggregate

**Bounded Context:** Organization Management

**Aggregate Root:** `Organization`

**Responsibility:** Manages organization identity and organization-level settings.

Tenants should have their own aggregate boundary when they have independent lifecycle and configuration.

### 4.5 Tenant Aggregate

**Bounded Context:** Organization Management

**Aggregate Root:** `Tenant`

**Responsibility:** Manages tenant identity, ownership, and tenant-level settings.

The tenant references its organization through `OrganizationId`.

### 4.6 Provider Aggregate

**Bounded Context:** Provider Management

**Aggregate Root:** `Provider`

**Responsibility:** Manages provider configuration, status, and references to provider credentials.

Raw provider secrets should not be exposed through domain objects or returned by administrative read operations.

### 4.7 Model Aggregate

**Bounded Context:** Model Catalog

**Aggregate Root:** `Model`

**Responsibility:** Manages model metadata, capabilities, and compatibility information.

Model pricing and financial calculation rules are owned by Usage & Billing, not Model Catalog.

## 5. LogicalRequest and ProviderAttempt Decision

The recommended design uses two independent aggregates.

A logical request can produce multiple provider attempts:

- Initial provider invocation.
- Retry after a transient failure.
- Fallback to another provider.
- Final successful or failed outcome.

Provider attempts have their own status transitions and operational details. They may be written independently and frequently.

Embedding every attempt inside `LogicalRequest` would create:
- An aggregate that grows with each attempt.
- Increased write contention.
- Larger persistence operations.
- More complicated concurrent updates.
- A tighter coupling between request outcome and provider execution details.

Instead:

- `LogicalRequest` owns the logical request lifecycle.
- `ProviderAttempt` owns one provider invocation lifecycle.
- `ProviderAttempt` references `LogicalRequestId`.
- The application service coordinates their lifecycle.

## 6. Cross-Aggregate Consistency

A business operation may update more than one aggregate.

For example, starting a provider invocation may involve:
1. Loading the logical request.
2. Checking that it can execute.
3. Creating a provider attempt.
4. Persisting the attempt.
5. Updating the logical request's lifecycle.
6. Recording the appropriate domain events.

These operations are not automatically atomic simply because they occur inside one application service.

The application layer must choose and document the consistency strategy.

Possible strategies:
- A local database transaction when the required writes share a persistence boundary and atomicity is necessary.
- An outbox pattern when a committed state change must reliably publish an event.
- Explicit state transitions and compensating actions when operations cannot be atomic.
- Eventual consistency for read models and analytics where immediate consistency is not required.

Do not use eventual consistency for a safety-critical admission or budget decision without an explicit enforcement strategy.

Transaction ownership and multi-transaction workflows are defined in `docs/06-architecture/transaction-management.md`. Aggregate-to-table mapping is defined in `docs/06-architecture/persistence-strategy.md`.

## 7. Routing Decision

A routing decision is an immutable result of evaluating a routing policy against a request and the available candidates.

It should record:
- The logical request identifier.
- The selected provider and model identifiers.
- The policy identifier and version.
- The selection strategy.
- Relevant decision metadata.
- A timestamp.

Persisting decisions is useful for auditability and debugging.

A decision does not automatically need its own aggregate root. It can initially be represented as a value object or immutable record owned by the routing workflow.

## 8. Aggregate and Bounded Context Boundaries

An aggregate boundary is not the same as a bounded-context boundary.

A bounded context establishes the meaning and ownership of a model.

An aggregate establishes a consistency boundary within that model.

For example, the Inference context contains both `LogicalRequest` and `ProviderAttempt` aggregates.

## 9. Implementation Direction

The Rust domain layer should contain:
- Aggregate root structs.
- Strongly typed identifiers.
- Value objects.
- Domain errors.
- Domain methods enforcing invariants.
- Domain events where meaningful.

It should not contain:
- SQLx repositories.
- Axum request or response types.
- Reqwest clients.
- Provider SDK types.
- Database transactions.
- Redis clients.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-DM-001 | LogicalRequest is an aggregate root | Proposed |
| ADR-DM-002 | ProviderAttempt is a separate aggregate root | Proposed |
| ADR-DM-003 | RoutingPolicy is an aggregate root | Proposed |
| ADR-DM-004 | RoutingDecision is initially an immutable result | Proposed |
| ADR-DM-005 | Cross-aggregate coordination belongs to the application layer | Proposed |
| ADR-DM-006 | Cross-context references use identifiers or contracts | Proposed |

These decisions should be validated against implementation and operational requirements.
