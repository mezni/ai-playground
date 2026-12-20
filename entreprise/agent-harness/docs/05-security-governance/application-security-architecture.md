# Application Security Architecture

**Document ID:** DOC-33  
**File:** `docs/05-security-governance/application-security-architecture.md`  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security Architecture

---

## 1. Purpose

This document defines application-layer security requirements and architecture for the Agent Harness platform.

It establishes security controls for:

- Backend APIs and application services.
- React frontend and browser interactions.
- Authentication and authorization enforcement.
- Input validation and output encoding.
- File uploads and artifact handling.
- Asynchronous execution APIs and event streaming.
- Webhooks and external callbacks.
- Application logging and error handling.
- Software dependencies and development pipelines.

The objective is to prevent application vulnerabilities from compromising platform security, tenant isolation, enterprise integrations, agent execution, or sensitive business data.

## 2. Scope

This document covers application security across the following components:

1. Frontend application.
2. FastAPI backend.
3. API gateway and application middleware.
4. Agent and workflow management APIs.
5. Execution submission and monitoring APIs.
6. Integration and tool execution APIs.
7. File and artifact management.
8. Webhook endpoints.
9. Server-Sent Events (SSE).
10. CI/CD and application supply chain.

The following documents provide complementary security controls:

| Document | Responsibility |
|---|---|
| Security Architecture | Overall security architecture |
| Identity and Access Management | Authentication and identity lifecycle |
| Authorization Model | RBAC, ABAC and permission enforcement |
| Guardrails Architecture | Agent and execution controls |
| Prompt Injection Defense | Untrusted content and instruction attacks |
| Secrets Management | Credentials, keys and encryption |
| Network Security | Network segmentation, ingress and egress |
| Threat Model | Threat identification and mitigation |

## 3. Security Principles

The application must follow these principles:

### 3.1 Server-side enforcement

- All authentication must be validated by the backend.
- All authorization decisions must be enforced by trusted backend components.
- The frontend must not determine whether an operation is permitted.
- Tenant context must come from trusted authentication and execution context.
- Client-supplied role, tenant, permission and identity claims must never be trusted without server-side validation.

### 3.2 Defense in depth

Apply multiple controls at different application boundaries:

- Request validation.
- Authentication.
- Authorization.
- Business-rule validation.
- Policy evaluation.
- Output validation.
- Audit logging.
- Rate limiting.
- Monitoring and alerting.

### 3.3 Secure defaults

- Deny access by default.
- Reject malformed requests.
- Do not expose internal errors.
- Do not return unnecessary data.
- Disable unused endpoints and methods.
- Require explicit permission for sensitive operations.

### 3.4 Separation of responsibilities

The application must distinguish:

- Authentication: who is making the request?
- Authorization: what may they do?
- Business validation: is the requested operation valid?
- Guardrails: does the operation comply with execution policies?
- Audit: what happened and under whose authority?

These responsibilities must not be collapsed into frontend logic or agent instructions.

## 4. Application Security Architecture

### 4.1 Logical architecture

```mermaid
flowchart TB
    USER["Human User"]
    BROWSER["Browser"]
    FRONTEND["React Frontend"]
    EDGE["WAF / API Gateway"]
    API["FastAPI Application"]
    AUTH["Authentication Middleware"]
    AUTHZ["Authorization Service"]
    VALIDATION["Request Validation"]
    POLICY["Policy & Guardrail Enforcement"]
    SERVICES["Application Services"]
    TOOL["Tool Execution Gateway"]
    DATA["Data Access Layer"]
    DB[("PostgreSQL")]
    CACHE[("Redis")]
    STORAGE[("Object Storage")]
    AUDIT["Audit & Security Events"]

    USER --> BROWSER
    BROWSER --> FRONTEND
    FRONTEND --> EDGE
    EDGE --> API
    API --> AUTH
    AUTH --> AUTHZ
    AUTHZ --> VALIDATION
    VALIDATION --> POLICY
    POLICY --> SERVICES
    SERVICES --> TOOL
    SERVICES --> DATA
    DATA --> DB
    DATA --> CACHE
    DATA --> STORAGE

    AUTH --> AUDIT
    AUTHZ --> AUDIT
    POLICY --> AUDIT
    SERVICES --> AUDIT
    TOOL --> AUDIT
```

