# Agent Harness Frontend Cost Management & FinOps Implementation

**Document ID:** DOC-115  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Cost Management and FinOps

---

# 1. Purpose

This document defines the frontend implementation for Cost Management and FinOps in Agent Harness.

The module provides centralized financial visibility and control over platform resource consumption.

Users must be able to:

- Monitor total platform consumption.
- Analyze LLM usage and costs.
- Track execution-level costs.
- Attribute costs to tenants, projects, agents, and workflows.
- Configure budgets and quotas.
- Monitor budget consumption.
- Receive budget alerts.
- Analyze model consumption.
- Compare provider and model costs.
- Identify expensive executions.
- Review cost optimization recommendations.
- Forecast future consumption.
- Generate financial reports.
- Support showback and future chargeback processes.

The module must support both technical and financial stakeholders.

# 2. Architectural Principles

1. Cost tracking is a first-class platform capability.
2. Every usage event must be attributable to a relevant execution context.
3. Raw usage data must be retained independently from calculated costs.
4. Pricing information must be versioned.
5. Estimated costs must be distinguished from reconciled provider billing.
6. Budgets must be enforced during execution, not only reported afterward.
7. Cost controls must operate at multiple levels.
8. Cost optimization must preserve quality, reliability, and security.
9. Cost allocation must be transparent and explainable.
10. Financial information must be tenant-isolated.
11. The frontend must not independently calculate authoritative costs.
12. Budget enforcement must remain a backend responsibility.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/finops/
├── api/
│   ├── finops-api.ts
│   ├── usage-api.ts
│   ├── costs-api.ts
│   ├── budgets-api.ts
│   ├── quotas-api.ts
│   ├── forecasting-api.ts
│   └── optimization-api.ts
├── components/
│   ├── cost-summary-card.tsx
│   ├── usage-trend-chart.tsx
│   ├── cost-breakdown-chart.tsx
│   ├── cost-allocation-table.tsx
│   ├── execution-cost-details.tsx
│   ├── model-usage-table.tsx
│   ├── budget-card.tsx
│   ├── budget-progress.tsx
│   ├── quota-configuration-form.tsx
│   ├── budget-alert-list.tsx
│   ├── forecast-chart.tsx
│   ├── optimization-recommendation-card.tsx
│   └── billing-reconciliation-panel.tsx
├── hooks/
│   ├── use-finops-dashboard.ts
│   ├── use-usage.ts
│   ├── use-costs.ts
│   ├── use-budgets.ts
│   ├── use-quotas.ts
│   ├── use-forecasts.ts
│   └── use-optimization.ts
├── pages/
│   ├── finops-dashboard-page.tsx
│   ├── cost-explorer-page.tsx
│   ├── usage-explorer-page.tsx
│   ├── execution-costs-page.tsx
│   ├── model-usage-page.tsx
│   ├── cost-allocation-page.tsx
│   ├── budgets-page.tsx
│   ├── quota-management-page.tsx
│   ├── forecasting-page.tsx
│   ├── optimization-page.tsx
│   └── financial-reports-page.tsx
├── schemas/
├── types/
└── utils/
```

# 4. Main Navigation

Recommended navigation:

```text
Cost Management & FinOps
├── Overview
├── Cost Explorer
├── Usage Explorer
├── Execution Costs
├── Model Consumption
├── Cost Allocation
├── Budgets
├── Quotas
├── Forecasting
├── Optimization
└── Financial Reports
```

Navigation and data visibility must depend on the user's role and tenant permissions.

# 5. FinOps Dashboard

The dashboard provides a consolidated view of platform consumption and cost.

## 5.1 Summary metrics

Display:

- Total estimated cost.
- Reconciled provider cost.
- Total LLM consumption.
- Total execution count.
- Average cost per execution.
- Cost per successful execution.
- Infrastructure consumption.
- Active budgets.
- Budgets approaching limits.
- Forecasted monthly cost.

Every metric must display its reporting period and currency.

Estimated, reconciled, and forecasted values must be visually distinguished.

## 5.2 Dashboard filters

Support:

- Date range.
- Tenant.
- Project.
- Agent.
- Workflow.
- Execution.
- Model provider.
- Model.
- Environment.
- Cost category.

Filters must be applied server-side when appropriate.

## 5.3 Dashboard visualizations

Recommended charts:

- Cost over time.
- Consumption by model provider.
- Cost by agent.
- Cost by workflow.
- Cost by tenant.
- LLM versus infrastructure cost.
- Cost per successful execution.
- Budget consumption trends.

# 6. Cost Explorer

Cost Explorer provides detailed analysis of financial consumption.

## 6.1 Cost categories

Support:

| Category | Description |
|---|---|
| LLM | Input, output and cached token consumption |
| Embeddings | Embedding generation |
| Vector Search | Vector retrieval operations |
| Integration | External API and connector usage |
| Execution | Agent and workflow execution resources |
| Compute | Worker CPU and memory |
| Storage | Database and object storage |
| Network | Data transfer |
| Other | Additional platform services |

Do not assume every provider exposes the same billing dimensions.

## 6.2 Cost inventory

Recommended columns:

| Column | Description |
|---|---|
| Date | Usage date |
| Tenant | Tenant attribution |
| Project | Project attribution |
| Agent | Agent attribution |
| Workflow | Workflow attribution |
| Provider | Resource provider |
| Resource | Model or service |
| Quantity | Consumed quantity |
| Unit | Usage unit |
| Estimated cost | Calculated cost |
| Billing status | Estimated or reconciled |

## 6.3 Cost details

Each cost record should expose:

- Usage event reference.
- Resource type.
- Quantity.
- Unit.
- Pricing version.
- Currency.
- Calculated cost.
- Attribution context.
- Calculation timestamp.
- Reconciliation status.

The frontend must not recalculate authoritative cost using hardcoded model prices.

# 7. Usage Explorer

Usage Explorer provides visibility into raw resource consumption.

## 7.1 Usage dimensions

Track:

- Input tokens.
- Output tokens.
- Cached input tokens.
- Embedding tokens.
- Number of LLM calls.
- Tool calls.
- Integration API calls.
- Agent iterations.
- Workflow executions.
- Execution duration.
- CPU consumption.
- Memory consumption.
- Storage consumption.
- Data transfer.

## 7.2 Usage inventory

Display:

- Usage event ID.
- Event timestamp.
- Tenant.
- Project.
- Agent.
- Workflow.
- Execution.
- Provider.
- Model.
- Resource category.
- Quantity.
- Unit.

Usage events should remain independently accessible even when pricing information changes.

# 8. Execution Cost Analysis

Execution Costs provides detailed financial visibility for individual executions.

## 8.1 Execution cost overview

Display:

- Execution ID.
- Agent.
- Workflow.
- Start timestamp.
- Duration.
- Total estimated cost.
- LLM cost.
- Integration cost.
- Infrastructure cost.
- Token consumption.
- Execution outcome.

## 8.2 Cost breakdown

Provide a breakdown by execution activity.

Example:

```text
Execution: EX-1001

