# INT-036 — Enterprise Integration API Composition, Backend-for-Frontend, Service Aggregation & Distributed Query Architecture

**Document ID:** INT-036  
**Domain:** Enterprise Integration  
**Status:** Architecture Baseline — Proposed  
**Version:** 1.0  
**Audience:** Enterprise Architects, Solution Architects, Backend Engineers, Integration Engineers, API Architects, Security Engineers

---

## 1. Executive Summary

Enterprise business applications frequently require information distributed across multiple systems.

For example, a customer overview may require information from:

- CRM.
- ERP.
- Billing.
- Customer support.
- Identity management.
- Contract management.

Without an API composition capability, each consuming application or agent must independently coordinate these systems.

This creates:

- Duplicated integration logic.
- Excessive network calls.
- Inconsistent data aggregation.
- Increased coupling.
- Security gaps.
- Difficult error handling.
- Unnecessary operational complexity.

The Enterprise Integration Layer must provide a governed API composition capability that combines authorized operations and data from multiple enterprise systems.

The architecture must support:

1. API composition.
2. Service aggregation.
3. Distributed queries.
4. Backend-for-Frontend (BFF).
5. Request routing.
6. Response normalization.
7. Partial failure handling.
8. Caching.
9. Authorization.
10. Observability.

### 1.1 Architectural decisions

| ID | Decision |
|---|---|
| ADR-INT036-001 | Provide API composition as a dedicated integration capability. |
| ADR-INT036-002 | Separate API composition from connector execution. |
| ADR-INT036-003 | Use the Integration Runtime for all enterprise connector operations. |
| ADR-INT036-004 | Provide a canonical API composition contract. |
| ADR-INT036-005 | Support BFF patterns for frontend-specific APIs. |
| ADR-INT036-006 | Keep business aggregation logic outside generic connector adapters. |
| ADR-INT036-007 | Enforce authorization before and during composed operations. |
| ADR-INT036-008 | Support synchronous and asynchronous composition. |
| ADR-INT036-009 | Support partial results where business semantics permit. |
| ADR-INT036-010 | Apply bounded concurrency, timeouts and retries. |
| ADR-INT036-011 | Use Redis for eligible short-lived caching, not as authoritative business storage. |
| ADR-INT036-012 | Use explicit consistency semantics for distributed queries. |
| ADR-INT036-013 | Do not introduce unrestricted distributed SQL across enterprise systems. |
| ADR-INT036-014 | Preserve source provenance and data classification in aggregated results. |
| ADR-INT036-015 | Keep frontend BFF APIs separate from agent-facing capability APIs. |

---

## 2. Objectives and Scope

### 2.1 Objectives

The API composition capability must:

- Reduce duplicated integration logic.
- Provide reusable aggregation services.
- Simplify frontend data access.
- Support agent-facing enterprise queries.
- Normalize heterogeneous responses.
- Enforce consistent security controls.
- Improve performance through controlled parallel execution.
- Provide reliable failure handling.
- Maintain data provenance.
- Support independent evolution of consuming applications.

### 2.2 In scope

- API composition.
- Service aggregation.
- Distributed query coordination.
- BFF.
- Request routing.
- Response transformation.
- Parallel service invocation.
- Caching.
- Partial results.
- API security.
- API versioning.
- Observability.

### 2.3 Out of scope

| Capability | Related document |
|---|---|
| Connector runtime | INT-014 |
| API security | INT-013 |
| API governance | INT-028 |
| Workflow orchestration | INT-034 |
| Business process modeling | INT-035 |
| Data synchronization | INT-030 |
| Distributed transaction | INT-033 |
| Event delivery | INT-029 |
| Integration cost management | INT-024 |

---

## 3. Core Concepts

### 3.1 API composition

API composition combines multiple API operations into a single higher-level operation.

Example:

```text
GET /customer-overview/12345

    |
    +-- CRM: Get Customer
    |
    +-- ERP: Get Account
    |
    +-- Billing: Get Balance
    |
    +-- Support: Get Open Tickets
    |
    +-- Contract: Get Active Contract

    |
    v

Customer Overview Response
```

The composition service coordinates the underlying calls and returns a normalized response.

### 3.2 Service aggregation

Service aggregation provides a reusable business-oriented interface over multiple enterprise services.

Example:

```text
CustomerProfileService
    |
    +-- CRM Connector
    +-- ERP Connector
    +-- Billing Connector
    +-- Support Connector
```

### 3.3 Distributed query

A distributed query retrieves information from multiple data sources and combines the results.

It may involve:

- Multiple APIs.
- Databases.
- Search indexes.
- Enterprise SaaS platforms.
- Internal services.

Distributed query execution must account for source availability, data freshness, permissions and consistency.

### 3.4 Backend-for-Frontend

A BFF provides an API tailored to a specific frontend application or user experience.

Examples:

- Platform administration BFF.
- Workflow management BFF.
- Execution console BFF.
- Integration management BFF.

The BFF reduces frontend orchestration complexity without becoming a replacement for domain services.

### 3.5 Distinguishing the patterns

| Pattern | Primary responsibility |
|---|---|
| API composition | Combine multiple API responses |
| Service aggregation | Expose reusable higher-level business operations |
| Distributed query | Retrieve data across multiple sources |
| BFF | Tailor APIs to a specific client |
| API Gateway | Route and protect incoming API requests |
| Workflow orchestration | Coordinate long-running business processes |

These patterns may be combined but should not be conflated.

---

## 4. Logical Architecture

```mermaid
flowchart TB
    UI[React Frontend]
    AGENT[Agent Runtime]
    WORKFLOW[Workflow Orchestrator]

    APIGW[Platform API Gateway]

    BFF[Backend for Frontend]
    COMPOSER[API Composition Service]
    QUERY[Distributed Query Coordinator]
    ROUTER[Service Router]

    POLICY[Policy Engine]
    CACHE[(Redis Cache)]

    RUNTIME[Integration Runtime]
    CONNECTORS[Enterprise Connectors]

    CRM[CRM]
    ERP[ERP]
    BILLING[Billing]
    ITSM[ITSM]
    HR[HR]

    OBS[Observability and Audit]

    UI --> APIGW
    AGENT --> APIGW
    WORKFLOW --> APIGW

    APIGW --> BFF
    APIGW --> COMPOSER

    BFF --> COMPOSER
    COMPOSER --> QUERY
    QUERY --> ROUTER

    COMPOSER --> POLICY
    COMPOSER --> CACHE

    ROUTER --> RUNTIME
    RUNTIME --> CONNECTORS

    CONNECTORS --> CRM
    CONNECTORS --> ERP
    CONNECTORS --> BILLING
    CONNECTORS --> ITSM
    CONNECTORS --> HR

    COMPOSER --> OBS
    QUERY --> OBS
    ROUTER --> OBS
```

### 4.1 Architecture responsibilities

| Component | Responsibility |
|---|---|
| API Gateway | Authentication, routing and request protection |
| BFF | Frontend-specific aggregation |
| API Composition Service | Coordinate multiple API operations |
| Distributed Query Coordinator | Manage distributed data retrieval |
| Service Router | Select authorized service endpoints |
| Policy Engine | Evaluate access and data policies |
| Integration Runtime | Execute connector operations |
| Redis | Cache eligible results |
| Observability | Trace and audit composed requests |

---

## 5. API Composition Execution Model

### 5.1 Request lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Composer
    participant Policy
    participant Cache
    participant Router
    participant Runtime
    participant Systems

    Client->>Gateway: GET customer overview
    Gateway->>Gateway: Authenticate
    Gateway->>Composer: Authorized request
    Composer->>Policy: Evaluate operation and data access
    Policy-->>Composer: Policy decision

    Composer->>Cache: Check cache
    alt Cache hit
        Cache-->>Composer: Cached response
    else Cache miss
        Composer->>Router: Resolve operations
        Router->>Runtime: Execute connector requests
        Runtime->>Systems: Invoke enterprise APIs
        Systems-->>Runtime: Source responses
        Runtime-->>Router: Normalized results
        Router-->>Composer: Aggregated inputs
        Composer->>Composer: Compose response
        Composer->>Cache: Store eligible result
    end

    Composer-->>Client: Composed response
```

### 5.2 Composition definition

Each composition should define:

- Composition ID.
- Version.
- Description.
- Input schema.
- Output schema.
- Source operations.
- Dependencies.
- Execution mode.
- Timeout.
- Concurrency limits.
- Partial-result policy.
- Cache policy.
- Security policy.

### 5.3 Example composition definition

```yaml
id: customer-overview
version: "1.0.0"

name: Customer Overview

