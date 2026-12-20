# Platform API Security, Webhook & External Access Architecture

**Document ID:** DOC-70  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the security architecture for external access to the Agent Harness.

The platform exposes APIs and event interfaces to:

- Human users through the React frontend.
- Enterprise applications.
- External automation systems.
- CI/CD pipelines.
- Enterprise integrations.
- Approved partner applications.
- Webhook providers.
- Administrative clients.

These interfaces create security boundaries that must be explicitly controlled.

The objectives are to:

1. Secure all public and private API endpoints.
2. Establish consistent authentication and authorization.
3. Protect tenant boundaries.
4. Prevent API abuse and resource exhaustion.
5. Secure webhook ingestion and delivery.
6. Protect service-to-service communication.
7. Govern external application access.
8. Prevent credential and sensitive data exposure.
9. Establish API monitoring, audit, and incident response.
10. Support secure external access without exposing internal execution infrastructure.

## 2. Security Principles

| Principle | Description |
|---|---|
| Zero Trust | No request is trusted solely because of its network location. |
| Default deny | Access is denied unless explicitly authorized. |
| Least privilege | Every user and application receives minimum required permissions. |
| Defense in depth | Multiple enforcement layers protect external interfaces. |
| Tenant isolation | Every request is evaluated within a trusted tenant context. |
| Explicit trust boundaries | External content and identities are treated as untrusted until validated. |
| Secure by default | APIs are private unless explicitly approved for external exposure. |
| Fail closed | Protected operations are denied when critical authorization controls cannot be evaluated. |
| Auditability | Sensitive requests and operations are traceable. |
| Resource protection | API access cannot bypass platform quotas or execution budgets. |

## 3. External Access Architecture

All external requests must enter through approved access boundaries.

```mermaid
flowchart TB
    subgraph CLIENTS["External Consumers"]
        USER["Human Users"]
        APP["Enterprise Applications"]
        CICD["CI/CD Systems"]
        PARTNER["Approved Partners"]
        PROVIDER["Webhook Providers"]
    end

    subgraph EDGE["External Access Boundary"]
        WAF["WAF / DDoS Protection"]
        GW["API Gateway"]
        WH["Webhook Ingress"]
    end

    subgraph CONTROL["Platform Control Plane"]
        AUTH["Authentication"]
        AUTHZ["Authorization / Policy"]
        API["FastAPI Platform APIs"]
        AUDIT["Audit Service"]
    end

    subgraph INTERNAL["Internal Platform"]
        EXEC["Execution API"]
        WF["Workflow Engine"]
        TEG["Tool Execution Gateway"]
        INT["Integration Layer"]
        DB[("PostgreSQL")]
    end

    USER --> WAF
    APP --> WAF
    CICD --> WAF
    PARTNER --> WAF
    PROVIDER --> WH

    WAF --> GW
    GW --> AUTH
    AUTH --> AUTHZ
    AUTHZ --> API
    API --> EXEC
    API --> WF
    API --> TEG
    WH --> API

    API --> AUDIT
    EXEC --> DB
    WF --> DB
    TEG --> INT
```

### 3.1 External Access Rules

- Public API traffic must enter through the approved edge.
- Internal workers must not be directly exposed to the internet.
- PostgreSQL, Redis, object storage, and message brokers must not be publicly accessible.
- Webhook endpoints must be separately controlled from ordinary user-facing API endpoints.
- Administrative APIs should have stricter access policies than ordinary application APIs.
- Service-to-service calls must authenticate independently of network location.

## 4. API Gateway Security

The API Gateway is responsible for common edge controls.

Responsibilities include:

- TLS termination.
- Request size limits.
- Request rate limiting.
- IP reputation and threat filtering.
- DDoS protection.
- Routing.
- API version routing.
- Authentication integration where appropriate.
- Request correlation.
- Basic request validation.
- Security headers.
- Access logging.

The gateway does not replace domain-level authorization.

### 4.1 Gateway Enforcement

The gateway should reject:

- Invalid HTTP methods.
- Unsupported content types.
- Excessively large requests.
- Invalid protocol behavior.
- Requests exceeding configured rate limits.
- Requests matching known abuse patterns.

