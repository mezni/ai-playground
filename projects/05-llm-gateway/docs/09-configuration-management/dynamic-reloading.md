# Dynamic Configuration Reloading

## 1. Purpose

Define safe runtime replacement of configuration while inference requests are active.

## 2. Static versus Dynamic

| Type | Change mechanism |
|---|---|
| Server, database, Redis, TLS, infrastructure | Restart or controlled infrastructure reload |
| Providers, models, aliases, routing, limits, budgets | Dynamic versioned publication |

Only dynamic configuration participates in runtime snapshot replacement.

## 3. Snapshot Model

```text
Gateway Instance
├── Config Manager
└── Runtime Config
    ├── Version 4 (old)
    └── Version 5 (new)
```

A request already using version 4 can finish using that snapshot. New requests use version 5 after the atomic swap.

## 4. Rust Mechanism

Use `Arc` for shared ownership and `ArcSwap` for atomic snapshot replacement.

Install:

```text
cargo add arc-swap
```

```rust
use std::sync::Arc;
use arc_swap::ArcSwap;

#[derive(Debug, Clone)]
pub struct RuntimeConfig {
    pub version: u64,
    pub providers: Vec<ProviderConfig>,
    pub models: Vec<ModelConfig>,
}

#[derive(Debug, Clone)]
pub struct ProviderConfig {
    pub id: String,
    pub enabled: bool,
    pub timeout_ms: u64,
}

#[derive(Debug, Clone)]
pub struct ModelConfig {
    pub id: String,
    pub provider_id: String,
    pub enabled: bool,
}

pub struct ConfigManager {
    current: ArcSwap<RuntimeConfig>,
}

impl ConfigManager {
    pub fn new(initial: RuntimeConfig) -> Self {
        Self {
            current: ArcSwap::from(Arc::new(initial)),
        }
    }

    pub fn snapshot(&self) -> Arc<RuntimeConfig> {
        self.current.load_full()
    }

    pub fn apply(&self, next: RuntimeConfig) {
        self.current.store(Arc::new(next));
    }
}
```

This is the runtime mechanism, not the complete production configuration manager.

## 5. Why Not Locks

| Approach | Limitation |
|---|---|
| `Mutex` | Lock contention on every request |
| `RwLock` | Readers may still contend with writers |
| `Arc + Mutex` | Synchronization required for replacement |
| `ArcSwap` | Efficient atomic snapshot replacement |

## 6. Request Execution

```rust
let config = config_manager.snapshot();

let provider = config
    .providers
    .iter()
    .find(|provider| provider.id == "openai");
```

The request holds an immutable snapshot for its lifetime.

## 7. Replacement Rule

Do not mutate individual provider configurations while requests are using them.

1. Build the new configuration separately.
2. Prepare required resources.
3. Validate the complete snapshot.
4. Swap the entire snapshot atomically.
5. Report success only after the swap.

## 8. Operational State

Keep mutable operational state outside the immutable snapshot:

1. Circuit breakers.
2. Concurrency counters.
3. Rate-limit counters.
4. Quota consumption.
5. Provider health state.

## 9. Safety

1. Failed preparation leaves the old snapshot active.
2. Invalid snapshots never reach `apply`.
3. Stale versions never reach `apply`.
4. Readiness fails if no valid snapshot is available at startup.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Snapshot load and swap |
| Concurrency | Requests keep old snapshot during swap |
| Performance | Snapshot replacement under load |
| Failure | Failed preparation preserves old snapshot |
| Integration | Gateway config manager applies published version |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-06 | `ArcSwap` runtime configuration | Proposed |
| ADR-020-03 | Configuration snapshots | Proposed |

## 12. Related Documents

- `configuration-snapshots.md`
- `configuration-synchronization.md`
- `zero-downtime-updates.md`
- `cache-invalidation.md`
