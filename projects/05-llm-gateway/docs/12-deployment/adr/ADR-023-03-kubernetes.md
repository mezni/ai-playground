# ADR-023-03: Kubernetes Orchestration

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-03` from the Step 23 deployment decision list.

## 3. Context

The gateway needs replicated deployments, rolling releases, health management, service discovery, and resource isolation.

## 4. Decision

Use Kubernetes for application orchestration:

1. Deploy Gateway API, Admin API, Admin Web, migration jobs, and outbox workers as distinct workloads.
2. Use Services for stable internal routing.
3. Use Ingress or Gateway API for external routing.
4. Use ConfigMaps for non-secret configuration.
5. Use secret-manager integration rather than committed Secret manifests with literal values.
6. Use resource requests and limits, PodDisruptionBudgets, NetworkPolicies, and dedicated ServiceAccounts.
7. Prefer managed PostgreSQL and Redis initially.

## 5. Consequences

### Positive

1. Mature rollout and health mechanisms.
2. Clear workload boundaries.
3. Portable deployment definitions.
4. Strong resource and network controls.

### Negative

1. Operational complexity.
2. Requires Kubernetes expertise.
3. Database and Redis still require separate lifecycle management.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Virtual machines with manual deployment | Weak automation and rollout control |
| Serverless containers | Long-lived streams and startup behavior need more control |
| Self-hosted Kubernetes | Higher operational burden |
| Docker Compose in production | Insufficient production orchestration |

## 7. Related Documents

- `docs/12-deployment/kubernetes-architecture.md`
- `docs/12-deployment/health-checks-and-probes.md`
- `docs/12-deployment/horizontal-scaling.md`
