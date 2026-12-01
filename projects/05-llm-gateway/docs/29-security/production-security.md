# Production Security

## 1. Objective

Define deployment and operational controls required before authentication, authorization, and RBAC are production-ready.

## 2. Secrets Management

Store the following outside source code and ordinary application configuration:

1. API key hashing pepper.
2. OIDC client secret.
3. Session signing or encryption secrets.
4. Provider credential encryption keys.
5. Database credentials.
6. Redis credentials.

Use a managed secrets manager or KMS. Access is restricted through workload identity and audited.

## 3. Network Boundaries

| Component | Network exposure |
|---|---|
| Gateway API | Public |
| Admin Web | Public, behind TLS |
| Admin API | Restricted administrative ingress |
| PostgreSQL | Private network |
| Redis | Private network |
| KMS | Private or service-controlled access |
| Identity Provider | Trusted HTTPS integration |

The Admin API requires additional protections, including rate limiting and, where appropriate, VPN or IP restrictions.

## 4. Operational Controls

Implement:

1. TLS everywhere.
2. Secure HTTP headers.
3. Rate limiting for authentication endpoints.
4. Account and session monitoring.
5. Key rotation procedures.
6. Session revocation.
7. Security alerting.
8. Dependency vulnerability scanning.
9. Database backup and recovery.
10. Security incident response procedures.

## 5. Fail-Closed Matrix

| Failure | Behavior |
|---|---|
| PostgreSQL unavailable | Reject authentication or authorization |
| API key verification unavailable | Reject inference request |
| Membership verification unavailable | Reject admin operation |
| Redis unavailable | Use a safe database fallback if available |
| KMS unavailable | Do not access encrypted credentials |
| Audit persistence unavailable | Apply security-event durability policy; never silently discard critical events |

Do not introduce an insecure fallback just to keep the service available.

## 6. Deployment Checks

Before enabling a new security-sensitive route:

1. Confirm authentication middleware is attached.
2. Confirm explicit permission requirement exists.
3. Confirm resource ownership is resolved server-side.
4. Confirm tenant-scoped query or RLS policy applies.
5. Confirm audit event is emitted.
6. Confirm security tests cover allow and deny paths.

## 7. Monitoring Signals

Alert on:

1. Repeated `AuthenticationFailed`.
2. Repeated `PermissionDenied`.
3. Cross-tenant access attempts.
4. Unexpected `ApiKeyRevoked` spikes.
5. Session revocation anomalies.
6. KMS or IdP unavailability.
7. Outbox propagation failures.

## 8. Related Documents

- [`security-audit.md`](security-audit.md)
- [`security-testing.md`](security-testing.md)
- `../11-security/network-security.md`
- `../11-security/secrets-management.md`
- `../12-deployment/production-security.md`
- `../13-reliability/graceful-degradation.md`
- `../18-operations/runbook.md`
