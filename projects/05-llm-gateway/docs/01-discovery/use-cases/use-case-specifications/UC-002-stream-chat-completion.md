# UC-002: Stream Chat Completion

**Project:** llm-gateway  
**Priority:** MUST  
**Status:** Draft

## 1. Overview

| Field | Value |
|---|---|
| Use Case ID | UC-002 |
| Name | Stream Chat Completion |
| Primary Actor | Developer / Client Application |
| Supporting Actor | LLM Provider |
| System | Runtime Gateway |
| Priority | MUST |
| Related Requirements | FR-001, FR-003, FR-004, FR-005, FR-010, FR-013, FR-026 |

## 2. Goal

Allow a client application to receive an LLM response incrementally through a streaming connection.

## 3. Trigger

The client sends a chat completion request with streaming enabled.

## 4. Preconditions

- Gateway is operational.
- Client is authenticated.
- Requested model supports streaming.
- Provider supports the requested streaming operation.
- Project has permission to use the model.

## 5. Main Success Scenario

1. Client sends a streaming request.
2. Gateway authenticates the API key.
3. Gateway validates the request.
4. Gateway resolves the requested model.
5. Gateway selects the provider.
6. Gateway establishes the provider streaming request.
7. Provider begins sending response events.
8. Gateway translates provider events into the public streaming format.
9. Gateway forwards events incrementally.
10. Provider sends the completion event.
11. Gateway records available usage information.
12. Gateway closes the streaming response correctly.

## 6. Alternative Flows

### A1: Client Disconnects

1. Client disconnects before completion.
2. Gateway detects the disconnect.
3. Gateway cancels upstream work where supported.
4. Gateway releases associated resources.
5. Gateway records the request outcome.

### A2: Provider Sends Usage Information at Completion

1. Provider sends a final usage event.
2. Gateway extracts token consumption.
3. Gateway records usage.
4. Gateway completes the stream.

### A3: Provider Fails During Streaming

1. Provider connection fails.
2. Gateway records the failure.
3. Gateway handles the failure using the documented streaming error contract.
4. Gateway does not silently restart a partially delivered response through another provider.

## 7. Exception Flows

### E1: Authentication Failure

Gateway rejects the request before opening the provider connection.

### E2: Unsupported Streaming Capability

Gateway rejects the request when the selected model or provider does not support the requested operation.

### E3: Provider Connection Timeout

Gateway terminates the operation according to its configured deadline.

## 8. Postconditions

- Response events are forwarded incrementally.
- Request outcome is recorded.
- Usage is recorded when available.
- Resources are released.
- No sensitive information is exposed.

## 9. Acceptance Criteria

- [ ] Streaming requests are accepted.
- [ ] Provider events are normalized.
- [ ] Events are forwarded incrementally.
- [ ] Client disconnects are handled.
- [ ] Upstream failures are handled.
- [ ] Usage is recorded when available.
- [ ] Resources are released after completion or failure.
