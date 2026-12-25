# Enterprise Agent Platform — local MVP (six-week reference implementation)

This repository contains a **runnable local demonstration implementation** inspired by the six weekly specifications. It uses **uv** for Python dependencies and execution, FastAPI, MCP stdio, PostgreSQL (Docker Compose), three deterministic agent capabilities and declarative example manifests, team-based demonstration access grants, standards YAML, audit records, and a read-only React portal.

> **Important:** This is a reference prototype, **not a production-ready implementation** of every target capability in the specifications. It deliberately does not implement Entra ID/OIDC, secure multi-tenancy, a durable queue/Outbox, OCI job isolation, real GitHub API access, human approvals, full FinOps, LangGraph, Temporal or enterprise connectors. The local demo team header is spoofable and must never be used as authentication in a shared deployment.

## Requirements

- Python 3.12+, [uv](https://docs.astral.sh/uv/), Docker Engine + Compose (optional for the PostgreSQL/portal stack), VS Code + GitHub Copilot with MCP enabled (optional).
- Network access to fetch Python/npm packages and Docker images on first installation.
- The code and sample data are fictitious. Do not feed confidential client code to this prototype.

## Quick start: Python API locally with SQLite

```bash
uv sync
uv run pytest -q
uv run uvicorn platform_core.api:app --host 127.0.0.1 --port 8000
```

In another terminal:

```bash
uv run python scripts/demo.py
```

Open `http://127.0.0.1:8000/docs` for interactive API documentation. SQLite is the default only when `DATABASE_URL` is unset. The local database is `demo.db`.

## Full local stack: PostgreSQL and React portal

```bash
cp .env.example .env
# Change POSTGRES_PASSWORD in .env before running
# Do not commit .env

docker compose up --build -d
```

- Platform API: `http://127.0.0.1:8000/docs`
- Portal: `http://127.0.0.1:3000`
- PostgreSQL: internal Docker network only

The API initializes the minimal schema and demo fixtures at startup. This prototype uses simple SQL `CREATE TABLE IF NOT EXISTS` rather than Alembic migrations. Add proper migrations before any persistent shared deployment.

## GitHub Copilot MCP integration

The MCP Gateway runs on the developer workstation in stdio mode and forwards requests to the Platform API. After `uv sync`, configure the **Copilot harness** MCP server through VS Code's **Chat: Open Customizations → MCP Servers → Add Server** (or its current equivalent). Point it to a command that runs:

```bash
uv run python -m platform_core.mcp_server
```

Set its working directory to the extracted repository root and `PLATFORM_API_URL=http://127.0.0.1:8000`. Optionally set `DEMO_TEAM=backend` or `DEMO_TEAM=frontend` in the MCP process environment.

Example portable `.mcp.json` for a compatible Copilot harness (replace `/ABSOLUTE/PATH/...`):

```json
{
  "mcpServers": {
    "enterprise-agents": {
      "type": "stdio",
      "command": "uv",
      "args": ["run", "--directory", "/ABSOLUTE/PATH/enterprise-agent-platform-uv", "python", "-m", "platform_core.mcp_server"],
      "env": {"PLATFORM_API_URL": "http://127.0.0.1:8000", "DEMO_TEAM": "backend"}
    }
  }
}
```

The installed Copilot/VS Code version and enterprise policies determine which configuration format and server tools are supported. Verify tool discovery before the demonstration.

Example Copilot prompts:
1. “List the available enterprise agents.”
2. “Read `samples/sample_bad.py` and call `invoke_agent` with agent `code-review-agent` and its code content.”
3. “Show findings, rule IDs and line numbers.”
4. “Repeat with `samples/sample_fixed.py`.”
5. “Retrieve the previous execution using `get_execution`.”

## Demo authorization model

- `backend`: Code Review, Security and Python API agents.
- `frontend`: Code Review and Security agents only.
- For **local demonstration only**, API requests may use `X-Demo-Team: backend` or `frontend`; this is not authentication. The server must remain bound to loopback.

Example API call:

```bash
curl -X POST http://127.0.0.1:8000/executions \
  -H 'Content-Type: application/json' -H 'X-Demo-Team: backend' \
  -d '{"agent":"code-review-agent","teamId":"backend","environment":"DEV","input":{"fileName":"sample.py","code":"API_KEY = \"demo-secret-123\""}}'
```

## Standards demonstration

Edit `enterprise-ai-standards/rules.yaml` and disable optional `QUAL-001`, then run a new review: TODO findings disappear. Disabling mandatory `SEC-001` causes the Standards Resolver to reject execution. Restore the file after the demonstration.

## Architecture

```mermaid
flowchart LR
  Copilot --> MCP[MCP stdio]
  MCP --> API[FastAPI]
  Portal[React Portal] --> API
  API --> Policy[Team grants]
  API --> Registry[Agent catalog]
  API --> Standards[YAML standards]
  API --> Executor[Trusted Python subprocess]
  Executor --> Agents[Three agent capabilities]
  API --> DB[(PostgreSQL / SQLite)]
```

The worker is a separate Python process with a JSON stdin/stdout contract. It has no Platform Core imports. The shared agent implementation in this prototype is intentionally simple; separate repos, an installable SDK, strong OCI isolation and dynamic lifecycle are future hardening tasks.

## Six-week mapping

| Week | Implemented reference capability | Important limitation |
|---|---|---|
| 1 | uv project, FastAPI, health, MCP, Compose | No full Clean Architecture enforcement or Alembic |
| 2 | Catalog metadata, team grants, denial | Demo header is not real IAM |
| 3 | Standards snapshot, independent JSON worker, Code Review | No full independent published SDK package |
| 4 | Three agent capabilities, execution records, audit | No durable queue or production scanner integration |
| 5 | React Dashboard, Catalog, Execution Monitor/Details | Read-only; no production auth |
| 6 | pytest regression tests, demo script, documentation | Acceptance and security review still required in client environment |

## Project documentation

- `docs/product.md`, `docs/architecture.md`, `docs/build-plan.md`, `docs/user-stories.md`
- `docs/spec-week-01.md` through `docs/spec-week-06.md`
- `docs/IMPLEMENTATION-STATUS.md` maps implemented and deferred features.
- `docs/CONTRACTS.md` documents API, worker and MCP contracts.
- `agent-manifests/` contains example manifests for all three agents.
- `docs/OPERATIONS.md` provides troubleshooting, test and reset instructions.

## Tests and release

```bash
uv run pytest -q
uv run ruff check platform_core agents tests  # optional style gate
```

Do not treat passing local tests as authorization for production. Before wider rollout implement authenticated identity, per-resource permissions, container isolation, migrations, signed agent artifacts, secure secrets and a production security review.
