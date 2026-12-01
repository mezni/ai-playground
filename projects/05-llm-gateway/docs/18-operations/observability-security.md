# Observability Security

## 1. Purpose

Define redaction, access, retention, and audit rules for telemetry data.

Observability can become a major source of data leakage if designed carelessly. The default is to explain system behavior without collecting unnecessary customer data.

## 2. Data Classification

| Data | Logging policy |
|---|---|
| Request ID | Allowed |
| Trace ID | Allowed |
| Public model ID | Allowed |
| Provider ID | Allowed |
| Token counts | Allowed |
| Normalized error code | Allowed |
| Tenant identifier | Restricted or pseudonymized |
| User prompt | Do not log by default |
| Model response | Do not log by default |
| API key | Never log |
| Provider credential | Never log |
| Authorization header | Never log |
| Raw provider error body | Do not log by default |

Canonical data protection rules are in `docs/11-security/foundations/data-protection-and-audit.md`.

## 3. Recommended Controls

1. Redact authorization headers before logging.
2. Never log provider credentials.
3. Disable prompt and completion logging by default.
4. Apply access control to traces, logs, and dashboards.
5. Encrypt observability data in transit and at rest.
6. Define retention and deletion policies.
7. Restrict production observability access through RBAC.
8. Record administrative access to sensitive observability data.
9. Use synthetic test data in development and staging.
10. Review third-party telemetry destinations before transmitting customer metadata.

## 4. Operational Logs versus Audit Logs

| Operational logs | Audit logs |
|---|---|
| Diagnose application behavior | Record security-sensitive actions |
| Technical events | Business and security events |
| Usually short-to-medium retention | Policy-defined retention |
| May be sampled | Important events are not silently sampled |
| Used by engineering | Used by security and administrators |

Audit-worthy events include:

- API key created, revoked, or rotated.
- Provider credentials changed.
- Provider enabled or disabled.
- Routing configuration changed.
- Tenant permissions changed.
- Administrator login and authorization failures.
- Usage limits and budgets changed.

Audit records include actor, action, target, timestamp, outcome, and correlation identifiers. See `docs/11-security/foundations/data-protection-and-audit.md`.

## 5. Trace and Metric Safety

- Do not place prompts, completions, secrets, or headers in span attributes.
- Do not use tenant, user, request, or prompt values as metric labels.
- Use bounded labels such as provider, operation, status, and environment.
- Use pseudonymous tenant references in traces where needed.
- Keep tenant-level financial reporting in usage records.

## 6. Optional Prompt Capture

If prompt or completion capture is ever introduced for debugging, it must be a separate, explicitly controlled feature with:

- Tenant-level policy.
- Consent or legal review where required.
- Strict access control.
- Short retention.
- Audit of access.
- Default disabled behavior.

Do not add optional capture to ordinary application logs.

## 7. Retention

Define retention separately for:

- Operational logs.
- Traces.
- Metrics.
- Audit logs.
- Usage records.
- Prompts and completions, if ever stored.
- Outbox and inbox records.

Retention periods remain an open discovery question where not yet decided. Do not treat proposed values as approved decisions.

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-10 | Redact sensitive observability content by default | Proposed |

## 9. Related Documents

- `docs/18-operations/structured-logging.md`
- `docs/18-operations/distributed-tracing.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/11-security/foundations/security-architecture.md`