### 4.2 Request processing pipeline

Every protected API request must follow a consistent processing pipeline:

1. Receive request through the approved ingress.
2. Apply request-size and protocol restrictions.
3. Validate authentication credentials.
4. Resolve the trusted user and tenant context.
5. Validate request structure and data types.
6. Evaluate authorization for the requested resource and action.
7. Apply applicable policies and business constraints.
8. Execute the application operation.
9. Validate and sanitize the response.
10. Record relevant audit and telemetry events.
11. Return the response.

Not every request requires the same business policy evaluation, but authentication, authorization where applicable, and input validation must not be bypassed.

## 5. API Security

### 5.1 API design principles

All APIs must follow secure REST API design practices.

Requirements:

- Use HTTPS for all external communication.
- Use explicit HTTP methods and resource-oriented endpoints.
- Validate content types.
- Restrict accepted request sizes.
- Validate path, query and body parameters.
- Enforce authorization on every protected operation.
- Apply pagination limits.
- Avoid exposing internal database identifiers where unnecessary.
- Avoid mass assignment.
- Use explicit request and response schemas.
- Apply rate limits to sensitive and resource-intensive endpoints.
- Version APIs where compatibility requires it.

Example:

```text
POST   /api/v1/executions
GET    /api/v1/executions/{execution_id}
POST   /api/v1/executions/{execution_id}/cancel
GET    /api/v1/executions/{execution_id}/events

GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/agents/{agent_id}
PUT    /api/v1/agents/{agent_id}
DELETE /api/v1/agents/{agent_id}
```

### 5.2 Authentication enforcement

FastAPI must validate incoming authentication credentials before protected application operations.

The implementation must:

- Validate token signature using trusted issuer keys.
- Validate issuer and audience.
- Validate expiration and not-before claims.
- Validate permitted signing algorithms.
- Handle key rotation.
- Reject malformed or expired tokens.
- Validate scopes and other required claims.
- Avoid trusting unverified JWT payloads.
- Support revocation or session termination where required by the chosen identity architecture.

OIDC should be used for human authentication.

Service-to-service authentication should use workload identities or an approved equivalent mechanism.

### 5.3 Authorization enforcement

Authorization must be applied at the application service and resource boundaries.

Example:

```python
async def get_execution(
    execution_id: UUID,
    current_user: UserContext,
    authorization_service: AuthorizationService,
    execution_service: ExecutionService,
):
    await authorization_service.require_permission(
        subject=current_user,
        action="execution.read",
        resource_id=execution_id,
    )

    return await execution_service.get_execution(
        execution_id=execution_id,
        tenant_id=current_user.tenant_id,
    )
```

This is illustrative. The actual implementation must use the platform's established authorization contracts.

Important controls:

- Do not rely only on route-level role checks.
- Enforce resource-level authorization.
- Prevent insecure direct object references (IDOR).
- Validate ownership and tenant scope in data access.
- Apply authorization to list, export, download, update and delete operations.
- Protect administrative endpoints separately.
- Re-evaluate authorization for sensitive asynchronous operations when they execute.

### 5.4 Tenant isolation

Tenant isolation must be enforced across all application data access.

Controls:

- Derive tenant identity from a trusted execution context.
- Never accept tenant identity as an authoritative request-body field.
- Include tenant scope in repository queries.
- Validate tenant ownership before accessing resources.
- Apply tenant scoping to object storage paths and access policies.
- Isolate cache keys by tenant.
- Apply tenant scoping to traces, logs, artifacts and evaluation datasets.
- Test cross-tenant access attempts explicitly.

Example:

```python
async def get_project(
    project_id: UUID,
    tenant_id: UUID,
    repository: ProjectRepository,
):
    project = await repository.get_by_id(
        project_id=project_id,
        tenant_id=tenant_id,
    )

    if project is None:
        raise ResourceNotFoundError()

    return project
```

Database-level protections, such as PostgreSQL Row-Level Security, may provide additional defense in depth. They do not replace application authorization.

