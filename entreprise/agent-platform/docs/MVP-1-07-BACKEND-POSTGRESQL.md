# MVP1-07 — Backend Foundation & PostgreSQL

## Objective

Add a maintainable persistence foundation for the Enterprise Agent Platform:
- central typed configuration using Pydantic Settings;
- SQLAlchemy 2.x database engine and session dependency;
- PostgreSQL driver (`psycopg` v3);
- Alembic migration framework;
- initial tenant, team, user, and team-membership schema;
- liveness/readiness endpoints;
- isolated SQLite model test.

This is infrastructure groundwork, not the implementation of authentication or authorization.

## Important integration note

This is an additive feature patch. It uses the Python package namespace `enterprise_agent_platform`. If the existing MVP1-01 backend uses a different package name, keep the repository's established package name and adjust imports consistently rather than creating a second backend application package.

Do not overwrite the existing `pyproject.toml` or `main.py` blindly. Merge dependencies and router/lifespan integration as described below.

## Dependencies

Add these dependencies to the existing backend `pyproject.toml`:

```toml
dependencies = [
  # retain existing dependencies
  "sqlalchemy>=2.0,<3.0",
  "alembic>=1.13,<2.0",
  "psycopg[binary]>=3.2,<4.0",
  "pydantic-settings>=2.6,<3.0",
]

[dependency-groups]
dev = [
  # retain existing dev dependencies
  "pytest>=8.0,<9.0",
  "httpx>=0.27,<1.0",
]
```

If `pydantic-settings`, pytest, or httpx are already declared, do not duplicate them. Keep the repository's existing FastAPI/Pydantic versions compatible.

Then run:

```bash
cd backend
uv sync --dev
```

## Configuration

Add the following variables to `.env.example` (use a unique strong local password; do not commit `.env`):

```dotenv
ENVIRONMENT=local
DATABASE_URL=postgresql+psycopg://eap:<URL_ENCODED_PASSWORD>@localhost:5432/eap
DATABASE_POOL_SIZE=5
DATABASE_MAX_OVERFLOW=5
DATABASE_POOL_TIMEOUT_SECONDS=10
DATABASE_POOL_RECYCLE_SECONDS=1800
SQL_ECHO=false
```

For Docker Compose, the database hostname from the API container is normally the Compose service name (for example `db`), not `localhost`. Keep host-run and container-run connection strings distinct if both workflows are supported.

Never put production credentials in `.env.example`, source control, image layers, or logs.

## Application integration

Include the health router in the existing FastAPI application:

```python
from enterprise_agent_platform.api.health import router as health_router

app.include_router(health_router)
```

If the project uses a common API prefix for business endpoints, keep liveness/readiness at `/health/live` and `/health/ready` so container probes do not depend on versioned API routing.

Do not add database access to liveness. Readiness checks the database and returns HTTP 503 when it is unavailable.

## Alembic

The patch adds `backend/alembic.ini`, `backend/migrations/`, and an initial revision.

Run from `backend/`:

```bash
uv run alembic upgrade head
uv run alembic current
uv run alembic downgrade base
uv run alembic upgrade head
```

The downgrade/upgrade sequence is for a disposable local database only. Never downgrade a shared or production database without a reviewed recovery plan and backup.

For later model changes:

```bash
uv run alembic revision --autogenerate -m "describe_schema_change"
```

Review generated migrations manually. Autogeneration is not a substitute for schema review.

## Docker database

If the existing Compose file already defines PostgreSQL, retain that service and align its database/user/password/port with `DATABASE_URL`. Do not add a second PostgreSQL service.

For a local PostgreSQL container, confirm:
- persistent named volume is configured;
- database is not published on all interfaces unnecessarily;
- healthcheck uses `pg_isready`;
- application waits for database health before migration/startup;
- credentials come from local environment and are not committed.

## Data model included

- `Tenant`: enterprise boundary.
- `Team`: tenant-scoped team; `(tenant_id, slug)` unique.
- `User`: user directory record; unique email.
- `TeamMembership`: user/team association; `(team_id, user_id)` unique and role label.

The `role` and `status` fields are currently strings to avoid prematurely freezing the authorization model. Validate values at the service/API layer in a later IAM step. This schema does not yet implement tenant isolation, row-level security, authentication, or effective permission evaluation.

## Tests and validation

Run:

```bash
cd backend
uv run ruff check .
uv run pytest
uv run alembic upgrade head
uv run alembic current
```

Then start the app and verify:

- `GET /health/live` returns 200 even if PostgreSQL is down.
- `GET /health/ready` returns 200 only when PostgreSQL is reachable.
- `GET /health/ready` returns 503 if PostgreSQL is unavailable.
- initial migration creates all four tables and expected uniqueness constraints.

The model test uses in-memory SQLite for fast isolated testing; PostgreSQL migration validation must still be run against the project's PostgreSQL service.

## Security and operational guardrails

- Never return the database URL or credentials in diagnostics.
- Keep SQL echo disabled outside local debugging.
- Use least-privilege database credentials; runtime application role should not own schema migrations in production.
- Run migrations as a controlled deployment step, not concurrently from every API replica.
- Keep tenant IDs server-resolved from authenticated context; a client-provided tenant/team ID is only a selector, never proof of access.
- Do not expose SQLAlchemy exceptions or stack traces to API clients.
- Add PostgreSQL backups, restore drills, TLS, secret management, connection limits, and monitoring before production.
- Consider PostgreSQL row-level security only after defining and testing the transaction/session tenant-context model; it must not replace application authorization.

## Acceptance checklist

- [ ] Dependencies merged and `uv sync --dev` succeeds.
- [ ] Settings load from environment without logging secrets.
- [ ] SQLAlchemy engine connects to the configured PostgreSQL database.
- [ ] Alembic migration upgrades and downgrades on a disposable local database.
- [ ] Tables and unique constraints match the initial schema.
- [ ] Liveness works without a database.
- [ ] Readiness accurately reflects database availability.
- [ ] Unit tests pass.
- [ ] Existing frontend and backend startup workflows remain intact.
- [ ] No credentials are committed.

## Git commit

`feat(mvp-1): add backend persistence foundation and postgres migrations`
