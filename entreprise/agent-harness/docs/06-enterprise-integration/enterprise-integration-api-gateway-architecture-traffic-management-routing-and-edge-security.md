# INT-038 — Enterprise Integration API Gateway Architecture, Traffic Management, Routing & Edge Security

**Document ID:** INT-038  
**Domain:** Enterprise Integration Layer  
**Status:** Proposed Architecture Baseline  
**Version:** 1.0  
**Audience:** Enterprise Architects, Solution Architects, Backend Engineers, Platform Engineers, Security Engineers, Network Engineers, DevOps Engineers  
**Related Documents:** INT-008, INT-009, INT-010, INT-011, INT-013, INT-014, INT-016, INT-017, INT-018, INT-020, INT-023, INT-024, INT-025, INT-026, INT-028, INT-029, INT-036, INT-037

---

# 1. Executive Summary

This document defines the API Gateway architecture for the Agent Harness Enterprise Integration Layer.

The API Gateway provides a centralized, controlled entry point for API consumers. It applies consistent network-level and request-level controls before traffic reaches platform APIs, GraphQL routers, integration services, or approved external-facing capabilities.

The gateway is a critical security and traffic-management boundary, but it must not become the owner of business authorization, integration execution, workflow orchestration, or domain logic.

The architecture must provide:

- Centralized API entry and routing.
- TLS termination and transport security.
- Authentication integration.
- Request validation and normalization.
- Traffic shaping and rate limiting.
- Tenant-aware quotas.
- API version routing.
- Load balancing and health-based routing.
- Request-size and connection limits.
- DDoS and abuse protection.
- WAF integration where appropriate.
- Circuit breaking and bounded retries.
- Observability and audit correlation.
- Controlled API publication and lifecycle management.
- High availability and disaster recovery.

## 1.1 Architecture Decision Summary

The recommended architecture is:

1. All externally accessible platform APIs pass through a governed API Gateway.
2. Internal service-to-service traffic uses approved internal routing and workload identity controls.
3. The gateway performs authentication integration and validates trusted identity context.
4. Business authorization remains enforced by domain services and the central policy architecture.
5. Tenant identity is derived from trusted authentication context, never from arbitrary client headers.
6. Rate limiting operates at multiple levels: global, tenant, client, principal, API and operation.
7. API routing is declarative, versioned and governed.
8. Sensitive headers and credentials are removed or protected before forwarding.
9. Retries are limited to operations whose safety is established.
10. Gateway availability and capacity are treated as platform-critical concerns.

**The gateway is the controlled traffic boundary, not the sole security boundary.**

---

# 2. Purpose and Scope

## 2.1 Purpose

Define the architecture, responsibilities and operational standards for API traffic entering and traversing the Enterprise Integration Layer.

## 2.2 Scope

This document covers:

- External API gateway.
- Internal API routing principles.
- Request routing and service discovery.
- Authentication integration.
- Edge security.
- Traffic management.
- Rate limiting.
- Tenant-aware routing.
- API versioning.
- Load balancing.
- Request and response controls.
- Resilience.
- Gateway observability.
- Deployment and high availability.
- API publication and configuration governance.

## 2.3 Out of Scope

The following are defined in related documents:

| Concern | Reference |
|---|---|
| Business-level authorization | INT-013 |
| Connector execution | INT-014 |
| Connector lifecycle | INT-011 |
| Usage quotas and fair allocation | INT-020 |
| API composition | INT-036 |
| GraphQL federation | INT-037 |
| Webhook delivery | INT-029 |
| Integration observability | INT-008 |
| Disaster recovery | INT-026 |
| API version governance | INT-028 |

---

# 3. API Gateway Architectural Principles

| Principle | Description |
|---|---|
| Centralized external entry | External API traffic uses a governed gateway. |
| Defense in depth | Gateway controls complement service-level security. |
| Zero Trust | Every request and service interaction is verified. |
| Least privilege | Consumers receive only the access required. |
| Tenant isolation | Routing and traffic controls preserve tenant boundaries. |
| Declarative routing | Routes are configuration-driven and versioned. |
| Business logic separation | Gateway does not own domain business rules. |
| Bounded resource usage | Requests, connections and traffic are controlled. |
| Observable traffic | Requests can be correlated across services. |
| Resilient operation | Gateway failure must not cause unsafe request replay. |
| Secure defaults | Unconfigured routes and unknown hosts are denied. |
| Progressive delivery | Gateway configuration changes are tested and released safely. |

---

# 4. Gateway Responsibilities and Boundaries

## 4.1 Gateway Responsibilities

The gateway is responsible for:

- Receiving external HTTP traffic.
- TLS termination.
- Host and route validation.
- Request normalization.
- Authentication integration.
- Token validation where supported.
- Request-size enforcement.
- Header filtering.
- API route selection.
- Load balancing.
- Rate limiting.
- Connection management.
- Protocol-level protections.
- Request and response correlation.
- Edge security policy enforcement.
- Operational telemetry.

## 4.2 Responsibilities That Must Remain Outside the Gateway

The gateway must not become the primary owner of:

- Business authorization.
- Resource ownership validation.
- Connector credentials.
- Enterprise system credentials.
- Agent execution.
- Workflow state.
- Saga coordination.
- Business data transformation.
- Domain-specific validation.
- Approval decisions.
- Financial calculations.
- Long-running integration operations.

These capabilities belong to the corresponding domain services and platform components.

## 4.3 Responsibility Matrix

| Capability | API Gateway | Domain Service | Policy Service |
|---|---|---|---|
| TLS termination | Primary | Optional internal TLS | No |
| Route selection | Primary | No | No |
| Token validation | Primary integration | Defense-in-depth validation | No |
| Tenant context validation | Primary integration | Mandatory verification | Supporting |
| Resource authorization | No | Enforcement | Decision |
| Rate limiting | Edge controls | Domain controls | Policy input |
| Business validation | No | Primary | No |
| Connector credentials | No | Via Credential Broker | No |
| Request audit | Traffic metadata | Business operation audit | Policy decision audit |
| Workflow orchestration | No | Workflow service | No |

---

# 5. Logical Architecture

## 5.1 High-Level Architecture

```mermaid
flowchart TB
    subgraph Consumers
        WEB[Web Frontend]
        CLIENT[Enterprise API Clients]
        AGENT[Approved Agent Consumers]
        PARTNER[External Partners]
    end

    subgraph Edge["Edge Security Layer"]
        DNS[DNS]
        CDN[CDN and DDoS Protection]
        WAF[Web Application Firewall]
        TLS[TLS and Certificate Management]
    end

    subgraph Gateway["API Gateway Layer"]
        ENTRY[Gateway Entry]
        AUTH[Authentication Validation]
        ROUTE[Route Management]
        RATE[Rate Limiting]
        FILTER[Request and Header Filtering]
        LB[Load Balancing]
    end

    subgraph Platform["Platform API Layer"]
        CP[Control Plane API]
        GRAPHQL[GraphQL Router]
        COMPOSE[API Composition Service]
        INTAPI[Integration API]
        WEBHOOK[Webhook API]
    end

    subgraph Services["Domain and Runtime Services"]
        IAM[IAM and Policy Services]
        RUNTIME[Integration Runtime]
        EXEC[Execution Services]
        EVENTS[Event Infrastructure]
    end

    WEB --> DNS
    CLIENT --> DNS
    AGENT --> DNS
    PARTNER --> DNS

    DNS --> CDN
    CDN --> WAF
    WAF --> TLS
    TLS --> ENTRY

    ENTRY --> AUTH
    AUTH --> FILTER
    FILTER --> RATE
    RATE --> ROUTE
    ROUTE --> LB

    LB --> CP
    LB --> GRAPHQL
    LB --> COMPOSE
    LB --> INTAPI
    LB --> WEBHOOK

    CP --> IAM
    GRAPHQL --> IAM
    COMPOSE --> RUNTIME
    INTAPI --> RUNTIME
    WEBHOOK --> EVENTS

    RUNTIME --> EXEC
```

## 5.2 Traffic Path

Typical external request:

1. Client resolves the platform API hostname.
2. Traffic reaches the approved edge infrastructure.
3. DDoS and WAF controls inspect traffic.
4. TLS is established or terminated at the approved boundary.
5. Gateway validates host, route and request constraints.
6. Authentication is validated.
7. Trusted identity context is established.
8. Request and tenant-level traffic controls are applied.
9. Request is routed to the appropriate platform service.
10. Domain service performs business authorization.
11. Response is returned through the gateway.
12. Correlation and telemetry are recorded.

---

# 6. Gateway Deployment Architecture

## 6.1 Logical Deployment Options

The platform may deploy:

- Managed cloud API Gateway.
- Self-managed API Gateway.
- Kubernetes ingress and gateway infrastructure.
- A combination of edge gateway and internal API gateway.

Selection depends on:

- Cloud environment.
- Network topology.
- Enterprise security standards.
- Operational maturity.
- Traffic profile.
- Multi-region requirements.
- Cost and licensing.
- Required gateway features.

## 6.2 Recommended Logical Separation

Use two logical traffic boundaries:

**External Gateway**

Handles:

- Internet-facing requests.
- Public API hostname.
- WAF and DDoS integration.
- External authentication.
- External rate limits.
- API consumer routing.

**Internal Gateway or Service Mesh**

Handles:

