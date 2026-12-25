# MVP1-09 — Connect Dashboard UI to the Real API

## Objective

Replace illustrative dashboard figures with data read from PostgreSQL through FastAPI. The endpoint is scoped to the authenticated user's active team memberships. No tenant ID, user ID, or team ID is accepted from the browser as an authorization selector.

## Important scope boundary

At this point the database contains identity, tenant, team, user, and team-membership entities. It does **not** yet contain agent, execution, approval, or activity domain tables. Therefore this step:
- Returns actual team and active-membership counts.
- Returns only active teams linked to the current user's active memberships.
- Displays agent and execution metrics as unavailable (`—`), not as fabricated zeroes.
- Removes demo chart, recent-execution, popular-agent, and activity fixtures from the live dashboard view.

Do not interpret the endpoint as a complete tenant-wide operational dashboard.

## Backend files

- `backend/src/enterprise_agent_platform/api/auth.py` — exports reusable `get_current_user`; `/auth/me` uses the same dependency.
- `backend/src/enterprise_agent_platform/api/dashboard.py` — authenticated dashboard summary.
- `backend/tests/test_dashboard_api.py` — scoped access and unauthenticated request tests.

### Router registration

In the existing FastAPI app factory / `main.py`, include the new router using the same API prefix as authentication:

```python
from enterprise_agent_platform.api.dashboard import router as dashboard_router

app.include_router(dashboard_router, prefix=settings.api_v1_prefix)
```

Keep your existing `auth_router` registration. Do not add a second FastAPI app.

### Endpoint

`GET /api/v1/dashboard/summary`

Authentication: existing opaque server-side session cookie.

Response shape:

```json
{
  "user_display_name": "Dev",
  "active_team_count": 1,
  "active_membership_count": 1,
  "teams": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "name": "Platform Engineering",
      "slug": "platform-engineering",
      "role": "member"
    }
  ],
  "unavailable_modules": [
    "agent_registry",
    "executions",
    "approvals",
    "activity_feed"
  ]
}
```

The UUID above is illustrative schema documentation, not a seeded value.

## Frontend integration

Replace the existing MVP1-03 `frontend/src/features/dashboard/DashboardPage.tsx` and `dashboard.types.ts` with the supplied versions. Add `dashboard.api.ts` and `dashboard.live.css` beside them.

The new page:
- Sends cookies with `credentials: "include"`.
- Handles loading, retryable service errors, expired sessions (401), and forbidden responses (403).
- Does not render the previous mock charts, executions, popular agents, or activity feed as live facts.
- Uses the existing shared `Badge`, `PageHeader`, and `MetricCard` components.
- Assumes the existing Vite development proxy routes `/api` to FastAPI. If no proxy exists, configure it in `vite.config.ts`, e.g. `server.proxy["/api"] = { target: "http://localhost:8000", changeOrigin: true }`. Do not hardcode production API origins in source.

## Dependencies

No new Python or npm dependency is required. The patch expects the dependencies from MVP1-01 through MVP1-08, including FastAPI, SQLAlchemy, Pydantic, and React.

## Validation

From `backend/`:

```bash
uv sync --dev
uv run ruff check .
uv run pytest -q
uv run alembic current
```

From `frontend/`:

```bash
npm install
npm run build
```

Then run the application and verify:

1. Unauthenticated request to `/api/v1/dashboard/summary` returns `401`.
2. Authenticated user with one active team membership sees exactly that team.
3. Membership with status other than `active` is excluded.
4. Inactive teams are excluded.
5. A second user's teams are not returned.
6. A user with no memberships receives empty `teams` and zero counts.
7. Browser with expired session displays the sign-in-required state.
8. Browser with API unavailable displays retryable error state.
9. Browser never receives global tenant counts or another user's memberships.

The automated test creates a temporary SQLite schema; it does not replace PostgreSQL integration testing. Run the full migration and API tests against your local PostgreSQL environment before treating the step as complete.

## Security notes

- Authorization is based on the server-resolved principal and active membership rows.
- The endpoint accepts no tenant/user/team selector from the client.
- A membership is not an agent execution grant; execution authorization remains a separate future policy check.
- Do not add secrets, prompts, raw session tokens, or internal stack traces to this response.
- Keep SQL echo disabled outside local development.
- This read-only GET endpoint does not require a CSRF token; future cookie-authenticated state-changing endpoints must enforce the existing CSRF mechanism.
- The existing authentication MVP still needs rate limiting, MFA/step-up controls, session cleanup, and broader security validation before production.

## Integration caveats

- Merge the `get_current_user` addition into your existing `auth.py`; do not overwrite unrelated authentication changes made after MVP1-08.
- The test imports the project `Base` and all models registered in `Base.metadata`; ensure the identity/auth models are imported before `create_all`.
- The dashboard route uses `TeamMembership.status == "active"` and `Team.is_active == True`, matching MVP1-07/08 model fields.
- The supplied page imports the existing `dashboard.css` and `MetricCard`; retain those MVP1-03 files.