The gateway should not make complex business authorization decisions that belong to domain services.

## 5. Authentication Architecture

The platform should use an OpenID Connect (OIDC) compatible identity provider for human users.

### 5.1 Human Authentication

Recommended flow:

1. User accesses the frontend.
2. Frontend redirects to the identity provider.
3. User authenticates.
4. Identity provider issues an authorization response.
5. Platform validates the authentication result.
6. Platform establishes a trusted session.
7. API requests use the authenticated identity.

Use Authorization Code Flow with PKCE for browser-based public clients.

Evaluate a Backend-for-Frontend (BFF) pattern for enterprise deployments to reduce browser token exposure.

### 5.2 Machine-to-Machine Authentication

External applications should use an appropriate workload identity mechanism.

Preferred mechanisms:

- OAuth 2.0 Client Credentials with controlled client authentication.
- Workload identity federation.
- Mutual TLS where justified.
- Managed identity in supported cloud environments.

Avoid long-lived static API keys for high-privilege integrations.

### 5.3 Identity Context

Authenticated requests should resolve to a trusted security context containing:

- Principal ID.
- Principal type.
- Tenant ID.
- Granted scopes.
- Roles.
- Relevant attributes.
- Authentication method.
- Session or credential identity.
- Correlation ID.

Tenant ID must be resolved from validated identity and membership context, not trusted directly from a client-supplied header or body field.

## 6. Authorization Architecture

Authorization uses centralized policy evaluation with enforcement at each protected resource boundary.

### 6.1 Authorization Model

Combine:

- Role-Based Access Control (RBAC).
- Attribute-Based Access Control (ABAC).
- Resource-level permissions.
- Tenant membership.
- Operation-specific policy.

Example roles:

| Role | Typical Permissions |
|---|---|
| Platform Administrator | Platform-level administration |
| Tenant Administrator | Tenant configuration |
| Security Administrator | Security policies and audit |
| Developer | Agent and workflow development |
| Operator | Operational monitoring and recovery |
| Auditor | Read-only audit access |
| Business User | Approved workflow execution |

### 6.2 Authorization Requirements

Every sensitive API must verify:

1. Authenticated principal.
2. Tenant membership.
3. Resource ownership or access.
4. Required operation permission.
5. Relevant contextual attributes.
6. Applicable policy.
7. Additional approval requirements where applicable.

A frontend role check is not authorization.

An opaque resource ID is not an access control.

## 7. Tenant Isolation at the API Boundary

Tenant isolation must be enforced for every request.

### 7.1 Trusted Tenant Resolution

The request processing sequence:

```mermaid
sequenceDiagram
    participant C as Client
    participant G as API Gateway
    participant A as Authentication
    participant P as Policy Engine
    participant S as Platform Service
    participant D as Database

    C->>G: Request with authentication
    G->>A: Validate identity
    A-->>G: Trusted principal
    G->>P: Evaluate tenant and permission
    P-->>G: Decision
    G->>S: Authorized request context
    S->>D: Tenant-scoped query
    D-->>S: Authorized data
    S-->>C: Response
```

The service must independently enforce its authorization responsibilities.

### 7.2 Tenant Isolation Controls

- Trusted tenant context propagation.
- Tenant-scoped database queries.
- PostgreSQL Row-Level Security where appropriate.
- Tenant-scoped cache keys.
- Tenant-scoped object storage access.
- Tenant-scoped event subscriptions.
- Tenant-aware background jobs.
- Cross-tenant access tests.

Missing tenant context must fail closed for tenant-owned resources.

## 8. API Protection Controls

### 8.1 Input Validation

Every API must validate:

- Request schema.
- Parameter types.
- Field lengths.
- Enumerated values.
- File types.
- Content size.
- Nested object structure.
- Business constraints.

Reject unexpected fields where strict contracts are required.

### 8.2 Output Validation

Responses must:

- Follow defined schemas.
- Avoid exposing internal implementation details.
- Exclude secrets and credentials.
- Respect data classification.
- Apply field-level authorization where necessary.

