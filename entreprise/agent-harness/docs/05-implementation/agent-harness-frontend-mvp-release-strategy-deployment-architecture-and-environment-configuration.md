# Agent Harness Frontend MVP Release Strategy, Deployment Architecture & Environment Configuration

**Document ID:** DOC-142  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Deployment and Release Management

---

# 1. Purpose

This document defines the deployment and release architecture for the Agent Harness frontend MVP.

It establishes:

- Frontend hosting architecture.
- Environment strategy.
- Build and packaging standards.
- Runtime configuration.
- CI/CD pipelines.
- Security requirements.
- Deployment strategies.
- Release promotion.
- Rollback procedures.
- Operational monitoring.
- Production readiness criteria.

The objective is to ensure that the frontend can be deployed consistently, securely, and independently across development, staging, and production environments.

# 2. Deployment Principles

The frontend deployment architecture must follow these principles:

1. Build once and promote the same immutable artifact across environments.
2. Keep environment-specific configuration outside the compiled application.
3. Never embed secrets in frontend assets.
4. Use HTTPS everywhere.
5. Prefer same-origin communication through a Backend-for-Frontend (BFF) or approved API gateway.
6. Separate deployment from configuration changes.
7. Protect production releases with automated quality gates.
8. Support rapid rollback.
9. Monitor application health after deployment.
10. Preserve traceability between source commit, build artifact, and deployed version.

# 3. Logical Deployment Architecture

## 3.1 Recommended architecture

For the MVP, use a static frontend deployment behind a reverse proxy, CDN, or enterprise ingress.

The frontend should communicate with the platform through a same-origin BFF or gateway where practical.

```mermaid
flowchart TB
    USER[Platform User]

    subgraph EDGE["Edge and Delivery"]
        DNS[DNS]
        CDN[CDN / Edge Cache]
        WAF[WAF / Edge Security]
        PROXY[Reverse Proxy / Ingress]
    end

    subgraph FRONTEND["Frontend Hosting"]
        STATIC[Static React Assets]
        CONFIG[Runtime Configuration]
    end

    subgraph PLATFORM["Platform Backend"]
        BFF[Backend for Frontend]
        API[Platform API Gateway]
        IAM[Identity and Access]
        SERVICES[Platform Services]
    end

    USER --> DNS
    DNS --> CDN
    CDN --> WAF
    WAF --> PROXY
    PROXY --> STATIC
    PROXY --> BFF
    BFF --> API
    API --> IAM
    API --> SERVICES
    STATIC --> CONFIG
```

The exact hosting technology can vary by deployment environment.

Possible hosting options:

- Nginx.
- Cloud object storage with CDN.
- Kubernetes ingress.
- Managed static web hosting.
- Enterprise application gateway.

The application architecture should not depend on a specific hosting provider.

## 3.2 Recommended MVP deployment model

Use:

- React application compiled into static assets.
- Nginx or equivalent static web server.
- HTTPS termination at the approved edge or ingress.
- Runtime configuration endpoint or generated configuration file.
- Same-origin API routing where possible.
- Containerized deployment where consistent with the platform infrastructure.

Avoid introducing a dedicated frontend server runtime unless required by authentication, server rendering, or enterprise hosting constraints.

# 4. Environment Strategy

## 4.1 Required environments

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer implementation | Synthetic |
| Development | Integration and feature testing | Synthetic |
| Test/QA | Automated and manual validation | Synthetic or controlled test data |
| Staging | Production-like validation | Controlled data |
| Production | Real platform operation | Authorized production data |

Each environment must have separate:

- API endpoints.
- Authentication configuration.
- Session configuration.
- Allowed origins.
- Tenant configuration.
- Monitoring configuration.
- Deployment permissions.
- Secrets and infrastructure configuration.

## 4.2 Environment isolation

Environment separation must be enforced by infrastructure and backend configuration.

The frontend environment selector is a user-interface feature, not a security boundary.

The backend must independently verify that the authenticated user can access the selected environment.

## 4.3 Environment naming

Recommended identifiers:

```text
local
development
test
staging
production
```

Avoid using ambiguous labels such as `live`, `main`, or `default` unless formally defined.

# 5. Build and Packaging Strategy

## 5.1 Build process

The frontend should be built using a deterministic process:

1. Checkout a specific source commit.
2. Install dependencies from the committed lockfile.
3. Run lint.
4. Run TypeScript checks.
5. Run unit tests.
6. Run integration tests where applicable.
7. Build production assets.
8. Run artifact inspection.
9. Generate software bill of materials where required.
10. Publish an immutable artifact.

## 5.2 Build reproducibility

The build should record:

- Git commit SHA.
- Source branch or tag.
- Build timestamp.
- Node.js version.
- Package manager version.
- Dependency lockfile checksum.
- Build pipeline identifier.
- Artifact checksum.

The same artifact must be promoted between environments.

Do not rebuild separately for staging and production with different embedded environment variables.

## 5.3 Artifact structure

Example:

```text
frontend-dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
├── config.json
└── build-info.json
```

Runtime configuration may be delivered separately from immutable application assets.

The runtime configuration file must contain only public application settings.

# 6. Runtime Configuration

## 6.1 Configuration requirements

The frontend must support environment-specific configuration without requiring a rebuild.

Examples:

- Public API base path.
- Authentication issuer URL.
- Authentication client ID, if applicable.
- Application display name.
- Support URL.
- Feature flags.
- Telemetry endpoint, if approved.
- Public environment identifier.

## 6.2 Example configuration

```json
{
  "environment": "staging",
  "apiBaseUrl": "/api/v1",
  "auth": {
    "issuer": "https://identity.example.com",
    "clientId": "agent-harness-frontend"
  },
  "features": {
    "workflowDesigner": true,
    "evaluationCenter": true,
    "finops": true
  }
}
```

This is illustrative configuration.

A client ID is not a secret, but it must still be approved and environment-specific.

## 6.3 Configuration validation

At startup, validate:

- Required properties exist.
- URLs are valid.
- Environment identifier is recognized.
- Unsupported configuration values are rejected.
- Feature flags use valid types.

If critical configuration is invalid, the application must display a controlled startup failure instead of making requests to an unintended endpoint.

## 6.4 Configuration security

Never expose:

- Client secrets.
- API keys.
- Database credentials.
- LLM provider credentials.
- Connector credentials.
- Signing keys.
- Internal service passwords.

Anything delivered to the browser must be considered public.

# 7. Authentication and Session Deployment

## 7.1 Recommended architecture

Prefer the OIDC Authorization Code flow with a BFF managing the application session.

The browser should receive a secure session cookie rather than long-lived bearer tokens.

Recommended cookie attributes:

- `HttpOnly`
- `Secure`
- `SameSite=Lax` or stricter where compatible
- Appropriate `Path`
- Restricted `Domain` where applicable

## 7.2 CSRF protection

When cookie-based authentication is used, state-changing requests must be protected against CSRF.

Use the approved combination of:

- SameSite cookie policy.
- CSRF tokens or equivalent request validation.
- Origin and Referer validation where appropriate.
- Backend request authorization.

## 7.3 Session expiration

The frontend must:

- Detect expired sessions.
- Stop protected mutations.
- Avoid infinite refresh loops.
- Preserve only safe navigation context.
- Return the user to the approved authentication flow.

Sensitive form contents must not be persisted automatically across authentication boundaries.

# 8. Container Deployment

Where container deployment is selected, use a minimal static-serving image.

Example Dockerfile:

```dockerfile
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run lint
RUN npm run typecheck
RUN npm run build

FROM nginx:stable-alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

USER nginx

CMD ["nginx", "-g", "daemon off;"]
```

The exact base image and versions must be pinned and regularly updated according to the platform supply-chain policy.

The production build pipeline should ideally produce the artifact once and promote it without rebuilding.

If a runtime configuration file is injected during deployment, it must be managed as non-secret deployment configuration.

## 8.1 Container security

Requirements:

- Non-root execution.
- Minimal image.
- Pinned dependencies.
- Vulnerability scanning.
- Read-only filesystem where feasible.
- No unnecessary packages.
- No embedded secrets.
- Health checks.
- Resource limits.
- Image provenance and signing where supported.

# 9. Reverse Proxy and Web Server Configuration

The web server must:

- Serve static assets.
- Support SPA route fallback.
- Avoid exposing internal files.
- Set security headers.
- Disable directory listing.
- Apply appropriate cache behavior.
- Route API traffic through the approved gateway or BFF.

## 9.1 SPA fallback

Unknown frontend routes should return the application entry point when appropriate.

API routes must not fall back to the frontend HTML document.

## 9.2 Cache policy

Recommended behavior:

| Resource | Cache policy |
|---|---|
| Hashed JS/CSS assets | Long-lived immutable cache |
| `index.html` | No-cache or short revalidation |
| Runtime config | No-cache or short revalidation |
| Build metadata | Short revalidation |

This prevents users from loading stale runtime configuration with newer or older application assets.

# 10. Security Headers

The edge or web server should implement an approved security header baseline.

Expected headers include:

- Content-Security-Policy.
- Strict-Transport-Security.
- X-Content-Type-Options.
- Referrer-Policy.
- Permissions-Policy.
- Frame protection using CSP `frame-ancestors`.

CSP should be restrictive and tested against the actual application.

Avoid broad script, object, frame, and connection wildcards.

