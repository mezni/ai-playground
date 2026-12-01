# Routing Management

## 1. Purpose

Define administrative management of routing rules, model aliases, conditions, priorities, fallback behavior, activation, and configuration versioning.

## 2. Naming

| Name | Layer | Meaning |
|---|---|---|
| `RoutingRule` | Admin HTTP DTO | Administrator-facing resource exposed at `/admin/v1/routing-rules` |
| `RoutingPolicy` | Domain aggregate | Canonical aggregate in `docs/03-domain-modeling/routing-domain-model.md` |
| `ModelAlias` | Domain and HTTP | Public logical model name |

The management API maps `RoutingRule` DTOs to `RoutingPolicy` commands. It does not introduce a second routing domain model.

## 3. Configuration Shape

```yaml
alias: fast-chat
strategy: priority
candidates:
  - provider: openai
    model: model-a
    priority: 1
  - provider: anthropic
    model: model-b
    priority: 2
fallback:
  enabled: true
```

## 4. Administrative Capabilities

1. Model alias creation.
2. Provider and model selection.
3. Priority configuration.
4. Fallback configuration.
5. Routing conditions.
6. Activation and deactivation.
7. Configuration versioning.

## 5. Validation Rules

1. Every candidate references an active provider and active model.
2. The same provider/model pair cannot appear twice in one rule.
3. Priorities are unique and positive.
4. Fallback candidates must satisfy the required capabilities of the alias.
5. Conditions use a limited expression grammar defined by the domain.
6. Inactive rules cannot be published.
7. Activation creates a new configuration version.

## 6. API Mapping

| Operation | Endpoint |
|---|---|
| List rules | `GET /admin/v1/routing-rules` |
| Create rule | `POST /admin/v1/routing-rules` |
| Update rule | `PATCH /admin/v1/routing-rules/{id}` |
| Activate rule | `POST /admin/v1/routing-rules/{id}/activate` |
| Deactivate rule | `POST /admin/v1/routing-rules/{id}/deactivate` |
| List aliases | `GET /admin/v1/model-aliases` |
| Create alias | `POST /admin/v1/model-aliases` |
| Update alias | `PATCH /admin/v1/model-aliases/{id}` |

## 7. Publication Boundary

The admin API must not directly mutate the in-memory routing state of every inference instance.

1. Admin API validates the change.
2. Application service persists the aggregate and new version.
3. Outbox event is committed in the same database transaction.
4. Publisher notifies gateway instances.
5. Instances fetch, validate, and apply the version.
6. Instances report applied version.

See `configuration-publication.md`.

## 8. Runtime Semantics

1. Published changes do not affect in-flight inference decisions.
2. Stale configuration versions are rejected by data-plane consumers.
3. Failure to reach the publisher leaves the database version authoritative and alerts operators.
4. Rollback creates a new version rather than rewriting history.
5. Routing decisions and provider attempts keep their canonical event ownership from `docs/03-domain-modeling/integration-events.md`.

## 9. Scope Rules

| Scope | Behavior |
|---|---|
| Platform alias | Available to all tenants unless overridden |
| Tenant alias | Available only to owning tenant |
| Tenant override | Replaces platform default for that tenant |

Alias scope is explicit in the DTO and persisted with the aggregate.

## 10. Audit Events

| Action | Resource type |
|---|---|
| `routing_rule.created` | `routing_rule` |
| `routing_rule.updated` | `routing_rule` |
| `routing_rule.activated` | `routing_rule` |
| `routing_rule.deactivated` | `routing_rule` |
| `routing_rule.published` | `routing_rule` |
| `routing_rule.rolled_back` | `routing_rule` |
| `model_alias.created` | `model_alias` |
| `model_alias.updated` | `model_alias` |

Audit metadata includes configuration version only.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Candidate, priority, and condition invariants |
| Contract | Rule DTO maps to canonical policy commands |
| Integration | Activation writes version and outbox atomically |
| Publication | Missed notification recovers by fetching latest version |
| Security | Tenant cannot update platform or foreign tenant rules |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-09 | Versioned configuration | Proposed |
| ADR-019-10 | Transactional Outbox | Proposed |
| DEC-012-13 | Route catalog changes through outbox | Proposed |

## 13. Related Documents

- `docs/03-domain-modeling/routing-domain-model.md`
- `docs/03-domain-modeling/event-delivery-and-outbox.md`
- `configuration-publication.md`
- `provider-and-model-management.md`