### 8.3 Request Size Limits

Define limits for:

- JSON request bodies.
- Multipart uploads.
- File uploads.
- Query parameters.
- Header size.
- Nested structures.

Large files should use the Artifact Service's controlled upload flow rather than unrestricted API payloads.

### 8.4 HTTP Security

Apply appropriate controls:

- HTTPS only.
- Secure cookie attributes.
- Appropriate security headers.
- Strict transport security where applicable.
- Safe content types.
- Controlled CORS.
- Protection against cross-site request forgery where cookie-based authentication is used.

## 9. Rate Limiting and Abuse Prevention

Rate limiting protects the platform from abuse and resource exhaustion.

### 9.1 Rate-Limit Dimensions

Rate limits should be applied across several dimensions:

- IP address.
- User.
- Application identity.
- Tenant.
- API endpoint.
- Resource.
- Workflow type.
- Integration.
- Execution concurrency.

### 9.2 Rate-Limit Categories

| Category | Example |
|---|---|
| Authentication | Login and token requests |
| API | General request volume |
| Execution | Workflow submission |
| Administrative | Configuration changes |
| Artifact | Upload and download |
| Webhook | Incoming event volume |
| Streaming | Concurrent SSE connections |
| Integration | Connector API calls |

### 9.3 Execution Admission Control

Execution submission requires more than HTTP rate limiting.

Before accepting a new execution, validate:

- Tenant concurrency.
- Tenant quota.
- Workflow eligibility.
- Budget availability.
- Worker capacity.
- Required integration availability.
- Policy approval.

Return an appropriate response when capacity or quota is exceeded.

Do not accept unlimited work into the queue simply because the API request is inexpensive.

### 9.4 Abuse Detection

Monitor:

- Authentication anomalies.
- Unusual request patterns.
- Excessive failed authorization.
- Repeated expensive operations.
- Enumeration attempts.
- Suspicious webhook traffic.
- Unusual tenant resource consumption.

## 10. API Idempotency

Mutating endpoints should support idempotency where duplicate submission could cause harmful effects.

Examples:

- Creating executions.
- Publishing workflow versions.
- Initiating deployments.
- Submitting approval decisions.
- Creating external operations.

### 10.1 Idempotency Requirements

An idempotency record should include:

- Tenant ID.
- Principal ID.
- Operation.
- Idempotency key.
- Request fingerprint.
- Result reference.
- Status.
- Expiration.

Reusing the same key with a different request fingerprint must be rejected.

Idempotency records must be stored durably for operations requiring reliable duplicate protection.

## 11. Webhook Security Architecture

Webhooks allow external systems to notify the platform about events.

Examples:

- GitHub or GitLab repository events.
- CI/CD notifications.
- Enterprise ticket updates.
- Approval callbacks.
- External workflow triggers.
- Integration status notifications.

Webhook endpoints are high-risk external interfaces because attackers may attempt to forge, replay, or flood events.

### 11.1 Webhook Processing Architecture

```mermaid
flowchart TD
    EXT["External Provider"]
    ING["Webhook Ingress"]
    SIZE["Size and Content Validation"]
    SIG["Signature Verification"]
    TIME["Timestamp Validation"]
    REPLAY["Replay / Deduplication Check"]
    AUTH["Provider and Endpoint Authorization"]
    QUEUE["Durable Event Queue"]
    PROC["Async Event Processor"]
    AUDIT["Audit Record"]

    EXT --> ING
    ING --> SIZE
    SIZE --> SIG
    SIG --> TIME
    TIME --> REPLAY
    REPLAY --> AUTH
    AUTH --> QUEUE
    QUEUE --> PROC
    PROC --> AUDIT
```

### 11.2 Signature Verification

Where supported, verify webhook signatures using the provider's documented cryptographic mechanism.

Requirements:

- Use the raw request body for signature verification when required by the provider.
- Use constant-time comparison.
- Rotate webhook secrets.
- Restrict accepted algorithms to approved mechanisms.
- Reject invalid signatures.
- Never trust a provider name supplied only in the payload.

### 11.3 Timestamp Validation

