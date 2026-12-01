# Entity Relationship Diagram

## 1. Purpose

Define the logical entity relationship model for `llm-gateway` persistence.

PostgreSQL is the durable source of truth. Redis is operational and ephemeral only. This document describes logical tables and relationships; migration details live in `docs/16-infrastructure/database-migrations-and-testing.md`.

## 2. Schema Ownership

| Schema | Tables | Primary owner |
|---|---|---|
| `identity` | `organizations`, `tenants`, `users`, `applications` | Identity and Tenancy |
| `security` | `api_keys`, `provider_credentials` | Security |
| `provider` | `providers`, `provider_models`, `model_aliases` | Provider Catalog |
| `routing` | `routing_policies`, `routing_targets` | Routing |
| `governance` | `tenant_model_permissions`, `rate_limit_policies`, `quota_policies` | Governance |
| `billing` | `budgets`, `usage_records`, `usage_costs`, `pricing_versions` | Usage and Billing |
| `configuration` | `configurations`, `configuration_versions`, `configuration_publications` | Configuration |
| `audit` | `audit_events` | Audit |
| `integration` | `outbox_events`, `inbox_events` | Event Delivery |
| `operations` | `logical_requests`, `provider_attempts`, `idempotency_records` | Inference Operations |

## 3. Entity Name Map

Mermaid entity names use schema prefixes with underscores for parser readability.

| Mermaid entity | Qualified table | Grain |
|---|---|---|
| `identity_organizations` | `identity.organizations` | One organization |
| `identity_tenants` | `identity.tenants` | One tenant within an organization |
| `identity_users` | `identity.users` | One administrative user |
| `identity_applications` | `identity.applications` | One client application |
| `security_api_keys` | `security.api_keys` | One issued gateway API key |
| `security_provider_credentials` | `security.provider_credentials` | One provider credential reference |
| `provider_providers` | `provider.providers` | One provider definition |
| `provider_provider_models` | `provider.provider_models` | One provider model |
| `provider_model_aliases` | `provider.model_aliases` | One alias resolution rule |
| `routing_routing_policies` | `routing.routing_policies` | One routing policy |
| `routing_routing_targets` | `routing.routing_targets` | One ordered routing target |
| `governance_tenant_model_permissions` | `governance.tenant_model_permissions` | One tenant and model grant |
| `governance_rate_limit_policies` | `governance.rate_limit_policies` | One rate-limit rule |
| `governance_quota_policies` | `governance.quota_policies` | One quota rule |
| `billing_budgets` | `billing.budgets` | One budget rule |
| `billing_pricing_versions` | `billing.pricing_versions` | One immutable pricing version |
| `billing_usage_records` | `billing.usage_records` | One durable usage record |
| `billing_usage_costs` | `billing.usage_costs` | One calculated cost breakdown |
| `configuration_configurations` | `configuration.configurations` | One configuration scope |
| `configuration_configuration_versions` | `configuration.configuration_versions` | One immutable revision |
| `configuration_configuration_publications` | `configuration.configuration_publications` | One publication attempt |
| `audit_audit_events` | `audit.audit_events` | One append-only audit event |
| `integration_outbox_events` | `integration.outbox_events` | One durable business event |
| `integration_inbox_events` | `integration.inbox_events` | One consumer delivery record |
| `operations_idempotency_records` | `operations.idempotency_records` | One scoped idempotency claim |
| `operations_logical_requests` | `operations.logical_requests` | One `LogicalRequest` |
| `operations_provider_attempts` | `operations.provider_attempts` | One provider attempt |

## 4. Diagram

