# Configuration Snapshots

## 1. Purpose

Define the complete, immutable runtime configuration representation applied by gateway instances.

## 2. Definition

A `ConfigurationSnapshot` represents the complete effective configuration needed by an inference instance for one scope and version.

It is a runtime representation, not a direct serialization of database tables.

## 3. Example

```yaml
configuration:
  scope: production
  version: 4

providers:
  - id: openai
    enabled: true
    timeout_ms: 30000
  - id: anthropic
    enabled: true
    timeout_ms: 30000

models:
  - id: model-a
    provider_id: openai
    enabled: true
  - id: model-b
    provider_id: anthropic
    enabled: true

aliases:
  - name: fast-chat
    target: model-a

routing:
  strategy: priority
  fallback_enabled: true
```

The actual schema is derived from existing domain models and runtime requirements.

## 4. Snapshot Fields

| Section | Contents |
|---|---|
| `configuration` | Scope, schema version, configuration id, version |
| `providers` | Enabled state, timeout, endpoint configuration, credential reference |
| `models` | Provider mapping, enabled state, capability metadata |
| `aliases` | Public names and targets |
| `routing` | Strategies, candidates, priorities, conditions, fallback |
| `limits` | Rate limits, quotas, budgets, enforcement policy |
| `tenant` | Scope and inheritance metadata |

## 5. Immutability

1. A snapshot is fully constructed before publication.
2. A published snapshot is never mutated.
3. A checksum is computed over canonical serialization.
4. Instances validate the checksum before application.
5. Corrections create a new snapshot and version.

## 6. Secret Safety

Snapshots contain credential references only.

| Allowed | Not allowed |
|---|---|
| `secret_reference` | Secret value |
| `secret_version` | Authorization header |
| `provider_id` | Provider API key |
| `capability_flags` | Raw provider response |

## 7. Snapshot Build Flow

```text
Validated domain state
    |
    v
Resolve scope inheritance
    |
    v
Build complete runtime model
    |
    v
Canonical serialize
    |
    v
Compute checksum
    |
    v
Store as immutable version
```

## 8. Runtime Use

1. Instance fetches snapshot by configuration id and version.
2. Instance verifies scope, schema version, and checksum.
3. Instance validates runtime dependencies.
4. Instance builds runtime objects.
5. Instance swaps the complete snapshot atomically.

Do not mutate individual providers, models, aliases, or routing rules while requests are using a snapshot.

## 9. Operational State Boundary

Keep mutable operational state outside the snapshot:

1. Circuit breaker state.
2. Concurrency counters.
3. Rate-limit counters.
4. Quota consumption.
5. Provider health observations.
6. Credential cache entries.

These change independently of configuration versions.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Canonical serialization stability |
| Unit | Checksum mismatch rejection |
| Integration | Snapshot fetch and validation |
| Runtime | Instances apply complete snapshots |
| Security | Secret values absent from snapshot |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-03 | Configuration snapshots | Proposed |
| ADR-020-06 | `ArcSwap` runtime configuration | Proposed |

## 12. Related Documents

Runtime circuit breaker state is intentionally outside configuration snapshots; see `docs/10-observability/circuit-breaker-monitoring.md`.

- `docs/10-observability/circuit-breaker-monitoring.md`
- `configuration-domain-model.md`
- `configuration-validation.md`
- `dynamic-reloading.md`
- `cache-invalidation.md`
