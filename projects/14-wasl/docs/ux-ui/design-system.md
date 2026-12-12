# Wasl — UI Design System

## 1. Purpose

This document defines the visual language and reusable UI standards for Wasl.

It provides a consistent foundation for:
- Application layout.
- Colors and typography.
- Spacing and sizing.
- Buttons and form controls.
- Cards, tables, and navigation.
- Status indicators.
- Feedback components.
- Responsive behavior.

The design system is the visual source of truth for frontend implementation.

**Status:** Initial proposed design tokens. These values should be validated through the first implemented screens before being treated as final.

## 2. Design Principles

### 2.1 Professional

Wasl is a professional architecture-design platform. Its interface should communicate reliability, clarity, and technical precision.

### 2.2 Information clarity

Architecture workflows contain complex information. The interface must make information easy to scan, understand, and compare.

### 2.3 Consistency

The same component must behave and look consistently across all modules.

### 2.4 Functional simplicity

Avoid decorative elements that do not help users complete their work.

### 2.5 Explainability

Recommendations, rules, assumptions, and decisions must be visually distinguishable.

### 2.6 User control

Users must remain in control of architecture decisions and artifact changes.

## 3. Visual Identity

### 3.1 Brand direction

| Property | Definition |
|---|---|
| Product | Wasl |
| Product category | Solution Architecture Design Platform |
| Visual style | Modern, professional, minimal |
| Primary color | Deep blue |
| Secondary color | Teal |
| Background | Light neutral |
| Typography | Modern sans-serif |
| Component style | Clean, structured, subtle borders |

### 3.2 Color palette

#### Primary colors

| Token | Hex | Usage |
|---|---|---|
| primary.main | `#2563EB` | Primary actions, active navigation, links |
| primary.light | `#DBEAFE` | Selected backgrounds |
| primary.dark | `#1D4ED8` | Hover and active states |
| primary.contrastText | `#FFFFFF` | Text on primary surfaces |

#### Secondary colors

| Token | Hex | Usage |
|---|---|---|
| secondary.main | `#0F766E` | Secondary emphasis |
| secondary.light | `#CCFBF1` | Supporting backgrounds |
| secondary.dark | `#115E59` | Hover and active states |
| secondary.contrastText | `#FFFFFF` | Text on secondary surfaces |

#### Neutral colors

| Token | Hex | Usage |
|---|---|---|
| grey.50 | `#F8FAFC` | Application background |
| grey.100 | `#F1F5F9` | Subtle background |
| grey.200 | `#E2E8F0` | Borders and dividers |
| grey.300 | `#CBD5E1` | Stronger borders |
| grey.500 | `#64748B` | Secondary text |
| grey.700 | `#334155` | Body text |
| grey.900 | `#0F172A` | Headings |

#### Semantic colors

| Semantic token | Main | Light | Usage |
|---|---|---|---|
| Success | `#15803D` | `#DCFCE7` | Completed, approved, successful |
| Warning | `#B45309` | `#FEF3C7` | Attention, pending review |
| Error | `#B91C1C` | `#FEE2E2` | Failed, blocked, destructive |
| Info | `#0369A1` | `#E0F2FE` | Informational messages |

Rules:
- Use semantic colors only for their intended meaning.
- Do not use color as the only way to communicate status.
- Maintain sufficient text/background contrast.
- Do not introduce arbitrary colors directly into components.
- Add new colors to the central theme before using them.

## 4. Typography

### 4.1 Font family

Primary font: Inter.

Fallback:

```css
font-family: Inter, Roboto, Arial, sans-serif;
```

### 4.2 Typography scale

| Variant | Size | Weight | Usage |
|---|---:|---:|---|
| h1 | 30px | 700 | Main page heading |
| h2 | 24px | 700 | Major section heading |
| h3 | 20px | 600 | Subsection heading |
| h4 | 18px | 600 | Card or panel heading |
| h5 | 16px | 600 | Small section heading |
| body1 | 16px | 400 | Primary content |
| body2 | 14px | 400 | Secondary content |
| subtitle1 | 16px | 500 | Supporting heading |
| subtitle2 | 14px | 600 | Labels and metadata |
| caption | 12px | 400 | Supporting information |
| button | 14px | 600 | Button labels |

Rules:
- Use a consistent heading hierarchy.
- Avoid excessive font-size variations.
- Use regular weight for long-form content.
- Use bold weight to establish hierarchy, not decoration.
- Do not use very small text for important information.