```mermaid
erDiagram
    identity_organizations {
        uuid id PK
        varchar name
        timestamptz created_at
    }
    identity_tenants {
        uuid id PK
        uuid organization_id FK
        varchar slug
        timestamptz created_at
    }
    identity_users {
        uuid id PK
        uuid tenant_id FK
        varchar email
        varchar status
    }
    identity_applications {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar status
    }
    security_api_keys {
        uuid id PK
        uuid tenant_id FK
        uuid application_id FK
        varchar key_prefix
        varchar verifier
        varchar status
    }
    security_provider_credentials {
        uuid id PK
        uuid provider_id FK
        uuid tenant_id FK
        varchar secret_ref
        varchar status
    }
    provider_providers {
        uuid id PK
        varchar code
        varchar status
    }
    provider_provider_models {
        uuid id PK
        uuid provider_id FK
        varchar provider_model_id
        varchar status
    }
    provider_model_aliases {
        uuid id PK
        uuid provider_model_id FK
        uuid tenant_id FK
        varchar alias_name
    }
    routing_routing_policies {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar status
    }
    routing_routing_targets {
        uuid id PK
        uuid routing_policy_id FK
        uuid provider_model_id FK
        integer priority
    }
    governance_tenant_model_permissions {
        uuid tenant_id PK
        uuid provider_model_id PK
        varchar effect
        timestamptz updated_at
    }
    governance_rate_limit_policies {
        uuid id PK
        uuid tenant_id FK
        uuid application_id FK
        varchar scope
        integer limit_value
    }
    governance_quota_policies {
        uuid id PK
        uuid tenant_id FK
        varchar period
        bigint token_limit
    }
    billing_budgets {
        uuid id PK
        uuid tenant_id FK
        numeric amount_limit
        varchar currency
        varchar status
    }
    billing_pricing_versions {
        uuid id PK
        uuid provider_model_id FK
        integer version_number
        numeric input_price_per_1k
        numeric output_price_per_1k
        numeric cached_input_price_per_1k
    }
    billing_usage_records {
        uuid id PK
        uuid tenant_id FK
        uuid provider_model_id FK
        uuid logical_request_id FK
        bigint input_tokens
        bigint output_tokens
        bigint cached_input_tokens
        timestamptz recorded_at
    }
    billing_usage_costs {
        uuid id PK
        uuid usage_record_id FK
        uuid pricing_version_id FK
        numeric input_cost
        numeric output_cost
        numeric cached_input_cost
        numeric total_cost
    }
    configuration_configurations {
        uuid id PK
        varchar scope_type
        uuid scope_id
        varchar name
        bigint active_version
    }
    configuration_configuration_versions {
        uuid id PK
        uuid configuration_id FK
        integer version_number
        jsonb snapshot
        varchar checksum
    }
    configuration_configuration_publications {
        uuid id PK
        uuid configuration_version_id FK
        varchar status
        timestamptz started_at
    }
    audit_audit_events {
        uuid id PK
        uuid tenant_id FK
        uuid actor_id
        varchar event_type
        timestamptz occurred_at
    }
    integration_outbox_events {
        uuid id PK
        uuid tenant_id FK
        varchar event_type
        varchar status
        timestamptz created_at
    }
    integration_inbox_events {
        uuid id PK
        uuid outbox_event_id FK
        varchar consumer_id
        varchar status
        timestamptz received_at
    }
    operations_idempotency_records {
        uuid id PK
        uuid tenant_id FK
        varchar operation
        varchar idempotency_key
        timestamptz expires_at
    }
    operations_logical_requests {
        uuid id PK
        uuid tenant_id FK
        uuid application_id FK
        uuid model_alias_id FK
        varchar status
        timestamptz created_at
    }
    operations_provider_attempts {
        uuid id PK
        uuid logical_request_id FK
        uuid provider_model_id FK
        uuid credential_id FK
        integer attempt_number
        varchar status
    }

    identity_organizations ||..o{ identity_tenants : owns
    identity_tenants ||..o{ identity_users : includes
    identity_tenants ||..o{ identity_applications : registers
    identity_tenants ||..o{ security_api_keys : issues
    identity_applications |o..o{ security_api_keys : may_own
    provider_providers ||..o{ security_provider_credentials : secured_by
    identity_tenants |o..o{ security_provider_credentials : may_supply
    provider_providers ||..o{ provider_provider_models : exposes
    identity_tenants |o..o{ provider_model_aliases : defines
    provider_provider_models ||..o{ provider_model_aliases : resolves_to
    identity_tenants ||..o{ routing_routing_policies : owns
    routing_routing_policies ||..|{ routing_routing_targets : contains
    routing_routing_targets }o..|| provider_provider_models : targets
    identity_tenants ||..o{ governance_tenant_model_permissions : grants
    provider_provider_models ||..o{ governance_tenant_model_permissions : governed_by
    identity_tenants ||..o{ governance_rate_limit_policies : configures
    identity_applications |o..o{ governance_rate_limit_policies : scopes
    identity_tenants ||..o{ governance_quota_policies : configures
    identity_tenants ||..o{ billing_budgets : funds
    provider_provider_models ||..o{ billing_pricing_versions : priced_by
    identity_tenants ||..o{ billing_usage_records : consumes
    provider_provider_models ||..o{ billing_usage_records : bills
    operations_logical_requests ||..o| billing_usage_records : produces
    billing_usage_records ||..o{ billing_usage_costs : priced_as
    billing_pricing_versions ||..o{ billing_usage_costs : applied_in
    identity_tenants |o..o{ configuration_configurations : scopes
    configuration_configurations ||..o{ configuration_configuration_versions : revisions
    configuration_configuration_versions ||..o{ configuration_configuration_publications : publishes
    configuration_configuration_publications |o..o{ integration_outbox_events : emits
    operations_logical_requests |o..o{ integration_outbox_events : emits
    identity_tenants |o..o{ audit_audit_events : attributes
    identity_users |o..o{ audit_audit_events : actor
    security_api_keys |o..o{ audit_audit_events : actor
    integration_outbox_events ||..o{ integration_inbox_events : delivered_as
    operations_idempotency_records |o..o| operations_logical_requests : resolves_to
    identity_tenants ||..o{ operations_logical_requests : submits
    identity_applications |o..o{ operations_logical_requests : submits
    provider_model_aliases |o..o{ operations_logical_requests : selects
    routing_routing_policies |o..o{ operations_logical_requests : selected_by
    operations_logical_requests ||..o{ operations_provider_attempts : attempts
    provider_provider_models ||..o{ operations_provider_attempts : targets
    security_provider_credentials |o..o{ operations_provider_attempts : authenticates
```

