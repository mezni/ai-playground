# Repository Boundaries

## 1. Purpose

This document defines repository responsibilities and persistence boundaries for `llm-gateway`.

Repositories provide a persistence abstraction for aggregate roots. They allow the application layer to load and save domain aggregates without coupling the domain model to a database.

## 2. Repository Design Principles

1. Define repositories around aggregate roots.
2. Do not create a repository for every database table.
3. Keep repository interfaces independent of SQLx and database-specific types.
4. Return domain objects or application-level results, not ORM entities.
5. Use identifiers to load aggregates.
6. Make concurrency behavior explicit.
7. Keep transaction orchestration outside the domain model.
8. Do not expose unrestricted query capabilities through aggregate repositories.

## 3. Candidate Repository Interfaces

| Repository | Aggregate | Responsibility |
|---|---|---|
| `LogicalRequestRepository` | `LogicalRequest` | Load and save logical requests |
| `ProviderAttemptRepository` | `ProviderAttempt` | Load and save individual attempts |
| `RoutingPolicyRepository` | `RoutingPolicy` | Load and save routing policies |
| `OrganizationRepository` | `Organization` | Load and save organizations |
| `TenantRepository` | `Tenant` | Load and save tenants |
| `ProviderRepository` | `Provider` | Load and save provider configurations |
| `ModelRepository` | `Model` | Load and save model metadata |

These are conceptual ports. Their location and signatures are developed in `docs/06-architecture/repository-pattern.md`, `docs/06-architecture/persistence-strategy.md`, and `docs/06-architecture/dependency-inversion-and-ports.md`.

## 4. Repository Responsibilities

A repository should support operations such as:

- Retrieve an aggregate by identifier.
- Persist a new aggregate.
- Save an existing aggregate.
- Enforce expected-version checks.
- Report not-found and concurrency-conflict outcomes.

A repository should not:
- Decide which provider to use.
- Evaluate retry eligibility.
- Calculate whether fallback is safe.
- Authorize an organization.
- Send an inference request.
- Contain business lifecycle transitions.

Those responsibilities belong to domain policies and application services.

## 5. Optimistic Concurrency

Each persisted aggregate should have a version.

Example:

```text
LogicalRequest:
  id: req_123
  status: Executing
  version: 4
```

An update based on version 4 should succeed only if the stored version is still 4.

Conceptually:

```sql
UPDATE logical_requests
SET status = 'Completed',
    version = version + 1
WHERE id = :id
  AND version = :expected_version;
```

If no row is updated, the application must treat this as a concurrency conflict rather than silently overwriting state.

The actual SQL belongs in infrastructure.

## 6. Cross-Aggregate Operations

Consider starting a provider attempt.

The application service coordinates:
1. Load the logical request.
2. Verify that the request can execute.
3. Create a provider attempt.
4. Persist the provider attempt.
5. Update the logical request.
6. Publish or schedule resulting events.

The persistence strategy depends on the required consistency guarantee.

### Option A: Shared local transaction

Use one database transaction when the writes must commit or roll back together and share a database transaction boundary.

### Option B: Separate transactions with recovery

Use separate transactions when independent writes are acceptable, but explicitly model intermediate states, failure handling, and recovery.

### Option C: Outbox pattern

Use a transactional outbox when a committed database change must reliably produce an event for another component.

Do not assume that publishing a message and committing a database transaction are automatically atomic.

## 7. Query Models

Not every read requires loading an aggregate.

For administrative dashboards and analytics, use dedicated read models or query services.

Examples:
- Request history.
- Provider health dashboard.
- Token usage by project.
- Cost by provider and model.
- API key activity.
- Routing decision history.

These read models may be denormalized and eventually consistent when the use case permits it.

Do not use a dashboard read model as the source of truth for a security-sensitive authorization or hard budget enforcement decision.

## 8. Domain and Infrastructure Separation

The domain layer defines business behavior.

The application layer defines ports and coordinates use cases.

The infrastructure layer implements persistence and external integrations.

Example dependency direction:

```text
interfaces
    |
    v
application
    |
    v
domain

infrastructure ---> application ports
infrastructure ---> domain types
```

The domain must not depend on:
- SQLx
- PostgreSQL
- Redis
- Axum
- Reqwest
- OpenAI SDK
- Anthropic SDK

## 9. Future Implementation

The following implementation decisions remain for later steps:

- Whether repository ports are traits in the application crate or domain crate.
- Whether asynchronous trait methods use native async traits or a boxed future abstraction.
- Whether all aggregates share one PostgreSQL database.
- Which operations require multi-aggregate transactions.
- Which events require an outbox.
- Which read models require a separate query layer.

These should be decided when designing the application layer and persistence architecture, not prematurely in the domain model.

## 10. Related Documents

- `docs/06-architecture/repository-pattern.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/06-architecture/transaction-management.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/05-application/application-layer.md`
- `docs/03-domain-modeling/aggregate-design.md`
