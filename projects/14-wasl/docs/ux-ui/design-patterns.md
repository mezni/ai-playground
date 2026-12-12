# Frontend Design and Implementation Patterns

**Document:** `docs/ux-ui/design-patterns.md`  
**Project:** Wasl  
**Status:** Proposed  
**Scope:** Frontend implementation standards

---

## 1. Purpose

This document defines the frontend design and implementation patterns for Wasl.

The goal is to ensure that developers implement screens and features consistently, with predictable behavior, reusable components, maintainable code, and a coherent user experience.

It establishes standards for:

- Page composition and layout.
- Data fetching and server-state management.
- Forms and validation.
- Tables, filtering, and pagination.
- Dialogs and confirmation workflows.
- Notifications and error handling.
- Multi-step workflows.
- Artifact editing and version management.
- Safe regeneration workflows.
- Permissions and access control.
- Navigation and unsaved changes.
- Loading, empty, and error states.

These patterns complement the requirements in:

- `development-rules.md`
- `design-system.md`
- `information-architecture.md`
- `screen-specifications.md`
- `component-library.md`

## 2. Core Implementation Principles

All frontend implementations must follow these principles.

| Principle | Rule |
|---|---|
| Consistency | Use established patterns instead of implementing feature-specific alternatives. |
| Reusability | Extract reusable behavior into shared components and hooks. |
| Separation of concerns | Keep presentation, business logic, and API communication separate. |
| Predictability | Similar interactions must produce similar results across the application. |
| Accessibility | Support keyboard navigation, screen readers, and accessible interaction states. |
| Traceability | Display relevant source references and artifact versions. |
| Safety | Never silently overwrite user-created or manually edited artifacts. |
| Explicit feedback | Every user action must have a visible outcome. |
| Type safety | Use TypeScript types for API contracts, component props, and domain data. |

## 3. Page Composition Pattern

Every authenticated page should follow a consistent structure.

### 3.1 Standard page layout

```text
AppLayout
├── AppHeader
├── AppSidebar
└── MainContent
    ├── Breadcrumbs
    ├── PageHeader
    │   ├── Title
    │   ├── Description
    │   └── Actions
    ├── PageContent
    └── Optional Secondary Panel
```

### 3.2 Implementation example

```tsx
type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
};

function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="flex-start"
      gap={2}
    >
      <Box>
        <Typography variant="h4">
          {title}
        </Typography>

        {description && (
          <Typography color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>

      {actions}
    </Box>
  );
}
```

### 3.3 Rules

- Every page must have a clear title.
- Primary actions must be visible and predictable.
- Avoid multiple competing primary actions.
- Use consistent content spacing.
- Keep page-specific state inside the relevant feature.
- Avoid duplicating the application shell in individual pages.

## 4. Data Fetching Pattern

Use TanStack Query for server-state management.

Do not use Zustand or component state as a replacement for server-state caching.

### 4.1 Responsibilities

| Technology | Responsibility |
|---|---|
| TanStack Query | API requests, caching, retries, invalidation, mutations. |
| Zustand | Shared client-side state when necessary. |
| React state | Local component state. |
| React Hook Form | Form state and submission. |
| Zod | Runtime validation and schema definitions. |

### 4.2 Query pattern

Organize API functions and query hooks by feature.

```text
features/
└── projects/
    ├── api/
    │   └── project-api.ts
    ├── hooks/
    │   └── use-projects.ts
    ├── components/
    ├── pages/
    └── types/
```

API function:

```tsx
export async function getProjects() {
  const response = await apiClient.get("/projects");

  return response.data;
}
```

Query hook:

```tsx
export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });
}
```

Page:

```tsx
function ProjectsPage() {
  const { data, isPending, isError } = useProjects();

  if (isPending) {
    return <LoadingState />;
  }

  if (isError) {
    return <ErrorState />;
  }

  if (!data?.items.length) {
    return <EmptyState />;
  }

  return <ProjectsTable projects={data.items} />;
}
```

### 4.3 Query key conventions

Use stable, hierarchical query keys.

```tsx
export const projectKeys = {
  all: ["projects"] as const,

  lists: () =>
    [...projectKeys.all, "list"] as const,

  list: (filters: ProjectFilters) =>
    [...projectKeys.lists(), filters] as const,

  details: () =>
    [...projectKeys.all, "detail"] as const,

  detail: (projectId: string) =>
    [...projectKeys.details(), projectId] as const,
};
```