input:
  schema:
    type: object
    required:
      - customer_id
    properties:
      customer_id:
        type: string

operations:
  - id: customer
    connector: crm
    operation: get_customer
    required: true

  - id: account
    connector: erp
    operation: get_account
    required: true

  - id: billing
    connector: billing
    operation: get_balance
    required: false

  - id: support
    connector: itsm
    operation: get_open_tickets
    required: false

execution:
  mode: parallel
  timeout_seconds: 15
  max_concurrency: 4

failure_policy:
  allow_partial_results: true

cache:
  enabled: true
  ttl_seconds: 60

security:
  policy: customer.overview.read
```

This definition is declarative and must not contain arbitrary executable code.

---

## 6. Distributed Query Architecture

### 6.1 Query coordination

The coordinator manages multiple source requests.

It must support:

- Query planning.
- Source selection.
- Authorization checks.
- Parallel execution.
- Result normalization.
- Result merging.
- Partial failure handling.
- Provenance tracking.

### 6.2 Query execution

Example:

```mermaid
flowchart TD
    A[Customer Query]
    B[Query Planner]

    B --> C[CRM Query]
    B --> D[ERP Query]
    B --> E[Billing Query]

    C --> F[Result Normalization]
    D --> F
    E --> F

    F --> G[Merge Results]
    G --> H[Validate Output]
    H --> I[Return Result]
```

### 6.3 Query consistency

Data retrieved from different enterprise systems may represent different points in time.

The platform must not imply that independently retrieved records form a transactionally consistent snapshot unless the underlying systems explicitly guarantee that property.

Support explicit consistency metadata:

- Source timestamp.
- Retrieval timestamp.
- Source version or revision, where available.
- Cache age.
- Data freshness classification.

### 6.4 Query planning

The query planner must consider:

- Source availability.
- Expected latency.
- Source cost.
- Authorization.
- Data classification.
- Query complexity.
- Rate limits.
- Tenant quotas.
- Freshness requirements.

Do not automatically select a source that is unavailable under the current security or governance policy.

---

## 7. Backend-for-Frontend Architecture

### 7.1 BFF responsibilities

The BFF provides frontend-specific API contracts.

It may:

- Combine domain responses.
- Shape data for screens.
- Reduce frontend request count.
- Apply frontend-specific pagination.
- Provide dashboard summaries.
- Aggregate status and metadata.

It must not:

- Become the authoritative owner of business data.
- Bypass domain authorization.
- Store unrestricted enterprise credentials.
- Implement long-running workflow orchestration.
- Duplicate complex business rules unnecessarily.

### 7.2 BFF separation

Recommended logical structure:

```text
backend/
└── src/
    └── agent_harness/
        └── bff/
            ├── administration/
            ├── integrations/
            ├── workflows/
            ├── executions/
            └── monitoring/
```

A BFF may initially be deployed inside the main FastAPI application. Separate deployment is justified only by independent scaling, security or release requirements.

### 7.3 Agent-facing APIs

Agent-facing capabilities must be separate from frontend-specific BFF contracts.

Agents should consume typed, policy-governed business capabilities rather than screen-oriented APIs.

---

## 8. Parallel Execution and Concurrency

### 8.1 Parallel service calls

Independent source requests should execute concurrently.

Example:

```python
async def get_customer_overview(customer_id: str):
    customer, account, billing = await asyncio.gather(
        crm.get_customer(customer_id),
        erp.get_account(customer_id),
        billing_service.get_balance(customer_id),
    )

    return compose_customer_overview(
        customer=customer,
        account=account,
        billing=billing,
    )
