# Platform Deployment, Infrastructure & Environment Topology

**Document ID:** DOC-66  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the infrastructure and deployment architecture for the Agent Harness.

The platform requires an infrastructure topology that supports:

- Secure multi-tenant execution.
- Independent scaling of platform services.
- Asynchronous agent and workflow processing.
- Controlled enterprise connectivity.
- High availability.
- Disaster recovery.
- Environment isolation.
- Observability and FinOps.
- Secure secrets and data management.
- Production-grade deployment and operations.

The objectives are to:

1. Define the production deployment topology.
2. Separate Control Plane and Execution Plane infrastructure.
3. Define network zones and trust boundaries.
4. Define compute and storage placement.
5. Support independently scalable worker pools.
6. Define environment isolation.
7. Establish high-availability patterns.
8. Integrate deployment with security and governance.
9. Define infrastructure automation standards.
10. Establish a phased infrastructure implementation strategy.

## 2. Deployment Principles

| Principle | Description |
|---|---|
| Infrastructure as Code | Infrastructure is provisioned through version-controlled code. |
| Environment isolation | Development, testing, staging, and production are separated. |
| Least privilege | Services receive only required infrastructure permissions. |
| Network segmentation | Components communicate through controlled network paths. |
| Independent scaling | API, workflow, agent, and integration workers scale independently. |
| Stateless services | Stateless API services can scale horizontally. |
| Durable execution | Workflow state and execution checkpoints are persisted externally. |
| Managed services where appropriate | Prefer managed infrastructure when it reduces operational burden without violating requirements. |
| Observable infrastructure | Infrastructure emits metrics, logs, traces, and security events. |
| Recoverability | Infrastructure supports backup, restore, and tested disaster recovery. |

## 3. Deployment Architecture Overview

The production deployment is organized into five infrastructure zones:

1. Edge and access zone.
2. Control Plane zone.
3. Execution Plane zone.
4. Data services zone.
5. Enterprise integration zone.

Observability and security services operate across these zones through controlled interfaces.

```mermaid id="m0z2hd"
flowchart TB
    USERS["Users and Administrators"]
    IDP["Enterprise Identity Provider"]

    subgraph EDGE["1. Edge and Access Zone"]
        WAF["WAF / DDoS Protection"]
        LB["Load Balancer"]
        APIGW["API Gateway / Ingress"]
    end

    subgraph CONTROL["2. Control Plane Zone"]
        API["FastAPI Services"]
        ADMIN["Administration Services"]
        CATALOG["Agent and Workflow Catalog"]
        CONFIG["Configuration and Release Services"]
        IAM["Authorization and Policy Services"]
    end

    subgraph EXEC["3. Execution Plane Zone"]
        BROKER["Message Broker"]
        WF["Workflow Workers"]
        AGENT["Agent Workers"]
        INTEGRATION["Integration Workers"]
        SANDBOX["Isolated Execution Sandboxes"]
        LLMGW["LLM Gateway"]
    end

    subgraph DATA["4. Data Services Zone"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        OBJECT[("Object Storage")]
        VECTOR[("Knowledge Index")]
        SECRETS["Secrets Manager"]
    end

    subgraph ENTERPRISE["5. Enterprise Integration Zone"]
        EGRESS["Controlled Egress Gateway"]
        CONNECTORS["Connector Adapters"]
        SYSTEMS["Enterprise Systems"]
        PROVIDERS["LLM Providers"]
    end

    subgraph OBS["Cross-Cutting Security and Observability"]
        COLLECTOR["OpenTelemetry Collector"]
        LOGS["Logs / Metrics / Traces"]
        AUDIT["Security Audit"]
        SIEM["SIEM / Security Operations"]
    end

    USERS --> WAF
    IDP --> IAM
    WAF --> LB
    LB --> APIGW

    APIGW --> API
    API --> ADMIN
    API --> CATALOG
    API --> CONFIG
    API --> IAM

    API --> BROKER
    BROKER --> WF
    WF --> AGENT
    AGENT --> SANDBOX
    AGENT --> LLMGW
    AGENT --> INTEGRATION

    API --> DB
    WF --> DB
    AGENT --> DB
    AGENT --> REDIS
    AGENT --> OBJECT
    AGENT --> VECTOR

    INTEGRATION --> EGRESS
    EGRESS --> CONNECTORS
    CONNECTORS --> SYSTEMS
    LLMGW --> PROVIDERS

    AGENT --> SECRETS
    INTEGRATION --> SECRETS

    API --> COLLECTOR
    WF --> COLLECTOR
    AGENT --> COLLECTOR
    INTEGRATION --> COLLECTOR
    COLLECTOR --> LOGS
    API --> AUDIT
    AUDIT --> SIEM
```

