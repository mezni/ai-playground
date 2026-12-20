# Deployment Architecture

## 1. Purpose

This document defines the deployment architecture for the Agent Harness platform.

It describes the infrastructure required to deploy, operate, secure, and scale the platform across its lifecycle.

The deployment architecture must support:

- Secure enterprise deployment.
- Environment isolation.
- Reproducible infrastructure provisioning.
- Automated build and deployment pipelines.
- Horizontal scaling of execution workloads.
- High availability and disaster recovery.
- Centralized observability.
- Controlled configuration and secrets management.
- Cost-effective infrastructure utilization.

The architecture should support an initial containerized deployment and an evolutionary path toward distributed production infrastructure.

## 2. Deployment principles

The deployment strategy follows these principles:

1. **Infrastructure as Code:** Infrastructure must be version-controlled and reproducible.
2. **Environment isolation:** Development, testing, staging, and production must be logically separated.
3. **Immutable deployments:** Deploy versioned container images rather than modifying running containers manually.
4. **Least privilege:** Services receive only the permissions and network access they require.
5. **Independent scaling:** API, execution, integration, and evaluation workloads scale independently.
6. **Stateless application services:** Durable state is externalized to managed infrastructure.
7. **Secure by default:** Private networking, encrypted communication, and managed secrets are mandatory.
8. **Observable operations:** All environments must provide sufficient telemetry to diagnose failures.
9. **Automated delivery:** Production deployments must use controlled CI/CD pipelines.
10. **Progressive evolution:** Introduce infrastructure complexity only when operational requirements justify it.

## 3. Deployment environments

The platform should use four primary environments.

| Environment | Purpose | Data |
|---|---|---|
| Development | Local development and component testing | Synthetic data |
| Testing | Automated integration and system testing | Synthetic or sanitized data |
| Staging | Production-like validation and release testing | Controlled test data |
| Production | Enterprise workloads | Authorized business data |

### 3.1 Development

Characteristics:

- Local Docker Compose deployment.
- Local frontend and backend development servers.
- Development database.
- Mock or sandbox enterprise connectors.
- Non-production LLM credentials.
- Debug logging.
- Automated unit tests.

Developers must not use production credentials or unrestricted production data.

### 3.2 Testing

Characteristics:

- Automated CI deployment.
- Integration test infrastructure.
- Contract and security tests.
- Mocked or sandboxed external integrations.
- Isolated execution workers.
- Automated test data cleanup.

Testing should validate both expected and prohibited behavior.

### 3.3 Staging

Characteristics:

- Production-like deployment topology.
- Production-equivalent security controls.
- Separate database and credentials.
- Controlled enterprise integration access.
- Release candidate testing.
- Load and resilience testing.
- Agent and workflow evaluation.

Staging must not share production secrets or unrestricted production data.

### 3.4 Production

Characteristics:

- Private application infrastructure.
- Highly available critical dependencies.
- Centralized monitoring and alerting.
- Controlled access to administrative interfaces.
- Encrypted persistence.
- Managed secrets.
- Automated backup and recovery.
- Approved release pipelines.

Production deployment must be based on validated container images and approved configuration.

## 4. Logical deployment architecture

The platform uses a container-based deployment model.

```mermaid
flowchart TB
    USERS["Platform Users"]
    ADMIN["Platform Administrators"]

    subgraph EDGE["Edge and Access"]
        DNS["DNS"]
        WAF["WAF / Ingress"]
        LB["Load Balancer"]
    end

    subgraph APP["Application Network"]
        FE["Frontend Service"]
        API["Control Plane API"]
    end

    subgraph EXEC["Execution Network"]
        WORKERS["Agent Execution Workers"]
        INTWORKERS["Integration Workers"]
        EVALWORKERS["Evaluation Workers"]
    end

    subgraph DATA["Data Services Network"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        MQ[["Message Broker"]]
        OBJ[("Object Storage")]
    end

    subgraph SECURITY["Security Services"]
        IDP["Enterprise Identity Provider"]
        VAULT["Secrets Manager"]
        POLICY["Policy Services"]
    end

    subgraph OBS["Observability"]
        OTEL["OpenTelemetry Collector"]
        BACKEND["Telemetry Backends"]
        ALERT["Alerting Platform"]
    end

    subgraph EXTERNAL["External Services"]
        LLM["LLM Gateway / Providers"]
        ENTERPRISE["Enterprise Systems"]
    end

    USERS --> DNS
    ADMIN --> DNS
    DNS --> WAF
    WAF --> LB
    LB --> FE
    LB --> API

    FE --> API

    API --> DB
    API --> MQ
    API --> IDP
    API --> POLICY

    MQ --> WORKERS
    MQ --> INTWORKERS
    MQ --> EVALWORKERS

    WORKERS --> DB
    WORKERS --> REDIS
    WORKERS --> OBJ
    WORKERS --> LLM

    INTWORKERS --> VAULT
    INTWORKERS --> ENTERPRISE

    API --> OTEL
    WORKERS --> OTEL
    INTWORKERS --> OTEL
    EVALWORKERS --> OTEL

    OTEL --> BACKEND
    BACKEND --> ALERT
```