```

This is illustrative only. Production code must include bounded concurrency, cancellation handling, timeout propagation and explicit partial-failure semantics.

### 8.2 Concurrency governance

Apply:

- Global concurrency limits.
- Tenant concurrency limits.
- Composition-specific limits.
- Connector-specific limits.
- Provider rate limits.
- Per-request deadlines.

Never allow a composition definition to create unbounded fan-out.

### 8.3 Fan-out control

A single request that triggers hundreds of downstream requests can overload enterprise systems.

Implement:

- Maximum source operations per composition.
- Maximum fan-out depth.
- Maximum concurrent calls.
- Query complexity limits.
- Admission control.
- Rate limiting.

---

## 9. Failure Handling and Partial Results

### 9.1 Failure categories

| Failure | Handling |
|---|---|
| Required source unavailable | Fail composition |
| Optional source unavailable | Return partial result if permitted |
| Authorization denied | Reject affected operation |
| Timeout | Apply deadline and reconciliation rules |
| Invalid response | Reject or isolate invalid source |
| Rate limited | Controlled retry or backpressure |
| Cache unavailable | Continue with source if policy permits |
| Schema incompatibility | Fail safely and alert |

### 9.2 Partial response contract

```json
{
  "status": "partial",
  "data": {
    "customer": {},
    "account": {},
    "billing": null
  },
  "sources": [
    {
      "name": "crm",
      "status": "success"
    },
    {
      "name": "erp",
      "status": "success"
    },
    {
      "name": "billing",
      "status": "unavailable"
    }
  ],
  "correlation_id": "correlation-123"
}
```

A partial response must never silently represent missing data as valid empty data.

Required and optional source semantics must be explicit.

### 9.3 Retry policy

Retries must be:

- Bounded.
- Classified by error.
- Subject to deadlines.
- Subject to rate limits.
- Idempotent where operations have side effects.

For write operations, use the INT-033 transaction management and operation-ledger capabilities where appropriate.

---

## 10. Caching Strategy

### 10.1 Cache use cases

Potential cache targets:

- Reference data.
- Organization metadata.
- Frequently accessed read-only information.
- Non-sensitive configuration.
- Expensive, stable query results.

### 10.2 Cache restrictions

Do not cache sensitive data unless explicitly authorized by policy.

Cache keys must include all relevant isolation and authorization dimensions, such as:

- Tenant.
- Resource.
- Query parameters.
- Data classification.
- Relevant authorization scope.
- Source version or freshness policy.

Do not use a shared cache key that can return one tenant's information to another tenant.

### 10.3 Cache invalidation

Support:

- TTL expiration.
- Explicit invalidation.
- Event-driven invalidation.
- Version-based invalidation.
- Tenant-specific invalidation.

### 10.4 Cache consistency

A cache hit must not bypass authorization.

Authorization must be evaluated for the current request, even when data is served from cache.

---

## 11. API Contract and Response Normalization

### 11.1 Canonical response structure

```json
{
  "data": {},
  "metadata": {
    "composition_id": "customer-overview",
    "composition_version": "1.0.0",
    "correlation_id": "correlation-123",
    "retrieved_at": "2026-12-19T12:00:00Z"
  },
  "sources": [],
  "warnings": [],
  "status": "success"
}
```

### 11.2 Normalization requirements

- Stable field names.
- Explicit null semantics.
- Consistent date/time formats.
- Currency and numeric representation.
- Standard error structures.
- Source provenance.
- Data freshness.
- Schema validation.

### 11.3 Source provenance

Aggregated data should preserve enough source information to identify where a value originated.

This is especially important for:

- Financial information.
- Customer records.
- Compliance evidence.
- AI-generated summaries.
- Audit investigations.

Do not expose internal connector credentials or sensitive source metadata.

---

## 12. API Security and Authorization

### 12.1 Authorization model

Authorization must apply at:

1. Composition invocation.
2. Individual source operation.
3. Resource access.
4. Field-level access where required.
5. Result disclosure.

### 12.2 Policy evaluation

The Policy Engine must evaluate:

- Tenant.
- User or agent identity.
- Workload identity.
- Requested operation.
- Source system.
- Target resource.
- Data classification.
- Environment.
- Contextual conditions.

### 12.3 Field-level filtering

A user may be allowed to access a customer record but not sensitive fields within that record.

The composition service must support field-level filtering where required by the data policy.

### 12.4 Agent-facing access

Agents must receive only authorized data.

Do not assume that because an agent can invoke a composition, it is authorized to receive every field returned by every source.

### 12.5 Security failures

If authorization cannot be evaluated for a protected operation, fail closed.

Do not silently fall back to an unrestricted connector call.

---

## 13. Synchronous and Asynchronous Composition

### 13.1 Synchronous composition

Use for:

- Small read operations.
- Short response times.
- Bounded source calls.
- Interactive user requests.

### 13.2 Asynchronous composition

Use for:

- Large distributed queries.
- Slow enterprise systems.
- High fan-out operations.
- Long-running data aggregation.
- Operations requiring human intervention.

### 13.3 Asynchronous API example

```text
POST /compositions/{id}/executions

