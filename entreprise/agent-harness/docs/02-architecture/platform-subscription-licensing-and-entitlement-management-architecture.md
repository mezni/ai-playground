# Platform Subscription, Licensing & Entitlement Management Architecture

**Document ID:** DOC-83  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Platform Administration & Commercial Management  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for subscription, licensing, and entitlement management within the Agent Harness.

The platform must support configurable commercial models while ensuring that subscription rules are enforced consistently across the frontend, APIs, runtime, workflow engine, integrations, and resource management services.

The objectives are to:

- Define subscription plans and service tiers.
- Manage tenant subscriptions.
- Define feature entitlements.
- Manage usage-based entitlements.
- Support license assignment where applicable.
- Enforce subscription status and expiration.
- Integrate with external billing systems.
- Support subscription upgrades and downgrades.
- Provide entitlement visibility to tenant administrators.
- Maintain auditability of commercial changes.

## 2. Scope

The subscription and entitlement domain includes:

| Capability | Responsibility |
|---|---|
| Product catalog | Define commercial products and plans |
| Subscription management | Manage tenant subscriptions |
| Entitlement management | Define allowed platform capabilities |
| License management | Assign user, agent, or capacity licenses |
| Usage allowances | Define included consumption |
| Quota integration | Coordinate usage limits |
| Subscription lifecycle | Trial, active, suspended, expired, cancelled |
| Billing integration | Exchange commercial and usage information |
| Commercial reporting | Provide subscription and consumption visibility |

This architecture does not implement a payment processor or replace the FinOps domain.

## 3. Core Concepts

### 3.1 Product

A product represents a commercial offering.

Examples:

- Agent Harness Platform.
- Enterprise Agent Execution.
- Advanced Evaluation.
- Dedicated Regional Deployment.

### 3.2 Subscription Plan

A plan defines the commercial package available to a tenant.

Examples:

- Starter.
- Professional.
- Enterprise.
- Dedicated Enterprise.

A plan may define:

- Included features.
- Usage allowances.
- User limits.
- Agent limits.
- Workflow limits.
- Support level.
- Availability objectives.
- Deployment model.

Plan names and limits are commercial configuration, not hardcoded application logic.

### 3.3 Subscription

A subscription represents a tenant's agreement to use a product under a specific plan.

A subscription contains:

- Subscription ID.
- Tenant ID.
- Product ID.
- Plan ID and version.
- Status.
- Start date.
- Renewal date.
- Expiration date.
- Billing reference.
- Commercial terms.
- Assigned entitlements.

### 3.4 Entitlement

An entitlement represents permission to use a specific commercial capability.

Examples:

- Use workflow designer.
- Use advanced evaluation.
- Register custom agents.
- Connect enterprise integrations.
- Use dedicated execution workers.
- Access multi-region deployment.

Entitlements are evaluated by platform services before the relevant capability is provided.

### 3.5 License

A license is an allocation of a commercial right to a specific subject.

Possible subjects:

- Named user.
- Tenant.
- Agent capacity.
- Concurrent execution capacity.
- Feature allocation.

Not every platform capability requires a named-user license. The licensing model must support multiple commercial dimensions.

### 3.6 Quota

A quota limits consumption of an allowed resource.

Examples:

- Maximum concurrent executions.
- Monthly token allowance.
- Storage capacity.
- Tool calls.
- API requests.

A quota does not grant access to a feature.

### 3.7 Budget

A budget represents a financial spending limit or target.

Examples:

- Monthly LLM budget.
- Project budget.
- Tenant execution budget.

Budgets are owned by FinOps and cost management.

## 4. Relationship Between Commercial Controls

The platform must keep the following concepts separate.

| Concept | Question Answered | Example |
|---|---|---|
| Subscription | What commercial agreement is active? | Enterprise plan |
| Entitlement | Is the capability included or purchased? | Advanced evaluation enabled |
| License | Who or what may consume the licensed right? | 100 named users |
| Quota | How much resource consumption is permitted? | 50 concurrent executions |
| Budget | How much spending is permitted? | Monthly execution budget |
| Authorization | Is this identity allowed to perform this operation? | User may create workflows |

