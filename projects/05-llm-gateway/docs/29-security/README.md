# Gateway Authentication, Authorization, and RBAC Implementation Design

## 1. Purpose

This directory is the authoritative Step 29 implementation design for identity, authentication, authorization, and RBAC in `llm-gateway`.

It turns the broader security architecture in `../11-security/` into implementable contracts, data models, middleware boundaries, and milestones for the Rust/Axum codebase.

The central principle is:

> Authentication establishes who or what is making a request. Authorization determines what that identity is allowed to do.

Identity management, domain policy, HTTP middleware, and persistence remain separate.

## 2. Scope

1. Two independent security boundaries: data plane and control plane.
2. Gateway API key format, hashing, lifecycle, and persistence.
3. OIDC authentication for administrators and server-managed sessions.
4. JWT validation requirements and the identity-provider port.
5. Organization membership, roles, permissions, and resource-level authorization.
6. Tenant isolation and IDOR prevention.
7. Provider credential access control.
8. Axum middleware that delegates to application services.
9. Redis permission caching and revocation propagation.
10. Security audit events and monitoring.
11. Failure codes and fail-closed behavior.
12. Security test matrix and 16 implementation milestones.

Step 29 specified the design; Step 30 added the Rust domain layer. Migrations, middleware, and infrastructure adapters are still outside this document set.

## 3. Terminology Alignment

Earlier documents use `tenant` as the general multi-tenancy scope. This design uses `Organization` and `Project` because the runtime authorization chain is:

```text
Organization -> Project -> API key -> Runtime policy -> Inference
```

For this Step 29 design:

| Term | Meaning |
|---|---|
| Organization | Top-level tenant boundary and membership scope |
| Project | Runtime scope that owns API keys, model policy, routing policy, and usage |
| API key | Project-scoped machine credential for `/v1` |
| Admin session | Browser credential for `/admin/v1` |
| Service principal | Internal workload identity |

Where an existing document says `tenant_id` for an inference-scoped resource, read it as the owning `project_id` or `organization_id` established by the authenticated context. The canonical database names from `../17-data-architecture/database-schema.md` still apply to physical tables and columns.

## 4. Documentation Map

| Document | Covers |
|---|---|
| [`security/README.md`](README.md) | This overview, invariants, decision index, DoD |
| [`authentication-architecture.md`](authentication-architecture.md) | Identity types, ports, pipeline, middleware boundaries |
| [`api-key-management.md`](api-key-management.md) | Key format, generation, HMAC hashing, lifecycle, DDL |
| [`admin-authentication-oidc.md`](admin-authentication-oidc.md) | OIDC flow, PKCE, JWT validation, IdP port |
| [`session-management.md`](session-management.md) | Secure server-managed sessions and revocation |
| [`authorization-architecture.md`](authorization-architecture.md) | Authorization service, resource policies, failure codes |
| [`rbac-model.md`](rbac-model.md) | Roles, permission catalog, membership roles, DDL |
| [`tenant-isolation.md`](tenant-isolation.md) | IDOR prevention, scoped queries, PostgreSQL RLS |
| [`provider-credential-security.md`](provider-credential-security.md) | Envelope encryption, KMS, credential permissions |
| [`security-audit.md`](security-audit.md) | Audit events, redaction, outbox, durability |
| [`security-testing.md`](security-testing.md) | Unit, integration, and automated security test matrix |
| [`production-security.md`](production-security.md) | Secrets, network boundaries, fail-closed operations |
| [`../implementation/authentication-authorization-roadmap.md`](../implementation/authentication-authorization-roadmap.md) | 16 implementation milestones and Step 30 handoff |

## 5. Security Boundaries

| Boundary | Entry point | Credential | Authorization model |
|---|---|---|---|
| Control plane | `admin-web`, `/admin/v1` | OIDC + session | RBAC + resource policy |
| Data plane | `/v1` | Project API key | Runtime capability + project policy |
| Internal services | Internal APIs | Workload identity | Explicit service permissions |

Critical rules:

1. Runtime API keys must never grant administrative access.
2. Admin sessions must never be accepted as inference credentials.
3. A project API key must never access another project.
4. A user must never access an organization without an active membership.
5. Provider credentials must never be returned as plaintext through the Admin API.