Developer Agent
  LLM calls             $0.12
  Tool operations       $0.03
  Compute allocation    $0.02

Review Agent
  LLM calls             $0.08
  Tool operations       $0.01
  Compute allocation    $0.01

Total                   $0.27
```

Values are illustrative.

## 8.3 Trace integration

The frontend should allow navigation from an execution cost record to its corresponding execution trace.

The trace should expose cost information for:

- Agent invocation.
- LLM call.
- Tool call.
- Workflow stage.
- Integration operation.

This creates a connection between operational observability and financial attribution.

# 9. Model Consumption

The Model Consumption page provides visibility into LLM usage.

## 9.1 Model inventory

Display:

- Provider.
- Model.
- Model profile.
- Input tokens.
- Output tokens.
- Cached tokens.
- Number of requests.
- Average latency.
- Estimated cost.
- Failure rate.

## 9.2 Model comparison

Support comparison across:

- Providers.
- Models.
- Agent versions.
- Workflows.
- Evaluation periods.

Comparison dimensions:

- Cost per request.
- Cost per successful execution.
- Latency.
- Token consumption.
- Reliability.
- Evaluation quality.

A lower-cost model must not automatically be recommended if it fails quality, security, or capability requirements.

## 9.3 Model routing optimization

Display recommendations for:

- Routing simple tasks to lower-cost models.
- Reducing unnecessary context.
- Reusing cached responses where safe.
- Reducing repeated LLM calls.
- Optimizing model selection.

Model changes must be validated through the Evaluation and Continuous Improvement process.

# 10. Cost Allocation

Cost Allocation provides attribution of resource consumption.

## 10.1 Allocation dimensions

Support allocation by:

- Platform.
- Tenant.
- Business unit.
- Project.
- User.
- Agent.
- Workflow.
- Execution.
- Environment.

## 10.2 Allocation view

Recommended columns:

| Dimension | Name | Usage | Estimated cost | Percentage |
|---|---|---:|---:|---:|
| Tenant | Tenant A | 1,000 runs | $250 | 40% |
| Tenant | Tenant B | 800 runs | $180 | 29% |
| Tenant | Tenant C | 600 runs | $190 | 31% |

Values are illustrative.

## 10.3 Allocation methodology

The backend must define and expose the allocation methodology.

Examples:

- Direct attribution.
- Usage-based allocation.
- Shared infrastructure allocation.
- Proportional allocation.

The frontend must display the methodology used and distinguish direct from allocated costs.

# 11. Budget Management

Budget Management provides financial controls at multiple levels.

## 11.1 Budget scopes

Support budgets for:

- Platform.
- Tenant.
- Project.
- Agent.
- Workflow.
- User.

## 11.2 Budget configuration

Authorized users should be able to configure:

- Budget name.
- Scope.
- Amount.
- Currency.
- Period.
- Start date.
- End date.
- Warning threshold.
- Hard-limit behavior.
- Notification recipients.

Budget configuration must be validated by the backend.

## 11.3 Budget dashboard

Display:

- Configured budget.
- Actual consumption.
- Reserved consumption.
- Available budget.
- Forecasted consumption.
- Percentage consumed.
- Current status.

Distinguish actual, reserved, and forecasted values.

## 11.4 Budget states

Recommended states:

- Healthy.
- Warning.
- Critical.
- Exhausted.
- Suspended.
- Expired.

Thresholds are defined by backend policy.

# 12. Quota Management

Budgets control financial consumption. Quotas control resource consumption.

The frontend must distinguish them.

## 12.1 Quota dimensions

Examples:

- Maximum concurrent executions.
- Maximum daily executions.
- Maximum tokens per execution.
- Maximum tokens per tenant.
- Maximum tool calls.
- Maximum execution duration.
- Maximum integration requests.
- Maximum storage consumption.

## 12.2 Quota configuration

Display:

- Quota name.
- Scope.
- Resource.
- Limit.
- Current usage.
- Reset period.
- Enforcement mode.
- Status.

Quota updates must follow authorization and release governance.

# 13. Budget Alerts

Display alerts for:

- Budget approaching threshold.
- Budget exceeded.
- Forecasted budget exhaustion.
- Unexpected consumption spike.
- Unusual model consumption.
- Repeated expensive executions.

Each alert should contain:

- Alert ID.
- Scope.
- Threshold.
- Current consumption.
- Timestamp.
- Severity.
- Recommended action.
- Acknowledgement status.

Alert acknowledgement must not modify the underlying budget or enforcement state.

# 14. Forecasting

Forecasting provides estimated future financial consumption.

## 14.1 Forecast dimensions

Support forecasts by:

- Platform.
- Tenant.
- Project.
- Agent.
- Workflow.
- Model provider.

## 14.2 Forecast visualization

Display:

- Historical consumption.
- Current consumption.
- Forecasted consumption.
- Forecast range or uncertainty.
- Budget threshold.
- Forecast horizon.

## 14.3 Forecast methodology

The backend must expose the forecasting methodology and its limitations.

The frontend should identify:

- Forecast model.
- Historical period.
- Forecast period.
- Confidence or uncertainty information.
- Last calculation timestamp.

Forecasts must not be presented as guaranteed future costs.

# 15. Optimization Recommendations

The Optimization page provides recommendations for reducing unnecessary consumption.

Examples:

- Reduce agent iteration count.
- Select a lower-cost compatible model.
- Reduce prompt context.
- Improve retrieval efficiency.
- Reduce duplicate tool calls.
- Cache reusable results.
- Reduce failed workflow retries.
- Optimize parallel execution.
- Identify unusually expensive agents.

Each recommendation should display:

- Recommendation ID.
- Target.
- Current consumption.
- Proposed optimization.
- Estimated savings.
- Expected impact.
- Quality considerations.
- Security considerations.
- Evidence.
- Status.

## 15.1 Recommendation lifecycle

```text
IDENTIFIED
  |
  v