- Service-to-service routing.
- Workload identity.
- Internal service authorization integration.
- Internal traffic encryption.
- Service discovery.
- Internal traffic telemetry.

A service mesh is optional. It should be introduced only where internal traffic complexity and operational needs justify it.

## 6.3 Do Not Expose Internal Services Directly

The following should not be publicly accessible:

- Connector workers.
- Database endpoints.
- Message brokers.
- Redis.
- Internal policy services.
- Secrets managers.
- Workflow workers.
- Internal administration services.

Administrative APIs must be protected through approved network and identity controls.

---

# 7. Authentication and Trusted Identity Context

## 7.1 Authentication Architecture

The gateway integrates with the platform's OIDC identity architecture.

Supported authentication patterns may include:

- OAuth 2.0 access tokens.
- OIDC-backed user sessions.
- Client credentials for service identities.
- Workload identity for internal services.
- Approved mTLS-based client authentication.

The exact method depends on consumer type.

## 7.2 Token Validation

Where the gateway performs token validation, it must validate:

- Signature.
- Issuer.
- Audience.
- Expiration.
- Not-before time.
- Approved signing algorithms.
- Required claims.
- Key rotation state.

The gateway must not accept unsigned or weakly validated tokens.

## 7.3 Trusted Context Propagation

After authentication, the gateway may propagate a trusted context to internal services.

Example:

```text
X-Trusted-Principal-Id
X-Trusted-Tenant-Id
X-Trusted-Principal-Type
X-Correlation-Id
X-Request-Id
```

These names are illustrative.

Rules:

- Remove any client-supplied versions of trusted headers.
- Generate or validate context at the trusted boundary.
- Protect context using internal network trust and workload identity.
- Do not rely on headers alone where services can be reached outside the trusted gateway path.
- Domain services must validate tenant and principal context.
- Never allow a caller to select an arbitrary tenant through a request header.

## 7.4 Token Forwarding

Forwarding the original user access token is not always appropriate.

Preferred approach:

- Use the original token only when the downstream audience and trust model explicitly support it.
- Otherwise exchange or obtain a scoped downstream token.
- Use workload identity for service-to-service calls.
- Preserve user-delegation context where business authorization requires it.
- Avoid broad tokens with unnecessary scopes.

---

# 8. Request Routing and Service Discovery

## 8.1 Routing Model

Routing is based on governed route definitions.

Potential routing dimensions:

- Hostname.
- HTTP method.
- Path.
- API version.
- Consumer identity.
- Environment.
- Tenant deployment.
- Region.
- Service health.

Routing must not depend on untrusted arbitrary request values.

## 8.2 Route Definition

Illustrative configuration:

```yaml
route:
  id: integration-api-v1
  host: api.example.com
  path: /api/v1/integrations/*
  methods:
    - GET
    - POST
    - PATCH
    - DELETE

  target:
    service: integration-api
    port: 8000

  security:
    authentication: required
    policy_profile: integration-api
    tenant_context: required

  limits:
    request_size_mb: 5
    timeout_seconds: 30
    requests_per_second: 100

  resilience:
    retries: 0
```

This is a logical example. The production schema must be validated against the selected gateway product.

## 8.3 Service Discovery

The gateway should resolve services through controlled service discovery.

Possible mechanisms:

- Kubernetes service discovery.
- Cloud service registry.
- Private DNS.
- Approved service registry.

Requirements:

- Avoid hard-coded ephemeral instance addresses.
- Validate service identity.
- Use health-aware routing.
- Prevent routing to unauthorized destinations.
- Support controlled endpoint updates.

## 8.4 Route Configuration Governance

Route definitions must be:

- Version-controlled.
- Validated before deployment.
- Environment-aware.
- Reviewed by authorized owners.
- Auditable.
- Deployable through CI/CD.
- Reversible.
- Protected against unauthorized modification.

Production route changes must not be performed through unrestricted manual configuration.

---

# 9. API Versioning and Lifecycle

## 9.1 Versioning Strategy

Use explicit API versioning for externally consumed APIs.

Example:

```text
/api/v1/projects
/api/v1/executions
/api/v2/projects
```

Versioning policy is defined by INT-028.

The gateway is responsible for routing approved versions, not deciding business compatibility.

## 9.2 Version Routing

The gateway must:

- Route only published API versions.
- Reject unsupported versions.
- Support controlled migration periods.
- Preserve existing consumer behavior during compatible upgrades.
- Allow controlled traffic migration.
- Support rollback to a previous route configuration.

## 9.3 Deprecation

Deprecated APIs should include:

- Deprecation status.
- Consumer notification.
- Migration guidance.
- Target retirement date.
- Usage monitoring.
- Exception handling.
- Retirement approval.

The gateway may expose deprecation headers when appropriate.

