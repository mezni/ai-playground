# Threat Model

## 1. Purpose

Establish an initial STRIDE threat model for `llm-gateway`, identify mitigations, and define residual risks.

The threat model is a design artifact. It must be revisited when trust boundaries, integrations, or deployment models change.

## 2. STRIDE Categories

| Category | Meaning | Gateway example |
|---|---|---|
| Spoofing | Pretending to be another identity | Stolen API key |
| Tampering | Unauthorized modification | Altered routing policy |
| Repudiation | Denying an action | Missing audit record |
| Information disclosure | Unauthorized data exposure | Cross-tenant inference access |
| Denial of service | Preventing legitimate use | Request flooding |
| Elevation of privilege | Gaining unauthorized permissions | Organization admin accessing platform administration |

## 3. Threat Register

| Threat | Impact | Primary mitigation |
|---|---|---|
| Stolen client API key | Unauthorized inference and cost | Verifier storage, revocation, rate limits |
| Provider credential leak | Provider account compromise | Secret manager, restricted access |
| Cross-tenant data access | Confidentiality breach | Tenant-scoped repositories, RLS |
| Brute-force authentication | Credential compromise | Rate limits, monitoring |
| Authorization bypass | Privilege escalation | Centralized policy enforcement |
| Prompt or secret leakage in logs | Information disclosure | Redaction and data minimization |
| Replay of requests | Duplicate operations or cost | Idempotency controls |
| Malicious provider response | Unsafe downstream processing | Response validation and output handling |
| Compromised dependency | Code execution or data exposure | Dependency review, scanning, updates |
| Resource exhaustion | Service degradation | Request limits, concurrency limits, timeouts |

## 4. Trust Boundaries

1. External client to API gateway.
2. API gateway to application layer.
3. Application to PostgreSQL.
4. Application to Redis.
5. Gateway to external LLM providers.
6. Gateway to secrets manager or KMS.
7. Gateway to administrative web application.

Each boundary needs authentication, authorization, and data-handling appropriate to the channel. See `docs/11-security/foundations/security-architecture.md`.

## 5. Attack Scenarios

### 5.1 Stolen Client API Key

An attacker obtains a gateway API key and submits inference requests.

Mitigations:

- High-entropy generated keys.
- Verifier-only storage.
- Organization and permission scoping.
- Rate limits and quotas.
- Immediate revocation.
- Audit events and alerting.

### 5.2 Cross-Tenant Record Access

A client attempts to read an inference owned by another organization by supplying another identifier.

Mitigations:

- Organization derived from authenticated principal.
- Tenant-scoped repository methods.
- Authorization resource ownership checks.
- RLS as an additional layer.
- Cross-tenant automated tests.

### 5.3 Provider Credential Exposure

A provider credential appears in an error response, log, or event payload.

Mitigations:

- Secret store and references.
- Sensitive Rust types with safe display behavior.
- Redaction policy.
- Response and event schema reviews.
- Automated secret scanning.

### 5.4 Resource Exhaustion

A client floods the gateway with expensive inference requests.

Mitigations:

- Request rate limits.
- Token-based limits.
- Concurrency limits.
- Quotas and budgets.
- Timeouts and bounded retries.
- Provider-level controls.

### 5.5 Outbox Event Data Leakage

An integration event contains raw prompt content or provider error details.

Mitigations:

- Explicit event schemas.
- Minimal payloads.
- Schema review.
- Serialization tests that reject sensitive fields.
- Retention and access controls.

## 6. Residual Risks

| Risk | Current position |
|---|---|
| Eventual revocation propagation | Depends on cache TTL and invalidation design |
| Prompt retention exposure | Depends on configurable retention and client requirements |
| Provider response manipulation | Adapter validation required |
| RLS bypass by privileged roles | Requires database role review |
| Cross-region secret replication | Deferred with deployment architecture |
| Insider access to audit logs | Requires operational access controls |

Residual risks must be accepted explicitly or assigned a mitigation owner.

## 7. Security Testing Requirements

| Test type | What to verify |
|---|---|
| Unit | Authorization and redaction logic |
| Integration | Tenant isolation |
| Integration | Authentication and revocation |
| Integration | Secret resolution |
| Security | Secret scanning of logs and payloads |
| Security | Dependency vulnerability scanning |
| Security | Adversarial input cases |
| Observability | Security event correlation |

Never use real production credentials in tests.

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-16 | Establish a formal threat model and security test strategy | Proposed |

## 9. Related Documents

Detailed design: `docs/11-security/threat-model.md` and `docs/11-security/stride-analysis.md`.

- `docs/11-security/threat-model.md`
- `docs/11-security/stride-analysis.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