The diagram is logical. The actual deployment may use different network constructs depending on the selected cloud provider.

## 4. Deployment Components

### 4.1 Edge and Access Zone

Components:

- DNS.
- Web Application Firewall.
- DDoS protection.
- Load balancer.
- API ingress.
- TLS termination.

Responsibilities:

- Protect public endpoints.
- Terminate or forward encrypted traffic.
- Apply network-level rate limiting.
- Route requests to approved services.
- Reject malformed or suspicious traffic.

The administrative and user-facing APIs should use authenticated access.

Public exposure of internal workers, databases, message brokers, or secrets services is prohibited.

### 4.2 Control Plane Zone

Components:

- FastAPI API services.
- Administration services.
- Tenant management.
- IAM and authorization adapters.
- Agent and workflow catalogs.
- Configuration and release management.
- Policy administration.

Characteristics:

- Horizontally scalable API instances.
- No long-running agent execution inside request handlers.
- Restricted access to data services.
- Explicit authorization boundaries.
- Independent deployment where operationally justified.

### 4.3 Execution Plane Zone

Components:

- Workflow workers.
- Agent workers.
- Tool execution workers.
- Integration workers.
- Evaluation workers.
- Sandboxed code execution.
- LLM Gateway.

Execution workloads should be separated by resource profile and trust level.

For example, untrusted code execution must not share unrestricted credentials or filesystem access with ordinary API services.

### 4.4 Data Services Zone

Components:

- PostgreSQL.
- Redis.
- Object storage.
- Vector and search infrastructure.
- Secrets manager.

Characteristics:

- Private network access.
- Encryption at rest.
- Encryption in transit.
- Restricted service identities.
- Backup and recovery.
- Monitoring.
- Tenant-aware authorization.

### 4.5 Enterprise Integration Zone

Components:

- Connector workers.
- Integration gateway.
- Egress controls.
- MCP clients and servers.
- Enterprise API adapters.

Enterprise connectivity must use controlled network paths and the Integration Layer.

Agent workers must not establish arbitrary direct connections to enterprise systems.

## 5. Network Architecture

### 5.1 Network Segmentation

The infrastructure should use private network segmentation.

Suggested zones:

| Zone | Components | Connectivity |
|---|---|---|
| Public edge | WAF, load balancer | Internet-facing |
| Application | API and Control Plane | Private application network |
| Execution | Agent and workflow workers | Private execution network |
| Data | Databases, Redis, object storage | Restricted private access |
| Integration | Connector workers and egress gateway | Controlled external connectivity |
| Management | Deployment and operations tooling | Restricted administrative access |

### 5.2 Network Access Rules

| Source | Destination | Allowed |
|---|---|---|
| Internet | WAF / Load Balancer | HTTPS |
| Load Balancer | API | Approved application traffic |
| API | PostgreSQL | Required database protocol |
| API | Message Broker | Approved messaging protocol |
| Workflow Workers | PostgreSQL | Required workflow state operations |
| Agent Workers | LLM Gateway | Approved model requests |
| Agent Workers | Artifact Service | Governed artifact operations |
| Integration Workers | Enterprise Systems | Approved connector operations |
| Integration Workers | Secrets Manager | Authorized secret retrieval |
| Sandboxes | Enterprise Systems | Denied by default |
| Sandboxes | Internet | Denied by default |
| Data Services | Public Internet | Denied by default unless explicitly required |

Network policy must be enforced independently of application-level authorization.

### 5.3 Egress Control

All external connectivity should use controlled egress.

Controls:

- Domain and destination allowlists.
- DNS restrictions.
- Private endpoint support where available.
- Outbound traffic logging.
- SSRF protection.
- DNS rebinding protection.
- TLS verification.
- Restricted protocols.
- Rate limits.

Untrusted URLs supplied by agents or external content must not be fetched directly without validation.