### 4.4 Mutation pattern

```tsx
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.lists(),
      });
    },
  });
}
```

Rules:

- Invalidate only the affected queries.
- Do not duplicate server data in global client state.
- Show pending states during mutations.
- Prevent accidental duplicate submissions.
- Handle API errors consistently.
- Use optimistic updates only when rollback behavior is reliable.
- Do not optimistically mark a consequential workflow as approved or completed before the server confirms it.

## 5. Form Pattern

Use React Hook Form with Zod for all non-trivial forms.

### 5.1 Form structure

```text
Form
├── FormHeader
├── FormFields
│   ├── Field
│   ├── Field
│   └── Field
├── ValidationMessages
└── FormActions
    ├── Cancel
    └── Submit
```

### 5.2 Example

```tsx
const projectSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().max(2000).optional(),
  category: z.enum([
    "traditional_solution",
    "ai_enhancement",
    "ai_solution",
    "agentic_ai",
  ]),
});

type ProjectFormValues = z.infer<
  typeof projectSchema
>;
```

```tsx
function CreateProjectForm() {
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "traditional_solution",
    },
  });

  const mutation = useCreateProject();

  const onSubmit = (values: ProjectFormValues) => {
    mutation.mutate(values);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* Form fields */}

      <Button
        type="submit"
        disabled={mutation.isPending}
      >
        Create project
      </Button>
    </form>
  );
}
```

### 5.3 Form rules

- Define validation schemas separately from presentation when reusable.
- Display validation errors beside their corresponding fields.
- Use labels and helper text.
- Distinguish required and optional fields.
- Preserve user input after recoverable API errors.
- Disable submission while a request is pending.
- Avoid resetting forms when background queries refresh.
- Warn users before abandoning forms with unsaved changes.
- Never rely exclusively on frontend validation; the backend remains authoritative.

## 6. Multi-Step Workflow Pattern

Wasl contains complex architecture workflows.

Examples:

- Project discovery.
- Requirements definition.
- Architecture assessment.
- Pattern selection.
- Technology selection.
- Security assessment.
- Cost estimation.

Use a stepper-based workflow when a process has meaningful sequential stages.

### 6.1 Structure

```text
Architecture Workflow
├── Stepper
│   ├── Discovery
│   ├── Requirements
│   ├── Assessment
│   ├── Architecture
│   ├── Security
│   └── Review
│
├── Current Step
│
└── Workflow Actions
    ├── Previous
    ├── Save Draft
    └── Continue
```

### 6.2 Rules

- Clearly identify the current step.
- Display completed, current, and pending steps.
- Allow users to revisit completed steps.
- Persist data through backend APIs.
- Support saving drafts.
- Validate required information before advancing.
- Do not require users to complete unrelated optional information.
- Preserve entered information when moving between steps.
- Display dependencies when a step cannot be completed.

### 6.3 Navigation behavior

| Action | Expected behavior |
|---|---|
| Previous | Navigate to the previous step. |
| Continue | Validate and save the current step. |
| Save Draft | Persist current progress without requiring completion. |
| Exit | Preserve saved work and warn about unsaved changes. |
| Complete | Mark the workflow complete only after backend confirmation. |

## 7. Table and Data Grid Pattern

Use a consistent data table for projects, requirements, recommendations, artifacts, users, and rules.

### 7.1 Standard table structure

```text
DataTable
├── TableToolbar
│   ├── Search
│   ├── Filters
│   └── Actions
├── TableHeader
├── TableRows
└── TablePagination
```

### 7.2 Required capabilities

- Sorting.
- Pagination.
- Search.
- Filtering.
- Row selection when needed.
- Empty state.
- Loading state.
- Error state.
- Responsive behavior.

### 7.3 Rules

- Use server-side pagination for large datasets.
- Keep filter state reflected in the URL when useful for deep linking.
- Preserve filters when users return to a list.
- Provide clear column labels.
- Avoid displaying too many columns simultaneously.
- Use consistent date, currency, and status formatting.
- Use row actions for secondary operations.
- Use bulk actions only when the operation is safe and understandable.
- Confirm destructive bulk actions.

### 7.4 Example

