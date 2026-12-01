# ADR-019-11: Append-Only Audit Logs

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-019-11

## Context

Administrative actions can change tenant configuration, credentials, routing, budgets, and access. Accountability requires a durable, tamper-resistant record separate from diagnostic logs.

## Decision

Maintain an append-only audit trail for sensitive administrative operations.

- Record actor, organization, tenant, action, resource, timestamp, result, and safe metadata.
- Emit audit records through the transactional outbox where coordinated with state changes.
- Keep audit records separate from operational logs.
- Restrict audit access with `audit_logs:read`.
- Never include secrets, tokens, API keys, prompt text, completion text, or raw provider error bodies.
- Support tenant-aware filtering and retention policies.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Operational logs only | May be sampled, deleted, or lack structure |
| Mutable audit table | Weak accountability |
| No dedicated audit record | Fails security and compliance needs |

## Consequences

Positive:

- Durable accountability for sensitive operations.
- Structured filtering and investigation.
- Clear separation from sampled operational telemetry.

Negative:

- Requires disciplined safe-metadata design.
- Retention and access procedures must be operated.
- Coordinated audit writes add outbox volume.

## Related

- `../audit-logging.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/18-operations/observability-security.md`
