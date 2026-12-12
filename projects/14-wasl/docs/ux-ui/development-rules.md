# Wasl — UX/UI Development Rules

## 1. Purpose

These rules define how developers must design and implement the Wasl frontend.

The objectives are to ensure:
- Consistent user experience across all modules.
- Maintainable and reusable frontend components.
- Predictable navigation and interactions.
- Accessible and responsive interfaces.
- Clear communication of system status and errors.
- Traceability between requirements, architecture decisions, and generated artifacts.
- Safe regeneration without silently overwriting user work.

These rules apply to all frontend development.

## 2. Technology Standards

Use the following technologies:

| Concern | Technology |
|---|---|
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| UI components | Material UI (MUI) |
| Forms | React Hook Form |
| Validation | Zod |
| Server state | TanStack Query |
| Client state | Zustand |
| API communication | REST API |
| Diagrams | Mermaid |
| Testing | Vitest, React Testing Library |

Rules:
- Use TypeScript strict mode.
- Avoid `any`; define explicit types and interfaces.
- Use functional components and React hooks.
- Do not introduce another UI framework without an architectural decision.
- Keep API communication outside presentation components.
- Use TanStack Query for server state.
- Use Zustand only for shared client-side state.

## 3. Frontend Architecture

Organize the frontend by business feature, not by technical file type alone.