This diagram represents logical deployment zones. The final network and service topology depends on the selected cloud provider and enterprise infrastructure.

## 5. Deployment topology

### 5.1 Initial topology

The initial production deployment should use a modular container architecture.

Logical services:

- Frontend.
- Control Plane API.
- Agent execution worker.
- Integration worker.
- Evaluation worker when evaluation workloads are introduced.
- PostgreSQL.
- Redis.
- Message broker.
- Object storage.
- OpenTelemetry Collector.

The application services should be deployable as separate containers even when hosted on the same initial infrastructure platform.

A managed database, managed message broker, managed Redis, and managed object storage should be preferred when they meet enterprise requirements and are economically justified.

### 5.2 Distributed topology

As workload increases, the platform can evolve toward independently managed worker pools.

```mermaid
flowchart TB
    subgraph EDGE["Ingress"]
        LB["Load Balancer"]
    end

    subgraph CONTROL["Control Plane"]
        API1["API Replica 1"]
        API2["API Replica 2"]
        API3["API Replica N"]
    end

    subgraph QUEUE["Messaging"]
        BROKER[["Highly Available Message Broker"]]
    end

    subgraph WORKERPOOL["Execution Infrastructure"]
        AGENT1["Agent Worker"]
        AGENT2["Agent Worker"]
        AGENTN["Agent Worker N"]
    end

    subgraph INTEGRATION["Integration Infrastructure"]
        INT1["Integration Worker"]
        INT2["Integration Worker N"]
    end

    subgraph EVALUATION["Evaluation Infrastructure"]
        EVAL1["Evaluation Worker"]
        EVALN["Evaluation Worker N"]
    end

    subgraph PERSISTENCE["Persistence"]
        DB[("PostgreSQL HA")]
        REDIS[("Redis")]
        STORAGE[("Object Storage")]
    end

    LB --> API1
    LB --> API2
    LB --> API3

    API1 --> BROKER
    API2 --> BROKER
    API3 --> BROKER

    BROKER --> AGENT1
    BROKER --> AGENT2
    BROKER --> AGENTN

    BROKER --> INT1
    BROKER --> INT2

    BROKER --> EVAL1
    BROKER --> EVALN

    AGENT1 --> DB
    AGENT2 --> DB
    AGENTN --> DB

    AGENT1 --> REDIS
    AGENT1 --> STORAGE

    INT1 --> DB
    EVAL1 --> DB
```

This topology enables different worker pools to scale according to workload characteristics.

## 6. Infrastructure components

### 6.1 Compute infrastructure

Compute resources host:

- Frontend containers.
- API containers.
- Agent execution workers.
- Integration workers.
- Evaluation workers.
- Supporting platform services where self-hosted.

Compute requirements must account for:

- Concurrent executions.
- CPU and memory consumption.
- Workflow duration.
- Integration workload.
- Model request volume.
- Evaluation workload.
- Peak traffic.

Agent execution is often I/O-bound, but tools, retrieval, document processing, and evaluation can introduce significant CPU and memory requirements.

Resource requests and limits must be defined per workload type.

### 6.2 Database infrastructure

PostgreSQL is the primary relational persistence platform.

Production requirements:

- Private network access.
- Encryption in transit and at rest.
- Automated backups.
- Point-in-time recovery where supported.
- Connection pooling.
- Database monitoring.
- Controlled schema migrations.
- High availability appropriate to the service tier.

The database must not be publicly accessible.

### 6.3 Cache infrastructure

Redis supports transient operations.

Production requirements:

- Private network access.
- Authentication and encryption.
- Memory limits.
- Eviction policy.
- Monitoring.
- High availability where required.

Redis must not be treated as the authoritative store for workflow checkpoints or execution records.

### 6.4 Message broker infrastructure

The message broker supports asynchronous communication.

Production requirements:

- Durable queues where appropriate.
- Message acknowledgement.
- Retry policies.
- Dead-letter queues.
- Monitoring of queue depth and processing delay.
- Authentication and encryption.
- Controlled access by service identity.

The broker must support operational recovery without silently losing accepted execution commands.

### 6.5 Object storage

Object storage supports:

- Generated documents.
- Execution artifacts.
- Evaluation datasets.
- Attachments.
- Large tool results.
- Exported reports.

Production requirements:

- Encryption.
- Tenant-scoped access.
- Lifecycle management.
- Versioning where required.
- Backup and recovery strategy.
- Access logging.

Large artifacts should be referenced by metadata records rather than embedded in relational records.

## 7. Network architecture

The production environment should use network segmentation.

### 7.1 Logical network zones

| Zone | Components | Access |
|---|---|---|
| Edge | WAF, ingress, load balancer | Public or enterprise-approved entry |
| Application | Frontend and API | Restricted application traffic |
| Execution | Agent and workflow workers | Internal service access |
| Integration | Integration workers and gateways | Approved enterprise destinations |
| Data | Database, Redis, broker | Private service access |
| Management | Secrets, telemetry, administration | Restricted privileged access |

### 7.2 Network security rules

- Expose only approved ingress endpoints.
- Deny unrestricted inbound traffic by default.
- Restrict outbound worker traffic.
- Allow enterprise connectivity only through approved integration paths.
- Prevent general execution workers from obtaining unrestricted access to enterprise networks.
- Use TLS for service communication.
- Use network policies or equivalent firewall controls.
- Restrict administrative access to approved management networks.
- Log security-relevant network events.

The Integration Layer should have explicit egress policies for each connector.

## 8. Container security

All production services must follow container security standards.

Requirements:

- Use minimal, trusted base images.
- Pin dependencies and image versions.
- Run containers as non-root.
- Use read-only filesystems where practical.
- Drop unnecessary Linux capabilities.
- Avoid privileged containers.
- Scan images for vulnerabilities.
- Generate and retain software bills of materials (SBOMs).
- Sign and verify production images where supported.
- Do not include secrets in images.
- Apply resource limits.
- Restrict container-to-container communication.

Images must be built through controlled pipelines.

Production should deploy immutable image digests rather than relying only on mutable tags.

## 9. Identity and secrets management

### 9.1 Workload identity

Each platform service must have a distinct workload identity.

Examples:

- Control Plane API identity.
- Execution worker identity.
- Integration worker identity.
- Evaluation worker identity.
- Deployment pipeline identity.

Permissions must be scoped to required resources and operations.

### 9.2 Secrets management

Sensitive values must be retrieved from an approved secrets manager.

Examples:

- Database credentials.
- LLM provider credentials.
- Enterprise connector credentials.
- Signing keys.
- Encryption keys.

Secrets must not be:

- Committed to source control.
- Included in container images.
- Written to application logs.
- Exposed in agent instructions.
- Returned in tool responses.
- Stored in frontend configuration.

Credential rotation and revocation must be supported.

### 9.3 Administrative access

Privileged access must require:

- Strong authentication.
- Explicit role assignment.
- Least privilege.
- Audit logging.
- Time-limited elevation where supported.
- Separation between deployment and runtime permissions.

## 10. CI/CD and release architecture

The platform should use an automated CI/CD pipeline.

### 10.1 Continuous Integration

Recommended pipeline:

```mermaid
flowchart TD
    COMMIT["Developer Commit"]
    PR["Pull Request"]
    CHECK["Lint and Formatting"]
    UNIT["Unit Tests"]
    CONTRACT["Contract Tests"]
    SECURITY["Security Scanning"]
    BUILD["Build Container Images"]
    SIGN["Sign and Publish Images"]
    APPROVE["Release Approval"]
    DEPLOY["Deploy to Target Environment"]
    VERIFY["Smoke and Health Checks"]

    COMMIT --> PR
    PR --> CHECK
    CHECK --> UNIT
    UNIT --> CONTRACT
    CONTRACT --> SECURITY
    SECURITY --> BUILD
    BUILD --> SIGN
    SIGN --> APPROVE
    APPROVE --> DEPLOY
    DEPLOY --> VERIFY
```

### 10.2 Required checks

- Code formatting and linting.
- Type checking.
- Unit tests.
- Integration tests.
- Contract tests.
- API compatibility checks.
- Dependency vulnerability scanning.
- Container image scanning.
- Secret scanning.
- Infrastructure configuration scanning.
- Software composition analysis.
- License checks where required.

### 10.3 Deployment strategy

Recommended release approaches:

- Rolling deployments for stateless services.
- Blue-green deployments for selected services where rapid rollback is important.
- Canary deployments for higher-risk releases.
- Controlled database migrations using backward-compatible changes.

Application releases and agent-definition releases should be managed separately.

Agent and workflow versions must be immutable once published.

A release must not silently modify a running execution's agent definition, model configuration, or framework version.

### 10.4 Rollback

Rollback procedures must cover:

- Application container images.
- Configuration changes.
- Agent definition versions.
- Workflow definition versions.
- Policy versions.

Database changes require backward-compatible migration strategies. Rolling back an application image must not assume that a destructive database migration can automatically be reversed.

## 11. Scaling architecture

### 11.1 API scaling

Scale API instances based on:

- Request rate.
- CPU utilization.
- Memory utilization.
- Request latency.
- Connection saturation.

API services should be stateless and horizontally scalable.

### 11.2 Agent worker scaling

Scale agent workers based on:

- Queue depth.
- Queue processing delay.
- Active executions.
- CPU and memory consumption.
- Provider concurrency limits.
- Tenant execution quotas.

Different agent workload classes may require separate worker pools.

Examples:

- General-purpose agent workers.
- Code-processing workers.
- Data-processing workers.
- High-memory workers.

### 11.3 Integration worker scaling

Scale integration workers according to:

- Connector workload.
- External API rate limits.
- Queue depth.
- Integration latency.
- Connection pool usage.

Scaling must respect enterprise system rate limits.

### 11.4 Evaluation worker scaling

Evaluation workloads should use separate worker pools where they could affect production execution capacity.

Evaluation jobs must use sandboxed or mocked tools unless explicitly authorized to interact with controlled environments.

## 12. High availability

Production availability must be designed around service criticality.

Recommended measures:

- Multiple API replicas.
- Multiple execution worker replicas.
- Highly available database configuration.
- Durable message broker configuration.
- Appropriate object storage redundancy.
- Health checks and readiness probes.
- Automated service recovery.
- Load balancing.
- Monitoring and alerting.
- Tested recovery procedures.

Not every component requires identical availability targets.

The Control Plane, Execution Plane, data services, and external dependencies should have separately defined service-level objectives.

### 12.1 Health checks

Each application container should expose:

- Liveness endpoint.
- Readiness endpoint.
- Startup endpoint when necessary.

Health checks should distinguish between:

- Process availability.
- Ability to accept new work.
- Dependency availability.

A worker should not report readiness if it cannot safely process messages.

## 13. Disaster recovery and backup

### 13.1 Recovery objectives

Initial proposed targets:

| Metric | Initial target |
|---|---|
| Recovery Point Objective (RPO) | 15 minutes |
| Recovery Time Objective (RTO) | 4 hours |

These are preliminary targets and must be validated against business criticality, infrastructure cost, and enterprise requirements.

### 13.2 Backup requirements

Backup scope:

- PostgreSQL data.
- Workflow checkpoint data.
- Configuration and policy metadata.
- Critical object storage artifacts.
- Audit records.
- Infrastructure configuration.

Backups must be:

- Encrypted.
- Access-controlled.
- Retained according to policy.
- Monitored for success and failure.
- Tested through restoration exercises.

### 13.3 Recovery strategy

Recovery procedures should define:

1. Infrastructure restoration.
2. Database restoration.
3. Message broker recovery.
4. Object storage recovery.
5. Service deployment.
6. Credential and identity validation.
7. Workflow recovery or reconciliation.
8. Integration connectivity validation.
9. Observability restoration.
10. Business validation.

In-flight external operations require reconciliation because restoring internal state does not guarantee that an external system has rolled back its operation.

## 14. Monitoring and alerting

Production infrastructure must monitor:

### Infrastructure metrics

- CPU utilization.
- Memory utilization.
- Disk capacity.
- Network utilization.
- Container restarts.
- Database connections.
- Broker queue depth.
- Redis memory usage.

### Application metrics

- API latency and errors.
- Execution submission rate.
- Active executions.
- Workflow success and failure.
- Worker processing duration.
- Retry count.
- Integration failure rate.
- LLM provider availability.
- Token usage and execution cost.

### Security metrics

- Authentication failures.
- Authorization denials.
- Suspicious tool requests.
- Policy violations.
- Unexpected connector access.
- Secret access anomalies.
- Cross-tenant access attempts.

Alerts should be actionable, severity-classified, and associated with operational runbooks.

## 15. Infrastructure as Code

All infrastructure should be managed through version-controlled definitions.