UNDER_REVIEW
  |
  v
ACCEPTED
  |
  v
CANDIDATE_CREATED
  |
  v
EVALUATED
  |
  v
APPROVED
  |
  v
RELEASED
  |
  v
SAVINGS_MONITORED
```

Recommendations must not automatically change production configurations.

Changes affecting agent behavior must follow DOC-114.

# 16. Billing Reconciliation

Provider-reported billing may differ from platform estimates.

The frontend must distinguish:

- Platform-estimated cost.
- Provider-reported cost.
- Reconciled cost.
- Unreconciled cost.
- Billing discrepancy.

Display:

- Billing period.
- Provider.
- Imported billing record.
- Associated usage records.
- Reconciliation status.
- Difference.
- Reconciliation timestamp.

Provider invoices and billing exports must be processed by backend services.

The frontend must not claim that estimates represent final invoices.

# 17. Financial Reports

The module should support reports for:

- Platform consumption.
- Tenant consumption.
- Project cost allocation.
- Agent cost analysis.
- Workflow cost analysis.
- Model usage.
- Budget consumption.
- Quota utilization.
- Optimization savings.
- Billing reconciliation.

Support controlled exports such as CSV and PDF, subject to permissions.

Exports must respect tenant isolation and data classification.

# 18. Showback and Chargeback

The initial implementation should prioritize showback.

Showback provides visibility into consumption and allocated costs without necessarily generating financial invoices.

Chargeback may be introduced later when the organization has validated:

- Pricing methodology.
- Allocation methodology.
- Billing reconciliation.
- Financial ownership.
- Dispute management.
- Customer agreements.

The frontend must clearly identify whether figures are informational, allocated, estimated, or financially reconciled.

# 19. Real-Time Updates

Use the centralized SSE infrastructure defined in DOC-106.

Supported events:

- Usage event recorded.
- Budget threshold reached.
- Budget exhausted.
- Quota exceeded.
- Cost spike detected.
- Forecast updated.
- Reconciliation completed.
- Optimization recommendation created.

The frontend must reconcile event updates with authoritative backend data.

# 20. API Integration

Illustrative endpoints:

```http
GET    /api/v1/finops/dashboard