202 Accepted

{
  "execution_id": "cmp-123",
  "status": "running",
  "status_url": "/composition-executions/cmp-123"
}
```

The caller retrieves results through an authorized status or result endpoint.

---

## 14. API Versioning and Governance

Composition definitions must be versioned independently from connector definitions.

A published composition version must be immutable.

Changes to:

- Source operations.
- Output schemas.
- Required sources.
- Security policy.
- Failure semantics.
- Cache behavior.

must create a new version.

Running executions must preserve the version under which they started.

---

## 15. API Design

### 15.1 Composition definition APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/compositions` | Create draft |
| GET | `/compositions` | List compositions |
| GET | `/compositions/{id}` | Get composition |
| PUT | `/compositions/{id}` | Update draft |
| POST | `/compositions/{id}/validate` | Validate |
| POST | `/compositions/{id}/publish` | Publish version |
| GET | `/compositions/{id}/versions` | List versions |

### 15.2 Composition execution APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/compositions/{id}/execute` | Execute composition |
| GET | `/composition-executions/{id}` | Get execution |
| GET | `/composition-executions/{id}/result` | Get result |
| POST | `/composition-executions/{id}/cancel` | Cancel asynchronous execution |

### 15.3 Operational APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/composition-health` | Health information |
| GET | `/composition-metrics` | Operational metrics |
| GET | `/composition-executions` | Execution history |
| GET | `/compositions/{id}/dependencies` | Source dependencies |

---

## 16. Database Design

### 16.1 Core entities

| Entity | Responsibility |
|---|---|
| api_compositions | Logical composition definitions |
| api_composition_versions | Immutable published versions |
| composition_operations | Source operations |
| composition_executions | Execution records |
| composition_source_results | Source-level outcomes |
| composition_dependencies | Connector and service dependencies |
| composition_cache_metadata | Cache metadata |
| composition_audit_events | Governance and execution audit |

### 16.2 Entity relationship diagram

```mermaid
erDiagram
    TENANTS ||--o{ API_COMPOSITIONS : owns
    API_COMPOSITIONS ||--o{ API_COMPOSITION_VERSIONS : versions
    API_COMPOSITION_VERSIONS ||--o{ COMPOSITION_OPERATIONS : contains
    API_COMPOSITION_VERSIONS ||--o{ COMPOSITION_DEPENDENCIES : depends_on
    API_COMPOSITIONS ||--o{ COMPOSITION_EXECUTIONS : executes
    COMPOSITION_EXECUTIONS ||--o{ COMPOSITION_SOURCE_RESULTS : records
    API_COMPOSITIONS ||--o{ COMPOSITION_AUDIT_EVENTS : audits

    API_COMPOSITIONS {
        uuid id PK
        uuid tenant_id FK
        string name
        string status
    }

    API_COMPOSITION_VERSIONS {
        uuid id PK
        uuid composition_id FK
        string version
        jsonb definition
    }

    COMPOSITION_OPERATIONS {
        uuid id PK
        uuid composition_version_id FK
        string operation_id
        string connector_id
        string operation_name
    }

    COMPOSITION_DEPENDENCIES {
        uuid id PK
        uuid composition_version_id FK
        string dependency_type
        string dependency_reference
    }

    COMPOSITION_EXECUTIONS {
        uuid id PK
        uuid composition_id FK
        string status
        string correlation_id
        datetime started_at
        datetime completed_at
    }

    COMPOSITION_SOURCE_RESULTS {
        uuid id PK
        uuid execution_id FK
        string source_operation
        string status
        datetime retrieved_at
    }

    COMPOSITION_AUDIT_EVENTS {
        uuid id PK
        uuid composition_id FK
        string event_type
        datetime created_at
    }
```

### 16.3 Persistence principles

- PostgreSQL stores definitions, versions and execution metadata.
- Redis stores eligible cached results.
- Object storage stores large results and artifacts.
- Sensitive source responses must follow retention and classification policies.
- Audit records must be protected against unauthorized modification.
- Tenant isolation must be enforced.

---

## 17. Backend Implementation Structure

