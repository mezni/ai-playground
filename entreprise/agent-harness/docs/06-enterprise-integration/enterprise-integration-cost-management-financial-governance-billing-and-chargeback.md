# INT-024 — Enterprise Integration Cost Management, Financial Governance, Billing & Chargeback

**Status:** Proposed  
**Domain:** Enterprise Integration Layer  
**Document ID:** INT-024  
**Priority:** High  
**Classification:** Architecture and Technical Specification

---

## 1. Purpose

This document defines the architecture for measuring, calculating, allocating, governing, and reporting the financial cost of enterprise integrations executed through the Agent Harness platform.

The objective is to establish a reliable financial governance capability that allows platform operators and enterprise customers to understand:

- What integration resources are being consumed.
- Which tenants, projects, agents, workflows, and connectors generate costs.
- How much each integration operation costs.
- How actual provider charges compare with platform estimates.
- Whether budgets and financial policies are being respected.
- Where integration costs can be optimized.
- How costs can support internal showback, chargeback, and optional customer billing.

Cost management is a first-class platform capability, not simply a dashboard displaying API usage.

## 2. Scope

### 2.1 In scope

- Integration usage metering.
- Provider consumption tracking.
- Connector execution cost measurement.
- Cost calculation and pricing catalog.
- Usage attribution and allocation.
- Hierarchical financial budgets.
- Cost forecasting and alerts.
- Financial governance and enforcement.
- Provider invoice reconciliation.
- Showback and chargeback.
- Cost optimization recommendations.
- Financial reporting and auditability.
- Multi-tenant financial isolation.

### 2.2 Out of scope

The following remain separate capabilities:

- General ledger accounting.
- Tax calculation and compliance.
- Payment processing.
- Enterprise procurement.
- Contract lifecycle management.
- Full financial ERP functionality.
- LLM token pricing and model-specific FinOps calculations.

LLM and AI costs should integrate with the platform's central FinOps domain, but the integration layer must not duplicate the authoritative LLM usage and pricing records.

## 3. Architectural principles

1. **Meter usage independently from pricing.** Raw usage must remain available even when pricing changes.
2. **Preserve financial traceability.** Every calculated cost must be traceable to its underlying usage records and pricing version.
3. **Use deterministic calculations.** Given identical inputs and pricing versions, calculations must produce identical results.
4. **Separate estimates from actual charges.** Provider invoices are external financial evidence and must not be overwritten by platform estimates.
5. **Attribute costs at multiple levels.** Tenant, project, agent, workflow, connector, provider, and cost center must be supported.
6. **Enforce budgets before and during execution.** Post-execution reporting alone is insufficient.
7. **Protect tenant financial isolation.** One tenant must never access another tenant's usage or financial information.
8. **Preserve immutable usage history.** Corrections must be represented through adjustment records.
9. **Avoid hidden cost allocation.** Shared infrastructure costs must use documented allocation policies.
10. **Never sacrifice security for cost optimization.** A cheaper provider or execution route must still satisfy security, residency, and governance requirements.

## 4. Domain concepts

The following concepts must remain distinct.

| Concept | Definition |
|---|---|
| Usage | Measured consumption of a resource |
| Metering | Process of recording consumption |
| Price | Commercial rate associated with a resource |
| Cost | Calculated financial value of consumption |
| Budget | Financial spending limit |
| Forecast | Estimated future spending |
| Allocation | Assignment of cost to an organizational entity |
| Chargeback | Internal or external transfer of financial responsibility |
| Showback | Reporting costs without transferring financial responsibility |
| Invoice | Financial document issued by a provider or billing entity |
| Reconciliation | Comparison of platform records against external financial evidence |
| Adjustment | Auditable correction to a previous financial record |

## 5. Cost dimensions

The integration cost domain must support the following dimensions.

### 5.1 Provider API consumption

Examples:

- API requests.
- API operations.
- Records read or written.
- Search requests.
- Database queries.
- Data processing operations.
- File conversion operations.
- External service requests.

### 5.2 Connector execution

Examples:

- Connector execution count.
- Execution duration.
- Worker CPU time.
- Memory consumption.
- Runtime allocation.
- Sandbox execution.
- Retry attempts.
- Failed operations.
- Concurrent execution time.

### 5.3 Data transfer and storage

Examples:

- Inbound data volume.
- Outbound data volume.
- Cross-region transfer.
- Network egress.
- Temporary storage.
- Artifact storage.
- Data retention.
- Provider-specific storage consumption.

### 5.4 Messaging and asynchronous operations

Examples:

- Messages published.
- Messages consumed.
- Queue storage.
- Delivery attempts.
- Dead-letter processing.
- Webhook delivery.
- Polling operations.

### 5.5 Commercial charges

Examples:

- Connector subscription.
- Provider license.
- Minimum monthly commitment.
- Premium support.
- Managed service fees.
- Fixed platform allocation.

## 6. Cost management architecture

### 6.1 Logical architecture

```mermaid
flowchart TD
    A[Agent Harness Runtime]
    B[Enterprise Integration Layer]
    C[Connector Runtime]
    D[External Providers]

    A --> B
    B --> C
    C --> D

    C --> E[Usage Metering]
    B --> E
    D --> F[Provider Billing Data]

    E --> G[Usage Event Pipeline]
    G --> H[Immutable Usage Store]

    H --> I[Cost Calculation Engine]
    J[Versioned Pricing Catalog] --> I

    I --> K[Cost Records]
    K --> L[Cost Allocation Engine]
    L --> M[Budget and Financial Governance]

    F --> N[Billing Reconciliation]
    K --> N

    M --> O[FinOps APIs]
    L --> O
    N --> O

    O --> P[Cost and FinOps Frontend]
```

### 6.2 Component responsibilities

| Component | Responsibility |
|---|---|
| Usage Metering | Capture resource consumption |
| Usage Event Pipeline | Validate, deduplicate and transport usage |
| Usage Store | Preserve original usage records |
| Pricing Catalog | Maintain provider pricing definitions |
| Cost Engine | Calculate cost from usage and pricing |
| Allocation Engine | Attribute cost to organizational entities |
| Budget Service | Manage financial limits |
| Financial Governance | Enforce budget policies |
| Reconciliation Service | Compare estimates against external charges |
| FinOps API | Expose cost and usage information |
| FinOps Frontend | Provide dashboards and financial controls |

## 7. Usage metering architecture

### 7.1 Metering event contract

Every usage event must contain sufficient information for attribution, calculation, reconciliation, and audit.

Example:

```json
{
  "event_id": "usage-evt-001",
  "tenant_id": "tenant-001",
  "project_id": "project-001",
  "execution_id": "execution-001",
  "workflow_id": "workflow-001",
  "agent_id": "agent-001",
  "connector_id": "github",
  "connector_version": "2.1.0",
  "operation": "repository.read",
  "provider": "github",
  "resource_type": "api_request",
  "quantity": "1",
  "unit": "request",
  "timestamp": "2026-12-19T14:30:00Z",
  "source": "connector_runtime",
  "idempotency_key": "execution-001:operation-001",
  "currency": "USD",
  "tags": {
    "environment": "production",
    "department": "engineering"
  },
  "status": "success"
}
```

The schema must also support:

- Metering source identity.
- Event schema version.
- Resource and operation identifiers.
- Parent and correlation identifiers.
- Billing period.
- Optional cost-center attribution.
- Provider billing reference.
- Event correction references.

Do not include:

- API keys.
- Access tokens.
- Passwords.
- Connection strings.
- Raw confidential payloads.
- Unnecessary personal information.

### 7.2 Metering event lifecycle

```mermaid
stateDiagram-v2
    [*] --> Captured
    Captured --> Validated
    Validated --> Accepted
    Validated --> Rejected
    Accepted --> Persisted
    Persisted --> Costed
    Costed --> Allocated
    Allocated --> Reconciled
    Rejected --> Quarantined
    Reconciled --> [*]
```

### 7.3 Event reliability

The metering pipeline must support:

- At-least-once event delivery.
- Idempotent event processing.
- Duplicate detection.
- Out-of-order event handling.
- Late-arriving usage.
- Invalid event quarantine.
- Retry and dead-letter handling.
- Event schema versioning.

