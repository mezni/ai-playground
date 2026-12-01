# LLM Usage and Cost Monitoring

## 1. Purpose

Define token usage measurement, cost estimation, and the boundary between observability, usage accounting, and billing.

Observability explains system behavior. Usage accounting records how much a tenant consumed. Billing determines how much a tenant should be charged. These responsibilities may share reliable usage events but must not be implemented as one subsystem.

## 2. Responsibility Boundary

| Responsibility | Question | Storage |
|---|---|---|
| Observability | What is happening in the system? | Metrics, logs, traces |
| Usage accounting | How much did a tenant consume? | Usage records |
| Billing | How much should a tenant be charged? | Pricing and cost records |

Prometheus is not the billing database. Tenant-level financial reporting uses dedicated usage records.

## 3. Token Usage

Capture:

- `input_tokens`
- `output_tokens`
- `total_tokens`
- `cached_input_tokens` when reported
- `reasoning_tokens` when reported

Important rules:

- Providers may count tokens differently.
- Some providers report usage only after generation.
- Streaming usage may arrive in a final event.
- Estimated usage must be distinguished from provider-reported usage.
- Missing usage must not silently become zero.

The canonical provider-level type is `TokenUsage` in `docs/06-architecture/provider-port-contracts.md`.

## 4. Cost Estimation

A simplified calculation:

```text
estimated_cost =
    (input_tokens / 1000 * input_price_per_1k)
    + (output_tokens / 1000 * output_price_per_1k)
```

The canonical formula and pricing-version rules are in `docs/10-observability/token-and-cost-tracking.md`.

Production pricing must also account for cached tokens, image and audio usage, reasoning tokens, provider-specific billing units, and pricing changes.

Use `PricingVersion` from Usage & Billing. Pricing belongs to that bounded context, not to Model Catalog or provider adapters. See `docs/07-domain/domain-services.md`.

## 5. Usage Record Fields

Store enough information to reproduce a cost calculation:

| Field | Purpose |
|---|---|
| `usage_record_id` | Record identity |
| `tenant_ref` | Tenant-scoped accounting |
| `request_id` | Link to logical request |
| `provider_id` | Provider used |
| `provider_model_id` | Model identifier used at execution time |
| `input_tokens` | Input token count |
| `output_tokens` | Output token count |
| `pricing_version` | Pricing rule applied |
| `estimated_cost` | Calculated estimate |
| `currency` | Cost currency |
| `usage_source` | Provider-reported or gateway estimate |
| `recorded_at` | Recording time |

`usage_source` must distinguish provider-reported values from gateway estimates. Use `estimated`, `reconciled`, or `unavailable` status consistently with `docs/01-discovery/business-processes/usage-and-cost-management.md`.

## 6. Request and Attempt Boundaries

One logical request may produce multiple provider attempts because of retries or fallback.

- Do not silently merge usage from distinct attempts.
- Do not double-count a failed attempt that produced no usage.
- Preserve provider model identifiers used at execution time.
- Tenant boundaries must apply to all usage reads.

See `docs/03-domain-modeling/inference-domain-model.md` and `docs/06-architecture/persistence-strategy.md`.

## 7. Operational Views

Dashboards may show:

- Input and output tokens.
- Usage by public model.
- Usage by provider model.
- Estimated cost by tenant reference.
- Estimated cost by model.
- Daily and monthly trends.

Dashboard read models are not sources of truth for authorization or hard budget enforcement. See `docs/05-application/commands-and-queries.md`.

## 8. Alerts

Cost anomalies should be alertable, for example when spend exceeds a budget threshold. Alerting uses usage records and budget status, not raw Prometheus labels.

See `docs/18-operations/alerting-strategy.md`.

## 9. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-11 | Use dedicated usage records for cost tracking | Proposed |
| DEC-018-15 | Measure LLM-specific latency and token usage | Proposed |

## 10. Related Documents

Detailed design: `docs/10-observability/token-and-cost-tracking.md`.

- `docs/10-observability/token-and-cost-tracking.md`
- `docs/10-observability/telemetry-data-architecture.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/observability-architecture.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/persistence-strategy.md`
- `docs/17-data-architecture/adr/ADR-028-006-usage-accounting.md`
- `docs/17-data-architecture/database-schema.md`
- `docs/01-discovery/business-processes/usage-and-cost-management.md`