## 6. Compute Architecture

### 6.1 API Services

Deployment characteristics:

- Stateless.
- Horizontally scalable.
- Health and readiness checks.
- Graceful shutdown.
- Resource limits.
- Rolling deployment.

API services handle short-lived requests and execution submission.

### 6.2 Workflow Workers

Responsibilities:

- Workflow orchestration.
- State transitions.
- Checkpoint coordination.
- Scheduling.
- Human approval coordination.
- Recovery.

Workflow workers should be independently scalable.

### 6.3 Agent Workers

Responsibilities:

- Agent runtime execution.
- Context assembly.
- Model invocation coordination.
- Tool request coordination.
- Structured output processing.

Workers should be separated into workload pools where necessary.

### 6.4 Integration Workers

Responsibilities:

- Enterprise connector execution.
- Credential retrieval.
- External API operations.
- Webhook processing.
- Retry and reconciliation.

Integration workers should have narrowly scoped network access.

### 6.5 Evaluation Workers

Responsibilities:

- Dataset evaluation.
- Regression testing.
- Security testing.
- Simulation.
- Candidate configuration validation.

Evaluation workers should use isolated environments and must not inherit production credentials by default.

### 6.6 Sandbox Workers

Responsibilities:

- Execute untrusted code.
- Process untrusted archives.
- Run controlled validation tasks.

Recommended controls:

- Ephemeral environments.
- Restricted filesystem.
- CPU and memory limits.
- Process limits.
- Default-deny network.
- No host credential access.
- Automatic cleanup.

Standard containers alone may not be sufficient for hostile workloads. Evaluate hardened runtimes or microVM isolation according to risk.

## 7. Kubernetes Deployment Model

Kubernetes is a recommended production orchestration option when operational scale and team capability justify it.

It is not a mandatory prerequisite for the first implementation.

### 7.1 Suggested Namespace Structure

```text
agent-harness/
├── edge
├── control-plane
├── execution-workflows
├── execution-agents
├── execution-integrations
├── execution-evaluation
├── execution-sandbox
├── data-services
├── observability
└── security-services
```

Namespace separation provides organizational boundaries, but is not sufficient isolation by itself.

Use network policies, service accounts, RBAC, admission policies, and workload security controls.

### 7.2 Workload Separation

Use separate deployments for:

- API services.
- Workflow workers.
- Agent workers.
- Integration workers.
- Evaluation workers.
- Sandbox workers.

Each deployment should have:

- CPU requests and limits.
- Memory requests and limits.
- Autoscaling configuration.
- Health probes.
- Service account.
- Network policies.
- Pod security settings.

### 7.3 Autoscaling

Scale workers using relevant workload signals:

- Queue depth.
- Queue age.
- Active executions.
- Worker utilization.
- Processing latency.
- Resource saturation.

CPU-based autoscaling alone may not reflect agent workload demand.

Scaling policies must also enforce tenant concurrency and platform cost limits.

## 8. Data Infrastructure Deployment

### 8.1 PostgreSQL

Responsibilities:

- Platform metadata.
- Tenant information.
- Agent and workflow catalogs.
- Execution state.
- Workflow checkpoints.
- Approval records.
- Configuration versions.
- Usage and cost metadata.

Production requirements:

- Private access.
- Encryption.
- High availability.
- Automated backups.
- Point-in-time recovery.
- Connection pooling.
- Monitoring.

### 8.2 Redis

Responsibilities:

- Cache.
- Temporary coordination.
- Short-lived state.
- Rate limiting.
- Distributed locks where appropriately designed.

Redis must not be the sole durable store for execution or approval state.

### 8.3 Object Storage

Responsibilities:

- Artifacts.
- Documents.
- Execution outputs.
- Evaluation datasets.
- Reports.
- Backups where applicable.

Requirements:

- Encryption.
- Tenant-aware authorization.
- Versioning where appropriate.
- Lifecycle policies.
- Retention controls.
- Integrity verification.

### 8.4 Knowledge Search Infrastructure

Initial recommendation:

- PostgreSQL full-text search.
- PostgreSQL vector extension.

A dedicated search service may be introduced later when retrieval volume, latency, or indexing requirements justify it.

### 8.5 Message Broker

