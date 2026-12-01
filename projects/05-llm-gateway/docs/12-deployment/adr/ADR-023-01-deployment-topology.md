# ADR-023-01: Deployment Topology and Service Boundaries

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-01` from the Step 23 deployment decision list.

## 3. Context

The inference API, Admin API, Admin Web, background workers, and shared infrastructure have different scaling, security, and availability requirements. Combining them into one deployment makes isolation and release control difficult.

## 4. Decision

Deploy the system as separate units:

1. Gateway API for inference traffic.
2. Admin API for management operations.
3. Admin Web as independently hosted static assets.
4. Migration and outbox jobs as controlled background workloads.
5. Managed PostgreSQL, Redis, secrets, and observability backends where available.

Use multiple availability zones in production and keep critical data services outside the application process.

## 5. Consequences

### Positive

1. Independent scaling and deployment.
2. Smaller security blast radius.
3. Clear failure boundaries.
4. Administration traffic cannot consume inference capacity unexpectedly.

### Negative

1. More deployment resources to manage.
2. Network policies and service discovery required.
3. Operational ownership must be explicit.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Single combined application | Poor isolation and coupled releases |
| Embedded database | Unsafe for production |
| Self-hosted stateful infrastructure initially | Higher operational burden |
| Single availability zone | Insufficient failure-domain separation |

## 7. Related Documents

- `docs/12-deployment/deployment-topology.md`
- `docs/12-deployment/service-boundaries.md`
- `docs/12-deployment/production-deployment-architecture.md`
