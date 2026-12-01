# Data Protection and Audit

## 1. Purpose

Define data classification, logging rules, retention expectations, and audit requirements for `llm-gateway`.

LLM requests can contain personal information, access tokens, customer records, internal documents, source code, and proprietary prompts. The gateway must not assume all request content is safe to retain.

## 2. Data Classification

| Classification | Example | Handling |
|---|---|---|
| Public | Public model identifier | Normal handling |
| Internal | Provider configuration metadata | Access controlled |
| Confidential | Organization usage records | Tenant isolation |
| Secret | API keys and provider credentials | Secret store; no logging |
| Sensitive content | Prompts and completions containing user data | Explicit retention and access policy |

## 3. Logging Policy

Never log:

- Client API key values.
- Provider API key values.
- Authorization headers.
- Plaintext secrets.
- Unredacted sensitive request content by default.
- Raw provider error bodies containing sensitive data.

Log useful metadata instead:

```json
{
  "request_id": "req_example",
  "organization_id": "org_example",
  "logical_request_id": "req_123_example",
  "provider_id": "provider_example",
  "model_id": "model_example",
  "status": "completed",
  "duration_ms": 1200
}
```

Identifiers are illustrative. Production logs must use appropriately protected identifiers and avoid unnecessary personal data.

Operational logs are for diagnosis. Security-sensitive actions belong in the dedicated audit trail defined below. Observability-specific redaction, access, and retention controls are in `docs/18-operations/observability-security.md` (DEC-018-10).

## 4. Event Payload Protection

Integration events must not contain:

- Secrets.
- Authorization headers.
- Raw prompts or completions.
- Unredacted provider error bodies.
- Internal database records.

See `docs/03-domain-modeling/integration-events.md` and `docs/03-domain-modeling/event-delivery-and-outbox.md`.

## 5. Retention

Define retention policies separately for:

- Inference metadata.
- Prompts and completions, if stored.
- Usage records.
- Audit logs.
- Security events.
- Provider credentials.
- Outbox and inbox records.

The default design minimizes retained content. Prompt and completion storage must be explicitly configurable, with documented access, deletion, and retention behavior.

## 6. Audit Logging

Audit logs record security-relevant actions, not every application debug message.

| Event | Audit information |
|---|---|
| API key created | Actor, organization, key ID |
| API key revoked | Actor, key ID, reason |
| Provider credential rotated | Actor, provider ID, credential reference |
| Role changed | Actor, target, old and new permissions |
| Routing policy changed | Actor, policy ID |
| Failed authentication | Timestamp, source metadata, reason category |
| Cross-tenant access denied | Actor context, target resource category |

```rust
pub struct AuditRecord {
    pub id: AuditId,
    pub actor_id: Option<ActorId>,
    pub organization_id: Option<OrganizationId>,
    pub action: AuditAction,
    pub resource: ResourceReference,
    pub occurred_at: DateTime<Utc>,
    pub correlation_id: Option<CorrelationId>,
}
```

This is a domain-neutral audit representation. Infrastructure determines durable storage.

## 7. Audit Security Requirements

- Restrict audit log access.
- Protect records against unauthorized modification.
- Record failed authorization attempts.
- Use synchronized timestamps.
- Define retention and deletion policies.
- Avoid recording secrets or sensitive request bodies.
- Separate security audit logs from ordinary application logs.

## 8. Error Response Protection

Public responses must never contain credentials, internal service addresses, stack traces, raw provider responses, or sensitive prompt content.

Use safe gateway-owned templates. See `docs/04-api/error-responses.md`.

## 9. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Redaction rules |
| Unit | Audit record construction |
| Integration | Audit persistence |
| Integration | Retention policy configuration |
| Security | No secrets appear in logs |
| Security | No sensitive content appears in events or errors |
| Security | Audit records cannot be modified by ordinary users |
| Observability | Correlation identifiers link security events |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-14 | Never log credentials or sensitive request content by default | Proposed |
| DEC-015-15 | Maintain security audit records | Proposed |
| DEC-018-10 | Redact sensitive observability content by default | Proposed |
| ADR-019-11 | Maintain append-only administrative audit logs | Proposed |

## 11. Related Documents

Detailed design: `docs/11-security/data-privacy-and-redaction.md` and `docs/11-security/audit-logging.md`.

- `docs/11-security/data-privacy-and-redaction.md`
- `docs/11-security/audit-logging.md`
- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/11-security/foundations/api-key-management.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/04-api/error-responses.md`
- `docs/06-architecture/event-driven-communication.md`
- `docs/06-architecture/error-handling.md`
- `docs/18-operations/observability-security.md`
- `docs/18-operations/structured-logging.md`
- `docs/08-admin-control-plane/audit-logging.md`
- `docs/08-admin-control-plane/credential-management.md`
- `docs/18-operations/runbook.md`