```tsx
<DataTable
  columns={columns}
  rows={projects}
  loading={isPending}
  pagination={pagination}
  onPaginationChange={setPagination}
  onSortChange={setSorting}
/>
```

## 8. Dialog and Confirmation Pattern

Use dialogs for short, focused interactions that do not require full-page navigation.

### 8.1 Appropriate use cases

- Confirm archive.
- Confirm delete, where deletion is permitted.
- Change project status.
- Assign a project owner.
- Confirm a consequential operation.
- Display short forms.

### 8.2 Dialog structure

```text
Dialog
├── DialogTitle
├── DialogContent
└── DialogActions
    ├── Cancel
    └── Confirm
```

### 8.3 Rules

- Use a descriptive title.
- Explain the consequence of the action.
- Use explicit action labels.
- Do not use generic labels such as "OK" for consequential actions.
- Close the dialog only after the appropriate action succeeds.
- Prevent duplicate submissions.
- Preserve user input after recoverable failures.
- Use a full page for complex forms or multi-step operations.

Example:

```tsx
<ConfirmDialog
  open={open}
  title="Archive project?"
  description="The project and its artifacts will be retained but will no longer be active."
  confirmLabel="Archive project"
  onConfirm={handleArchive}
  onCancel={handleClose}
/>
```

## 9. Notification Pattern

Use a centralized notification mechanism for transient feedback.

### 9.1 Notification types

| Type | Usage |
|---|---|
| Success | Operation completed successfully. |
| Error | Operation failed. |
| Warning | Important condition requiring attention. |
| Info | Neutral informational feedback. |

### 9.2 Examples

- "Project created successfully."
- "Changes saved."
- "Unable to generate the architecture recommendation."
- "Some requirements have not been assessed."
- "A newer artifact version is available."

### 9.3 Rules

- Notifications must be concise.
- Avoid showing technical stack traces.
- Use persistent inline messages for errors requiring user action.
- Use transient notifications for simple success feedback.
- Do not display sensitive information.
- Avoid duplicate notifications for the same failure.
- Provide a recovery action when possible.

## 10. Error Handling Pattern

Use a shared API error-handling strategy.

### 10.1 Error categories

| Error | UI behavior |
|---|---|
| Validation error | Display field-level messages. |
| Unauthorized | Redirect to login or refresh the authentication state. |
| Forbidden | Display access-denied state. |
| Not found | Display a resource-not-found page or message. |
| Conflict | Explain the conflict and provide recovery options. |
| Rate limited | Display retry guidance. |
| Server error | Display a generic error and retry option when appropriate. |
| Network error | Indicate connectivity failure and allow retry. |

### 10.2 API error response

Use a consistent backend error contract.

```json
{
  "error": {
    "code": "PROJECT_VERSION_CONFLICT",
    "message": "The project was modified by another operation.",
    "details": {},
    "request_id": "example-request-id"
  }
}
```

### 10.3 Rules

- Map stable backend error codes to frontend behavior.
- Never expose internal exception details.
- Preserve form values when possible.
- Provide retry actions only when retry is safe.
- Treat version conflicts as a reconciliation problem, not a generic server error.
- Log diagnostic information through approved observability mechanisms.
- Do not log session tokens or sensitive form values.

## 11. Artifact Editing Pattern

Artifacts are central to Wasl.

The frontend must distinguish between:

- Generated content.
- User-edited content.
- Approved content.
- Superseded versions.
- Content with outdated dependencies.

### 11.1 Artifact detail layout

```text
ArtifactDetail
├── ArtifactHeader
│   ├── Title
│   ├── Status
│   ├── Version
│   └── Actions
│
├── ArtifactMetadata
│
├── ArtifactEditor
│
├── SourceReferences
│
├── DependencyStatus
│
└── VersionHistory
```

### 11.2 Editing rules

- Show the current artifact version.
- Indicate whether content has manual edits.
- Track unsaved changes.
- Save through an explicit user action or clearly communicated autosave mechanism.
- Preserve version history.
- Display the source references associated with the artifact.
- Display stale or outdated dependency warnings.
- Never silently replace manually edited content.

### 11.3 Version conflict

If the backend reports that the artifact changed after the editor loaded it:

1. Preserve the user's local content.
2. Retrieve the latest server version.
3. Explain that a newer version exists.
4. Offer a comparison or reconciliation workflow.
5. Do not automatically overwrite either version.

