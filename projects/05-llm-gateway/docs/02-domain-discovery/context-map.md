# Context Map — llm-gateway

## 1. Purpose

Define the relationships and integration boundaries between the bounded contexts of `llm-gateway`.

The context map establishes:
- Context ownership
- Upstream and downstream relationships
- Integration responsibilities
- Translation boundaries
- Dependency direction

## 2. Bounded Contexts

| ID | Context | Responsibility |
|---|---|---|
| BC-001 | Identity & Access | Identity and authorization |
| BC-002 | Organization Management | Organizations and projects |
| BC-003 | Provider Management | Provider configuration and credentials references |
| BC-004 | Model Catalog | Model registration, aliases, and capabilities |
| BC-005 | Inference | Logical request execution and provider attempts |
| BC-006 | Routing | Provider selection and routing policies |
| BC-007 | Usage & Billing | Usage records, pricing, costs, and budgets |
| BC-008 | Observability | Logs, metrics, traces, and operational visibility |

## 3. Context Map

```mermaid
flowchart LR
    IAM["Identity & Access"]
    ORG["Organization Management"]
    PM["Provider Management"]
    MC["Model Catalog"]
    ROUTE["Routing"]
    INF["Inference"]
    UB["Usage & Billing"]
    OBS["Observability"]

    ORG -->|"Organization / Project context"| IAM
    ORG -->|"Tenant / Project scope"| INF
    IAM -->|"Authorization result"| INF

    PM -->|"Provider eligibility data"| ROUTE
    MC -->|"Model and capability data"| ROUTE

    ROUTE -->|"Routing decision"| INF

    INF -->|"Usage and attempt events"| UB
    UB -->|"Usage / Cost summaries"| ORG

    INF -->|"Request telemetry"| OBS
    PM -->|"Provider health events"| OBS
```

The arrows represent conceptual information flow, not direct database access or necessarily synchronous HTTP calls.

## 4. Relationship Inventory

### CM-001: Organization Management → Identity & Access

Organization Management supplies organization and project scope.

Identity & Access uses that scope to determine which resources an identity may access.

### CM-002: Organization Management → Inference

Inference requires resolved organization and project context to enforce tenant isolation and usage attribution.

### CM-003: Identity & Access → Inference

Inference needs an authorization result for the gateway API key and its associated project permissions.

The runtime key-authentication mechanism may be implemented separately from administrative user authentication.

### CM-004: Provider Management → Routing

Provider Management supplies provider eligibility information, configuration references, and operational status.

Routing must not access provider credentials directly.

### CM-005: Model Catalog → Routing

Model Catalog supplies registered model information, provider associations, public aliases, and capability metadata.

### CM-006: Routing → Inference

Routing returns a routing decision that identifies an eligible provider/model candidate.

Inference remains responsible for executing the request.

### CM-007: Inference → Usage & Billing

Inference publishes logical request and provider-attempt outcomes, including usage information when available.

Usage & Billing owns usage accounting and cost calculation.

### CM-008: Usage & Billing → Administration

Usage & Billing exposes usage summaries, cost information, and budget status to authorized administrative consumers.

### CM-009: Inference → Observability

Inference emits operational telemetry, such as request duration, outcome, and correlation identifiers.

### CM-010: Provider Management → Observability

Provider health and configuration events are made available for operational monitoring.

## 5. Ownership Rules

- Every bounded context owns its internal domain model.
- A context must not directly modify another context's entities.
- Consumers use defined interfaces or integration contracts.
- Database tables must not become undocumented integration APIs.
- External provider models must not leak into internal domain concepts.
- Administrative configuration changes must be auditable.
- Events must have documented ownership and semantics.

## 6. Design Recommendation

Start with a modular monolith.

Each bounded context should have:
- Its own domain model.
- Its own application use cases.
- Explicit inbound interfaces.
- Explicit outbound ports.
- A clear owner for its data.

Use in-process interfaces initially. Introduce messaging or separately deployed services only when justified by reliability, throughput, or deployment requirements.

## 7. Open Questions

- Should API key authentication be a separate context or part of Identity & Access?
- Should rate limiting be part of Routing or a separate Policy Management context?
- Provider health is owned by Provider Management (DEC-017-13); Observability consumes health events.
- Should model pricing be owned by Model Catalog or Usage & Billing?
- Which integrations need durable asynchronous delivery?
- Which contexts require independent deployment in futur?