```text
backend/
└── src/
    └── agent_harness/
        └── api_composition/
            ├── domain/
            │   ├── entities/
            │   ├── events/
            │   └── policies/
            │
            ├── application/
            │   ├── commands/
            │   ├── queries/
            │   └── use_cases/
            │
            ├── definitions/
            │   ├── loader.py
            │   ├── validator.py
            │   └── version_manager.py
            │
            ├── execution/
            │   ├── composer.py
            │   ├── query_planner.py
            │   ├── service_router.py
            │   ├── result_merger.py
            │   └── response_normalizer.py
            │
            ├── caching/
            │   ├── cache_manager.py
            │   └── invalidation.py
            │
            ├── security/
            │   ├── authorization.py
            │   └── field_filter.py
            │
            ├── bff/
            │   ├── administration/
            │   ├── workflows/
            │   ├── executions/
            │   └── monitoring/
            │
            ├── infrastructure/
            │   ├── repositories/
            │   └── persistence/
            │
            └── api/
                ├── routes/
                ├── schemas/
                └── dependencies/
```

---

## 18. Observability and Performance

### 18.1 Metrics

| Metric | Description |
|---|---|
| `composition_requests_total` | Total composition requests |
| `composition_duration_seconds` | Composition duration |
| `composition_source_calls_total` | Source calls |
| `composition_source_failures_total` | Source failures |
| `composition_partial_results_total` | Partial responses |
| `composition_cache_hits_total` | Cache hits |
| `composition_cache_misses_total` | Cache misses |
| `composition_fanout_size` | Source operations per request |
| `composition_active_requests` | Active compositions |

### 18.2 Distributed tracing

A composition trace should include:

```text
Composition Request
    |
    +-- Authorization
    |
    +-- Cache Lookup
    |
    +-- CRM Operation
    |
    +-- ERP Operation
    |
    +-- Billing Operation
    |
    +-- Result Normalization
    |
    +-- Response Assembly
```

Use OpenTelemetry correlation across the composition service and Integration Runtime.

### 18.3 Performance principles

- Prefer bounded parallelism for independent calls.
- Avoid unnecessary sequential dependencies.
- Enforce deadlines.
- Use caching selectively.
- Prevent excessive fan-out.
- Apply backpressure.
- Monitor source latency independently.
- Measure end-to-end latency, not only composition service latency.

---

## 19. Testing Strategy

### 19.1 Unit testing

- Definition validation.
- Query planning.
- Result normalization.
- Response merging.
- Partial result policies.
- Cache key generation.
- Field-level filtering.
- Error classification.

### 19.2 Integration testing

- Multiple connector invocation.
- Parallel source execution.
- Cache behavior.
- Authorization integration.
- Source timeout handling.
- Schema compatibility.
- BFF integration.

### 19.3 Security testing

- Cross-tenant cache leakage.
- Unauthorized source access.
- Field-level data leakage.
- SSRF through dynamic endpoints.
- Excessive fan-out.
- Cache authorization bypass.
- Malformed source responses.

### 19.4 Resilience testing

- Source outage.
- Partial source failure.
- Slow source response.
- Broker outage.
- Cache outage.
- Duplicate requests.
- Client cancellation.
- Concurrent load.

---

## 20. Functional and Non-Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-036-001 | Support declarative API composition definitions. | P0 |
| INT-036-002 | Support immutable composition versions. | P0 |
| INT-036-003 | Support composition validation. | P0 |
| INT-036-004 | Support multiple source operations. | P0 |
| INT-036-005 | Support parallel source execution. | P0 |
| INT-036-006 | Support sequential dependencies where required. | P0 |
| INT-036-007 | Support result normalization. | P0 |
| INT-036-008 | Support response merging. | P0 |
| INT-036-009 | Support required and optional sources. | P0 |
| INT-036-010 | Support partial results. | P1 |
| INT-036-011 | Support synchronous composition. | P0 |
| INT-036-012 | Support asynchronous composition. | P1 |
| INT-036-013 | Support distributed query coordination. | P1 |
| INT-036-014 | Support frontend-specific BFF APIs. | P1 |
| INT-036-015 | Support agent-facing business capability APIs. | P0 |
| INT-036-016 | Support source provenance. | P0 |
| INT-036-017 | Support data freshness metadata. | P0 |
| INT-036-018 | Support bounded concurrency. | P0 |
| INT-036-019 | Support per-source timeout policies. | P0 |
| INT-036-020 | Support bounded retry policies. | P0 |
| INT-036-021 | Support policy-controlled caching. | P1 |
| INT-036-022 | Support cache invalidation. | P1 |
| INT-036-023 | Enforce tenant-aware cache isolation. | P0 |
| INT-036-024 | Enforce source-level authorization. | P0 |
| INT-036-025 | Support field-level filtering. | P1 |
| INT-036-026 | Support output schema validation. | P0 |
| INT-036-027 | Support composition dependency analysis. | P1 |
| INT-036-028 | Support distributed tracing. | P0 |
| INT-036-029 | Support composition execution audit. | P0 |
| INT-036-030 | Prevent unbounded fan-out. | P0 |
| INT-036-031 | Support cancellation of asynchronous composition. | P1 |
| INT-036-032 | Support consistent error contracts. | P0 |
| INT-036-033 | Support source-specific failure reporting. | P0 |
| INT-036-034 | Support composition performance monitoring. | P1 |
| INT-036-035 | Prevent unauthorized data disclosure through aggregation. | P0 |

