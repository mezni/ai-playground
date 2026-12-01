# Configuration Recovery

## 1. Purpose

Define runtime behavior when configuration publication, persistence, secret resolution, or distribution fails. This extends the Step 20 immutable snapshot design: instances apply complete versions only, never partially updated fields.

Recovery must preserve authentication, authorization, budget enforcement, tenant isolation, and data-residency policy.

## 2. Authority and Recovery Surface

| Concern | Authority | Runtime copy | Recovery source |
|---|---|---|---|
| Configuration domain state | PostgreSQL | None | Control-plane read model |
| Published snapshot | Immutable version store | Applied snapshot in memory | Latest valid published version |
| Distribution event | Redis Pub/Sub or outbox | Reconciliation trigger | Snapshot fetch |
| Credential material | Secrets manager | Resolved reference and version | Secret reference resolution |
| Instance sync status | Instance health state | Local status | Status endpoint and metrics |

A notification is a hint, not authoritative state. The snapshot is authoritative for runtime behavior.

## 3. Instance State

Each instance maintains explicit recovery state:

| Field | Meaning |
|---|---|
| `active_version` | Version currently serving requests |
| `active_checksum` | Checksum of the applied snapshot |
| `target_version` | Latest known published version |
| `last_verified_at` | Time the applied snapshot was last verified |
| `sync_status` | `synchronized`, `pending`, `stale`, `failed`, or `removed` |
| `last_reconcile_at` | Time of the last successful reconciliation |
| `degraded_classes` | Configuration classes past freshness limits |

Do not use a raw configuration identifier or tenant identifier as a Prometheus label. Expose it only in authorized admin responses and logs.

## 4. Invariants

| Invariant | Required behavior |
|---|---|
| Complete snapshots only | Build and validate the entire runtime model before swap |
| No invalid replacement | Any validation, secret, or build failure keeps the active snapshot |
| Monotonic versions | Reject older versions; ignore duplicate notifications of the active version |
| Atomic application | Requests observe either the old snapshot or the new snapshot |
| Observable active version | Readiness, status, and metrics report the applied version |
| Bounded staleness | Security-critical state expires at the maximum snapshot age |
| Fail-closed security | Stale state never relaxes access, quotas, residency, or tenant isolation |

## 5. Application Flow

```mermaid
flowchart TD
    Trigger[Notification or poll] --> Fetch[Fetch complete snapshot]
    Fetch --> Verify[Verify schema scope and checksum]
    Verify --> Secrets[Resolve credential references]
    Secrets --> Build[Build runtime objects]
    Build --> Swap[Atomic snapshot swap]
    Swap --> Report[Report applied version]
    Verify -- Reject --> Keep[Keep active snapshot]
    Secrets -- Unavailable --> Keep
    Build -- Invalid --> Keep
    Keep --> Reconcile[Reconcile later]
```

```rust
pub struct AppliedConfig {
    pub version: u64,
    pub checksum: [u8; 32],
    pub runtime: RuntimeConfig,
}

async fn apply_candidate(store: &ConfigStore, secrets: &SecretStore) -> Result<(), ConfigError> {
    let candidate = store.latest_verified_snapshot().await?;
    let runtime = RuntimeConfig::build(&candidate, secrets).await?;
    let applied = AppliedConfig {
        version: candidate.version,
        checksum: candidate.checksum,
        runtime,
    };

    if applied.version <= ACTIVE.load().version {
        return Ok(());
    }

    ACTIVE.store(Arc::new(applied));
    Ok(())
}
```

A request obtains the active snapshot once and uses that same snapshot for its lifetime.

## 6. Reconciliation

| Trigger | Action |
|---|---|
| New-version notification | Fetch target snapshot once, with jitter |
| Missed notification | Periodic poll closes the gap |
| Checksum or schema rejection | Mark `failed`, keep active snapshot, retry with backoff |
| Secret resolution failure | Keep active snapshot; retry when secret availability returns |
| Older version observed | Ignore and report a stale notification |
| Version equal to active | Ignore duplicate notification |
| Required instance missing target | Keep publication `pending`; do not report full synchronization |

