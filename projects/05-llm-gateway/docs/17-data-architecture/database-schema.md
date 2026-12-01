# Gateway Database Schema

## 1. Purpose

Define the canonical PostgreSQL tables, constraints, and key indexes for `llm-gateway`.

The DDL below is architecture level: it fixes names, keys, ownership columns, and integrity rules. Ordering follows dependencies so each foreign key references an existing table. Migration sequencing remains governed by [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md).

## 2. Conventions and Schema Set

All identifiers are `UUID`. All timestamps are `TIMESTAMPTZ`. Monetary values are `NUMERIC`. A PostgreSQL schema is a namespace, not a security boundary.

| Schema | Purpose |
|---|---|
| `identity` | Organizations, tenants, users, memberships, applications |
| `provider` | Provider and provider-model catalog |
| `security` | API key metadata and external secret references |
| `routing` | Model aliases, routing policies, targets, tenant permissions |
| `governance` | Rate limits, quotas, budgets |
| `operations` | Logical requests, provider attempts, idempotency records |
| `billing` | Pricing versions, usage records, cost records |
| `configuration` | Configurations, immutable versions, publications, instance state |
| `audit` | Audit events and security events |
| `integration` | Outbox and inbox events |

```sql
CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS provider;
CREATE SCHEMA IF NOT EXISTS security;
CREATE SCHEMA IF NOT EXISTS routing;
CREATE SCHEMA IF NOT EXISTS governance;
CREATE SCHEMA IF NOT EXISTS operations;
CREATE SCHEMA IF NOT EXISTS billing;
CREATE SCHEMA IF NOT EXISTS configuration;
CREATE SCHEMA IF NOT EXISTS audit;
CREATE SCHEMA IF NOT EXISTS integration;
```

## 3. Identity Schema

```sql
CREATE TABLE identity.organizations (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_organizations_slug UNIQUE (slug),
    CONSTRAINT chk_organizations_status CHECK (status IN ('active', 'suspended', 'archived'))
);

CREATE TABLE identity.tenants (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES identity.organizations(id),
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_tenants_organization_slug UNIQUE (organization_id, slug),
    CONSTRAINT chk_tenants_status CHECK (status IN ('active', 'suspended', 'archived'))
);

CREATE INDEX idx_tenants_organization ON identity.tenants (organization_id);

CREATE TABLE identity.users (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES identity.organizations(id),
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    email TEXT NOT NULL,
    display_name TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_tenant_email UNIQUE (tenant_id, email),
    CONSTRAINT chk_users_status CHECK (status IN ('active', 'suspended', 'disabled'))
);

CREATE TABLE identity.organization_members (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES identity.organizations(id),
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    user_id UUID NOT NULL REFERENCES identity.users(id),
    role VARCHAR(40) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_organization_members_scope UNIQUE (organization_id, tenant_id, user_id),
    CONSTRAINT chk_organization_members_role CHECK (role IN ('owner', 'admin', 'member', 'viewer'))
);

CREATE TABLE identity.applications (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES identity.organizations(id),
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_applications_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT chk_applications_status CHECK (status IN ('active', 'suspended', 'disabled'))
);

CREATE INDEX idx_users_tenant_status ON identity.users (tenant_id, status);
CREATE INDEX idx_applications_tenant ON identity.applications (tenant_id);
```

## 4. Provider Schema

```sql
CREATE TABLE provider.providers (
    id UUID PRIMARY KEY,
    code VARCHAR(60) NOT NULL,
    display_name TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_providers_code UNIQUE (code),
    CONSTRAINT chk_providers_status CHECK (status IN ('active', 'disabled'))
);

CREATE TABLE provider.provider_models (
    id UUID PRIMARY KEY,
    provider_id UUID NOT NULL REFERENCES provider.providers(id),
    provider_model_id TEXT NOT NULL,
    capabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
    context_window INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_provider_models_provider_model UNIQUE (provider_id, provider_model_id),
    CONSTRAINT chk_provider_models_context CHECK (context_window >= 0),
    CONSTRAINT chk_provider_models_status CHECK (status IN ('active', 'disabled'))
);

CREATE INDEX idx_provider_models_provider ON provider.provider_models (provider_id);
```

Provider rows describe destinations and capabilities. They never contain plaintext provider secrets.

## 5. Security Schema