---

# 10. Traffic Management and Rate Limiting

## 10.1 Rate-Limiting Dimensions

Rate limiting must support multiple dimensions:

| Dimension | Example |
|---|---|
| Global | Platform-wide request ceiling. |
| Tenant | Maximum requests for one tenant. |
| Client | Registered API consumer quota. |
| Principal | Individual user or service identity. |
| API | Requests to a specific API. |
| Operation | Expensive operation limits. |
| IP/network | Edge abuse protection. |
| Region | Regional capacity limits. |

## 10.2 Rate-Limiting Algorithms

Supported strategies may include:

- Token bucket.
- Leaky bucket.
- Fixed window.
- Sliding window.

Token bucket is a suitable default for many API workloads because it supports controlled bursts while maintaining an average request rate.

## 10.3 Rate-Limit Hierarchy

Example:

```text
Platform
  └── Tenant
       └── API Client
            └── Principal
                 └── API Operation
```

A request must satisfy all applicable limits.

The gateway's rate limits complement the durable usage and quota controls in INT-020.

## 10.4 Distributed Rate Limiting

For horizontally scaled gateways, rate-limit state must be coordinated.

Options include:

- Managed gateway-native distributed limits.
- Redis-backed distributed counters.
- Dedicated quota service.

Redis may be used for fast distributed enforcement, but durable usage and financial records must remain in their authoritative stores.

## 10.5 Rate-Limit Response

Example:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 10
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1790000000
```

Header names and semantics must be standardized.

Do not reveal internal quota implementation details unnecessarily.

## 10.6 Quota Exhaustion

The gateway must:

- Reject requests that exceed enforced limits.
- Return a stable error contract.
- Avoid queueing unlimited excess traffic.
- Emit operational metrics.
- Support authorized temporary overrides.
- Preserve tenant fairness.

An override must be time-bound, scoped and audited.

---

# 11. Request and Response Controls

## 11.1 Request Controls

The gateway must enforce:

- Maximum request size.
- Maximum header size.
- Maximum URL length.
- Maximum connection duration.
- Request timeout.
- Supported HTTP methods.
- Supported content types.
- Header allowlists and denylists.
- Request normalization.
- Invalid host rejection.
- Malformed request rejection.

## 11.2 Response Controls

The gateway may enforce:

- Response size limits.
- Header sanitization.
- Security headers.
- Cache-control policy.
- Compression policy.
- Response timeout.
- Standardized correlation headers.

It must not modify business response semantics in ways that break API contracts.

## 11.3 Header Management

Remove or restrict:

- Client-supplied trusted identity headers.
- Unnecessary internal routing headers.
- Untrusted forwarding headers.
- Sensitive internal diagnostics.
- Unapproved hop-by-hop headers.

Forwarded client IP information must be derived from trusted proxy configuration, not arbitrary client headers.

---

# 12. Edge Security Architecture

## 12.1 DDoS Protection

Use managed or dedicated DDoS protection where appropriate.

Controls may include:

- Network-layer traffic filtering.
- Connection-rate limits.
- Request-rate limits.
- Bot detection.
- Traffic anomaly detection.
- Automated mitigation.
- Capacity protection.

DDoS controls must be tested without creating unnecessary false positives for legitimate enterprise consumers.

## 12.2 Web Application Firewall

A WAF may inspect:

- Common injection patterns.
- Malformed HTTP requests.
- Suspicious payloads.
- Known attack signatures.
- Bot traffic.
- Abnormal request patterns.

WAF rules must be maintained and tested to reduce false positives.

A WAF does not replace application-level input validation.

## 12.3 Network Controls

Recommended controls:

- Public gateway endpoints only.
- Private service endpoints.
- Network segmentation.
- Restricted egress.
- Explicit firewall policies.
- Approved DNS resolution.
- mTLS for sensitive internal communication where appropriate.
- No public database or broker endpoints.

## 12.4 TLS

Requirements:

- TLS 1.2 minimum where compatibility requires it; prefer TLS 1.3.
- Managed certificate lifecycle.
- Automated renewal.
- Strong cipher suites.
- Certificate validation.
- Controlled trust stores.
- mTLS for selected internal or partner integrations.

Certificate expiry must be monitored.

---

# 13. Resilience and Failure Handling

## 13.1 Gateway Resilience Controls

The gateway must support:

- Multiple replicas or managed HA.
- Health checks.
- Load balancing.
- Bounded connection pools.
- Request deadlines.
- Circuit breaking where supported.
- Backpressure.
- Controlled failover.
- Configuration rollback.
- Graceful shutdown.

## 13.2 Retry Policy

Retries must be operation-aware.

| Operation | Default Gateway Retry |
|---|---|
| GET read | Limited retry may be allowed. |
| HEAD | Limited retry may be allowed. |
| PUT | Only when application idempotency is guaranteed. |
| DELETE | Only when idempotency semantics are confirmed. |
| POST | Disabled by default. |
| Workflow submission | Disabled unless idempotency contract is enforced. |
| External side-effect operation | Disabled unless safe replay is proven. |

A gateway timeout does not prove the downstream operation failed.

The gateway must not blindly replay an operation with unknown side effects.

## 13.3 Circuit Breakers

Circuit breakers should be applied to appropriate downstream dependencies.

They must:

- Open after configured failure thresholds.
- Support controlled half-open recovery.
- Be scoped to meaningful service or dependency boundaries.
- Avoid treating normal business errors as infrastructure failures.
- Emit state transition events.
- Support operational visibility.

## 13.4 Backpressure

When downstream services are overloaded:

- Reject or defer new work based on operation semantics.
- Respect tenant quotas.
- Limit in-flight requests.
- Avoid unlimited buffering.
- Return retry guidance where appropriate.
- Preserve execution durability for accepted asynchronous operations.

---

# 14. API Gateway and Asynchronous Operations

The gateway should distinguish between:

**Synchronous API requests**

Examples:

- Read project metadata.
- Retrieve execution status.
- List integrations.
- Validate a small configuration.

**Asynchronous commands**

Examples:

- Start a long-running agent workflow.
- Synchronize a large dataset.
- Execute a bulk operation.
- Run a long-running enterprise process.

For asynchronous commands:

1. Gateway routes the command.
2. Domain API validates and authorizes it.
3. Domain API creates a durable operation record.
4. The request returns an operation identifier.
5. Workers process the operation asynchronously.
6. Consumers retrieve status through approved APIs or event subscriptions.

The gateway must not hold HTTP connections open for long-running workflows unless there is an explicitly justified streaming design.

---

# 15. Multi-Tenancy and Isolation

## 15.1 Tenant Context

Tenant context must be derived from trusted authentication and platform registration.

The gateway must not trust:

- Arbitrary tenant headers.
- Client-provided organization IDs.
- Unvalidated URL tenant identifiers.
- Unverified custom claims.

## 15.2 Tenant-Aware Routing

Where dedicated tenant deployments exist, routing may consider trusted tenant deployment metadata.

Example:

```text
Authenticated Tenant
       |
       v