Where the provider includes a signed timestamp:

- Validate timestamp freshness.
- Enforce a configured tolerance.
- Reject stale or excessively future-dated events.
- Account for documented provider retry behavior.

### 11.4 Replay Protection

Use a stable provider event identifier when available.

Persist processed event identifiers using a uniqueness constraint.

Duplicate delivery should not repeat business side effects.

If the provider does not provide a stable event ID, define a provider-specific deduplication strategy. A payload hash alone may not reliably distinguish legitimate repeated events from duplicates.

### 11.5 Asynchronous Processing

Webhook ingestion should:

1. Validate the request.
2. Authenticate the provider.
3. Persist or durably enqueue the accepted event.
4. Return an appropriate acknowledgment.
5. Process the event asynchronously.
6. Record processing outcome.
7. Retry eligible failures safely.

Do not perform long-running agent execution inside the webhook HTTP request.

### 11.6 Webhook Tenant Binding

Webhook endpoints must be bound to an approved:

- Tenant.
- Provider.
- Integration instance.
- Event subscription.
- Credential configuration.

A payload must never select an arbitrary tenant.

### 11.7 Webhook Payload Handling

Webhook payloads are untrusted input.

Apply:

- Schema validation.
- Size limits.
- Content-type validation.
- Sanitization where needed.
- Data classification.
- Prompt-injection controls if content is later passed to an agent.

A webhook event does not grant an agent permission to execute the operation described in the event.

## 12. Outbound Webhook Security

The platform may also deliver events to external consumers.

Outbound delivery must support:

- Registered endpoint ownership.
- Endpoint verification.
- TLS validation.
- Signed payloads.
- Delivery retries.
- Idempotent event identifiers.
- Delivery logs.
- Subscription-level authorization.
- Secret rotation.

### 12.1 SSRF Protection

Outbound webhook endpoints create Server-Side Request Forgery risks.

Controls should include:

- Reject private and link-local address ranges unless explicitly approved.
- Block cloud metadata endpoints.
- Restrict destination ports.
- Validate DNS resolution.
- Revalidate resolved addresses during connection establishment.
- Prevent DNS rebinding.
- Restrict redirects.
- Use controlled egress networking.

Allowlisted enterprise endpoints should use explicit administrative configuration and appropriate validation.

## 13. CORS and Browser Security

CORS must be configured explicitly.

Requirements:

- Allow only approved frontend origins.
- Avoid wildcard origins when credentials are enabled.
- Restrict HTTP methods.
- Restrict allowed headers.
- Expose only required response headers.
- Limit preflight caching appropriately.

CORS is a browser security mechanism, not API authorization.

Non-browser clients can bypass CORS restrictions.

### 13.1 CSRF Protection

If browser authentication uses cookies:

- Use appropriate SameSite settings.
- Enable secure cookie attributes.
- Apply anti-CSRF tokens or an equivalent protection mechanism.
- Validate Origin and Referer where appropriate.

If using a BFF, protect session endpoints and state-changing requests.

## 14. SSE and Streaming Security

The platform uses Server-Sent Events for execution updates.

Streaming endpoints must enforce:

- Authentication.
- Tenant membership.
- Execution-level authorization.
- Event-level filtering.
- Connection limits.
- Idle timeouts.
- Reconnection controls.
- Durable event cursor validation.

A client must not subscribe to another tenant's execution by changing an execution ID.

### 14.1 Event Security

Do not publish:

- Credentials.
- Internal secrets.
- Unredacted sensitive model context.
- Unauthorized tool arguments.
- Raw internal exception details.

Use the appropriate event visibility policy for user, operator, and administrator roles.

## 15. API Versioning and Deprecation

External APIs must have controlled versioning.

Recommended initial pattern:

`/api/v1/...`

Requirements:

- Explicit contract version.
- Backward-compatible changes where possible.
- Documented deprecation periods.
- Migration guidance.
- Version-specific authorization compatibility.
- Usage monitoring before retirement.

Breaking changes require a new API version or a formally governed compatibility strategy.

## 16. External Application Registration

External applications should be registered before accessing platform APIs.

An application record should contain:

- Application ID.
- Owner.
- Tenant association.
- Application type.
- Redirect URIs where applicable.
- Allowed scopes.
- Authentication method.
- Credential references.
- Environment.
- Lifecycle state.
- Expiration and review information.

### 16.1 Application Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Registered
    Registered --> Validated
    Validated --> Active
    Active --> Suspended
    Active --> Revoked
    Suspended --> Active
    Suspended --> Revoked
    Revoked --> [*]
```

Application credentials must support rotation and revocation.

## 17. Administrative API Protection

Administrative APIs require stronger controls because they can change platform-wide behavior.

Examples:

- Tenant provisioning.
- User and role management.
- Policy administration.
- Model profile changes.
- Integration configuration.
- Release promotion.
- Operational recovery.
- Secret reference management.

Controls should include:

- Dedicated administrative permissions.
- Strong authentication.
- Step-up authentication where appropriate.
- Time-limited privileged access.
- Separation of duties.
- Human approval for high-risk operations.
- Immutable audit records.

Platform administrators must not automatically gain unrestricted access to tenant business data.

## 18. API Security Monitoring and Audit

Security telemetry should capture:

- Request ID.
- Correlation ID.
- Principal.
- Tenant.
- Client application.
- Endpoint.
- HTTP method.
- Response status.
- Authorization outcome.
- Rate-limit decision.
- Source metadata appropriate to privacy policy.
- Webhook verification outcome.
- Idempotency result.

Do not log:

- Access tokens.
- Passwords.
- API secrets.
- Private keys.
- Full sensitive request bodies by default.
- Unredacted credentials in query parameters.

### 18.1 Security Alerts

Alert on:

- Repeated authentication failures.
- Abnormal authorization denials.
- Cross-tenant access attempts.
- Invalid webhook signatures.
- Replay attempts.
- API enumeration patterns.
- Rate-limit abuse.
- Suspicious administrative activity.
- Unexpected high-volume execution submission.

## 19. API Security Testing

Security testing must include:

### Authentication

- Missing token.
- Invalid token.
- Expired token.
- Revoked credentials.
- Invalid client identity.

### Authorization

- Missing permissions.
- Cross-tenant access.
- Privilege escalation.
- Unauthorized administrative access.
- Resource enumeration.

### API Abuse

- Request flooding.
- Oversized payloads.
- Excessive concurrent executions.
- Malformed requests.
- Idempotency-key reuse.

### Webhooks

- Invalid signatures.
- Stale timestamps.
- Duplicate events.
- Forged provider identity.
- Oversized payloads.
- Malformed event schemas.

### Browser Security

- CORS violations.
- CSRF attempts.
- Session misuse.
- Insecure cookie configuration.

### Streaming

- Unauthorized execution subscriptions.
- Cross-tenant event access.
- Invalid event cursors.
- Excessive connection attempts.

## 20. Backend Architecture

Suggested backend module structure:

```text
backend/src/agent_harness/
├── api_security/
│   ├── authentication/
│   ├── authorization/
│   ├── request_validation/
│   ├── rate_limiting/
│   ├── idempotency/
│   ├── tenant_context/
│   ├── security_headers/
│   └── middleware/
│
├── external_access/
│   ├── application_registry/
│   ├── api_clients/
│   ├── credentials/
│   └── access_policies/
│
├── webhooks/
│   ├── ingress/
│   ├── signature_verification/
│   ├── replay_protection/
│   ├── event_registry/
│   ├── delivery/
│   └── processing/
│
└── security_audit/
    ├── event_collector/
    ├── security_events/
    └── audit_publisher/