The broker handles asynchronous execution dispatch and events.

Candidate choices:

- RabbitMQ.
- Managed cloud messaging service.

Kafka should be evaluated only if high-volume event streaming or replay requirements justify its operational complexity.

The broker is not the source of truth for workflow state.

## 9. Environment Topology

The platform should maintain separate environments.

| Environment | Purpose | Data | Access |
|---|---|---|---|
| Development | Feature development | Synthetic or approved test data | Developers |
| Testing | Automated testing | Synthetic test data | CI and test users |
| Staging | Production-like validation | Controlled test data | Authorized reviewers |
| Production | Business execution | Customer-authorized data | Restricted users |

### 9.1 Development

- Local development using Docker Compose.
- Local PostgreSQL and Redis.
- Local or development object storage.
- Mock integrations.
- Development LLM configuration.
- Synthetic test data.

### 9.2 Testing

- Automated CI environment.
- Disposable infrastructure where practical.
- Mocked or sandboxed external systems.
- Repeatable test datasets.
- Security and regression tests.

### 9.3 Staging

- Production-like topology.
- Separate credentials.
- Controlled external integrations.
- Release candidate configurations.
- End-to-end tests.
- Capacity and resilience validation.

### 9.4 Production

- High availability.
- Private data services.
- Restricted administration.
- Approved configuration releases.
- Backup and disaster recovery.
- Full security and observability controls.

## 10. Infrastructure as Code

All infrastructure should be provisioned and maintained through Infrastructure as Code.

Possible tools:

- Terraform or OpenTofu.
- Cloud-native infrastructure templates.
- Helm for Kubernetes application deployment.

The platform should select a primary infrastructure provisioning approach rather than maintaining competing definitions for the same resources.

### 10.1 IaC Repository Structure

```text
infrastructure/
├── modules/
│   ├── network/
│   ├── compute/
│   ├── kubernetes/
│   ├── database/
│   ├── cache/
│   ├── object-storage/
│   ├── messaging/
│   ├── secrets/
│   ├── observability/
│   └── security/
├── environments/
│   ├── development/
│   ├── testing/
│   ├── staging/
│   └── production/
└── policies/
    ├── security/
    ├── network/
    └── compliance/
```

### 10.2 IaC Governance

Requirements:

- Version control.
- Peer review.
- Automated validation.
- Security scanning.
- Policy checks.
- Plan review.
- Restricted production apply permissions.
- State protection.
- Drift detection.
- Change audit.

Never commit credentials, private keys, or secret values into infrastructure repositories.

## 11. CI/CD and Deployment Pipeline

The deployment pipeline should separate application delivery from configuration promotion.

```mermaid id="y1qz8f"
flowchart TD
    A["Developer Commit"] --> B["CI Validation"]
    B --> C["Unit and Integration Tests"]
    C --> D["Security and Dependency Scanning"]
    D --> E["Build Container Image"]
    E --> F["Generate SBOM"]
    F --> G["Sign Image"]
    G --> H["Publish Image"]
    H --> I["Deploy to Development"]
    I --> J["Deploy to Testing"]
    J --> K["Deploy to Staging"]
    K --> L["Release Approval"]
    L --> M["Deploy to Production"]
    M --> N["Health and Smoke Tests"]
    N --> O{"Healthy?"}
    O -->|Yes| P["Monitor"]
    O -->|No| Q["Rollback"]
```

The production pipeline should verify:

- Image provenance.
- Image signature.
- Vulnerability policy.
- Configuration compatibility.
- Database migration safety.
- Deployment authorization.
- Runtime health.

Configuration release promotion must follow the Configuration and Release Management Architecture.

## 12. Container Security

All production containers must follow hardened security practices.

Requirements:

- Minimal base images.
- Non-root execution.
- Read-only root filesystem where possible.
- Dropped Linux capabilities.
- Seccomp and AppArmor or equivalent controls.
- No privileged containers by default.
- Resource limits.
- Image scanning.
- Signed images.
- Controlled registries.
- Regular patching.

Secrets must be mounted or retrieved through approved mechanisms and must not be embedded in container images.

## 13. High Availability

High availability must be designed by component.

