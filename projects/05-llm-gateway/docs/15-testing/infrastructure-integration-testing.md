# Infrastructure Integration Testing

## 1. Purpose

Verify adapter behavior that requires real dependencies: PostgreSQL, Redis, simulated provider HTTP, serialization, connection and timeout behavior, and secret retrieval.

These tests exercise infrastructure boundaries only. Domain and use-case behavior stays in `domain-unit-testing.md` and `application-testing.md`.

## 2. Scope

| Area | Real or simulated dependency | Assertion |
|---|---|---|
| PostgreSQL | Testcontainers instance with migrations applied | SQL, constraints, transactions, and mapping are correct |
| Redis | Testcontainers instance with test-namespaced keys | Scripts, TTLs, claims, and notifications behave atomically |
| Provider HTTP | Local stub server with synthetic responses | Request mapping, headers, timeouts, and connection errors normalize |
| Serialization | Recorded synthetic fixture bytes | Unknown, missing, and malformed fields map or fail explicitly |
| Secret retrieval | Fake secret backend and reference | Resolve by reference and version; unavailable references fail closed |

## 3. Isolation

1. Generate a unique tenant identifier for every test.
2. Generate unique test keys; use placeholders such as `<synthetic-key>` and never production credentials.
3. Use an isolated schema or database per test run and apply migrations from scratch.
4. Namespace Redis keys with run, tenant, role, and version.
5. Start containers explicitly, wait for readiness, and stop them during teardown even on failure.
6. Never share mutable fixtures between tests or workers.
7. Pin dependency versions so constraint and timeout behavior is reproducible.

Isolation rules for persistence are detailed in `../16-infrastructure/database-migrations-and-testing.md`.

## 4. Scenario Matrix

| Seam | Scenario | Required assertion |
|---|---|---|
| Provider HTTP | Request timeout | Adapter returns `ProviderPortError::Timeout` without internal retry |
| Provider HTTP | Connection reset before response | Adapter normalizes `ConnectionFailed`; no raw transport error leaks |
| Provider HTTP | HTTP 429 with `retry-after` | Adapter returns `ProviderPortError::RateLimited { retry_after }` |
| Serialization | Provider event with unknown field | Forward-compatible normalization or `ProtocolError`; no raw body in logs |
| Serialization | Missing required normalized field | Deterministic validation failure with a safe diagnostic |
| Secret retrieval | Reference resolves to a rotated version | New version is used; old cached value is not invented |
| Secret retrieval | Reference unavailable | Fail closed; no credential value is created or logged |
| PostgreSQL | Duplicate tenant-scoped idempotency key | Unique violation; no second durable record |
| Redis | Concurrent duplicate claims | One leader; durable idempotency record remains authoritative |
| Configuration | Stale notification arrives after newer version | Older version ignored; snapshot reload uses authoritative version |

## 5. Connection and Timeout Behavior

| Knob | Test | Expected assertion |
|---|---|---|
| Pool acquisition timeout | Saturate the connection pool | Bounded rejection instead of indefinite wait |
| Statement timeout | Slow repository query | Query cancelled with a normalized application error |
| Transaction timeout | Long-running transaction | Rollback; no transaction open across a provider call |
| Redis command timeout | Slow script or command | Bounded failure and no unbounded local queue |
| Reconnection | Restart Redis or PostgreSQL container | Bounded recovery; stale leases and tokens remain rejected |

Timeout and retry ownership are defined in `../13-reliability/`. Do not duplicate those policies in adapter tests.

## 6. Failure Simulation

| Injection | Target | Assertion |
|---|---|---|
| Latency delay | Provider stub or proxy | Deadline is honored by the adapter boundary |
| Connection reset | Provider stub | Normalized error class; no SDK error crosses the port |
| Malformed payload | Provider stub | Protocol failure without sensitive content in diagnostics |
| Container stop | Redis or PostgreSQL | Role-specific fail-closed behavior; no invented state |
| Secret backend outage | Secret reference | No credentials resolved from stale or fabricated values |

## 7. CI Gates

| Gate | Requirement |
|---|---|
| Pull request | Fast adapter tests with local containers where available |
| Merge check | Full PostgreSQL and Redis integration suite passes |
| Nightly | Reconnection, secret rotation, and fault scenarios pass |
| Scheduled staging | Service-level fault experiments follow `../13-reliability/fault-injection-testing.md` |

## 8. Safeguards

1. Use synthetic tenants, keys, prompts, completions, and provider responses.
2. Keep credentials out of source, logs, traces, and test artifacts.
3. Redact sensitive fields in captured HTTP and Redis diagnostics.
4. Clean up containers, schemas, and key prefixes after every run.
5. Pin images and fixture versions; report them with failures.
6. Never point an integration test at a shared or production dependency.
7. Preserve evidence without recording raw provider error bodies.

## 9. Related Documents

- `../03-domain-modeling/`
- `../05-application/`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/`
- `../13-reliability/`
- `../16-infrastructure/`
