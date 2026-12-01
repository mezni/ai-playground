# Security Testing

## 1. Purpose

Define how security controls are verified for the `llm-gateway` inference data plane and administrative control plane. Tests must prove that controls fail closed and that sensitive values never escape protected boundaries.

## 2. Scope

| Plane | Entry points | Security assertions |
|---|---|---|
| Data plane | `/v1`, customer API keys, inference pipeline | Authentication, tenant scoping, model and provider authorization, input validation, outbound restrictions, redaction |
| Control plane | Admin browser, `/admin/v1`, configuration publication | OIDC session and MFA, resource-scoped RBAC, privileged audit events, safe configuration changes |

Security tests inherit the invariants in [`../11-security/README.md`](../11-security/README.md) and extend [`../11-security/security-testing-strategy.md`](../11-security/security-testing-strategy.md).

## 3. Test Categories

| Category | Data plane assertion | Control plane assertion |
|---|---|---|
| Authentication bypass | Missing, malformed, expired, and revoked keys never reach a use case | Missing session, invalid CSRF, and MFA bypass cannot reach admin actions |
| RBAC escalation | Data-plane identity cannot acquire admin scopes | Least-privilege roles cannot read, edit, or publish outside granted tenant and resource scope |
| Tenant isolation | Tenant A cannot read or mutate tenant B keys, usage, cache entries, or model access | Admin role scoped to tenant A cannot enumerate or change tenant B resources |
| Input validation | Oversized, malformed, and unknown-field requests are rejected before provider calls | Invalid configuration and permission payloads are rejected before publication |
| SSRF | Provider destination, redirect, and header injection cannot reach internal networks or metadata endpoints | Admin-supplied provider endpoints and webhook targets pass the same outbound validation |
| Secrets leakage | Provider credentials and API keys never appear in responses, logs, traces, or errors | Secret fields are write-only and absent from admin reads, diffs, and audit metadata |
| SQL and command injection | Parameterized queries and no shell invocation for tenant-scoped reads and usage queries | Search, filter, and import inputs cannot alter SQL or execute commands |
| Prompt security | Untrusted prompt content cannot alter routing, tool authorization, or tenant context | Tool and model policy changes require authorization and produce audit events |
| TLS and outbound restrictions | Provider calls require TLS and approved destinations; untrusted redirects are blocked | Admin network and certificate changes are authorized, validated, and audited |
| Dependencies | No known-vulnerable dependency or disallowed license in the SBOM | Same policy applies to admin frontend and build tooling |
| Missing audit events | Privileged key, credential, and policy use produces the required event | Every privileged admin action writes a protected, tamper-evident audit event |

Detailed control design is in [`../11-security/ssrf-protection.md`](../11-security/ssrf-protection.md), [`../11-security/tenant-isolation.md`](../11-security/tenant-isolation.md), [`../11-security/authorization-and-rbac.md`](../11-security/authorization-and-rbac.md), [`../11-security/prompt-injection-boundaries.md`](../11-security/prompt-injection-boundaries.md), [`../11-security/network-security.md`](../11-security/network-security.md), and [`../11-security/audit-logging.md`](../11-security/audit-logging.md).

## 4. Automated Checks

| Check | Tool or command | Cadence | Gate behavior |
|---|---|---|---|
| Rust advisories | `cargo audit` | PR, main, scheduled | Block on applicable advisories with no accepted waiver |
| Advisories, licenses, sources | `cargo deny check` | PR, main, scheduled | Block on advisory or disallowed-license findings |
| Static application security testing | SAST on Rust, frontend, and infrastructure code | PR, main | Block on high-confidence critical and high findings |
| Container scan | Image scanner plus SBOM generation | Release build, scheduled | Block release on critical or exploitable high findings |
| Secret scan | Repository and artifact secret scanning | PR, main, scheduled | Block on any real credential finding |
| SCA and license checks | SBOM review against the license allowlist | PR, release | Block on disallowed or unknown licenses |
| Dynamic application security testing | DAST against staged deployment | Staging, scheduled | Block promotion on exploitable findings |
| Independent penetration test | Scheduled periodic assessment | Scheduled and pre-release | Findings triaged into tracked remediations |

Supply-chain responsibilities are defined in [`../11-security/supply-chain-security.md`](../11-security/supply-chain-security.md) and [`../12-deployment/ci-cd-architecture.md`](../12-deployment/ci-cd-architecture.md).

## 5. Sensitive Value Verification

Every test fixture uses `<synthetic-key>` instead of a real credential. A test fails if a sensitive value appears on any of these surfaces:

| Surface | Required assertion |
|---|---|
| Logs and traces | No API keys, provider credentials, raw authorization headers, or sensitive prompt content |
| Metric labels | No secret values, raw tokens, or unbounded identifiers that can encode them |
| Public errors | Generic messages with no credential, internal endpoint, or secret metadata detail |
| Test artifacts | JUnit XML, traces, HAR files, screenshots, and dumps contain only `<synthetic-key>` values |
| Admin reads and diffs | Secret fields remain write-only and are never echoed |

Verification combines automated artifact scanning, log assertions inside integration tests, and redaction tests in [`../11-security/data-privacy-and-redaction.md`](../11-security/data-privacy-and-redaction.md). Logging rules are in [`../18-operations/structured-logging.md`](../18-operations/structured-logging.md) and [`../18-operations/observability-security.md`](../18-operations/observability-security.md).

## 6. Related Documents

- [`security-testing.md`](security-testing.md)
- [`ci-testing-pipeline.md`](ci-testing-pipeline.md)
- [`test-environments-and-data.md`](test-environments-and-data.md)
- [`coverage-and-quality-metrics.md`](coverage-and-quality-metrics.md)
- [`../11-security/api-key-management.md`](../11-security/api-key-management.md)
- [`../11-security/encryption-and-key-management.md`](../11-security/encryption-and-key-management.md)
- [`../11-security/input-validation.md`](../11-security/input-validation.md)
- [`../12-deployment/production-security.md`](../12-deployment/production-security.md)
- [`../13-reliability/README.md`](../13-reliability/README.md)
