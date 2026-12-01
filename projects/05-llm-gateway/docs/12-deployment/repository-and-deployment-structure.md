# Repository and Deployment Structure

## 1. Purpose

Separate application code, deployment automation, configuration, tests, and documentation.

## 2. Suggested Repository Layout

```text
llm-gateway/
├── Cargo.toml
├── Cargo.lock
├── rust-toolchain.toml
├── crates/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   ├── gateway-api/
│   ├── admin-api/
│   └── shared/
├── admin-web/
│   ├── package.json
│   ├── src/
│   └── Dockerfile
├── migrations/
├── config/
├── docs/
├── tests/
├── deploy/
│   ├── docker/
│   ├── compose/
│   ├── kubernetes/
│   └── terraform/
├── scripts/
├── .github/
│   └── workflows/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
└── README.md
```

## 3. Structure Rules

1. Keep deployable binaries separate from shared libraries.
2. Keep migration files versioned with application releases.
3. Keep non-secret configuration in `config/` or deployment manifests.
4. Keep secrets in the secrets manager.
5. Keep infrastructure definitions under `deploy/`.
6. Keep CI/CD workflows under `.github/workflows/`.

## 4. Build Context

Use a minimal Docker build context.

`.dockerignore` should exclude:

```text
.git
target
node_modules
.env
*.pem
*.key
coverage
*.log
```

## 5. Crate Boundaries

Adapt names to the existing workspace. Preserve the distinction between:

1. Domain logic.
2. Application use cases.
3. Infrastructure adapters.
4. Deployable API binaries.
5. Shared kernel code.

## 6. Related Documents

- `docker-architecture.md`
- `infrastructure-as-code.md`
- `github-actions.md`