```sql
CREATE TABLE security.api_keys (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    application_id UUID REFERENCES identity.applications(id),
    name TEXT NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    verifier TEXT NOT NULL,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    expires_at TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_api_keys_verifier UNIQUE (verifier),
    CONSTRAINT chk_api_keys_prefix CHECK (key_prefix ~ '^gw_(live|test)_'),
    CONSTRAINT chk_api_keys_status CHECK (status IN ('active', 'suspended', 'revoked', 'expired'))
);

CREATE INDEX idx_api_keys_tenant_prefix ON security.api_keys (tenant_id, key_prefix);
CREATE INDEX idx_api_keys_expires ON security.api_keys (expires_at) WHERE expires_at IS NOT NULL;

CREATE TABLE security.provider_credentials (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    provider_id UUID NOT NULL REFERENCES provider.providers(id),
    name TEXT NOT NULL,
    secret_ref TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_provider_credentials_secret_ref CHECK (length(secret_ref) > 0),
    CONSTRAINT chk_provider_credentials_status CHECK (status IN ('active', 'disabled', 'rotating'))
);

CREATE INDEX idx_provider_credentials_tenant_provider
    ON security.provider_credentials (tenant_id, provider_id);
```

`security.api_keys` is the canonical API key table. `key_prefix` is the non-secret lookup prefix using `gw_live_` or `gw_test_`. `verifier` is a keyed HMAC-SHA-256 value computed with an HMAC key held outside the database. Raw API keys are never stored, logged, or returned after creation.

`security.provider_credentials.secret_ref` is an external secret-manager reference. Provider secrets are resolved at use time through a secret port and are never stored as plaintext.

## 6. Routing Schema

```sql
CREATE TABLE routing.model_aliases (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    alias TEXT NOT NULL,
    default_provider_model_id UUID REFERENCES provider.provider_models(id),
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_model_aliases_tenant_alias UNIQUE (tenant_id, alias),
    CONSTRAINT chk_model_aliases_status CHECK (status IN ('active', 'disabled'))
);

CREATE UNIQUE INDEX uq_model_aliases_platform_alias
    ON routing.model_aliases (alias) WHERE tenant_id IS NULL;

CREATE TABLE routing.routing_policies (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    strategy VARCHAR(20) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    version BIGINT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_routing_policies_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT chk_routing_policies_strategy CHECK (strategy IN ('priority', 'weighted', 'least_latency'))
);

CREATE UNIQUE INDEX uq_routing_policies_platform_name
    ON routing.routing_policies (name) WHERE tenant_id IS NULL;

CREATE TABLE routing.routing_targets (
    id UUID PRIMARY KEY,
    policy_id UUID NOT NULL REFERENCES routing.routing_policies(id),
    provider_model_id UUID NOT NULL REFERENCES provider.provider_models(id),
    priority INTEGER NOT NULL DEFAULT 100,
    weight INTEGER NOT NULL DEFAULT 100,
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_routing_targets_policy_model UNIQUE (policy_id, provider_model_id),
    CONSTRAINT chk_routing_targets_priority CHECK (priority >= 0),
    CONSTRAINT chk_routing_targets_weight CHECK (weight > 0)
);

CREATE INDEX idx_routing_targets_policy_priority
    ON routing.routing_targets (policy_id, priority);

CREATE TABLE routing.tenant_model_permissions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    model_alias_id UUID NOT NULL REFERENCES routing.model_aliases(id),
    effect VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_tenant_model_permissions UNIQUE (tenant_id, model_alias_id),
    CONSTRAINT chk_tenant_model_permissions_effect CHECK (effect IN ('allow', 'deny'))
);

CREATE INDEX idx_tenant_model_permissions_tenant
    ON routing.tenant_model_permissions (tenant_id);
```

Platform rows use `NULL` tenant with a partial unique index. Tenant overrides require `tenant_id`.

## 7. Governance Schema

