# Deployment Testing

## 1. Purpose

Test deployment behavior, not just application behavior.

## 2. Deployment Test Matrix

| Test | Expected result |
|---|---|
| Container startup | Correct config and successful init |
| Readiness | Instance ready only when safe |
| Liveness | Temporary dependency failure does not restart unnecessarily |
| Rolling deployment | Old and new versions coexist safely |
| Streaming drain | Active streams receive configured drain period |
| Application rollback | Previous compatible image redeploys |
| Database migration | Migration is safe and repeatable |
| Redis outage | Documented degraded behavior |
| PostgreSQL outage | Durable operations fail safely |
| Provider outage | Routing and fallback policies behave |
| Pod failure | Remaining replicas continue serving |
| Zone failure | Service recovers within capacity plan |
| Backup restoration | Data restored within RPO/RTO |
| Load test | Throughput and latency objectives met |
| Security scan | No release-blocking findings |

## 3. Performance Testing

Benchmark realistic traffic:

1. Short requests.
2. Long prompts.
3. Large completions.
4. Streaming and non-streaming.
5. Multiple concurrent tenants.
6. Slow providers.
7. Provider retries.
8. Rate-limit rejection.
9. High concurrency with long-lived streams.

Measure gateway overhead separately from provider execution time.

## 4. Failure Testing

1. Kill a gateway pod.
2. Disable readiness on one replica.
3. Simulate Redis outage.
4. Simulate database unavailability.
5. Simulate provider timeout.
6. Break telemetry collector.
7. Force configuration divergence.

## 5. Acceptance Evidence

Record:

1. Test date.
2. Environment.
3. Image digest.
4. Migration version.
5. Results.
6. Issues.
7. Sign-off.

## 6. Related Documents

- `capacity-planning.md`
- `high-availability.md`
- `graceful-shutdown-and-stream-draining.md`
