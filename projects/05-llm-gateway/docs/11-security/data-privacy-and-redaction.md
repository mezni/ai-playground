# Data Privacy and Redaction

## 1. Purpose

Define data minimization, retention, redaction, and deletion policy boundaries.

## 2. Default Policy

1. Do not persist prompts and completions by default.
2. Do not log raw request or response bodies by default.
3. Do not include secrets in telemetry attributes.
4. Redact authorization headers and credential fields.
5. Restrict access to usage records.
6. Define retention for metadata and audit events.
7. Encrypt backups and control access.
8. Support deletion workflows where required by policy and contract.

## 3. Separate Stores

| Data | Storage responsibility |
|---|---|
| Logs, metrics, traces | Observability infrastructure |
| Token usage and cost | Usage and billing store |
| Provider credentials | Secrets manager |
| API key hashes | Gateway database |
| Audit records | Protected audit storage |
| Runtime configuration | Configuration management system |

## 4. Trace Boundary

A trace should help investigate a request without becoming a permanent copy of its prompt and completion.

Trace attributes contain:

1. Request ID.
2. Trace ID.
3. Tenant ID where allowed.
4. Provider.
5. Model alias.
6. Error category.
7. Latency.

Trace attributes do not contain:

1. Prompt text.
2. Completion text.
3. API keys.
4. Provider credentials.
5. Authorization headers.

## 5. Redaction Points

1. Before structured log emission.
2. Before telemetry export.
3. Before error response serialization.
4. Before admin API serialization.
5. Before audit metadata storage.

## 6. Retention Direction

Exact periods remain policy decisions. Direction:

1. Prompt/completion content: no default retention.
2. Request metadata: shortest useful period.
3. Debug logs: short.
4. Audit records: long, policy-driven.
5. Usage and cost: long, policy-driven.
6. Backups: bounded and encrypted.

## 7. Deletion Workflows

1. Identify tenant scope.
2. Verify authorized request.
3. Determine applicable data classes.
4. Apply retention/deletion policy.
5. Record audit event.
6. Verify deletion where required.

## 8. Related Documents

- `data-classification.md`
- `docs/10-observability/telemetry-data-architecture.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
