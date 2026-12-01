# Audit Logging

## 1. Purpose

Define protected audit records for security-sensitive and administrative actions.

## 2. Events to Record

1. Admin login and logout.
2. Authentication failures.
3. API key creation, rotation, and revocation.
4. Role and permission changes.
5. Tenant membership changes.
6. Provider credential creation and rotation.
7. Provider configuration changes.
8. Routing rule publication.
9. Budget and quota changes.
10. Configuration publication and rollback.
11. Failed authorization attempts.
12. Security policy changes.

## 3. Audit Event Structure

```text
AuditEvent
├── id
├── actor_id
├── actor_type
├── organization_id
├── tenant_id
├── action
├── resource_type
├── resource_id
├── outcome
├── request_id
├── source_ip
├── user_agent
├── occurred_at
└── metadata
```

## 4. Prohibited Metadata

Never include:

1. Raw API keys.
2. Provider secrets.
3. Passwords.
4. Session tokens.
5. Authorization headers.
6. Prompt or completion content.
7. Raw provider error bodies.

## 5. Integrity Controls

1. Append-only storage.
2. Restricted database permissions.
3. No ordinary application delete path.
4. Optional cryptographic integrity verification.
5. Controlled export.

## 6. Audit vs Application Logs

| Audit log | Application log |
|---|---|
| Accountability | Debugging |
| Structured actor/action/resource | Operational events |
| Long retention | Shorter retention |
| Restricted modification | May be rotated |
| Not sampled | May be sampled |

Ordinary application logs are not the sole audit record.

## 7. Availability

1. Audit write failure blocks the sensitive operation where policy requires.
2. Buffered writes use durable mechanisms.
3. Alert on audit pipeline failure.
4. Preserve evidence during incidents.

## 8. Testing

| Test | Requirement |
|---|---|
| Sensitive action | Audit event emitted |
| Failure path | Failed action recorded |
| Secret leak | No secret in metadata |
| Tamper attempt | Denied |
| Export | Audited and access-controlled |

## 9. Related Documents

- `docs/10-observability/README.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `secure-configuration-management.md`
