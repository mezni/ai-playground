# Domain Glossary — llm-gateway

## 1. Purpose

This glossary defines the business language used throughout `llm-gateway`.

The terminology should be consistent across:
- Requirements
- Domain models
- Application use cases
- API contracts
- Architecture documentation
- Source code
- Tests
- Administration interface

## 2. Platform Concepts

| Term | Definition |
|---|---|
| LLM Gateway | A platform that provides a unified interface for accessing multiple LLM providers |
| Gateway Request | A request submitted by a client application to the gateway |
| Inference | The execution of a model request to generate a response |
| Data Plane | Runtime components responsible for processing inference traffic |
| Control Plane | Administrative components responsible for managing gateway configuration |
| Provider | An external service that exposes LLM capabilities |
| Provider Adapter | An integration component that translates gateway operations into provider-specific operations |
| Model | A model exposed by a provider |
| Model Alias | A gateway-facing model identifier independent of the provider's model identifier |

## 3. Organization Concepts

| Term | Definition |
|---|---|
| Organization | A tenant or administrative customer grouping within the platform |
| Project | A logical grouping of applications, keys, and usage under an organization |
| User | A human identity that can access administrative functionality |
| Role | A named collection of permissions |
| Permission | An authorization to perform a specific action |
| API Key | A credential used by a client application to authenticate with the gateway |

## 4. Inference Concepts

| Term | Definition |
|---|---|
| Logical Request | The original request submitted by a client |
| Provider Attempt | One invocation of a provider for a logical request |
| Routing Policy | Rules that determine which provider/model combination can handle a request |
| Routing Decision | The outcome of evaluating a routing policy |
| Fallback | Switching to an alternative eligible provider or model after a qualifying failure |
| Retry | Repeating an eligible operation according to a retry policy |
| Streaming | Delivering response content incrementally to the client |
| Request Context | Information about the organization, project, identity, and policies associated with a request |

## 5. Security Concepts

| Term | Definition |
|---|---|
| Provider Credential | A secret used by the gateway to authenticate with an external provider |
| Secret Reference | A reference to securely stored secret material |
| API Key Verifier | A cryptographic representation used to validate a presented API key without storing its raw value |
| Key Scope | The resources or operations a key is allowed to access |
| Audit Event | A record of a security-relevant or administrative action |

## 6. Usage and Financial Concepts

| Term | Definition |
|---|---|
| Usage | Consumption information reported or measured for an inference attempt |
| Token Usage | Input and output token consumption |
| Pricing | The configured rates used to estimate inference cost |
| Pricing Version | A version of pricing applicable to a model over a defined period |
| Estimated Cost | A calculated cost based on available usage and pricing information |
| Reconciled Cost | A cost reconciled against an authoritative provider billing source |
| Budget | A configured spending limit or target |
| Quota | A limit on consumption or usage over a defined period |

## 7. Reliability Concepts

| Term | Definition |
|---|---|
| Rate Limit | A restriction on the number of requests or operations within a period |
| Concurrency Limit | A restriction on simultaneous operations |
| Timeout | The maximum permitted duration of an operation |
| Circuit Breaker | A mechanism that temporarily prevents calls to an unhealthy dependency |
| Provider Health | The operational condition of a provider integration |
| Retry Policy | Rules governing when and how an operation may be repeated |
| Idempotency | The property that repeating an operation does not unintentionally duplicate its effect |

## 8. Naming Rules

1. Use `Provider` for an external LLM service.
2. Use `Model` for a model exposed through a provider.
3. Use `ModelAlias` for a gateway-facing model identifier.
4. Use `LogicalRequest` for the client's original request.
5. Use `ProviderAttempt` for an individual provider invocation.
6. Use `GatewayApiKey` for client authentication credentials.
7. Use `ProviderCredential` for external provider authentication.
8. Use `RoutingPolicy` for configured routing rules.
9. Use `UsageRecord` for recorded consumption information.
10. Use `EstimatedCost` and `ReconciledCost` to distinguish cost certainty.

## 9. Glossary Governance

The glossary is a living document.

When a term changes:
- Update this glossary.
- Review affected requirements.
- Review domain model documentation.
- Review API naming.
- Review tests and documentation.
