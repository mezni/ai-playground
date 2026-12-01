# LLM Gateway

Rust workspace for an LLM gateway with separated data-plane and control-plane authentication, project-scoped API keys, OIDC administrator sessions, and RBAC.

> Current status: the workspace and Identity & Access domain layer are implemented. Infrastructure adapters and HTTP services are placeholders at this stage.

## Workspace

| Path | Purpose |
|---|---|
| `crates/gateway-domain` | Pure domain entities, value objects, permissions, and invariants |
| `crates/gateway-application` | Application types such as principals, resources, and authorization requests |
| `crates/gateway-infrastructure` | Future adapters for persistence, cache, OIDC, and external systems |
| `apps/gateway-api` | Future data-plane HTTP service |
| `apps/admin-api` | Future control-plane HTTP service |

The domain crate does not depend on Axum, SQLx, Redis, or OIDC libraries.

## Requirements

- Rust 1.96 or newer, with edition 2024 support

## Common commands

```bash
cargo check --workspace
cargo test --workspace
cargo fmt --all
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
```

Run `cargo test -p gateway-domain` to execute only the domain test suite.

## Architecture

The workspace follows DDD and Clean Architecture:

1. `gateway-domain` owns `User`, `ApiKey`, `Membership`, `Role`, `Permission`, and strongly typed IDs.
2. `gateway-application` owns runtime/control-plane principals, resources, and use-case-facing types.
3. `gateway-infrastructure` will implement persistence and integration adapters.
4. The two `apps` crates are composition roots for the data plane and control plane.

API key secrets are never stored in plaintext in the domain. `ApiKeySecretHash` contains only the encoded digest.

## Documentation

- [Identity, authentication, authorization, and RBAC design index](docs/19-identity-and-access/README.md)
- [Security design](docs/29-security/README.md)
- [Architecture decisions](docs/design/decisions/)
- [Authentication and authorization roadmap](docs/implementation/authentication-authorization-roadmap.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