## 12. Safe Regeneration Pattern

Safe regeneration is a core Wasl capability.

Regeneration must follow a proposal-and-decision workflow.

### 12.1 Regeneration workflow

```text
User requests regeneration
        |
        v
Backend evaluates source changes
        |
        v
Generate proposed artifact version
        |
        v
Compare current and proposed versions
        |
        v
Display regeneration proposal
        |
        v
User reviews changes
        |
        +------------------+
        |                  |
        v                  v
      Accept             Reject
        |                  |
        v                  v
Create new version    Keep current version
        |
        v
Preserve previous versions
```

### 12.2 Proposal screen

The interface should display:

- Current artifact version.
- Proposed artifact version.
- Reason for regeneration.
- Changed source requirements.
- Changed architecture decisions.
- Added content.
- Modified content.
- Removed content.
- Potentially affected dependencies.
- Manual edits that may be affected.

### 12.3 Diff viewer

Use a structured diff viewer with:

- Added content.
- Modified content.
- Removed content.
- Unchanged content, optionally collapsed.
- Source traceability.
- Clear version labels.

### 12.4 Acceptance rules

- Accept and reject must be explicit actions.
- Rejecting a proposal must preserve the current artifact.
- Accepting must create a new artifact version.
- Existing versions must remain available.
- Manual edits must not disappear silently.
- The backend must enforce version and proposal validity.
- The UI must display the final result only after backend confirmation.

## 13. Recommendation Explanation Pattern

Wasl must explain why a recommendation was generated.

Use a consistent recommendation card.

### 13.1 Recommendation structure

```text
RecommendationCard
├── Recommended Option
├── Confidence / Suitability
├── Summary
├── Supporting Factors
├── Applied Rules
├── Trade-offs
├── Assumptions
└── Source References
```

### 13.2 Rules

- Explain the recommendation in understandable language.
- Show the relevant rules and conditions.
- Identify supporting requirements.
- Show trade-offs.
- Display assumptions.
- Distinguish recommendations from mandatory controls.
- Allow users to inspect the underlying rule.
- Never present a deterministic rule-based recommendation as an unexplained AI prediction.

## 14. Diagram Editing Pattern

Wasl uses Mermaid for diagram generation and editing in the MVP.

### 14.1 Diagram workspace

```text
DiagramWorkspace
├── DiagramToolbar
├── DiagramEditor
│   └── MermaidSourceEditor
├── DiagramPreview
├── ValidationMessages
└── DiagramActions
    ├── Save
    ├── Validate
    └── Export
```

### 14.2 Rules

- Keep Mermaid source as the editable representation.
- Render a preview of the source.
- Display syntax errors clearly.
- Preserve invalid source so users do not lose work.
- Validate before export.
- Save changes as a new artifact version when required by artifact lifecycle rules.
- Do not silently normalize or rewrite user-authored Mermaid source.
- Keep visual diagram editing as a future capability unless explicitly included in scope.

## 15. Navigation and Unsaved Changes Pattern

Navigation must protect user work.

### 15.1 Unsaved changes

When a user attempts to navigate away from a modified form or artifact:

- Allow navigation if no changes exist.
- Otherwise display a confirmation dialog.
- Provide options to stay or discard changes.
- If a save operation is available, provide a clear save path.
- Do not discard content without explicit confirmation.

### 15.2 Deep links

- Use stable resource identifiers in routes.
- Support direct navigation to accessible project resources.
- Validate access on the backend.
- Display a useful not-found state for unavailable resources.
- Preserve relevant list filters and pagination in URLs when appropriate.

## 16. Permission-Based UI Pattern

The frontend may use permissions to improve the user experience, but backend authorization is authoritative.

### 16.1 Examples

| Permission | UI behavior |
|---|---|
| `projects.create` | Show create-project action. |
| `projects.update` | Enable project editing. |
| `projects.archive` | Show archive action. |
| `artifacts.edit` | Enable artifact editing. |
| `artifacts.regenerate` | Show regeneration action. |
| `reviews.approve` | Show approval action. |
| `identity.users.manage` | Show user administration. |

### 16.2 Rules

- Use permission identifiers consistently with backend RBAC.
- Hide or disable unavailable actions according to the UX design.
- Do not assume hidden controls provide security.
- Handle backend `403 Forbidden` responses.
- Refresh permission state when authentication state changes.
- Do not infer permissions from role names in the frontend.

