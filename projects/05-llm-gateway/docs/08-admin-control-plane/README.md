# Admin Web Application and Management API Architecture

## 1. Purpose

This directory defines the administrative control plane for `llm-gateway`: the React admin web application, Rust management API, tenant administration model, and the publication path that delivers validated configuration to the inference data plane.

The gateway has two distinct interfaces:

| Interface | Audience | Responsibility |
|---|---|---|
| Public Inference API | Applications and AI agents | Processes `/v1/chat/completions` and `/v1/embeddings` requests |
| Admin Management API | Platform and tenant administrators | Configures, monitors, and manages the gateway through `/admin/v1` |

The central decision is to separate the data plane from the control plane. The inference API must never depend on the admin web application being available.

## 2. Documentation Map

| Document | Covers |
|---|---|
| `admin-architecture.md` | Control/data plane boundary, stack, modules, ownership |
| `admin-frontend-architecture.md` | React feature structure, navigation, BFF client contract |
| `management-api-specification.md` | `/admin/v1` endpoint conventions and full endpoint inventory |
| `organization-and-tenant-management.md` | Organization, Tenant, and User ownership boundaries |
| `provider-and-model-management.md` | Providers, model catalog, aliases, health, connection tests |
| `credential-management.md` | Provider secret metadata and `SecretStore` integration |
| `routing-management.md` | Routing rules, aliases, conditions, activation, versioning |
| `rbac-and-permissions.md` | Permission catalog, roles, authorization flow |
| `rate-limits-quotas-and-budgets.md` | Distinct administrative controls and their enforcement |
| `usage-and-analytics.md` | Dashboards, usage events, aggregated read models |
| `health-and-monitoring.md` | Gateway health, provider health, telemetry sources |
| `audit-logging.md` | Append-only administrative audit trail |
| `authentication-and-sessions.md` | OIDC, BFF sessions, MFA, logout |
| `configuration-publication.md` | Versioned config, outbox, notification, recovery, rollback |
| `deployment-architecture.md` | Independent control-plane and data-plane deployment |
| `adr/` | Architecture Decision Records for Step 19 |

## 3. Canonical Boundaries

1. `/admin/v1` is the canonical management API base URL. The `/api/admin/v1` form in early drafts is not canonical.
2. The admin API is another inbound adapter into the same domain and application layers as the public API; it is not a separate implementation of gateway business rules.
3. The admin web application is a client of the management API, not a runtime dependency of inference.
4. Control-plane writes produce durable configuration versions and audit events before data-plane consumers apply them.
5. Tenant scoping is enforced in application and persistence layers, never only in the frontend.

## 4. Decision Index

The brief defines twelve governance decision IDs and six requested ADR files. The six requested files are the ADR documents; each records one or more governance decisions. The canonical governance ID is stated in each document. `adr/ADR-019-11-append-only-audit-logs.md` is included to record the remaining governance decision.

| Decision | Title | Recorded in | Status |
|---|---|---|---|
| ADR-019-01 | Separate control plane and data plane | `adr/ADR-019-01-control-plane-data-plane.md` | Proposed |
| ADR-019-02 | React + TypeScript admin frontend | `adr/ADR-019-02-admin-technology-stack.md` | Proposed |
| ADR-019-03 | Rust + Axum management API | `adr/ADR-019-02-admin-technology-stack.md` | Proposed |
| ADR-019-04 | REST management API | `adr/ADR-019-02-admin-technology-stack.md` | Proposed |
| ADR-019-05 | OIDC authentication | `adr/ADR-019-03-oidc-authentication.md` | Proposed |
| ADR-019-06 | Permission-based RBAC | `adr/ADR-019-04-multi-tenant-isolation.md` | Proposed |
| ADR-019-07 | PostgreSQL configuration storage | `adr/ADR-019-06-secrets-management.md` | Proposed |
| ADR-019-08 | External secrets manager | `adr/ADR-019-06-secrets-management.md` | Proposed |
| ADR-019-09 | Versioned configuration | `adr/ADR-019-05-configuration-publication.md` | Proposed |
| ADR-019-10 | Transactional Outbox | `adr/ADR-019-05-configuration-publication.md` | Proposed |
| ADR-019-11 | Append-only audit logs | `adr/ADR-019-11-append-only-audit-logs.md` | Proposed |
| ADR-019-12 | Tenant isolation | `adr/ADR-019-04-multi-tenant-isolation.md` | Proposed |

## 5. Implementation Roadmap

Build the control plane incrementally. Do not implement all modules simultaneously.

| Stage | Implementation | Priority |
|---|---|---|
| 1 | Admin API foundation | Critical |
| 2 | OIDC authentication | Critical |
| 3 | RBAC and permissions | Critical |
| 4 | Organization and tenant management | Critical |
| 5 | Provider management | Critical |
| 6 | Credential management | Critical |
| 7 | Model and alias management | High |
| 8 | Routing management | High |
| 9 | API key lifecycle | High |
| 10 | Rate limits and quotas | High |
| 11 | Budget management | High |
| 12 | Configuration publication | Critical |
| 13 | Audit logging | Critical |
| 14 | Usage analytics | High |
| 15 | Health monitoring | High |
| 16 | Production deployment | Critical |

## 6. Acceptance Criteria

- [x] Control plane and data plane are clearly separated.
- [x] Frontend and backend technology choices are documented.
- [x] Admin API endpoint conventions are established.
- [x] Organization and tenant ownership are defined.
- [x] Provider and model management responsibilities are defined.
- [x] Credential security architecture is documented.
- [x] Routing and alias management are defined.
- [x] RBAC permissions are specified.
- [x] Rate limits, quotas, and budgets are distinguished.
- [x] Analytics architecture is documented.
- [x] Health monitoring requirements are specified.
- [x] Audit logging requirements are defined.
- [x] Authentication and session architecture are documented.
- [x] Configuration publication and rollback are designed.
- [x] Deployment architecture is documented.
- [x] Architecture decisions are recorded.

## 7. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/29-security/README.md`
- `docs/19-identity-and-access/README.md`
- `docs/implementation/authentication-authorization-roadmap.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/18-operations/observability-architecture.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/09-configuration-management/README.md`
- `docs/12-deployment/README.md`
- `docs/12-deployment/service-boundaries.md`