The system must not assume that a usage event is delivered exactly once.

### 7.4 Source of truth

The immutable raw usage store is the authoritative platform record of observed consumption.

Calculated cost records are derived records.

A provider invoice is the authoritative external evidence of what the provider billed, subject to the organization's financial reconciliation process.

These records must remain separate.

## 8. Pricing catalog

### 8.1 Purpose

The pricing catalog defines the commercial rules used by the cost calculation engine.

It must support:

- Provider pricing.
- Connector pricing.
- Platform infrastructure pricing.
- Fixed subscription fees.
- Variable usage rates.
- Tiered pricing.
- Volume discounts.
- Minimum commitments.
- Currency differences.
- Effective dates.
- Contract-specific pricing.

### 8.2 Pricing record

Example:

```json
{
  "pricing_id": "price-001",
  "provider": "example-provider",
  "resource_type": "api_request",
  "operation": "repository.read",
  "unit": "request",
  "rate": "0.001",
  "currency": "USD",
  "effective_from": "2026-01-01T00:00:00Z",
  "effective_until": null,
  "pricing_model": "per_unit",
  "version": 1,
  "status": "active"
}
```

### 8.3 Pricing requirements

- Pricing definitions must be versioned.
- Pricing versions must be immutable after activation.
- Effective dates must be explicit.
- Historical cost calculations must retain their original pricing version.
- Pricing updates must not silently recalculate historical costs.
- Contract-specific pricing must have explicit scope.
- Missing pricing must produce an explicit `UNPRICED` state.
- Currency conversion must reference a versioned FX rate and source.

### 8.4 Pricing models

| Model | Description |
|---|---|
| Per unit | Fixed price per consumed unit |
| Tiered | Different prices at different usage levels |
| Graduated | Each usage band uses its own price |
| Fixed | Fixed recurring fee |
| Hybrid | Fixed fee plus variable usage |
| Commitment | Contractual minimum consumption |
| Custom | Contract-specific pricing rules |

The pricing engine must distinguish tiered pricing from graduated pricing because their calculation semantics differ.

## 9. Cost calculation engine

### 9.1 Responsibilities

The engine calculates the financial value of metered consumption using an applicable pricing version.

### 9.2 Calculation sequence

```mermaid
flowchart TD
    A[Usage Event]
    B[Validate Usage]
    C[Resolve Pricing Version]
    D[Resolve Currency]
    E[Calculate Base Cost]
    F[Apply Pricing Rules]
    G[Apply Contract Terms]
    H[Persist Cost Record]
    I[Publish Cost Event]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

### 9.3 Calculation requirements

- Use decimal arithmetic rather than binary floating-point for financial values.
- Define currency precision and rounding rules.
- Preserve original quantity and unit.
- Preserve the pricing version used.
- Record calculation timestamp.
- Distinguish estimated and actual cost.
- Support recalculation through explicit versioned adjustments.
- Maintain calculation provenance.

### 9.4 Cost record example

```json
{
  "cost_id": "cost-001",
  "usage_event_id": "usage-evt-001",
  "pricing_id": "price-001",
  "pricing_version": 1,
  "quantity": "100",
  "unit": "request",
  "unit_price": "0.001",
  "calculated_amount": "0.100000",
  "currency": "USD",
  "cost_type": "estimated",
  "calculated_at": "2026-12-19T14:35:00Z"
}
```

## 10. Cost attribution and allocation

### 10.1 Allocation dimensions

The platform must support cost attribution to:

- Tenant.
- Organization.
- Department.
- Cost center.
- Project.
- Agent.
- Workflow.
- Execution.
- Connector.
- Provider.
- Environment.

### 10.2 Allocation strategies

| Strategy | Description | Example |
|---|---|---|
| Direct | Attribute to the actual consumer | Project API usage |
| Usage-based | Allocate proportionally to consumption | Shared worker pool |
| Fixed | Allocate a predetermined amount | Monthly connector license |
| Proportional | Allocate according to defined business weights | Shared platform overhead |
| Hybrid | Combine multiple strategies | Subscription plus usage |

### 10.3 Shared infrastructure

Shared infrastructure costs require an explicit allocation policy.

Examples:

- Shared connector worker infrastructure.
- Shared message broker.
- Shared integration gateway.
- Shared storage.
- Shared monitoring infrastructure.

Allocation records must retain:

- Allocation policy ID.
- Policy version.
- Source cost.
- Allocation target.
- Allocation amount.
- Allocation period.
- Calculation method.

The sum of allocated amounts must reconcile to the source amount, subject to documented rounding adjustments.

### 10.4 Multi-tenant financial isolation

Financial records must be tenant-scoped.

Required controls:

- Tenant ID enforced at the API boundary.
- Tenant-scoped database queries.
- PostgreSQL Row-Level Security where appropriate.
- Tenant-aware background processing.
- Tenant-scoped exports.
- Tenant-aware cache keys.
- Audited administrative access.

Cross-tenant financial aggregation is permitted only through explicitly authorized platform-level reporting.

## 11. Budget management

### 11.1 Budget hierarchy

The budget service must support hierarchical budgets.

```mermaid
flowchart TD
    A[Platform Budget]
    A --> B[Tenant Budget]
    B --> C[Project Budget]
    C --> D[Workflow Budget]
    D --> E[Agent Budget]
    E --> F[Execution Budget]
