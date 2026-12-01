# Secure Configuration Management

## 1. Purpose

Apply Step 20 configuration architecture to security requirements.

## 2. Security Requirements

1. Only authorized identities can create or publish configurations.
2. Every change is validated before publication.
3. Sensitive values are references to secrets, not plaintext.
4. Changes include authenticated actor and timestamp.
5. Configuration versions are immutable.
6. Publication and rollback produce audit events.
7. Runtime instances reject invalid or unauthorized configuration.
8. Configuration access is scoped to the appropriate tenant or organization.

## 3. Publication Controls

```text
Author change
      |
Validate domain invariants
      |
Authorize permission and scope
      |
Create immutable version
      |
Audit event
      |
Publish with expected version
      |
Instances apply and report status
```

## 4. Sensitive Fields

1. Secret references are allowed.
2. Secret values are prohibited.
3. Provider credential references are tenant-scoped.
4. Endpoint destinations are validated.
5. Tenant routing targets are ownership-checked.

## 5. Separation of Duties

For sensitive operations:

1. Credential creation and routing publication require different permissions.
2. Production publication may require approval.
3. Rollback is a new version, not a silent edit.
4. Actor identity is preserved on every version.

## 6. Runtime Enforcement

1. Verify signature or authorization of published version where supported.
2. Reject invalid configuration.
3. Keep last known-good version.
4. Fail readiness when no valid configuration exists.
5. Do not reset runtime circuit breaker state on config reload.

## 7. Audit Events

| Event | Required fields |
|---|---|
| `configuration.created` | actor, version, scope |
| `configuration.validated` | actor, version, result |
| `configuration.published` | actor, version, expected version |
| `configuration.rolled_back` | actor, new version, target version |
| `configuration.apply_failed` | instance, version, reason |

## 8. Related Documents

- `docs/09-configuration-management/README.md`
- `docs/09-configuration-management/configuration-validation.md`
- `audit-logging.md`
