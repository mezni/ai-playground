# Rate Limiting and Concurrency

## 1. Purpose

Define security and operational enforcement boundaries for request limits, quotas, concurrency, and budgets in `llm-gateway`.

These controls are related but have distinct semantics. They must not be implemented as one generic counter.

## 2. Control Categories

| Control | Meaning | Example |
|---|---|---|
| Rate limit | Requests over a period | 1,000 requests per minute |
| Token rate limit | Tokens consumed over a period | 100,000 tokens per minute |
| Quota | Total permitted usage over a period | Monthly token allowance |
| Concurrency limit | Simultaneous operations | 10 active requests |
| Budget limit | Monetary spending limit | Organization monthly budget |

The values above are illustrative dimensions, not recommended production limits.

Use `rate_limit_exceeded`, `quota_exceeded`, and `concurrency_limit_exceeded` according to the public error contract in `docs/04-api/error-responses.md`.

## 3. Enforcement Dimensions

| Dimension | Example |
|---|---|
| Organization | Limit across all keys in one organization |
| API key | Limit per client credential |
| User | Limit for administrative or user-driven operations |
| Model | Model-specific request limit |
| Provider | Provider concurrency and rate limit |
| Token usage | Token-based consumption limit |

Limits shared across gateway instances require an atomic distributed mechanism. Redis is a reasonable initial choice, but its consistency, failure, and availability behavior must be specified.

## 4. Enforcement Flow

```text
Authenticated request
        |
        v
Resolve organization and API key
        |
        v
Check request rate limit
        |
        v
Check token quota and budget
        |
        v
Check concurrency limit
        |
        v
Continue inference
```

Authentication and resource authorization happen before admission. Rate limiting does not replace authentication or authorization.

See `docs/11-security/foundations/authorization-and-tenant-isolation.md`.

## 5. Application Port

```rust
#[async_trait::async_trait]
pub trait AdmissionPolicy: Send + Sync {
    async fn admit(
        &self,
        request: &AdmissionRequest,
    ) -> Result<AdmissionDecision, PolicyError>;
}
```

`AdmissionRequest` carries the authenticated principal, organization, model, estimated tokens, and operation context. It must not carry raw credentials.

Infrastructure implements the port using the selected enforcement backend.

## 6. Failure Policy

Define whether each control fails open or closed when its backend is unavailable.

| Control | Suggested posture |
|---|---|
| Client rate limit | Documented, bounded fail-open tolerance may be acceptable |
| Quota and budget | Fail closed where uncontrolled cost is possible |
| Concurrency | Fail closed or degrade with explicit limits |
| Provider limit | Respect provider signals and gateway-wide caps |

Security-sensitive quotas and spend limits must not silently fail open.

## 7. Consistency and Fairness

- Use atomic operations for counters and leases.
- Namespace keys by tenant and dimension.
- Define window semantics: fixed, sliding, or token bucket.
- Avoid unbounded retry loops when a limit is exhausted.
- Release concurrency leases on all completion paths.
- Make clock behavior explicit.
- Monitor skewed or stuck leases.

## 8. Audit and Observability

- Record limit decisions with bounded identifiers.
- Emit metrics with bounded labels.
- Do not use request IDs or API key values as metric labels.
- Alert on sustained admission failures.
- Record security-relevant abuse events in the audit trail.

See `docs/11-security/foundations/data-protection-and-audit.md`.

## 9. Testing Strategy

| Level | What to verify |
|---|---|
| Unit | Limit-window calculations |
| Unit | Decision mapping to public errors |
| Integration | Distributed counter behavior |
| Integration | Concurrency lease release on failure |
| Integration | Tenant and key namespace isolation |
| Security | Backend unavailable failure posture |
| Security | Cross-tenant limit bypass attempts |
| Observability | Metrics and alert signals |

## 10. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-13 | Enforce rate limits, quotas, and concurrency separately | Proposed |

## 11. Related Documents

- `docs/11-security/foundations/security-architecture.md`
- `docs/11-security/foundations/authorization-and-tenant-isolation.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/11-security/foundations/threat-model.md`
- `docs/04-api/error-responses.md`
- `docs/07-domain/error-taxonomy.md`
- `docs/02-domain-discovery/subdomain-classification.md`
