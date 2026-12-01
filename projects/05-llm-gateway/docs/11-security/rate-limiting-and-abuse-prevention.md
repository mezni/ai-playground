# Rate Limiting and Abuse Prevention

## 1. Purpose

Define rate limiting as both a reliability and security control.

## 2. Limit Levels

| Level | Example limit |
|---|---|
| IP | Requests per time window |
| API key | Requests per minute |
| Tenant | Requests and tokens per minute |
| Model | Model-specific concurrency |
| Provider | Provider-specific concurrency |
| Global | Total gateway capacity |

## 3. Additional Controls

1. Maximum request size.
2. Maximum stream duration.
3. Maximum queued requests.
4. Per-tenant concurrency limits.
5. Retry budgets.
6. Provider timeout budgets.
7. Daily and monthly budget thresholds.

## 4. Distributed Enforcement

Use Redis or another shared coordination mechanism for distributed counters where required.

Outage behavior:

1. Authentication and authorization still enforce locally.
2. Rate-limiter failure never grants inference access by itself.
3. Any local fallback must be bounded and policy-approved.
4. Decide per control whether to fail closed or degrade.

## 5. Fail-Secure Decision Matrix

| Control | Failure behavior |
|---|---|
| Authentication | Fail closed |
| Authorization | Fail closed |
| Tenant resolution | Fail closed |
| Budget check | Fail closed for hard budgets |
| Rate-limit coordination | Bounded local fallback or fail closed per policy |
| Usage recording | Durable retry |

## 6. Abuse Signals

1. Repeated authentication failures.
2. Sudden token consumption spike.
3. Streaming connection flood.
4. Repeated rate-limit violations.
5. Concurrent requests above tenant baseline.
6. Repeated provider errors from one key.

## 7. IP Caveat

Do not trust IP address alone as customer identity. Clients behind proxies or NAT may share IP addresses.

## 8. Observability

Metrics:

1. `gateway_rate_limit_checks_total`
2. `gateway_rate_limit_rejections_total`
3. `gateway_concurrency_rejections_total`
4. `gateway_budget_rejections_total`

Labels remain low-cardinality.

## 9. Related Documents

- `security-principles.md`
- `docs/06-architecture/rate-limiting-and-concurrency.md`
- `docs/10-observability/metrics-strategy.md`
