# ADR-022-08: Request Validation and Resource Limits

## 1. Status

Proposed — 2026-11-29

## 2. Context

Untrusted requests and provider responses can exhaust memory, time, provider quotas, or downstream capacity.

## 3. Decision

Validate all external input and enforce resource limits:

1. JSON schema and strict deserialization.
2. Maximum body size.
3. Token, metadata, and parameter bounds.
4. Provider endpoint and response validation.
5. Configuration invariant validation.
6. Concurrency, queue, timeout, stream-duration, and retry limits.
7. Safe error mapping without raw input echo.

## 4. Consequences

### Positive

1. Reduced denial-of-service risk.
2. Predictable provider usage.
3. Safer configuration publication.
4. Consistent API behavior.

### Negative

1. Limits must be tuned.
2. Some legitimate large requests may be rejected.
3. Provider variations require capability-aware validation.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Validate only at framework boundary | Use cases receive untrusted data |
| No request limits | Resource-exhaustion risk |
| Echo validation details | Information disclosure risk |

## 6. Security Trade-offs

Strict limits favor availability and safety over maximum request flexibility.

## 7. Related Documents

- `docs/11-security/input-validation.md`
- `docs/11-security/rate-limiting-and-abuse-prevention.md`