Do not introduce `unsafe-eval` simply to accommodate a frontend dependency without a documented security exception.

# 11. CI/CD Pipeline

## 11.1 Pipeline stages

```mermaid
flowchart TD
    A[Commit / Pull Request] --> B[Dependency Installation]
    B --> C[Lint and Type Check]
    C --> D[Unit and Component Tests]
    D --> E[Security and Dependency Scan]
    E --> F[Production Build]
    F --> G[Artifact Inspection]
    G --> H[Publish Immutable Artifact]
    H --> I[Deploy Development]
    I --> J[Integration and E2E Tests]
    J --> K[Deploy Staging]
    K --> L[Acceptance and Security Validation]
    L --> M[Production Approval]
    M --> N[Deploy Production]
    N --> O[Smoke Tests and Monitoring]
```

## 11.2 Pull request pipeline

Every pull request must run:

- Dependency installation.
- Lint.
- TypeScript validation.
- Unit tests.
- Component tests.
- Production build.
- Dependency vulnerability checks.
- Secret scanning.

Critical failures block merge.

## 11.3 Deployment pipeline

The deployment pipeline must:

- Deploy a known artifact.
- Verify artifact checksum.
- Apply runtime configuration.
- Verify service health.
- Run smoke tests.
- Record deployment metadata.
- Support rollback.

# 12. Deployment Strategies

## 12.1 Development

Development deployments may be automatic after successful CI.

Use synthetic test data and isolated credentials.

## 12.2 Staging

Staging should approximate production configuration.

Before promotion:

- Run E2E tests.
- Verify authentication.
- Verify API integration.
- Verify tenant isolation.
- Verify security headers.
- Verify browser compatibility.
- Verify frontend telemetry.

## 12.3 Production

Production deployment requires:

- Approved release artifact.
- Security checks.
- Passing quality gates.
- Release approval according to organizational policy.
- Rollback plan.
- Post-deployment validation.

## 12.4 Canary and progressive delivery

For the MVP, a controlled rolling deployment or blue-green deployment is sufficient.

Canary deployment can be introduced when traffic routing and meaningful release metrics are available.

# 13. Rollback Strategy

Frontend rollback should be independent of backend rollback where compatibility permits.

## 13.1 Rollback triggers

- Critical application failure.
- Authentication failure.
- Significant API integration regression.
- Cross-tenant data exposure.
- Severe security vulnerability.
- Critical user journey failure.
- Unacceptable performance degradation.

## 13.2 Rollback procedure

1. Identify the affected release.
2. Confirm the last known-good artifact.
3. Verify runtime configuration compatibility.
4. Redeploy the previous immutable artifact.
5. Run smoke tests.
6. Verify authentication and critical journeys.
7. Monitor error rates.
8. Record incident and rollback details.

## 13.3 Compatibility requirement

A frontend rollback must not assume that backend database or API changes can also be rolled back.

Use backward-compatible API evolution and expand/contract migration patterns.

Frontend and backend releases must be coordinated when compatibility cannot be maintained.

# 14. Observability and Monitoring

The frontend production deployment must expose operational signals.

## 14.1 Application monitoring

Monitor:

- JavaScript exceptions.
- Failed API requests.
- Authentication failures.
- Realtime connection failures.
- Route loading failures.
- Core Web Vitals.
- Asset loading failures.
- Browser compatibility issues.

## 14.2 Deployment monitoring

Monitor:

- Deployment success.
- Artifact version.
- Active frontend release.
- Rollback events.
- Runtime configuration version.
- Health check status.

## 14.3 Privacy

Telemetry must not collect:

- Authentication tokens.
- Passwords.
- Secrets.
- Unredacted prompts.
- Sensitive artifact contents.
- Unnecessary personal information.

Apply sampling, redaction, retention, and access controls.

# 15. Health Checks

A static frontend has no application database dependency of its own.

Health verification should distinguish:

1. Static asset availability.
2. Runtime configuration availability.
3. Backend API availability.
4. Authentication availability.

A frontend health endpoint must not claim that the entire platform is healthy merely because `index.html` is served successfully.

Recommended checks:

```text
GET /health/live
GET /health/ready
GET /config.json
```

The health endpoints may be implemented by the web server or deployment platform.

The readiness check should be designed to avoid turning temporary backend outages into unnecessary frontend instance restarts.

# 16. Feature Flags

Feature flags may control frontend feature visibility and progressive rollout.

Examples:

- Workflow designer.
- Evaluation Center.
- FinOps.
- Knowledge management.
- Advanced trace details.

Rules:

- Feature flags do not replace authorization.
- Sensitive backend capabilities must remain protected independently.
- Flags must have owners.
- Flags must have documented defaults.
- Temporary flags must have removal criteria.
- Flag changes should be auditable where operationally significant.