## 6. Frontend Security

### 6.1 Frontend security boundary

The React application is an untrusted client environment.

The browser must not contain:

- LLM provider API keys.
- Enterprise connector credentials.
- Database credentials.
- Secrets manager credentials.
- Private signing keys.
- Internal service credentials.
- Privileged platform tokens.

All sensitive operations must be performed through authorized backend APIs.

### 6.2 Authentication and token handling

The preferred browser authentication pattern is an OIDC Authorization Code Flow with PKCE.

For a browser application, evaluate a Backend-for-Frontend (BFF) pattern using secure server-managed sessions.

Where browser-managed tokens are required:

- Keep tokens short-lived.
- Avoid storing sensitive tokens in `localStorage` or `sessionStorage`.
- Use memory-based handling where appropriate.
- Never expose refresh tokens to unnecessary browser code.
- Protect against token leakage through URLs, logs and browser telemetry.

For cookie-based sessions, use:

- `HttpOnly`.
- `Secure`.
- Appropriate `SameSite` settings.
- CSRF protection for state-changing requests.
- Session rotation after authentication and privilege changes.
- Explicit logout and session invalidation.

### 6.3 Cross-Site Scripting (XSS)

React provides useful escaping for ordinary rendered text, but it does not eliminate XSS risk.

Controls:

- Avoid `dangerouslySetInnerHTML`.
- Sanitize HTML when rich content must be rendered.
- Do not execute user-provided JavaScript.
- Avoid unsafe URL schemes.
- Validate links and external navigation destinations.
- Use a restrictive Content Security Policy.
- Review Markdown rendering and syntax-highlighting libraries.
- Treat agent-generated HTML and external content as untrusted.

Agent outputs, documentation previews and generated artifacts must be rendered using safe components and appropriate sanitization.

### 6.4 Cross-Site Request Forgery (CSRF)

For cookie-based authentication:

- Use CSRF tokens or an equivalent robust defense.
- Validate request origin where appropriate.
- Use secure SameSite cookie settings.
- Do not rely on CORS as the sole CSRF defense.
- Protect all state-changing operations.

### 6.5 Content Security Policy

Configure a restrictive CSP appropriate to the application.

Example policy direction:

```text
default-src 'self';
script-src 'self';
object-src 'none';
base-uri 'self';
frame-ancestors 'none';
form-action 'self';
```

Additional directives must be defined for approved API connections, images, fonts and other resources.

Avoid broad wildcard allowances and unnecessary `unsafe-inline` or `unsafe-eval`.

Deploy CSP in report-only mode initially when needed, then enforce after validating legitimate application dependencies.

### 6.6 Frontend data protection

- Do not log tokens or sensitive form content.
- Avoid exposing sensitive data in browser error messages.
- Mask secrets and personal information where appropriate.
- Clear sensitive client state after logout.
- Avoid storing sensitive execution outputs unnecessarily.
- Prevent unauthorized users from accessing administrative UI routes, while retaining backend authorization as the actual enforcement boundary.

## 7. Input Validation and Injection Protection

### 7.1 Request validation

Use Pydantic models for FastAPI request validation.

Validate:

- Data types.
- Required fields.
- Maximum lengths.
- Allowed enumerations.
- UUID and identifier formats.
- Numeric ranges.
- Nested object structures.
- Array sizes.
- File metadata.
- Content types.

Example:

```python
from pydantic import BaseModel, Field

class CreateExecutionRequest(BaseModel):
    agent_id: str
    input: dict[str, object]
    max_duration_seconds: int = Field(
        default=600,
        ge=1,
        le=3600,
    )
```

Validation limits must be aligned with tenant quotas and execution policies.

### 7.2 SQL injection

- Use SQLAlchemy parameterized queries or equivalent safe database interfaces.
- Never concatenate untrusted values into SQL.
- Restrict dynamic sorting and filtering to explicit allowlists.
- Avoid exposing raw SQL execution to agents.
- Apply least-privilege database accounts.

### 7.3 Command injection