A request should pass all relevant controls.

Example:

A user attempts to execute a workflow.

1. Tenant subscription must be active.
2. Workflow execution entitlement must be enabled.
3. User must have the required role and resource permission.
4. Tenant execution quota must permit the request.
5. Budget policy must permit additional consumption.
6. Runtime and security policies must permit execution.

Passing one check does not imply passing the others.

## 5. Commercial Architecture

```mermaid
flowchart TD
    CATALOG["Product and Plan Catalog"]
    SUBSCRIPTION["Subscription Management"]
    ENTITLEMENT["Entitlement Service"]
    LICENSE["License Allocation"]
    BILLING["External Billing System"]
    USAGE["Usage Metering"]
    QUOTA["Quota Management"]
    BUDGET["FinOps and Budget Management"]

    REQUEST["Platform Feature Request"]
    GATE["Entitlement and Access Evaluation"]
    IAM["IAM and Authorization"]
    RUNTIME["Platform Capability"]

    CATALOG --> SUBSCRIPTION
    BILLING <--> SUBSCRIPTION
    SUBSCRIPTION --> ENTITLEMENT
    SUBSCRIPTION --> LICENSE
    USAGE --> BILLING
    ENTITLEMENT --> GATE
    LICENSE --> GATE
    GATE --> IAM
    IAM --> QUOTA
    QUOTA --> BUDGET
    BUDGET --> RUNTIME
    REQUEST --> GATE
```

The diagram represents logical interactions. Commercial billing, entitlement evaluation, authorization, and resource enforcement remain separate responsibilities.

## 6. Product and Plan Catalog

The catalog defines available commercial offerings.

### 6.1 Catalog Structure

```text
Product Catalog
  └── Product
       └── Plan
            ├── Feature Entitlements
            ├── Usage Allowances
            ├── License Rules
            ├── Support Level
            ├── Availability Tier
            └── Commercial Terms
```

### 6.2 Plan Configuration

Plans must be versioned.

A published plan version must be immutable.

Changes to a plan must create a new version.

Existing subscriptions should not silently inherit new commercial terms unless an explicit migration or renewal policy applies.

Example:

```yaml
product:
  code: agent-harness
  name: Agent Harness Platform

plan:
  code: enterprise
  version: "1.0"
  status: published

  features:
    workflow_designer: true
    advanced_evaluation: true
    custom_agents: true
    enterprise_integrations: true
    dedicated_workers: true
    multi_region: false

  limits:
    named_users: 500
    registered_agents: 200
    concurrent_executions: 100
    monthly_tokens: 100000000
    storage_gb: 1000

  support:
    level: enterprise
```

Values are illustrative. Actual plans and limits are commercial decisions.

### 6.3 Feature Catalog

Each feature must have a stable identifier.

Examples:

```text
platform.dashboard
platform.agent_management
platform.workflow_designer
platform.execution_console
platform.advanced_evaluation
platform.enterprise_integrations
platform.dedicated_workers
platform.multi_region
platform.advanced_finops
platform.audit_export
```

Feature identifiers must remain stable across frontend and backend implementations.

## 7. Subscription Lifecycle

Supported subscription states:

| State | Description |
|---|---|
| DRAFT | Subscription being prepared |
| PENDING_APPROVAL | Awaiting commercial approval |
| PENDING_ACTIVATION | Approved but not active |
| TRIAL | Trial access |
| ACTIVE | Subscription active |
| PAST_DUE | Payment or billing issue |
| SUSPENDED | Access restricted |
| EXPIRED | Subscription period ended |
| CANCELLED | Subscription terminated |
| TERMINATED | Commercial relationship closed |

Lifecycle transitions must be authorized and audited.

### 7.1 Subscription Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL
    PENDING_APPROVAL --> PENDING_ACTIVATION
    PENDING_APPROVAL --> DRAFT
    PENDING_ACTIVATION --> TRIAL
    PENDING_ACTIVATION --> ACTIVE
    TRIAL --> ACTIVE
    TRIAL --> EXPIRED
    ACTIVE --> PAST_DUE
    PAST_DUE --> ACTIVE
    ACTIVE --> SUSPENDED
    PAST_DUE --> SUSPENDED
    ACTIVE --> CANCELLED
    ACTIVE --> EXPIRED
    SUSPENDED --> ACTIVE
    SUSPENDED --> TERMINATED
    CANCELLED --> TERMINATED
    EXPIRED --> TERMINATED