# 17. Dependency and Supply Chain Security

The frontend release pipeline must:

- Use a committed lockfile.
- Pin or constrain toolchain versions.
- Scan dependencies.
- Review dependency changes.
- Detect known vulnerabilities.
- Generate an SBOM where required.
- Verify container image provenance where supported.
- Avoid unnecessary runtime dependencies.
- Monitor abandoned or unmaintained packages.

A vulnerability must be assessed for exploitability and impact rather than relying solely on a numeric severity score.

Critical exploitable vulnerabilities block release.

# 18. Browser and CDN Security

The deployment must consider:

- HTTPS enforcement.
- TLS configuration.
- CDN cache isolation.
- Cache poisoning.
- Origin protection.
- Content integrity.
- CORS configuration.
- Source map exposure.
- Public asset access.
- Dependency script loading.

Production source maps should be restricted according to the organization's debugging and privacy policy.

If source maps are uploaded to an error monitoring service, public access should be disabled.

# 19. Infrastructure Configuration

The deployment infrastructure should be defined declaratively where practical.

Recommended infrastructure components:

```text
infrastructure/
└── frontend/
    ├── docker/
    │   ├── Dockerfile
    │   └── nginx.conf
    ├── deployment/
    │   ├── development/
    │   ├── staging/
    │   └── production/
    ├── ci/
    │   └── frontend-pipeline.yml
    └── monitoring/
        └── frontend-alerts.yml
```

The actual directory structure should align with the platform infrastructure repository and deployment standards.

# 20. Deployment Responsibilities

| Role | Responsibility |
|---|---|
| Frontend Engineering | Build and frontend runtime behavior |
| Platform Engineering | Hosting, networking, deployment infrastructure |
| Security Engineering | Security baseline and release review |
| DevOps/SRE | CI/CD, monitoring, rollback |
| IAM Team | Authentication and session configuration |
| Backend Team | API compatibility and availability |
| Product Owner | Business acceptance and release approval |

# 21. Production Readiness Checklist

## Build

- [ ] Production build succeeds.
- [ ] Build artifact is immutable.
- [ ] Artifact checksum is recorded.
- [ ] Dependencies are scanned.
- [ ] SBOM is available where required.

## Configuration

- [ ] Runtime configuration is validated.
- [ ] No secrets are embedded.
- [ ] Environment endpoints are correct.
- [ ] Feature flags are controlled.
- [ ] Configuration is traceable.

## Security

- [ ] HTTPS is enforced.
- [ ] Security headers are configured.
- [ ] CSP is tested.
- [ ] Authentication is verified.
- [ ] CSRF protections are verified where applicable.
- [ ] CORS is restricted.
- [ ] Source maps are controlled.
- [ ] Dependency risks are assessed.

## Deployment

- [ ] Deployment pipeline is operational.
- [ ] Staging validation passes.
- [ ] Production approval is recorded.
- [ ] Rollback artifact is available.
- [ ] Smoke tests pass.

## Operations

- [ ] Frontend errors are monitored.
- [ ] API failures are monitored.
- [ ] Realtime failures are monitored.
- [ ] Deployment metadata is recorded.
- [ ] Alerts are configured.
- [ ] Support diagnostics are available.

# 22. Release Metrics

The following metrics should be monitored:

| Metric | Purpose |
|---|---|
| Deployment success rate | Release reliability |
| Rollback frequency | Release quality |
| JavaScript error rate | Application stability |
| API error rate | Integration stability |
| Authentication failure rate | Identity integration |
| Page load performance | User experience |
| Core Web Vitals | Browser performance |
| Realtime disconnect rate | Execution monitoring reliability |
| Critical journey success rate | Business functionality |

Targets should be agreed using actual production baselines and the NFR targets in DOC-126.

# 23. Release Management

Every release should include:

- Release identifier.
- Source commit SHA.
- Artifact checksum.
- Release notes.
- Included feature flags.
- API compatibility assessment.
- Security scan results.
- Test results.
- Deployment environment.
- Approver.
- Rollback reference.

Production release history must be auditable.

# 24. Final Architecture Decision

The Agent Harness frontend will be deployed as an immutable React static application behind an approved HTTPS edge and reverse proxy or equivalent hosting service.

Environment-specific configuration will be externalized and validated at startup. The application will use secure session-based authentication through the approved BFF or identity integration architecture.

CI/CD will produce one immutable artifact, verify it through automated quality and security gates, and promote it across environments without rebuilding.

Production deployment will support health verification, monitoring, traceability, and rollback to a previously approved artifact.

**Frontend deployment must be independently operable while remaining compatible with the backend API and platform security lifecycle.**
