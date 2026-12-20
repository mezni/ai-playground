# Agent Harness Frontend Security Implementation & Secure Coding Standards

**Document ID:** DOC-123  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Security

---

# 1. Purpose

This document defines the security architecture and secure coding standards for the Agent Harness frontend.

The objective is to protect:

- Human user sessions.
- Tenant data.
- Agent definitions.
- Workflow configurations.
- Execution inputs and outputs.
- Prompts and model interactions.
- Integration metadata.
- Credentials and secret references.
- Artifacts and knowledge sources.
- Administrative operations.
- Security and audit information.

The frontend is part of the platform security boundary. It must not be treated as a trusted environment.

# 2. Security Principles

The frontend must follow:

1. Zero Trust.
2. Defense in depth.
3. Least privilege.
4. Secure by default.
5. Default deny.
6. Separation of duties.
7. Tenant isolation.
8. Data minimization.
9. Secure session management.
10. Input validation and output encoding.
11. No secrets in browser code.
12. Backend-authoritative authorization.
13. Auditable privileged operations.
14. Continuous dependency and vulnerability management.

The frontend must never be considered an authorization enforcement boundary by itself.

# 3. Frontend Security Architecture

```mermaid
flowchart TD
    A[Browser] --> B[React Application]
    B --> C[Shared API Client]
    C --> D[Secure Session]
    D --> E[API Gateway / BFF]
    E --> F[FastAPI Backend]
    F --> G[Authentication Validation]
    G --> H[Authorization Engine]
    H --> I[Application Services]
    I --> J[Policy Enforcement]
    J --> K[Data and Execution Services]

    B --> L[Frontend Security Controls]
    L --> M[Input Validation]
    L --> N[Output Encoding]
    L --> O[Safe Rendering]
    L --> P[Permission-aware UI]

    F --> Q[Audit and Security Events]
```

## 3.1 Security responsibilities

| Layer | Security responsibility |
|---|---|
| Browser | Secure browser behavior and protected session |
| React | Safe rendering and input handling |
| API client | Secure request handling |
| BFF/API Gateway | Session validation and request protection |
| Backend | Authentication and authorization |
| Policy Engine | Policy decisions |
| Tool Execution Gateway | Enforce operation permissions |
| Data services | Tenant and resource isolation |
| Audit services | Security event recording |

# 4. Authentication and Session Security

Authentication follows DOC-107 and DOC-122.

## 4.1 OIDC

Use:

- OpenID Connect.
- Authorization Code Flow.
- PKCE.
- Trusted identity provider.
- Secure redirect URI validation.
- State and nonce validation.

The frontend must not implement custom password authentication.

## 4.2 Session management

Where practical, use a Backend-for-Frontend architecture with:

- HttpOnly cookies.
- Secure cookies.
- Appropriate SameSite settings.
- Server-managed session lifecycle.
- Session rotation where supported.
- Explicit logout.
- Session expiration.

Avoid storing long-lived access or refresh tokens in:

- localStorage.
- sessionStorage.
- IndexedDB.
- Browser-readable persistent caches.

## 4.3 Session expiry

When the session expires:

1. Stop protected requests.
2. Close active SSE subscriptions.
3. Clear sensitive UI state.
4. Clear tenant-specific query caches.
5. Attempt approved session recovery where supported.
6. Redirect to authentication when recovery fails.

Avoid automatic retries of sensitive mutations after session expiry.

# 5. Cross-Site Request Forgery (CSRF)

Cookie-based authentication requires CSRF protection.

Controls:

- SameSite cookie configuration.
- Anti-CSRF token validation.
- Origin validation.
- Referer validation where appropriate.
- Restriction of state-changing HTTP methods.
- Backend CSRF enforcement.

The frontend must include the required anti-CSRF token in protected mutation requests.

CSRF protection must be implemented and validated at the backend boundary.

# 6. Cross-Site Scripting (XSS)

XSS is a major risk for an application that displays agent-generated content, external documents, code, logs, and retrieved knowledge.