Reconciliation never bypasses validation, secret resolution, or deployment policy. Removed instances are excluded by deployment policy, not by silent timeout.

## 7. Startup Behavior

| Startup condition | Action |
|---|---|
| Latest valid snapshot available | Validate, initialize dependencies, apply, then become ready |
| Latest snapshot invalid or checksum mismatch | Reject it; try a verified local snapshot within freshness policy |
| Persistence unavailable | Use verified local snapshot only for non-security-critical classes within maximum age |
| No valid snapshot | Fail readiness and accept no inference traffic |
| Secret unavailable | Fail readiness if required credentials cannot be resolved within policy |
| Partial or empty runtime model | Fail readiness |

Startup must report `active_version`, `active_checksum`, snapshot age, and degraded classes. Never start with an empty or incomplete configuration.

## 8. Maximum Snapshot Age

Initial freshness limits are illustrative and require operational review.

| Configuration class | Maximum age | On expiry |
|---|---:|---|
| Security-critical revocation, tenant disable, residency policy | 5 min | Fail closed for affected operations |
| Budget and quota policy | 15 min | Continue only within bounded local caps |
| Routing and provider enablement | 15 min | Keep serving active routes; reject new risky routes |
| Capability and model metadata | 24 h | Serve cached metadata and report degraded |

The age is measured from the last successful verification of the applied snapshot, not from process start. A stale snapshot is visible through `gateway_config_snapshot_age_seconds` and instance status.

## 9. Stale Configuration Security Limits

1. Stale configuration cannot grant access that a newer revision revoked.
2. Stale configuration cannot relax quotas, budgets, or tenant limits.
3. Stale configuration cannot change data residency or route data to a denied region.
4. Stale configuration cannot re-enable a disabled tenant, provider, or model.
5. Credential references must carry versions; expired cache entries fail closed.
6. Security-critical classes never fall back to a snapshot past their maximum age.
7. Degraded operation remains subject to `docs/11-security/README.md`.

When the authoritative source is unavailable and the security-critical snapshot is expired, reject the affected operation rather than guessing.

## 10. Observability

| Metric | Type | Bounded labels |
|---|---|---|
| `gateway_config_target_version` | Gauge | `scope_class`, `region` |
| `gateway_config_applied_version` | Gauge | `scope_class`, `region` |
| `gateway_config_snapshot_age_seconds` | Gauge | `scope_class`, `region` |
| `gateway_config_snapshot_applied_total` | Counter | `scope_class`, `outcome` |
| `gateway_config_reconciliations_total` | Counter | `scope_class`, `outcome` |
| `gateway_config_snapshot_rejections_total` | Counter | `scope_class`, `failure_category` |
| `gateway_config_stale_instances` | Gauge | `scope_class`, `region` |

`failure_category` is a bounded enum such as `checksum`, `schema`, `scope`, `secret`, or `build`. Never place configuration identifiers, tenant identifiers, credentials, prompts, or completions in labels.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Canonical serialization and checksum stability |
| Unit | Older version rejected and duplicate version ignored |
| Integration | Invalid snapshot preserves active version |
| Integration | Secret resolution failure preserves active version |
| Startup | No valid snapshot fails readiness |
| Reliability | Missed notification reconciles from authoritative state |
| Reliability | Publication or persistence outage respects maximum age |
| Security | Expired security-critical snapshot fails closed |
| Security | No secret values appear in status, logs, or metrics |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-03 | Immutable configuration snapshots | Proposed |
| ADR-020-06 | `ArcSwap` runtime configuration | Proposed |
| ADR-020-07 | Eventual consistency across instances | Proposed |
| ADR-020-09 | Rollback by publishing a new version | Proposed |

## 13. Related Documents

- `docs/09-configuration-management/configuration-snapshots.md`
- `docs/09-configuration-management/failure-recovery.md`
- `docs/09-configuration-management/configuration-consistency.md`
- `docs/10-observability/metrics-strategy.md`
- `docs/11-security/README.md`
- `docs/12-deployment/health-checks-and-probes.md`
- `docs/16-infrastructure/database-migrations-and-testing.md`
- `docs/18-operations/runbook.md`
