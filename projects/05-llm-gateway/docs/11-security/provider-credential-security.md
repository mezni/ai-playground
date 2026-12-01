# Provider Credential Security

## 1. Purpose

Define how provider API keys and other provider secrets are protected.

## 2. Credential Metadata

The database stores metadata only:

```text
ProviderCredential
├── id
├── tenant_id
├── provider_id
├── secret_reference
├── credential_version
├── status
├── created_at
├── rotated_at
└── expires_at
```

The secret value belongs in a dedicated secrets manager.

## 3. Creation Flow

```text
Authorized admin request
      |
Credential application service validates permission and scope
      |
Secret written to secrets manager
      |
Database stores reference and metadata
      |
Audit event recorded
```

## 4. Runtime Retrieval

```text
Provider adapter
      |
Request credential reference
      |
Authenticate with workload identity
      |
Retrieve secret from manager
      |
Use secret for provider request
      |
Discard secret after use
```

## 5. Access Rules

1. Do not return secret values from management APIs.
2. Restrict retrieval to authorized gateway workloads.
3. Use separate credentials per environment.
4. Prefer short-lived credentials where supported.
5. Audit creation, rotation, and deletion.
6. Support emergency revocation.
7. Never log secrets or authorization headers.

## 6. Rotation

1. Create new secret version.
2. Update reference or credential version.
3. Publish configuration if required.
4. Verify provider calls.
5. Revoke old credential.
6. Audit the complete sequence.

## 7. Separation of Duties

Creating a provider credential and publishing a production routing change should require different permissions where separation of duties is required.

## 8. Error Handling

| Failure | Result |
|---|---|
| Secret unavailable | Provider call fails |
| Rotation failed | Remain on previous valid version where safe |
| Credential revoked | Provider call fails and alert emitted |
| Permission denied | Operation rejected and audited |

## 9. Testing

| Test | Expected |
|---|---|
| Tenant admin reads provider details | Metadata only |
| Any role requests secret value | Never returned |
| Secret appears in log | Test fails |
| Rotation event | Audited |
| Revoked credential | No provider call succeeds |

## 10. Related Documents

- `secrets-management.md`
- `encryption-and-key-management.md`
- `docs/11-security/foundations/secrets-management.md`
