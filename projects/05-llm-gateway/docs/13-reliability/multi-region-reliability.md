# Multi-Region Reliability

## 1. Purpose

Define the progression from single-region high availability to active-active service, and the consistency controls required at each stage.

Topology never bypasses authentication, authorization, budget enforcement, tenant isolation, or data-residency policy. Illustrative RPO and RTO targets follow `docs/12-deployment/disaster-recovery.md`.

## 2. Progression

| Stage | Traffic | Data posture | Failure response | Illustrative RPO / RTO | Adopt when |
|---|---|---|---|---|---|
| 1. Single region, multi-zone | All traffic in one region across zones | Managed database HA within region; replicated cache | Survive zone loss; region loss is an outage | Near-zero / minutes | Default starting point |
| 2. Active-passive | One serving region; one warm standby | Async replication and periodic config replication | Promote a fenced secondary; shift traffic after verification | Minutes / tens of minutes | Regional outage risk justifies standby cost |
| 3. Active-active | Multiple serving regions | Partitioned or quorum-replicated authoritative state; reconciled usage and quotas | Remove failed region from traffic; remaining regions absorb load | Near-zero for served partitions / minutes | Strong demand, residency, and operational maturity |

Do not advance stages without evidence from failover drills, reconciliation tests, and quota/residency validation.

```mermaid
flowchart LR
    S1[Single region multi zone] --> S2[Active passive]
    S2 --> S3[Active active]
```

## 3. Single-Region Multi-Zone

1. Run gateway replicas across availability zones with topology spread and disruption budgets.
2. Use managed PostgreSQL HA with automatic failover inside the region.
3. Use Redis replication or persistence according to degraded-mode policy.
4. Keep provider egress available from each zone that can serve traffic.
5. Verify that remaining zones have capacity for zone-loss traffic.

A zone failure must not change authorization, quota, or residency outcomes. Region failure remains a declared outage and is handled through backup restore or a later active-passive stage.

## 4. Active-Passive

1. Replicate configuration, tenant metadata, API key metadata, and secrets references to the standby region.
2. Replicate durable state asynchronously and monitor replication lag continuously.
3. Keep only one authoritative writer for control-plane state.
4. Detect regional failure through independent health signals.
5. Require control-plane quorum before promotion.
6. Fence the old primary before accepting writes in the secondary.
7. Verify active configuration and secret references before shifting traffic.
8. Shift traffic with a bounded DNS or global traffic manager TTL.
9. Reconcile usage and quota state after promotion.

```mermaid
flowchart TD
    Detect[Regional failure detected] --> Quorum{Control-plane quorum available?}
    Quorum -- No --> Hold[Hold traffic and fail closed]
    Quorum -- Yes --> Fence[Fence old primary]
    Fence --> Promote[Promote secondary]
    Promote --> Config[Verify config and secrets]
    Config --> Shift[Shift traffic]
    Shift --> Reconcile[Reconcile usage and quotas]
```

Never serve writes from both regions during promotion. Publication success alone does not make a region ready.

## 5. Active-Active

1. Define an authoritative partition or quorum model for each mutable dataset.
2. Assign tenant-region ownership explicitly; do not rely on client-selected routing.
3. Coordinate global quotas through allocated shares or a quorum-backed counter.
4. Store idempotency records where all eligible regions can observe them within the deduplication window.
5. Replicate configuration snapshots with per-region target and applied versions.
6. Keep secrets region-scoped and version-pinned.
7. Fence failed regions from authoritative writes immediately.

Active-active increases correctness requirements. Prefer active-passive until the controls below are demonstrated in tests and drills.

## 6. Database Lag

| Concern | Required control | Failure behavior |
|---|---|---|
| Admin read-after-write | Route authoritative reads to the primary or wait for a version marker | Reject or wait rather than serve stale admin state |
| Tenant and API key metadata | Cache only within revocation TTL | Fail closed when TTL expires |
| Configuration target version | Compare target and applied versions per region | Mark region `stale` or `pending` |
| Usage and outbox events | Carry region, epoch, and sequence metadata | Deduplicate and reconcile on replay |
| Promotion RPO | Alert when lag exceeds the lag budget | Block promotion or declare expected data loss |

Lag is an operational SLI, not a hidden implementation detail. See `docs/09-configuration-management/configuration-consistency.md`.

## 7. API Key and Tenant Consistency

1. Treat revocation as security-critical with a short maximum propagation age.
2. Carry a revocation epoch in cached authentication state.
3. Expire local credential and tenant caches at the revocation TTL.
4. If the authoritative source is unavailable past the TTL, fail closed for affected operations.
5. Keep tenant-to-region mapping authoritative and auditable.
6. Never use raw tenant identifiers, API keys, or credential values as metric labels.

## 8. Usage Reconciliation