```

A subscription may have scheduled start and end dates. Time-based transitions must use a trusted platform clock.

### 7.2 Suspension Policy

Subscription suspension must define its effect on:

- New execution admission.
- Existing workflows.
- Human approval tasks.
- Read-only access.
- Artifact retrieval.
- Data export.
- Administrative access.
- Scheduled workflows.
- Integration credentials.

Commercial suspension must not automatically delete tenant data or override retention obligations.

Emergency security suspension remains a separate security control.

## 8. Entitlement Management

The Entitlement Service is the authoritative source for commercial feature availability.

### 8.1 Entitlement Types

| Type | Description | Example |
|---|---|---|
| Boolean | Feature enabled or disabled | Multi-region enabled |
| Quantity | Maximum count | 200 agents |
| Capacity | Concurrent resource allowance | 100 executions |
| Usage | Consumption allowance | Monthly tokens |
| Time-bound | Valid during a period | Trial feature |
| Scoped | Available for selected resources | Dedicated worker pool |

### 8.2 Entitlement Evaluation

An entitlement evaluation should consider:

- Tenant ID.
- Subscription ID.
- Product and plan version.
- Feature identifier.
- Entitlement scope.
- Effective date.
- Expiration date.
- License availability where applicable.
- Subscription status.
- Approved commercial overrides.

The evaluation response should include:

- Allowed or denied.
- Reason code.
- Effective limit where applicable.
- Subscription reference.
- Entitlement version.
- Evaluation timestamp.
- Expiration or cache validity.

### 8.3 Entitlement Decision Examples

| Condition | Result |
|---|---|
| Feature included in active plan | Allow |
| Feature not included | Deny |
| Subscription expired | Deny new licensed use |
| Subscription suspended | Apply suspension policy |
| Quantity limit reached | Deny additional allocation |
| Valid approved add-on | Allow |
| Entitlement service unavailable | Apply defined fail-safe behavior |

For new executions and other protected commercial operations, the platform should fail closed when entitlement status cannot be established.

Existing execution recovery should follow its pinned execution configuration and an explicit continuity policy. Commercial suspension must not cause unsafe replay or loss of durable state.

## 9. License Management

### 9.1 License Models

The platform may support:

- Named-user licenses.
- Tenant-wide licenses.
- Concurrent-user licenses.
- Agent capacity licenses.
- Execution capacity licenses.
- Feature add-ons.

The initial release should avoid implementing complex licensing models that are not required by the commercial offering.

### 9.2 License Assignment

A license assignment must contain:

- License assignment ID.
- Tenant ID.
- Subscription ID.
- License type.
- Subject type.
- Subject ID.
- Assignment timestamp.
- Expiration date.
- Assignment status.
- Assigning identity.

### 9.3 License Revocation

Revocation must consider:

- User deactivation.
- Subscription termination.
- Role changes.
- License reassignment.
- Contract changes.

Revoking a license must not automatically remove audit evidence or business records.

## 10. Usage Allowances and Quotas

Commercial usage allowances define what is included in the subscription.

Examples:

- Monthly LLM tokens.
- Monthly execution count.
- Concurrent workflows.
- Number of registered agents.
- Storage.
- API requests.

Usage metering remains owned by DOC-55.

Quota enforcement remains owned by the resource and runtime governance services.

The Entitlement Service provides the applicable commercial allowance.

### 10.1 Allowance Consumption

The platform must define:

- Measurement unit.
- Measurement period.
- Reset schedule.
- Rollover rules.
- Included consumption.
- Overage behavior.
- Grace period.
- Usage reconciliation.

Example:

A tenant may have an included monthly token allowance and an additional usage charge after exceeding that allowance.

The billing system determines commercial charges. The platform enforces the approved usage policy.

### 10.2 Overage Policies

Possible policies:

- Hard stop.
- Soft warning.
- Paid overage.
- Grace period.
- Approval-required overage.
- Automatic plan upgrade only with explicit commercial authorization.

Overage must never silently create a financial commitment that the tenant has not authorized.

## 11. Subscription Upgrades and Downgrades

### 11.1 Upgrade

An upgrade may add:

- Features.
- Capacity.
- User licenses.
- Usage allowances.
- Support entitlements.
- Deployment options.

Upgrade workflow:

1. Receive upgrade request.
2. Validate authority.
3. Calculate commercial impact.
4. Obtain required approval.
5. Update subscription.
6. Publish new entitlement version.
7. Reconcile quotas and licenses.
8. Notify tenant administrators.
9. Record audit evidence.

### 11.2 Downgrade

A downgrade may reduce:

- Feature access.
- Capacity.
- License count.
- Usage allowances.
- Support tier.

Before applying a downgrade, evaluate existing resource consumption.

Example:

If a tenant currently has 150 registered agents but the new plan permits 50, the platform must not silently delete 100 agents.

It should:

- Notify the tenant.
- Identify affected resources.
- Define a transition period.
- Prevent prohibited new allocations.
- Preserve existing data.
- Apply an approved migration or deactivation policy.

### 11.3 Scheduled Changes

Subscriptions may have future-dated changes.

The platform must record:

- Current plan.
- Target plan.
- Effective date.
- Change reason.
- Approval.
- Expected impact.

## 12. Billing Integration

The Agent Harness should integrate with external billing systems rather than implement a complete billing engine in the platform.

### 12.1 Responsibilities

The Agent Harness owns:

- Subscription references.
- Entitlement state.
- Usage measurement integration.
- Quota configuration.
- Subscription lifecycle enforcement.
- Commercial audit records.

The billing provider owns, according to the selected integration model:

- Invoicing.
- Payment processing.
- Tax calculation.
- Payment reconciliation.
- Customer payment methods.

### 12.2 Billing Integration Flow

```mermaid
sequenceDiagram
    participant T as Tenant Administrator
    participant CP as Control Plane
    participant SM as Subscription Service
    participant B as Billing Provider
    participant ES as Entitlement Service

    T->>CP: Request plan upgrade
    CP->>SM: Validate upgrade
    SM->>B: Create or update commercial agreement
    B-->>SM: Billing confirmation
    SM->>ES: Publish new entitlement version
    ES-->>SM: Entitlements activated
    SM-->>CP: Upgrade completed
    CP-->>T: Display updated plan
