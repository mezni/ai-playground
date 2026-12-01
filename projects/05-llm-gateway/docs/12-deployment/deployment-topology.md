# Deployment Topology

## 1. Purpose

Define topology and environment boundaries for local, development, staging, and production deployments.

## 2. Environments

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer workflow | Synthetic |
| Development | Shared integration | Synthetic or sanitized |
| Staging | Production-like validation | Controlled test data |
| Production | Customer workloads | Live customer data |

## 3. Topological Principles

1. Separate credentials between environments.
2. Separate infrastructure state between environments.
3. Use the same artifact promoted through environments.
4. Prefer managed PostgreSQL and Redis initially.
5. Do not expose data stores publicly.
6. Keep observability available but independent of inference.

## 4. Production Topology

```text
Edge
  -> Gateway API replicas
  -> Admin API replicas
  -> Admin Web hosting
  -> Managed PostgreSQL
  -> Managed Redis
  -> Secrets Manager
  -> Outbox publication target
  -> Telemetry Collector
  -> Observability backend
```

## 5. Failure Domains

1. Deploy multiple gateway replicas.
2. Spread replicas across availability zones where available.
3. Use managed database HA.
4. Use Redis replication where required.
5. Keep telemetry outside the inference critical path.

## 6. Local Topology

Docker Compose provides:

1. `gateway-api`
2. `admin-api`
3. `admin-web`
4. `postgres`
5. `redis`
6. `otel-collector`
7. `prometheus`
8. `grafana`

## 7. Progression

Start simple:

1. Compose for local work.
2. Staging with managed data services.
3. Kubernetes for orchestration and scaling.
4. Advanced delivery strategies after operational maturity.

## 8. Related Documents

- `production-deployment-architecture.md`
- `docker-compose-development.md`
- `kubernetes-architecture.md`
- `high-availability.md`
