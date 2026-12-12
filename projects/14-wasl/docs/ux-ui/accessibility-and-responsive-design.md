# Accessibility and Responsive Design Standards

**Document:** `docs/ux-ui/accessibility-and-responsive-design.md`  
**Project:** Wasl  
**Status:** Proposed  
**Target:** WCAG 2.2 Level AA

---

## 1. Purpose

This document defines accessibility and responsive design requirements for Wasl.

The objectives are to:

- Make Wasl usable by people with different abilities.
- Support keyboard-only navigation.
- Support screen readers and assistive technologies.
- Maintain readable content and sufficient contrast.
- Provide consistent interaction behavior.
- Support desktop, tablet, and mobile devices.
- Ensure complex architecture workflows remain usable at different screen sizes.

Accessibility is a development requirement, not a final visual enhancement.

## 2. Accessibility Standards

Wasl targets:

- WCAG 2.2 Level AA.
- Semantic HTML.
- Accessible React components.
- Keyboard operability.
- Screen-reader compatibility.
- Visible focus indicators.
- Sufficient text and interface contrast.
- Accessible forms, tables, dialogs, and navigation.

Developers must consider accessibility during component design, implementation, and testing.

## 3. Semantic HTML

Use semantic HTML elements wherever possible.

| Purpose | Preferred element |
|---|---|
| Main page content | `<main>` |
| Navigation | `<nav>` |
| Page header | `<header>` |
| Footer | `<footer>` |
| Independent content | `<article>` |
| Grouped content | `<section>` |
| Primary action | `<button>` |
| Navigation link | `<a>` |
| Form input | `<input>` |
| Form grouping | `<fieldset>` |
| Field description | `<label>` |

### Rules

- Use buttons for actions.
- Use links for navigation.
- Do not use clickable `<div>` elements as substitutes for buttons.
- Use headings in logical order.
- Avoid skipping heading levels without a structural reason.
- Provide accessible names for interactive controls.
- Use ARIA only when native HTML semantics are insufficient.

## 4. Keyboard Navigation

All interactive functionality must be accessible using a keyboard.

### Required keyboard behavior

| Key | Expected behavior |
|---|---|
| Tab | Move to the next focusable element. |
| Shift + Tab | Move to the previous focusable element. |
| Enter | Activate links and applicable controls. |
| Space | Activate buttons and applicable controls. |
| Escape | Close dismissible dialogs and menus. |
| Arrow keys | Navigate within components that implement arrow-key interaction. |

### Rules

- Every interactive element must be reachable by keyboard.
- Focus order must follow the visual and logical reading order.
- Focus must never become trapped outside an intended modal interaction.
- Dialogs must manage focus correctly.
- Menus and dropdowns must support keyboard interaction.
- Focus must remain visible.
- Disabled controls must not appear as active controls.
- Custom keyboard interactions must not conflict with browser behavior.

## 5. Focus Management

Visible focus indicators are mandatory.

### Requirements

- Provide a clear focus indicator for all interactive elements.
- Do not remove browser focus outlines without providing an accessible replacement.
- Ensure focus indicators have sufficient contrast.
- Avoid clipping focus indicators.
- Preserve focus when updating content where practical.

### Dialog behavior

When a dialog opens:

1. Move focus into the dialog.
2. Keep keyboard focus within the modal while it is open.
3. Support Escape when dismissal is permitted.
4. Return focus to the invoking element when closed.
5. Provide an accessible dialog title.

For destructive or consequential dialogs, focus should initially be placed on the safest appropriate control rather than automatically selecting the destructive action.

## 6. Color and Contrast

Color must never be the only way to communicate meaning.

### Contrast requirements

| Element | Minimum contrast |
|---|---:|
| Normal text | 4.5:1 |
| Large text | 3:1 |
| UI components and graphical objects | 3:1 |

### Application rules

- Use semantic color tokens from `design-system.md`.
- Provide text labels for statuses.
- Do not communicate success using green alone.
- Do not communicate errors using red alone.
- Provide icons or textual indicators where appropriate.
- Verify contrast for disabled, hover, focus, and selected states where applicable.

Examples:

| Status | Visual treatment |
|---|---|
| Draft | Neutral badge + Draft label |
| Approved | Success indicator + Approved label |
| Rejected | Error indicator + Rejected label |
| Warning | Warning indicator + Warning label |
| Outdated | Warning indicator + Outdated label |

## 7. Typography and Readability

### Requirements

- Use readable font sizes.
- Maintain sufficient line spacing.
- Avoid long lines of text.
- Use clear heading hierarchy.
- Do not rely on color alone for emphasis.
- Avoid excessive uppercase text.
- Support browser zoom and text resizing.

### Content guidelines

- Use clear and descriptive labels.
- Prefer concise instructions.
- Explain technical concepts when necessary.
- Avoid ambiguous action labels.
- Display validation messages in understandable language.

Architecture recommendations must be understandable without requiring users to interpret unexplained technical abbreviations.

## 8. Accessible Forms

All forms must provide accessible labels, instructions, and validation feedback.

### Requirements

- Every field must have a programmatically associated label.
- Required fields must be identified.
- Optional fields should be identified where useful.
- Error messages must identify the affected field.
- Errors must not be communicated by color alone.
- Instructions must be available before submission.
- Related fields should be grouped logically.
- Inputs must have appropriate autocomplete attributes where applicable.

### Validation behavior

When submission fails:

1. Display an accessible error summary when multiple errors exist.
2. Identify invalid fields.
3. Associate error messages with the relevant controls.
4. Move focus appropriately when necessary.
5. Preserve valid user input.

### React example

```tsx
<TextField
  label="Project name"
  required
  error={Boolean(errors.name)}
  helperText={errors.name?.message}
  inputProps={{
    "aria-describedby": "project-name-help",
  }}
/>
```

Use appropriate MUI accessibility properties and verify the rendered HTML.

## 9. Accessible Data Tables

Tables must communicate their structure to assistive technologies.

### Requirements

- Use proper table semantics.
- Provide meaningful column headers.
- Associate headers with data cells.
- Identify sortable columns.
- Communicate sorting direction.
- Provide accessible pagination controls.
- Ensure row actions have meaningful accessible names.
- Do not depend on visual positioning alone.

### Example

```tsx
<Table>
  <TableHead>
    <TableRow>
      <TableCell scope="col">
        Project name
      </TableCell>

      <TableCell scope="col">
        Status
      </TableCell>

      <TableCell scope="col">
        Actions
      </TableCell>
    </TableRow>
  </TableHead>
</Table>
```

For complex tables, verify that the accessibility tree exposes the intended header and cell relationships.

## 10. Accessible Dialogs and Notifications

### Dialogs

- Provide a descriptive title.
- Provide an accessible description when needed.
- Manage focus on open and close.
- Support keyboard navigation.
- Ensure all actions have accessible names.
- Do not rely on visual context alone.

### Notifications

- Use appropriate live-region behavior.
- Announce important status changes.
- Avoid repeatedly announcing the same message.
- Ensure important error information remains available.
- Do not rely exclusively on transient notifications for critical information.

Use polite announcements for ordinary success feedback and assertive announcements only for urgent information requiring immediate attention.

## 11. Icons and Images

### Icons

- Decorative icons should be hidden from assistive technologies.
- Functional icons must have accessible names.
- Icon-only buttons must have descriptive labels.
- Do not use ambiguous accessible names such as "icon" or "button".

Example:

```tsx
<IconButton aria-label="Edit project">
  <EditIcon />
</IconButton>
```

### Images

- Meaningful images must have alternative text.
- Decorative images should use empty alternative text.
- Complex diagrams must have an equivalent textual description.
- Do not place essential information exclusively inside images.

## 12. Accessible Architecture Diagrams

Architecture diagrams are important Wasl artifacts.

A diagram must not be the only way to communicate architecture information.

### Requirements

- Provide a meaningful diagram title.
- Provide a textual summary.
- Identify major components and their responsibilities.
- Describe important relationships.
- Use distinguishable labels.
- Do not rely exclusively on colors or shapes.
- Make Mermaid source available for inspection and editing.
- Provide an accessible alternative representation where the rendered diagram cannot be interpreted by assistive technologies.

### Example