```

External billing events must be authenticated, deduplicated, and processed asynchronously where appropriate.

### 12.3 Billing Reconciliation

The platform should periodically reconcile:

- Subscription status.
- Plan version.
- Billing period.
- Payment status.
- Usage totals.
- Entitlement state.

A billing webhook must not directly modify protected platform state without validation.

## 13. Authorization and Entitlement Enforcement

Entitlements are not a replacement for IAM or authorization.

The request path must evaluate relevant controls.

```mermaid
flowchart TD
    REQUEST["Feature or Resource Request"]
    AUTHN["Authenticate Identity"]
    TENANT["Resolve Trusted Tenant Context"]
    SUB["Validate Subscription"]
    ENT["Evaluate Entitlement"]
    IAM["Evaluate RBAC and ABAC"]
    QUOTA["Check Resource Quota"]
    BUDGET["Check Budget Policy"]
    POLICY["Evaluate Security and Governance Policies"]
    EXECUTE["Execute Capability"]
    DENY["Reject with Reason Code"]

    REQUEST --> AUTHN
    AUTHN --> TENANT
    TENANT --> SUB
    SUB --> ENT
    ENT --> IAM
    IAM --> QUOTA
    QUOTA --> BUDGET
    BUDGET --> POLICY
    POLICY --> EXECUTE

    AUTHN --> DENY
    TENANT --> DENY
    SUB --> DENY
    ENT --> DENY
    IAM --> DENY
    QUOTA --> DENY
    BUDGET --> DENY
    POLICY --> DENY