The implementation technology remains open and may include Terraform or an enterprise-approved equivalent.

Infrastructure definitions should cover:

- Networks and subnets.
- Firewall and network policies.
- Compute services.
- Databases.
- Message brokers.
- Cache services.
- Object storage.
- Identity integration.
- Secrets infrastructure.
- Monitoring and alerting.
- Deployment configuration.

Infrastructure changes must pass automated validation and appropriate approval gates.

Production changes must not be made through undocumented manual configuration.

## 16. Environment configuration

Configuration must be separated from application code.

Recommended configuration categories:

- Application configuration.
- Environment-specific endpoints.
- Resource limits.
- Feature flags.
- Provider and model configuration.
- Integration configuration.
- Security policies.
- Observability configuration.

Secrets must be referenced through secure secret-management mechanisms.

Configuration should be validated at startup, and invalid security-critical configuration should prevent the affected service from becoming ready.

## 17. Deployment security validation

The following controls must be validated before production release.

| ID | Control | Expected outcome |
|---|---|---|
| DEP-001 | Container image scanning | No unaccepted critical vulnerabilities |
| DEP-002 | Secret scanning | No exposed credentials |
| DEP-003 | Network segmentation | Only approved network paths available |
| DEP-004 | Workload identity | Services use dedicated identities |
| DEP-005 | Database access | No public database exposure |
| DEP-006 | Container privilege | Containers run with restricted privileges |
| DEP-007 | TLS enforcement | Protected service communication |
| DEP-008 | Backup validation | Successful restoration test |
| DEP-009 | Deployment rollback | Tested rollback procedure |
| DEP-010 | Tenant isolation | Cross-tenant access denied |
| DEP-011 | Worker recovery | Failed workers do not lose durable execution state |
| DEP-012 | Observability | Critical services emit correlated telemetry |
| DEP-013 | Egress restrictions | Workers cannot access unapproved destinations |
| DEP-014 | Production approvals | Privileged releases require authorized approval |

## 18. Deployment evolution roadmap

### Phase 1 — Local development and baseline

- Docker Compose.
- Frontend and backend services.
- PostgreSQL.
- Redis.
- Message broker.
- Local object storage implementation or approved development equivalent.
- Local telemetry collection.
- Mock integrations.

### Phase 2 — Initial production deployment

- Managed or enterprise-approved container hosting.
- Separate API and worker deployments.
- Managed database and messaging where appropriate.
- Centralized secrets management.
- OIDC integration.
- Production telemetry.
- Automated CI/CD.
- Backup and recovery.

### Phase 3 — Distributed execution

- Independent execution worker pools.
- Independent integration worker pools.
- Autoscaling.
- High-availability infrastructure.
- Advanced queue management.
- Improved workload isolation.

### Phase 4 — Enterprise scale

- Multi-region recovery where required.
- Advanced tenant isolation.
- Capacity forecasting.
- Advanced FinOps.
- Automated resilience testing.
- Mature disaster recovery procedures.

## 19. Open deployment decisions

The following decisions require validation:

| Decision | Considerations |
|---|---|
| Cloud provider | Customer standards, compliance, existing infrastructure |
| Container platform | Managed containers versus Kubernetes |
| Database hosting | Managed PostgreSQL versus self-hosted |
| Message broker | RabbitMQ versus managed messaging |
| Redis hosting | Managed versus self-hosted |
| Object storage | S3-compatible versus enterprise-native |
| Secrets manager | Existing enterprise vault or cloud-native service |
| Telemetry backend | Existing enterprise observability platform |
| Infrastructure as Code | Terraform or approved equivalent |
| Disaster recovery | Single-region recovery versus multi-region |
| Network connectivity | Private endpoints, VPN, or enterprise network integration |

These decisions should be recorded as Architecture Decision Records once the target hosting environment is confirmed.

## 20. Related documents

- `docs/00-overview/architecture-overview.md`
- `docs/00-overview/architecture-principles.md`
- `docs/00-overview/non-functional-requirements.md`
- `docs/02-architecture/container-architecture.md`
- `docs/02-architecture/component-architecture.md`
- `docs/00-overview/risk-management.md`
- `docs/00-overview/architecture-decision-records.md`

## 21. Conclusion

The deployment architecture provides a secure and scalable foundation for operating the Agent Harness platform.

It supports an initial modular deployment while preserving the ability to introduce distributed workers, high availability, and enterprise-scale infrastructure as requirements evolve.

Infrastructure security, workload isolation, durable execution, observability, automated delivery, and disaster recovery must be treated as production requirements from the beginning.