GET    /api/v1/usage
GET    /api/v1/usage/{usage_event_id}

GET    /api/v1/costs
GET    /api/v1/costs/{cost_record_id}
GET    /api/v1/executions/{execution_id}/costs

GET    /api/v1/finops/model-consumption
GET    /api/v1/finops/cost-allocation

GET    /api/v1/budgets
POST   /api/v1/budgets
GET    /api/v1/budgets/{budget_id}
PATCH  /api/v1/budgets/{budget_id}

GET    /api/v1/quotas
POST   /api/v1/quotas
PATCH  /api/v1/quotas/{quota_id}

GET    /api/v1/finops/forecasts
GET    /api/v1/finops/optimization-recommendations

GET    /api/v1/finops/billing-reconciliation
GET    /api/v1/finops/reports
```

These endpoints are illustrative and must be aligned with DOC-100.

All mutations must use backend authorization, concurrency controls, idempotency, and audit mechanisms.

# 21. Frontend State Management

Use TanStack Query for:

- FinOps dashboard.
- Usage records.
- Cost records.
- Execution cost breakdowns.
- Model consumption.
- Cost allocation.
- Budgets.
- Quotas.
- Forecasts.
- Optimization recommendations.
- Billing reconciliation.

Use Zustand for:

- Date range.
- Cost filters.
- Allocation dimensions.
- Selected report configuration.

Use React Hook Form and Zod for:

- Budget creation.
- Quota configuration.
- Report filters.

Do not calculate authoritative billing amounts in the frontend.

# 22. Error Handling

The frontend must handle:

- Missing usage data.
- Delayed cost calculation.
- Pricing version unavailable.
- Budget update conflict.
- Quota configuration failure.
- Forecast calculation failure.
- Billing import failure.
- Reconciliation discrepancy.
- Unauthorized financial data access.

Use the standardized error model defined in DOC-108.

Missing cost data must not be displayed as zero cost.

# 23. Security and Privacy

The frontend must enforce presentation-level restrictions for:

- Tenant financial information.
- Cross-tenant cost allocation.
- Provider billing records.
- User-level consumption.
- Budget configuration.
- Quota administration.
- Financial report exports.

Additional requirements:

- Tenant isolation.
- Permission-aware reports.
- Secure export generation.
- Audit history for budget and quota changes.
- No exposure of provider credentials.
- No unrestricted access to raw usage payloads.

The backend remains responsible for authoritative authorization and budget enforcement.

# 24. Testing Strategy

## Unit tests

- Currency formatting.
- Cost status mapping.
- Budget consumption presentation.
- Quota status mapping.
- Forecast visualization.
- Cost allocation presentation.

## Component tests

- Cost summary cards.
- Usage charts.
- Cost breakdown.
- Model consumption table.
- Budget cards.
- Quota forms.
- Forecast chart.
- Optimization recommendations.
- Billing reconciliation panel.

## Integration tests

- Cost retrieval.
- Usage retrieval.
- Execution cost breakdown.
- Budget creation and update.
- Quota configuration.
- Forecast retrieval.
- Optimization recommendation retrieval.
- Billing reconciliation retrieval.

## End-to-end tests

1. Open the FinOps dashboard.
2. Inspect cost trends.
3. Filter costs by tenant.
4. Inspect an execution cost breakdown.
5. Review model consumption.
6. Configure a budget.
7. Configure a quota.
8. Receive a budget threshold notification.
9. Review a forecast.
10. Inspect an optimization recommendation.
11. Review billing reconciliation.
12. Export an authorized financial report.

## Security tests

- Cross-tenant financial data access.
- Unauthorized budget modification.
- Unauthorized quota modification.
- Financial export access control.
- Cost record tampering.
- Incorrect currency handling.
- Missing usage data represented as zero.

# 25. Frontend Requirements

| ID | Requirement |
|---|---|
| FIN-FE-001 | Provide a FinOps dashboard |
| FIN-FE-002 | Provide cost exploration |
| FIN-FE-003 | Provide usage exploration |
| FIN-FE-004 | Display execution cost breakdowns |
| FIN-FE-005 | Display model consumption |
| FIN-FE-006 | Support cost allocation analysis |
| FIN-FE-007 | Support budget management |
| FIN-FE-008 | Support quota management |
| FIN-FE-009 | Display budget alerts |
| FIN-FE-010 | Provide cost forecasting |
| FIN-FE-011 | Display optimization recommendations |
| FIN-FE-012 | Display billing reconciliation |
| FIN-FE-013 | Support financial reports |
| FIN-FE-014 | Distinguish estimated and reconciled costs |
| FIN-FE-015 | Display pricing version information |
| FIN-FE-016 | Display direct and allocated costs separately |
| FIN-FE-017 | Support real-time budget updates |
| FIN-FE-018 | Enforce tenant financial data isolation |
| FIN-FE-019 | Prevent unauthorized budget changes |
| FIN-FE-020 | Prevent unauthorized quota changes |
| FIN-FE-021 | Support secure report exports |
| FIN-FE-022 | Preserve cost attribution provenance |
| FIN-FE-023 | Distinguish missing cost data from zero |
| FIN-FE-024 | Support accessible financial dashboards |

# 26. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| FIN-FE-01 | FinOps Dashboard | Cost overview |
| FIN-FE-02 | Cost Explorer | Cost analysis |
| FIN-FE-03 | Usage Explorer | Raw usage analysis |
| FIN-FE-04 | Execution Costs | Execution-level attribution |
| FIN-FE-05 | Model Consumption | Provider and model analysis |
| FIN-FE-06 | Cost Allocation | Tenant and project allocation |
| FIN-FE-07 | Budget Management | Budget administration |
| FIN-FE-08 | Quota Management | Resource quota administration |
| FIN-FE-09 | Budget Alerts | Threshold notifications |
| FIN-FE-10 | Forecasting | Future consumption estimates |
| FIN-FE-11 | Optimization | Cost optimization recommendations |
| FIN-FE-12 | Billing Reconciliation | Provider billing comparison |
| FIN-FE-13 | Financial Reports | Controlled reporting |
| FIN-FE-14 | Security | Financial access controls |
| FIN-FE-15 | Testing | FinOps quality validation |

# 27. Definition of Done

The implementation is complete when:

- FinOps dashboard is available.
- Cost Explorer is available.
- Usage Explorer is available.
- Execution-level cost attribution is visible.
- Model consumption can be analyzed.
- Cost allocation is available.
- Budgets can be configured.
- Quotas can be configured.
- Budget alerts are visible.
- Forecasts are available with uncertainty information.
- Optimization recommendations are available.
- Billing reconciliation status is visible.
- Financial reports can be generated securely.
- Estimated and reconciled costs are clearly distinguished.
- Tenant isolation is verified.
- Budget and quota enforcement remain backend-controlled.
- Security and accessibility tests pass.

# 28. Architecture Decisions to Confirm

1. **ADR-FIN-FE-01:** Cost visualization and reporting model.
2. **ADR-FIN-FE-02:** Budget configuration and approval experience.
3. **ADR-FIN-FE-03:** Cost allocation methodology presentation.
4. **ADR-FIN-FE-04:** Forecast visualization and uncertainty representation.
5. **ADR-FIN-FE-05:** Optimization recommendation workflow.
6. **ADR-FIN-FE-06:** Showback and future chargeback experience.

# 29. Final Architecture Decision

Agent Harness will provide a dedicated Cost Management and FinOps frontend module.

The module will provide cost visibility, resource consumption analysis, budget administration, quota management, forecasting, optimization recommendations, and financial reporting.

Cost attribution and calculation will remain backend responsibilities.

Budgets and quotas must be enforced during execution through the platform's admission control and execution governance mechanisms.

**The platform must know the financial implications of an execution before, during, and after it runs—not merely report its cost afterward.**
