# ADR-022-09: Sensitive Data Retention and Redaction

## 1. Status

Proposed — 2026-11-29

## 2. Context

The gateway processes prompts, completions, credentials, tenant metadata, and usage records. Retaining content unnecessarily increases breach and privacy risk.

## 3. Decision

Apply data minimization and redaction:

1. Do not persist prompts and completions by default.
2. Do not log raw request or response bodies by default.
3. Redact secrets, headers, and sensitive fields before emission.
4. Keep telemetry separate from usage and billing records.
5. Define retention policies by data class.
6. Support governed deletion workflows.
7. Encrypt backups and exports.

## 4. Consequences

### Positive

1. Lower exposure risk.
2. Smaller privacy surface.
3. Clear separation of telemetry and business data.
4. Easier policy enforcement.

### Negative

1. Less content available for debugging.
2. Retention policy decisions required.
3. Deletion workflows need careful authorization.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Store all prompts for debugging | Unacceptable confidentiality risk |
| Use logs as audit records | Different integrity and retention needs |
| Derive billing from telemetry | Inaccurate and potentially sampled |

## 6. Security Trade-offs

Limited content retention reduces forensic detail. Correlation IDs, usage records, and protected audit events preserve accountability without copying sensitive payloads.

## 7. Related Documents

- `docs/11-security/data-privacy-and-redaction.md`
- `docs/11-security/data-classification.md`
- `docs/10-observability/telemetry-data-architecture.md`