Recommended structure:

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers/
├── components/
│   ├── common/
│   ├── layout/
│   └── feedback/
├── features/
│   ├── identity/
│   ├── projects/
│   ├── requirements/
│   ├── assessment/
│   ├── architecture/
│   ├── recommendations/
│   ├── security/
│   ├── costing/
│   ├── diagrams/
│   ├── documents/
│   ├── artifacts/
│   └── reviews/
├── hooks/
├── services/
├── stores/
├── theme/
├── types/
└── utils/
```

Each feature should own its:
- Components.
- API functions.
- Hooks.
- Schemas and validation.
- Types.
- Tests.

Rules:
- Do not create oversized components.
- Separate presentation, business interaction, and API access.
- Reuse common components instead of duplicating UI.
- Avoid circular dependencies between features.
- Do not put business rules inside React components.

## 4. Design System

All screens must use a consistent design system.

Define centrally:
- Color palette.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.
- Component variants.
- Interaction states.

Rules:
- Use MUI theme tokens instead of arbitrary colors.
- Use consistent spacing values.
- Maintain consistent typography hierarchy.
- Use the same visual language for buttons, forms, tables, cards, dialogs, and alerts.
- Use semantic colors consistently: success, warning, error, and informational.
- Avoid unnecessary visual decoration.
- Prioritize readability and information hierarchy.

## 5. Application Layout

Use a consistent application shell.

Main layout:

```text
+--------------------------------------------------+
| Header                                           |
+---------------+----------------------------------+
|               | Breadcrumbs                      |
| Sidebar       +----------------------------------+
|               | Page title                       |
| Navigation    | Page description                 |
|               +----------------------------------+
|               | Main content                     |
|               |                                  |
|               |                                  |
+---------------+----------------------------------+
```

Rules:
- Keep primary navigation consistent across authenticated screens.
- Display the current project context when working inside a project.
- Use breadcrumbs for nested navigation.
- Keep page titles and primary actions easy to locate.
- Avoid unnecessary navigation depth.
- Preserve relevant filters and context when navigating between related screens.

## 6. Page Design Rules

Every page should have a predictable structure:

1. Page title.
2. Short description or context.
3. Primary action.
4. Main content.
5. Secondary actions.
6. Feedback and status information.

Rules:
- Each page must have one clear primary action.
- Group related information logically.
- Use cards for meaningful content groups, not as decoration.
- Use tables for structured records and comparisons.
- Use tabs only for closely related content.
- Use dialogs for focused actions, not complex workflows.
- Use drawers for contextual details when appropriate.
- Avoid displaying too much information at once.

## 7. Forms and Validation

Use React Hook Form and Zod.

Rules:
- Every input must have a visible label.
- Mark required fields clearly.
- Provide validation messages next to the relevant fields.
- Validate user input before submission.
- Preserve entered values when server-side validation fails.
- Disable submission while a request is being processed.
- Prevent accidental duplicate submissions.
- Display a clear success or failure message.
- Do not rely exclusively on placeholders as field labels.
- Use appropriate input types and controls.

For multi-step forms:
- Show the current step and overall progress.
- Allow users to review previous steps.
- Preserve data when moving between steps.
- Validate the current step before proceeding.
- Clearly distinguish required and optional steps.

## 8. Data Loading and Feedback

Every data-driven screen must handle these states:

- Initial loading.
- Successful data retrieval.
- Empty results.
- Error.
- Saving or processing.
- Successful completion.

Rules:
- Never leave the user with a blank screen while data is loading.
- Use skeletons or progress indicators where appropriate.
- Provide useful empty-state messages and relevant actions.
- Display actionable error messages.
- Do not expose stack traces or internal technical errors.
- Confirm successful operations.
- Use optimistic updates only when rollback and consistency behavior are defined.

## 9. Navigation and User Experience

Rules:
- Navigation must be predictable.
- Avoid unnecessary page reloads.
- Preserve project context.
- Confirm before destructive operations.
- Provide clear cancellation paths.
- Warn users about unsaved changes.
- Keep interaction patterns consistent across features.
- Do not hide important actions behind ambiguous icons.

## 10. Wasl-Specific UX Rules

### 10.1 Project Context

- Architecture work must belong to a project.
- Display the active project name in relevant screens.
- Show project category and lifecycle status.
- Prevent users from accidentally modifying the wrong project.
- Preserve project context when moving between workflow stages.

### 10.2 Architecture Workflow

Follow the defined workflow:

1. Project creation.
2. Business context.
3. Requirements.
4. Assessment.
5. Architecture design.
6. Pattern recommendations.
7. Technology recommendations.
8. Security assessment.
9. Cost estimation.
10. Diagram generation.
11. Document generation.
12. Review.
13. Approval.
14. Export.

Rules:
- Show workflow progress.
- Clearly identify completed, pending, and blocked stages.
- Explain why a stage is blocked.
- Do not imply that a recommendation is approved when it is only proposed.
- Allow users to revisit earlier stages without losing saved work.

### 10.3 Explainable Recommendations

Every recommendation must communicate:

- Recommended option.
- Reason for recommendation.
- Supporting requirements.
- Rules applied.
- Assumptions.
- Trade-offs.
- Limitations.
- Confidence or suitability indicator, if defined by the recommendation model.

Rules:
- Never show a recommendation without its explanation.
- Allow users to inspect the rules that contributed to the result.
- Distinguish system recommendations from user decisions.
- Preserve the recommendation's source and version.

### 10.4 Artifact Management

Artifacts include documents, diagrams, architecture decisions, recommendations, and assessments.

Rules:
- Display artifact type and lifecycle status.
- Display the artifact version.
- Identify its source requirements and decisions where applicable.
- Distinguish generated content from manually edited content.
- Preserve artifact history.
- Do not silently overwrite existing artifacts.

### 10.5 Safe Regeneration

Regeneration must always follow this workflow:

1. User requests regeneration.
2. System generates a proposal.
3. System displays the proposed changes.
4. User reviews the differences.
5. User accepts or rejects the proposal.
6. System applies accepted changes.
7. System records the resulting version and decision.

Rules:
- Never overwrite manual edits automatically.
- Show added, modified, and removed content.
- Explain why each proposed change exists.
- Preserve the previous version.
- Record the accepted or rejected decision.
- Clearly identify outdated or stale artifacts.
- Do not treat generating a proposal as applying it.

## 11. Accessibility

Target WCAG 2.2 AA.

Rules:
- Support keyboard navigation.
- Provide visible focus indicators.
- Use semantic HTML.
- Associate labels with inputs.
- Provide accessible names for icon-only controls.
- Maintain sufficient color contrast.
- Do not communicate status using color alone.
- Support screen readers.
- Respect reduced-motion preferences.

## 12. Responsive Design

Support:
- Desktop.
- Tablet.
- Mobile.

Rules:
- Design desktop-first for complex architecture workflows, but ensure responsive behavior.
- Avoid horizontal scrolling except where a structured diagram or table genuinely requires it.
- Collapse navigation appropriately on smaller screens.
- Ensure forms remain usable on mobile.
- Keep primary actions accessible.
- Allow diagrams to be zoomed or scrolled when needed.

## 13. Security Rules

- Never store passwords or session tokens in local storage.
- Use the server-managed session and secure cookie approach defined by the backend architecture.
- Do not expose secrets in frontend code.
- Enforce permissions on the backend; frontend permission checks are only for presentation.
- Do not render untrusted content as raw HTML.
- Sanitize or safely render user-provided Markdown.
- Protect state-changing requests using the application's CSRF strategy.
- Do not expose sensitive information in logs or error messages.

## 14. Testing Rules

Every feature must include appropriate tests.

| Test type | Responsibility |
|---|---|
| Unit tests | Component and utility behavior |
| Integration tests | Feature interactions and API integration |
| Form tests | Validation and submission |
| Accessibility tests | Keyboard and accessible behavior |
| End-to-end tests | Critical user workflows |

Minimum expectations:
- Test successful operations.
- Test validation failures.
- Test loading and empty states.
- Test API errors.
- Test permission-dependent behavior.
- Test unsaved-change warnings.
- Test safe regeneration and artifact preservation.

## 15. Code Quality

Rules:
- Use ESLint and Prettier.
- Use meaningful names.
- Keep components focused.
- Avoid duplicated logic.
- Avoid unnecessary abstractions.
- Document non-obvious decisions.
- Remove unused code.
- Do not suppress TypeScript or lint errors without justification.
- Keep dependencies minimal.
- Review accessibility and responsive behavior before merging.

## 16. Definition of Done

A frontend feature is complete only when:

- [ ] Requirements are implemented.
- [ ] UI follows the Wasl design system.
- [ ] Components are reusable where appropriate.
- [ ] TypeScript types are defined.
- [ ] Forms have validation where applicable.
- [ ] Loading, empty, success, and error states are handled.
- [ ] Responsive behavior is implemented.
- [ ] Accessibility requirements are addressed.
- [ ] API integration is implemented correctly.
- [ ] Permissions and security considerations are addressed.
- [ ] Tests are written and passing.
- [ ] No critical lint or type errors remain.
- [ ] Documentation is updated where necessary.

## 17. Development Principle

**Consistency over improvisation.**

Developers must follow the established Wasl design system, frontend architecture, product workflow, and interaction rules.

If a requirement is unclear:
1. Check the product specification.
2. Check the relevant user story and epic.
3. Check the architecture decisions.
4. Check the UX/UI specification.
5. Raise an open question instead of inventing product behavior.
