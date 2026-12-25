# MVP1-04 — Agent Catalog UI

## Goal
Deliver a searchable, filterable agent catalog and a read-only detail view. This is a frontend-only milestone.

## Included
- Typed catalog view model.
- Static demonstration data in `catalog.data.ts`.
- Search across agent name, description, category, owner team, and technologies.
- Category, lifecycle status, and visibility filters.
- Responsive agent cards and read-only details.
- Empty search state and clear-filters action.
- Explicit demo-data labeling.

## Integration
The page uses the shared MVP1-02 components `Badge`, `Card`, and `PageHeader`.
The application shell navigation should route `/catalog` to `AgentCatalogPage`.

Example:
```tsx
import { AgentCatalogPage } from "./features/catalog/AgentCatalogPage";

// In the route/page switch:
case "/catalog":
  return <AgentCatalogPage />;
```

If your current navigation implementation uses a different page mapping, integrate the component using that existing mechanism. Do not introduce a second router.

## Future API boundary
Suggested endpoint: `GET /api/v1/agents`
Potential query parameters: `q`, `category`, `lifecycle`, `visibility`, `page`, `page_size`, `sort`.
The backend must derive the principal and apply tenant/team/resource authorization. The UI filters are convenience controls, not security controls.

The catalog API should return only agents visible to the authenticated principal. Do not return private agent metadata and rely on the frontend to hide it.

## Security notes
- Visibility (`enterprise`, `team`, `private`) is not equivalent to permission to execute.
- A visible agent may still require a separate execution authorization decision.
- Do not expose secret values, internal connection strings, privileged tool configuration, or sensitive prompt/system instructions in catalog DTOs.
- Treat agent descriptions and metadata as untrusted text; do not render them as HTML.
- Detail page is read-only; publishing, deprecation, and invocation are deliberately out of scope.

## Validation
From `frontend/`:
```bash
npm run build
```
Verify:
- Search matches name, description, team, category, and technology.
- Each filter works alone and in combination.
- Clear filters resets all controls.
- Empty state appears for unmatched queries.
- Detail view opens and returns to the catalog.
- Layout works at desktop, tablet, and mobile widths.
- Demo data warning remains visible.
