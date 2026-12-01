# ADR-022-12: Incident Response and Credential Revocation

## 1. Status

Proposed — 2026-11-29

## 2. Context

Credential compromise, configuration abuse, tenant exposure, and infrastructure compromise require fast, rehearsed responses.

## 3. Decision

Define incident response procedures and revocation capabilities:

1. Severity levels and owners.
2. Immediate revocation of customer API keys.
3. Rotation or disablement of provider credentials.
4. Admin session revocation and account disablement.
5. Known-good configuration publication for malicious changes.
6. Workload isolation for infrastructure compromise.
7. Evidence preservation from audit, logs, traces, and deployment records.
8. Post-incident threat-model updates.

## 4. Consequences

### Positive

1. Faster containment.
2. Clear ownership.
3. Reduced credential abuse window.
4. Evidence preserved.

### Negative

1. Requires operational drills.
2. Revocation can disrupt legitimate clients.
3. Notification policy must be decided.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Ad hoc response | Slow and error-prone |
| No revocation mechanism | Unacceptable credential risk |
| Silent remediation | Loss of trust and accountability |

## 6. Security Trade-offs

Immediate revocation favors containment over short-term availability. Customer notification follows policy, jurisdiction, and contractual obligations.

## 7. Related Documents

- `docs/11-security/incident-response.md`
- `docs/11-security/audit-logging.md`