| Component | HA Strategy |
|---|---|
| API | Multiple instances across failure domains |
| Control Plane | Multiple instances with durable shared state |
| Workflow workers | Multiple instances with durable checkpoints |
| Agent workers | Horizontally scalable pools |
| Integration workers | Independent worker pools |
| PostgreSQL | Managed HA or controlled primary/replica architecture |
| Redis | HA deployment where required |
| Object storage | Provider durability and replication controls |
| Message broker | HA cluster or managed service |
| Observability | Redundant collection and storage |

High availability does not replace backups or disaster recovery.

## 14. Disaster Recovery

The production deployment must align with the Business Continuity and Disaster Recovery Architecture.

Recovery capabilities should include:

- PostgreSQL backups and point-in-time recovery.
- Object-storage versioning and replication where required.
- Broker recovery strategy.
- Workflow checkpoint recovery.
- Secrets recovery.
- Infrastructure recreation through IaC.
- DNS and routing failover.
- Recovery validation.

Proposed initial targets, subject to business approval:

| Capability | Proposed RPO | Proposed RTO |
|---|---:|---:|
| Core PostgreSQL state | 15 minutes | 4 hours |
| Workflow execution state | 15 minutes | 4 hours |
| Artifact storage | 1 hour | 4 hours |
| Operational telemetry | 1 hour | 8 hours |

These are planning assumptions, not contractual guarantees. Final targets must be validated against provider capabilities, backup schedules, and business impact analysis.

Recovery must not blindly replay non-idempotent enterprise operations.

## 15. Security and Compliance

Infrastructure controls must include:

### Identity

- Workload identities.
- Managed identities where available.
- Short-lived credentials.
- Restricted service accounts.
- Administrative access controls.

### Network

- Private subnets.
- Controlled ingress.
- Controlled egress.
- Network policies.
- Service-to-service authentication.
- TLS or mTLS where appropriate.

### Data

- Encryption at rest.
- Encryption in transit.
- Tenant isolation.
- Restricted backups.
- Data classification.
- Retention and deletion controls.

### Workload

- Hardened containers.
- Isolated execution.
- Resource quotas.
- Image verification.
- Runtime security monitoring.

### Governance

- Infrastructure change audit.
- Compliance evidence.
- Vulnerability management.
- Incident response integration.
- Continuous configuration assessment.

## 16. Observability Architecture

Infrastructure observability should integrate with OpenTelemetry.

Collect:

- Service metrics.
- Worker metrics.
- Queue metrics.
- Database metrics.
- Infrastructure metrics.
- Container metrics.
- Network metrics.
- Security events.
- Deployment events.

Use consistent correlation fields:

- Environment.
- Tenant where applicable.
- Service.
- Workload.
- Execution ID.
- Trace ID.
- Deployment version.

Avoid putting secrets or unrestricted customer content in telemetry.

## 17. FinOps and Infrastructure Cost Management

Infrastructure cost must be visible by environment and workload.

Track:

- Compute cost.
- Worker utilization.
- Database cost.
- Storage cost.
- Network transfer.
- Message broker cost.
- Observability cost.
- Sandbox cost.
- Idle capacity.

Optimization strategies:

- Scale workers based on demand.
- Separate workload pools.
- Use autoscaling.
- Apply storage lifecycle policies.
- Set tenant quotas.
- Monitor idle resources.
- Use appropriate compute profiles.
- Apply environment-specific capacity policies.

Do not optimize cost by removing required security or isolation controls.

## 18. Deployment Topology Evolution

The platform should evolve incrementally.

### Phase 1 — Local and Development Foundation

- Docker Compose.
- FastAPI API.
- React frontend.
- PostgreSQL.
- Redis.
- Local or compatible object storage.
- One worker process.
- Development LLM Gateway.
- Basic OpenTelemetry instrumentation.

### Phase 2 — Production-Like Environment

- Managed database.
- Managed object storage.
- Managed messaging or RabbitMQ.
- Separate API and worker deployments.
- Secrets manager.
- CI/CD.
- Infrastructure as Code.
- Centralized observability.

### Phase 3 — Production Scale

- Kubernetes or equivalent orchestration.
- Independent worker pools.
- Autoscaling.
- Private networking.
- High availability.
- Advanced network controls.
- Automated security policies.
- Disaster recovery.

### Phase 4 — Enterprise Scale