```sql
CREATE TABLE governance.rate_limit_policies (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    scope VARCHAR(20) NOT NULL,
    max_requests INTEGER NOT NULL,
    window_seconds INTEGER NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_rate_limit_policies_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT chk_rate_limit_policies_scope CHECK (scope IN ('tenant', 'application', 'api_key', 'model')),
    CONSTRAINT chk_rate_limit_policies_requests CHECK (max_requests > 0),
    CONSTRAINT chk_rate_limit_policies_window CHECK (window_seconds > 0)
);

CREATE UNIQUE INDEX uq_rate_limit_policies_platform_name
    ON governance.rate_limit_policies (name) WHERE tenant_id IS NULL;

CREATE TABLE governance.quota_policies (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    period VARCHAR(10) NOT NULL,
    max_requests BIGINT NOT NULL,
    max_tokens BIGINT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_quota_policies_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT chk_quota_policies_period CHECK (period IN ('day', 'month')),
    CONSTRAINT chk_quota_policies_limits CHECK (max_requests >= 0 AND max_tokens >= 0)
);

CREATE UNIQUE INDEX uq_quota_policies_platform_name
    ON governance.quota_policies (name) WHERE tenant_id IS NULL;

CREATE TABLE governance.budgets (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    limit_amount NUMERIC(18,6) NOT NULL,
    spent_amount NUMERIC(18,6) NOT NULL DEFAULT 0,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_budgets_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT chk_budgets_amounts CHECK (limit_amount >= 0 AND spent_amount >= 0),
    CONSTRAINT chk_budgets_period CHECK (period_end > period_start),
    CONSTRAINT chk_budgets_status CHECK (status IN ('active', 'exhausted', 'disabled'))
);

CREATE INDEX idx_budgets_tenant_status ON governance.budgets (tenant_id, status);
```

Policy rows are durable configuration for enforcement. Redis counters and TTL state are derived operational values.

## 8. Operations Schema

```sql
CREATE TABLE operations.idempotency_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    scope TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    status VARCHAR(20) NOT NULL,
    response_ref TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    CONSTRAINT uq_idempotency_records_key UNIQUE (tenant_id, scope, idempotency_key),
    CONSTRAINT chk_idempotency_records_status CHECK (status IN ('in_progress', 'completed', 'failed'))
);

CREATE INDEX idx_idempotency_records_expires ON operations.idempotency_records (expires_at);

CREATE TABLE operations.logical_requests (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL REFERENCES identity.organizations(id),
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    application_id UUID REFERENCES identity.applications(id),
    public_request_id TEXT NOT NULL,
    model_alias TEXT,
    routing_policy_id UUID REFERENCES routing.routing_policies(id),
    status VARCHAR(30) NOT NULL DEFAULT 'received',
    idempotency_key TEXT,
    configuration_version BIGINT,
    error_code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 1,
    CONSTRAINT uq_logical_requests_public_id UNIQUE (tenant_id, public_request_id),
    CONSTRAINT chk_logical_requests_status CHECK (
        status IN ('received', 'validated', 'routing', 'processing', 'completed', 'failed', 'cancelled')
    )
);

CREATE UNIQUE INDEX uq_logical_requests_idempotency
    ON operations.logical_requests (tenant_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;

CREATE INDEX idx_logical_requests_tenant_created
    ON operations.logical_requests (tenant_id, created_at DESC);

CREATE TABLE operations.provider_attempts (
    id UUID PRIMARY KEY,
    logical_request_id UUID NOT NULL REFERENCES operations.logical_requests(id),
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    provider_id UUID NOT NULL REFERENCES provider.providers(id),
    provider_model_id UUID NOT NULL REFERENCES provider.provider_models(id),
    attempt_number INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL,
    error_code TEXT,
    provider_request_id TEXT,
    latency_ms INTEGER,
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    CONSTRAINT uq_provider_attempts_number UNIQUE (logical_request_id, attempt_number),
    CONSTRAINT chk_provider_attempts_status CHECK (
        status IN ('pending', 'succeeded', 'failed', 'cancelled', 'timeout')
    ),
    CONSTRAINT chk_provider_attempts_latency CHECK (latency_ms >= 0)
);

CREATE INDEX idx_provider_attempts_tenant_started
    ON operations.provider_attempts (tenant_id, started_at DESC);
CREATE INDEX idx_provider_attempts_provider_started
    ON operations.provider_attempts (provider_id, started_at DESC);
```

The existing `LogicalRequest` aggregate maps to `operations.logical_requests`. Its retries and fallback attempts map to `operations.provider_attempts`. No separate request schema is introduced. Neither table stores prompts, completions, credentials, or raw provider response bodies.

## 9. Billing Schema

