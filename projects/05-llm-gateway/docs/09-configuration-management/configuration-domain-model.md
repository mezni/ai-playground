# Configuration Domain Model

## 1. Purpose

Define the dedicated configuration domain that owns configuration lifecycle, versioning, validation, publication eligibility, and rollback rules.

## 2. Core Concepts

| Entity or value object | Responsibility |
|---|---|
| `Configuration` | Logical configuration for a scope |
| `ConfigurationVersion` | Immutable revision |
| `ConfigurationSnapshot` | Complete runtime configuration |
| `ConfigurationChange` | Description of a requested change |
| `ConfigurationPublication` | Publication status and attempts |
| `ConfigurationTarget` | Gateway instance or deployment group |
| `ConfigurationValidation` | Validation result set |
| `ConfigurationRollback` | Restores an earlier revision |

## 3. Aggregate Boundaries

| Aggregate | Root | Invariants |
|---|---|---|
| Configuration | `Configuration` | Version numbers are monotonic within scope; published versions are immutable |
| Publication | `ConfigurationPublication` | Publication references exactly one version |
| Instance state | `ConfigurationTarget` | Instance reports one applied version per configuration scope |

`ConfigurationVersion` is immutable after creation and is edited only through a new version.

## 4. Version Example

```text
Configuration: Production
├── Version 1: Initial configuration
├── Version 2: Added Anthropic provider
├── Version 3: Updated fast-chat routing
└── Version 4: Updated fallback policy
```

Correcting version 4 creates version 5. Version 4 is never modified.

## 5. Domain Types

```rust
pub struct ConfigurationId(String);

pub struct ConfigurationVersionNumber(u64);

pub enum ConfigurationScope {
    Platform,
    Organization(String),
    Tenant(String),
}

pub struct Configuration {
    id: ConfigurationId,
    scope: ConfigurationScope,
    active_version: ConfigurationVersionNumber,
}

pub struct ConfigurationVersion {
    id: String,
    configuration_id: ConfigurationId,
    version: ConfigurationVersionNumber,
    snapshot: ConfigurationSnapshot,
    checksum: String,
    created_at: String,
}
```

## 6. Domain Services

| Service | Responsibility |
|---|---|
| `ConfigurationValidator` | Coordinates structural, domain, and runtime validation |
| `VersionPolicy` | Computes next version and rejects stale expectations |
| `RollbackPolicy` | Loads a target snapshot and creates a new revision |
| `PublicationEligibility` | Decides whether a version may be published |

## 7. Repository Ports

```rust
pub trait ConfigurationRepository: Send + Sync {
    fn save_new_version(&self, version: ConfigurationVersion) -> Result<(), RepositoryError>;
    fn get_version(
        &self,
        id: &ConfigurationId,
        version: ConfigurationVersionNumber,
    ) -> Result<ConfigurationVersion, RepositoryError>;
    fn latest_version(
        &self,
        id: &ConfigurationId,
    ) -> Result<ConfigurationVersion, RepositoryError>;
}
```

The domain defines ports. PostgreSQL adapters implement them.

## 8. Domain Events

| Event | Meaning |
|---|---|
| `ConfigurationCreated` | New configuration scope created |
| `ConfigurationValidated` | Validation completed |
| `ConfigurationPublished` | Version published |
| `ConfigurationRolledBack` | Rollback version published |
| `ConfigurationApplyFailed` | Instance rejected a version |

Domain events are distinct from outbox notifications and audit records.

## 9. Invariants

1. A version is immutable after publication.
2. A version number is unique within a configuration scope.
3. A new version references the expected current version.
4. A snapshot must be complete and self-contained.
5. A snapshot must not contain secret values.
6. A published version must pass all validation levels.
7. Rollback creates a new version.
8. A tenant scope cannot reference another tenant's private configuration.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Version monotonicity and immutability |
| Unit | Invalid scope and stale version rejection |
| Domain | Rollback creates a new revision |
| Contract | Repository port has no SQL types |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-01 | Centralized configuration management | Proposed |
| ADR-020-02 | Immutable configuration versions | Proposed |
| ADR-020-03 | Configuration snapshots | Proposed |

## 12. Related Documents

- `configuration-schema.md`
- `configuration-versioning.md`
- `configuration-snapshots.md`
- `configuration-validation.md`
