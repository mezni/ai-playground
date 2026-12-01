# Contributing

## Setup

1. Install Rust 1.96 or newer with edition 2024 support.
2. Clone the repository and run `cargo check --workspace`.
3. Review the design context in [docs/19-identity-and-access/README.md](docs/19-identity-and-access/README.md) before changing identity or access code.

## Development workflow

1. Create a focused branch for the change.
2. Make the smallest coherent change that satisfies the requirement.
3. Add or update tests for behavior changes.
4. Run the verification commands below before opening a pull request.

```bash
cargo fmt --all
cargo check --workspace
cargo test --workspace
cargo clippy --workspace --all-targets --all-features -- -D warnings
```

## Architecture rules

- Keep `gateway-domain` free of framework, database, cache, and transport dependencies.
- Put use-case orchestration and caller-facing types in `gateway-application`.
- Put external integrations in `gateway-infrastructure`.
- Keep HTTP handlers in the `apps` crates.
- Do not store plaintext API key secrets in domain types or logs.
- Use strongly typed IDs across layer boundaries.
- Add or update the relevant ADR when a governance or architecture decision changes.

## Test expectations

- Prefer one assertion per test with behavior-oriented names.
- Cover valid transitions, rejected transitions, and invariant boundaries.
- Use `cargo test -p gateway-domain` while iterating on domain logic.

## Code style

- Run `cargo fmt --all` before committing.
- Treat Clippy warnings as errors.
- Keep comments minimal and explain why a non-obvious invariant exists, not what the code already says.
- Use concise commit messages such as `feat(domain): add membership lifecycle`.

## Documentation

- Update `CHANGELOG.md` for user-visible or architectural changes.
- Update the relevant numbered documentation index when adding a design document.
- Keep top-level `docs/` directories either numbered (`NN-topic`) or intentional category directories (`design/`, `implementation/`), and link new areas from the relevant index.
- Keep markdown links relative and verify that referenced files exist.