```

This is a logical organization. Physical service separation should follow deployment and operational requirements.

## 21. API Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| APS-001 | All external API traffic must use approved entry points. | Must |
| APS-002 | Enforce TLS for external communication. | Must |
| APS-003 | Support OIDC-based human authentication. | Must |
| APS-004 | Support secure machine-to-machine authentication. | Must |
| APS-005 | Enforce RBAC and ABAC authorization. | Must |
| APS-006 | Resolve tenant context from trusted identity. | Must |
| APS-007 | Enforce tenant isolation on every protected resource. | Must |
| APS-008 | Apply request validation and size limits. | Must |
| APS-009 | Apply API rate limiting. | Must |
| APS-010 | Apply execution admission control. | Must |
| APS-011 | Support durable idempotency for sensitive mutations. | Must |
| APS-012 | Secure incoming webhook signatures. | Must |
| APS-013 | Implement webhook replay protection. | Must |
| APS-014 | Process webhooks asynchronously. | Must |
| APS-015 | Bind webhook subscriptions to approved tenant integrations. | Must |
| APS-016 | Secure outbound webhook delivery. | Must |
| APS-017 | Prevent SSRF through outbound HTTP operations. | Must |
| APS-018 | Configure CORS explicitly. | Must |
| APS-019 | Protect cookie-based sessions against CSRF. | Must |
| APS-020 | Enforce execution-level authorization for SSE subscriptions. | Must |
| APS-021 | Secure administrative APIs with privileged access controls. | Must |
| APS-022 | Support external application registration and revocation. | Must |
| APS-023 | Audit sensitive API and webhook activity. | Must |
| APS-024 | Prevent sensitive information from entering ordinary logs. | Must |
| APS-025 | Monitor API abuse and suspicious activity. | Must |
| APS-026 | Support API versioning and controlled deprecation. | Must |
| APS-027 | Support API security regression testing. | Must |
| APS-028 | Fail closed when critical authorization controls are unavailable. | Must |

## 22. Implementation Roadmap

### Phase 1 — API Security Foundation

- Establish API Gateway.
- Integrate OIDC.
- Implement trusted tenant context.
- Implement RBAC and ABAC enforcement.
- Add request validation.
- Configure CORS and security headers.
- Establish security audit events.

### Phase 2 — Abuse Prevention

- Add rate limiting.
- Add execution admission control.
- Implement idempotency.
- Add request size limits.
- Add suspicious activity monitoring.

### Phase 3 — Webhook Security

- Implement webhook registry.
- Add signature verification.
- Add replay protection.
- Add asynchronous processing.
- Implement outbound signed webhooks.
- Add SSRF protection.

### Phase 4 — Advanced External Access

- Implement external application registration.
- Support workload identity federation.
- Strengthen administrative API protection.
- Improve SSE authorization.
- Establish API lifecycle governance.

### Phase 5 — Enterprise Hardening

- Integrate enterprise API security tooling.
- Add advanced abuse detection.
- Add automated security regression.
- Implement external API risk reporting.
- Validate all external access boundaries through penetration testing.

## 23. Definition of Done

External API security is production-ready when:

- Public APIs enter through approved gateways.
- Human and machine authentication are supported.
- Authorization is enforced by backend services.
- Tenant context is trusted and validated.
- Cross-tenant access tests pass.
- API rate limits are enforced.
- Execution admission control is active.
- Sensitive mutations support idempotency.
- Webhooks are authenticated and replay-protected.
- Outbound webhook SSRF controls are implemented.
- CORS and CSRF protections are appropriate.
- SSE subscriptions are execution-authorized.
- Administrative APIs are protected.
- Security events are auditable.
- API security regression tests are automated.

## 24. Open Decisions

| Decision | Status |
|---|---|
| API Gateway technology | To select |
| WAF and DDoS provider | To select |
| Identity provider | To select |
| BFF versus direct browser API access | To evaluate |
| Machine identity strategy | To define |
| API rate-limit backend | Redis or gateway-native mechanism |
| Webhook signature standard | Provider-specific |
| Outbound webhook signing standard | To define |
| Webhook event retention | To define |
| External application registration workflow | To define |
| API penetration testing approach | To select |
| Security alert integration | Align with security operations |

---

**Architecture decision:** All external access to the Agent Harness will use governed API boundaries. Authentication, authorization, tenant isolation, rate limiting, idempotency, webhook verification, replay protection, and auditability are mandatory controls. The API Gateway provides perimeter enforcement, while application services retain responsibility for resource-level authorization and business security. Internal execution infrastructure and data services will never be exposed directly to external consumers.
