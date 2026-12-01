# ADR-021-06: Use Structured Logging with `tracing`

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-021-02` from the Step 21 decision list.

## 3. Context

Plain-text logs are difficult to query and correlate. Operators need consistent fields across gateway components.

## 4. Decision

Use structured JSON logs through Rust `tracing`:

1. Stable dotted event names.
2. Required timestamp, level, service, environment, event, request ID, and trace ID fields.
3. Field-level redaction before emission.
4. Controlled debug/TRACE activation.
5. No secrets, prompts, completions, or raw provider bodies by default.

## 5. Consequences

### Positive

1. Queryable logs in Loki.
2. Reliable correlation with traces.
3. Consistent event taxonomy.
4. Better automated alerting.

### Negative

1. Event schema must be governed.
2. Logs require size controls.
3. Field changes may affect dashboards.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Free-form text logs | Poor querying |
| Logs only for debugging | Insufficient observability |
| Default prompt logging | Security and privacy risk |

## 7. Related Documents

- `docs/10-observability/structured-logging.md`
- `docs/10-observability/request-correlation.md`