---

## 21. Implementation Roadmap

### Phase 1 — Composition Foundation

- Composition definition schema.
- Definition validation.
- Composition registry.
- Version management.
- Basic sequential composition.
- Integration Runtime adapter.

### Phase 2 — Parallel Composition

- Parallel execution.
- Bounded concurrency.
- Timeout handling.
- Response normalization.
- Required and optional sources.

### Phase 3 — Security and Governance

- Source authorization.
- Field-level filtering.
- Tenant-aware policies.
- Audit.
- Dependency management.

### Phase 4 — Performance

- Redis caching.
- Cache invalidation.
- Query planning.
- Performance monitoring.
- Fan-out governance.

### Phase 5 — BFF and Agent Integration

- Frontend-specific APIs.
- Agent-facing capability APIs.
- Workflow integration.
- Asynchronous composition.

### Phase 6 — Enterprise Optimization

- Advanced distributed query planning.
- Dependency impact analysis.
- Advanced caching.
- Operational analytics.
- Cost-aware query optimization.

---

## 22. Definition of Done

### Architecture

- [ ] API composition contracts defined.
- [ ] BFF boundaries defined.
- [ ] Distributed query responsibilities defined.
- [ ] Connector Runtime integration established.

### Execution

- [ ] Multiple source operations supported.
- [ ] Parallel execution supported.
- [ ] Partial results handled explicitly.
- [ ] Response schemas validated.
- [ ] Source provenance retained.

### Security

- [ ] Source authorization enforced.
- [ ] Field-level filtering implemented where required.
- [ ] Tenant-aware cache isolation tested.
- [ ] Unauthorized source operations rejected.
- [ ] Cache cannot bypass authorization.

### Reliability

- [ ] Deadlines propagated.
- [ ] Concurrency bounded.
- [ ] Retries classified and bounded.
- [ ] Source failures isolated.
- [ ] Cancellation handled.

### Operations

- [ ] Distributed tracing implemented.
- [ ] Metrics available.
- [ ] Composition execution history available.
- [ ] Failure alerts defined.
- [ ] Performance testing completed.

---

## 23. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Composition service becomes a monolith | High coupling | Keep domain services separate |
| Excessive fan-out | System overload | Concurrency and complexity limits |
| Inconsistent source data | Incorrect business conclusions | Provenance and freshness metadata |
| Cache leakage | Data exposure | Tenant and authorization-aware keys |
| Partial data misunderstood | Incorrect decisions | Explicit partial status |
| BFF duplicates business logic | Maintenance complexity | Keep business rules in domain services |
| Authorization applied only at entry point | Data leakage | Source and field-level authorization |
| Source latency dominates performance | Poor user experience | Parallel execution and deadlines |

---

## 24. Final Architecture Recommendation

Implement API composition as a dedicated integration capability that coordinates approved enterprise operations through the Integration Runtime.

Maintain three clear interfaces:

1. **Frontend BFF APIs:** optimized for user experience.
2. **Agent-facing capability APIs:** optimized for governed business operations.
3. **Internal composition APIs:** reusable integration services for workflows and platform components.

Use bounded parallel execution, explicit consistency metadata, source provenance, authorization-aware caching and controlled partial-result semantics.

Avoid turning the composition layer into a general-purpose distributed database or an unrestricted proxy to enterprise systems.

**Core principle: API composition simplifies access to enterprise capabilities without weakening the security, ownership or consistency boundaries of the underlying systems.**

**Document status:** Architecture baseline proposed.