Tenant Deployment Registry
       |
       v
Approved Regional Gateway Target
```

Routing must not expose one tenant's private deployment to another tenant.

## 15.3 Fairness

Traffic management must prevent noisy tenants from degrading service for others.

Controls include:

- Per-tenant request limits.
- Per-tenant concurrency.
- Weighted fair allocation.
- Priority classes.
- Burst limits.
- Tenant-specific monitoring.

---

# 16. Observability and Audit

## 16.1 Gateway Metrics

| Metric | Purpose |
|---|---|
| gateway_requests_total | Request volume. |
| gateway_request_duration | End-to-end gateway latency. |
| gateway_5xx_rate | Upstream and gateway failures. |
| gateway_4xx_rate | Client and policy errors. |
| gateway_active_connections | Connection pressure. |
| gateway_upstream_latency | Backend response time. |
| gateway_rate_limit_events | Throttling frequency. |
| gateway_auth_failures | Authentication failures. |
| gateway_route_failures | Routing errors. |
| gateway_payload_rejections | Request-size violations. |
| gateway_circuit_breaker_state | Dependency protection state. |
| gateway_config_revision | Active configuration revision. |

## 16.2 Distributed Tracing

Every request should include or receive:

- Trace ID.
- Request ID.
- Correlation ID.
- Tenant identifier in protected telemetry context.
- Client identity reference.
- Route identifier.
- API version.
- Upstream service.
- Status code.
- Duration.

Sensitive tokens and raw authorization headers must never be recorded.

## 16.3 Audit Events

Audit important gateway administrative operations:

- Route creation and modification.
- API publication.
- Rate-limit changes.
- Authentication policy changes.
- Certificate changes.
- WAF policy changes.
- Tenant routing changes.
- Emergency route suspension.
- Configuration rollback.

Routine request telemetry and business audit events must remain distinguishable.

---

# 17. Gateway Configuration Governance

## 17.1 Configuration Categories

| Category | Examples |
|---|---|
| Routes | Hosts, paths, methods, upstream services. |
| Security | Authentication, TLS, WAF, header policies. |
| Traffic | Rate limits, concurrency, connection pools. |
| Resilience | Timeouts, circuit breakers, retries. |
| Versioning | API version routing. |
| Tenant | Tenant routing and limits. |
| Observability | Metrics, tracing and log settings. |

## 17.2 Configuration Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> VALIDATING
    VALIDATING --> APPROVED
    VALIDATING --> REJECTED
    REJECTED --> DRAFT
    APPROVED --> DEPLOYING
    DEPLOYING --> ACTIVE
    DEPLOYING --> FAILED
    FAILED --> ROLLED_BACK
    ACTIVE --> SUPERSEDED
    ACTIVE --> SUSPENDED
```

