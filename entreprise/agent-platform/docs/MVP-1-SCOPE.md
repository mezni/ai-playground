# MVP 1 — Foundation & Portal

## MVP1-01 scope
- Repository conventions and environment template.
- FastAPI health endpoint.
- React + TypeScript + Vite portal shell.
- PostgreSQL service in Docker Compose.
- Developer documentation and health endpoint test.

## Deferred
Authentication, authorization, database schema/migrations, agent registry, execution runtime, MCP, workflows, approvals, and production deployment.

## Acceptance checks
- `docker compose config` succeeds after `.env` is configured.
- `docker compose up --build` starts database, API and web services.
- `GET /health` returns `{"status":"ok","service":"api"}`.
- Portal renders at `http://localhost:5173`.
- Backend tests and frontend production build pass.