```

Budget scopes may be configured independently where the hierarchy does not apply.

### 11.2 Budget policies

Each budget should define:

- Budget owner.
- Scope.
- Currency.
- Amount.
- Period.
- Effective date.
- Thresholds.
- Enforcement mode.
- Alert recipients.
- Approval requirements.
- Exception policy.

### 11.3 Enforcement modes

| Mode | Behavior |
|---|---|
| Observe | Measure without enforcement |
| Soft limit | Notify when exceeded |
| Hard limit | Reject new eligible consumption |
| Approval required | Require authorized approval |
| Restricted | Permit only selected operations |

### 11.4 Budget thresholds

Illustrative thresholds:

- 50%: informational.
- 75%: warning.
- 90%: critical warning.
- 100%: enforcement according to policy.

Thresholds must be configurable.

### 11.5 Runtime enforcement

Budget enforcement must happen at admission and execution boundaries.

The platform should:

1. Estimate the expected cost of an execution.
2. Check applicable budgets.
3. Reserve an estimated amount where appropriate.
4. Start execution if permitted.
5. Record actual usage.
6. Reconcile reservations against actual cost.
7. Release unused reservations.
8. Trigger alerts or enforcement when thresholds are exceeded.

Long-running executions require periodic budget checks.

### 11.6 Budget reservations

Reservations reduce the risk of concurrent executions independently exceeding a shared budget.

Reservation records must support:

- Reservation ID.
- Scope.
- Execution ID.
- Reserved amount.
- Currency.
- Expiration.
- Actual consumed amount.
- Release status.

Reservations must be concurrency-safe and idempotent.

### 11.7 Relationship with INT-020

INT-020 remains responsible for operational quotas and resource consumption controls.

INT-024 is responsible for financial budgets and cost governance.

Examples:

| INT-020 | INT-024 |
|---|---|
| Maximum API requests | Maximum financial spending |
| Maximum concurrent operations | Maximum execution budget |
| Rate limit | Financial spending threshold |
| Worker concurrency | Infrastructure cost allocation |
| Usage quota | Cost budget |

Both domains must integrate through shared policy enforcement interfaces.

An agent definition must never override platform or tenant financial restrictions.

## 12. Forecasting and financial alerts

The platform should support:

- Current period spending.
- Historical spending.
- Projected end-of-period cost.
- Budget utilization.
- Cost trends.
- Provider spending trends.
- Cost per successful execution.
- Cost by connector and operation.
- Unusual spending patterns.

Forecasting must identify whether values are:

- Actual.
- Estimated.
- Projected.

Forecasts must not be presented as confirmed provider charges.

### 12.1 Cost anomaly detection

Potential detection signals:

- Sudden usage increase.
- Unexpected provider consumption.
- Abnormal retry volume.
- Excessive polling.
- Repeated failed operations.
- Unexpected data transfer.
- Cost per execution increase.
- Unusual tenant or connector activity.

Anomaly detection should create explainable findings with supporting usage records.

## 13. Provider billing reconciliation

### 13.1 Purpose

The platform must reconcile its calculated cost records with external provider billing information where available.

### 13.2 Reconciliation process

```mermaid
flowchart TD
    A[Provider Billing Import]
    B[Validate Billing Data]
    C[Normalize Provider Records]
    D[Match Usage and Cost Records]
    E[Calculate Variance]
    F{Variance Accepted?}
    G[Mark Reconciled]
    H[Create Investigation]
    I[Record Adjustment]

    A --> B --> C --> D --> E --> F
    F -->|Yes| G
    F -->|No| H --> I
