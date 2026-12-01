# ADR-023-07: Environment and Secret Configuration

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-07` from the Step 23 deployment decision list.

## 3. Context

Configuration includes non-secret settings, infrastructure endpoints, secrets, and dynamic gateway behavior. Mixing these categories creates safety and audit problems.

## 4. Decision

Separate configuration by category:

1. Non-secret application settings come from environment variables or ConfigMaps.
2. Sensitive values come from a secrets manager.
3. Dynamic gateway configuration comes from the Step 20 Configuration Management subsystem.
4. Runtime config snapshots contain secret references, never secret values.
5. Production and non-production credentials are separate.
6. Configuration precedence is documented and tested.

## 5. Consequences

### Positive

1. Clear secret handling.
2. Safer dynamic configuration changes.
3. Better auditability.
4. Reduced risk of credentials in images or repository files.

### Negative

1. More configuration surfaces.
2. Requires secrets-manager integration.
3. Startup validation becomes important.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Plaintext `.env` in production | Unsafe credential handling |
| Secrets in container images | Exposure and rotation problems |
| Config files mounted into pods | Slow and inconsistent dynamic behavior |
| One credential set for all environments | Blast-radius and audit problems |

## 7. Related Documents

- `docs/12-deployment/environment-configuration.md`
- `docs/09-configuration-management/README.md`
- `docs/11-security/encryption-and-key-management.md`
