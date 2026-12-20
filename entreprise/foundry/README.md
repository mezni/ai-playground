# Foundry

**Build agents. Orchestrate intelligence. Govern execution.**

Foundry is an Agent Execution Platform designed to build, orchestrate, execute, and govern reusable AI agents and multi-agent applications.

## Architecture

Foundry separates agent definitions from execution infrastructure.

- **Frontend:** React and TypeScript.
- **Backend:** Python and FastAPI.
- **Agent definitions:** Markdown and YAML.
- **Runtime:** Generic Python agent runtime.
- **Orchestration:** LangGraph through a Foundry-owned abstraction.
- **Persistence:** PostgreSQL.
- **Integration:** LLM providers, tools, and MCP servers.

## Repository Structure

- `frontend/` — Web application.
- `backend/` — Foundry API and core platform.
- `definitions/` — Agent and workflow definitions.
- `docs/` — Product and technical documentation.
- `infrastructure/` — Deployment and infrastructure configuration.
- `scripts/` — Development and automation scripts.
- `tests/` — Cross-component tests.

## Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
uv sync
uv run uvicorn foundry.main:app --reload
```

API documentation: `http://localhost:8000/docs`

Health check: `http://localhost:8000/health`