## 5. Readability Notes

1. Crow's foot markers read as `||` exactly one, `o|` zero or one, `o{` zero or more, and `|{` one or more.
2. Dotted connectors are logical references. Enforcing foreign keys are decided per table and partition candidate.
3. Only key columns are shown. Prompts, completions, raw provider responses, and credential values are intentionally absent.
4. Nullable tenant links model platform-scoped rows such as shared provider definitions and shared model aliases.
5. `key_prefix` is public metadata. A `gw_live_` prefix identifies credential type and environment; it is not a secret.
6. Polymorphic `scope_type` and `scope_id` on configurations are resolved by the configuration service, not by a single foreign key.
7. One `operations.logical_requests` row is the persisted form of `LogicalRequest`; retries and fallbacks are `operations.provider_attempts` rows.

## 6. Ownership Notes

| Table group | Owner | Durable rule |
|---|---|---|
| `identity.organizations`, `identity.tenants` | Identity and Tenancy | Tenant identity propagates to every tenant-owned row |
| `security.api_keys` | Security | Stores `key_prefix` and an HMAC-SHA-256 `verifier`; never stores the raw key |
| `security.provider_credentials` | Security | Stores `security.provider_credentials.secret_ref` only; the secret manager owns the value |
| `provider.providers`, `provider.provider_models` | Provider Catalog | Provider-facing identifiers are stable; status changes are audited |
| `provider.model_aliases`, `routing.*` | Catalog and Routing | Tenant-scoped resolution uses caller context, not request-supplied tenant data |
| `governance.*` | Governance | Policy rows are versioned or replaced through reviewed administrative flows |
| `billing.pricing_versions` | Usage and Billing | Pricing versions are immutable and pinned by requests; historical costs are never rewritten |
| `billing.usage_records`, `billing.usage_costs` | Usage and Billing | Usage records are durable; costs use `NUMERIC` with tokens divided by 1000 |
| `configuration.*` | Configuration | Publication commits version, publication, and outbox rows atomically |
| `audit.audit_events` | Audit | Append-only security record; not a substitute for the outbox |
| `integration.outbox_events`, `integration.inbox_events` | Event Delivery | Outbox is committed with business state; inbox enforces consumer dedupe |
| `operations.idempotency_records` | Inference Operations | PostgreSQL claim is authoritative; Redis caches are expendable |
| `operations.logical_requests`, `operations.provider_attempts` | Inference Operations | Attempt history remains linked to the logical request through retries and fallbacks |

## 7. Related Documents

- [Persistence Strategy](../06-architecture/persistence-strategy.md)
- [Configuration Schema](../09-configuration-management/configuration-schema.md)
- [Token and Cost Tracking](../10-observability/token-and-cost-tracking.md)
- [API Key Management](../11-security/foundations/api-key-management.md)
- [Indexing and Partitioning](./indexing-and-partitioning.md)
- [Consistency and Transactions](./consistency-and-transactions.md)
