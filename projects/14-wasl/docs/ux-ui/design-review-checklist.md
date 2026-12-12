# UX/UI Design Review Checklist

**Document:** `docs/ux-ui/design-review-checklist.md`  
**Project:** Wasl  
**Status:** Proposed  
**Scope:** Frontend design and implementation reviews

---

## 1. Purpose

This document establishes a standard review process for Wasl's frontend screens and components.

The objectives are to:

- Ensure consistency across the application.
- Verify compliance with the Wasl design system.
- Identify usability problems before implementation is accepted.
- Validate accessibility and responsive behavior.
- Ensure workflows are understandable.
- Verify that architecture-specific interactions are safe.
- Prevent inconsistent or duplicated UI implementations.

This checklist applies to:

- New screens.
- Existing screen modifications.
- Shared components.
- Forms and workflows.
- Data tables.
- Architecture workspaces.
- Artifact editors.
- Regeneration interfaces.
- Administrative interfaces.

## 2. Review Principles

Every review must follow these principles.

| Principle | Review expectation |
|---|---|
| Consistency | The implementation follows established Wasl UI standards. |
| Usability | Users can understand what to do and what happens next. |
| Accessibility | The implementation meets the accessibility requirements. |
| Responsiveness | The screen works across supported viewport sizes. |
| Reusability | Existing shared components are reused appropriately. |
| Safety | User data and manual edits are protected. |
| Traceability | Relevant architecture sources and versions remain identifiable. |
| Predictability | Similar actions behave consistently throughout Wasl. |

## 3. Review Classification

Classify findings by severity.

| Severity | Meaning | Expected action |
|---|---|---|
| Critical | Security, data loss, or serious workflow integrity issue. | Must fix before merge. |
| High | Major usability, accessibility, or functional problem. | Must fix before acceptance. |
| Medium | Inconsistency or significant usability issue. | Fix before release or document an approved exception. |
| Low | Minor visual or interaction improvement. | Fix when practical. |
| Suggestion | Optional improvement. | Consider for future iterations. |

Critical and high findings must not be accepted without resolution.

## 4. Design System Compliance

### Visual consistency

- [ ] Correct primary and secondary colors are used.
- [ ] Neutral and semantic color tokens are respected.
- [ ] Typography follows the design system.
- [ ] Spacing follows the 4px-based spacing scale.
- [ ] Border radii are consistent.
- [ ] Elevation and shadows are used appropriately.
- [ ] Iconography is consistent.
- [ ] Component sizing is consistent.
- [ ] Hover, focus, active, disabled, and selected states are defined.
- [ ] No arbitrary styling values are introduced without justification.

### MUI usage

- [ ] Existing MUI components are reused.
- [ ] Shared components are used where available.
- [ ] Theme tokens are used instead of duplicated styling.
- [ ] Component customization follows established conventions.
- [ ] No unnecessary custom implementation replaces an existing suitable component.

### Review questions

1. Does the screen look like part of Wasl?
2. Are spacing and typography consistent?
3. Are visual priorities clear?
4. Are primary actions visually distinguishable?
5. Does the screen avoid unnecessary decoration?

## 5. Layout and Navigation

- [ ] The screen uses the standard application layout.
- [ ] Page title is clear.
- [ ] Page description explains the screen's purpose where needed.
- [ ] Breadcrumbs are correct.
- [ ] Navigation reflects the information architecture.
- [ ] Active navigation state is visible.
- [ ] Project context is clear.
- [ ] Primary actions are discoverable.
- [ ] Secondary actions do not compete with primary actions.
- [ ] Content hierarchy is logical.
- [ ] Page scrolling behaves correctly.
- [ ] Deep links work where applicable.

### Review questions

1. Can users identify where they are?
2. Can users understand how to return to the previous context?
3. Is the next expected action clear?
4. Does the page contain unnecessary navigation or visual complexity?

## 6. Usability Review

- [ ] The screen has one clear primary purpose.
- [ ] Labels use understandable language.
- [ ] Instructions are concise.
- [ ] Important information is easy to locate.
- [ ] Actions have clear consequences.
- [ ] Destructive actions require appropriate confirmation.
- [ ] Empty states explain what users can do next.
- [ ] Error states explain how to recover.
- [ ] Loading states communicate progress.
- [ ] Success states confirm completed operations.
- [ ] Long workflows provide progress indicators.
- [ ] The interface avoids unnecessary user input.
- [ ] Technical terminology is explained when necessary.

### Review questions

1. Can a first-time user understand the screen?
2. Is the purpose of every major control clear?
3. Are there unnecessary steps?
4. Does the interface explain what happens after an action?
5. Can users recover from mistakes?

## 7. Forms and Validation