## 17.3 Change Management

Every production configuration change must include:

- Change identifier.
- Owner.
- Reason.
- Version.
- Validation result.
- Security review where required.
- Approval.
- Deployment environment.
- Rollback plan.
- Audit record.

Gateway configuration must be deployed through the governed release process defined in INT-016.

---

# 18. High Availability and Disaster Recovery

## 18.1 High Availability

The gateway must not be a single point of failure.

Required capabilities:

- Multiple instances or managed HA.
- Health-aware routing.
- Redundant network paths where required.
- Redundant DNS.
- Certificate renewal resilience.
- Configuration replication.
- Regional redundancy where required.
- Load testing.
- Failure testing.

## 18.2 Disaster Recovery

Recovery must include:

- Gateway configuration backup.
- Route and policy restoration.
- Certificate and key recovery through approved secret-management processes.
- DNS recovery.
- Regional traffic migration.
- Dependency validation.
- Controlled failback.

Do not store private key material in ordinary gateway configuration backups.

RTO and RPO targets must align with INT-026 and the approved platform SLOs.

---

# 19. Technology Selection

## 19.1 Candidate Gateway Categories

| Category | Examples |
|---|---|
| Managed cloud gateways | Cloud-provider API Gateway products. |
| Open-source gateways | Kong, Envoy-based gateway deployments. |
| Kubernetes-native gateways | Gateway API-compatible implementations. |
| Enterprise API management | Platforms offering API lifecycle and developer portal capabilities. |

These are candidate categories, not a final product selection.

## 19.2 Evaluation Criteria

Evaluate:

- OIDC and OAuth support.
- mTLS.
- WAF and DDoS integration.
- Distributed rate limiting.
- Tenant-aware policies.
- API version routing.
- Kubernetes compatibility.
- Multi-region support.
- Observability integration.
- Configuration-as-code.
- Developer portal integration.
- Operational complexity.
- Licensing and total cost.
- Vendor lock-in.
- Availability and support model.

## 19.3 Recommendation

Avoid implementing custom gateway functionality inside FastAPI.

Use a mature gateway product for edge traffic management.

FastAPI remains responsible for platform and domain API implementation.

The final product should be selected through a proof of concept covering authentication, tenant isolation, traffic control, routing, observability and failure handling.

---

# 20. Backend and Infrastructure Structure

## 20.1 Logical Infrastructure Structure

```text
infrastructure/
├── gateway/
│   ├── base/
│   │   ├── routes/
│   │   ├── policies/
│   │   ├── security/
│   │   └── traffic/
│   ├── environments/
│   │   ├── development/
│   │   ├── staging/
│   │   └── production/
│   ├── certificates/
│   ├── waf/
│   ├── monitoring/
│   └── tests/
├── networking/
│   ├── ingress/
│   ├── private-endpoints/
│   ├── dns/
│   └── firewall/
└── deployment/
```

This is an infrastructure organization proposal, not an instruction to store private certificates or key material in Git.

## 20.2 Backend Responsibilities

The backend should provide:

- API registration metadata.
- Route ownership metadata.
- Consumer registration.
- API version lifecycle.
- Usage and quota integration.
- Gateway configuration generation where appropriate.
- Administrative APIs.
- Audit integration.
- Operational dashboards.

The backend should not attempt to recreate gateway data-plane functions.

---

# 21. Administrative Frontend

The Agent Harness frontend should provide an API Gateway management area for authorized platform administrators.

## 21.1 Main Screens

### Gateway Overview

- Gateway health.
- Request volume.
- Latency.
- Error rates.
- Active connections.
- Traffic by tenant.
- Traffic by API.
- Regional availability.

### API Routes

- Route list.
- Host and path.
- API version.
- Target service.
- Status.
- Owner.
- Configuration revision.

### Consumer Management

- Registered API clients.
- Authentication method.
- Approved scopes.
- Tenant assignment.
- Rate-limit profile.
- Lifecycle status.

### Traffic Policies

- Global limits.
- Tenant limits.
- Client limits.
- Operation limits.
- Concurrency settings.
- Override history.

### Security Policies

- TLS status.
- Certificate expiry.
- WAF policy.
- Authentication policy.
- Header filtering.
- Network exposure.

### Change Management

- Configuration history.
- Pending changes.
- Approval status.
- Deployment state.
- Rollback actions.

## 21.2 Frontend Security