## 5. Spacing System

Use a base spacing unit of 4px.

| Token | Value | Usage |
|---|---:|---|
| spacing.1 | 4px | Tight spacing |
| spacing.2 | 8px | Small gaps |
| spacing.3 | 12px | Compact component spacing |
| spacing.4 | 16px | Standard spacing |
| spacing.5 | 20px | Content grouping |
| spacing.6 | 24px | Section spacing |
| spacing.8 | 32px | Large section spacing |
| spacing.10 | 40px | Page-level spacing |
| spacing.12 | 48px | Major separation |

Rules:
- Use theme spacing tokens.
- Prefer consistent spacing over arbitrary margins.
- Use 16px as the standard internal component spacing.
- Use 24px between major content sections.
- Avoid overly dense interfaces.

## 6. Border Radius and Elevation

### 6.1 Border radius

| Token | Value | Usage |
|---|---:|---|
| radius.small | 4px | Small controls |
| radius.medium | 8px | Inputs and buttons |
| radius.large | 12px | Cards and panels |
| radius.xlarge | 16px | Large containers |
| radius.round | 999px | Pills and avatars |

### 6.2 Elevation

| Level | Usage |
|---|---|
| 0 | Default page surfaces |
| 1 | Cards and basic containers |
| 2 | Menus and dropdowns |
| 3 | Popovers and floating panels |
| 4 | Dialogs and modal overlays |

Rules:
- Prefer borders over heavy shadows.
- Use elevation to communicate layering.
- Avoid excessive shadows.
- Keep elevation consistent across equivalent components.

## 7. Application Layout Tokens

Initial desktop layout:

| Element | Recommended size |
|---|---:|
| Header height | 64px |
| Sidebar width | 248px |
| Collapsed sidebar | 72px |
| Main content padding | 24px |
| Maximum content width | 1440px |
| Standard card padding | 20px |
| Page section gap | 24px |

Rules:
- Keep the header consistent across authenticated pages.
- Keep the sidebar width stable.
- Allow the main content area to use available space.
- Avoid unnecessarily narrow content areas.
- Use a consistent page container.

## 8. Component Standards

### 8.1 Buttons

| Variant | Usage |
|---|---|
| Contained | Primary action |
| Outlined | Secondary action |
| Text | Low-emphasis action |
| Error contained | Destructive action |

Rules:
- A page should normally have one primary action.
- Use action-oriented labels: Create project, Save changes, Generate diagram.
- Avoid ambiguous labels such as OK when a specific action name is possible.
- Show loading state during asynchronous actions.
- Disable actions when the operation cannot be performed.
- Confirm destructive operations.

### 8.2 Inputs

Standard input height: 40–44px.

Rules:
- Always display labels.
- Use helper text for important input guidance.
- Display validation errors near the relevant field.
- Keep field widths consistent within a form.
- Use appropriate controls for the data type.
- Distinguish read-only fields from editable fields.

### 8.3 Cards

Use cards to group related information.

Standard card:
- White background.
- 1px neutral border.
- 12px radius.
- 20px internal padding.
- Minimal or no shadow.

Rules:
- Cards must represent meaningful information groups.
- Use consistent header and content spacing.
- Avoid nested cards unless the hierarchy requires them.
- Keep card actions in predictable locations.

### 8.4 Tables

Use tables for structured information and comparisons.

Rules:
- Use clear column headings.
- Align numeric values consistently.
- Keep row actions consistent.
- Provide pagination for large datasets.
- Support empty and loading states.
- Use sorting and filtering when they help users navigate the data.
- Avoid placing complex forms directly inside table rows.

### 8.5 Dialogs

Use dialogs for focused interactions.

Rules:
- Give every dialog a descriptive title.
- Explain the consequence of important actions.
- Provide clear primary and secondary actions.
- Keep dialogs focused on one task.
- Do not use dialogs for long multi-step workflows.

### 8.6 Tabs

Use tabs for closely related content within the same context.

Rules:
- Keep tab labels short and meaningful.
- Preserve context when switching tabs.
- Avoid excessive numbers of tabs.
- Do not use tabs to replace primary application navigation.

## 9. Status and Workflow Indicators

Wasl must communicate workflow and artifact states consistently.

### 9.1 Project statuses

| Status | Meaning | Visual treatment |
|---|---|---|
| Draft | Project is being prepared | Neutral |
| Active | Work is in progress | Primary |
| On Hold | Work is temporarily paused | Warning |
| Completed | Work is finished | Success |
| Archived | Project is archived | Grey |

