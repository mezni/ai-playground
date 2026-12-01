# Technology Stack

## 1. Purpose

Define proposed production defaults while avoiding cloud-provider coupling.

## 2. Proposed Stack

| Layer | Technology | Purpose |
|---|---|---|
| Backend | Rust | Gateway and Admin API |
| HTTP framework | Axum | Routing and middleware |
| Async runtime | Tokio | Concurrency and async I/O |
| Frontend | React + TypeScript | Admin application |
| Frontend build | Vite | Build tooling |
| Database | PostgreSQL | Durable application data |
| Cache | Redis | Cache, rate limits, coordination |
| Messaging | Transactional Outbox + broker | Reliable events |
| Containerization | Docker | Reproducible images |
| Orchestration | Kubernetes | Scheduling and scaling |
| IaC | Terraform | Infrastructure provisioning |
| CI/CD | GitHub Actions | Build, test, release, deploy |
| Metrics | Prometheus | Metrics collection |
| Dashboards | Grafana | Visualization |
| Logs | Loki | Centralized logs |
| Traces | Tempo | Distributed tracing |
| Secrets | Cloud KMS/secret manager or Vault | Credential protection |

## 3. Selection Criteria

1. Operational maturity.
2. Provider neutrality.
3. Rust ecosystem compatibility.
4. Support for streaming workloads.
5. Managed-service availability.
6. Cost predictability.
7. Security controls.

## 4. Non-Mandatory Defaults

These are recommendations, not hard dependencies. Start with the simplest stack that satisfies workload requirements.

## 5. Avoided Coupling

1. Application code does not depend on cloud SDKs for business behavior.
2. Configuration does not contain provider-specific secret formats.
3. Telemetry uses OpenTelemetry.
4. Infrastructure adapters isolate deployment-specific details.

## 6. Related Documents

- `deployment-topology.md`
- `infrastructure-as-code.md`
- `docs/06-architecture/dependency-inversion-and-ports.md`