## 17. Search and Filtering Pattern

Use a consistent search and filter experience.

### 17.1 Rules

- Use a search field for free-text search.
- Use explicit filters for structured attributes.
- Show active filters.
- Provide a clear-filters action.
- Debounce text search where appropriate.
- Keep server-side filtering for large datasets.
- Use URL parameters for shareable and reproducible views where appropriate.
- Avoid resetting pagination unexpectedly when filters change.

## 18. Responsive Design Pattern

The interface must support desktop, tablet, and mobile layouts.

### Desktop
- Persistent sidebar.
- Full data tables where appropriate.
- Multi-column layouts.
- Side-by-side artifact editor and preview.

### Tablet
- Collapsible sidebar.
- Reduced multi-column layouts.
- Responsive tables or alternative list views.

### Mobile
- Compact navigation.
- Single-column forms.
- Stacked action areas.
- Horizontally scrollable tables only when necessary.
- Accessible dialogs and editors.

Complex architecture design experiences should remain optimized for desktop while retaining usable mobile access to review and status information.

## 19. Testing Patterns

Every reusable pattern must have tests.

### Unit tests
- Hooks.
- Utilities.
- Validation schemas.
- State transformations.
- Permission helpers.

### Component tests
- Form validation.
- Dialog interactions.
- Loading and error states.
- Table filtering and sorting.
- Recommendation explanations.
- Artifact editing states.

### Integration tests
- API query and mutation behavior.
- Query invalidation.
- Version conflict handling.
- Regeneration proposal acceptance and rejection.
- Permission-dependent actions.

### End-to-end tests
- Create a project.
- Complete project discovery.
- Add and assess requirements.
- Review architecture recommendations.
- Edit an artifact.
- Generate a regeneration proposal.
- Accept or reject a proposal.
- Review and approve an architecture package.

## 20. Recommended Frontend Folder Structure

```text
frontend/
└── src/
    ├── app/
    │   ├── providers/
    │   ├── router/
    │   └── theme/
    │
    ├── shared/
    │   ├── components/
    │   ├── hooks/
    │   ├── api/
    │   ├── utilities/
    │   └── types/
    │
    ├── features/
    │   ├── identity/
    │   ├── dashboard/
    │   ├── projects/
    │   ├── requirements/
    │   ├── assessment/
    │   ├── architecture/
    │   ├── recommendations/
    │   ├── security/
    │   ├── governance/
    │   ├── costing/
    │   ├── diagrams/
    │   ├── documents/
    │   ├── artifacts/
    │   ├── reviews/
    │   └── administration/
    │
    ├── layouts/
    ├── routes/
    ├── stores/
    └── main.tsx
```

Each feature should own its API functions, hooks, components, pages, and feature-specific types.

Shared modules should contain only genuinely reusable functionality.

## 21. Definition of Done

A frontend feature is complete only when:

- It follows the established design system.
- It uses the approved implementation patterns.
- API communication is isolated from presentation components.
- TypeScript types are defined.
- Forms use the established validation approach.
- Loading, empty, success, and error states are handled.
- Permissions are respected in the UI.
- Backend authorization remains authoritative.
- Unsaved changes are protected.
- Accessibility requirements are met.
- Unit and component tests are added.
- Relevant integration or E2E tests are added.
- Responsive behavior is verified.
- No sensitive information is exposed.
- Documentation is updated where necessary.

## 22. Implementation Decision Summary

| Area | Standard |
|---|---|
| UI framework | React + TypeScript |
| Component library | MUI |
| Server state | TanStack Query |
| Client state | Zustand, when necessary |
| Local state | React state |
| Forms | React Hook Form |
| Validation | Zod |
| Tables | Reusable DataTable |
| Dialogs | Reusable MUI dialog patterns |
| Notifications | Centralized notification service |
| Routing | Centralized route configuration |
| Diagrams | Mermaid source editor and preview |
| Artifact editing | Version-aware editor |
| Regeneration | Proposal, diff, accept/reject |
| Testing | Vitest, React Testing Library, E2E |

---

**Final principle:** Developers should implement Wasl through consistent, reusable patterns. The frontend must make architecture decisions understandable, protect user-created content, and provide clear feedback throughout the architecture-design lifecycle.