```

### 13.3 Reconciliation capabilities

- Provider invoice import.
- Provider billing export ingestion.
- Billing period matching.
- Resource mapping.
- Currency reconciliation.
- Cost variance detection.
- Unallocated billing identification.
- Missing usage investigation.
- Duplicate charge investigation.
- Dispute tracking.
- Adjustment approval.

### 13.4 Reconciliation states

- `IMPORTED`
- `VALIDATING`
- `MATCHED`
- `PARTIALLY_MATCHED`
- `UNMATCHED`
- `UNDER_INVESTIGATION`
- `ADJUSTED`
- `RECONCILED`
- `CLOSED`

A reconciliation process must preserve the original provider billing evidence.

## 14. Showback and chargeback

### 14.1 Showback

Showback provides financial visibility without transferring financial responsibility.

Recommended initial approach:

- Report usage by tenant.
- Report cost by project.
- Report cost by connector.
- Report cost by department.
- Report budget utilization.
- Provide downloadable reports.

### 14.2 Chargeback

Chargeback introduces financial responsibility allocation.

Potential scenarios:

- Internal department chargeback.
- Project cost allocation.
- Business-unit cost allocation.
- Customer billing.

Chargeback must be separately enabled and governed.

### 14.3 Financial boundaries

The platform must not claim to be an accounting system.

For enterprise accounting integration, financial records should be exported to an approved ERP or financial system.

Any financial transfer or customer invoice generation must follow the organization's approved financial controls.

## 15. Cost optimization

### 15.1 Optimization dimensions

The platform should identify opportunities in:

- Provider selection.
- Connector selection.
- Request batching.
- Caching.
- Duplicate operation elimination.
- Polling frequency.
- Retry policies.
- Data transfer.
- Execution concurrency.
- Worker allocation.
- Storage retention.

### 15.2 Optimization recommendations

Examples:

| Finding | Recommendation |
|---|---|
| Excessive polling | Use webhooks where appropriate |
| Duplicate reads | Introduce safe caching |
| Repeated failed calls | Investigate provider errors |
| High data egress | Reduce unnecessary payload transfer |
| Expensive connector | Evaluate an approved alternative |
| Excessive retries | Review retry classification and limits |
| High worker idle cost | Improve worker allocation |

Recommendations must include:

- Supporting evidence.
- Expected savings range.
- Confidence level.
- Operational impact.
- Security and compliance impact.
- Required approval.

The platform must not automatically switch providers or regions solely because they are cheaper.

## 16. Cost observability

### 16.1 Metrics

Recommended metrics:

```text
integration_usage_events_total
integration_usage_events_rejected_total
integration_usage_processing_delay_seconds
integration_cost_calculated_total
integration_cost_unpriced_total
integration_cost_reconciliation_variance
integration_budget_utilization_ratio
integration_budget_exceeded_total
integration_budget_reservations_active
integration_cost_per_execution
integration_provider_cost_total
integration_allocation_unallocated_total
```

### 16.2 Operational indicators

Monitor:

- Usage ingestion delay.
- Duplicate event rate.
- Invalid event rate.
- Unpriced usage.
- Cost calculation failures.
- Allocation failures.
- Reconciliation backlog.
- Budget enforcement failures.
- Missing attribution.

Financial governance failures must be visible to platform operators.

## 17. Frontend specification

Introduce a dedicated **Cost & FinOps** module.

### 17.1 Cost overview

Display:

- Total integration spending.
- Current budget utilization.
- Spending trends.
- Cost by tenant.
- Cost by connector.
- Cost by provider.
- Estimated versus reconciled cost.

### 17.2 Usage explorer

Provide filtering by:

- Date range.
- Tenant.
- Project.
- Workflow.
- Agent.
- Connector.
- Provider.
- Operation.
- Resource type.
- Environment.

### 17.3 Cost breakdown

Display:

- Usage quantity.
- Unit.
- Unit price.
- Pricing version.
- Calculated cost.
- Allocation.
- Cost status.
- Related execution.

### 17.4 Budget management

Authorized users can:

- Create budgets.
- Edit future budget versions.
- Define thresholds.
- Configure enforcement.
- Review reservations.
- Approve exceptions.
- Review budget history.

### 17.5 Reconciliation workspace

Provide:

- Provider billing imports.
- Matching status.
- Variance analysis.
- Unallocated charges.
- Investigation workflow.
- Adjustment history.
- Reconciliation reports.

### 17.6 Optimization workspace

Display:

- Cost anomalies.
- Optimization recommendations.
- Estimated savings.
- Evidence.
- Recommendation status.
- Approval history.

## 18. API design

Suggested endpoints:

### Usage

```http
GET /api/v1/integration-usage
GET /api/v1/integration-usage/{event_id}
GET /api/v1/integration-usage/summary
```

### Cost

```http
GET /api/v1/integration-costs
GET /api/v1/integration-costs/{cost_id}
GET /api/v1/integration-costs/summary
GET /api/v1/integration-costs/by-tenant
GET /api/v1/integration-costs/by-project
GET /api/v1/integration-costs/by-connector
```

### Pricing

```http
GET  /api/v1/pricing
POST /api/v1/pricing
GET  /api/v1/pricing/{pricing_id}
POST /api/v1/pricing/{pricing_id}/versions
```

### Budgets

```http
GET  /api/v1/budgets
POST /api/v1/budgets
GET  /api/v1/budgets/{budget_id}
PATCH /api/v1/budgets/{budget_id}
GET  /api/v1/budgets/{budget_id}/utilization
POST /api/v1/budgets/{budget_id}/exceptions
```

### Reconciliation

```http
POST /api/v1/reconciliations/imports
GET  /api/v1/reconciliations
GET  /api/v1/reconciliations/{reconciliation_id}
POST /api/v1/reconciliations/{reconciliation_id}/investigate
POST /api/v1/reconciliations/{reconciliation_id}/adjustments
```

All financial write operations must require authorization, audit records, and idempotency where appropriate.

## 19. Backend module structure

Suggested Python structure:

```text
backend/src/agent_harness/
└── cost_management/
    ├── domain/
    │   ├── usage.py
    │   ├── pricing.py
    │   ├── cost.py
    │   ├── allocation.py
    │   ├── budget.py
    │   └── reconciliation.py
    ├── application/
    │   ├── metering_service.py
    │   ├── pricing_service.py
    │   ├── cost_calculation_service.py
    │   ├── allocation_service.py
    │   ├── budget_service.py
    │   └── reconciliation_service.py
    ├── infrastructure/
    │   ├── repositories/
    │   ├── event_publisher.py
    │   ├── provider_billing/
    │   └── currency/
    ├── api/
    │   ├── usage_routes.py
    │   ├── cost_routes.py
    │   ├── pricing_routes.py
    │   ├── budget_routes.py
    │   └── reconciliation_routes.py
    └── tests/