```

The exact evaluation order may vary by operation, but every applicable control must be enforced.

### 13.1 Enforcement Locations

Entitlements must be checked at appropriate enforcement boundaries:

- API service.
- Backend domain service.
- Agent registration service.
- Workflow registration service.
- Execution admission service.
- Integration provisioning service.
- Administrative service.
- Feature-specific backend service.

Frontend feature visibility is only a usability mechanism. It is not a security boundary.

### 13.2 Cache Management

Entitlement results may be cached to reduce evaluation latency.

Cache keys must include:

- Tenant ID.
- Subscription ID.
- Feature ID.
- Entitlement version.
- Relevant scope.

Cache invalidation must occur after:

- Plan changes.
- Subscription suspension.
- Entitlement modification.
- License revocation.
- Commercial overrides.
- Subscription expiration.

High-risk operations must validate current entitlement state or use a sufficiently short and explicitly approved validity window.

## 14. Frontend Architecture

The Administration module should include a Commercial Management area.

### 14.1 Subscription Overview

- Current plan.
- Subscription status.
- Renewal date.
- Billing period.
- Included features.
- Usage allowances.
- Current consumption.

### 14.2 Plan Catalog

- Available plans.
- Feature comparison.
- Capacity comparison.
- Support levels.
- Add-ons.
- Commercial terms where authorized.

### 14.3 Entitlement Management

- Enabled features.
- Quantity entitlements.
- Usage allowances.
- Effective dates.
- Entitlement history.
- Approved overrides.

### 14.4 License Management

- Assigned licenses.
- Available licenses.
- Assignment history.
- Expiration.
- Revocation.

### 14.5 Usage and Billing

- Usage by category.
- Allowance consumption.
- Overage information.
- Billing references.
- Reconciliation status.

### 14.6 Administrative Controls

- Upgrade and downgrade requests.
- Subscription suspension.
- Renewal management.
- Commercial audit history.

Payment card details should remain with the approved payment provider. The platform should not store payment credentials unless there is an explicitly approved and appropriately secured requirement.

## 15. Backend Architecture

Proposed logical module:

```text
backend/src/agent_harness/
└── commercial_management/
    ├── domain/
    │   ├── product.py
    │   ├── plan.py
    │   ├── subscription.py
    │   ├── entitlement.py
    │   ├── license.py
    │   └── commercial_event.py
    ├── catalog/
    │   ├── product_catalog.py
    │   └── plan_catalog.py
    ├── subscriptions/
    │   ├── subscription_service.py
    │   └── subscription_lifecycle.py
    ├── entitlements/
    │   ├── entitlement_service.py
    │   ├── entitlement_evaluator.py
    │   └── entitlement_cache.py
    ├── licensing/
    │   ├── license_service.py
    │   └── license_assignment.py
    ├── usage/
    │   └── allowance_service.py
    ├── billing/
    │   ├── billing_provider.py
    │   ├── billing_webhook_handler.py
    │   └── billing_reconciliation.py
    ├── changes/
    │   └── subscription_change_service.py
    └── audit/
        └── commercial_audit_service.py