For a container diagram, provide a summary describing:

- Frontend application.
- Backend API.
- Database.
- External integrations.
- Communication relationships.
- Relevant security boundaries.

The text alternative should convey the diagram's essential information rather than merely repeating its title.

## 13. Responsive Design Breakpoints

Use the following initial breakpoints, aligned with the design system.

| Breakpoint | Width | Layout |
|---|---:|---|
| Mobile | Below 600px | Single column |
| Tablet | 600px–899px | Reduced multi-column layout |
| Desktop | 900px–1199px | Standard application layout |
| Large desktop | 1200px and above | Expanded workspace |

These are proposed design tokens. Validate them against actual Wasl screens and supported devices.

### Responsive principles

- Use fluid layouts.
- Prefer flexible containers over fixed widths.
- Avoid horizontal page scrolling.
- Allow text to wrap.
- Preserve content hierarchy.
- Ensure controls remain usable at smaller widths.
- Do not hide critical information on mobile.

## 14. Application Shell Responsiveness

### Desktop

```text
+------------------------------------------------------+
| Header                                               |
+-------------+----------------------------------------+
|             |                                        |
| Sidebar     | Main Content                           |
|             |                                        |
|             |                                        |
+-------------+----------------------------------------+
```

### Tablet

```text
+------------------------------------------------------+
| Header                              Menu             |
+------------------------------------------------------+
|                                                      |
| Main Content                                         |
|                                                      |
|                                                      |
+------------------------------------------------------+
```

### Mobile

```text
+------------------------------------------------------+
| Header                              Menu             |
+------------------------------------------------------+
|                                                      |
| Main Content                                         |
|                                                      |
|                                                      |
+------------------------------------------------------+
```

### Rules

- Collapse the sidebar on smaller screens.
- Provide an accessible navigation menu.
- Preserve the active navigation context.
- Avoid unnecessarily large fixed headers.
- Keep primary page actions discoverable.
- Ensure content uses the available viewport width.

## 15. Responsive Forms

### Desktop

Forms may use two-column layouts where fields are logically related.

### Tablet

Reduce multi-column layouts when fields become constrained.

### Mobile

Use a single-column layout.

### Rules

- Inputs must fit their containers.
- Labels must remain visible.
- Buttons must have sufficient touch targets.
- Error messages must wrap correctly.
- Avoid horizontally scrolling forms.
- Keep form actions visible and accessible.

## 16. Responsive Tables

Large architecture datasets can be difficult to display on mobile.

Use an appropriate representation based on the data.

Possible approaches:

- Responsive table.
- Horizontally scrollable table with clear indication.
- Card-based list.
- Reduced-column view with a detail screen.

### Rules

- Do not remove essential information.
- Preserve row actions.
- Make horizontal scrolling keyboard accessible.
- Keep important columns visible when possible.
- Avoid excessively compressed text.
- Provide a useful mobile alternative for complex tables.

## 17. Responsive Architecture Workspace

The architecture workspace contains complex content, such as diagrams, source editors, recommendations, and artifact comparisons.

### Desktop

Use a split-panel layout:

```text
+------------------------------------------------------+
| Workspace Toolbar                                    |
+--------------------------+---------------------------+
|                          |                           |
| Mermaid Editor           | Diagram Preview           |
|                          |                           |
|                          |                           |
+--------------------------+---------------------------+
```

### Tablet

- Allow panels to stack.
- Support panel switching.
- Preserve editor state.

### Mobile

- Use separate editor and preview views.
- Avoid displaying both panels at an unusably narrow width.
- Preserve unsaved source.
- Provide accessible controls to switch views.

## 18. Responsive Diff Viewer

Artifact regeneration comparisons must remain readable.

### Desktop

Use side-by-side comparison where appropriate.

### Tablet

Use a stacked or synchronized comparison layout.

### Mobile

Use a unified change list or sequential comparison.

### Requirements

- Identify added, modified, and removed content.
- Provide textual change labels.
- Do not use color as the only change indicator.
- Preserve navigation between changes.
- Keep accept and reject actions clearly separated.
- Display the artifact versions being compared.

## 19. Touch Interaction

Touch controls must be usable on mobile devices.

