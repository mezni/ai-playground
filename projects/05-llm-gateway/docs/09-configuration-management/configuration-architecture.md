# Configuration Architecture

## 1. Purpose

Define the configuration management subsystem that publishes validated runtime configuration from the control plane to all gateway instances.

## 2. Problem and Required Solutions

| Problem | Required solution |
|---|---|
| Instances have different configurations | Configuration synchronization |
| Invalid configuration is published | Validation before publication |
| Update partially succeeds | Atomic configuration application |
| Instance misses an update | Version reconciliation |
| New configuration causes failures | Rollback |
| Multiple administrators edit simultaneously | Optimistic concurrency |
| Gateway restarts | Load latest valid snapshot |
| Configuration changes during requests | Immutable runtime snapshots |

## 3. Subsystem Boundary

```text
Admin Web Application
        |
        v
Admin Management API
        |
        v
Configuration Management
  Validate · Version · Publish · Rollback
        |
        v
PostgreSQL
  Revisions · Snapshots · Outbox
        |
        v
Configuration Event Publisher
        |
        v
Redis Pub/Sub or Message Broker
        |
        +--> Gateway 1 Config Manager
        +--> Gateway 2 Config Manager
        +--> Gateway 3 Config Manager
```

## 4. Responsibilities

| Component | Responsibility |
|---|---|
| Admin API | Accept configuration changes |
| Configuration Domain | Enforce configuration rules |
| Configuration Application Service | Coordinate updates |
| PostgreSQL | Persist configuration and revisions |
| Outbox | Guarantee durable publication intent |
| Event Publisher | Distribute change notifications |
| Gateway Config Manager | Receive and apply updates |
| Runtime Snapshot | Provide active configuration to inference |

PostgreSQL is the authoritative configuration store. Redis or a message broker carries notifications only.

## 5. Static versus Dynamic Configuration

```text
Configuration
├── Static Configuration
│   ├── Server
│   ├── Database
│   ├── Redis
│   └── Infrastructure
└── Dynamic Configuration
    ├── Providers
    ├── Models
    ├── Model Aliases
    ├── Routing Rules
    ├── Fallback Policies
    ├── Rate Limits
    ├── Quotas
    └── Budgets
```

| Type | Loaded | Examples | Change mechanism |
|---|---|---|---|
| Static | Process start | Listener address, database settings, Redis connection, TLS settings | Restart or controlled infrastructure reload |
| Dynamic | Runtime | Providers, models, aliases, routing, limits, budgets | Versioned publication and atomic snapshot swap |

## 6. Secret Boundary

Do not store secret values in ordinary configuration snapshots.

1. Snapshots store `SecretReference` values and versions.
2. Provider adapters resolve secrets through `SecretStore`.
3. Runtime validation checks reference availability without exposing values.
4. Secrets never appear in snapshots, outbox events, logs, or error messages.

## 7. Consistency Model

| Area | Model |
|---|---|
| Configuration persistence | Strong consistency in PostgreSQL transaction |
| Notification delivery | At-least-once |
| Instance application | Atomic within one instance |
| Distribution across instances | Eventually consistent |
| Startup | Load latest valid published snapshot |
| Corrections | New immutable version |

## 8. DDD Boundaries

| Layer | Owns |
|---|---|
| Configuration domain | Lifecycle, version invariants, validation rules, publication eligibility, rollback rules |
| Application layer | Creation, validation, publication, rollback, synchronization queries |
| Infrastructure layer | PostgreSQL repositories, outbox, broker integration, snapshot loading |
| Inference domain | Consumes validated runtime configuration |
| Admin HTTP layer | DTOs, permissions, endpoints |

The inference domain must not depend on admin HTTP handlers or the admin frontend.

## 9. Configuration Change Example

Administrator changes `fast-chat`:

```yaml
alias: fast-chat
primary:
  provider: anthropic
  model: model-c
fallback:
  provider: openai
  model: model-a
```

All instances converge on the new version through notification plus reconciliation. They do not switch at the same instant.

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-01 | Centralized configuration management | Proposed |
| ADR-020-04 | Transactional Outbox | Proposed |
| ADR-020-07 | Eventual consistency across instances | Proposed |

## 11. Related Documents

- `README.md`
- `configuration-domain-model.md`
- `configuration-snapshots.md`
- `configuration-publication.md`
- `configuration-consistency.md`
- `docs/08-admin-control-plane/admin-architecture.md`