```sql
CREATE TABLE billing.pricing_versions (
    id UUID PRIMARY KEY,
    provider_id UUID NOT NULL REFERENCES provider.providers(id),
    provider_model_id UUID NOT NULL REFERENCES provider.provider_models(id),
    version_number INTEGER NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    input_price_per_1k NUMERIC(18,6) NOT NULL,
    output_price_per_1k NUMERIC(18,6) NOT NULL,
    cached_input_price_per_1k NUMERIC(18,6) NOT NULL DEFAULT 0,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    locked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_pricing_versions_model_version UNIQUE (provider_model_id, version_number),
    CONSTRAINT chk_pricing_versions_prices CHECK (
        input_price_per_1k >= 0
        AND output_price_per_1k >= 0
        AND cached_input_price_per_1k >= 0
    ),
    CONSTRAINT chk_pricing_versions_effective CHECK (
        effective_to IS NULL OR effective_to > effective_from
    )
);

CREATE INDEX idx_pricing_versions_model_effective
    ON billing.pricing_versions (provider_model_id, effective_from DESC);

CREATE TABLE billing.usage_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES identity.tenants(id),
    logical_request_id UUID NOT NULL REFERENCES operations.logical_requests(id),
    application_id UUID REFERENCES identity.applications(id),
    provider_id UUID NOT NULL REFERENCES provider.providers(id),
    provider_model_id UUID NOT NULL REFERENCES provider.provider_models(id),
    pricing_version_id UUID NOT NULL REFERENCES billing.pricing_versions(id),
    provider_request_id TEXT,
    trace_id TEXT,
    input_tokens BIGINT NOT NULL,
    output_tokens BIGINT NOT NULL,
    cached_input_tokens BIGINT NOT NULL DEFAULT 0,
    reasoning_tokens BIGINT NOT NULL DEFAULT 0,
    usage_source VARCHAR(20) NOT NULL DEFAULT 'provider_reported',
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_usage_records_logical_request UNIQUE (logical_request_id),
    CONSTRAINT chk_usage_records_tokens CHECK (
        input_tokens >= 0
        AND output_tokens >= 0
        AND cached_input_tokens >= 0
        AND reasoning_tokens >= 0
    ),
    CONSTRAINT chk_usage_records_source CHECK (usage_source IN ('provider_reported', 'estimated'))
);

CREATE INDEX idx_usage_records_tenant_recorded
    ON billing.usage_records (tenant_id, recorded_at DESC);
CREATE INDEX idx_usage_records_provider_model
    ON billing.usage_records (provider_id, provider_model_id);

CREATE TABLE billing.usage_costs (
    id UUID PRIMARY KEY,
    usage_record_id UUID NOT NULL UNIQUE REFERENCES billing.usage_records(id),
    pricing_version_id UUID NOT NULL REFERENCES billing.pricing_versions(id),
    currency VARCHAR(3) NOT NULL,
    input_cost NUMERIC(18,6) NOT NULL,
    output_cost NUMERIC(18,6) NOT NULL,
    cached_input_cost NUMERIC(18,6) NOT NULL DEFAULT 0,
    total_cost NUMERIC(18,6) NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_usage_costs_amounts CHECK (
        input_cost >= 0
        AND output_cost >= 0
        AND cached_input_cost >= 0
        AND total_cost >= 0
    ),
    CONSTRAINT chk_usage_costs_total CHECK (
        total_cost = input_cost + output_cost + cached_input_cost
    )
);

CREATE INDEX idx_usage_costs_pricing_version
    ON billing.usage_costs (pricing_version_id);
```

## 10. Configuration Schema