- Dedicated tenant deployment options.
- Regional deployment.
- Advanced sandbox isolation.
- Multi-region recovery.
- Advanced compliance controls.
- Capacity forecasting.

## 19. Testing Strategy

### Infrastructure Tests

- IaC validation.
- Network policy validation.
- Deployment health.
- Storage connectivity.
- Database connectivity.
- Secret retrieval.
- Broker connectivity.

### Security Tests

- Public exposure scanning.
- Container security scanning.
- Network segmentation testing.
- Unauthorized service access.
- Secret leakage testing.
- Sandbox escape testing.
- Workload identity validation.

### Resilience Tests

- Worker termination.
- Broker unavailability.
- Database failover.
- Object-storage interruption.
- LLM provider outage.
- Integration endpoint failure.
- Network partition.

### Disaster Recovery Tests

- Database restore.
- Object-storage recovery.
- Infrastructure recreation.
- Workflow recovery.
- Credential restoration.
- External operation reconciliation.

## 20. Functional and Infrastructure Requirements

| ID | Requirement | Priority |
|---|---|---|
| DEP-001 | Separate Control Plane and Execution Plane deployment responsibilities. | Must |
| DEP-002 | Maintain isolated deployment environments. | Must |
| DEP-003 | Use private network zones for internal services. | Must |
| DEP-004 | Protect public endpoints through edge security controls. | Must |
| DEP-005 | Deploy APIs as horizontally scalable services. | Must |
| DEP-006 | Deploy workflow and agent workers independently. | Must |
| DEP-007 | Deploy integration workers with restricted egress. | Must |
| DEP-008 | Isolate untrusted code execution. | Must |
| DEP-009 | Use Infrastructure as Code. | Must |
| DEP-010 | Support automated CI/CD. | Must |
| DEP-011 | Secure container images and runtime configuration. | Must |
| DEP-012 | Use managed data services where appropriate. | Should |
| DEP-013 | Support PostgreSQL backup and recovery. | Must |
| DEP-014 | Support durable object storage. | Must |
| DEP-015 | Support message broker availability and recovery. | Must |
| DEP-016 | Support independent worker scaling. | Must |
| DEP-017 | Implement infrastructure observability. | Must |
| DEP-018 | Support high availability for production services. | Must |
| DEP-019 | Support disaster recovery procedures. | Must |
| DEP-020 | Apply infrastructure security policies. | Must |
| DEP-021 | Support deployment rollback. | Must |
| DEP-022 | Track infrastructure cost. | Should |
| DEP-023 | Support environment-specific configuration. | Must |
| DEP-024 | Prevent unrestricted public access to internal services. | Must |
| DEP-025 | Support controlled enterprise network connectivity. | Must |

## 21. Definition of Done

The deployment architecture is ready when:

- Deployment zones are defined.
- Control Plane and Execution Plane are separated.
- Network boundaries are documented.
- Internal services are not publicly exposed.
- API and worker deployments are independent.
- Data services have security and recovery controls.
- Infrastructure is provisioned through IaC.
- CI/CD is established.
- Container security is enforced.
- Observability is available.
- Production capacity and scaling are validated.
- Disaster recovery is tested.
- Infrastructure costs are measurable.

## 22. Open Architecture Decisions

| Decision | Status |
|---|---|
| Cloud provider | To select |
| Primary deployment region | To select |
| Kubernetes vs managed container platform | To evaluate |
| PostgreSQL hosting | Managed service preferred where suitable |
| Redis hosting | To select |
| Message broker | RabbitMQ or managed service |
| Object storage | S3-compatible or cloud-native |
| IaC tooling | Terraform or OpenTofu |
| Container registry | To select |
| Secrets manager | Enterprise/cloud-native solution |
| Observability backend | To select |
| SIEM integration | To select |
| Regional DR strategy | To define |
| Dedicated tenant deployment | To validate |
| Production capacity baseline | To establish through load testing |

---

**Architecture decision:** The Agent Harness will use a segmented deployment topology with distinct Edge, Control Plane, Execution Plane, Data Services, and Enterprise Integration zones. Infrastructure will be managed through IaC and CI/CD, with independent scaling for APIs and worker pools, private access to data services, controlled external connectivity, and tested recovery capabilities. Kubernetes is a production deployment option, not a mandatory prerequisite for the initial development phase.
