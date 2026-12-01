# Deployment Architecture

## 1. Purpose

Define how the admin control plane is deployed independently from the inference data plane while sharing durable infrastructure.

## 2. Deployment Topology

```mermaid
flowchart LR
    Browser[Admin browser] --> Proxy[Load balancer / reverse proxy]
    Proxy --> Web[React Admin Web]
    Proxy --> BFF[Admin BFF]
    BFF --> API[Rust Admin API]
    API --> IdP[OIDC identity provider]

    subgraph ControlPlane[Control plane]
        API
        BFF
        Web
    end

    subgraph DataPlane[Data plane]
        Gateway[Rust gateway instances]
        Providers[LLM providers]
    end

    Clients[Client applications] --> Gateway
    Gateway --> Providers

    API --> PG[(PostgreSQL)]
    Gateway --> PG
    API --> Redis[(Redis)]
    Gateway --> Redis
    API --> Secrets[(Secrets manager)]
    API --> Bus[Event bus / outbox]
    Bus --> Gateway
```

## 3. Deployment Principles

1. Deploy the admin application independently of inference instances.
2. Keep public and administrative network access separate.
3. Use private networking for database and secrets-manager access.
4. Use TLS between services.
5. Apply database migrations through a controlled deployment process.
6. Use health checks and readiness probes.
7. Monitor configuration publication failures.
8. Support independent scaling of control-plane services.
9. Keep administrative access behind appropriate network and identity controls.

The admin application must remain available for management without becoming a runtime dependency of inference processing.

## 4. Network Boundaries

| Boundary | Rule |
|---|---|
| Browser to admin web | TLS through reverse proxy |
| Browser to BFF | Secure cookie, CSRF protection |
| BFF to Admin API | Private network, server-held token |
| Admin API to PostgreSQL | Private network |
| Admin API to secrets manager | Private network, least privilege |
| Gateway to providers | Egress policy and TLS |
| Public clients to gateway | Client API key authentication only |
| Public clients to admin | Denied by network and identity policy |

## 5. Scaling

| Component | Scaling rule |
|---|---|
| React admin web | Static hosting behind CDN or proxy |
| BFF | Scale with session backend capacity |
| Admin API | Scale independently from gateway |
| Gateway instances | Scale with inference load |
| PostgreSQL | Primary for writes; replicas for analytics reads where safe |
| Redis | Cluster or managed service with persistence for non-notification state |
| Publisher | Scale with outbox backlog |

## 6. Migrations

1. Migrations are versioned and applied through controlled deployment.
2. Schema changes remain compatible with the previous application version during rollout.
3. Destructive changes require a separate release.
4. Seed configuration for platform defaults uses explicit, reviewable migrations.
5. Secrets are never inserted through migrations.

## 7. Health and Readiness

| Probe | Purpose |
|---|---|
| Liveness | Restart unhealthy admin process |
| Readiness | Serve traffic only when dependencies are available |
| Migration status | Block rollout if schema version is incompatible |
| Outbox status | Detect publication backlog |

## 8. Failure Isolation

| Failure | Required behavior |
|---|---|
| Admin web unavailable | Inference continues |
| Admin API unavailable | Inference continues with last applied config |
| BFF unavailable | New admin sessions fail; inference continues |
| Publisher unavailable | Config versions persist; alerts fire |
| Secrets manager unavailable | New credential writes fail; cached resolution follows existing provider policy |
| Redis unavailable | Notifications degrade; version fetch recovery remains |

## 9. Open Deployment Questions

| Question | Current status |
|---|---|
| Local Docker Compose versus Kubernetes | Open (`OQ-009`) |
| Event broker choice | Open |
| Multi-region active-active topology | Open |
| Admin web hosting platform | Open |
| Analytics database choice | PostgreSQL initially; ClickHouse later if justified |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-01 | Separate control plane and data plane | Proposed |
| ADR-019-07 | PostgreSQL transactional configuration storage | Proposed |
| ADR-019-10 | Transactional Outbox | Proposed |

## 11. Related Documents

- `admin-architecture.md`
- `configuration-publication.md`
- `health-and-monitoring.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
