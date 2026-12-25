# MVP1-05 — Executions UI

## Goal
Provide a read-only execution monitoring screen with filtering and a detailed execution timeline.

## Included
- Typed execution record and step models.
- Demo records isolated in `executions.data.ts`.
- Summary cards for total shown, succeeded, active/queued, and failed.
- Search by execution ID, agent, team, initiator, and correlation ID.
- Status and environment filters.
- Responsive execution table/list.
- Read-only execution detail with metadata, summary, timeline, and correlation ID.
- Explicit demo-data labels.

## Integration
The feature uses MVP1-02 shared components: `Badge`, `Card`, and `PageHeader`.
Connect the existing `/executions` navigation item to `ExecutionsPage` using the current application navigation mechanism. Do not add a second router.

Example:
```tsx
import { ExecutionsPage } from "./features/executions/ExecutionsPage";

// Existing page switch:
case "/executions":
  return <ExecutionsPage />;
```

## Future API boundary
Suggested endpoints:
- `GET /api/v1/executions`
- `GET /api/v1/executions/{execution_id}`

Potential list query parameters: `q`, `status`, `environment`, `team_id`, `agent_id`, `started_after`, `started_before`, `page`, `page_size`.

The backend must scope results to the authenticated principal and authorized teams/resources. The frontend filters are not authorization controls.

## Security and operational notes
- Do not expose execution inputs, outputs, prompts, secrets, or sensitive tool payloads in list DTOs.
- Detail endpoint must independently authorize access to the execution; knowing an execution ID is not authorization.
- Correlation IDs are operational identifiers, not credentials.
- Logs and traces should redact secrets and sensitive values.
- Execution state is not exactly-once proof. Display persisted status and attempt information from the backend when integrated.
- This UI does not trigger, cancel, or retry executions.

## Validation
From `frontend/`:
```bash
npm run build
```
Verify search, combined filters, empty state, detail navigation, correlation ID copy in a secure browser context, and responsive layout.