- Avoid shell execution where possible.
- Prefer safe library APIs.
- If process execution is required, use argument arrays rather than shell command strings.
- Validate arguments against strict allowlists.
- Run processes in isolated environments.
- Apply execution timeouts and resource restrictions.

### 7.4 Server-Side Request Forgery (SSRF)

Application services must not become unrestricted HTTP proxies.

Controls:

- Validate outbound destinations.
- Use approved integration connectors.
- Restrict URL schemes.
- Block loopback, link-local and private ranges unless explicitly authorized.
- Block cloud metadata endpoints.
- Validate DNS resolution and redirect destinations.
- Apply egress restrictions at network level.
- Avoid trusting user-controlled URLs in document retrieval or webhook processing.

Application-layer checks must complement the network security architecture.

### 7.5 Deserialization and unsafe content

- Do not deserialize untrusted Python pickle objects.
- Prefer JSON and validated schemas.
- Restrict supported file formats.
- Reject unexpected fields where appropriate.
- Treat external documents and tool outputs as untrusted data.
- Do not execute content retrieved from repositories, websites or MCP servers.

## 8. File Upload and Artifact Security

Agent Harness will handle source files, documents, logs, reports and generated artifacts.

File handling must be treated as a high-risk application capability.

### 8.1 Upload controls

- Enforce file-size limits.
- Allow only approved file types.
- Validate MIME type and file signature.
- Do not trust file extensions alone.
- Generate server-side filenames.
- Store files outside publicly accessible web directories.
- Scan files for malware where required.
- Reject malformed and encrypted files when they cannot be safely inspected.
- Apply tenant ownership and authorization.
- Record upload metadata and audit events.

### 8.2 Storage controls

- Use private object storage.
- Encrypt stored artifacts.
- Apply tenant-scoped access policies.
- Use short-lived signed URLs where appropriate.
- Never expose permanent public object URLs for sensitive artifacts.
- Validate access before generating download links.
- Apply retention and deletion policies.

### 8.3 File processing isolation

Document parsing, archive extraction and code analysis must run in isolated workers.

Controls include:

- CPU and memory limits.
- Execution timeouts.
- Archive extraction limits.
- Protection against path traversal and archive bombs.
- No unrestricted network access.
- No privileged filesystem access.
- No access to application secrets.

### 8.4 Artifact access

Artifact downloads must be authorized independently of execution access.

For example, permission to view an execution does not automatically grant permission to download every associated artifact.

## 9. API Abuse and Resource Protection

The platform exposes resource-intensive operations such as agent execution, evaluation, document processing and workflow orchestration.

Apply:

- Per-user rate limits.
- Per-tenant rate limits.
- Per-endpoint rate limits.
- Concurrent execution limits.
- Request body limits.
- Maximum pagination size.
- Maximum file size.
- Execution duration limits.
- Token and cost budgets.
- Integration operation limits.

Use admission control before accepting expensive work.

### 9.1 Idempotency

Execution submission and other operations that may be retried must support idempotency where appropriate.

Example:

```text
POST /api/v1/executions
Idempotency-Key: 8f2d...
```

The backend must:

- Scope keys to tenant and caller context.
- Associate a key with the original request.
- Reject reuse with a materially different request.
- Return the original operation result where appropriate.
- Define key expiration and retention.

Idempotency must be designed together with broker delivery and worker recovery. It is not sufficient to prevent duplicate HTTP submissions if downstream operations can still execute twice.

## 10. Secure Error Handling

The application must not expose internal implementation details.

Avoid returning:

- Stack traces.
- Database connection strings.
- Internal hostnames.
- Secrets or tokens.
- Provider credentials.
- Internal filesystem paths.
- Sensitive tool arguments.
- Raw exception messages.

Use consistent error responses.

