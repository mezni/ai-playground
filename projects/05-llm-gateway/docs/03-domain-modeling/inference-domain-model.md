# Inference Domain Model

## 1. Purpose

Define the initial domain model for the Inference bounded context.

The Inference context coordinates the execution of logical inference requests and tracks individual provider attempts.

## 2. Responsibilities

- Represent logical inference requests.
- Track request lifecycle.
- Coordinate provider attempts.
- Track execution outcomes.
- Support streaming lifecycle.
- Preserve correlation and traceability.
- Normalize provider execution results.

## 3. Candidate Entities

### LogicalRequest

Represents one request submitted by a client application.

Candidate attributes:
- request_id
- organization_id
- tenant_id
- requested_model
- status
- created_at
- completed_at

Responsibilities:
- Maintain request identity.
- Enforce valid lifecycle transitions.
- Track request outcome.

### ProviderAttempt

Represents one invocation of a provider for a logical request.

Candidate attributes:
- attempt_id
- request_id
- provider_id
- model_id
- attempt_number
- status
- started_at
- completed_at
- failure_reason

Responsibilities:
- Track one provider execution.
- Record its outcome.
- Preserve attempt-level information.
- Distinguish retries and fallback from the original logical request.

## 4. Candidate Value Objects

### InferenceParameters

Represents generation configuration such as:
- temperature
- maximum output tokens
- top-p
- supported generation options

### RequestIdentifier

Represents the unique identity of a logical request.

### ProviderAttemptIdentifier

Represents the unique identity of a provider attempt.

### InferenceResponse

Represents normalized output returned from a provider.

### RequestDeadline

Represents the maximum allowed execution time.

### TokenUsage

Represents consumption information when available.

## 5. Request Lifecycle

Proposed logical request states:

- Received
- Validated
- Executing
- Completed
- Failed
- Cancelled

A request must not transition arbitrarily between states.

Examples:
- Received → Validated
- Validated → Executing
- Executing → Completed
- Executing → Failed
- Received → Failed
- Executing → Cancelled

The exact transition rules must be validated against the execution and streaming requirements.

## 6. Provider Attempt Lifecycle

Proposed attempt states:

- Pending
- InProgress
- Succeeded
- Failed
- TimedOut
- Cancelled

Each retry or fallback invocation creates a distinct provider attempt.

## 7. Domain Invariants

- A logical request has one stable identifier.
- A provider attempt belongs to one logical request.
- Every provider attempt has a distinct identifier.
- A completed logical request cannot be executed again as the same lifecycle instance.
- An attempt's final outcome must be recorded consistently.
- A failed attempt does not necessarily mean the logical request failed.
- A logical request may succeed after one or more failed attempts.

## 8. Domain Services

Potential domain services:
- RequestLifecyclePolicy
- AttemptEligibilityPolicy
- RequestOutcomePolicy

These should contain genuine domain decisions rather than infrastructure operations. See `docs/07-domain/domain-services.md`.

## 9. Domain Events

Candidate events:
- LogicalRequestReceived
- LogicalRequestValidated
- ProviderAttemptStarted
- ProviderAttemptSucceeded
- ProviderAttemptFailed
- LogicalRequestCompleted
- LogicalRequestFailed
- LogicalRequestCancelled

Canonical event naming and ownership are defined in `docs/07-domain/domain-events.md`.

## 10. Important Design Boundaries

The Inference domain must not depend on:
- Axum
- SQLx
- Reqwest
- Provider SDKs
- Redis
- Message brokers
- External HTTP request types

The application layer will coordinate infrastructure through ports and adapters.

## 11. Public API Boundary

The OpenAI-compatible API is a public presentation contract, not a copy of this domain model.

```text
ChatCompletionRequest -> ExecuteInferenceCommand -> LogicalRequest
ExecuteInferenceResult <- application use case <- LogicalRequest
```

Public identifiers such as `chatcmpl-*` belong to the API response. `LogicalRequestId` is the canonical internal identifier. Public model identifiers may map to different provider models through routing.

Endpoint details are defined in `docs/04-api/chat-completions-api.md` and `docs/04-api/openai-compatibility.md`. This section intentionally does not duplicate the HTTP request, response, or error contracts.

## 12. Provider Integration Boundary

The Inference domain stays provider-neutral. Provider-specific requests, responses, streaming events, and errors are translated at the infrastructure adapter boundary.

```text
NormalizedRequest -> LlmProvider -> NormalizedResponse
```

The domain does not contain provider JSON schemas, provider SDK types, provider model identifiers chosen by adapters, or `ProviderPortError` variants. Public model aliases are resolved before execution; provider-native model identifiers are carried in the application-level `ProviderRequest` (DEC-017-06, DEC-017-07, DEC-017-15).

See `docs/06-architecture/provider-port-contracts.md` and `docs/06-architecture/provider-integration-architecture.md`.

## 13. Open Questions

- Should request states be persisted individually?
- Should a streaming request have an explicit Streaming state?
- How should partially delivered streams be represented?
- What is the retention period for request metadata?
- Which request data should be retained for audit and troubleshooting?
