# Local operations guide

## Start and stop

- Python-only: `uv sync`, then `uv run uvicorn platform_core.api:app --host 127.0.0.1 --port 8000`.
- Full Compose: copy `.env.example` to `.env`, change the password, run `docker compose up --build -d`.
- Stop: `docker compose down`. To delete demo PostgreSQL data: `docker compose down -v` (**destructive**).

## Verification

- `GET /health/live` checks API process.
- `GET /health/ready` checks DB connectivity.
- `GET /agents` returns catalog filtered by the local demo team.
- `POST /executions` accepts code text and runs an approved local agent.
- `GET /executions` and `GET /executions/{id}` show persisted results.
- `GET /dashboard/summary` provides team-scoped demo counts (up to 100 recent executions).

## Tests

`uv run pytest -q` tests catalog visibility, execution, audit and denial. The test suite uses isolated SQLite databases; Compose PostgreSQL integration and Copilot UI are separate manual acceptance steps.

## Troubleshooting

- **MCP tools absent:** verify Copilot harness configuration, installed dependencies, and local API URL.
- **503 readiness:** verify PostgreSQL health and `DATABASE_URL`.
- **403 execution:** check `X-Demo-Team` and matching `teamId`; Frontend cannot run Python API Agent.
- **No findings:** ensure input is valid Python text and the corresponding standard is enabled.
- **Portal API errors:** verify Nginx `/api/` proxy and Platform API health.
- **First install fails:** package/image downloads require network access; install in an approved connected environment.

## Release checklist

- Run automated tests and record results.
- Confirm Docker Compose build and portal build in the client environment.
- Review all demo-only security limitations.
- Execute the 15-minute Copilot demo with fictitious data.
- Document Go/No-Go for local demonstration only.
