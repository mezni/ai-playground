# Authentication and Authorization Implementation Roadmap

## 1. Purpose

This roadmap converts the Step 29 design into incremental implementation milestones.

Authentication, authorization, and RBAC must not be implemented in one step. Domain rules come first, followed by persistence, middleware, identity integration, and operational hardening.

## 2. Guiding Sequence

```text
Domain model
  -> API key security
  -> PostgreSQL persistence
  -> Runtime authentication
  -> Runtime authorization
  -> Admin OIDC and sessions
  -> Membership and RBAC
  -> Resource authorization and tenant isolation
  -> Provider credential protection
  -> Cache and revocation
  -> Audit and testing
  -> Production hardening
```

No HTTP middleware, SQLx repository, or OIDC integration is part of Step 30.

## 3. Milestones

| Milestone | Implementation | Deliverable |
|---:|---|---|
| 1 | Identity domain model | `User`, `ApiKey`, `Role`, `Permission`, `Membership` |
| 2 | API key generation and hashing | Secure API key lifecycle and unit tests |
| 3 | API key persistence | PostgreSQL repositories and migrations |
| 4 | Runtime authentication | Axum gateway middleware using `ApiKeyAuthenticator` |
| 5 | Runtime authorization | Project-scoped permissions and model policy |
| 6 | OIDC integration | External admin authentication through `IdentityProviderPort` |
| 7 | Session management | Secure admin sessions and CSRF validation |
| 8 | Organization membership | Tenant membership lifecycle |
| 9 | RBAC | Roles, permissions, and evaluation service |
| 10 | Resource authorization | Tenant isolation and IDOR prevention |
| 11 | Provider credential protection | KMS integration and masked metadata |
| 12 | Admin API security | `/admin/v1` protection with default-deny routes |
| 13 | Cache and revocation | Redis invalidation and propagation SLA |
| 14 | Security audit | Audit events and monitoring |
| 15 | Security testing | Automated security test suite |
| 16 | Production hardening | Deployment and operational controls |

## 4. Step 30 Handoff

The Identity & Access domain followed this handoff and is implemented in `crates/gateway-domain`.

Proposed sequence:

1. Define the Identity & Access bounded context.
2. Define `User` entity.
3. Define `ApiKey` entity.
4. Define `Membership` entity.
5. Define `Role` entity.
6. Define `Permission` value object.
7. Define `Principal` types.
8. Define `Resource` types.
9. Define domain errors.
10. Implement domain invariants.
11. Write unit tests.
12. Integrate the domain into the workspace.

First implementation target:

```text
gateway-domain/
└── src/
    └── identity/
        ├── entities/
        │   ├── user.rs
        │   ├── api_key.rs
        │   ├── membership.rs
        │   └── role.rs
        ├── value_objects/
        │   ├── permission.rs
        │   ├── principal.rs
        │   └── resource.rs
        ├── errors.rs
        └── mod.rs
```

The objective is a tested, reusable Identity & Access domain that supports both the inference gateway and the administrative platform without coupling either to HTTP or database technology.

## 5. Milestone Dependencies

| Milestone | Depends on |
|---:|---|
| 2 | 1 |
| 3 | 1, 2 |
| 4 | 3 |
| 5 | 1, 4 |
| 6 | 1 |
| 7 | 6 |
| 8 | 1, 7 |
| 9 | 1, 8 |
| 10 | 5, 8, 9 |
| 11 | 10 |
| 12 | 7, 9, 10 |
| 13 | 3, 8, 11 |
| 14 | 2, 7, 9, 11 |
| 15 | 4, 5, 10, 13 |
| 16 | 12, 14, 15 |

## 6. Open Decisions to Close

Before the affected milestone starts, record a decision for:

1. Identity Provider selection before milestone 6.
2. Session storage selection before milestone 7.
3. Custom organization roles before milestone 9.
4. Project-level role assignments before milestone 9.
5. API key revocation propagation SLA before milestone 13.
6. PostgreSQL RLS coverage before milestone 10.

## 7. Acceptance Criteria

- [x] Sixteen implementation milestones are defined.
- [x] Domain implementation precedes middleware and persistence.
- [x] Each milestone has a concrete deliverable.
- [x] Dependencies between milestones are explicit.
- [x] Open decisions are mapped to milestones.
- [x] Domain code and tests exist in Step 30.
- [ ] Repository and middleware code exists.
- [ ] Security test suite passes in CI.

## 8. Related Documents

- [`../29-security/README.md`](../29-security/README.md)
- [`../29-security/security-testing.md`](../29-security/security-testing.md)
- [`../29-security/production-security.md`](../29-security/production-security.md)
- [`../design/decisions/`](../design/decisions/)
- [`../17-data-architecture/database-schema.md`](../17-data-architecture/database-schema.md)
