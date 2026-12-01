# ADR-022-05: Provider Credential Storage

## 1. Status

Proposed — 2026-11-29

## 2. Context

Provider credentials enable paid external calls and must not be exposed to customers or ordinary administrators.

## 3. Decision

Store provider credentials in a dedicated secrets manager:

1. Database stores only references and metadata.
2. Workload identity controls retrieval.
3. Provider adapters retrieve assigned credentials at runtime.
4. Management APIs never return secret values.
5. Rotation and deletion are audited.
6. Environments use separate credentials.
7. Secret wrapper types prevent debug and serialization leakage.

## 4. Consequences

### Positive

1. Strong secret boundary.
2. Rotation without database rewrites.
3. Central access policy and audit.
4. No secret values in configuration snapshots.

### Negative

1. Runtime dependency on secrets manager.
2. Latency on cold retrieval.
3. Additional policy configuration.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Encrypted column in application database | Broader access surface |
| Plaintext environment variables | Poor rotation and leakage risk |
| Customer-provided keys in inference requests | Unacceptable liability and abuse risk |

## 6. Security Trade-offs

Secrets manager unavailability fails provider calls. This is preferred over using stale or unmanaged credentials without policy.

## 7. Related Documents

- `docs/11-security/provider-credential-security.md`
- `docs/11-security/secrets-management.md`