Example:

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested resource was not found.",
    "correlation_id": "correlation-id"
  }
}
```

Requirements:

- Use stable application error codes.
- Include correlation IDs.
- Return appropriate HTTP status codes.
- Log detailed diagnostic information securely on the server.
- Avoid confirming the existence of resources the caller cannot access.
- Distinguish validation errors from authorization failures where disclosure is safe.

## 11. Application Logging and Audit

Application logs, security events and audit records have different purposes.

### 11.1 Operational logs

Capture:

- Service and component.
- Timestamp.
- Severity.
- Correlation ID.
- Trace ID.
- Request or execution ID.
- Sanitized error information.

### 11.2 Security events

Capture events such as:

- Authentication failure.
- Authorization denial.
- Suspicious API activity.
- Rate-limit violation.
- Invalid file upload.
- Repeated validation failure.
- Session termination.
- Privileged operation.
- Webhook signature failure.
- Unexpected access to protected resources.

### 11.3 Audit records

Audit records must preserve:

- Actor identity.
- Tenant identity.
- Operation.
- Resource.
- Timestamp.
- Authorization decision.
- Outcome.
- Correlation and execution references.

Audit storage must be protected against unauthorized modification and deletion.

### 11.4 Sensitive data redaction

Never log:

- Passwords.
- Access and refresh tokens.
- API keys.
- Secret values.
- Private keys.
- Unredacted authorization headers.

Define configurable redaction for personal information, business-sensitive data, prompts and tool arguments.

## 12. Webhook Security

Webhooks may be used for GitHub, GitLab, CI/CD systems and enterprise integrations.

All incoming webhooks must be treated as untrusted requests.

Controls:

1. Validate cryptographic signatures.
2. Use approved signing algorithms.
3. Reject invalid or missing signatures.
4. Validate timestamp and replay window where supported.
5. Deduplicate event identifiers.
6. Enforce request-size limits.
7. Validate payload schemas.
8. Apply source and event-type restrictions.
9. Process asynchronously.
10. Record audit and security events.

Webhook payloads must not directly trigger privileged operations without normal authorization and workflow policy checks.

## 13. Server-Sent Events (SSE) Security

SSE will support real-time execution updates and trace visualization.

Requirements:

- Authenticate the connection.
- Authorize access to the requested execution.
- Validate tenant ownership.
- Avoid exposing unrelated execution events.
- Avoid placing long-lived credentials in URLs.
- Enforce connection and duration limits.
- Support safe reconnection.
- Avoid leaking prompts, secrets or sensitive tool results.
- Apply access checks to reconnect requests.
- Close or revalidate connections when authorization is revoked, according to the security design.

SSE is a delivery mechanism, not an authorization boundary.

## 14. Software Supply Chain Security

Application security must include dependencies, build processes and deployment artifacts.

### 14.1 Dependency management

For Python:

- Use `uv` for dependency and environment management.
- Maintain lockfiles.
- Pin and review dependencies.
- Scan for known vulnerabilities.
- Review package provenance and maintainers.
- Remove unused dependencies.

For frontend:

- Maintain a committed lockfile.
- Scan npm dependencies.
- Review transitive dependencies.
- Avoid unnecessary packages.
- Monitor vulnerable and abandoned packages.

### 14.2 CI/CD security controls

The CI/CD pipeline should include:

| Control | Purpose |
|---|---|
| SAST | Detect insecure source-code patterns |
| SCA | Detect vulnerable dependencies |
| Secret scanning | Detect committed credentials |
| Container scanning | Detect vulnerable image components |
| IaC scanning | Detect insecure infrastructure definitions |
| DAST | Test deployed application behavior |
| License scanning | Identify dependency license risks |
| SBOM generation | Record software components |
| Artifact signing | Establish artifact integrity |

### 14.3 Build and release integrity

- Protect production deployment credentials.
- Require controlled deployment permissions.
- Use trusted build runners.
- Protect main and release branches.
- Require review for sensitive changes.
- Sign release artifacts where supported.
- Verify artifact provenance.
- Prevent untrusted pull-request workflows from accessing production secrets.
- Maintain rollback capability.

Critical security findings must block release unless an authorized exception is documented and approved.

## 15. Secure Development Standards

All contributors must follow secure coding practices.

### Backend

- Use typed request and response schemas.
- Apply dependency injection for security services.
- Avoid bypassing authorization through direct repository access.
- Use parameterized database operations.
- Avoid unsafe dynamic execution.
- Apply explicit exception handling.
- Validate external service responses.
- Avoid embedding secrets in configuration files.

### Frontend

- Use safe React rendering.
- Avoid unsafe HTML insertion.
- Validate external navigation and resource URLs.
- Avoid storing secrets in browser storage.
- Apply secure session management.
- Avoid exposing sensitive data in client logs.
- Treat API responses as untrusted input.

### Agent-specific application controls

- Never assume agent output is safe.
- Validate structured agent output against schemas.
- Do not allow agents to invoke arbitrary backend functions.
- Route tool operations through the Tool Execution Gateway.
- Enforce authorization independently of the agent framework.
- Treat tool responses and retrieved documents as untrusted data.

## 16. Recommended Application Structure

### Backend

```text
backend/src/agent_harness/
├── api/
│   ├── middleware/
│   │   ├── authentication.py
│   │   ├── correlation.py
│   │   ├── rate_limiting.py
│   │   └── request_context.py
│   ├── dependencies/
│   │   ├── current_user.py
│   │   ├── authorization.py
│   │   └── tenant_context.py
│   ├── routes/
│   └── schemas/
├── application/
│   ├── services/
│   ├── validators/
│   └── error_handling/
├── security/
│   ├── authentication/
│   ├── authorization/
│   ├── csrf/
│   ├── input_validation/
│   ├── output_validation/
│   ├── redaction/
│   ├── file_security/
│   └── webhooks/
├── infrastructure/
│   ├── persistence/
│   ├── storage/
│   └── integrations/
└── observability/
    ├── logging/
    ├── tracing/
    └── audit/