- Only authorized administrators can manage gateway configuration.
- Sensitive infrastructure details must be restricted.
- Secrets must never be displayed.
- High-impact changes require explicit confirmation and appropriate approval.
- Every administrative action must be audited.

---

# 22. Testing Strategy

## 22.1 Required Test Categories

| Category | Coverage |
|---|---|
| Route validation | Correct host, path and method routing. |
| Authentication | Token validation and rejection. |
| Authorization integration | Trusted identity propagation. |
| Tenant isolation | No cross-tenant routing or context leakage. |
| Rate limiting | All configured limit dimensions. |
| Request limits | Header, URL and payload sizes. |
| WAF | Detection and false-positive behavior. |
| TLS | Protocol and certificate validation. |
| Resilience | Backend failure and circuit breaking. |
| Retry safety | No unsafe request replay. |
| Configuration | Validation, deployment and rollback. |
| HA | Instance and availability-zone failure. |
| Performance | Throughput and latency. |
| Observability | Trace and audit propagation. |
| Security | Header spoofing, request smuggling and abuse cases. |

## 22.2 Critical Security Tests

1. Submit a forged tenant header.
2. Submit forged trusted-principal headers.
3. Use an invalid or expired token.
4. Attempt access to an unpublished API version.
5. Attempt oversized payloads.
6. Attempt malformed host headers.
7. Test untrusted forwarding headers.
8. Attempt unauthorized route access.
9. Test direct access to internal services.
10. Simulate distributed rate-limit state failure.
11. Simulate gateway replica failure.
12. Simulate backend timeout during a write operation.
13. Attempt to bypass WAF controls.
14. Attempt unauthorized gateway configuration changes.

---

# 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-038-001 | The platform shall provide a governed API Gateway for external APIs. | P1 |
| INT-038-002 | The gateway shall support TLS termination. | P1 |
| INT-038-003 | The gateway shall integrate with platform authentication. | P1 |
| INT-038-004 | The gateway shall validate approved token properties. | P1 |
| INT-038-005 | The gateway shall remove untrusted identity headers. | P1 |
| INT-038-006 | The gateway shall propagate trusted request context. | P1 |
| INT-038-007 | The gateway shall support declarative route configuration. | P1 |
| INT-038-008 | The gateway shall support controlled service discovery. | P1 |
| INT-038-009 | The gateway shall support API version routing. | P1 |
| INT-038-010 | The gateway shall support health-aware load balancing. | P1 |
| INT-038-011 | The gateway shall enforce request-size limits. | P1 |
| INT-038-012 | The gateway shall enforce header and URL limits. | P1 |
| INT-038-013 | The gateway shall support global rate limits. | P1 |
| INT-038-014 | The gateway shall support tenant-specific rate limits. | P1 |
| INT-038-015 | The gateway shall support client-specific rate limits. | P2 |
| INT-038-016 | The gateway shall support principal and operation-level controls. | P2 |
| INT-038-017 | The gateway shall support controlled traffic bursts. | P1 |
| INT-038-018 | The gateway shall support WAF integration. | P1 |
| INT-038-019 | The gateway shall support DDoS protection integration. | P1 |
| INT-038-020 | The gateway shall support request and response header policies. | P1 |
| INT-038-021 | The gateway shall support configurable timeouts. | P1 |
| INT-038-022 | The gateway shall support safe, bounded retry policies. | P1 |
| INT-038-023 | The gateway shall support circuit-breaker integration. | P2 |
| INT-038-024 | The gateway shall support connection and concurrency limits. | P1 |
| INT-038-025 | The gateway shall support multi-tenant traffic isolation. | P1 |
| INT-038-026 | The gateway shall expose operational metrics. | P1 |
| INT-038-027 | The gateway shall propagate distributed tracing context. | P1 |
| INT-038-028 | The gateway shall audit administrative configuration changes. | P1 |
| INT-038-029 | The gateway shall support configuration versioning. | P1 |
| INT-038-030 | The gateway shall support controlled configuration rollback. | P1 |
| INT-038-031 | The gateway shall support high availability. | P1 |
| INT-038-032 | The gateway shall support disaster recovery procedures. | P1 |
| INT-038-033 | The gateway shall prevent unauthorized direct exposure of internal services. | P1 |
| INT-038-034 | The gateway shall support controlled consumer registration. | P2 |
| INT-038-035 | The gateway shall integrate with platform usage and quota governance. | P1 |

---