### Requirements

- Provide adequately sized interactive targets.
- Maintain spacing between adjacent controls.
- Avoid hover-only functionality.
- Support touch scrolling.
- Avoid interactions that require precise pointer movement.
- Ensure menus and dialogs are usable with touch.

Target at least 24 × 24 CSS pixels for applicable WCAG 2.2 AA target-size requirements, while aiming for approximately 44 × 44 CSS pixels for primary touch interactions where practical.

## 20. Motion and Animation

Motion must not interfere with accessibility.

### Rules

- Keep animations subtle.
- Avoid unnecessary motion.
- Respect `prefers-reduced-motion`.
- Do not use flashing content.
- Avoid animations that prevent interaction.
- Ensure loading animations do not replace meaningful status text.

Example:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Use this as a baseline and verify that reduced-motion behavior remains understandable.

## 21. Accessibility Testing Strategy

Accessibility must be tested at multiple levels.

### Automated testing

Recommended tools:

- axe-core.
- jest-axe.
- Lighthouse.
- Playwright accessibility checks.

Automated tools can identify many issues but cannot establish complete WCAG conformance.

### Manual testing

Test with:

- Keyboard-only navigation.
- Screen readers.
- Browser zoom.
- High-contrast settings.
- Reduced-motion settings.
- Different viewport sizes.
- Touch input.

### Suggested screen reader coverage

Validate representative workflows using supported screen readers and browsers, such as:

- NVDA with Firefox or Chrome.
- VoiceOver with Safari.

### Test scenarios

| Scenario | Expected result |
|---|---|
| Navigate using Tab | All interactive elements are reachable. |
| Open a dialog | Focus moves into the dialog. |
| Close a dialog | Focus returns to the invoking control. |
| Submit an invalid form | Errors are announced and associated with fields. |
| Use a data table | Headers and actions are understandable. |
| View a diagram | A textual explanation is available. |
| Resize to mobile | Content remains usable without page-level horizontal overflow. |
| Enable reduced motion | Nonessential animation is minimized. |
| Zoom to 200% | Content remains readable and functional. |

## 22. Development Checklist

Before completing a frontend feature, verify:

### Accessibility

- [ ] Semantic HTML is used.
- [ ] Headings follow a logical hierarchy.
- [ ] All controls have accessible names.
- [ ] Keyboard navigation works.
- [ ] Focus indicators are visible.
- [ ] Dialog focus management works.
- [ ] Color contrast requirements are met.
- [ ] Forms have accessible labels and errors.
- [ ] Tables expose their structure.
- [ ] Notifications are announced appropriately.
- [ ] Images have appropriate alternative text.
- [ ] Diagrams have textual alternatives.
- [ ] Reduced-motion preferences are respected.

### Responsive design

- [ ] Mobile layout is verified.
- [ ] Tablet layout is verified.
- [ ] Desktop layout is verified.
- [ ] Content does not overflow its containers.
- [ ] Forms remain usable.
- [ ] Tables remain usable.
- [ ] Navigation works at all breakpoints.
- [ ] Dialogs fit the viewport.
- [ ] Architecture diagrams remain accessible.
- [ ] Artifact diff views remain readable.
- [ ] Touch interactions are usable.

### Testing

- [ ] Automated accessibility tests pass.
- [ ] Keyboard testing is complete.
- [ ] Representative screen reader testing is complete.
- [ ] Browser zoom is tested.
- [ ] Responsive tests are complete.
- [ ] Accessibility defects are documented.

## 23. Definition of Done

A feature cannot be considered complete if it:

- Cannot be operated using a keyboard.
- Has inaccessible form controls.
- Uses color as its only means of communicating meaning.
- Has unreadable content at supported viewport sizes.
- Hides essential functionality on mobile.
- Loses user content during responsive transitions.
- Has inaccessible dialogs or notifications.
- Presents architecture diagrams without an appropriate textual alternative.

Accessibility and responsive design must be verified before the feature is accepted.

---

**Final principle:** Wasl must make complex architecture workflows understandable and operable across different abilities, input methods, and device sizes. Accessibility and responsive behavior are part of the feature's acceptance criteria.