### 9.2 Artifact statuses

| Status | Meaning | Visual treatment |
|---|---|---|
| Draft | Not approved | Neutral |
| Approved | Formally approved | Success |
| Stale | Sources have changed | Warning |
| Pending Review | Awaiting review | Info |

### 9.3 Recommendation statuses

| Status | Meaning |
|---|---|
| Recommended | Proposed by the rules engine |
| Accepted | Selected by the user |
| Rejected | Rejected by the user |
| Superseded | Replaced by a newer recommendation |

Rules:
- Use a consistent badge or chip component.
- Display a text label with every status.
- Do not confuse recommendation acceptance with artifact approval.
- Do not use color alone to indicate state.

## 10. Architecture-Specific Components

Wasl needs reusable components for architecture-related workflows.

### 10.1 Requirement card

Must display:
- Requirement title.
- Description.
- Requirement category.
- Priority.
- Status.
- Source or stakeholder.
- Last updated information.

### 10.2 Recommendation card

Must display:
- Recommendation title.
- Recommendation category.
- Suitability or confidence indicator, if defined.
- Explanation.
- Supporting requirements.
- Applied rules.
- Assumptions.
- Trade-offs.
- User decision.

### 10.3 Rule explanation panel

Must display:
- Rule identifier.
- Rule name.
- Rule version.
- Evaluation result.
- Conditions evaluated.
- Resulting action.
- Explanation.

### 10.4 Architecture artifact panel

Must display:
- Artifact name.
- Artifact type.
- Version.
- Status.
- Last updated date.
- Source references.
- Available actions.

### 10.5 Regeneration diff viewer

Must distinguish:
- Added content.
- Modified content.
- Removed content.
- Unchanged content.

Must provide:
- Previous version.
- Proposed version.
- Change explanation.
- Accept action.
- Reject action.

The component must never apply proposed changes automatically.

## 11. Icons

Use a consistent icon library.

Recommended: Material UI icons.

Rules:
- Use icons consistently for the same action.
- Prefer familiar icons.
- Provide tooltips for icon-only controls.
- Avoid using icons as a replacement for important text labels.
- Do not mix multiple icon libraries without justification.

## 12. Responsive Breakpoints

Use the following initial breakpoints:

| Breakpoint | Width | Behavior |
|---|---:|---|
| xs | 0px | Mobile |
| sm | 600px | Large mobile |
| md | 900px | Tablet |
| lg | 1200px | Desktop |
| xl | 1536px | Large desktop |

Rules:
- Sidebar collapses on smaller screens.
- Forms become single-column on mobile.
- Cards stack vertically on smaller screens.
- Tables may use controlled horizontal scrolling.
- Diagrams must support zooming and panning.
- Primary actions must remain accessible.

## 13. Motion and Interaction

Rules:
- Keep animations subtle and purposeful.
- Use transitions to communicate state changes.
- Avoid unnecessary animation.
- Respect reduced-motion preferences.
- Provide immediate feedback for user actions.
- Prevent controls from appearing interactive when they are disabled.

Recommended transition duration:
- Fast: 100ms.
- Standard: 200ms.
- Slow: 300ms.

## 14. MUI Theme Implementation

Implement design tokens centrally.

Suggested structure:

```text
src/theme/
├── index.ts
├── palette.ts
├── typography.ts
├── spacing.ts
├── components.ts
└── breakpoints.ts
```

Rules:
- Do not hardcode palette values in feature components.
- Use theme variants and component overrides.
- Keep component styling close to the design system.
- Do not create feature-specific versions of global components without a clear reason.
- Review theme changes across the entire application.

## 15. Design System Governance

Changes to the design system must:
1. Have a clear reason.
2. Be documented.
3. Preserve consistency with existing components.
4. Be reviewed for accessibility.
5. Be checked across affected screens.

New component variants must be added to the shared component standards.

## 16. Acceptance Criteria

The design system is implemented when:

- [ ] Central MUI theme exists.
- [ ] Color tokens are defined.
- [ ] Typography scale is configured.
- [ ] Spacing and radius tokens are configured.
- [ ] Breakpoints are configured.
- [ ] Global component variants are configured.
- [ ] Status indicators are reusable.
- [ ] Form controls follow common standards.
- [ ] Application layout follows shared dimensions.
- [ ] Accessibility requirements are addressed.
- [ ] No arbitrary design tokens are introduced in feature components.
