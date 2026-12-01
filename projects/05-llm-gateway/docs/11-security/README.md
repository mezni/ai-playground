# Gateway Security Architecture and Threat Modeling

## 1. Purpose

This directory defines the authoritative security architecture for the `llm-gateway` inference data plane and administrative control plane.

Security must be enforced across the full request lifecycle:

1. Client authentication.
2. Tenant resolution.
3. Authorization.
4. Model and provider access.
5. Provider credential retrieval.
6. Outbound network communication.
7. Usage accounting.
8. Configuration changes.
9. Operational telemetry.
10. Administrative accountability.

## 2. Documentation Map

| Document | Covers |
|---|---|
| `security-architecture.md` | Control plane, data plane, layers, enforcement points |
| `security-principles.md` | Defense in depth, least privilege, zero trust, secure defaults |
| `trust-boundaries.md` | TB-01 through TB-09 and required controls |
| `data-classification.md` | Public, internal, confidential, secret, sensitive customer data |
| `threat-model.md` | Assets, attack scenarios, ownership model |
| `stride-analysis.md` | STRIDE register and mitigations |
| `authentication-architecture.md` | Authentication across humans, clients, and services |
| `api-key-management.md` | Gateway API key lifecycle |
| `admin-authentication.md` | OIDC, sessions, MFA, CSRF |
| `authorization-and-rbac.md` | Resource-scoped permissions and decision logic |
| `tenant-isolation.md` | Isolation across domain, persistence, cache, jobs, telemetry |
| `provider-credential-security.md` | Provider secret lifecycle and access |
| `secrets-management.md` | Secrets manager integration and secret wrappers |
| `encryption-and-key-management.md` | TLS, encryption at rest, KMS, key separation |
| `network-security.md` | Network segmentation and outbound controls |
| `ssrf-protection.md` | Provider destination validation and redirect handling |
| `input-validation.md` | Request, configuration, and provider-response validation |
| `prompt-injection-boundaries.md` | Gateway responsibilities and tool authorization boundary |
| `rate-limiting-and-abuse-prevention.md` | Multi-level limits and outage behavior |
| `data-privacy-and-redaction.md` | Data minimization, retention, redaction, deletion |
| `secure-configuration-management.md` | Authorization and audit for configuration publication |
| `audit-logging.md` | Security event schema and integrity |
| `supply-chain-security.md` | Dependencies, SBOM, artifact signing, CI/CD |
| `container-and-infrastructure-security.md` | Containers, Kubernetes, infrastructure identities |
| `incident-response.md` | Security incident lifecycle and credential revocation |
| `security-testing-strategy.md` | Security test matrix and critical integration tests |
| `adr/` | Step 22 Architecture Decision Records |

## 3. Relationship to Existing Documentation

| Existing area | Role |
|---|---|
| `docs/11-security/foundations/` | Existing security design and implementation guidance |
| `docs/08-admin-control-plane/` | Admin API and application architecture |
| `docs/09-configuration-management/` | Configuration versioning and publication |
| `docs/10-observability/` | Telemetry, redaction, and investigation |
| `docs/17-data-architecture/` | Credential metadata, tenant isolation, and durable audit storage |
| `docs/29-security/` | Step 29 authentication, authorization, and RBAC implementation design |
| `docs/design/` | Step 29 ADR records |
| `docs/implementation/` | Step 29 authentication and authorization implementation roadmap |
| `docs/19-identity-and-access/` | Step 29 numbered index for the identity and access design set |
| `docs/12-deployment/` | Production deployment, container, and infrastructure controls |
| `docs/11-security/` | Authoritative detailed security architecture |

This directory extends `docs/11-security/foundations/`; it does not replace operational guidance already recorded there.

## 4. Architecture Invariants

1. The inference API never inherits administrative privileges.
2. Authentication establishes identity; authorization establishes access.
3. Tenant identity is derived from authenticated context, never from an untrusted client field.
4. Every application use case enforces authorization.
5. Secret values are never returned in API responses, logs, traces, or audit metadata.
6. Security-control failures do not grant access.
7. Tenant-owned queries are scoped by tenant identity.
8. Sensitive customer data is not retained by default.
9. Administrative and security-sensitive actions produce protected audit events.
10. Outbound provider destinations are validated and constrained.