- [ ] Every field has an accessible label.
- [ ] Required fields are identified.
- [ ] Optional fields are identified where useful.
- [ ] Input types are appropriate.
- [ ] Validation rules match the backend contract.
- [ ] Validation errors appear beside relevant fields.
- [ ] Error messages are understandable.
- [ ] Invalid fields are identifiable without relying on color.
- [ ] Form submission is disabled while pending where appropriate.
- [ ] Duplicate submissions are prevented.
- [ ] User input is preserved after recoverable failures.
- [ ] Unsaved changes are protected.
- [ ] Cancel behavior is clear.
- [ ] Successful submission provides confirmation.

### Review questions

1. Does the user know what information is required?
2. Are validation errors actionable?
3. Is the form unnecessarily complicated?
4. Can users recover without re-entering all information?

## 8. Data Tables and Lists

- [ ] Column names are understandable.
- [ ] Column order reflects information priority.
- [ ] Sorting works correctly.
- [ ] Filtering works correctly.
- [ ] Search behavior is clear.
- [ ] Pagination works correctly.
- [ ] Loading state is implemented.
- [ ] Empty state is implemented.
- [ ] Error state is implemented.
- [ ] Row actions are discoverable.
- [ ] Bulk actions require appropriate confirmation.
- [ ] Status indicators include textual labels.
- [ ] Responsive behavior is verified.
- [ ] Accessible table semantics are implemented.

## 9. Dialogs and Notifications

### Dialogs

- [ ] Dialog title is descriptive.
- [ ] Dialog purpose is clear.
- [ ] Consequences are explained.
- [ ] Action labels are explicit.
- [ ] Cancel action is available where appropriate.
- [ ] Focus moves into the dialog.
- [ ] Focus returns correctly after closing.
- [ ] Keyboard interaction works.
- [ ] Duplicate submissions are prevented.

### Notifications

- [ ] Success feedback is displayed.
- [ ] Errors are communicated clearly.
- [ ] Notifications are not duplicated.
- [ ] Important errors remain visible.
- [ ] Notifications do not expose sensitive data.
- [ ] Appropriate screen-reader announcements are provided.

## 10. Architecture-Specific UX Review

Wasl is an architecture design platform. Reviewers must validate architecture-specific interactions beyond ordinary CRUD behavior.

### Requirements management

- [ ] Requirements have clear identifiers.
- [ ] Requirement descriptions are understandable.
- [ ] Requirement priority and status are visible.
- [ ] Requirement sources are identifiable.
- [ ] Requirement changes can be tracked.
- [ ] Assessment status is clear.

### Architecture recommendations

- [ ] Recommended option is clearly identified.
- [ ] Recommendation rationale is displayed.
- [ ] Supporting factors are visible.
- [ ] Applied rules are identifiable.
- [ ] Trade-offs are explained.
- [ ] Assumptions are visible.
- [ ] Relevant source requirements are accessible.
- [ ] Recommendations are not presented as unexplained predictions.

### Security and governance

- [ ] Security controls are understandable.
- [ ] Control status is visible.
- [ ] Relevant frameworks are identified.
- [ ] Gaps and warnings are clearly communicated.
- [ ] Mandatory controls are distinguished from recommendations.
- [ ] Evidence and source references are accessible.

### Cost estimation

- [ ] Cost assumptions are displayed.
- [ ] Pricing source is identified where available.
- [ ] Estimate period and currency are clear.
- [ ] Indicative estimates are distinguished from guaranteed prices.
- [ ] Cost breakdown is understandable.
- [ ] Missing assumptions are identified.

## 11. Artifact Management Review

- [ ] Artifact type is visible.
- [ ] Artifact status is visible.
- [ ] Current version is identifiable.
- [ ] Creation and modification information is displayed where relevant.
- [ ] Source references are available.
- [ ] Artifact dependencies are identifiable.
- [ ] Stale artifacts are clearly marked.
- [ ] Manual edits are distinguishable from generated content where supported.
- [ ] Version history is accessible.
- [ ] Editing behavior is predictable.
- [ ] Unsaved changes are protected.
- [ ] Version conflicts are handled safely.

## 12. Safe Regeneration Review

This section is mandatory for all regeneration-related interfaces.

- [ ] Regeneration creates a proposal rather than silently overwriting content.
- [ ] Current and proposed versions are identified.
- [ ] Regeneration reason is displayed.
- [ ] Changed source requirements are visible.
- [ ] Changed architecture decisions are visible.
- [ ] Added content is identifiable.
- [ ] Modified content is identifiable.
- [ ] Removed content is identifiable.
- [ ] Potentially affected dependencies are visible.
- [ ] Manual edits at risk are identified.
- [ ] Diff viewer is readable.
- [ ] Accept and reject actions are explicit.
- [ ] Rejecting preserves the current artifact.
- [ ] Accepting creates a new version.
- [ ] Previous versions remain accessible.
- [ ] Backend conflicts are handled safely.
- [ ] The interface does not claim success before backend confirmation.