## 6.1 Main risks

Potential untrusted content includes:

- Agent output.
- LLM-generated Markdown.
- Tool responses.
- Git repository content.
- Uploaded files.
- Retrieved documents.
- External web content.
- Integration responses.
- Execution logs.

All such content must be treated as untrusted.

## 6.2 React rendering

Prefer normal React text rendering.

Avoid:

```tsx
<div dangerouslySetInnerHTML={{ __html: content }} />
```

If HTML rendering is required:

- Use a maintained sanitization library.
- Apply a strict allowlist.
- Remove scripts and event handlers.
- Reject unsafe URL schemes.
- Validate links.
- Disable unsafe embedded content.
- Test sanitization against known XSS payloads.

Sanitization must occur before rendering untrusted HTML.

## 6.3 Markdown rendering

Markdown viewers must:

- Disable raw HTML unless explicitly required.
- Sanitize generated HTML.
- Validate links and image sources.
- Reject `javascript:` and other unsafe schemes.
- Restrict remote resource loading.
- Avoid automatic execution of embedded content.

## 6.4 Code rendering

Code viewers must render content as text.

Do not execute code snippets in the main application browser context.

# 7. Content Security Policy (CSP)

The platform must implement a restrictive Content Security Policy.

Recommended starting policy:

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{per-response-nonce}';
  style-src 'self' 'nonce-{per-response-nonce}';
  img-src 'self' data: https:;
  font-src 'self';
  connect-src 'self' https://approved-api.example.com;
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'none';
  form-action 'self';
  upgrade-insecure-requests;