```sql
CREATE TABLE configuration.configurations (
    id UUID PRIMARY KEY,
    scope_type VARCHAR(20) NOT NULL,
    scope_id UUID NOT NULL,
    tenant_id UUID REFERENCES identity.tenants(id),
    name TEXT NOT NULL,
    active_version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_configurations_scope_name UNIQUE (scope_type, scope_id, name),
    CONSTRAINT chk_configurations_scope CHECK (scope_type IN ('platform', 'organization', 'tenant')),
    CONSTRAINT chk_configurations_tenant CHECK (
        (scope_type = 'tenant' AND tenant_id IS NOT NULL)
        OR (scope_type <> 'tenant' AND tenant_id IS NULL)
    ),
    CONSTRAINT chk_configurations_active_version CHECK (active_version >= 0)
);

CREATE INDEX idx_configurations_tenant ON configuration.configurations (tenant_id, name)
    WHERE tenant_id IS NOT NULL;

CREATE TABLE configuration.configuration_versions (
    id UUID PRIMARY KEY,
    configuration_id UUID NOT NULL REFERENCES configuration.configurations(id),
    version BIGINT NOT NULL,
    snapshot JSONB NOT NULL,
    checksum TEXT NOT NULL,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    change_summary TEXT,
    CONSTRAINT uq_configuration_versions UNIQUE (configuration_id, version),
    CONSTRAINT chk_configuration_versions_number CHECK (version > 0)
);

CREATE INDEX idx_configuration_versions_latest
    ON configuration.configuration_versions (configuration_id, version DESC);

CREATE TABLE configuration.configuration_publications (
    id UUID PRIMARY KEY,
    configuration_version_id UUID NOT NULL
        REFERENCES configuration.configuration_versions(id),
    tenant_id UUID REFERENCES identity.tenants(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    attempt INTEGER NOT NULL DEFAULT 1,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    CONSTRAINT uq_configuration_publications_attempt
        UNIQUE (configuration_version_id, attempt),
    CONSTRAINT chk_configuration_publications_status CHECK (
        status IN ('pending', 'published', 'failed', 'succeeded')
    )
);

CREATE INDEX idx_configuration_publications_pending
    ON configuration.configuration_publications (status, started_at);

CREATE TABLE configuration.configuration_instance_states (
    instance_id UUID NOT NULL,
    configuration_id UUID NOT NULL REFERENCES configuration.configurations(id),
    tenant_id UUID REFERENCES identity.tenants(id),
    applied_version BIGINT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    last_seen_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (instance_id, configuration_id),
    CONSTRAINT chk_configuration_instance_states_status CHECK (
        status IN ('synchronized', 'pending', 'stale', 'failed', 'removed')
    )
);

CREATE INDEX idx_configuration_instance_states_scope
    ON configuration.configuration_instance_states (configuration_id, status);
CREATE INDEX idx_configuration_instance_states_seen
    ON configuration.configuration_instance_states (last_seen_at);
```

A configuration has a stable identity, immutable numbered versions, and publication attempts. One transaction updates the expected version, inserts the version and publication, then appends the outbox event. Rollback creates a new version; it never edits an existing one. Snapshots contain references, never secret values.

## 11. Audit Schema

```sql
CREATE TABLE audit.audit_events (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    actor_id UUID,
    actor_type VARCHAR(20) NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    outcome VARCHAR(10) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    trace_id TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_audit_events_actor CHECK (actor_type IN ('user', 'application', 'system')),
    CONSTRAINT chk_audit_events_outcome CHECK (outcome IN ('success', 'failure'))
);

CREATE INDEX idx_audit_events_tenant_time ON audit.audit_events (tenant_id, occurred_at DESC);
CREATE INDEX idx_audit_events_resource ON audit.audit_events (resource_type, resource_id);
CREATE INDEX idx_audit_events_actor ON audit.audit_events (actor_id, occurred_at DESC);

CREATE TABLE audit.security_events (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    event_type TEXT NOT NULL,
    severity VARCHAR(10) NOT NULL,
    actor_id UUID,
    source TEXT NOT NULL,
    outcome VARCHAR(10) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    trace_id TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_security_events_severity CHECK (
        severity IN ('low', 'medium', 'high', 'critical')
    ),
    CONSTRAINT chk_security_events_outcome CHECK (outcome IN ('success', 'failure'))
);

CREATE INDEX idx_security_events_tenant_time
    ON audit.security_events (tenant_id, occurred_at DESC);
CREATE INDEX idx_security_events_type_time
    ON audit.security_events (event_type, occurred_at DESC);
```

Audit and security events are append-only. Metadata excludes secrets, prompts, completions, and authorization headers.

## 12. Integration Schema

