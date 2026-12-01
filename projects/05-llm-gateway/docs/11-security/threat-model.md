# Threat Model

## 1. Purpose

Identify assets, attackers, attack surfaces, and scenarios that security architecture must address.

## 2. Assets

| Asset | Impact if compromised |
|---|---|
| Customer API keys | Unauthorized gateway access |
| Provider credentials | Unauthorized provider usage and financial loss |
| Tenant data | Cross-tenant exposure |
| Prompts and completions | Confidentiality and privacy breach |
| Admin sessions | Unauthorized configuration changes |
| RBAC policies | Privilege escalation |
| Routing configuration | Traffic manipulation or provider abuse |
| Rate limits and budgets | Resource exhaustion and financial loss |
| Usage and billing records | Financial integrity compromise |
| Audit records | Loss of accountability |
| Signing and encryption keys | Broad compromise of protected data |

## 3. Attack Surfaces

1. `/v1` inference endpoints.
2. `/admin/v1` management endpoints.
3. Admin browser application.
4. API key and credential lifecycle.
5. Provider adapters and outbound network.
6. Configuration publication.
7. Database, Redis, and object storage.
8. Observability exports.
9. CI/CD and container images.
10. Tenant-supplied metadata and model aliases.

## 4. Attacker Profiles

| Attacker | Capability |
|---|---|
| Compromised customer application | Holds a customer API key |
| Malicious tenant user | Authenticated within one tenant |
| Malicious or compromised administrator | Admin session or role |
| External network attacker | Can send crafted requests |
| Supply-chain attacker | Can influence dependencies or images |
| Insider with infrastructure access | Can access deployment systems |

## 5. Attack Scenarios

1. A customer modifies a tenant identifier to access another tenant’s resources.
2. An attacker obtains a gateway API key from a compromised application.
3. A malicious administrator attempts to retrieve provider credentials.
4. A compromised tenant configures an internal destination for outbound requests.
5. A malicious prompt attempts to manipulate a tool-enabled downstream agent.
6. An attacker floods streaming requests to exhaust connections and memory.
7. A compromised deployment pipeline introduces a malicious dependency or image.
8. A user replays a revoked or expired credential.
9. A configuration update routes one tenant’s requests to another tenant’s provider account.
10. A database or telemetry export exposes prompts or credentials.

## 6. Mitigation Map

| Scenario | Primary controls |
|---|---|
| Tenant identifier tampering | Authenticated tenant context, object-level authorization |
| Stolen API key | High entropy, hashing, rotation, revocation, usage anomaly detection |
| Credential retrieval attempt | RBAC, secrets manager policy, no secret-return APIs |
| Internal destination | Destination validation, egress policy, redirect checks |
| Prompt injection | Role separation, tool authorization boundary, no implicit elevation |
| Streaming flood | Concurrency, size, timeout, and stream-duration limits |
| Malicious dependency | Lockfile, audit, deny policy, signed artifacts |
| Replay | Revocation checks, expiration, key status |
| Cross-tenant routing | Scoped configuration and ownership checks |
| Export leakage | Redaction, classification, access control |

## 7. Ownership Model

Each threat eventually requires:

1. Owner.
2. Severity.
3. Mitigation.
4. Verification method.
5. Residual-risk decision.

## 8. Review Cadence

Review the threat model:

1. Before production launch.
2. When adding admin capabilities.
3. When adding provider integrations.
4. When introducing new data flows.
5. After security incidents.
6. At planned security reviews.

## 9. Related Documents

- `stride-analysis.md`
- `docs/11-security/foundations/threat-model.md`
- `security-testing-strategy.md`