1. Emit usage through the transactional outbox in the serving region.
2. Include a globally unique idempotency key, region, epoch, and sequence marker.
3. Reconcile into a central billing store with deduplication.
4. Track reconciliation lag against the usage completeness SLO.
5. Preserve usage records across failover; do not rebuild them from guesses.
6. Keep per-tenant cost reporting in authorized analytical storage, not Prometheus labels.

See `docs/18-operations/llm-usage-and-cost-monitoring.md`.

## 9. Global Quotas

| Approach | Behavior | Trade-off | Initial use |
|---|---|---|---|
| Allocated regional shares | Each region receives a bounded quota slice from a central allocator | Overshoot is bounded; rebalancing is required | Recommended initial active-active approach |
| Quorum-backed central counter | Each grant is coordinated with a shared authoritative store | Stronger global limit; higher latency and dependency | Use for hard quotas where correctness outweighs latency |
| Conservative local caps | Regions serve only from static local limits | Simple and safe; lower utilization | Fallback when coordination is unavailable |

On allocator or counter failure, hard quotas fail closed. Soft quotas may continue under a bounded grace policy and reconcile later.

## 10. Idempotency

1. Scope keys to tenant, operation, and logical request identity.
2. Store deduplication records durably in a store reachable from every eligible region.
3. Set the retention window beyond the maximum failover and reconciliation window.
4. Suppress duplicates after regional failover.
5. Do not use prompts, completions, or raw provider identifiers as key material.
6. Use `docs/13-reliability/fault-injection-testing.md` to verify duplicate behavior.

A distributed lock is not an idempotency mechanism; both are required where side effects can repeat.

## 11. Data Residency

1. Pin tenant data to an allowed region from authoritative metadata.
2. Validate provider and model eligibility against the tenant residency policy before routing.
3. Keep usage, audit, logs, and traces inside the permitted boundary.
4. Reject routing when residency metadata is stale beyond its policy limit.
5. Configuration convergence must never override residency policy.
6. Secret rotation must preserve region scope and version pinning.

When the safe region is unavailable, reject the affected request rather than moving data to an unauthorized region. See `docs/11-security/README.md`.

## 12. Configuration and Secret Convergence

| Area | Required control |
|---|---|
| Snapshots | Versioned, checksummed, immutable; per-region target and applied versions |
| Rollout | Staged waves with observable drift |
| Freshness | Maximum snapshot age enforced per configuration class |
| Emergency change | Global revocation path with fail-closed expiration |
| Secrets | Region-scoped references, version pinning, auditable rotation |
| Outage | Use verified local snapshot only within class-specific freshness limits |

A region that cannot verify security-critical configuration must stop affected operations even if other regions remain healthy.

## 13. Split-Brain Prevention

1. Authoritative control-plane writes require quorum or a single fenced leader.
2. Region promotion acquires a lease and a monotonic fencing token.
3. The old leader is fenced before the new leader accepts writes.
4. Data stores reject operations from stale fencing tokens.
5. Traffic shifts only after promotion, configuration verification, and secret verification.
6. Revocation and tenant-disable events from a fenced region are ignored.
7. Fence rejections are observable through bounded metrics.

Clock agreement helps diagnosis but is not authority. Leases, quorum, and fencing decide ownership.

## 14. Observability

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_db_replica_lag_seconds` | Gauge | `region`, `replica_role` |
| `gateway_region_failover_total` | Counter | `from_region`, `to_region`, `outcome` |
| `gateway_config_region_drift_versions` | Gauge | `scope_class`, `region` |
| `gateway_usage_reconciliation_lag_seconds` | Gauge | `region`, `workflow` |
| `gateway_global_quota_adjustments_total` | Counter | `policy`, `outcome` |
| `gateway_residency_denials_total` | Counter | `policy`, `region`, `outcome` |
| `gateway_fence_rejections_total` | Counter | `lease_kind`, `region`, `outcome` |

Labels are bounded enums and region names. Never add request identifiers, raw tenant identifiers, credentials, prompts, completions, or raw provider error bodies.

## 15. Testing

| Level | Requirement |
|---|---|
| Integration | Lag-aware config and tenant metadata reads |
| Integration | Usage deduplication across simulated failover |
| Reliability | Zone loss with capacity verification |
| Reliability | Active-passive promotion with fenced old primary |
| Reliability | Split-brain promotion attempt is rejected |
| Security | Revocation propagates or fails closed |
| Security | Residency deny path cannot be overridden by config drift |
| Load | Global quota overshoot remains within allocated share |
| Operational | Region failover runbook rehearsed with measured RPO and RTO |

## 16. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-024-11 | Distributed coordination | Proposed |
| ADR-024-12 | Multi-region | Proposed |
| ADR-020-07 | Eventual config consistency | Proposed |

## 17. Related Documents

- `docs/09-configuration-management/README.md`
- `docs/10-observability/README.md`
- `docs/11-security/README.md`
- `docs/12-deployment/disaster-recovery.md`
- `docs/12-deployment/high-availability.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
- `configuration-recovery.md`
- `distributed-coordination.md`
- `reliability-sli-slo.md`
