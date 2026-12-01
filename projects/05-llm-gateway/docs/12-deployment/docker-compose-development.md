# Docker Compose Development

## 1. Purpose

Provide a reproducible local environment before introducing Kubernetes.

## 2. Local Services

```text
Docker Compose
  -> gateway-api
  -> admin-api
  -> admin-web
  -> postgres
  -> redis
  -> otel-collector
  -> prometheus
  -> grafana
```

## 3. Example Compose Configuration

```yaml
services:
  gateway-api:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      APP_ENV: development
      DATABASE_URL: ${DATABASE_URL}
      REDIS_URL: ${REDIS_URL}
      HTTP_PORT: 8080
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  postgres:
    image: postgres:17
    environment:
      POSTGRES_DB: gateway
      POSTGRES_USER: gateway
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gateway -d gateway"]
      interval: 5s
      timeout: 3s
      retries: 10

  redis:
    image: redis:7
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  postgres_data:
```

Use development-only values in a local `.env` file that is never committed.

## 4. Local Commands

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f gateway-api
docker compose down
```

Reset local data only when intended:

```bash
docker compose down -v
```

## 5. Local vs Production

1. Local database ports may be exposed to the host.
2. Local credentials are synthetic.
3. Production databases are not exposed.
4. Production secrets come from a secrets manager.
5. Production uses immutable images.

## 6. Related Documents

- `docker-architecture.md`
- `environment-configuration.md`
- `deployment-topology.md`
