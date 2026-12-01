# Production Deployment Architecture

## 1. Purpose

Define the logical production architecture for the gateway.

## 2. Logical View

```mermaid
flowchart TB
    Clients[Customer applications and admin users] --> Edge[DNS / CDN / WAF / Load Balancer]
    Edge --> Gateway[Gateway API /v1]
    Edge --> AdminWeb[Admin Web]
    Edge --> AdminAPI[Admin API /admin/v1]

    Gateway --> Shared[PostgreSQL / Redis / Secrets / Outbox]
    AdminAPI --> Shared

    Gateway --> Collector[OpenTelemetry Collector]
    AdminAPI --> Collector
    Collector --> Obs[Prometheus / Grafana / Loki / Tempo]

    Gateway --> Provider[External LLM providers]
```

## 3. Deployment Units

| Unit | Responsibility |
|---|---|
| `gateway-api` | Inference, routing, streaming |
| `admin-api` | Administrative operations |
| `admin-web` | Admin frontend |
| `migration-job` | Controlled schema updates |
| `outbox-worker` | Event publication |
| `otel-collector` | Telemetry collection |

## 4. Shared Infrastructure

1. PostgreSQL for durable state.
2. Redis for cache, distributed limits, coordination.
3. Secrets manager for credentials.
4. Message broker or outbox publication target.
5. Object storage for exports and artifacts where needed.
6. Configuration distribution via Step 20 snapshots and notifications.

## 5. Network Entry

1. DNS routes public traffic.
2. CDN serves static Admin Web assets where appropriate.
3. WAF filters malicious traffic.
4. Load balancer terminates TLS and routes `/v1`, `/admin/v1`, and admin web paths.

## 6. Provider Egress

External provider calls leave the gateway through controlled outbound network access with:

1. TLS.
2. Destination validation.
3. Egress allowlisting.
4. Timeouts and response-size limits.

## 7. Deployment Boundaries

1. Gateway API scales with inference traffic.
2. Admin API scales with administrative workload.
3. Admin Web is static hosting or lightweight web serving.
4. Jobs execute once per release or with explicit coordination.

## 8. Provider Neutrality

The logical architecture is cloud-provider-neutral. Managed services are recommended initially, but application code must not depend on provider-specific SDKs except through infrastructure adapters.

## 9. Related Documents

- `README.md`
- `deployment-topology.md`
- `service-boundaries.md`
- `docs/08-admin-control-plane/admin-architecture.md`
