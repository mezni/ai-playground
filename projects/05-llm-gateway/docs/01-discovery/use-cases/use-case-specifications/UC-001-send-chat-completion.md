# UC-001: Send Chat Completion

**Project:** llm-gateway  
**Priority:** MUST  
**Status:** Draft

## 1. Overview

| Field | Value |
|---|---|
| Use Case ID | UC-001 |
| Name | Send Chat Completion |
| Primary Actor | Developer / Client Application |
| Supporting Actors | LLM Provider |
| System | Runtime Gateway |
| Priority | MUST |
| Related Requirements | FR-001, FR-002, FR-004, FR-005, FR-010, FR-013, FR-025, FR-026 |

## 2. Goal

Allow a client application to submit a chat completion request through the gateway and receive a normalized LLM response.

## 3. Trigger

The client application sends a chat completion HTTP request.

## 4. Preconditions

- The gateway is operational.
- The client has a gateway API key.
- The requested model is configured.
- The selected provider is enabled.
- The project has permission to use the requested model.

## 5. Main Success Scenario

1. Client submits a chat completion request.
2. Gateway receives the request.
3. Gateway generates a request correlation ID.
4. Gateway authenticates the API key.
5. Gateway resolves the associated organization and project.
6. Gateway validates the request.
7. Gateway checks applicable access and traffic policies.
8. Gateway resolves the requested model.
9. Gateway selects the configured provider.
10. Gateway creates a provider-specific request.
11. Gateway invokes the provider.
12. Provider returns a successful response.
13. Gateway normalizes the provider response.
14. Gateway records request usage and token consumption when available.
15. Gateway returns the response to the client.

## 6. Alternative Flows

### A1: Provider Failure

At step 11:

1. Provider returns a retryable failure.
2. Gateway evaluates retry policy.
3. Gateway retries when allowed.
4. If configured, gateway selects an eligible fallback provider.
5. Gateway returns the successful fallback response.

### A2: Rate Limit Exceeded

At step 7:

1. Gateway detects that the applicable limit is exceeded.
2. Gateway rejects the request.
3. Gateway returns a standardized rate-limit error.

### A3: Usage Data Unavailable

At step 14:

1. Provider does not return token usage.
2. Gateway records usage as unavailable.
3. Gateway does not silently treat an estimate as confirmed provider usage.

## 7. Exception Flows

### E1: Invalid API Key

At step 4:

- Gateway rejects the request.
- Gateway returns HTTP 401.
- Authentication failure is recorded without logging the credential.

### E2: Invalid Request

At step 6:

- Gateway rejects the request.
- Gateway returns HTTP 400 with standardized validation information.

### E3: Model Not Found

At step 8:

- Gateway cannot resolve the requested model.
- Gateway returns HTTP 404 or the documented model-resolution error contract.

### E4: Provider Timeout

At step 11:

- Gateway detects the provider timeout.
- Gateway applies the configured retry and fallback policy.
- If execution cannot succeed, gateway returns a standardized provider error.

### E5: Provider Unavailable

At step 11:

- Gateway determines that the provider cannot process the request.
- Gateway attempts an eligible fallback when configured.
- Otherwise, gateway returns an appropriate upstream error.

## 8. Postconditions

### Success

- Client receives a normalized response.
- Request metadata is recorded.
- Usage is recorded when available.
- Cost can be calculated when sufficient pricing and usage data exist.

### Failure

- Client receives a standardized error.
- Relevant failure metadata is recorded.
- Sensitive information is not exposed.
- Resources are released.

## 9. Business Rules

- Only authenticated requests can access protected inference operations.
- A project can only access authorized models.
- Routing must follow configured policies.
- Retries must respect request deadlines.
- Usage must not be double-counted when retries or fallbacks occur.
- Sensitive provider credentials must never be returned to clients.

## 10. Acceptance Criteria

- [ ] Valid request receives a successful response.
- [ ] Invalid API key is rejected.
- [ ] Invalid request is rejected.
- [ ] Unknown model is rejected.
- [ ] Configured provider is selected.
- [ ] Provider errors are normalized.
- [ ] Retry and fallback policies are respected.
- [ ] Usage is recorded when available.
- [ ] Request correlation ID is available.
- [ ] Sensitive data is protected.

## 11. Related Use Cases

- UC-003 Authenticate Gateway Request.
- UC-004 Validate Inference Request.
- UC-005 Route Inference Request.
- UC-006 Execute Provider Fallback.
- UC-007 Track Request Usage.