```

### 15.1 Architectural Boundaries

| Component | Responsibility |
|---|---|
| Product Catalog | Commercial product and plan definitions |
| Subscription Service | Subscription lifecycle |
| Entitlement Service | Effective feature and capacity rights |
| License Service | License allocation |
| Usage Metering | Actual consumption |
| Quota Service | Resource enforcement |
| FinOps | Cost calculation and budget management |
| Billing Adapter | External billing integration |
| IAM | User and service authorization |

No single service should own all these responsibilities.

## 16. Data Model

Core entities:

### Product

- id
- code
- name
- status

### Plan

- id
- product_id
- code
- version
- status
- published_at

### PlanEntitlement

- id
- plan_id
- feature_code
- entitlement_type
- configured_value

### Subscription

- id
- tenant_id
- product_id
- plan_id
- plan_version
- status
- start_at
- end_at
- renewal_at
- billing_reference

### EntitlementAssignment

- id
- tenant_id
- subscription_id
- feature_code
- scope
- value
- effective_from
- effective_until
- version

### LicenseAssignment

- id
- tenant_id
- subscription_id
- license_type
- subject_type
- subject_id
- status
- assigned_at
- expires_at

### SubscriptionChange

- id
- subscription_id
- previous_plan
- target_plan
- requested_by
- approved_by
- effective_at
- status

### CommercialAuditEvent

- id
- tenant_id
- subscription_id
- event_type
- actor_id
- timestamp
- correlation_id
- before_state_reference
- after_state_reference

Published plans and historical subscription changes must remain auditable.

## 17. API Design

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/products` | List products |
| GET | `/admin/plans` | List plans |
| GET | `/admin/plans/{plan_id}` | Retrieve plan |
| POST | `/admin/subscriptions` | Create subscription |
| GET | `/admin/subscriptions/{subscription_id}` | Retrieve subscription |
| POST | `/admin/subscriptions/{subscription_id}/upgrade` | Request upgrade |
| POST | `/admin/subscriptions/{subscription_id}/downgrade` | Request downgrade |
| POST | `/admin/subscriptions/{subscription_id}/suspend` | Suspend subscription |
| POST | `/admin/subscriptions/{subscription_id}/cancel` | Cancel subscription |
| GET | `/admin/tenants/{tenant_id}/entitlements` | Retrieve tenant entitlements |
| GET | `/admin/tenants/{tenant_id}/licenses` | Retrieve license assignments |
| POST | `/admin/tenants/{tenant_id}/licenses` | Assign license |
| DELETE | `/admin/tenants/{tenant_id}/licenses/{license_id}` | Revoke license |
| GET | `/admin/tenants/{tenant_id}/usage-allowances` | Retrieve allowances |

Entitlement evaluation should also be available internally through a service contract. It should not be exposed as an unrestricted endpoint that allows clients to impersonate other tenants.

## 18. Observability and Audit

Monitor:

- Active subscriptions.
- Expired subscriptions.
- Suspended subscriptions.
- Entitlement evaluation latency.
- Entitlement denial rates.
- License utilization.
- Usage allowance consumption.
- Billing reconciliation failures.
- Plan changes.
- Subscription activation failures.

Audit events should include:

- Subscription created.
- Plan changed.
- Entitlement assigned.
- Entitlement revoked.
- License assigned.
- License revoked.
- Subscription suspended.
- Subscription reactivated.
- Subscription cancelled.
- Billing reconciliation completed.

Commercial audit events must be protected from unauthorized modification.

## 19. Failure Handling

### 19.1 Billing Provider Unavailable

- Preserve last verified subscription state.
- Do not interpret an unavailable billing provider as automatic cancellation.
- Apply the approved grace-period policy.
- Alert commercial operations.
- Reconcile after recovery.

### 19.2 Entitlement Service Unavailable

For new protected operations:

- Fail closed where entitlement cannot be established.
- Return a clear service-unavailable response rather than falsely reporting that a feature is not included.
- Do not grant unrestricted access based on an unavailable service.

For already-running workflows, apply an explicit continuity policy and preserve durable state.

### 19.3 Duplicate Billing Events

- Verify provider signatures.
- Deduplicate using provider event identifiers.
- Enforce idempotent processing.
- Record processing outcomes.
- Reconcile inconsistent subscription state.

### 19.4 Expired Subscription

- Apply configured access restrictions.
- Preserve tenant data.
- Follow the defined policy for active workflows.
- Permit authorized export and administrative access where required.
- Never delete data solely because a subscription expired.

## 20. Requirements

