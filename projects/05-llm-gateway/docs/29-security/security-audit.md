# Security Audit and Monitoring

## 1. Objective

Make authentication and authorization decisions auditable without leaking sensitive material.

Security events are recorded as domain or integration events. Critical events are committed with the state change through a transactional outbox.

## 2. Events to Capture

| Event | Description |
|---|---|
| `AuthenticationSucceeded` | Successful authentication |
| `AuthenticationFailed` | Invalid credentials |
| `AdminLoginSucceeded` | Successful administrator login |
| `AdminLoginFailed` | Failed administrator login |
| `ApiKeyCreated` | New API key |
| `ApiKeyRevoked` | API key revoked |
| `ApiKeyRotated` | API key rotated |
| `MembershipCreated` | Organization membership created |
| `MembershipRevoked` | Membership removed |
| `RoleAssigned` | Role assignment |
| `PermissionDenied` | Authorization rejection |
| `ProviderCredentialRotated` | Provider credential changed |

Additional lifecycle events such as `SessionCreated`, `SessionRotated`, `SessionExpired`, and `SessionRevoked` are recorded according to the session policy.

## 3. Audit Record

```rust
pub struct SecurityAuditEvent {
    pub id: Uuid,
    pub event_type: String,
    pub actor_id: Option<Uuid>,
    pub organization_id: Option<Uuid>,
    pub resource_type: Option<String>,
    pub resource_id: Option<Uuid>,
    pub ip_address: Option<IpAddr>,
    pub correlation_id: Uuid,
    pub occurred_at: DateTime<Utc>,
}
```

Additional metadata must be carefully controlled and schema-validated.

## 4. Redaction Rules

Never log or place in audit metadata:

1. API key plaintext.
2. API key hash.
3. Authorization headers.
4. Session cookies.
5. JWTs.
6. Provider API keys.
7. Encryption keys.
8. Passwords.
9. Sensitive request bodies.
10. Pepper values or KMS key material.

Use public identifiers such as `public_id`, `user_id`, and `correlation_id`.

## 5. Outbox Flow

```text
1. Update PostgreSQL state.
2. Write outbox event in the same transaction.
3. Publish the event.
4. Invalidate Redis entries.
5. Record propagation failures.
6. Retry until successful.
```

If audit persistence is unavailable, apply the defined security-event durability policy. Never silently discard critical events.

## 6. Access and Integrity

1. Audit logs are access-controlled through `audit.read`.
2. Audit records are append-only where practical.
3. Retention follows organizational policy.
4. Records are protected against unauthorized modification.
5. Security monitoring alerts on repeated authentication failure, permission denial spikes, and credential rotation anomalies.

## 7. Related Documents

- [`production-security.md`](production-security.md)
- [`security-testing.md`](security-testing.md)
- `../11-security/audit-logging.md`
- `../12-deployment/production-security.md`
- `../18-operations/runbook.md`
- [`../design/decisions/ADR-029-03-api-key-security.md`](../design/decisions/ADR-029-03-api-key-security.md)
