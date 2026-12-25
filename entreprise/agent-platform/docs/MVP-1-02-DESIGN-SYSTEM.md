# MVP1-02 — Design System & Application Shell

## Delivered
- Central design tokens for color, typography, spacing, radii and shadows.
- Responsive application shell with sidebar, topbar, breadcrumbs and mobile navigation.
- Shared UI primitives: Button, Badge, Card, PageHeader and StatCard.
- Dashboard composition using shared components.
- Placeholder routes for Agent Catalog, Executions, Teams, Governance and Settings.
- Explicit labels distinguishing planned modules and unavailable live data.

## Run
From `frontend/`:
```bash
npm install
npm run build
npm run dev
```

## Notes
- This step does not implement authentication or business API calls.
- Navigation is client-side and intentionally lightweight; a routing library can be introduced when route complexity warrants it.
- Google Fonts are currently loaded from Google Fonts. Replace with self-hosted fonts if offline or strict CSP requirements apply.
