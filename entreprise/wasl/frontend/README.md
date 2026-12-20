# Wasl Frontend

Frontend workspace for the **Wasl** solution-design platform.

Wasl helps architecture and delivery teams structure project work across:

- Project workspace and overview
- Requirements management
- Architecture (components, diagrams, ADRs)
- Security assessment and findings
- Cost estimation and provider comparison
- Document management

## Tech Stack

- **React 19 + TypeScript**
- **Vite** (build/dev)
- **Tailwind CSS v4**
- **React Router** (client routing)
- **Lucide React** (icons)

## Project Structure

```text
frontend/
  src/
    components/
      common/        # Reusable UI primitives (Button, Card, PageHeader, drawers, etc.)
      layout/        # App shell, top nav, sidebar, mobile nav
    features/
      dashboard/
      projects/
      requirements/
      architecture/
      security/
      costing/
      documents/
    types/
    utils/
    App.tsx          # Route composition and providers
    main.tsx
```

Feature folders follow a simple convention:

- `pages/` – route-level screens
- `components/` – feature UI components
- `context/` – feature state providers/hooks (where used)
- `data/` – mock data used by the current frontend
- `types/` / `utils/` – feature-local models/helpers

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

The dev server will print a local URL (typically `http://localhost:5173`).

## Available Scripts

- `npm run dev` – start the Vite dev server
- `npm run build` – type-check and build for production (`tsc -b && vite build`)
- `npm run lint` – run ESLint
- `npm run preview` – preview the production build locally

## Routing (Current)

Main routes (nested under the app shell):

- `/dashboard`
- `/projects`
- `/projects/:projectId` (project overview)
- `/projects/:projectId/requirements`
- `/projects/:projectId/architecture`
- `/projects/:projectId/architecture/components`
- `/projects/:projectId/architecture/diagrams`
- `/projects/:projectId/architecture/decisions`
- `/projects/:projectId/security`
- `/projects/:projectId/security/findings`
- `/projects/:projectId/costing`
- `/projects/:projectId/costing/comparison`
- `/projects/:projectId/documents`
- `/settings` (placeholder)

## Responsive Behavior

The UI is designed to work on desktop, tablet, and mobile:

- Desktop sidebar is hidden on small screens; a mobile bottom navigation is shown on small screens.
- Main content uses responsive padding and prevents page-level horizontal overflow.
- Page headers stack on small screens.
- Data tables are wrapped in horizontal scroll containers for narrow viewports.
- Drawers use full width on mobile and a constrained max width on larger screens.

## Notes

- The app currently uses **mock/in-memory data** for feature modules (no backend integration yet).
- Some areas (e.g. settings / some actions) are placeholders pending future implementation.
