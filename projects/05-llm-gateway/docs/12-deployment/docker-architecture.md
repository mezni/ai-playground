# Docker Architecture

## 1. Purpose

Define container images for the gateway, Admin API, and Admin Web.

## 2. Build Requirements

1. Multi-stage builds.
2. Non-root runtime user.
3. Minimal runtime image.
4. No secrets in images.
5. Pinned base images or digests in production.
6. Image scanning.
7. Health checks where appropriate.
8. Logs to stdout/stderr.
9. Correct `SIGTERM` handling.
10. Reproducible dependency installation.

## 3. Gateway Dockerfile

```dockerfile
FROM rust:1-slim AS builder

WORKDIR /app

COPY Cargo.toml Cargo.lock ./
COPY crates ./crates

RUN cargo build --release -p gateway-api

FROM debian:bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --no-create-home gateway

WORKDIR /app

COPY --from=builder /app/target/release/gateway-api /usr/local/bin/gateway-api

USER gateway

EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/gateway-api"]
```

Pin base image versions or digests in production.

## 4. Admin API Image

The Admin API has its own image and runtime configuration:

```text
gateway-api image
  -> inference endpoints

admin-api image
  -> management endpoints

admin-web image
  -> static frontend assets
```

## 5. Admin Web Dockerfile

```dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
```

Configure the frontend with the correct API base URL at deployment time. Do not put confidential credentials in frontend build variables.

## 6. Runtime Configuration

| Setting | Source |
|---|---|
| HTTP port | Environment variable |
| Database URL | Environment or injected config |
| Redis URL | Environment or injected config |
| Secret references | Secrets manager |
| Dynamic gateway config | Step 20 configuration system |

## 7. Image Contents

Production images contain:

1. Application binary or static assets.
2. CA certificates.
3. Non-root runtime user.
4. No build tools where avoidable.
5. No shell where practical.

## 8. Related Documents

- `docker-compose-development.md`
- `kubernetes-architecture.md`
- `docs/11-security/container-and-infrastructure-security.md`