## 5. Security Domains

| Domain | Boundary |
|---|---|
| Control plane | Admin browser, `/admin/v1`, management services |
| Data plane | Customer applications, `/v1`, inference pipeline |
| Provider plane | Provider adapters, secrets manager, external providers |
| Platform plane | Database, Redis, telemetry, deployment pipeline |

## 6. ADR Index

| ADR | Decision | Status |
|---|---|---|
| `ADR-022-01` | API key generation, hashing, lifecycle | Proposed |
| `ADR-022-02` | Admin authentication using OIDC | Proposed |
| `ADR-022-03` | RBAC and resource-scoped authorization | Proposed |
| `ADR-022-04` | Tenant isolation strategy | Proposed |
| `ADR-022-05` | Provider credential storage | Proposed |
| `ADR-022-06` | Encryption and key management | Proposed |
| `ADR-022-07` | Network and outbound request security | Proposed |
| `ADR-022-08` | Request validation and resource limits | Proposed |
| `ADR-022-09` | Sensitive data retention and redaction | Proposed |
| `ADR-022-10` | Security audit event architecture | Proposed |
| `ADR-022-11` | Supply-chain security | Proposed |
| `ADR-022-12` | Incident response and credential revocation | Proposed |

## 7. Implementation Roadmap

| Order | Implementation task | Expected outcome |
|---:|---|---|
| 1 | Trust boundaries and threat model | Documented requirements |
| 2 | API key generation and hashing | Secure customer authentication |
| 3 | Authenticated request context | Trusted identity and tenant resolution |
| 4 | Authorization policies | Permission and scope enforcement |
| 5 | Tenant isolation | No cross-tenant resource access |
| 6 | Admin OIDC authentication | Secure administrative access |
| 7 | RBAC | Scoped administrative permissions |
| 8 | Secrets manager | Protected provider credentials |
| 9 | Credential lifecycle | Rotation and revocation |
| 10 | Outbound hardening | SSRF and network protection |
| 11 | Validation and limits | Resource-exhaustion protection |
| 12 | Redaction | No sensitive data leakage |
| 13 | Audit events | Administrative accountability |
| 14 | Infrastructure hardening | Reduced attack surface |
| 15 | Dependency/image scanning | Supply-chain protection |
| 16 | Security integration tests | Verified boundaries |
| 17 | Penetration testing | Independent assessment |
| 18 | Incident response | Operational readiness |

## 8. Acceptance Criteria

- [x] Control plane and data plane have separate security boundaries.
- [x] Trust boundaries and assets are documented.
- [x] STRIDE threat modeling is completed.
- [x] API key lifecycle is defined.
- [x] Admin authentication uses an established identity provider.
- [x] RBAC includes resource and tenant authorization.
- [x] Tenant isolation covers application and persistence layers.
- [x] Provider credentials use a secrets manager.
- [x] Secret exposure paths are prohibited.
- [x] Encryption and key management are defined.
- [x] Outbound requests are protected against SSRF.
- [x] Request validation and limits are defined.
- [x] Prompt injection boundaries are documented.
- [x] Rate limiting and abuse prevention are defined.
- [x] Retention and redaction policies are defined.
- [x] Administrative changes produce audit events.
- [x] Supply chain and containers are hardened.
- [x] Incident response is documented.
- [x] Security testing strategy is defined.
- [x] Penetration testing is included in production readiness.

## 9. Related Documents

- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/threat-model.md`
- `docs/29-security/README.md`
- `docs/19-identity-and-access/README.md`
- `docs/implementation/authentication-authorization-roadmap.md`
- `docs/08-admin-control-plane/rbac-and-permissions.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/12-deployment/production-security.md`
- `docs/11-security/container-and-infrastructure-security.md`
- `docs/13-reliability/reliability-architecture.md`
- `docs/13-reliability/graceful-degradation.md`
- `docs/15-testing/security-testing.md`
- `docs/15-testing/authentication-and-rbac-testing.md`
- `docs/15-testing/multi-tenant-isolation-testing.md`
