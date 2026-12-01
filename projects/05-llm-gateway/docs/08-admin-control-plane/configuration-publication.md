# Configuration Publication

## 1. Purpose

Define how control-plane configuration changes become active in inference instances without direct mutation of data-plane memory. The authoritative detailed design is in `docs/09-configuration-management/README.md`.

## 2. Architecture

```text
Admin Web Application
        |
        v
Admin Management API
        |
        v
Application Service + Domain Validation
        |
        v
PostgreSQL: configuration + version
        |
        v
Configuration Publisher / Outbox
        |
        v
Redis Pub/Sub or Event Bus
        |
        v
Inference Gateway Instances
```

PostgreSQL configuration versions are the source of truth. Redis Pub/Sub or an event bus is a notification mechanism only.

## 3. Lifecycle

1. Administrator changes a routing rule, model state, limit, or other configuration.
2. Admin API validates the requested change.
3. Application service saves the new configuration in a database transaction.
4. A configuration version is created.
5. An outbox event is committed in the same transaction.
6. Publisher emits the event.
7. Gateway instances receive the notification.
8. Each instance fetches, validates, and applies the configuration.
9. Each instance reports its applied configuration version.

## 4. Source of Truth Rules

1. A configuration change is not active until a version is committed.
2. A missed notification is recovered by fetching the latest committed version.
3. A consumer never applies an event payload blindly when a version fetch is available.
4. Stale versions are rejected.
5. Invalid versions are rejected and reported.
6. Partial application is not visible to inference requests.

## 5. Version Fields

| Field | Purpose |
|---|---|
| `configuration_version` | Monotonic version for a scope |
| `scope` | Platform, organization, or tenant |
| `resource_type` | Provider, model, alias, routing, policy |
| `resource_id` | Changed aggregate |
| `status` | `pending`, `published`, `applied`, `failed` |
| `created_at` | Version creation time |
| `published_at` | Publication time |

## 6. Instance State

Each gateway instance reports:

| Field | Meaning |
|---|---|
| `instance_id` | Gateway instance identity |
| `applied_version` | Last successfully applied version |
| `last_error` | Last application failure category |
| `last_seen_at` | Freshness of the report |

Applied-version drift is visible in `GET /admin/v1/health`.

## 7. Failure Handling

| Failure | Behavior |
|---|---|
| Outbox publish failure | Retry with backoff; alert on backlog |
| Instance unreachable | Instance fetches latest version when it returns |
| Invalid configuration | Reject and keep previous version active |
| Stale event | Ignore after version comparison |
| Partial apply | Do not switch active version until validation succeeds |

## 8. Rollback

1. Rollback selects a previous valid configuration version.
2. Rollback creates a new version; it does not rewrite history.
3. Rollback requires `routing:publish` or the relevant publish permission.
4. Rollback produces `configuration.rolled_back` audit event.
5. Instances apply the rollback like any other version.

## 9. Audit Events

| Action | Metadata |
|---|---|
| `configuration.version_created` | Version, scope, resource |
| `configuration.published` | Version |
| `configuration.apply_failed` | Version, failure category |
| `configuration.rolled_back` | Target version, new version |

## 10. API Mapping

Publication and rollback are exposed through domain action endpoints such as:

| Operation | Example endpoint |
|---|---|
| Publish routing rule | `POST /admin/v1/routing-rules/{id}/publish` |
| Roll back routing rule | `POST /admin/v1/routing-rules/{id}/rollback` |

The canonical pattern is an action endpoint that creates a new configuration version.

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-09 | Versioned configuration | Proposed |
| ADR-019-10 | Transactional Outbox | Proposed |
| DEC-012-13 | Route catalog changes through outbox | Proposed |
| DEC-012-14 | Reject stale event versions | Proposed |

## 12. Related Documents

- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `docs/03-domain-modeling/aggregate-invariants.md`
- `routing-management.md`
- `health-and-monitoring.md`
- `deployment-architecture.md`
- `docs/09-configuration-management/configuration-publication.md`
- `docs/09-configuration-management/configuration-synchronization.md`
