# MVP1-06 — Teams & Administration UI

## Objective

Deliver a UI-first, read-only team administration experience using isolated demo fixtures. This increment does not introduce backend persistence or authorization mutations.

## Included

- Team directory with search by team name, slug, owner, and description.
- Status filters: All, Active, Pending, Suspended.
- Summary metrics for teams, members, and published agents.
- Team detail view with descriptive metadata and environment scope.
- Member directory with team role, invitation status, and last-active display.
- Illustrative agent grant list with environment scopes.
- Empty search state and responsive layouts.
- Explicit demo-data and authorization-boundary messaging.

## Files

Copy `frontend/src/features/teams/` into the matching directory in the application.
The feature expects the shared MVP1-02 components:

- `frontend/src/components/ui/Badge.tsx`
- `frontend/src/components/ui/Card.tsx`
- `frontend/src/components/ui/PageHeader.tsx`

## Integration

1. Copy the `teams` feature folder into `frontend/src/features/`.
2. Add the page to the existing navigation route handling:

```tsx
import { TeamsPage } from "./features/teams/TeamsPage";

// Render for the `/teams` route:
<TeamsPage />
```

Adapt only the route registration to the navigation mechanism already present in the repository. Do not duplicate the application shell.

3. From the frontend directory:

```bash
npm install
npm run build
npm run dev
```

4. Open the Teams & administration navigation item and verify search, filters, detail navigation, and mobile layout.

## Data and behavior boundaries

- All records in `teams.data.ts` are fixtures. Do not treat them as real users, teams, memberships, or grants.
- The page is read-only. It does not invite members, change roles, create teams, suspend teams, or grant agent access.
- Team roles are descriptive team-level roles; they are not platform-wide permissions.
- Visibility in a directory is not execution authorization.
- Never accept a browser-supplied `teamId`, role, environment, or agent grant as proof of authorization.

## Backend contract to implement later

Suggested read APIs:

- `GET /api/v1/teams`
- `GET /api/v1/teams/{team_id}`
- `GET /api/v1/teams/{team_id}/members`
- `GET /api/v1/teams/{team_id}/agent-grants`

Suggested future write APIs (not implemented in this UI):

- `POST /api/v1/teams`
- `POST /api/v1/teams/{team_id}/members/invitations`
- `PATCH /api/v1/teams/{team_id}/members/{user_id}`
- `PUT /api/v1/teams/{team_id}/agent-grants`

Every endpoint must authenticate the caller and enforce tenant/team scope and action-level authorization server-side. Resolve membership from trusted server-side identity data. Apply least privilege, audit administrative changes, validate environment scopes, and prevent cross-team enumeration. Avoid returning secrets, credentials, internal tokens, or unnecessary personal data.

For execution, compute effective permission from the authenticated subject's rights, approved agent grants, resource scope, and environment policy. A team membership or catalog visibility alone must never grant execution.

## Acceptance checklist

- [ ] Frontend TypeScript build passes.
- [ ] Directory displays all fixture teams.
- [ ] Search matches team name, slug, owner, and description.
- [ ] Each status filter works and can be combined with search.
- [ ] Empty state and clear-filters behavior work.
- [ ] Selecting a team opens its details; back returns to the directory.
- [ ] Member and agent-grant sections render correctly.
- [ ] Layout remains usable at narrow viewport widths.
- [ ] No administrative action is presented as functional.
- [ ] Demo data is clearly identified and remains isolated from API code.

## Git commit

`feat(mvp-1): implement teams and administration UI`
