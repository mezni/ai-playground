# ADR-019-02: Admin Technology Stack

- Status: Proposed
- Date: 2026-11-28
- Governance decision IDs: ADR-019-02, ADR-019-03, ADR-019-04

## Context

The admin application needs a maintainable frontend, a backend consistent with the existing Rust gateway, and a management API contract that is straightforward to document and test.

## Decision

Use the following stack:

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Charts | Recharts |
| Backend | Rust with Axum and Tokio |
| Validation | Serde + validator |
| Database access | SQLx with PostgreSQL |
| API style | REST with OpenAPI contracts |
| Cache and coordination | Redis |

The management API is another inbound adapter into the same domain and application layers as the public API. It does not reimplement gateway business rules.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Non-Rust admin backend | Diverges from gateway technology and domain reuse |
| GraphQL management API | Adds complexity without a documented need |
| gRPC-only management API | Poor fit for browser clients |
| Plain JavaScript frontend | Weak type safety for large admin surface |

## Consequences

Positive:

- Consistent Rust backend and shared domain types.
- Typed frontend development and generated API clients.
- Simple REST contract for administration and testing.

Negative:

- Requires frontend build and hosting pipeline.
- REST action endpoints need careful convention.
- OpenAPI generation must be kept in sync with Axum routes.

## Related

- `../admin-frontend-architecture.md`
- `../management-api-specification.md`
- `../admin-architecture.md`