# 24. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-038-001 | Gateway availability shall meet approved platform SLOs. |
| NFR-038-002 | Gateway configuration shall be version-controlled and auditable. |
| NFR-038-003 | Gateway operations shall support horizontal scaling. |
| NFR-038-004 | Gateway traffic shall be observable through distributed tracing. |
| NFR-038-005 | Tenant traffic controls shall prevent noisy-neighbor degradation. |
| NFR-038-006 | Gateway failure shall not cause unsafe replay of external operations. |
| NFR-038-007 | Internal services shall not rely solely on gateway authentication. |
| NFR-038-008 | Gateway data-plane operations shall have bounded resource consumption. |
| NFR-038-009 | Gateway secrets shall be managed through approved secret-management systems. |
| NFR-038-010 | Gateway recovery shall follow approved disaster recovery objectives. |

---

# 25. Implementation Roadmap

## Phase 1 — API Gateway Foundation

Deliver:

- Gateway product selection.
- DNS and TLS configuration.
- External entry point.
- Initial routes.
- Authentication integration.
- Request limits.
- Basic traffic management.
- Health checks.
- Observability.

**Exit criteria:** All external platform APIs use the governed entry point.

## Phase 2 — Security and Tenant Controls

Deliver:

- Tenant-aware context.
- Trusted header filtering.
- WAF integration.
- DDoS protection.
- Tenant and client rate limits.
- Administrative audit.
- Internal service exposure restrictions.

**Exit criteria:** Security and tenant isolation controls pass validation.

## Phase 3 — Advanced Traffic Management

Deliver:

- Advanced routing.
- API version migration.
- Concurrency limits.
- Circuit breakers.
- Controlled traffic migration.
- Tenant-specific routing.
- Usage analytics.

**Exit criteria:** Gateway can handle expected traffic profiles and backend failures safely.

## Phase 4 — Enterprise Operations

Deliver:

- High availability.
- Multi-region routing where required.
- Automated configuration deployment.
- Progressive delivery.
- Disaster recovery.
- Operational dashboards.
- Security incident integration.

**Exit criteria:** Gateway is operationally ready for production workloads.

---

# 26. Definition of Done

- [ ] Gateway architecture and product selection are approved.
- [ ] External traffic uses the governed gateway.
- [ ] Internal service exposure is restricted.
- [ ] TLS and certificate management are operational.
- [ ] Authentication integration is validated.
- [ ] Trusted identity context is protected.
- [ ] Tenant identity cannot be spoofed.
- [ ] Business authorization remains in domain services and policy enforcement.
- [ ] Routes are version-controlled.
- [ ] Rate limiting works across required dimensions.
- [ ] Request and response limits are enforced.
- [ ] WAF and DDoS controls are integrated.
- [ ] Retry behavior is safe.
- [ ] Circuit-breaker and backpressure behavior is tested.
- [ ] Gateway metrics and tracing are available.
- [ ] Administrative changes are audited.
- [ ] Configuration deployment and rollback are tested.
- [ ] High availability is validated.
- [ ] Disaster recovery procedures are documented and tested.
- [ ] Security and performance testing passes.

---

# 27. Architecture Decision Records

## ADR-038-001 — Centralized External API Gateway

**Decision:** All externally accessible platform APIs use a governed API Gateway.

**Rationale:** Centralizes edge security, routing, traffic controls and observability.

## ADR-038-002 — Business Authorization Remains in Domain Services

**Decision:** The gateway does not replace domain-level authorization.

**Rationale:** Resource ownership and business permissions require domain context.

## ADR-038-003 — Trusted Identity Context

**Decision:** The gateway establishes trusted identity context and removes client-supplied trusted headers.

**Rationale:** Prevents identity and tenant spoofing.

## ADR-038-004 — Declarative Route Governance

**Decision:** Route configuration is version-controlled and released through CI/CD.

**Rationale:** Prevents untracked production routing changes.

## ADR-038-005 — Bounded and Safe Retries

**Decision:** Retries are disabled by default for unsafe write operations.

**Rationale:** A timeout does not prove that a remote side effect did not occur.

## ADR-038-006 — Separate External and Internal Traffic Controls

**Decision:** External gateway controls and internal service-to-service controls are logically separated.

**Rationale:** Different trust boundaries require different identity, network and traffic policies.

---

# 28. Final Architecture Recommendation

The API Gateway should be treated as a foundational platform infrastructure capability.

It provides a consistent and secure entry point, but it does not replace:

- IAM.
- Business authorization.
- Integration Runtime.
- Connector governance.
- Workflow orchestration.
- Usage and quota management.
- API lifecycle management.
- Observability and audit.

The implementation should begin with a mature gateway product, declarative route configuration, centralized authentication integration, tenant-aware traffic controls and comprehensive observability.

Advanced capabilities such as multi-region routing, sophisticated traffic steering and service-mesh integration should be introduced when operational requirements justify them.

**Final decision:** Establish one governed external API entry architecture, preserve internal service boundaries, and enforce security at both the gateway and the domain execution layers.
