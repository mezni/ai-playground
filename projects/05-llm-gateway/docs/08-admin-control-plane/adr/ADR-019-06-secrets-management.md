# ADR-019-06: Secrets Management

- Status: Proposed
- Date: 2026-11-28
- Governance decision IDs: ADR-019-07, ADR-019-08

## Context

The control plane must store provider credential metadata while protecting the actual secrets. PostgreSQL is suitable for transactional configuration, but plaintext secrets in database rows, configuration files, logs, events, or admin responses are unacceptable.

## Decision

Use PostgreSQL as the transactional control-plane configuration store and an external secrets manager for provider secrets.

- PostgreSQL stores credential metadata and `SecretReference` values.
- Actual secrets live in Vault or a cloud secrets manager.
- Domain and application code depend on a `SecretStore` port.
- Production uses a managed secrets manager or Vault.
- Local development may use environment-injected secrets behind the same port.
- Rotation, revocation, and all credential operations are audited.
- Secret values are never returned, logged, or included in error messages.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Plaintext secrets in PostgreSQL | High blast radius and audit risk |
| Secrets in configuration files | No rotation, weak access control |
| Production environment variables only | Poor rotation and secret lifecycle support |
| Provider SDK-specific secret storage | Couples domain to external SDKs |

## Consequences

Positive:

- Centralized secret lifecycle and least-privilege access.
- Provider-agnostic domain logic through `SecretStore`.
- Safe metadata queries and auditable rotation.

Negative:

- Requires secrets-manager availability and permissions setup.
- Rotation overlap must be designed and tested.
- Local and production implementations differ.

## Related

- `../credential-management.md`
- `docs/11-security/foundations/secrets-management.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
