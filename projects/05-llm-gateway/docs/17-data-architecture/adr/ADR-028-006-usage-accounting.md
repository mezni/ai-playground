# ADR-028-006: Usage Accounting and Pricing History

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-028-006` from the Step 28 data architecture decision list.

## 3. Context

Usage and cost records are durable accounting data used for tenant reporting and billing inputs. They are not operational telemetry. Telemetry may be sampled, downsampled, or expired independently; usage must not be dropped by those mechanisms. Provider adapters can return exact usage in a final response or streaming event, an estimate from gateway tokenization, partial usage before a stream fails, or no usage at all. Pricing changes over time, and historical cost must remain reproducible after a price list changes. Binary floating-point arithmetic can produce unacceptable rounding differences for monetary values.

PostgreSQL is the durable source of truth for accounting records. Redis may hold short-lived coordination or cache values, but it must never be the authoritative usage store.

## 4. Decision

1. Persist one durable accounting record per billable logical request or documented billable unit in PostgreSQL, with tenant, provider, model, request identity, token counts, source classification, and event time. Write failures are retried; telemetry export failure never affects accounting persistence.
2. Classify each record as `provider_reported` when the provider supplies counts or as `estimated` when the gateway derives counts. Never mark an estimate as provider reported.
3. For partial or failed streams, record the usage that actually occurred and any provider-reported final counts available. Keep attempt-level origins distinct so retries and fallback attempts do not double-count the same billable unit. If no authoritative value exists, record the gap explicitly rather than inventing one.
4. Finalize provisional `estimated` records when a final streaming usage event, provider response, or provider billing export becomes available. Corrections are append-only adjustments linked to the original record; historical accounting values are not silently overwritten.
5. Reconcile gateway usage against provider billing exports where available. Discrepancies produce reviewed adjustments with reason, actor, and source reference, not direct edits to settled records.
6. Keep pricing history in immutable versions. A version is selected and pinned for each request before accounting is finalized. Once any accounting record references a version, that version cannot be updated or deleted. Corrections create a new version with a new effective window.
7. Use exactly these canonical price fields: `input_price_per_1k`, `output_price_per_1k`, and `cached_input_price_per_1k`. Store all prices and costs as `NUMERIC`; calculate cost from tokens divided by 1000 using decimal arithmetic.

```sql
CREATE TABLE billing.pricing_versions (
    pricing_version_id UUID PRIMARY KEY,
    provider_id UUID NOT NULL,
    model_id UUID NOT NULL,
    currency CHAR(3) NOT NULL,
    input_price_per_1k NUMERIC(20, 10) NOT NULL,
    output_price_per_1k NUMERIC(20, 10) NOT NULL,
    cached_input_price_per_1k NUMERIC(20, 10) NOT NULL,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ
);

CREATE TABLE billing.usage_costs (
    usage_record_id UUID PRIMARY KEY,
    pricing_version_id UUID NOT NULL
        REFERENCES billing.pricing_versions (pricing_version_id),
    input_cost NUMERIC(24, 12) NOT NULL,
    output_cost NUMERIC(24, 12) NOT NULL,
    cached_input_cost NUMERIC(24, 12) NOT NULL,
    total_cost NUMERIC(24, 12) NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL
);
```

```text
input_cost = (CAST(input_tokens AS NUMERIC) / 1000) * input_price_per_1k
output_cost = (CAST(output_tokens AS NUMERIC) / 1000) * output_price_per_1k
cached_input_cost = (CAST(cached_input_tokens AS NUMERIC) / 1000) * cached_input_price_per_1k
total_cost = input_cost + output_cost + cached_input_cost
```

8. Store currency with every cost calculation and enforce tenant scope in queries and indexes. Do not store prompts, completion text, credentials, raw provider responses, or provider secrets in usage or cost tables.
9. Keep Redis usage-related values ephemeral and reconstructible. Loss of Redis state must not alter durable accounting records.

## 5. Consequences

### Positive

1. Usage survives telemetry outages, sampling, and expiration.
2. Historical costs remain reproducible after pricing changes.
3. Estimates, gaps, and corrections are distinguishable from provider-reported values.
4. Decimal arithmetic reduces monetary rounding error.

### Negative

1. Finalization and reconciliation workflows add operational work.
2. Immutable pricing versions and append-only adjustments increase stored history.
3. Attempt-level usage requires careful identity rules to prevent duplicate billing.

## 6. Alternatives Considered

| Alternative | Reason not chosen |
|---|---|
| Derive usage from metrics or traces | Sampling and retention make accounting incomplete |
| Store usage only in Redis | Ephemeral state cannot be authoritative for accounting |
| Overwrite cost when pricing changes | Destroys historical reproducibility |
| Floating-point money arithmetic | Introduces rounding error in cost totals |
| Merge all provider attempts into one uncounted total | Hides retries, fallback, and partial-stream behavior |

## 7. Related Documents

- [`../../06-architecture/persistence-strategy.md`](../../06-architecture/persistence-strategy.md)
- [`../../10-observability/token-and-cost-tracking.md`](../../10-observability/token-and-cost-tracking.md)
- [`../../10-observability/adr/ADR-021-04-usage-data-separation.md`](../../10-observability/adr/ADR-021-04-usage-data-separation.md)
- [`ADR-028-007: Table Partitioning`](ADR-028-007-table-partitioning.md)
- [`ADR-028-008: Transactional Outbox and Inbox`](ADR-028-008-transactional-outbox.md)
- [`ADR-028-010: Backup and Disaster Recovery`](ADR-028-010-backup-recovery.md)
- [`../../18-operations/llm-usage-and-cost-monitoring.md`](../../18-operations/llm-usage-and-cost-monitoring.md)