**Acceptance rule:** Any implementation that can silently destroy or overwrite manual artifact changes must be rejected.

## 13. Accessibility Review

- [ ] Semantic HTML is used.
- [ ] Heading hierarchy is logical.
- [ ] All controls have accessible names.
- [ ] Keyboard navigation works.
- [ ] Focus indicators are visible.
- [ ] Focus management works in dialogs.
- [ ] Text contrast meets WCAG 2.2 AA requirements.
- [ ] UI component contrast is sufficient.
- [ ] Forms have accessible labels.
- [ ] Validation messages are associated with fields.
- [ ] Tables expose their structure.
- [ ] Notifications are announced appropriately.
- [ ] Images have appropriate alternative text.
- [ ] Diagrams have textual alternatives.
- [ ] Reduced-motion preferences are respected.
- [ ] Browser zoom is supported.

## 14. Responsive Design Review

Test at the following viewport categories:

| Category | Target viewport |
|---|---|
| Mobile | 375px |
| Tablet | 768px |
| Desktop | 1024px |
| Large desktop | 1440px |

These are representative test sizes, not an exhaustive list of supported viewport dimensions.

### Checklist

- [ ] Application navigation adapts correctly.
- [ ] Sidebar collapses appropriately.
- [ ] Page header remains usable.
- [ ] Primary actions remain accessible.
- [ ] Forms fit the viewport.
- [ ] Tables remain usable.
- [ ] Dialogs fit the viewport.
- [ ] No unintended horizontal page scrolling exists.
- [ ] Text does not overflow containers.
- [ ] Architecture workspace remains usable.
- [ ] Diff viewer remains readable.
- [ ] Touch interactions work.
- [ ] Essential functionality remains available.

## 15. Security and Privacy Review

- [ ] No session tokens are stored in local storage.
- [ ] Authentication relies on the approved session-cookie design.
- [ ] CSRF protection is respected.
- [ ] Backend permissions are enforced.
- [ ] Sensitive information is not exposed in the UI.
- [ ] Error messages do not expose internal implementation details.
- [ ] User-provided Markdown is rendered safely.
- [ ] External links are handled safely.
- [ ] Sensitive data is not included in notifications or logs.
- [ ] Unauthorized users cannot access protected project data.

## 16. Frontend Architecture Review

- [ ] Feature-oriented folder structure is followed.
- [ ] Shared components are reused appropriately.
- [ ] API communication is separated from presentation.
- [ ] TanStack Query manages server state.
- [ ] Zustand is used only when justified.
- [ ] React Hook Form is used for non-trivial forms.
- [ ] Zod schemas are defined where required.
- [ ] TypeScript types are defined.
- [ ] Components have clear responsibilities.
- [ ] Business logic is not unnecessarily embedded in UI components.
- [ ] Query invalidation is correct.
- [ ] Error handling follows the shared strategy.
- [ ] No unnecessary dependencies are introduced.

## 17. Testing Review

- [ ] Unit tests are included where needed.
- [ ] Component tests cover important interactions.
- [ ] Form validation is tested.
- [ ] Loading and error states are tested.
- [ ] Permission-dependent behavior is tested.
- [ ] API integration behavior is tested.
- [ ] Version conflict behavior is tested where relevant.
- [ ] Regeneration acceptance and rejection are tested where relevant.
- [ ] Responsive behavior is tested.
- [ ] Accessibility checks are executed.
- [ ] Critical user journeys have E2E coverage.

## 18. Review Outcome

Every review must result in one of the following decisions.

| Decision | Meaning |
|---|---|
| Approved | All mandatory review criteria are satisfied. |
| Approved with follow-up | No blocking issues; minor improvements are tracked. |
| Changes requested | One or more issues must be resolved. |
| Rejected | Critical design, security, usability, or data-integrity issues exist. |

### Required review record

```text
Feature:
Screen:
Reviewer:
Review date:

Design system:
Usability:
Accessibility:
Responsive behavior:
Security:
Frontend architecture:
Testing:

Critical findings:
High findings:
Medium findings:
Low findings:

Decision:
Follow-up actions:
```

## 19. Definition of Done

A screen or frontend feature can be accepted only when:

1. All critical and high-severity findings are resolved.
2. Mandatory design system requirements are satisfied.
3. Core user interactions work correctly.
4. Accessibility requirements are verified.
5. Responsive layouts are verified.
6. Security and authorization behavior is correct.
7. Relevant tests pass.
8. Documentation is updated when necessary.
9. The review decision is recorded.

Approved exceptions must identify the reason, owner, and follow-up action.

---

**Final principle:** A Wasl screen is not complete simply because it looks correct. It must be understandable, accessible, responsive, secure, consistent, and safe for the architecture workflow it supports.
