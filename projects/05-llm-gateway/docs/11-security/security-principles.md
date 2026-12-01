# Security Principles

## 1. Purpose

Define the principles that govern security design decisions.

## 2. Principles and Application

| Principle | Application |
|---|---|
| Defense in depth | Multiple independent controls on every protected path |
| Least privilege | Identities and workloads receive only required permissions |
| Zero trust | Authenticate and authorize every protected operation |
| Tenant isolation | Enforce tenant boundaries at every data-access layer |
| Secure by default | Deny access unless explicitly permitted |
| Secrets protection | Never expose credentials in APIs, logs, traces, or errors |
| Fail securely | Control failures must not grant access |
| Auditability | Record sensitive administrative and security actions |
| Data minimization | Collect and retain only necessary customer data |
| Separation of duties | Separate platform, organization, and tenant privileges |

## 3. Deny by Default

1. Unknown permissions deny.
2. Unknown resources deny.
3. Unknown tenant scope denies.
4. Invalid configuration denies publication.
5. Unvalidated outbound destinations deny connection.

## 4. Least Privilege Examples

| Identity | Allowed | Denied |
|---|---|---|
| Tenant API key | Inference for permitted models | Admin APIs, other tenants |
| Tenant admin | Tenant API key and routing management | Platform settings |
| Platform operator | Monitoring and incident actions | Secret retrieval unless explicitly authorized |
| Provider adapter | Retrieve assigned provider credential | Enumerate all credentials |
| Database role | Read/write required tables | Schema ownership in runtime |

## 5. Zero Trust Rules

1. Internal network location is not identity.
2. Service-to-service calls use workload identity or mTLS where justified.
3. Every use case validates permission and scope.
4. Frontend filtering is not authorization.
5. Admin and inference routes have separate policies.

## 6. Data Minimization

1. Do not persist prompts and completions by default.
2. Do not log request or response bodies by default.
3. Retain request metadata only as needed.
4. Capture usage records, not content.
5. Keep telemetry separate from business records.

## 7. Separation of Duties

Sensitive workflows should require distinct permissions:

1. Create provider credential.
2. Publish routing configuration using that credential.
3. Rotate credential.
4. Read audit evidence.

## 8. Trade-off Notes

| Control | Trade-off |
|---|---|
| Strict tenant filters | More query complexity |
| Fail closed | Reduced availability on security dependency failure |
| Redaction | Less debugging detail |
| Short-lived credentials | More rotation complexity |
| Signed artifacts | More release-pipeline work |

## 9. Related Documents

- `security-architecture.md`
- `authorization-and-rbac.md`
- `data-privacy-and-redaction.md`
- `docs/11-security/foundations/security-architecture.md`