```

The cost domain should expose stable interfaces to the Agent Harness and Enterprise Integration Layer.

## 20. Data model

Core entities:

| Entity | Purpose |
|---|---|
| UsageEvent | Original metering record |
| PricingDefinition | Pricing model |
| PricingVersion | Immutable pricing revision |
| CostRecord | Calculated cost |
| CostAdjustment | Auditable correction |
| AllocationPolicy | Allocation rules |
| CostAllocation | Assigned cost |
| Budget | Financial limit |
| BudgetReservation | Reserved execution amount |
| BudgetTransaction | Budget consumption or release |
| CostForecast | Projected spending |
| ProviderBillingImport | External billing source |
| ProviderBillingLine | Individual billing record |
| Reconciliation | Matching process |
| ReconciliationVariance | Difference between records |
| FinancialException | Approved exception |

### 20.1 Persistence principles

- PostgreSQL is the authoritative transactional store.
- Raw usage records must be retained according to an approved retention policy.
- Financial records must use decimal-compatible database types.
- High-volume usage tables may require time-based partitioning.
- Large provider billing files may be stored in object storage.
- Database transactions must preserve budget and reservation consistency.
- Financial adjustments must be append-only.
- Historical pricing versions must remain available.

## 21. Security and financial integrity

Mandatory controls:

1. Tenant-level financial isolation.
2. Role-based access to financial data.
3. Separate permissions for budget creation and approval.
4. Separation of duties for sensitive adjustments.
5. Immutable pricing history.
6. Audited cost adjustments.
7. Audited budget overrides.
8. Signed or authenticated provider billing imports where supported.
9. Validation of uploaded billing files.
10. Protection against duplicate usage ingestion.
11. Encryption at rest and in transit.
12. No credentials in usage events or financial reports.
13. Restricted access to provider commercial terms.
14. Protection against unauthorized export.
15. Financial audit retention policies.

Cost and billing information must be treated as confidential enterprise information.

## 22. Testing strategy

### Unit testing

- Pricing calculations.
- Currency conversion.
- Tiered pricing.
- Rounding.
- Cost allocation.
- Budget calculations.
- Reservation release.
- Reconciliation matching.

### Integration testing

- Metering pipeline.
- Duplicate event handling.
- Late usage events.
- Pricing version selection.
- Provider billing imports.
- Budget enforcement.
- Database transaction consistency.

### Security testing

- Cross-tenant financial access.
- Unauthorized budget modification.
- Unauthorized cost adjustment.
- Pricing tampering.
- Billing file injection.
- Duplicate event attacks.
- Financial export authorization.

### Performance testing

- High-volume metering.
- Cost calculation throughput.
- Concurrent budget reservations.
- Large billing imports.
- Historical cost queries.

### Financial correctness testing

Financial calculation tests must use known reference examples and verify exact decimal results.

## 23. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-024-001 | Capture integration usage events | P0 |
| INT-024-002 | Support tenant-aware usage attribution | P0 |
| INT-024-003 | Support project and execution attribution | P0 |
| INT-024-004 | Support connector and provider attribution | P0 |
| INT-024-005 | Deduplicate usage events | P0 |
| INT-024-006 | Preserve raw usage records | P0 |
| INT-024-007 | Support versioned pricing definitions | P0 |
| INT-024-008 | Calculate deterministic costs | P0 |
| INT-024-009 | Support decimal financial calculations | P0 |
| INT-024-010 | Distinguish estimated and actual costs | P0 |
| INT-024-011 | Preserve calculation provenance | P0 |
| INT-024-012 | Support cost allocation | P1 |
| INT-024-013 | Support hierarchical budgets | P0 |
| INT-024-014 | Support budget reservations | P0 |
| INT-024-015 | Enforce financial policies at runtime | P0 |
| INT-024-016 | Support soft and hard budget limits | P0 |
| INT-024-017 | Provide budget alerts | P1 |
| INT-024-018 | Support cost forecasting | P2 |
| INT-024-019 | Support provider billing imports | P1 |
| INT-024-020 | Support billing reconciliation | P1 |
| INT-024-021 | Track reconciliation variances | P1 |
| INT-024-022 | Support auditable cost adjustments | P1 |
| INT-024-023 | Support showback reporting | P1 |
| INT-024-024 | Support chargeback allocation | P2 |
| INT-024-025 | Provide cost optimization recommendations | P2 |
| INT-024-026 | Provide cost anomaly detection | P2 |
| INT-024-027 | Enforce tenant financial isolation | P0 |
| INT-024-028 | Support financial audit history | P0 |
| INT-024-029 | Support cost reporting APIs | P0 |
| INT-024-030 | Support usage and cost export | P1 |
| INT-024-031 | Support shared infrastructure allocation | P2 |
| INT-024-032 | Support provider-specific pricing models | P1 |
| INT-024-033 | Support contract-specific pricing | P2 |
| INT-024-034 | Support unpriced usage identification | P0 |
| INT-024-035 | Integrate with central platform FinOps | P0 |

## 24. Implementation roadmap

### Phase 1 — Metering foundation

- Define usage event schema.
- Implement usage collection.
- Implement event validation and deduplication.
- Persist immutable usage records.
- Introduce tenant and execution attribution.

### Phase 2 — Cost calculation

- Implement pricing catalog.
- Implement pricing versioning.
- Implement deterministic cost calculation.
- Support basic provider API pricing.
- Persist calculated cost records.

### Phase 3 — Financial governance

- Implement hierarchical budgets.
- Implement budget reservations.
- Integrate budget enforcement with execution admission.
- Add alerts and budget dashboards.

### Phase 4 — Allocation and reporting

- Implement cost allocation policies.
- Add tenant, project, agent, workflow, and connector reporting.
- Introduce showback.
- Integrate with central FinOps.

### Phase 5 — Reconciliation

- Implement provider billing imports.
- Add matching and variance detection.
- Implement adjustment workflows.
- Add reconciliation dashboards.

### Phase 6 — Advanced FinOps

- Forecasting.
- Cost anomaly detection.
- Optimization recommendations.
- Chargeback integration.
- Shared infrastructure allocation.

## 25. Definition of Done

INT-024 is implementation-ready when:

- Usage events have a stable, versioned contract.
- Metering is idempotent.
- Raw usage is preserved independently of pricing.
- Pricing definitions are versioned and immutable.
- Cost calculations are deterministic.
- Financial precision is verified through tests.
- Costs can be attributed to the required entities.
- Budgets can be enforced during execution.
- Concurrent budget reservations are safe.
- Tenant financial isolation is verified.
- Provider estimates and actual billing are distinguishable.
- Financial adjustments are auditable.
- Operational and financial metrics are available.
- APIs and frontend workflows are documented.
- Integration with central FinOps is defined.

## 26. Architecture decisions

### ADR-024-001 — Separate usage from calculated cost

Raw usage events are the source of truth for observed consumption. Cost records are derived, versioned records.

### ADR-024-002 — Version pricing definitions

Historical costs must preserve the pricing version used during calculation.

### ADR-024-003 — Use decimal arithmetic

Financial values must not rely on binary floating-point calculations.

### ADR-024-004 — Enforce budgets during execution

Budget controls must participate in execution admission and runtime governance.

### ADR-024-005 — Separate platform estimates from provider invoices

Provider billing evidence must be retained independently from platform-generated estimates.

### ADR-024-006 — Start with showback

Showback is the initial financial reporting capability. Chargeback requires separate governance and finance integration.

### ADR-024-007 — Integrate with central FinOps

The integration cost domain owns integration usage and cost attribution, while central FinOps provides consolidated platform financial visibility.

## 27. Open decisions

The following decisions require validation before implementation:

1. Which provider billing formats must be supported first?
2. Which currency is the platform reporting default?
3. Which FX source and conversion policy should be used?
4. Should pricing be managed centrally, per tenant, or through a hybrid model?
5. Which budget scopes are mandatory for the first release?
6. What should happen to already-running executions when a hard budget is reached?
7. Which ERP or financial systems require chargeback integration?
8. What retention periods apply to financial usage and billing evidence?
9. What allocation methodology should be used for shared infrastructure?
10. Should tenant-level customer billing be included in the product roadmap?

## 28. Final architecture decision

The Agent Harness platform will implement integration cost management as a dedicated financial governance domain.

The architecture will separate:

- Raw usage metering.
- Versioned pricing.
- Deterministic cost calculation.
- Cost allocation.
- Budget enforcement.
- Provider billing reconciliation.
- Showback and chargeback.

The platform will preserve immutable usage history and pricing provenance, enforce financial controls during execution, and provide auditable cost information across tenants and organizational boundaries.

**The central architectural principle is that every integration cost must be explainable, attributable, reproducible, and governed.**