```

### Frontend

```text
frontend/src/
├── app/
│   ├── providers/
│   ├── router/
│   └── security/
├── features/
│   ├── authentication/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── integrations/
│   └── administration/
├── components/
│   ├── common/
│   └── security/
├── services/
│   ├── api-client.ts
│   └── session-client.ts
├── hooks/
├── schemas/
└── utils/
```

The structure is a proposed organization, not a requirement to create every package immediately.

## 17. Security Testing Strategy

Security must be validated at unit, integration, API, browser and deployment levels.

### 17.1 Backend tests

- Invalid and expired tokens.
- Invalid issuer and audience.
- Missing permissions.
- Cross-tenant resource access.
- IDOR attempts.
- Mass-assignment attempts.
- SQL injection payloads.
- Command injection payloads.
- Oversized requests.
- Malformed JSON.
- Rate-limit enforcement.
- Idempotency behavior.
- File upload validation.
- Webhook signature verification.
- Error response information leakage.

### 17.2 Frontend tests

- XSS payload rendering.
- Unsafe URL handling.
- Session expiration.
- Logout and session cleanup.
- CSRF protection.
- Sensitive data exposure.
- Unauthorized navigation and API access.
- CSP behavior.

### 17.3 Integration and end-to-end tests

- Verify authorization is enforced across the complete API path.
- Verify execution events cannot be accessed by another tenant.
- Verify artifact downloads require independent authorization.
- Verify webhook replay is rejected or deduplicated.
- Verify a compromised or malicious agent cannot bypass the Tool Execution Gateway.
- Verify policy service failures deny protected operations.

### 17.4 Security testing tools

Potential tools include:

- Bandit for Python static security checks.
- Semgrep for configurable SAST.
- Ruff for Python linting.
- Trivy for container and dependency scanning.
- OWASP ZAP for DAST.
- Playwright for browser security scenarios.
- Dependency scanners for Python and npm.
- Gitleaks for secret detection.

Tool selection should be finalized during implementation based on CI/CD capabilities and organizational standards.

## 18. Application Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| APPSEC-001 | All protected APIs must enforce authentication. | Must |
| APPSEC-002 | All protected operations must enforce server-side authorization. | Must |
| APPSEC-003 | Tenant context must be derived from trusted identity context. | Must |
| APPSEC-004 | Resource access must prevent IDOR vulnerabilities. | Must |
| APPSEC-005 | Request payloads must be validated against explicit schemas. | Must |
| APPSEC-006 | Database operations must prevent SQL injection. | Must |
| APPSEC-007 | Unsafe command execution must be prohibited or isolated and controlled. | Must |
| APPSEC-008 | The frontend must not contain privileged secrets. | Must |
| APPSEC-009 | Browser sessions must use secure session-management controls. | Must |
| APPSEC-010 | XSS and CSRF protections must be implemented as applicable. | Must |
| APPSEC-011 | Application responses must not expose internal implementation details. | Must |
| APPSEC-012 | File uploads must enforce type, size and content validation. | Must |
| APPSEC-013 | File processing must use isolated execution environments. | Must |
| APPSEC-014 | APIs must enforce rate and resource limits. | Must |
| APPSEC-015 | Sensitive operations must support idempotency where required. | Must |
| APPSEC-016 | Webhooks must validate signatures and prevent replay. | Must |
| APPSEC-017 | SSE connections must enforce authentication and resource authorization. | Must |
| APPSEC-018 | Logs must redact credentials and sensitive information. | Must |
| APPSEC-019 | Dependencies must be scanned for known vulnerabilities. | Must |
| APPSEC-020 | CI/CD must include secret scanning and security checks. | Must |
| APPSEC-021 | Release artifacts should have an SBOM. | Should |
| APPSEC-022 | Release artifacts should be signed and provenance-verified. | Should |
| APPSEC-023 | Application security tests must run in CI/CD. | Must |
| APPSEC-024 | Security findings and exceptions must be tracked. | Must |

## 19. Implementation Roadmap

### Phase 1 — Secure application foundation

- Establish authentication middleware.
- Implement trusted request context.
- Integrate authorization service.
- Add Pydantic validation.
- Implement secure error handling.
- Establish correlation IDs and security logging.
- Configure secure frontend session handling.

### Phase 2 — API and data protection

- Enforce tenant-scoped repositories.
- Add IDOR and mass-assignment protection.
- Implement rate limiting.
- Add idempotency support.
- Secure artifact upload and download.
- Implement webhook verification.
- Secure SSE access.

### Phase 3 — Frontend hardening

- Configure CSP.
- Implement safe rendering practices.
- Validate external URLs.
- Review Markdown and artifact rendering.
- Add browser security tests.
- Validate session expiration and cleanup.

### Phase 4 — Supply chain and CI/CD

- Add SAST and SCA.
- Add secret scanning.
- Add container and IaC scanning.
- Generate SBOM.
- Protect build and deployment credentials.
- Add security release gates.

### Phase 5 — Continuous security validation

- Conduct periodic penetration tests.
- Review application threat scenarios.
- Validate authorization boundaries.
- Monitor vulnerabilities and security events.
- Review security exceptions.
- Update controls based on incidents and findings.

## 20. Definition of Done

Application security is considered implemented when:

- Authentication is enforced for protected endpoints.
- Authorization is enforced server-side.
- Tenant isolation tests pass.
- Resource-level access controls are verified.
- Input validation is implemented.
- Frontend security controls are configured.
- Sensitive data is protected in storage and transit.
- File upload and artifact handling are secured.
- Webhooks and SSE are protected.
- Logs and errors do not expose secrets.
- Security scans run in CI/CD.
- Critical vulnerabilities block releases.
- Security events are auditable.
- Security tests cover the main application attack surfaces.

## 21. Open Decisions

The following decisions must be confirmed during implementation:

1. OIDC provider and authentication integration.
2. BFF versus browser-managed token architecture.
3. API gateway and WAF technology.
4. CSP deployment and reporting mechanism.
5. Malware scanning solution for uploaded files.
6. Application rate-limiting implementation.
7. Webhook signing and key-rotation strategy.
8. SAST, SCA and DAST tool selection.
9. SBOM format and artifact-signing mechanism.
10. Security event integration with enterprise SIEM.

## 22. Final Architecture Recommendation

Application security must be implemented as a platform capability rather than a collection of independent checks.

The backend must enforce authentication, authorization, tenant isolation, validation and policy decisions. The frontend must follow secure browser practices without becoming a security authority. File processing and asynchronous operations must retain the same security guarantees as synchronous API requests.

Most importantly, agent execution must never create an alternative path around application security.

Every sensitive operation must remain subject to the platform's trusted identity, authorization, governance and audit boundaries.

