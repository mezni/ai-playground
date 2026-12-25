# Enterprise Agent Platform — MVP1-09

Connect the Dashboard to authenticated, PostgreSQL-backed data.

This is an additive patch for MVP1-01 through MVP1-08. It reuses the existing
FastAPI, SQLAlchemy, PostgreSQL, session-cookie authentication, and MVP1-03
Dashboard design. It does not replace your repository or introduce another DB.

## Included
- `GET /api/v1/dashboard/summary`, scoped to the authenticated user's active team memberships.
- Shared `get_current_user` dependency used by `/auth/me` and the dashboard.
- Frontend API client and Dashboard page with loading, retry, session-expired, forbidden, and network-error states.
- API tests using an isolated SQLite database.

## Apply
1. Extract this ZIP outside your repository.
2. Copy the `backend/src/enterprise_agent_platform` files into the matching paths in your repo.
3. Copy `backend/tests/test_dashboard_api.py` into your backend tests.
4. Copy the frontend files into the matching `frontend/src/features/dashboard` paths.
5. Apply the router and frontend wiring described in `docs/MVP-1-09-DASHBOARD-API.md`.
6. Run the validation commands in that document.

Do not overwrite your existing `main.py`, package configuration, or dashboard styles.
