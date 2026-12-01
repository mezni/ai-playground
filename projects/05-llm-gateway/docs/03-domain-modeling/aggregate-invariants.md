# Aggregate Invariants

## 1. Purpose

This document defines the invariants that each aggregate must protect.

An invariant is a business rule that must remain true whenever an aggregate successfully changes state.

## 2. LogicalRequest Invariants

Aggregate root: `LogicalRequest`

| ID | Invariant |
|---|---|
| LR-001 | A logical request has one stable identifier. |
| LR-002 | A request must be validated before execution begins. |
| LR-003 | A completed request cannot return to executing. |
| LR-004 | A failed request cannot be completed without an explicitly modeled recovery transition. |
| LR-005 | A request has at most one terminal outcome. |
| LR-006 | A request cannot be completed before execution has started. |
| LR-007 | A request's project ownership cannot change during its lifecycle. |

Candidate request lifecycle:

`Received → Validated → Executing → Completed`

Alternative terminal transitions:

- `Received → Failed`
- `Validated → Failed`
- `Executing → Failed`
- `Received → Cancelled`
- `Validated → Cancelled`
- `Executing → Cancelled`

A streaming request may need an additional `Streaming` state. Evaluate this when defining streaming lifecycle semantics. Do not assume that receiving the first token means the logical request has completed.

## 3. ProviderAttempt Invariants

Aggregate root: `ProviderAttempt`

| ID | Invariant |
|---|---|
| PA-001 | Every attempt has one stable identifier. |
| PA-002 | Every attempt references one logical request. |
| PA-003 | An attempt represents one provider invocation. |
| PA-004 | A pending attempt can start only once. |
| PA-005 | A terminal attempt cannot return to in-progress. |
| PA-006 | An attempt has one provider and one model identity. |
| PA-007 | Attempt number must be positive. |
| PA-008 | A successful attempt must have a successful provider result recorded. |

Candidate attempt lifecycle:

`Pending → InProgress → Succeeded`

Alternative terminal transitions:

- `Pending → Cancelled`
- `InProgress → Failed`
- `InProgress → TimedOut`
- `InProgress → Cancelled`

A retry or fallback is a new provider attempt, not a reset of a failed attempt.

## 4. RoutingPolicy Invariants

Aggregate root: `RoutingPolicy`

| ID | Invariant |
|---|---|
| RP-001 | A policy has one stable identifier. |
| RP-002 | A policy must have a valid routing strategy. |
| RP-003 | Policy rules must be internally valid. |
| RP-004 | Disabled policies cannot be selected for new routing decisions. |
| RP-005 | Policy updates increment the policy version. |
| RP-006 | Existing decisions retain the policy version used when they were made. |
| RP-007 | Candidate selection must not choose an ineligible provider/model combination. |

## 5. Tenant Invariants

Aggregate root: `Tenant`

| ID | Invariant |
|---|---|
| TN-001 | A tenant has one stable identifier. |
| TN-002 | A tenant belongs to one organization. |
| TN-003 | A tenant cannot silently change organization ownership. |
| TN-004 | A disabled tenant cannot authorize new inference requests. |

## 6. Provider Invariants

Aggregate root: `Provider`

| ID | Invariant |
|---|---|
| PV-001 | A provider has one stable identifier. |
| PV-002 | A provider has a supported provider type. |
| PV-003 | A disabled provider cannot be selected for new requests. |
| PV-004 | Credential references must refer to an approved secret-management mechanism. |
| PV-005 | Raw provider credentials must not be exposed through ordinary domain queries. |

## 7. Model Invariants

Aggregate root: `Model`

| ID | Invariant |
|---|---|
| MD-001 | A model has one stable identifier. |
| MD-002 | A model belongs to a provider identity. |
| MD-003 | Model capabilities must be internally valid. |
| MD-004 | An unavailable model cannot be selected for new requests. |
| MD-005 | Model compatibility must be checked before routing. |

## 8. Cross-Aggregate Rules

Some business rules involve more than one aggregate.

Examples:

- A request's project must be authorized before inference.
- A provider must be eligible before an attempt is created.
- A selected model must support the requested capabilities.
- A request should not be marked successful merely because an attempt record was created.
- A fallback must not occur after a partial response has been sent to the client.

These are coordinated through application services and domain policies. They should not be implemented by allowing one aggregate to directly mutate another.

## 9. Concurrency Invariants

Concurrent updates must not silently overwrite newer aggregate state.

Use optimistic concurrency with an aggregate version:

1. Load aggregate at version `n`.
2. Apply a valid domain operation.
3. Persist only if the stored version remains `n`.
4. Increment the version to `n + 1`.
5. If the version differs, report a concurrency conflict and let the application layer decide whether to reload and retry.

Not every operation should be retried automatically. Re-evaluate business conditions before retrying.

## 10. Testing Requirements

Every invariant must have at least:
- A test for the valid transition.
- A test for an invalid transition.
- A test for relevant boundary conditions.
- A test for concurrency behavior where applicable.

Example:

- Given a completed request.
- When `start_execution` is called again.
- Then the domain operation returns an invalid-transition error.
- And the aggregate remains unchanged.
