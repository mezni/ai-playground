# Credential Management

## 1. Purpose

Define how provider credentials are created, referenced, rotated, tested, and revoked without exposing secret values to the admin web application, logs, events, or error messages.

## 2. Architecture

```text
Admin Web
    |
    v
Admin API
    |
    v
Credential Application Service
    |
    +----> SecretStore -> Vault or cloud secret manager
    |
    +----> PostgreSQL -> credential metadata
```

PostgreSQL stores metadata only:

| Field | Purpose |
|---|---|
| `credential_id` | Opaque identifier |
| `provider_id` | Owning provider |
| `tenant_id` | Scope where applicable |
| `secret_reference` | Secrets-manager reference |
| `secret_version` | Active version |
| `status` | `active`, `rotated`, `revoked` |
| `created_at` | Creation timestamp |
| `rotated_at` | Last rotation timestamp |

The secrets manager stores the actual provider secret.

## 3. API Mapping

| Operation | Endpoint |
|---|---|
| List credential metadata | `GET /admin/v1/credentials` |
| Create credential | `POST /admin/v1/credentials` |
| Rotate credential | `POST /admin/v1/credentials/{id}/rotate` |
| Revoke credential | `POST /admin/v1/credentials/{id}/revoke` |
| Test credential | `POST /admin/v1/credentials/{id}/test` |

No credential endpoint returns a stored secret at any time. Creation responses contain metadata and identifiers only.

## 4. Create Flow

1. Administrator submits credential value over TLS through the BFF.
2. Management API validates provider scope and `providers:manage_credentials` permission.
3. Application service calls `SecretStore::store` and receives a `SecretReference`.
4. Application service persists metadata with the reference and initial version.
5. Application service emits `credential.created` audit event.
6. Response contains metadata only.

## 5. Rotate Flow

1. New secret is stored at a new secret version.
2. Metadata is updated after the secret store succeeds.
3. Gateway instances resolve credentials through the existing `SecretStore` port.
4. Old version remains valid only for the configured overlap window.
5. `credential.rotated` audit event is emitted.

## 6. Revoke Flow

1. Credential metadata status changes to `revoked`.
2. Secret-manager version is disabled or deleted according to policy.
3. Data-plane consumers stop resolving the credential after configuration refresh.
4. `credential.revoked` audit event is emitted.

## 7. Security Requirements

1. Encrypt secrets at rest in the secrets manager.
2. Use TLS for all communication with secrets managers and admin clients.
3. Never log secret values.
4. Never return secrets after creation.
5. Restrict secret access to authorized services.
6. Support rotation and revocation.
7. Audit all credential operations.
8. Avoid exposing secrets in error messages.

## 8. Error Handling

| Failure | Behavior |
|---|---|
| Secrets manager unavailable | Fail the write; do not persist dangling metadata |
| Invalid provider scope | Deny with authorization error |
| Missing permission | Deny before any secret-store call |
| Test connection failure | Return sanitized provider error category |
| Rotation failure | Keep previous version active |

Never include secret values, authorization headers, raw provider error bodies, or secret references in client-visible errors.

## 9. SecretStore Port

Use the existing port defined in `docs/11-security/foundations/secrets-management.md`. The domain depends on the port, not Vault, AWS Secrets Manager, Azure Key Vault, or Google Secret Manager.

Local development may use environment-injected secrets behind the same port. Production uses a managed secrets manager or Vault.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Metadata validation and status transitions |
| Integration | Create, rotate, revoke with in-memory `SecretStore` |
| Security | Secret values absent from responses, logs, events, errors |
| Contract | Provider adapters resolve credentials only by reference |
| Operational | Rotation overlap and emergency revocation |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-08 | External secrets manager | Proposed |
| DEC-015-20 | Never store provider secrets in PostgreSQL | Proposed |
| DEC-015-08 | Introduce `SecretStore` port | Proposed |
| DEC-017-11 | Resolve provider credentials through `SecretStore` | Proposed |

## 12. Related Documents

- `docs/11-security/foundations/secrets-management.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `provider-and-model-management.md`
- `audit-logging.md`