```

This is a starting template, not a production-ready universal policy.

Requirements:

- Generate a fresh nonce per response where nonce-based scripts are used.
- Avoid `unsafe-eval`.
- Avoid broad wildcard origins.
- Restrict `connect-src`.
- Restrict image and media sources.
- Block plugin content.
- Prevent unauthorized framing.
- Test the policy in report-only mode before enforcement.

The production CSP must be aligned with the actual deployment architecture and required assets.

# 8. Cross-Origin Resource Sharing (CORS)

CORS must be configured at the backend or API Gateway.

Requirements:

- Allow only approved origins.
- Avoid wildcard origins with credentials.
- Restrict HTTP methods.
- Restrict request headers.
- Expose only required response headers.
- Separate development and production origins.

CORS is not authentication or authorization.

# 9. Tenant Isolation

Tenant isolation is one of the highest-priority security requirements.

## 9.1 Frontend responsibilities

- Display active tenant context.
- Clear tenant-specific state when switching tenants.
- Cancel obsolete requests.
- Close old event subscriptions.
- Prevent stale data presentation.
- Revalidate routes after switching.

## 9.2 Backend responsibilities

The backend must:

- Derive tenant access from trusted identity context.
- Validate tenant membership.
- Enforce resource-level authorization.
- Filter queries by tenant.
- Validate object and artifact access.
- Prevent cross-tenant references.
- Enforce isolation in background jobs and workers.

## 9.3 Critical rule

A tenant ID in a URL, query parameter, or request header is not proof of tenant authorization.

Frontend isolation improves user experience and reduces accidental exposure, but backend enforcement is mandatory.

# 10. Authorization-Aware UI

The frontend may use permission information to control:

- Navigation visibility.
- Action availability.
- Form editing.
- Resource operations.
- Administrative controls.

Examples:

- Only authorized users see the publish action.
- Only authorized users can request production promotion.
- Only authorized approvers see applicable approval actions.
- Only operations administrators see privileged operational controls.

However:

- Hidden actions are not secured actions.
- Disabled buttons are not authorization controls.
- Client-side permission checks are not sufficient.

The backend must independently validate every operation.

# 11. Secrets and Credential Protection

No secrets may be embedded in frontend code.

Never include:

- LLM API keys.
- Database passwords.
- Connector credentials.
- Cloud access keys.
- Private signing keys.
- OAuth client secrets.
- Internal service credentials.

Do not place secrets in:

- Vite environment variables prefixed with `VITE_`.
- Source code.
- Browser storage.
- URLs.
- Error messages.
- Client telemetry.
- Build artifacts.

## 11.1 Credential references

The frontend may display:

- Secret reference identifier.
- Credential status.
- Last rotation timestamp.
- Associated integration.
- Connection health.

The actual secret remains in the enterprise secrets manager.

## 11.2 Credential entry

If a workflow requires credential creation, use a secure backend-mediated mechanism.

Secret values must not be retained in application state, logs, analytics, or ordinary browser caches.

# 12. Browser Storage Security

Classify frontend data before deciding where to store it.

| Storage | Permitted usage |
|---|---|
| Memory | Temporary UI state |
| localStorage | Non-sensitive preferences |
| sessionStorage | Non-sensitive short-lived UI state |
| IndexedDB | Approved non-sensitive cached data |
| HttpOnly cookie | Server-managed session |
| Browser cache | Only appropriately classified responses |

Never store authentication tokens or secrets in browser-readable storage.

Avoid persisting sensitive agent prompts, execution outputs, artifacts, or business documents unless an explicitly approved design requires it.

# 13. Input Validation

All user input must be validated.

Use:

- React Hook Form.
- Zod.
- Backend schema validation.

Validate:

- Required fields.
- Data types.
- Length constraints.
- Allowed values.
- File names.
- File types.
- Configuration structure.
- URL formats.
- Workflow expressions.
- Agent definitions.

Client-side validation improves usability.

Backend validation remains authoritative.

# 14. URL and Navigation Security

Prevent open redirects and unsafe navigation.

Requirements:

- Use trusted internal route definitions.
- Validate redirect destinations.
- Reject untrusted redirect parameters.
- Validate external URLs.
- Restrict unsafe URL schemes.
- Use appropriate `rel` attributes for external links.
- Avoid embedding secrets in URLs.

External links must not be allowed to impersonate trusted platform navigation.

# 15. File and Artifact Security

Agent Harness handles user uploads and generated artifacts.

The frontend must:

- Validate file size before upload.
- Restrict supported file types.
- Display quarantine and validation states.
- Avoid rendering active content.
- Use safe preview components.
- Require authorization for downloads.
- Use short-lived download URLs where appropriate.
- Avoid executing uploaded HTML or scripts.

The backend must perform authoritative file validation, malware scanning, MIME verification, and storage authorization.

# 16. LLM and Agent Output Security

The frontend must treat LLM-generated output as untrusted.

Potential content includes:

- HTML.
- Markdown.
- Links.
- Code.
- JSON.
- Tool results.
- External references.

Controls:

- Sanitize rendered HTML.
- Validate links.
- Render code as text.
- Validate structured JSON.
- Avoid automatic command execution.
- Avoid automatically invoking tools based on displayed output.
- Distinguish model-generated content from verified platform metadata.

The frontend must not present an agent recommendation as an authorized operation.

# 17. Prompt Injection and Untrusted Content

Prompt injection is primarily an agent-runtime and backend security concern, but the frontend contributes to safe handling.

Requirements:

- Clearly identify external and retrieved content.
- Preserve source provenance where available.
- Distinguish trusted platform metadata from untrusted content.
- Avoid interpreting retrieved content as application instructions.
- Avoid executing instructions embedded in displayed documents.
- Do not convert model output into privileged frontend actions without explicit user authorization and backend validation.

The frontend must not become a bridge from untrusted content to privileged platform operations.

# 18. Dependency and Supply Chain Security

Frontend dependencies introduce software supply chain risk.

Required controls:

- Lock dependency versions.
- Review dependency changes.
- Run dependency vulnerability scans.
- Remove unused packages.
- Avoid unmaintained libraries.
- Monitor critical security advisories.
- Use automated dependency updates with review.
- Verify package provenance where supported.
- Prevent unauthorized package publication.
- Protect CI/CD credentials.

Recommended tools include:

- npm audit or equivalent package vulnerability scanning.
- OSV-based scanning.
- Dependabot or Renovate.
- Semgrep.
- CI software composition analysis.

Use the package manager and lockfile selected for the repository consistently.

# 19. Build and Deployment Security

Build and deployment controls:

- Separate development and production configurations.
- No secrets in frontend bundles.
- Restrict production deployment permissions.
- Protect release branches.
- Scan dependencies.
- Scan built artifacts.
- Validate deployment configuration.
- Apply security headers.
- Use HTTPS.
- Restrict source maps in production according to disclosure policy.
- Keep deployment artifacts immutable.

The same approved artifact should be promoted across environments where the deployment architecture supports this model.

# 20. Security Headers

The deployment edge or BFF should configure appropriate security headers.

Recommended headers include:

```http
Strict-Transport-Security
Content-Security-Policy
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy
```

Use `frame-ancestors` in CSP to control framing.

Avoid relying on obsolete browser headers as primary security controls.

# 21. Sensitive Data and Privacy

The frontend must minimize sensitive information exposure.

Requirements:

- Mask sensitive values.
- Redact secrets from errors.
- Avoid unnecessary display of personal data.
- Avoid logging sensitive form inputs.
- Apply role-based visibility.
- Prevent sensitive data in browser analytics.
- Avoid retaining execution outputs unnecessarily.
- Respect retention and deletion policies.

Sensitive information should only be retrieved when required for the user's task and authorization permits access.

# 22. Audit and Security Events

The frontend must support visibility into security events where authorized.

Examples:

- Authentication failures.
- Privileged access changes.
- Permission changes.
- Tenant access violations.
- Policy denials.
- Suspicious administrative actions.
- Session termination.
- Break-glass access.

The backend is responsible for generating authoritative audit records.

The frontend must not modify audit history.

# 23. Secure Error Handling

Never expose:

- Stack traces.
- Internal database errors.
- Credentials.
- Tokens.
- Private service URLs.
- Internal network topology.
- Unredacted provider responses.

Use the standardized API error contract from DOC-122.

Display safe messages with request IDs for support investigation.

# 24. Security Testing Strategy

## 24.1 Unit tests

- URL validation.
- Markdown sanitization.
- Permission presentation.
- Input validation.
- Sensitive-value masking.
- Tenant context reset.

## 24.2 Component tests

- Protected actions.
- Authentication expiry.
- Safe Markdown rendering.
- File preview.
- External link handling.
- Privileged confirmation dialogs.

## 24.3 Integration tests

- CSRF protection.
- Session handling.
- Tenant switching.
- Permission enforcement.
- API authorization errors.
- Secure file download.
- SSE authorization.

## 24.4 End-to-end security tests

1. Unauthenticated route access.
2. Unauthorized administrative action.
3. Cross-tenant resource access.
4. Session expiry.
5. CSRF attempt.
6. XSS payload in agent output.
7. Malicious Markdown link.
8. Unsafe file upload.
9. Open redirect attempt.
10. Secret leakage inspection.
11. Unauthorized artifact download.
12. Privileged access workflow.

## 24.5 Security tooling

Recommended:

- Semgrep.
- OWASP ZAP.
- Playwright.
- npm dependency scanning.
- Browser security testing.
- CI secret scanning.
- CSP reporting.

# 25. Frontend Security Requirements

| ID | Requirement |
|---|---|
| SEC-FE-001 | Use secure OIDC authentication |
| SEC-FE-002 | Avoid browser-readable long-lived tokens |
| SEC-FE-003 | Support secure session lifecycle |
| SEC-FE-004 | Protect cookie-authenticated mutations against CSRF |
| SEC-FE-005 | Prevent unsafe HTML rendering |
| SEC-FE-006 | Sanitize untrusted Markdown |
| SEC-FE-007 | Implement restrictive CSP |
| SEC-FE-008 | Restrict CORS origins |
| SEC-FE-009 | Prevent tenant-context leakage |
| SEC-FE-010 | Implement permission-aware UI |
| SEC-FE-011 | Prevent secrets in frontend bundles |
| SEC-FE-012 | Restrict browser storage of sensitive data |
| SEC-FE-013 | Validate user input |
| SEC-FE-014 | Prevent open redirects |
| SEC-FE-015 | Secure file previews and downloads |
| SEC-FE-016 | Treat LLM output as untrusted |
| SEC-FE-017 | Treat external content as untrusted |
| SEC-FE-018 | Scan and maintain frontend dependencies |
| SEC-FE-019 | Secure build and deployment pipelines |
| SEC-FE-020 | Apply security headers |
| SEC-FE-021 | Minimize sensitive data exposure |
| SEC-FE-022 | Integrate security audit visibility |
| SEC-FE-023 | Prevent sensitive error disclosure |
| SEC-FE-024 | Perform automated security testing |
| SEC-FE-025 | Maintain frontend security documentation |

# 26. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| SEC-FE-01 | Authentication | Secure session integration |
| SEC-FE-02 | CSRF | Mutation protection |
| SEC-FE-03 | XSS | Safe rendering and sanitization |
| SEC-FE-04 | CSP | Restrictive content policy |
| SEC-FE-05 | Tenant Isolation | Context and cache protection |
| SEC-FE-06 | Authorization UI | Permission-aware components |
| SEC-FE-07 | Secrets | Secret-free frontend configuration |
| SEC-FE-08 | Storage | Browser storage policy |
| SEC-FE-09 | Validation | Input validation standards |
| SEC-FE-10 | Navigation | URL and redirect protection |
| SEC-FE-11 | Files | Safe upload and preview |
| SEC-FE-12 | Dependencies | Supply chain scanning |
| SEC-FE-13 | Deployment | Security headers and build hardening |
| SEC-FE-14 | Testing | Automated security test suite |
| SEC-FE-15 | Governance | Security review and sign-off |

# 27. Definition of Done

The frontend security implementation is complete when:

- OIDC authentication is integrated.
- Session management is secure.
- CSRF protection is implemented where required.
- Untrusted HTML and Markdown are handled safely.
- CSP is deployed and validated.
- CORS is restricted.
- Tenant isolation tests pass.
- Permission-aware interfaces are implemented.
- No secrets are exposed in frontend bundles.
- Browser storage follows the approved policy.
- Input validation is implemented.
- External navigation is protected.
- File previews and downloads are secured.
- Dependencies are scanned.
- Security headers are configured.
- Sensitive data is redacted from telemetry and errors.
- Automated security tests pass.
- Security review is completed.

# 28. Architecture Decisions

1. **ADR-SEC-FE-01:** Prefer BFF-based session management.
2. **ADR-SEC-FE-02:** Use restrictive CSP with nonce-based scripts where applicable.
3. **ADR-SEC-FE-03:** Prohibit unsafe HTML rendering without sanitization.
4. **ADR-SEC-FE-04:** Treat all agent and external content as untrusted.
5. **ADR-SEC-FE-05:** Keep secrets outside browser-accessible code.
6. **ADR-SEC-FE-06:** Enforce tenant isolation at backend boundaries.
7. **ADR-SEC-FE-07:** Use automated frontend security scanning.
8. **ADR-SEC-FE-08:** Separate administrative visibility from business-data authorization.

# 29. Final Architecture Decision

The Agent Harness frontend will implement security as a first-class architectural capability.

The frontend will provide secure session handling, safe content rendering, tenant-context isolation, permission-aware interfaces, controlled file handling, dependency protection, and privacy-aware telemetry.

All authentication, authorization, tenant isolation, policy enforcement, and privileged operation validation remain authoritative backend responsibilities.

**The frontend must never turn untrusted content, browser state, or user interface controls into an alternative path around platform security enforcement.**
