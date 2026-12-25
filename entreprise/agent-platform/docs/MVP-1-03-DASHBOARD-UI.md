# MVP1-03 — Dashboard UI

## Goal
Deliver a responsive, visually complete dashboard using the MVP1-02 design system. This step is frontend-only.

## Included
- Four summary metrics.
- Execution status distribution visualization.
- Popular agents list.
- Recent executions table with compact mobile layout.
- Platform activity feed.
- Explicit demo-data labels and disclaimer.
- Typed demo fixtures isolated in `dashboard.data.ts`.

## Integration contract
The UI consumes typed view models from `dashboard.types.ts`. In MVP1-09, replace the demo fixture import with API-backed query hooks. Keep the view model stable where practical; map API DTOs at the data-access boundary rather than coupling components to backend response shapes.

Suggested future endpoints (not implemented here):
- `GET /api/v1/dashboard/summary`
- `GET /api/v1/dashboard/executions/recent`
- `GET /api/v1/dashboard/agents/popular`
- `GET /api/v1/dashboard/activity`

All endpoints must be authenticated and tenant/team scoped server-side. The frontend must not be trusted to enforce authorization.

## Installation
Copy the `frontend/src/features/dashboard` directory into the repository, then:
1. Replace `frontend/src/features/dashboard/DashboardPage.tsx` only if this is the intended dashboard entry point.
2. Import `./features/dashboard/dashboard.css` from `App.tsx` or the global stylesheet.
3. Run `npm run build`.

The dashboard expects the MVP1-02 shared components:
- `components/ui/Badge`
- `components/ui/Card`
- `components/ui/PageHeader`

If your current `Card` component does not accept `className`, add that prop and forward it to the root element. If `PageHeader` does not support `eyebrow`, `description`, and `actions`, adapt the call to its actual interface rather than replacing the shared component blindly.

## Security and data integrity notes
- Demo fixtures are static and explicitly labeled.
- Do not expose cross-team metrics unless the authenticated principal is authorized to see them.
- Aggregate queries must apply authorization scope in the backend.
- Do not return sensitive execution input/output in dashboard summaries.
- Treat activity descriptions and agent names as untrusted display data; render as text, not HTML.
- Avoid inferring authorization from hidden navigation items.

## Validation
- `npm run build`
- Verify desktop, tablet, and mobile layouts.
- Verify demo labels remain visible.
- Verify table has a horizontal-scroll fallback on medium widths and a compact layout on mobile.
- Verify empty arrays render without crashing (components naturally render empty lists; add an explicit empty-state design when API integration is implemented).