## 6. Architecture Invariants

1. Authentication establishes identity; authorization evaluates that identity against current policy.
2. The domain depends on neither Axum, SQLx, Redis, OAuth SDKs, JWT libraries, nor HTTP request types.
3. The application layer defines authentication and authorization ports; infrastructure implements them.
4. HTTP middleware extracts credentials and inserts a trusted principal; it does not implement business authorization.
5. Every application use case performs its own authorization check.
6. Resource organization ownership is resolved from trusted persistence, never from a client-supplied organization ID.
7. Inactive or suspended memberships grant no access.
8. Raw API keys, provider secrets, session cookies, JWTs, and authorization headers are never logged.
9. Security-dependent failures fail closed.
10. Every newly introduced `/admin/v1` route is explicitly authenticated and authorized.

## 7. Governance Decision Index

The Step 29 ADRs live in [`../design/decisions/`](../design/decisions/). Four requested ADR records cover the ten governance decisions from the design brief; each record names the decisions it contains.

| ADR record | Governance decisions | Record |
|---|---|---|
| ADR-029-01 | ADR-029-01 security boundaries | [`security-boundaries`](../design/decisions/ADR-029-01-security-boundaries.md) |
| ADR-029-02 | ADR-029-02 OIDC authentication, ADR-029-03 server-managed sessions | [`oidc-authentication`](../design/decisions/ADR-029-02-oidc-authentication.md) |
| ADR-029-03 | ADR-029-04 API key hashing, ADR-029-07 Redis caching, ADR-029-08 transactional outbox | [`api-key-security`](../design/decisions/ADR-029-03-api-key-security.md) |
| ADR-029-04 | ADR-029-05 RBAC, ADR-029-06 PostgreSQL source of truth, ADR-029-09 application-level authorization, ADR-029-10 default deny | [`rbac-authorization`](../design/decisions/ADR-029-04-rbac-authorization.md) |

Status: all four records are `Proposed` until the corresponding implementation milestones are accepted.

## 8. Open Decisions

These are implementation choices, not established requirements:

1. Identity Provider: Keycloak, Microsoft Entra ID, Auth0, or another OIDC provider.
2. Session storage: PostgreSQL or Redis.
3. Whether organization owners can create custom roles.
4. Whether project-level role assignments are required in addition to organization roles.
5. Required API key revocation propagation SLA.
6. Whether PostgreSQL RLS is enabled for all tenant-owned tables or selected sensitive tables.

Each open decision must be closed with a new or updated ADR before implementation of the affected milestone.

## 9. Definition of Done

Design readiness:

- [x] Control plane and data plane authentication are separated.
- [x] API key lifecycle is defined.
- [x] API keys are never persisted in plaintext.
- [x] OIDC authentication flow is documented.
- [x] Admin session lifecycle is defined.
- [x] Organization membership is modeled.
- [x] RBAC permission catalog is established.
- [x] Resource-level authorization is defined.
- [x] Tenant isolation strategy is documented.
- [x] Provider credential protection is designed.
- [x] Axum middleware delegates to application services.
- [x] Permission caching and revocation are addressed.
- [x] Audit events are defined.
- [x] Security test matrix is established.
- [x] Production deployment requirements are documented.
- [x] Four Step 29 ADR records cover ten governance decisions.
- [x] Identity domain code is implemented and tested in Step 30.
- [ ] PostgreSQL migrations and repositories implement the design.
- [ ] Axum middleware and OIDC integration are verified end to end.

## 10. Related Documents

- `../11-security/README.md`
- `../11-security/authentication-architecture.md`
- `../11-security/authorization-and-rbac.md`
- `../11-security/foundations/authorization-and-tenant-isolation.md`
- `../08-admin-control-plane/rbac-and-permissions.md`
- `../08-admin-control-plane/authentication-and-sessions.md`
- `../17-data-architecture/database-schema.md`
- `../15-testing/authentication-and-rbac-testing.md`
- `../15-testing/multi-tenant-isolation-testing.md`
- `../18-operations/runbook.md`
