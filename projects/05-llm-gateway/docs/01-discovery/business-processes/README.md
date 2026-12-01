# Business Process Modeling

## 1. Purpose

This directory documents the major business processes of `llm-gateway`.

The objective is to describe how users, administrators, the gateway, and external providers collaborate to accomplish the platform's main operations.

These process models will inform:

- Domain discovery
- Bounded context identification
- Domain model design
- Application use cases
- API design
- System architecture
- Integration design
- Testing strategy

## 2. Process Inventory

| ID | Process | Description |
|---|---|---|
| BP-001 | Inference Request Lifecycle | Processes an inference request from client submission to response and usage capture |
| BP-002 | Provider Management | Registers and maintains external LLM providers |
| BP-003 | Model Management | Registers and configures models exposed through the gateway |
| BP-004 | Routing and Fallback | Selects providers and handles eligible failures |
| BP-005 | API Key Lifecycle | Creates, validates, rotates, and revokes gateway API keys |
| BP-006 | Usage and Cost Management | Captures token consumption and calculates usage costs |

## 3. Architectural Separation

The processes belong to two major areas.

### Runtime Gateway — Data Plane

Responsible for processing inference traffic:

- BP-001: Inference Request Lifecycle
- BP-004: Routing and Fallback
- Runtime portion of BP-005: API key validation
- Runtime portion of BP-006: Usage capture

### Administration Platform — Control Plane

Responsible for managing gateway configuration:

- BP-002: Provider Management
- BP-003: Model Management
- Administrative portion of BP-005: API key lifecycle
- Administrative portion of BP-006: Usage and Cost Management

## 4. Modeling Principles

1. Separate business decisions from technical implementation details.
2. Treat a logical inference request separately from its provider attempts.
3. Keep provider credentials separate from client gateway API keys.
4. Do not expose secrets in API responses or logs.
5. Apply routing and fallback policies explicitly.
6. Do not retry or switch providers after a streaming response has been partially delivered to the client.
7. Distinguish actual usage from estimated usage.
8. Record failures and relevant operational events.
9. Treat unresolved policies as assumptions until validated.

## 5. Traceability

Business processes are derived from the requirements and use cases documented in the discovery phase.

The traceability chain is:

Stakeholder → Requirement → Use Case → Business Process → Domain Model → Architecture → Implementation → Test

## 6. Open Design Decisions

The following decisions remain subject to validation:

- Single-tenant versus multi-tenant deployment
- Supported authentication mechanisms
- Provider health-check strategy
- Routing policy configuration
- Retry and fallback limits
- Usage persistence strategy
- Pricing catalog management
- Secret storage implementation
- Request and usage retention policies

These decisions must not be treated as approved architecture decisions until formally resolved.