| ID | Requirement | Priority |
|---|---|---|
| ENT-001 | Support a versioned product catalog. | Must |
| ENT-002 | Support configurable subscription plans. | Must |
| ENT-003 | Support tenant subscriptions. | Must |
| ENT-004 | Support subscription lifecycle states. | Must |
| ENT-005 | Support boolean feature entitlements. | Must |
| ENT-006 | Support quantity and capacity entitlements. | Must |
| ENT-007 | Support time-bound entitlements. | Must |
| ENT-008 | Support scoped entitlements. | Should |
| ENT-009 | Distinguish entitlements from quotas and budgets. | Must |
| ENT-010 | Support named-user and capacity licenses where required. | Should |
| ENT-011 | Enforce subscription status. | Must |
| ENT-012 | Enforce entitlements at backend boundaries. | Must |
| ENT-013 | Integrate entitlement checks with IAM. | Must |
| ENT-014 | Integrate commercial allowances with quota management. | Must |
| ENT-015 | Integrate usage metering with FinOps. | Must |
| ENT-016 | Support subscription upgrades. | Must |
| ENT-017 | Support subscription downgrades. | Must |
| ENT-018 | Support future-dated subscription changes. | Should |
| ENT-019 | Support subscription suspension and cancellation. | Must |
| ENT-020 | Preserve historical plan and entitlement versions. | Must |
| ENT-021 | Support external billing integration. | Should |
| ENT-022 | Authenticate and deduplicate billing events. | Must |
| ENT-023 | Support billing reconciliation. | Should |
| ENT-024 | Support approved grace-period policies. | Should |
| ENT-025 | Cache entitlements safely. | Should |
| ENT-026 | Invalidate stale entitlement decisions. | Must |
| ENT-027 | Audit commercial changes. | Must |
| ENT-028 | Prevent unauthorized tenant commercial changes. | Must |
| ENT-029 | Preserve tenant data after subscription expiry. | Must |
| ENT-030 | Provide subscription and entitlement administration UI. | Must |

## 21. Implementation Roadmap

### Phase 1 — Entitlement Foundation

- Define product and feature catalog.
- Implement plan versioning.
- Implement subscription data model.
- Implement entitlement evaluation.
- Integrate with backend authorization boundaries.

### Phase 2 — Usage and Quota Integration

- Define commercial usage allowances.
- Integrate with metering.
- Integrate with quota enforcement.
- Implement allowance reporting.

### Phase 3 — Subscription Lifecycle

- Implement activation.
- Implement renewal.
- Implement suspension.
- Implement cancellation.
- Implement upgrade and downgrade workflows.

### Phase 4 — Licensing and Billing

- Implement required license models.
- Select external billing provider.
- Implement billing adapter.
- Add event validation and reconciliation.

### Phase 5 — Commercial Administration

- Build subscription administration UI.
- Build entitlement management UI.
- Build usage and allowance dashboards.
- Add commercial audit reporting.

### Phase 6 — Advanced Commercial Models

- Introduce add-ons.
- Introduce usage-based overage.
- Support dedicated deployment entitlements.
- Support advanced subscription automation.

## 22. Definition of Done

Commercial management is operational when:

- Products and plans are versioned.
- Tenant subscriptions are managed centrally.
- Entitlements are evaluated consistently.
- Backend services enforce entitlement restrictions.
- Entitlements are separate from IAM, quotas, and budgets.
- Subscription changes are auditable.
- Upgrade and downgrade workflows are controlled.
- License assignments are enforced where applicable.
- Usage allowances integrate with metering and quota services.
- Billing events are validated and reconciled.
- Subscription expiration does not trigger uncontrolled data deletion.
- Tenant administrators can inspect their subscription and entitlements.

## 23. Open Decisions

| Decision | Status |
|---|---|
| Commercial product catalog | Product decision |
| Initial service tiers | Product and commercial decision |
| Named-user licensing | To determine |
| Concurrent execution licensing | To determine |
| Usage-based pricing | To determine |
| Overage policy | Commercial decision |
| Billing provider | To select |
| Subscription renewal model | To define |
| Grace-period policy | Commercial and security decision |
| Feature add-on model | To define |
| Entitlement cache duration | Technical decision |
| Dedicated deployment pricing | Commercial decision |
| Subscription downgrade behavior | Product decision |

---

## 24. Architecture Decision

The Agent Harness will implement subscription, licensing, and entitlement management as a dedicated Control Plane domain.

The Entitlement Service will determine the commercial rights associated with a tenant's subscription. IAM will continue to control identity and authorization, while quota and FinOps services will enforce resource and financial limits.

All protected backend capabilities must enforce applicable entitlements independently of frontend feature visibility.

The initial implementation should prioritize a versioned product catalog, tenant subscriptions, boolean and quantity entitlements, and backend enforcement. Complex licensing and usage-based commercial models can be introduced when justified.

**Commercial entitlement must never be confused with authorization: a subscription may make a feature available to a tenant, but it does not grant every tenant user permission to use it.**
