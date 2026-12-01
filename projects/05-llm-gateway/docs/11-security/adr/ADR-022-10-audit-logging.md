# ADR-022-10: Security Audit Event Architecture

## 1. Status

Proposed — 2026-11-29

## 2. Context

Sensitive administrative and security actions require accountability. Ordinary application logs are insufficient because they are mutable and often sampled.

## 3. Decision

Create a protected audit pipeline:

1. Emit structured audit events for security-sensitive actions.
2. Record actor, action, resource, outcome, scope, request ID, source, and time.
3. Store events in append-only protected storage.
4. Restrict write and delete permissions.
5. Never include secrets or sensitive prompt content.
6. Make audit writes blocking where policy requires.
7. Alert on audit pipeline failures.

## 4. Consequences

### Positive

1. Strong accountability.
2. Incident evidence.
3. Separation from operational logs.
4. Compliance support.

### Negative

1. Additional write path.
2. Storage growth.
3. Auditing sensitive actions may add latency.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Application logs only | Not tamper-resistant or governed |
| No failed-action records | Misses attack evidence |
| Include full request bodies | Severe sensitive-data risk |

## 6. Security Trade-offs

Blocking audit writes may reduce availability for sensitive operations but prevents unrecorded changes.

## 7. Related Documents

- `docs/11-security/audit-logging.md`
- `docs/10-observability/README.md`