```sql
CREATE TABLE integration.outbox_events (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    aggregate_type TEXT NOT NULL,
    aggregate_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    available_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_outbox_events_status CHECK (status IN ('pending', 'published', 'failed')),
    CONSTRAINT chk_outbox_events_attempts CHECK (attempts >= 0)
);

CREATE INDEX idx_outbox_events_pending
    ON integration.outbox_events (status, available_at, created_at);
CREATE INDEX idx_outbox_events_tenant_created
    ON integration.outbox_events (tenant_id, created_at DESC);

CREATE TABLE integration.inbox_events (
    event_id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES identity.tenants(id),
    consumer TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'received',
    attempts INTEGER NOT NULL DEFAULT 0,
    processed_at TIMESTAMPTZ,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_inbox_events_status CHECK (status IN ('received', 'processed', 'failed')),
    CONSTRAINT chk_inbox_events_attempts CHECK (attempts >= 0)
);

CREATE INDEX idx_inbox_events_consumer_status
    ON integration.inbox_events (consumer, status, received_at);
```

Outbox and inbox records are durable. Delivery is at least once with deduplication by inbox `event_id`.

## 13. Cost and Accounting Rules

1. Prices are per 1K tokens: `input_price_per_1k`, `output_price_per_1k`, and `cached_input_price_per_1k`.
2. `input_cost = input_tokens / 1000 * input_price_per_1k`.
3. `output_cost = output_tokens / 1000 * output_price_per_1k`.
4. `cached_input_cost = cached_input_tokens / 1000 * cached_input_price_per_1k`.
5. `total_cost = input_cost + output_cost + cached_input_cost`.
6. All cost arithmetic uses `NUMERIC`; no money value uses floating-point storage.
7. A pricing version with a non-null `locked_at` is immutable. Corrections create a new version.
8. `billing.usage_records` and `billing.usage_costs` are append-only after accounting and trace back to `operations.logical_requests`.
9. Telemetry outages never delete or replace a usage record.

## 14. Index and Constraint Summary

| Table | Key index or constraint | Access pattern |
|---|---|---|
| `identity.tenants` | `(organization_id)` | Tenants of an organization |
| `identity.users` | `(tenant_id, email)` unique | Tenant-scoped user lookup |
| `security.api_keys` | `(tenant_id, key_prefix)` | Key lookup by prefix |
| `routing.model_aliases` | `(tenant_id, alias)` unique | Resolve alias in scope |
| `routing.routing_targets` | `(policy_id, priority)` | Ordered target selection |
| `operations.logical_requests` | `(tenant_id, created_at DESC)` | Request history |
| `operations.provider_attempts` | `(logical_request_id, attempt_number)` unique | Attempt sequence |
| `operations.idempotency_records` | `(tenant_id, scope, idempotency_key)` unique | Duplicate claim prevention |
| `billing.pricing_versions` | `(provider_model_id, effective_from DESC)` | Price selection by time |
| `billing.usage_records` | `(tenant_id, recorded_at DESC)` | Tenant usage reporting |
| `configuration.configuration_versions` | `(configuration_id, version)` unique | Immutable version lookup |
| `configuration.configuration_publications` | `(status, started_at)` | Pending publication scan |
| `integration.outbox_events` | `(status, available_at, created_at)` | Bounded event claim |
| `integration.inbox_events` | `(consumer, status, received_at)` | Consumer retry and dedupe |
| `audit.audit_events` | `(tenant_id, occurred_at DESC)` | Tenant audit timeline |

## 15. Related Documents

- [`README.md`](README.md)
- [`data-architecture.md`](data-architecture.md)
- [`entity-relationship-diagram.md`](entity-relationship-diagram.md)
- [`consistency-and-transactions.md`](consistency-and-transactions.md)
- [`indexing-and-partitioning.md`](indexing-and-partitioning.md)
- [`data-retention.md`](data-retention.md)
- [`backup-and-recovery.md`](backup-and-recovery.md)
- [`../06-architecture/persistence-strategy.md`](../06-architecture/persistence-strategy.md)
- [`../09-configuration-management/configuration-schema.md`](../09-configuration-management/configuration-schema.md)
- [`../10-observability/token-and-cost-tracking.md`](../10-observability/token-and-cost-tracking.md)
- [`../11-security/api-key-management.md`](../11-security/api-key-management.md)
- [`../11-security/provider-credential-security.md`](../11-security/provider-credential-security.md)
- [`../15-testing/postgres-testing.md`](../15-testing/postgres-testing.md)
- [`../16-infrastructure/database-migrations-and-testing.md`](../16-infrastructure/database-migrations-and-testing.md)
- [`../18-operations/llm-usage-and-cost-monitoring.md`](../18-operations/llm-usage-and-cost-monitoring.md)
