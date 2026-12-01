# Rate Limits, Quotas, and Budgets

## 1. Purpose

Define the administrative model for request rate limits, token throughput limits, quotas, concurrency limits, and budgets. These are separate business concepts and must not be combined into one configuration.

## 2. Concepts

| Concept | Meaning | Example |
|---|---|---|
| Rate limit | Controls request frequency | 100 RPM |
| Token limit | Controls token throughput | 100,000 TPM |
| Quota | Allocated usage allowance | 10M tokens/month |
| Budget | Financial spending allowance | $500/month |
| Concurrency limit | Controls simultaneous in-flight requests | 10 concurrent requests |

`DEC-015-13` already establishes the distinct control categories.

## 3. Responsibility Boundary

The admin application manages policies. The inference gateway enforces them on the request path.

| Responsibility | Admin control plane | Inference data plane |
|---|---|---|
| Define policy | Yes | No |
| Validate policy | Yes | Revalidate published version |
| Publish version | Yes | Consume version |
| Enforce request | No | Yes |
| Record usage | No | Yes |
| Analyze trends | Yes | No |

## 4. Administrative Requirements

### Rate limits

1. Requests per minute.
2. Requests per day.
3. Tokens per minute.
4. Concurrent requests.
5. Per-API-key limits.

### Quotas

1. Monthly token allocation.
2. Daily request allocation.
3. Organization allocation.
4. Tenant allocation.

### Budgets

1. Monthly spending limit.
2. Warning threshold.
3. Hard spending limit.
4. Budget reset period.
5. Notification policy.

## 5. Configuration Example

```yaml
tenant_id: tenant_123
rate_limits:
  requests_per_minute: 100
  tokens_per_minute: 100000
  concurrent_requests: 10
quota:
  monthly_tokens: 10000000
budget:
  monthly_limit: 500
  currency: USD
  warning_threshold: 80
  enforcement: hard_limit
```

## 6. Scope Dimensions

| Dimension | Supported as scope |
|---|---|
| Platform | Defaults only |
| Organization | Yes, where policy inheritance is enabled |
| Tenant | Yes |
| API key | Yes for rate and concurrency limits |
| Provider | Operational protection, not quota ownership |

Scope precedence is platform default, then organization, then tenant, then API key. More specific scopes may only tighten limits.

## 7. API Mapping

| Operation | Endpoint |
|---|---|
| List rate limits | `GET /admin/v1/rate-limits` |
| Create rate limit | `POST /admin/v1/rate-limits` |
| Update rate limit | `PATCH /admin/v1/rate-limits/{id}` |
| List quotas | `GET /admin/v1/quotas` |
| Create quota | `POST /admin/v1/quotas` |
| List budgets | `GET /admin/v1/budgets` |
| Create budget | `POST /admin/v1/budgets` |
| Update budget | `PATCH /admin/v1/budgets/{id}` |

## 8. Enforcement Semantics

1. Limits are deny or throttle policies evaluated before provider calls where possible.
2. Quotas and hard budgets fail closed when usage or cost would exceed the allowance.
3. Client rate limits may have bounded fail-open tolerance when the limiter is unavailable.
4. Budget calculations use usage records, not dashboard aggregates.
5. Dashboard read models are not sources of truth for enforcement.

## 9. Audit Events

| Action | Resource type |
|---|---|
| `rate_limit.created` | `rate_limit` |
| `rate_limit.updated` | `rate_limit` |
| `quota.created` | `quota` |
| `budget.created` | `budget` |
| `budget.updated` | `budget` |

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Scope precedence and validation |
| Integration | Persistence and tenant scoping |
| Runtime | Enforcement matches published policy version |
| Contract | Admin DTOs map to canonical admission policies |
| Operational | Budget warning and hard-limit alerts |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-015-13 | Keep rate, token, quota, concurrency, and budget controls distinct | Proposed |
| DEC-018-11 | Use usage records for usage accounting | Proposed |
| ADR-019-09 | Versioned configuration | Proposed |

## 12. Related Documents

- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/18-operations/llm-usage-and-cost-monitoring.md`
- `usage-and-analytics.md`
- `configuration-publication.md`
