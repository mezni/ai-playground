# Network Security

## 1. Purpose

Define network segmentation, egress control, and service isolation.

## 2. Network Zones

| Zone | Components | Access rule |
|---|---|---|
| Edge | Load balancer, WAF | Public TLS entry |
| Application | Gateway instances | Internal only |
| Data | PostgreSQL, Redis | Application role only |
| Secrets | Secrets manager/KMS | Authorized workloads only |
| Telemetry | Collector, Loki, Prometheus, Tempo | Ingest and operator roles |
| Provider | External LLM APIs | Controlled egress |

## 3. Segmentation

1. Database not publicly reachable.
2. Redis restricted to gateway workloads.
3. Secrets infrastructure restricted by workload identity.
4. Administrative services separated from inference workloads where practical.
5. Production and non-production networks separated.

## 4. Egress Policy

1. Deny-by-default egress where supported.
2. Allow required provider endpoints.
3. Allow DNS through controlled resolvers.
4. Block cloud metadata endpoints.
5. Block private, loopback, link-local, and reserved ranges unless explicitly justified.
6. Use egress proxy or firewall policy.

## 5. Service-to-Service

1. Use workload identity.
2. Use mTLS where justified.
3. Do not trust internal network location.
4. Authenticate every protected internal API.

## 6. Connectivity Rules

| From | To | Rule |
|---|---|---|
| Gateway | PostgreSQL | Least-privilege DB role |
| Gateway | Redis | Authenticated and TLS |
| Gateway | Secrets manager | Workload identity |
| Gateway | Provider | TLS and allowlist |
| Gateway | Telemetry collector | Internal authenticated endpoint |
| Admin app | Admin API | TLS and session |

## 7. Monitoring

1. Monitor denied egress.
2. Monitor unexpected DNS destinations.
3. Alert on metadata endpoint access attempts.
4. Log network policy violations.

## 8. Related Documents

- `trust-boundaries.md`
- `ssrf-protection.md`
- `container-and-infrastructure-security.md`
