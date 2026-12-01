# Admin Control Plane Architecture

## 1. Purpose

Define the boundary between the inference data plane and the administrative control plane for `llm-gateway`, including technology choices, module responsibilities, and ownership rules.

## 2. Control Plane and Data Plane

```mermaid
flowchart LR
    Clients[Client applications and agents] --> PublicAPI[Public Inference API /v1]
    Admins[Platform and tenant administrators] --> AdminWeb[React Admin Web]
    AdminWeb --> AdminAPI[Rust Admin API /admin/v1]
    PublicAPI --> Engine[Inference engine]
    AdminAPI --> App[Application services]
    App --> Domain[Domain services]
    App --> Postgres[(PostgreSQL)]
    App --> Outbox[Transactional outbox]
    Outbox --> Bus[Event bus / Redis notifications]
    Bus --> Gateway[Gateway instances]
    Engine --> Providers[LLM providers]
    Engine --> Postgres
    Engine --> Redis[(Redis)]
    App --> Secrets[(Secrets manager)]
```

The public inference API and admin management API are separate inbound interfaces into the same system. The admin application may be unavailable while inference continues using the last validated configuration.

## 3. Architectural Rules

| Public inference API | Admin management API |
|---|---|
| Processes LLM requests | Manages gateway configuration |
| Uses client API keys | Uses administrator sessions |
| Optimized for low latency | Optimized for management operations |
| Applies routing policies | Creates routing policies |
| Tracks usage | Analyzes usage |
| Does not expose secrets | Manages encrypted credential references |

## 4. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React | Admin interface |
| Language | TypeScript | Frontend type safety |
| UI | Tailwind CSS | Styling |
| Components | shadcn/ui | Admin components |
| Charts | Recharts | Analytics dashboards |
| Backend | Rust | Management API |
| HTTP framework | Axum | REST endpoints |
| Async runtime | Tokio | Async execution |
| Validation | Serde + validator | Input validation |
| Database | PostgreSQL | Persistent configuration |
| ORM/query | SQLx | Database access |
| Cache | Redis | Sessions, cache, coordination |
| Authentication | OIDC/OAuth 2.0 | Admin authentication |
| Secrets | Vault or cloud secret manager | Provider credentials |
| API documentation | OpenAPI | API contracts |

## 5. Backend Structure

```text
admin-api/
├── presentation/
│   └── http/
│       ├── routes/
│       ├── handlers/
│       ├── middleware/
│       ├── dto/
│       └── responses/
├── application/
│   ├── organizations/
│   ├── tenants/
│   ├── providers/
│   ├── models/
│   ├── credentials/
│   ├── routing/
│   ├── api_keys/
│   ├── access_control/
│   ├── rate_limits/
│   ├── budgets/
│   ├── analytics/
│   └── audit/
├── domain/
│   ├── organizations/
│   ├── tenants/
│   ├── providers/
│   ├── models/
│   ├── routing/
│   ├── api_keys/
│   ├── policies/
│   └── shared/
└── infrastructure/
    ├── persistence/
    ├── repositories/
    ├── secrets/
    ├── cache/
    ├── events/
    └── identity/
```

Dependency direction:

```text
Presentation -> Application -> Domain
                    ^
                    |
              Infrastructure
```

The domain layer must not depend on Axum, SQLx, Redis, external provider SDKs, OIDC libraries, or secrets-manager clients.

## 6. Administrative Modules

| Module | Main capabilities |
|---|---|
| Dashboard | Requests, tokens, costs, errors |
| Organizations | Organization lifecycle |
| Tenants | Tenant management |
| Providers | OpenAI, Anthropic, Google, and others |
| Models | Model registration and aliases |
| Credentials | Provider secret metadata management |
| Routing | Routing rules and fallbacks |
| API Keys | Creation, rotation, revocation |
| RBAC | Roles and permissions |
| Rate Limits | Request and token limits |
| Quotas | Usage allocation |
| Budgets | Spending limits |
| Analytics | Usage and cost reports |
| Health | Provider and gateway health |
| Audit Logs | Administrative activity |
| Settings | Gateway configuration |

## 7. Administrative Scope Model

The control plane distinguishes three concepts:

| Concept | Definition | Example |
|---|---|---|
| Organization | Customer or business entity | Acme Corporation |
| Tenant | Isolated operational environment owned by an organization | Production, Staging, Development |
| User | Individual accessing the administration platform | Tenant administrator |

```text
Organization: Acme Corporation
├── Tenant: Production
│   ├── API keys
│   ├── Rate limits
│   ├── Budgets
│   └── Routing policies
├── Tenant: Staging
│   ├── API keys
│   ├── Rate limits
│   ├── Budgets
│   └── Routing policies
└── Tenant: Development
    ├── API keys
    ├── Rate limits
    ├── Budgets
    └── Routing policies
```

Recommended ownership:

| Resource | Ownership |
|---|---|
| Organization | Platform |
| Tenant | Organization |
| API key | Tenant |
| Budget | Tenant |
| Rate limit | Tenant |
| Usage | Tenant |
| Routing policy | Tenant or platform |
| Provider configuration | Platform or tenant |
| Provider credentials | Platform or tenant |

A tenant must never access another tenant's configuration, credentials, keys, analytics, or audit data.

## 8. Failure Isolation

1. Inference instances read validated configuration from their local cache and recover from missed notifications by fetching the latest version.
2. Admin API writes commit to PostgreSQL and outbox before notifying data-plane consumers.
3. Admin authentication, frontend hosting, and management handlers are not on the inference request path.
4. Redis Pub/Sub is a notification mechanism only; PostgreSQL configuration versions are the source of truth.
5. Administrative outages must produce control-plane alerts, not inference 5xx responses.

## 9. Reconciliation Notes

- Earlier discovery documents use `Project` as the sub-scope of an Organization. This control plane uses `Tenant` as the canonical administrative scope. Existing `Project` references must be reconciled before implementation.
- Earlier routing documents use `RoutingPolicy`; admin endpoints expose `routing-rules`. The HTTP DTO name is `RoutingRule`, mapped to the domain `RoutingPolicy`.
- Earlier provider error taxonomy and event ownership decisions remain canonical. The unresolved `ProviderAttempt` ownership in `docs/03-domain-modeling/integration-events.md` is not decided here.
- Pricing metadata remains owned by Usage & Billing, not Model Catalog or provider adapters.
- Container orchestration target, event broker choice, and multi-region topology remain deployment discovery questions.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-01 | Separate control plane and data plane | Proposed |
| ADR-019-02 | React + TypeScript admin frontend | Proposed |
| ADR-019-03 | Rust + Axum management API | Proposed |
| ADR-019-04 | REST management API | Proposed |
| DEC-016-15 | Keep administrative APIs separate from inference APIs | Proposed |

## 11. Related Documents

- `README.md`
- `admin-frontend-architecture.md`
- `management-api-specification.md`
- `configuration-publication.md`
- `deployment-architecture.md`
- `docs/02-domain-discovery/context-map.md`
