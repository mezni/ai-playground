# Deployment, CI/CD, and Production Infrastructure

## 1. Purpose

This directory defines the production deployment architecture for `llm-gateway`.

The design covers:

1. Rust inference gateway deployment.
2. Admin Management API deployment.
3. Admin Web Application hosting.
4. Databases, caching, secrets, and outbox infrastructure.
5. Observability collection and backends.
6. CI/CD pipelines and artifact promotion.
7. Scaling, graceful shutdown, and rolling releases.
8. High availability, disaster recovery, and backups.
9. Infrastructure as Code and release management.

## 2. Deployment Objectives

1. Deploy without unnecessarily interrupting active inference requests.
2. Scale inference independently from administration.
3. Keep secrets outside images and source control.
4. Automate testing and secure releases.
5. Perform database migrations safely.
6. Support rolling deployment and rollback.
7. Recover from infrastructure failures.
8. Monitor deployment health and application performance.
9. Maintain predictable infrastructure and operational costs.

## 3. Documentation Map

| Document | Covers |
|---|---|
| `production-deployment-architecture.md` | Logical production view |
| `deployment-topology.md` | Environments and infrastructure topology |
| `service-boundaries.md` | Gateway API, Admin API, Admin Web, jobs |
| `technology-stack.md` | Proposed production technologies |
| `repository-and-deployment-structure.md` | Repository layout |
| `docker-architecture.md` | Multi-stage Rust and frontend images |
| `docker-compose-development.md` | Local development environment |
| `kubernetes-architecture.md` | Kubernetes resources and workloads |
| `health-checks-and-probes.md` | Liveness, readiness, startup |
| `ci-cd-architecture.md` | Release pipeline |
| `github-actions.md` | Example workflows |
| `artifact-versioning.md` | Build once, promote digest |
| `database-migration-strategy.md` | Expand and contract migrations |
| `environment-configuration.md` | Config categories and precedence |
| `deployment-strategies.md` | Rolling, blue-green, canary |
| `graceful-shutdown-and-stream-draining.md` | Safe termination of streams |
| `horizontal-scaling.md` | Stateless scaling and shared state |
| `capacity-planning.md` | Concurrency and benchmarking |
| `high-availability.md` | Failure domains and degraded modes |
| `disaster-recovery.md` | RPO, RTO, and recovery |
| `backup-and-restore.md` | Backup scope and restore testing |
| `infrastructure-as-code.md` | Terraform structure and state security |
| `production-security.md` | Production checklist |
| `release-management.md` | Release ownership and metadata |
| `deployment-observability.md` | Deployment signals and annotations |
| `deployment-testing.md` | Deployment and performance tests |
| `adr/` | ADR-023-01 through ADR-023-14 |

## 4. Relationship to Existing Documentation

| Area | Role |
|---|---|
| `docs/08-admin-control-plane/` | Control-plane API and application |
| `docs/09-configuration-management/` | Versioned runtime configuration |
| `docs/10-observability/` | Telemetry architecture |
| `docs/11-security/` | Security architecture |
| `docs/12-deployment/` | Authoritative deployment architecture |
| `docs/13-reliability/` | Failure behavior and resilience architecture |
| `docs/14-performance/` | Performance and capacity architecture |
| `docs/15-testing/` | Testing architecture and quality gates |
| `docs/16-infrastructure/` | Runtime infrastructure concerns |
| `docs/18-operations/` | Operational runbooks |

## 5. ADR Index

| ADR | Decision | Status |
|---|---|---|
| [`ADR-023-01`](adr/ADR-023-01-deployment-topology.md) | Deployment topology and service boundaries | Proposed |
| [`ADR-023-02`](adr/ADR-023-02-docker-builds.md) | Docker multi-stage build strategy | Proposed |
| [`ADR-023-03`](adr/ADR-023-03-kubernetes.md) | Kubernetes orchestration | Proposed |
| [`ADR-023-04`](adr/ADR-023-04-cicd.md) | CI/CD pipeline architecture | Proposed |
| [`ADR-023-05`](adr/ADR-023-05-image-versioning.md) | Container image versioning | Proposed |
| [`ADR-023-06`](adr/ADR-023-06-database-migrations.md) | Database migration strategy | Proposed |
| [`ADR-023-07`](adr/ADR-023-07-environment-configuration.md) | Environment and secret configuration | Proposed |
| [`ADR-023-08`](adr/ADR-023-08-deployment-strategies.md) | Rolling, blue-green, and canary deployment | Proposed |
| [`ADR-023-09`](adr/ADR-023-09-graceful-shutdown.md) | Graceful shutdown and stream draining | Proposed |
| [`ADR-023-10`](adr/ADR-023-10-autoscaling.md) | Horizontal scaling and autoscaling | Proposed |
| [`ADR-023-11`](adr/ADR-023-11-high-availability.md) | High availability and disaster recovery | Proposed |
| [`ADR-023-12`](adr/ADR-023-12-backup-and-restore.md) | Backup and restore | Proposed |
| [`ADR-023-13`](adr/ADR-023-13-terraform.md) | Infrastructure as Code | Proposed |
| [`ADR-023-14`](adr/ADR-023-14-release-management.md) | Production release management | Proposed |

## 6. Implementation Stages

| Stage | Task | Deliverable |
|---:|---|---|
| 1 | Prepare Rust workspace | Release-ready binaries |
| 2 | Create Dockerfiles | Gateway and Admin API images |
| 3 | Containerize Admin Web | Frontend image |
| 4 | Configure Docker Compose | Local environment |
| 5 | Health and readiness | Operational probes |
| 6 | Graceful shutdown | Safe request draining |
| 7 | GitHub Actions CI | Automated checks |
| 8 | Image publishing | Immutable artifacts |
| 9 | Staging environment | Production-like validation |
| 10 | Migration jobs | Controlled schema deployment |
| 11 | Terraform modules | Reproducible infrastructure |
| 12 | Kubernetes workloads | Scalable deployment |
| 13 | Load balancing and autoscaling | Traffic management |
| 14 | Rolling deployment | Controlled releases |
| 15 | Monitoring and alerting | Deployment visibility |
| 16 | Backup and recovery | Disaster recovery |
| 17 | Load and failure testing | Readiness evidence |

## 7. Acceptance Criteria

- [x] Gateway API and Admin API are separate deployment units.
- [x] Admin Web can be deployed independently.
- [x] Docker images use multi-stage builds.
- [x] Containers run as non-root.
- [x] Local development uses Docker Compose.
- [x] Production config and secrets are separated.
- [x] Kubernetes probes are defined.
- [x] CI runs formatting, linting, tests, and security checks.
- [x] Images are immutable and versioned.
- [x] Migrations are controlled.
- [x] Expand-and-contract migration strategy is documented.
- [x] Rolling deployment supports stream draining.
- [x] Rollback procedures are documented.
- [x] Scaling considers concurrency and streams.
- [x] High availability and failure behavior are documented.
- [x] Backup restoration is tested.
- [ ] RPO and RTO targets are illustrated but require business validation.
- [x] Terraform manages infrastructure.
- [x] Deployment events appear in monitoring.
- [x] Production releases use an approval process.
- [x] Fourteen deployment ADRs are recorded.

## 8. Related Documents

- `docs/08-admin-control-plane/README.md`
- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/13-reliability/README.md`
- `docs/13-reliability/reliability-architecture.md`
- `docs/14-performance/README.md`
- `docs/14-performance/capacity-planning.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
